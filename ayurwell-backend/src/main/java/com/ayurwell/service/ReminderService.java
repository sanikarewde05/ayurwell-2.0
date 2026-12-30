package com.ayurwell.service;

import com.ayurwell.dto.ReminderDTOs.*;
import com.ayurwell.entity.*;
import com.ayurwell.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class ReminderService {

    private static final DateTimeFormatter HH_MM = DateTimeFormatter.ofPattern("HH:mm");

    @Autowired
    private ReminderRepository reminderRepository;

    @Autowired
    private ReminderCompletionLogRepository completionLogRepository;

    @Autowired
    private WaterGoalPreferenceRepository waterGoalRepository;

    @Autowired
    private WaterIntakeLogRepository waterIntakeLogRepository;

    @Autowired
    private SleepScheduleConfigRepository sleepConfigRepository;

    @Autowired
    private WellnessCheckInRepository wellnessCheckInRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DailyHealthLogRepository dailyHealthLogRepository;

    private User requireUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found: " + userId));
    }

    private LocalTime parseTimeOrDefault(String raw, LocalTime fallback) {
        if (raw == null || raw.isBlank()) return fallback;
        String clean = raw.trim();
        if (clean.length() > 5) clean = clean.substring(0, 5);
        try {
            return LocalTime.parse(clean);
        } catch (Exception e) {
            return fallback;
        }
    }

    private String formatTime(LocalTime t) {
        return t != null ? t.format(HH_MM) : "08:00";
    }

    @Transactional
    public SmartReminderStateResponse getSmartState(Long userId) {
        User user = requireUser(userId);
        List<Reminder> reminders = reminderRepository.findByUserId(userId);
        List<Reminder> legacyRemoved = reminders.stream()
                .filter(r -> "WELLNESS_CHECKIN".equalsIgnoreCase(r.getCategory())
                        || "HERBAL_TEA".equalsIgnoreCase(r.getCategory())
                        || "MEDITATION".equalsIgnoreCase(r.getCategory())
                        || "SCREEN_FREE".equalsIgnoreCase(r.getSubType()))
                .collect(Collectors.toList());
        if (!legacyRemoved.isEmpty()) {
            reminderRepository.deleteAll(legacyRemoved);
            reminders = reminderRepository.findByUserId(userId);
        }
        for (Reminder rem : reminders) {
            if ("HYDRATION".equalsIgnoreCase(rem.getCategory())
                    && "WATER_INTERVAL".equalsIgnoreCase(rem.getSubType())
                    && "Hourly Hydration Check (250 ml)".equals(rem.getTitle())) {
                rem.setTitle("Water Break Reminder (Every 1 Hour)");
                rem.setDescription("Take a water break after every 1 hour and drink 250 ml water to stay hydrated.");
                reminderRepository.save(rem);
            }
        }
        List<ReminderCompletionLog> history = completionLogRepository.findTop100ByUserIdOrderByIdDesc(userId);

        WaterGoalPreference waterGoal = waterGoalRepository.findByUserId(userId)
                .orElseGet(() -> waterGoalRepository.save(WaterGoalPreference.builder().user(user).build()));

        if (!Boolean.TRUE.equals(waterGoal.getSmartDefaultsSeeded())) {
            reminders = seedMissingDefaultsInternal(user, reminders);
            waterGoal.setSmartDefaultsSeeded(true);
            waterGoal = waterGoalRepository.save(waterGoal);
        }

        if (!Boolean.TRUE.equals(waterGoal.getWaterBreakSeeded())) {
            boolean hasWaterInterval = reminders.stream()
                    .anyMatch(r -> "HYDRATION".equalsIgnoreCase(r.getCategory()) && "INTERVAL".equalsIgnoreCase(r.getFrequency()));
            if (!hasWaterInterval) {
                Reminder waterBreak = reminderRepository.save(buildWaterBreakReminder(user, waterGoal));
                List<Reminder> updated = new ArrayList<>(reminders);
                updated.add(waterBreak);
                reminders = updated;
            }
            waterGoal.setWaterBreakSeeded(true);
            waterGoal = waterGoalRepository.save(waterGoal);
        }

        LocalDate today = LocalDate.now();
        List<WaterIntakeLog> todayWater = waterIntakeLogRepository.findByUserIdAndLogDateOrderByIdDesc(userId, today);
        int consumedMl = todayWater.stream().mapToInt(w -> w.getAmountMl() != null ? w.getAmountMl() : 0).sum();

        SleepScheduleConfig sleepCfg = sleepConfigRepository.findByUserId(userId)
                .orElseGet(() -> sleepConfigRepository.save(SleepScheduleConfig.builder().user(user).build()));

        List<WellnessCheckIn> checkIns = wellnessCheckInRepository.findTop30ByUserIdOrderByCheckInDateDescIdDesc(userId);
        WeeklyWellnessReportDto report = buildWeeklyWellnessReport(userId);

        return SmartReminderStateResponse.builder()
                .reminders(reminders.stream().map(this::toResponse).collect(Collectors.toList()))
                .completionHistory(history.stream().map(this::toCompletionDto).collect(Collectors.toList()))
                .waterGoal(toWaterGoalDto(waterGoal))
                .todayWaterLogs(todayWater.stream().map(this::toWaterLogDto).collect(Collectors.toList()))
                .totalWaterConsumedMl(consumedMl)
                .sleepConfig(toSleepConfigDto(sleepCfg))
                .wellnessCheckIns(checkIns.stream().map(this::toWellnessDto).collect(Collectors.toList()))
                .weeklyWellnessReport(report)
                .build();
    }

    public List<ReminderResponse> getUserReminders(Long userId) {
        return reminderRepository.findByUserId(userId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public List<ReminderResponse> seedDefaultReminders(Long userId) {
        User user = requireUser(userId);
        List<Reminder> existing = reminderRepository.findByUserId(userId);
        return seedMissingDefaultsInternal(user, existing).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    private List<Reminder> seedMissingDefaultsInternal(User user, List<Reminder> existing) {
        LocalTime wakeTime = sleepConfigRepository.findByUserId(user.getId())
                .map(SleepScheduleConfig::getTargetWakeTime)
                .orElse(LocalTime.of(6, 30));
        Set<String> existingKeys = existing.stream()
                .map(r -> (r.getCategory() + ":" + (r.getSubType() != null ? r.getSubType() : r.getTitle())).toUpperCase())
                .collect(Collectors.toSet());
        List<Reminder> toCreate = new ArrayList<>();
        for (Reminder candidate : buildDefaultReminders(user, wakeTime)) {
            String key = (candidate.getCategory() + ":" + candidate.getSubType()).toUpperCase();
            if (!existingKeys.contains(key)) {
                toCreate.add(candidate);
            }
        }
        if (toCreate.isEmpty()) {
            return existing;
        }
        List<Reminder> all = new ArrayList<>(existing);
        all.addAll(reminderRepository.saveAll(toCreate));
        return all;
    }

    private Reminder buildWaterBreakReminder(User user, WaterGoalPreference pref) {
        int interval = pref.getIntervalMinutes() != null && pref.getIntervalMinutes() >= 15 ? pref.getIntervalMinutes() : 60;
        int cup = pref.getCupSizeMl() != null && pref.getCupSizeMl() >= 50 ? pref.getCupSizeMl() : 250;
        return Reminder.builder()
                .user(user)
                .title("Water Break Reminder (Every " + (interval == 60 ? "1 Hour" : interval + " Min") + ")")
                .reminderTime(LocalTime.of(8, 0))
                .category("HYDRATION")
                .subType("WATER_INTERVAL")
                .description("Take a water break after every 1 hour and drink " + cup + " ml water to stay hydrated.")
                .frequency("INTERVAL")
                .intervalMinutes(interval)
                .activeStartTime(pref.getWindowStart() != null ? pref.getWindowStart() : LocalTime.of(7, 0))
                .activeEndTime(pref.getWindowEnd() != null ? pref.getWindowEnd() : LocalTime.of(21, 0))
                .daysOfWeekCsv("MON,TUE,WED,THU,FRI,SAT,SUN")
                .waterAmountMl(cup)
                .soundEnabled(true)
                .enabled(pref.isAutoRemindersEnabled())
                .build();
    }

    private Map<String, LocalTime> computeWakeScheduleTimes(LocalTime wakeTime) {
        LocalTime w = wakeTime != null ? wakeTime : LocalTime.of(6, 30);
        Map<String, LocalTime> map = new LinkedHashMap<>();
        map.put("MORNING_YOGA", w);
        map.put("MORNING_WATER", w.plusMinutes(15));
        map.put("PRANAYAMA", w.plusMinutes(45));
        map.put("BREAKFAST", w.plusMinutes(120));
        map.put("LUNCH", w.plusMinutes(375));
        map.put("SNACK", w.plusMinutes(615));
        map.put("WALKING", w.plusMinutes(675));
        map.put("EVENING_STRETCH", w.plusMinutes(750));
        map.put("DINNER", w.plusMinutes(795));
        return map;
    }

    private LocalTime computeWaterWindowStart(LocalTime wakeTime, int intervalMins) {
        LocalTime w = wakeTime != null ? wakeTime : LocalTime.of(6, 30);
        int startM = Math.max(0, Math.min(23 * 60, w.toSecondOfDay() / 60 + 30));
        return LocalTime.of(startM / 60, startM % 60);
    }

    private LocalTime computeWaterWindowEnd(LocalTime wakeTime, int intervalMins) {
        LocalTime w = wakeTime != null ? wakeTime : LocalTime.of(6, 30);
        int safeInterval = intervalMins >= 15 ? intervalMins : 60;
        int startM = Math.max(0, Math.min(23 * 60, w.toSecondOfDay() / 60 + 30));
        int endM = Math.max(startM + safeInterval, Math.min(23 * 60 + 45, w.toSecondOfDay() / 60 + 870));
        return LocalTime.of(endM / 60, endM % 60);
    }

    private List<Reminder> buildDefaultReminders(User user, LocalTime wakeTime) {
        Map<String, LocalTime> times = computeWakeScheduleTimes(wakeTime);
        LocalTime wStart = computeWaterWindowStart(wakeTime, 60);
        LocalTime wEnd = computeWaterWindowEnd(wakeTime, 60);
        LocalTime bedtime = (wakeTime != null ? wakeTime : LocalTime.of(6, 30)).plusMinutes(960);
        return List.of(
                Reminder.builder()
                        .user(user).title("Water Break Reminder (Every 1 Hour)")
                        .reminderTime(wStart.plusMinutes(60)).category("HYDRATION").subType("WATER_INTERVAL")
                        .description("Take a water break after every 1 hour and drink 250 ml water to stay hydrated.")
                        .frequency("INTERVAL").intervalMinutes(60)
                        .activeStartTime(wStart).activeEndTime(wEnd)
                        .daysOfWeekCsv("MON,TUE,WED,THU,FRI,SAT,SUN").waterAmountMl(250).soundEnabled(true).enabled(true).build(),
                Reminder.builder()
                        .user(user).title("Ushapan (Morning Warm Copper Water)")
                        .reminderTime(times.get("MORNING_WATER")).category("HYDRATION").subType("MORNING_WATER")
                        .description("Sip 250 ml warm water stored overnight in a copper vessel to awaken Agni.")
                        .frequency("DAILY").daysOfWeekCsv("MON,TUE,WED,THU,FRI,SAT,SUN")
                        .waterAmountMl(250).soundEnabled(true).enabled(true).build(),
                Reminder.builder()
                        .user(user).title("Morning Yoga & Surya Namaskar")
                        .reminderTime(times.get("MORNING_YOGA")).category("YOGA_EXERCISE").subType("MORNING_YOGA")
                        .description("20 minutes of gentle Surya Namaskar and joint mobility before breakfast.")
                        .frequency("DAILY").daysOfWeekCsv("MON,TUE,WED,THU,FRI,SAT,SUN").soundEnabled(true).enabled(true).build(),
                Reminder.builder()
                        .user(user).title("Pranayama & Breathwork (Anulom Vilom)")
                        .reminderTime(times.get("PRANAYAMA")).category("YOGA_EXERCISE").subType("PRANAYAMA")
                        .description("10 minutes of Nadi Shodhana and Bhramari Pranayama for nervous balance.")
                        .frequency("DAILY").daysOfWeekCsv("MON,TUE,WED,THU,FRI,SAT,SUN").soundEnabled(true).enabled(true).build(),
                Reminder.builder()
                        .user(user).title("Shatapavali & Brisk Walk")
                        .reminderTime(times.get("WALKING")).category("YOGA_EXERCISE").subType("WALKING")
                        .description("25-minute brisk walk or light outdoor workout to support circulation.")
                        .frequency("DAILY").daysOfWeekCsv("MON,TUE,WED,THU,FRI,SAT,SUN").soundEnabled(true).enabled(true).build(),
                Reminder.builder()
                        .user(user).title("Evening Stretching & Spinal Release")
                        .reminderTime(times.get("EVENING_STRETCH")).category("YOGA_EXERCISE").subType("EVENING_STRETCH")
                        .description("10 minutes of gentle cat-cow, child's pose, and hamstring release.")
                        .frequency("DAILY").daysOfWeekCsv("MON,TUE,WED,THU,FRI,SAT,SUN").soundEnabled(true).enabled(true).build(),
                Reminder.builder()
                        .user(user).title("Breakfast Timing (Nourishing Start)")
                        .reminderTime(times.get("BREAKFAST")).category("MEAL").subType("BREAKFAST")
                        .description("Warm, freshly prepared breakfast suited to your morning Agni.")
                        .frequency("DAILY").daysOfWeekCsv("MON,TUE,WED,THU,FRI,SAT,SUN").soundEnabled(true).enabled(true).build(),
                Reminder.builder()
                        .user(user).title("Lunch Timing (Peak Pitta Agni)")
                        .reminderTime(times.get("LUNCH")).category("MEAL").subType("LUNCH")
                        .description("Eat your main balanced meal while midday digestive fire is strongest.")
                        .frequency("DAILY").daysOfWeekCsv("MON,TUE,WED,THU,FRI,SAT,SUN").soundEnabled(true).enabled(true).build(),
                Reminder.builder()
                        .user(user).title("Evening Snack Timing")
                        .reminderTime(times.get("SNACK")).category("MEAL").subType("SNACK")
                        .description("Light snack such as roasted makhana, soaked nuts, or seasonal fruit.")
                        .frequency("DAILY").daysOfWeekCsv("MON,TUE,WED,THU,FRI,SAT,SUN").soundEnabled(true).enabled(true).build(),
                Reminder.builder()
                        .user(user).title("Dinner Timing (Light & Early)")
                        .reminderTime(times.get("DINNER")).category("MEAL").subType("DINNER")
                        .description("Finish a warm, easy-to-digest dinner 2–3 hours before sleep.")
                        .frequency("DAILY").daysOfWeekCsv("MON,TUE,WED,THU,FRI,SAT,SUN").soundEnabled(true).enabled(true).build(),
                Reminder.builder()
                        .user(user).title("Night Relaxation & Meditation")
                        .reminderTime(bedtime.minusMinutes(20)).category("SLEEP").subType("RELAXATION")
                        .description("10 minutes of Yoga Nidra, guided breathing, or gratitude reflection.")
                        .frequency("DAILY").daysOfWeekCsv("MON,TUE,WED,THU,FRI,SAT,SUN").soundEnabled(true).enabled(true).build(),
                Reminder.builder()
                        .user(user).title("Consistent Bedtime (Lights Out)")
                        .reminderTime(bedtime).category("SLEEP").subType("BEDTIME")
                        .description("Sleep on schedule to align circadian rhythm and Kapha restorative rest.")
                        .frequency("DAILY").daysOfWeekCsv("MON,TUE,WED,THU,FRI,SAT,SUN").soundEnabled(true).enabled(true).build()
        );
    }

    @Transactional
    public ReminderResponse createReminder(Long userId, ReminderRequest request) {
        User user = requireUser(userId);
        Reminder reminder = Reminder.builder()
                .user(user)
                .title(request.getTitle())
                .reminderTime(parseTimeOrDefault(request.getReminderTime(), LocalTime.of(8, 0)))
                .category(request.getCategory() != null ? request.getCategory() : "HYDRATION")
                .subType(request.getSubType())
                .description(request.getDescription() != null ? request.getDescription() : "Daily AyurWell routine reminder")
                .frequency(request.getFrequency() != null ? request.getFrequency() : "DAILY")
                .intervalMinutes(request.getIntervalMinutes())
                .activeStartTime(request.getActiveStartTime() != null ? parseTimeOrDefault(request.getActiveStartTime(), LocalTime.of(7, 0)) : null)
                .activeEndTime(request.getActiveEndTime() != null ? parseTimeOrDefault(request.getActiveEndTime(), LocalTime.of(21, 0)) : null)
                .daysOfWeekCsv(request.getDaysOfWeekCsv() != null && !request.getDaysOfWeekCsv().isBlank()
                        ? request.getDaysOfWeekCsv() : "MON,TUE,WED,THU,FRI,SAT,SUN")
                .waterAmountMl(request.getWaterAmountMl())
                .soundEnabled(request.getSoundEnabled() != null ? request.getSoundEnabled() : true)
                .enabled(request.getEnabled() != null ? request.getEnabled() : true)
                .build();

        return toResponse(reminderRepository.save(reminder));
    }

    @Transactional
    public ReminderResponse updateReminder(Long userId, Long id, ReminderRequest request) {
        Reminder r = reminderRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new RuntimeException("Reminder not found"));

        if (request.getTitle() != null) r.setTitle(request.getTitle());
        if (request.getReminderTime() != null) r.setReminderTime(parseTimeOrDefault(request.getReminderTime(), r.getReminderTime()));
        if (request.getCategory() != null) r.setCategory(request.getCategory());
        if (request.getSubType() != null) r.setSubType(request.getSubType());
        if (request.getDescription() != null) r.setDescription(request.getDescription());
        if (request.getFrequency() != null) r.setFrequency(request.getFrequency());
        r.setIntervalMinutes(request.getIntervalMinutes());
        if (request.getActiveStartTime() != null) {
            r.setActiveStartTime(parseTimeOrDefault(request.getActiveStartTime(), LocalTime.of(7, 0)));
        }
        if (request.getActiveEndTime() != null) {
            r.setActiveEndTime(parseTimeOrDefault(request.getActiveEndTime(), LocalTime.of(21, 0)));
        }
        if (request.getDaysOfWeekCsv() != null && !request.getDaysOfWeekCsv().isBlank()) {
            r.setDaysOfWeekCsv(request.getDaysOfWeekCsv());
        }
        r.setWaterAmountMl(request.getWaterAmountMl());
        if (request.getSnoozedUntilIso() != null) {
            r.setSnoozedUntilIso(request.getSnoozedUntilIso().isBlank() ? null : request.getSnoozedUntilIso());
        }
        if (request.getSoundEnabled() != null) r.setSoundEnabled(request.getSoundEnabled());
        if (request.getEnabled() != null) r.setEnabled(request.getEnabled());

        return toResponse(reminderRepository.save(r));
    }

    @Transactional
    public ReminderResponse toggleReminder(Long userId, Long id) {
        Reminder r = reminderRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new RuntimeException("Reminder not found"));
        r.setEnabled(!r.isEnabled());
        return toResponse(reminderRepository.save(r));
    }

    @Transactional
    public CompletionLogDto completeReminder(Long userId, Long id, CompleteReminderRequest request) {
        User user = requireUser(userId);
        Reminder r = reminderRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new RuntimeException("Reminder not found"));

        String nowIso = Instant.now().toString();
        LocalDate today = LocalDate.now();
        r.setLastCompletedAtIso(nowIso);
        r.setLastTriggeredDate(today);
        r.setSnoozedUntilIso(null);
        reminderRepository.save(r);

        Integer waterLogged = null;
        if ("HYDRATION".equalsIgnoreCase(r.getCategory())) {
            int ml = (request != null && request.getWaterMlOverride() != null && request.getWaterMlOverride() > 0)
                    ? request.getWaterMlOverride()
                    : (r.getWaterAmountMl() != null && r.getWaterAmountMl() > 0 ? r.getWaterAmountMl() : 250);
            waterLogged = ml;
            recordWaterLogInternal(user, ml, "Completed: " + r.getTitle());
        }

        ReminderCompletionLog log = ReminderCompletionLog.builder()
                .user(user)
                .reminderId(r.getId())
                .reminderTitle(r.getTitle())
                .category(r.getCategory())
                .subType(r.getSubType())
                .actionStatus("COMPLETED")
                .logDate(today)
                .loggedAtIso(nowIso)
                .waterMlLogged(waterLogged)
                .notes(request != null ? request.getNotes() : null)
                .build();

        return toCompletionDto(completionLogRepository.save(log));
    }

    @Transactional
    public ReminderResponse snoozeReminder(Long userId, Long id, int minutes) {
        User user = requireUser(userId);
        Reminder r = reminderRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new RuntimeException("Reminder not found"));

        int mins = Math.max(1, Math.min(180, minutes));
        String snoozedUntil = Instant.now().plusSeconds(mins * 60L).toString();
        r.setSnoozedUntilIso(snoozedUntil);
        Reminder saved = reminderRepository.save(r);

        completionLogRepository.save(ReminderCompletionLog.builder()
                .user(user)
                .reminderId(r.getId())
                .reminderTitle(r.getTitle())
                .category(r.getCategory())
                .subType(r.getSubType())
                .actionStatus("SNOOZED")
                .logDate(LocalDate.now())
                .loggedAtIso(Instant.now().toString())
                .notes("Snoozed for " + mins + " mins")
                .build());

        return toResponse(saved);
    }

    @Transactional
    public void deleteReminder(Long userId, Long id) {
        Reminder r = reminderRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new RuntimeException("Reminder not found"));
        reminderRepository.delete(r);
    }

    @Transactional
    public WaterGoalDto updateWaterGoal(Long userId, WaterGoalDto request) {
        User user = requireUser(userId);
        WaterGoalPreference pref = waterGoalRepository.findByUserId(userId)
                .orElseGet(() -> WaterGoalPreference.builder().user(user).build());

        if (request.getDailyGoalMl() != null && request.getDailyGoalMl() >= 500) {
            pref.setDailyGoalMl(request.getDailyGoalMl());
        }
        if (request.getCupSizeMl() != null && request.getCupSizeMl() >= 50) {
            pref.setCupSizeMl(request.getCupSizeMl());
        }
        if (request.getIntervalMinutes() != null && request.getIntervalMinutes() >= 15) {
            pref.setIntervalMinutes(request.getIntervalMinutes());
        }
        if (request.getWindowStart() != null) {
            pref.setWindowStart(parseTimeOrDefault(request.getWindowStart(), LocalTime.of(7, 0)));
        }
        if (request.getWindowEnd() != null) {
            pref.setWindowEnd(parseTimeOrDefault(request.getWindowEnd(), LocalTime.of(21, 0)));
        }
        pref.setAutoRemindersEnabled(request.isAutoRemindersEnabled());

        WaterGoalPreference saved = waterGoalRepository.save(pref);

        // Keep interval water reminder synced with user's water preference
        List<Reminder> userReminders = reminderRepository.findByUserId(userId);
        Optional<Reminder> existingInterval = userReminders.stream()
                .filter(rem -> "HYDRATION".equalsIgnoreCase(rem.getCategory())
                        && ("WATER_INTERVAL".equalsIgnoreCase(rem.getSubType()) || "INTERVAL".equalsIgnoreCase(rem.getFrequency())))
                .findFirst();
        if (existingInterval.isPresent()) {
            Reminder rem = existingInterval.get();
            rem.setIntervalMinutes(saved.getIntervalMinutes());
            rem.setWaterAmountMl(saved.getCupSizeMl());
            rem.setActiveStartTime(saved.getWindowStart());
            rem.setActiveEndTime(saved.getWindowEnd());
            rem.setEnabled(saved.isAutoRemindersEnabled());
            reminderRepository.save(rem);
        } else if (saved.isAutoRemindersEnabled()) {
            reminderRepository.save(buildWaterBreakReminder(user, saved));
        }

        return toWaterGoalDto(saved);
    }

    @Transactional
    public WaterLogDto logWaterIntake(Long userId, WaterLogRequest request) {
        User user = requireUser(userId);
        int amountMl = request.getAmountMl() != null && request.getAmountMl() > 0 ? request.getAmountMl() : 250;
        WaterIntakeLog saved = recordWaterLogInternal(user, amountMl, request.getNote() != null ? request.getNote() : "Water intake logged");
        return toWaterLogDto(saved);
    }

    @Transactional
    public void deleteWaterLog(Long userId, Long logId) {
        WaterIntakeLog entry = waterIntakeLogRepository.findByIdAndUserId(logId, userId)
                .orElseThrow(() -> new RuntimeException("Water log not found"));
        LocalDate date = entry.getLogDate();
        waterIntakeLogRepository.delete(entry);
        syncDailyHealthWater(requireUser(userId), date);
    }

    private WaterIntakeLog recordWaterLogInternal(User user, int amountMl, String note) {
        LocalDate today = LocalDate.now();
        String nowIso = Instant.now().toString();
        WaterIntakeLog entry = waterIntakeLogRepository.save(WaterIntakeLog.builder()
                .user(user)
                .logDate(today)
                .amountMl(amountMl)
                .loggedAtIso(nowIso)
                .note(note)
                .build());
        reminderRepository.findByUserId(user.getId()).stream()
                .filter(rem -> "HYDRATION".equalsIgnoreCase(rem.getCategory()) && "INTERVAL".equalsIgnoreCase(rem.getFrequency()))
                .forEach(rem -> {
                    rem.setLastCompletedAtIso(nowIso);
                    rem.setLastTriggeredDate(today);
                    rem.setSnoozedUntilIso(null);
                    reminderRepository.save(rem);
                });
        syncDailyHealthWater(user, today);
        return entry;
    }

    private void syncDailyHealthWater(User user, LocalDate date) {
        List<WaterIntakeLog> logs = waterIntakeLogRepository.findByUserIdAndLogDateOrderByIdDesc(user.getId(), date);
        double liters = Math.round((logs.stream().mapToInt(w -> w.getAmountMl() != null ? w.getAmountMl() : 0).sum() / 1000.0) * 100.0) / 100.0;
        DailyHealthLog healthLog = dailyHealthLogRepository.findByUserIdAndLogDate(user.getId(), date)
                .orElseGet(() -> DailyHealthLog.builder()
                        .user(user)
                        .logDate(date)
                        .caloriesConsumed(0.0)
                        .energyLevelRating(7)
                        .digestionQualityRating(8)
                        .ayurScoreToday(80)
                        .build());
        healthLog.setWaterIntakeLiters(liters);
        dailyHealthLogRepository.save(healthLog);
    }

    @Transactional
    public SleepConfigDto updateSleepConfig(Long userId, SleepConfigDto request) {
        User user = requireUser(userId);
        SleepScheduleConfig cfg = sleepConfigRepository.findByUserId(userId)
                .orElseGet(() -> SleepScheduleConfig.builder().user(user).build());

        LocalTime bedtime = parseTimeOrDefault(request.getTargetBedtime(), LocalTime.of(22, 30));
        LocalTime wakeTime = parseTimeOrDefault(request.getTargetWakeTime(), LocalTime.of(6, 30));
        int screenMins = request.getScreenOffMinutesBefore() != null ? Math.max(15, request.getScreenOffMinutesBefore()) : 45;
        int relaxMins = request.getRelaxationMinutesBefore() != null ? Math.max(5, request.getRelaxationMinutesBefore()) : 20;

        cfg.setTargetBedtime(bedtime);
        cfg.setTargetWakeTime(wakeTime);
        cfg.setScreenOffMinutesBefore(screenMins);
        cfg.setRelaxationMinutesBefore(relaxMins);
        cfg.setConsistentScheduleEnabled(request.isConsistentScheduleEnabled());

        SleepScheduleConfig saved = sleepConfigRepository.save(cfg);

        // Shift water intake active window to follow wake time
        WaterGoalPreference waterPref = waterGoalRepository.findByUserId(userId).orElse(null);
        int intervalMins = (waterPref != null && waterPref.getIntervalMinutes() != null && waterPref.getIntervalMinutes() >= 15)
                ? waterPref.getIntervalMinutes() : 60;
        LocalTime waterStart = computeWaterWindowStart(wakeTime, intervalMins);
        LocalTime waterEnd = computeWaterWindowEnd(wakeTime, intervalMins);
        if (waterPref != null) {
            waterPref.setWindowStart(waterStart);
            waterPref.setWindowEnd(waterEnd);
            waterGoalRepository.save(waterPref);
        }

        // Recalculate daily Dinacharya timetable & sleep reminders based on wakeTime / bedtime
        Map<String, LocalTime> wakeSchedule = computeWakeScheduleTimes(wakeTime);
        List<Reminder> allReminders = reminderRepository.findByUserId(userId);
        for (Reminder rem : allReminders) {
            String sub = rem.getSubType() != null ? rem.getSubType().toUpperCase() : "";
            if (wakeSchedule.containsKey(sub)) {
                rem.setReminderTime(wakeSchedule.get(sub));
                reminderRepository.save(rem);
            } else if ("HYDRATION".equalsIgnoreCase(rem.getCategory())
                    && ("WATER_INTERVAL".equals(sub) || "INTERVAL".equalsIgnoreCase(rem.getFrequency()))) {
                int remInterval = (rem.getIntervalMinutes() != null && rem.getIntervalMinutes() >= 15)
                        ? rem.getIntervalMinutes() : intervalMins;
                int firstM = Math.min(waterEnd.toSecondOfDay() / 60, waterStart.toSecondOfDay() / 60 + remInterval);
                rem.setActiveStartTime(waterStart);
                rem.setActiveEndTime(waterEnd);
                rem.setReminderTime(LocalTime.of(firstM / 60, firstM % 60));
                reminderRepository.save(rem);
            } else if ("SLEEP".equalsIgnoreCase(rem.getCategory())) {
                if ("BEDTIME".equals(sub)) {
                    rem.setReminderTime(bedtime);
                    rem.setEnabled(saved.isConsistentScheduleEnabled());
                    reminderRepository.save(rem);
                } else if ("SCREEN_FREE".equals(sub)) {
                    rem.setReminderTime(bedtime.minusMinutes(screenMins));
                    rem.setEnabled(saved.isConsistentScheduleEnabled());
                    reminderRepository.save(rem);
                } else if ("RELAXATION".equals(sub)) {
                    rem.setReminderTime(bedtime.minusMinutes(relaxMins));
                    rem.setEnabled(saved.isConsistentScheduleEnabled());
                    reminderRepository.save(rem);
                }
            }
        }

        return toSleepConfigDto(saved);
    }

    @Transactional
    public WellnessCheckInDto saveWellnessCheckIn(Long userId, WellnessCheckInRequest request) {
        User user = requireUser(userId);
        LocalDate date = request.getCheckInDate() != null ? request.getCheckInDate() : LocalDate.now();
        WellnessCheckIn checkIn = wellnessCheckInRepository.findTopByUserIdAndCheckInDateOrderByIdDesc(userId, date)
                .orElseGet(() -> WellnessCheckIn.builder().user(user).checkInDate(date).build());

        checkIn.setMood(request.getMood() != null ? request.getMood() : "Balanced");
        checkIn.setEnergyLevel(request.getEnergyLevel() != null ? Math.max(1, Math.min(10, request.getEnergyLevel())) : 7);
        checkIn.setSkinCondition(request.getSkinCondition() != null ? request.getSkinCondition() : "Normal");
        checkIn.setSleepHours(request.getSleepHours());
        checkIn.setJournalEntry(request.getJournalEntry());
        checkIn.setCreatedAtIso(Instant.now().toString());

        WellnessCheckIn saved = wellnessCheckInRepository.save(checkIn);

        // Log completion for wellness reminder if present
        reminderRepository.findByUserId(userId).stream()
                .filter(rem -> "WELLNESS_CHECKIN".equalsIgnoreCase(rem.getCategory()))
                .findFirst()
                .ifPresent(rem -> {
                    rem.setLastCompletedAtIso(Instant.now().toString());
                    rem.setLastTriggeredDate(date);
                    reminderRepository.save(rem);
                });

        return toWellnessDto(saved);
    }

    public WeeklyWellnessReportDto buildWeeklyWellnessReport(Long userId) {
        LocalDate end = LocalDate.now();
        LocalDate start = end.minusDays(6);
        List<WellnessCheckIn> weekly = wellnessCheckInRepository
                .findByUserIdAndCheckInDateBetweenOrderByCheckInDateAsc(userId, start, end);

        double avgEnergy = weekly.isEmpty() ? 0.0
                : Math.round(weekly.stream().mapToInt(w -> w.getEnergyLevel() != null ? w.getEnergyLevel() : 0).average().orElse(0.0) * 10.0) / 10.0;

        List<Double> sleeps = weekly.stream().map(WellnessCheckIn::getSleepHours).filter(Objects::nonNull).collect(Collectors.toList());
        double avgSleep = sleeps.isEmpty() ? 0.0
                : Math.round(sleeps.stream().mapToDouble(Double::doubleValue).average().orElse(0.0) * 10.0) / 10.0;

        Map<String, Long> moodCounts = weekly.stream()
                .map(WellnessCheckIn::getMood)
                .filter(Objects::nonNull)
                .collect(Collectors.groupingBy(Function.identity(), Collectors.counting()));

        String dominantMood = moodCounts.entrySet().stream()
                .max(Map.Entry.comparingByValue())
                .map(Map.Entry::getKey)
                .orElse("No check-ins yet");

        String dominantSkin = weekly.stream()
                .map(WellnessCheckIn::getSkinCondition)
                .filter(Objects::nonNull)
                .collect(Collectors.groupingBy(Function.identity(), Collectors.counting()))
                .entrySet().stream()
                .max(Map.Entry.comparingByValue())
                .map(Map.Entry::getKey)
                .orElse("No skin logs yet");

        // Calculate consecutive streak ending today or yesterday
        Set<LocalDate> dates = weekly.stream().map(WellnessCheckIn::getCheckInDate).collect(Collectors.toSet());
        int streak = 0;
        LocalDate cursor = dates.contains(end) ? end : end.minusDays(1);
        while (dates.contains(cursor)) {
            streak++;
            cursor = cursor.minusDays(1);
        }

        return WeeklyWellnessReportDto.builder()
                .totalCheckInsLast7Days(weekly.size())
                .averageEnergyLevel(avgEnergy)
                .averageSleepHours(avgSleep)
                .dominantMood(dominantMood)
                .dominantSkinCondition(dominantSkin)
                .currentStreakDays(streak)
                .moodCounts(moodCounts)
                .entries(weekly.stream().map(this::toWellnessDto).collect(Collectors.toList()))
                .build();
    }

    private ReminderResponse toResponse(Reminder r) {
        return ReminderResponse.builder()
                .id(r.getId())
                .title(r.getTitle())
                .reminderTime(formatTime(r.getReminderTime()))
                .category(r.getCategory())
                .subType(r.getSubType())
                .description(r.getDescription())
                .frequency(r.getFrequency() != null ? r.getFrequency() : "DAILY")
                .intervalMinutes(r.getIntervalMinutes())
                .activeStartTime(r.getActiveStartTime() != null ? formatTime(r.getActiveStartTime()) : null)
                .activeEndTime(r.getActiveEndTime() != null ? formatTime(r.getActiveEndTime()) : null)
                .daysOfWeekCsv(r.getDaysOfWeekCsv() != null ? r.getDaysOfWeekCsv() : "MON,TUE,WED,THU,FRI,SAT,SUN")
                .waterAmountMl(r.getWaterAmountMl())
                .snoozedUntilIso(r.getSnoozedUntilIso())
                .lastCompletedAtIso(r.getLastCompletedAtIso())
                .lastTriggeredDate(r.getLastTriggeredDate())
                .soundEnabled(r.getSoundEnabled() == null || r.getSoundEnabled())
                .enabled(r.isEnabled())
                .build();
    }

    private CompletionLogDto toCompletionDto(ReminderCompletionLog log) {
        return CompletionLogDto.builder()
                .id(log.getId())
                .reminderId(log.getReminderId())
                .reminderTitle(log.getReminderTitle())
                .category(log.getCategory())
                .subType(log.getSubType())
                .actionStatus(log.getActionStatus())
                .logDate(log.getLogDate())
                .loggedAtIso(log.getLoggedAtIso())
                .waterMlLogged(log.getWaterMlLogged())
                .notes(log.getNotes())
                .build();
    }

    private WaterGoalDto toWaterGoalDto(WaterGoalPreference p) {
        return WaterGoalDto.builder()
                .dailyGoalMl(p.getDailyGoalMl())
                .cupSizeMl(p.getCupSizeMl())
                .intervalMinutes(p.getIntervalMinutes())
                .windowStart(formatTime(p.getWindowStart()))
                .windowEnd(formatTime(p.getWindowEnd()))
                .autoRemindersEnabled(p.isAutoRemindersEnabled())
                .build();
    }

    private WaterLogDto toWaterLogDto(WaterIntakeLog w) {
        return WaterLogDto.builder()
                .id(w.getId())
                .logDate(w.getLogDate())
                .amountMl(w.getAmountMl())
                .loggedAtIso(w.getLoggedAtIso())
                .note(w.getNote())
                .build();
    }

    private SleepConfigDto toSleepConfigDto(SleepScheduleConfig s) {
        return SleepConfigDto.builder()
                .targetBedtime(formatTime(s.getTargetBedtime()))
                .targetWakeTime(formatTime(s.getTargetWakeTime()))
                .screenOffMinutesBefore(s.getScreenOffMinutesBefore())
                .relaxationMinutesBefore(s.getRelaxationMinutesBefore())
                .consistentScheduleEnabled(s.isConsistentScheduleEnabled())
                .build();
    }

    private WellnessCheckInDto toWellnessDto(WellnessCheckIn c) {
        return WellnessCheckInDto.builder()
                .id(c.getId())
                .checkInDate(c.getCheckInDate())
                .mood(c.getMood())
                .energyLevel(c.getEnergyLevel())
                .skinCondition(c.getSkinCondition())
                .sleepHours(c.getSleepHours())
                .journalEntry(c.getJournalEntry())
                .createdAtIso(c.getCreatedAtIso())
                .build();
    }
}
