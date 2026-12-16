package com.ayurwell.entity;

import com.ayurwell.enums.WomensHealthStage;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(
    name = "health_recommendation_history",
    indexes = {
        @Index(name = "idx_hrh_user", columnList = "user_id"),
        @Index(name = "idx_hrh_stage", columnList = "health_stage")
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class HealthRecommendationHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Enumerated(EnumType.STRING)
    @Column(name = "health_stage", nullable = false, length = 40)
    private WomensHealthStage healthStage;

    @Column(nullable = false, length = 40)
    private String safetyEscalationLevel; // LEVEL_1_STANDARD | LEVEL_2_CAUTION | LEVEL_3_PROFESSIONAL_REVIEW

    private Double targetCalories;
    private Double proteinGrams;
    private Double ironMg;
    private Double calciumMg;

    @Column(columnDefinition = "TEXT")
    private String safetyFlagsSummary;

    @Column(length = 220)
    private String guidelineReference;

    @Column(nullable = false)
    private LocalDateTime generatedAt;
}
