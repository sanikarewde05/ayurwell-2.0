package com.ayurwell.dto;

import com.ayurwell.entity.*;
import lombok.*;

import java.util.List;

public class SeasonalRitucharyaDTOs {

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class DoshaPersonalizationDTO {
        private String prakriti;
        private String currentImbalanceOrFocus;
        private String agniProfile;
        private String whySuitableExplanation;
        private List<String> tailoredFoodGuidelines;
        private List<String> tailoredRoutineGuidelines;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class WomensSeasonalGuidanceDTO {
        private boolean active;
        private String conditionStage;
        private String title;
        private String clinicalPriorityNote;
        private List<String> seasonalRecommendations;
        private List<String> precautions;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class TransitionAlertDTO {
        private boolean enabled;
        private String title;
        private String message;
        private String basisNote; // Transparently notes calendar + user climate selection (no fabricated live weather)
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class RitucharyaResponse {
        private String selectedSeasonCode;
        private String detectedCurrentSeasonCode;
        private String appliedClimateContext;
        private SeasonProfile seasonInfo;
        private List<SeasonProfile> allSeasons;

        private DoshaPersonalizationDTO doshaPersonalization;
        private WomensSeasonalGuidanceDTO womensHealthGuidance;

        private List<SeasonalFood> recommendedFoods;
        private List<SeasonalFood> foodsToLimit;
        private List<SeasonalRecipe> recipes;
        private List<SeasonalLifestyle> dailyRoutine;
        private List<SeasonalYoga> yogaActivities;
        private List<SeasonalDrink> drinks;

        private Double hydrationTargetLiters;
        private String hydrationExplanation;
        private DailyMacroTargetsDTO dailyMacroTargets;

        private SeasonalTip dailyTip;
        private SeasonalFood todaysPick;
        private RituTransitionDTO ritusandhiTransition;
        private TransitionAlertDTO transitionNotification;
        private List<String> appliedSafetyFilters;
        private List<ReferenceSourceDTO> references;
        private String disclaimer;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class RituTransitionDTO {
        private String previousSeasonCode;
        private String previousSeasonName;
        private String currentSeasonCode;
        private String upcomingSeasonCode;
        private String upcomingSeasonName;
        private int transitionProgressPercent;
        private String adaptationNote;
        private String transitionAlertMessage;
        private List<SeasonalFood> upcomingFoodsToExplore;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ReferenceSourceDTO {
        private String title;
        private String publisher;
        private String url;
        private String evidenceCategory;
        private String lastReviewedDate;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class FoodSwapResponseDTO {
        private SeasonalFood originalFood;
        private SeasonalFood suggestedAlternative;
        private String reasonForReplacement;
        private String nutritionalComparison;
        private String budgetComparison;
        private String safetyNote;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class PlateEvaluateRequest {
        private String seasonCode;
        private String mealType;
        private String plateName;
        private List<Long> foodIds;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class PlateEvaluationResponseDTO {
        private String mealType;
        private List<SeasonalFood> selectedFoods;
        private Integer totalCalories;
        private Double totalProteinG;
        private Double totalCarbsG;
        private Double totalFiberG;
        private Double totalFatG;
        private String micronutrientsSummary;
        private Integer mealTargetCalories;
        private Double mealTargetProteinG;
        private Double mealTargetFiberG;
        private List<String> smartSuggestions;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class DailyMacroTargetsDTO {
        private Integer targetCalories;
        private Double targetProteinG;
        private Double targetCarbsG;
        private Double targetFiberG;
        private Double targetFatG;
        private String basisLabel;
        private String doshaAndConditionNote;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class GroceryItemRequest {
        private String itemName;
        private String category;
        private String quantity;
        private Double estimatedPriceInr;
        private String seasonCode;
    }
}
