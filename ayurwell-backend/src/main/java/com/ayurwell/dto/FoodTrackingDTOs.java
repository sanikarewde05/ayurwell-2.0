package com.ayurwell.dto;

import lombok.*;
import java.util.List;
import java.util.Map;

public class FoodTrackingDTOs {

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class MealLogRequest {
        private String logDate; // "YYYY-MM-DD"
        private String mealSlot; // "BREAKFAST", "MID_MORNING", "LUNCH", "EVENING_SNACK", "DINNER"
        private String consumptionStatus; // "ATE_FULL_MEAL", "ATE_PARTIAL_MEAL", "SKIPPED_MEAL", "ATE_DIFFERENT_FOOD"
        private String plannedFoodTitle;
        private String plannedFoodDescription;
        private String actualFoodTitle;
        private String actualFoodDescription;
        private Double consumptionPercentage;
        private String quantityConsumed;
        private String consumedAtTime; // e.g. "08:45 AM"
        private Double calories;
        private Double proteinGrams;
        private Double carbsGrams;
        private Double fatGrams;
        private Double fiberGrams;

        // Custom targets passed from current personalized plan if available
        private Double targetCalories;
        private Double targetProtein;
        private Double targetCarbs;
        private Double targetFat;
        private Double targetFiber;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class MealLogResponse {
        private Long id;
        private String logDate;
        private String mealSlot;
        private String consumptionStatus;
        private String plannedFoodTitle;
        private String plannedFoodDescription;
        private String actualFoodTitle;
        private String actualFoodDescription;
        private Double consumptionPercentage;
        private String quantityConsumed;
        private String consumedAtTime; // e.g. "08:45 AM"
        private Double calories;
        private Double proteinGrams;
        private Double carbsGrams;
        private Double fatGrams;
        private Double fiberGrams;
        private String updatedAt;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class DailyProgressSummaryResponse {
        private String date;
        private int totalPlannedMeals; // 5
        private int totalMealsTracked;
        private int totalMealsSkipped;
        private int totalMealsConsumed; // full or partial or different
        private double trackingCompletionPercentage;

        // Consumed totals (VERIFIED ONLY)
        private double totalCaloriesConsumed;
        private double totalProteinConsumed;
        private double totalCarbsConsumed;
        private double totalFatConsumed;
        private double totalFiberConsumed;

        // Daily targets
        private double targetCalories;
        private double targetProtein;
        private double targetCarbs;
        private double targetFat;
        private double targetFiber;

        // Remaining
        private double remainingCalories;
        private double remainingProtein;
        private double remainingCarbs;
        private double remainingFat;
        private double remainingFiber;

        // Progress percentages
        private double caloriesProgressPct;
        private double proteinProgressPct;
        private double carbsProgressPct;
        private double fatProgressPct;
        private double fiberProgressPct;

        private String friendlyMessage;
        private List<MealLogResponse> mealLogs;
        private Map<String, MealLogResponse> mealLogsBySlot;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class FoodSearchItemDTO {
        private Long id;
        private String foodName;
        private String category;
        private String servingSize;
        private Double energyKcal;
        private Double proteinGrams;
        private Double carbsGrams;
        private Double fatGrams;
        private Double fiberGrams;
        private String sanskritName;
    }
}
