package com.ayurwell.dto;

import lombok.*;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;

public class ReminderDTOs {

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ReminderRequest {
        private String title;
        private String reminderTime; // "08:00"
        private String category; // HYDRATION, YOGA_EXERCISE, MEAL, SLEEP, WELLNESS_CHECKIN, HERBAL_TEA
        private String subType;
        private String description;
        private String frequency; // DAILY, INTERVAL, WEEKDAYS, WEEKENDS, CUSTOM_DAYS, ONCE
        private Integer intervalMinutes;
        private String activeStartTime; // "07:00"
        private String activeEndTime;   // "21:00"
        private String daysOfWeekCsv;
        private Integer waterAmountMl;
        private String snoozedUntilIso;
        private Boolean soundEnabled;
        private Boolean enabled;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ReminderResponse {
        private Long id;
        private String title;
        private String reminderTime; // formatted "HH:mm"
        private String category;
        private String subType;
        private String description;
        private String frequency;
        private Integer intervalMinutes;
        private String activeStartTime;
        private String activeEndTime;
        private String daysOfWeekCsv;
        private Integer waterAmountMl;
        private String snoozedUntilIso;
        private String lastCompletedAtIso;
        private LocalDate lastTriggeredDate;
        private boolean soundEnabled;
        private boolean enabled;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CompleteReminderRequest {
        private String notes;
        private Integer waterMlOverride;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class SnoozeReminderRequest {
        private Integer minutes;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CompletionLogDto {
        private Long id;
        private Long reminderId;
        private String reminderTitle;
        private String category;
        private String subType;
        private String actionStatus;
        private LocalDate logDate;
        private String loggedAtIso;
        private Integer waterMlLogged;
        private String notes;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class WaterGoalDto {
        private Integer dailyGoalMl;
        private Integer cupSizeMl;
        private Integer intervalMinutes;
        private String windowStart;
        private String windowEnd;
        private boolean autoRemindersEnabled;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class WaterLogRequest {
        private Integer amountMl;
        private String note;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class WaterLogDto {
        private Long id;
        private LocalDate logDate;
        private Integer amountMl;
        private String loggedAtIso;
        private String note;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class SleepConfigDto {
        private String targetBedtime;
        private String targetWakeTime;
        private Integer screenOffMinutesBefore;
        private Integer relaxationMinutesBefore;
        private boolean consistentScheduleEnabled;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class WellnessCheckInRequest {
        private LocalDate checkInDate;
        private String mood;
        private Integer energyLevel;
        private String skinCondition;
        private Double sleepHours;
        private String journalEntry;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class WellnessCheckInDto {
        private Long id;
        private LocalDate checkInDate;
        private String mood;
        private Integer energyLevel;
        private String skinCondition;
        private Double sleepHours;
        private String journalEntry;
        private String createdAtIso;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class WeeklyWellnessReportDto {
        private int totalCheckInsLast7Days;
        private double averageEnergyLevel;
        private double averageSleepHours;
        private String dominantMood;
        private String dominantSkinCondition;
        private int currentStreakDays;
        private Map<String, Long> moodCounts;
        private List<WellnessCheckInDto> entries;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class SmartReminderStateResponse {
        private List<ReminderResponse> reminders;
        private List<CompletionLogDto> completionHistory;
        private WaterGoalDto waterGoal;
        private List<WaterLogDto> todayWaterLogs;
        private Integer totalWaterConsumedMl;
        private SleepConfigDto sleepConfig;
        private List<WellnessCheckInDto> wellnessCheckIns;
        private WeeklyWellnessReportDto weeklyWellnessReport;
    }
}
