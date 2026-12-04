package com.ayurwell.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "viruddha_combinations")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ViruddhaCombination {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "food_a_id", nullable = false)
    private FoodItem foodA;

    @ManyToOne
    @JoinColumn(name = "food_b_id", nullable = false)
    private FoodItem foodB;

    private String incompatibilityType; // Classical Viruddha category label
    private String ayurvedicClassification; // Virya Viruddha, Samyoga Viruddha, Samskara Viruddha, Matra Viruddha, etc.
    private String modernEvidenceClassification; // ESTABLISHED_CONCERN | LIMITED_OR_EMERGING | NO_ESTABLISHED_HARM | INSUFFICIENT_EVIDENCE

    @Column(length = 500)
    private String healthHazardReason;

    @Column(columnDefinition = "TEXT")
    private String explanation;

    @Column(columnDefinition = "TEXT")
    private String potentialConcerns;

    @Column(length = 500)
    private String antidoteRecommendation;

    @Column(columnDefinition = "TEXT")
    private String precautions;

    private String evidenceConfidence; // High, Moderate, Low / Traditional Only, Insufficient Clinical Data
    private String sourceName; // Charaka Samhita / ICMR-NIN / IFCT 2017 / CCRAS
    private String sourceChapterSection; // e.g. Sutra Sthana, Chapter 26
    private String referenceUrl;
    private String lastVerifiedDate;
    private String reviewerStatus;
}
