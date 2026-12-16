package com.ayurwell.dto;

import lombok.*;

import java.util.List;

public class GlobalCompatibilityDTOs {

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class AutocompleteSuggestionDTO {
        private String name;
        private String alternativeNames;
        private String category;
        private String cuisine;
        private String entityType; // FOOD | DISH | PACKAGED
        private String verificationStatus;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class RecognizedIngredientDTO {
        private String name;
        private String category;
        private Double quantity;
        private String unit;
        private boolean optionalIngredient;
        private String verificationStatus;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class RecognizedFoodDTO {
        private String inputName;
        private String canonicalName;
        private String entityType; // INGREDIENT | DISH | PACKAGED_PRODUCT | UNKNOWN
        private String category;
        private String cuisine;
        private String alternativeNames;
        private String preparationMethod;
        private String rasa;
        private String guna;
        private String virya;
        private String vipaka;
        private String doshaEffect;
        private String nutritionalInformation;
        private String allergenInfo;
        private String evidenceSource;
        private String verificationStatus;
        private boolean dish;
        private boolean ambiguousRecipe;
        private List<RecognizedIngredientDTO> ingredients;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CompatibilityAnalyzeRequest {
        private String food1;
        private String food2;
        private List<String> confirmedFood1Ingredients;
        private List<String> confirmedFood2Ingredients;
        private Long userId;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ConfirmDishIngredientsRequest {
        private String dishName;
        private String cuisine;
        private String preparationMethod;
        private List<String> ingredients;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ModificationTipDTO {
        private String title;
        private String recommendation;
        private String reasonWhyItHelps;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ReferenceItemDTO {
        private String name;
        private String detail;
        private String url;
        private String scope; // Classical Ayurvedic | Modern Nutritional Science | Food Safety
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class GlobalCompatibilityResponse {
        private boolean insufficientEvidence;
        private boolean requiresIngredientConfirmation;
        private String confirmationPrompt;

        private RecognizedFoodDTO food1;
        private RecognizedFoodDTO food2;

        private Integer compatibilityScore; // null when insufficient evidence
        private Integer ayurvedicScore;     // 0-100 sub-score
        private Integer nutritionalScore;   // 0-100 sub-score
        private Integer preparationScore;   // 0-100 sub-score
        private String scoreFormulaNote;
        private String assessmentLabel;
        private String evidenceConfidence;

        private List<String> resultCategories;
        private List<String> dishIngredientAnalysisNotes;

        private String ayurvedicStatus; // INCOMPATIBLE | COMPATIBLE | BENEFICIAL | INSUFFICIENT_EVIDENCE
        private String ayurvedicClassification;
        private String traditionalCompatibilityLabel;
        private String ayurvedicReasoning;
        private String classicalPrinciples;
        private String doshaAndAgniNote;

        private String modernClassification; // ESTABLISHED_CONCERN | COMPLEMENTARY_BENEFIT | NO_ESTABLISHED_HARM | INSUFFICIENT_EVIDENCE
        private String harmfulInteractionEstablished;
        private String scientificExplanation;
        private String evidenceLevel;

        private List<String> positiveInteractions;
        private List<String> ayurvedicConcerns;
        private List<String> scientificAndSafetyConcerns;
        private List<String> missingInformation;
        private List<ModificationTipDTO> suggestedModifications;
        private String noModificationJustification;
        private List<ReferenceItemDTO> references;
        private String healthDisclaimer;
        private String analyzedAt;
    }
}
