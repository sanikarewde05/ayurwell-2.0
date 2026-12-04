package com.ayurwell.dto;

import com.ayurwell.enums.MealType;
import lombok.*;
import java.util.List;
import java.util.Map;

public class DietPlanDTOs {

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class DietPlanGenerateRequest {
        private String targetDisease; // Diabetes, Hypertension, PCOS, GERD, Anemia, Obesity, High Cholesterol, Thyroid, General Digestive Health, None
        private String subCondition; // e.g. Hypothyroidism, Hyperthyroidism, Constipation, Bloating, IBS, Diarrhea
        private String season; // VASANTA, GRISHMA, VARSHA, SHARAD, HEMANTA, SHISHIRA
        private String womensHealthStage; // PCOS, PREGNANCY, MENSTRUATION, MENOPAUSE, ANEMIA, NONE
        private Double maxDailyBudget;
        private Integer durationDays; // 1, 7, 14, 30
        private String dietaryPreference; // Vegetarian, Vegan, Eggetarian, Non-Vegetarian
        private String cuisinePreference; // Indian, North Indian, South Indian, Maharashtrian, Custom
        private List<String> includedMeals; // BREAKFAST, MID_MORNING, LUNCH, EVENING_SNACK, DINNER
        private Double targetCalories;
        private List<String> allergies;
        private String primaryDosha;
        private String secondaryDosha;
        private List<String> currentMedications;
        private List<String> knownIntolerances;
        private Boolean hasKidneyDisease;
        private Map<String, Double> labValues;
        private Boolean replaceCurrentPlan;
        private Long generationSeed;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class MealItemDTO {
        private Long id;
        private Integer dayIndex; // 1 to N
        private String dayOfWeek; // e.g. "Day 1", "Day 2"
        private MealType mealType;
        private String recipeTitle;
        private String recipeDescription;
        private String plannedPortion;
        private Double calories;
        private Double protein;
        private Double carbs;
        private Double fat;
        private Double fiber;
        private Double ironMg;
        private Double calciumMg;
        private Double vitaminB12Mcg;
        private Double vitaminDIu;
        private Double folateMcg;
        private Double costInr;
        private String suitableDosha;
        @com.fasterxml.jackson.annotation.JsonProperty("isGlutenFree")
        private Boolean isGlutenFree;
        @com.fasterxml.jackson.annotation.JsonProperty("isDairyFree")
        private Boolean isDairyFree;
        @com.fasterxml.jackson.annotation.JsonProperty("isNutFree")
        private Boolean isNutFree;
        private List<String> keyIngredients;
        private String whyRecommended;
        private String ayurvedicProperties;

        // Per-meal tracking status inside this plan
        private String consumptionStatus; // NOT_TRACKED, ATE_FULL_MEAL, ATE_PARTIAL_MEAL, ATE_DIFFERENT_FOOD, SKIPPED_MEAL
        private String actualFoodTitle;
        private String actualFoodDescription;
        private Double consumptionPercentage;
        private String quantityConsumed;
        private String consumedAtTime;
        private Double actualCalories;
        private Double actualProtein;
        private Double actualCarbs;
        private Double actualFat;
        private Double actualFiber;
        private String statusUpdatedAt;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class DayProgressDTO {
        private Integer dayIndex;
        private String dayLabel;
        private String status; // COMPLETED, ACTIVE, UPCOMING
        private int totalMeals;
        private int mealsConsumed;
        private int mealsSkipped;
        private int mealsPending;
        private double plannedCalories;
        private double plannedProtein;
        private double plannedCarbs;
        private double plannedFat;
        private double plannedFiber;
        private double consumedCalories;
        private double consumedProtein;
        private double consumedCarbs;
        private double consumedFat;
        private double consumedFiber;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class PlanProgressDTO {
        private int totalDays;
        private int completedDays;
        private int remainingDays;
        private int activeDayIndex;
        private int totalMeals;
        private int mealsConsumed;
        private int mealsSkipped;
        private int mealsPending;
        private double overallProgressPct; // Based on explicitly consumed meals vs total meals
        private double trackedCompletionPct; // Based on consumed + skipped vs total meals
        private boolean planCompleted;
        private List<DayProgressDTO> days;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class DietPlanResponse {
        private Long id;
        private String planName;
        private String targetDisease;
        private String season;
        private String womensHealthStage;
        private Integer durationDays;
        private String dietaryPreference;
        private String cuisinePreference;
        private List<String> allergies;
        private Double targetCalories;
        private String status; // ACTIVE, COMPLETED, ARCHIVED
        private Integer cycleNumber;
        private String completedAt;
        private Double totalDailyBudgetInr;
        private Double totalDailyCalories;
        private Double dailyAverageProtein;
        private Double dailyAverageCarbs;
        private Double dailyAverageFat;
        private Double dailyAverageFiber;
        private Double dailyAverageIron;
        private Double dailyAverageCalcium;
        private Double dailyAverageB12;
        private Double dailyAverageVitD;
        private Double dailyAverageFolate;
        private Integer ayurvedicNutritionScore;
        private String subCondition;
        private String evidenceClassification;
        private List<ConditionNutrientDTO> nutrientPriorities;
        private List<SafetyAlertDTO> safetyAlerts;
        private List<ScientificReferenceDTO> scientificReferences;
        private List<MealItemDTO> meals;
        private PlanProgressDTO planProgress;
        private List<String> dietaryTips;
        private List<String> foodsToLimit;
        private Map<String, Object> ayurvedicConsiderations;
        private String createdAt;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ConditionNutrientDTO {
        private String nutrientName;
        private String targetIntake;
        private String function;
        private String conditionRelevance;
        private String absorptionBooster;
        private List<String> foodSourcesVeg;
        private List<String> foodSourcesNonVeg;
        private String safetyPrecaution;
        private String scientificRefKey;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class SafetyAlertDTO {
        private String severity; // CRITICAL_ESCALATION, RESTRICTION, ALLERGY_ALERT, CLINICAL_NOTICE
        private String category;
        private String title;
        private String message;
        private String actionRequired;
        private String supportingSource;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ScientificReferenceDTO {
        private String id;
        private String title;
        private String publisher;
        private Integer year;
        private String url;
        private String guidelineSection;
        private String evidenceClassification;
        private String lastReviewedDate;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class SavedPlanSummaryDTO {
        private Long id;
        private String planName;
        private String targetDisease;
        private Integer durationDays;
        private String status;
        private Integer cycleNumber;
        private int completedDays;
        private int mealsConsumed;
        private double overallProgressPct;
        private Double totalDailyCalories;
        private Integer ayurvedicNutritionScore;
        private String createdAt;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class SaveDietPlanRequest {
        private Long id; // optional if updating
        private String planName;
        private String targetDisease;
        private String season;
        private Integer durationDays;
        private String dietaryPreference;
        private String cuisinePreference;
        private Double totalDailyBudgetInr;
        private Double totalDailyCalories;
        private Integer ayurvedicNutritionScore;
        private List<MealItemDTO> meals;
        private List<String> dietaryTips;
        private List<String> foodsToLimit;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class SwapOptionDTO {
        private Long id;
        private String title;
        private String description;
        private String plannedPortion;
        private MealType mealType;
        private Double calories;
        private Double protein;
        private Double carbs;
        private Double fat;
        private Double fiber;
        private Double ironMg;
        private Double calciumMg;
        private Double vitaminB12Mcg;
        private Double costInr;
        private String suitableDosha;
        @com.fasterxml.jackson.annotation.JsonProperty("isGlutenFree")
        private Boolean isGlutenFree;
        @com.fasterxml.jackson.annotation.JsonProperty("isDairyFree")
        private Boolean isDairyFree;
        @com.fasterxml.jackson.annotation.JsonProperty("isNutFree")
        private Boolean isNutFree;
        private List<String> keyIngredients;
        private String whyRecommended;
        private String ayurvedicProperties;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class SwapMealRequest {
        private Long mealItemId;
        private Integer dayIndex;
        private MealType mealType;
        private String newTitle;
        private String newDescription;
        private String plannedPortion;
        private Double calories;
        private Double protein;
        private Double carbs;
        private Double fat;
        private Double fiber;
        private Double ironMg;
        private Double calciumMg;
        private Double vitaminB12Mcg;
        private Double costInr;
        private String suitableDosha;
        private List<String> keyIngredients;
        private String whyRecommended;
        private String ayurvedicProperties;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class MealStatusUpdateRequest {
        private String consumptionStatus; // NOT_TRACKED, ATE_FULL_MEAL, ATE_PARTIAL_MEAL, ATE_DIFFERENT_FOOD, SKIPPED_MEAL
        private String actualFoodTitle;
        private String actualFoodDescription;
        private Double consumptionPercentage;
        private String quantityConsumed;
        private String consumedAtTime;
        private Double calories;
        private Double proteinGrams;
        private Double carbsGrams;
        private Double fatGrams;
        private Double fiberGrams;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class RenewPlanRequest {
        private Integer durationDays; // 1 to 30 (7 = Weekly, 30 = Monthly)
        private String targetDisease;
        private String subCondition;
        private String dietaryPreference;
        private List<String> allergies;
    }
}
