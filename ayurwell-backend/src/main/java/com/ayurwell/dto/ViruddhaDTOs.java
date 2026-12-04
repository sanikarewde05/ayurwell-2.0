package com.ayurwell.dto;

import lombok.*;
import java.util.List;

public class ViruddhaDTOs {

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ViruddhaCheckRequest {
        private List<String> foodNames;
        private String food1;
        private String food2;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CustomFoodRequest {
        private String foodName;
        private String category;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CompatibilityFoodDTO {
        private Long id;
        private String name;
        private String alternativeNames;
        private String category;
        private String foodType;
        private String rasa;
        private String guna;
        private String virya;
        private String vipaka;
        private String nutritionalInfo;
        private String allergenInfo;
        private String dataSource;
        private boolean custom;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class PairwiseCompatibilityResultDTO {
        private String foodA;
        private String foodB;
        private String ayurvedicStatus; // INCOMPATIBLE | COMPATIBLE | UNVERIFIED
        private String ayurvedicClassification;
        private String ayurvedicAssessment;
        private String modernEvidenceClassification; // ESTABLISHED_CONCERN | LIMITED_OR_EMERGING | NO_ESTABLISHED_HARM | INSUFFICIENT_EVIDENCE
        private String modernScientificAssessment;
        private String explanation;
        private String potentialConcerns;
        private String precautions;
        private String evidenceConfidence;
        private String sourceName;
        private String sourceSection;
        private String referenceUrl;
        private String lastVerifiedDate;
        private String reviewerStatus;
        private boolean customFoodInvolved;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ViruddhaIncompatibilityItem {
        private String foodA;
        private String foodB;
        private String incompatibilityType;
        private String hazardReason;
        private String antidote;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ViruddhaCheckResponse {
        private boolean compatible;
        private int selectedFoodsCount;
        private int totalCombinationsAnalyzed;
        private int traditionalIncompatibilitiesCount;
        private int modernSafetyConcernsCount;
        private int insufficientEvidenceCount;
        private List<PairwiseCompatibilityResultDTO> pairwiseResults;
        private List<ViruddhaIncompatibilityItem> conflicts;
        private List<String> multiFoodNotes;
        private List<String> generalAdvice;
        private String educationalDisclaimer;
    }
}
