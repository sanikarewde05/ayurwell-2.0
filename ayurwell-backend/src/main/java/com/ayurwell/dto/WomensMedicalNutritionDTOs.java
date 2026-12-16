package com.ayurwell.dto;

import com.ayurwell.enums.WomensHealthStage;
import lombok.*;

import java.util.List;

public class WomensMedicalNutritionDTOs {

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class WomensAssessmentRequest {
        private WomensHealthStage stage;

        // Module 1: Health Profile Inputs (null values fall back to stored UserProfile / WomensHealthProfile)
        private Integer age;
        private Double heightCm;
        private Double weightKg;
        private String activityLevel;
        private String dietaryPreference;

        private List<String> allergies;
        private List<String> intolerances;
        private List<String> medicalConditions;
        private List<String> currentMedications;
        private List<String> nutritionalDeficiencies;
        private List<String> digestiveProblems;
        private List<String> avoidedFoods;
        private Double dailyWaterIntakeLiters;
        private String sleepAndLifestyle;
        private Double availableBudgetInr;
        private String prakriti;
        private String agni;

        // Pregnancy specific
        private Double prePregnancyWeightKg;
        private Integer gestationalWeeks;
        private Integer pregnancyTrimester;
        private Boolean multiplePregnancy;

        // Postpartum specific
        private Integer daysPostpartum;
        private Boolean isBreastfeeding;
        private Boolean exclusiveBreastfeeding;
        private String deliveryType;
        private Boolean bloodLossOrAnemiaHistory;
        private String recoveryComplications;

        // Menstruation specific
        private Integer cycleLengthDays;
        private Integer periodDurationDays;
        private String flowLevel;
        private String crampsSeverity;
        private Boolean fatigueReported;

        // Menopause specific
        private String menopauseStage;
        private Boolean boneHealthConcerns;
        private Integer hotFlashFrequency;
        private Integer sleepQualityRating;

        // PCOS specific
        private Boolean pcosDiagnosed;
        private Boolean insulinResistance;
        private Double waistCircumferenceCm;
        private String menstrualRegularity;
        private String metabolicHistory;

        // Laboratory, Vitals & Doctor-Provided Clinical Notes
        private String bloodPressure;
        private Double bloodSugarMgDl;
        private Double haemoglobinGdl;
        private String doctorInstructions;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class SafetyFlagDTO {
        private String code;
        private String severity; // INFO | WARNING | CRITICAL
        private String category; // ALLERGY | INTOLERANCE | MEDICAL_CONDITION | MEDICATION | PREGNANCY_SAFETY | AYURVEDIC_SAFETY
        private String message;
        private String actionTaken;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class MedicalSafetyReportDTO {
        private String escalationLevel; // LEVEL_1_STANDARD | LEVEL_2_CAUTION | LEVEL_3_PROFESSIONAL_REVIEW
        private boolean dietGenerationBlocked;
        private boolean requiresClinicianReview;
        private String escalationBannerTitle;
        private String escalationExplanation;
        private List<String> urgentCareWarnings;
        private List<String> excludedAllergensAndFoods;
        private List<String> medicationInteractionWarnings;
        private List<SafetyFlagDTO> flags;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class NutrientTargetDTO {
        private String nutrientName;
        private Double value;
        private String unit;
        private String referenceSource;
        private String referenceYear;
        private String clinicalNote;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class NutritionalCalculationResultDTO {
        private boolean missingEssentialProfileData;
        private List<String> missingFields;

        private Double bmi;
        private String bmiCategory;
        private String energyEquationUsed;
        private Double restingEnergyExpenditure;
        private Double activityFactor;
        private Double targetCalories;
        private Double proteinGrams;
        private Double carbsGrams;
        private Double fiberGrams;
        private Double fatGrams;
        private Double saturatedFatMaxGrams;

        private Double ironMg;
        private Double calciumMg;
        private Double vitaminDMcg;
        private Double vitaminB12Mcg;
        private Double folateMcg;
        private Double iodineMcg;
        private Double zincMg;
        private Double magnesiumMg;
        private Double cholineMg;
        private Double waterLiters;

        private List<NutrientTargetDTO> nutrientTargets;
        private String primaryGuidelineSource;
        private String guidelineYear;
        private String calculationNotes;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ConditionGuidanceDTO {
        private WomensHealthStage stage;
        private String pathwayTitle;
        private List<String> priorityNutrients;
        private List<String> dietaryFocus;
        private List<String> clinicalBoundaries; // Explicit non-diagnostic boundaries
        private List<String> symptomTriageFlags;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class AyurvedicFoodSuggestionDTO {
        private String foodName;
        private String rasaGunaViryaVipaka;
        private String doshaAlignment;
        private String rationale;
        private String classicalSource;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class AyurvedicRecommendationDTO {
        private String prakriti;
        private String agni;
        private String doshaFocus;
        private String aharaVidhiTip;
        private List<AyurvedicFoodSuggestionDTO> foodSuggestions;
        private String safetyBoundaryNote;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ValidatedMealItemDTO {
        private String slot; // Early Morning | Breakfast | Mid-Morning | Lunch | Evening Snack | Dinner | Bedtime
        private String title;
        private String portionSize;
        private Double quantityGrams;
        private Integer calories;
        private Double proteinG;
        private Double carbsG;
        private Double fatG;
        private Double fiberG;
        private String keyMicronutrients;
        private String reasonForRecommendation;
        private String cuisine;
        private List<String> ingredients;
        private boolean safetyValidated;
        private String validationNote;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class WeeklyDayPlanDTO {
        private int dayNumber;
        private String dayLabel;
        private String focus;
        private List<ValidatedMealItemDTO> meals;
        private Integer dayTotalCalories;
        private Double dayTotalProteinG;
        private Double dayTotalCarbsG;
        private Double dayTotalFatG;
        private Double dayTotalFiberG;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class TargetComparisonDTO {
        private String caloriesComparison;
        private String proteinComparison;
        private String carbsComparison;
        private String fatComparison;
        private String fiberComparison;
        private Integer calorieDeltaKcal;
        private boolean withinRecommendedRange;
        private String summaryNote;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class PersonalizedWomensPlanResponse {
        private WomensHealthStage stage;
        private boolean profileComplete;
        private List<String> missingProfileFields;

        private MedicalSafetyReportDTO safetyReport;
        private NutritionalCalculationResultDTO nutritionTargets;
        private ConditionGuidanceDTO conditionGuidance;
        private AyurvedicRecommendationDTO ayurvedicGuidance;

        private List<ValidatedMealItemDTO> meals;
        private List<WeeklyDayPlanDTO> weeklyPlan;
        private TargetComparisonDTO targetComparison;
        private Integer totalPlannedCalories;
        private Double totalPlannedProteinG;
        private Double totalPlannedCarbsG;
        private Double totalPlannedFatG;
        private Double totalPlannedFiberG;

        private String llmNarrativeExplanation;
        private String medicalDisclaimer;
        private String generatedAt;
    }
}
