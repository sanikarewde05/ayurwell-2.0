package com.ayurwell.service;

import com.ayurwell.dto.FoodTrackingDTOs.*;
import com.ayurwell.entity.RawFoodComposition;
import com.ayurwell.entity.User;
import com.ayurwell.entity.UserMealLog;
import com.ayurwell.repository.RawFoodCompositionRepository;
import com.ayurwell.repository.UserMealLogRepository;
import com.ayurwell.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class FoodTrackingService {

    @Autowired
    private UserMealLogRepository mealLogRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RawFoodCompositionRepository rawFoodRepository;

    private static final DateTimeFormatter ISO_FORMATTER = DateTimeFormatter.ISO_LOCAL_DATE;

    @Transactional
    public DailyProgressSummaryResponse logMealConsumption(Long userId, MealLogRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + userId));

        LocalDate date = (request.getLogDate() != null && !request.getLogDate().isBlank())
                ? LocalDate.parse(request.getLogDate(), ISO_FORMATTER)
                : LocalDate.now();

        String slotKey = request.getMealSlot() != null ? request.getMealSlot().toUpperCase() : "BREAKFAST";
        String status = request.getConsumptionStatus() != null ? request.getConsumptionStatus() : "ATE_FULL_MEAL";

        UserMealLog log = mealLogRepository.findByUserAndLogDateAndMealSlot(user, date, slotKey)
                .orElse(UserMealLog.builder()
                        .user(user)
                        .logDate(date)
                        .mealSlot(slotKey)
                        .build());

        log.setConsumptionStatus(status);
        log.setPlannedFoodTitle(request.getPlannedFoodTitle());
        log.setPlannedFoodDescription(request.getPlannedFoodDescription());
        log.setConsumedAtTime(request.getConsumedAtTime());

        if ("SKIPPED_MEAL".equalsIgnoreCase(status)) {
            log.setActualFoodTitle("Skipped");
            log.setActualFoodDescription("Meal was skipped by user");
            log.setConsumptionPercentage(0.0);
            log.setQuantityConsumed("0% (Skipped)");
            log.setCalories(0.0);
            log.setProteinGrams(0.0);
            log.setCarbsGrams(0.0);
            log.setFatGrams(0.0);
            log.setFiberGrams(0.0);
        } else if ("ATE_FULL_MEAL".equalsIgnoreCase(status)) {
            log.setActualFoodTitle(request.getActualFoodTitle() != null ? request.getActualFoodTitle() : request.getPlannedFoodTitle());
            log.setActualFoodDescription(request.getActualFoodDescription() != null ? request.getActualFoodDescription() : request.getPlannedFoodDescription());
            log.setConsumptionPercentage(100.0);
            log.setQuantityConsumed(request.getQuantityConsumed() != null ? request.getQuantityConsumed() : "100% (Full Meal)");
            log.setCalories(request.getCalories() != null ? request.getCalories() : 0.0);
            log.setProteinGrams(request.getProteinGrams() != null ? request.getProteinGrams() : 0.0);
            log.setCarbsGrams(request.getCarbsGrams() != null ? request.getCarbsGrams() : 0.0);
            log.setFatGrams(request.getFatGrams() != null ? request.getFatGrams() : 0.0);
            log.setFiberGrams(request.getFiberGrams() != null ? request.getFiberGrams() : 0.0);
        } else if ("ATE_PARTIAL_MEAL".equalsIgnoreCase(status)) {
            double pct = request.getConsumptionPercentage() != null ? request.getConsumptionPercentage() : 50.0;
            log.setActualFoodTitle(request.getActualFoodTitle() != null ? request.getActualFoodTitle() : request.getPlannedFoodTitle());
            log.setActualFoodDescription(request.getActualFoodDescription() != null ? request.getActualFoodDescription() : request.getPlannedFoodDescription());
            log.setConsumptionPercentage(pct);
            log.setQuantityConsumed(request.getQuantityConsumed() != null ? request.getQuantityConsumed() : Math.round(pct) + "% of portion");
            log.setCalories(request.getCalories() != null ? request.getCalories() : 0.0);
            log.setProteinGrams(request.getProteinGrams() != null ? request.getProteinGrams() : 0.0);
            log.setCarbsGrams(request.getCarbsGrams() != null ? request.getCarbsGrams() : 0.0);
            log.setFatGrams(request.getFatGrams() != null ? request.getFatGrams() : 0.0);
            log.setFiberGrams(request.getFiberGrams() != null ? request.getFiberGrams() : 0.0);
        } else { // ATE_DIFFERENT_FOOD
            log.setActualFoodTitle(request.getActualFoodTitle() != null ? request.getActualFoodTitle() : "Custom Meal");
            log.setActualFoodDescription(request.getActualFoodDescription() != null ? request.getActualFoodDescription() : "Custom food items logged");
            log.setConsumptionPercentage(request.getConsumptionPercentage() != null ? request.getConsumptionPercentage() : 100.0);
            log.setQuantityConsumed(request.getQuantityConsumed() != null ? request.getQuantityConsumed() : "Custom portion");
            log.setCalories(request.getCalories() != null ? request.getCalories() : 0.0);
            log.setProteinGrams(request.getProteinGrams() != null ? request.getProteinGrams() : 0.0);
            log.setCarbsGrams(request.getCarbsGrams() != null ? request.getCarbsGrams() : 0.0);
            log.setFatGrams(request.getFatGrams() != null ? request.getFatGrams() : 0.0);
            log.setFiberGrams(request.getFiberGrams() != null ? request.getFiberGrams() : 0.0);
        }

        mealLogRepository.save(log);

        return getDailyProgress(userId, date,
                request.getTargetCalories(),
                request.getTargetProtein(),
                request.getTargetCarbs(),
                request.getTargetFat(),
                request.getTargetFiber());
    }

    @Transactional(readOnly = true)
    public DailyProgressSummaryResponse getDailyProgress(Long userId, LocalDate date,
                                                         Double targetCal, Double targetProt,
                                                         Double targetCarb, Double targetFt,
                                                         Double targetFib) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + userId));

        List<UserMealLog> logs = mealLogRepository.findByUserAndLogDate(user, date);

        double totalCalories = 0.0;
        double totalProtein = 0.0;
        double totalCarbs = 0.0;
        double totalFat = 0.0;
        double totalFiber = 0.0;
        int totalSkipped = 0;

        List<MealLogResponse> dtoList = new ArrayList<>();
        Map<String, MealLogResponse> slotMap = new LinkedHashMap<>();

        for (UserMealLog l : logs) {
            MealLogResponse dto = toResponseDTO(l);
            dtoList.add(dto);
            slotMap.put(l.getMealSlot().toUpperCase(), dto);

            if ("SKIPPED_MEAL".equalsIgnoreCase(l.getConsumptionStatus())) {
                totalSkipped++;
            } else {
                totalCalories += (l.getCalories() != null ? l.getCalories() : 0.0);
                totalProtein += (l.getProteinGrams() != null ? l.getProteinGrams() : 0.0);
                totalCarbs += (l.getCarbsGrams() != null ? l.getCarbsGrams() : 0.0);
                totalFat += (l.getFatGrams() != null ? l.getFatGrams() : 0.0);
                totalFiber += (l.getFiberGrams() != null ? l.getFiberGrams() : 0.0);
            }
        }

        int totalTracked = logs.size();
        int totalConsumed = totalTracked - totalSkipped;
        double completionPct = Math.min(100.0, (totalTracked / 5.0) * 100.0);

        // Targets (fallback to clinical standards if not provided)
        double targetCalories = (targetCal != null && targetCal > 0) ? targetCal : 1850.0;
        double targetProtein = (targetProt != null && targetProt > 0) ? targetProt : 65.0;
        double targetCarbs = (targetCarb != null && targetCarb > 0) ? targetCarb : 225.0;
        double targetFat = (targetFt != null && targetFt > 0) ? targetFt : 55.0;
        double targetFiber = (targetFib != null && targetFib > 0) ? targetFib : 35.0;

        // Friendly personalized message
        String friendlyMessage;
        if (totalTracked == 0) {
            friendlyMessage = "Not tracked yet. Confirm your meals today to see your verified nutrient progress!";
        } else if (totalTracked == 5) {
            if (totalSkipped == 0) {
                friendlyMessage = "Outstanding dedication! You've verified all 5 planned meals today. Here is your actual nutritional intake.";
            } else {
                friendlyMessage = "Daily log complete! You verified all 5 meals (" + totalSkipped + " skipped). Your actual nutritional intake is displayed below.";
            }
        } else {
            friendlyMessage = "Great progress! " + totalTracked + " of 5 meals verified today (" + (5 - totalTracked) + " remaining). Keep logging to complete your day.";
        }

        return DailyProgressSummaryResponse.builder()
                .date(date.format(ISO_FORMATTER))
                .totalPlannedMeals(5)
                .totalMealsTracked(totalTracked)
                .totalMealsSkipped(totalSkipped)
                .totalMealsConsumed(totalConsumed)
                .trackingCompletionPercentage(Math.round(completionPct * 10.0) / 10.0)
                .totalCaloriesConsumed(Math.round(totalCalories * 10.0) / 10.0)
                .totalProteinConsumed(Math.round(totalProtein * 10.0) / 10.0)
                .totalCarbsConsumed(Math.round(totalCarbs * 10.0) / 10.0)
                .totalFatConsumed(Math.round(totalFat * 10.0) / 10.0)
                .totalFiberConsumed(Math.round(totalFiber * 10.0) / 10.0)
                .targetCalories(targetCalories)
                .targetProtein(targetProtein)
                .targetCarbs(targetCarbs)
                .targetFat(targetFat)
                .targetFiber(targetFiber)
                .remainingCalories(Math.max(0.0, Math.round((targetCalories - totalCalories) * 10.0) / 10.0))
                .remainingProtein(Math.max(0.0, Math.round((targetProtein - totalProtein) * 10.0) / 10.0))
                .remainingCarbs(Math.max(0.0, Math.round((targetCarbs - totalCarbs) * 10.0) / 10.0))
                .remainingFat(Math.max(0.0, Math.round((targetFat - totalFat) * 10.0) / 10.0))
                .remainingFiber(Math.max(0.0, Math.round((targetFiber - totalFiber) * 10.0) / 10.0))
                .caloriesProgressPct(Math.min(100.0, Math.round((totalCalories / targetCalories * 100.0) * 10.0) / 10.0))
                .proteinProgressPct(Math.min(100.0, Math.round((totalProtein / targetProtein * 100.0) * 10.0) / 10.0))
                .carbsProgressPct(Math.min(100.0, Math.round((totalCarbs / targetCarbs * 100.0) * 10.0) / 10.0))
                .fatProgressPct(Math.min(100.0, Math.round((totalFat / targetFat * 100.0) * 10.0) / 10.0))
                .fiberProgressPct(Math.min(100.0, Math.round((totalFiber / targetFiber * 100.0) * 10.0) / 10.0))
                .friendlyMessage(friendlyMessage)
                .mealLogs(dtoList)
                .mealLogsBySlot(slotMap)
                .build();
    }

    @Transactional
    public DailyProgressSummaryResponse deleteMealLog(Long userId, String dateStr, String mealSlot) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + userId));

        LocalDate date = (dateStr != null && !dateStr.isBlank())
                ? LocalDate.parse(dateStr, ISO_FORMATTER)
                : LocalDate.now();

        mealLogRepository.deleteByUserAndLogDateAndMealSlot(user, date, mealSlot.toUpperCase());

        return getDailyProgress(userId, date, null, null, null, null, null);
    }

    @Transactional(readOnly = true)
    public List<FoodSearchItemDTO> searchFoods(String query) {
        List<RawFoodComposition> all = rawFoodRepository.findAll();
        String q = (query != null) ? query.trim().toLowerCase() : "";

        return all.stream()
                .filter(f -> q.isEmpty()
                        || f.getFoodName().toLowerCase().contains(q)
                        || (f.getCategory() != null && f.getCategory().toLowerCase().contains(q)))
                .limit(30)
                .map(f -> FoodSearchItemDTO.builder()
                        .id(f.getId())
                        .foodName(f.getFoodName())
                        .category(f.getCategory())
                        .servingSize(f.getServingSize() != null ? f.getServingSize() : "100g")
                        .energyKcal(f.getEnergyKcal() != null ? f.getEnergyKcal() : 0.0)
                        .proteinGrams(f.getProteinGrams() != null ? f.getProteinGrams() : 0.0)
                        .carbsGrams(f.getCarbsGrams() != null ? f.getCarbsGrams() : 0.0)
                        .fatGrams(f.getFatGrams() != null ? f.getFatGrams() : 0.0)
                        .fiberGrams(f.getFiberGrams() != null ? f.getFiberGrams() : 0.0)
                        .sanskritName(f.getAyurvedicProfile() != null ? f.getAyurvedicProfile().getSanskritName() : null)
                        .build())
                .collect(Collectors.toList());
    }

    private MealLogResponse toResponseDTO(UserMealLog log) {
        return MealLogResponse.builder()
                .id(log.getId())
                .logDate(log.getLogDate().format(ISO_FORMATTER))
                .mealSlot(log.getMealSlot())
                .consumptionStatus(log.getConsumptionStatus())
                .plannedFoodTitle(log.getPlannedFoodTitle())
                .plannedFoodDescription(log.getPlannedFoodDescription())
                .actualFoodTitle(log.getActualFoodTitle())
                .actualFoodDescription(log.getActualFoodDescription())
                .consumptionPercentage(log.getConsumptionPercentage())
                .quantityConsumed(log.getQuantityConsumed())
                .consumedAtTime(log.getConsumedAtTime())
                .calories(log.getCalories())
                .proteinGrams(log.getProteinGrams())
                .carbsGrams(log.getCarbsGrams())
                .fatGrams(log.getFatGrams())
                .fiberGrams(log.getFiberGrams())
                .updatedAt(log.getUpdatedAt() != null ? log.getUpdatedAt().toString() : null)
                .build();
    }
}
