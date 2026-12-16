package com.ayurwell.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
    name = "compatibility_rules",
    indexes = {
        @Index(name = "idx_compat_rule_pair", columnList = "food_one_id, food_two_id")
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CompatibilityRule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "food_one_id", nullable = false)
    private GlobalFood foodOne;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "food_two_id", nullable = false)
    private GlobalFood foodTwo;

    @Column(name = "ayurvedic_assessment", columnDefinition = "TEXT")
    private String ayurvedicAssessment;

    @Column(name = "scientific_assessment", columnDefinition = "TEXT")
    private String scientificAssessment;

    @Column(name = "compatibility_effect", nullable = false, length = 60)
    private String compatibilityEffect; // SYNERGISTIC | COMPATIBLE | MODERATE_CAUTION | INCOMPATIBLE

    @Column(name = "reasoning", columnDefinition = "TEXT")
    private String reasoning;

    @Column(name = "evidence_level", length = 100)
    private String evidenceLevel; // High | Moderate | Traditional Classical | Emerging

    @Column(name = "reference_source", length = 300)
    private String referenceSource;

    @Column(name = "verification_status", nullable = false, length = 60)
    private String verificationStatus; // VERIFIED_CURATED
}
