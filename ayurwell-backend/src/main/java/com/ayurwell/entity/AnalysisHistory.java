package com.ayurwell.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(
    name = "analysis_history",
    indexes = {
        @Index(name = "idx_analysis_history_user", columnList = "user_id"),
        @Index(name = "idx_analysis_history_pair", columnList = "food_one, food_two")
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AnalysisHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id")
    private Long userId;

    @Column(name = "food_one", nullable = false, length = 200)
    private String foodOne;

    @Column(name = "food_two", nullable = false, length = 200)
    private String foodTwo;

    @Column(name = "compatibility_score")
    private Integer compatibilityScore;

    @Column(name = "confidence_level", length = 80)
    private String confidenceLevel;

    @Column(name = "analysis_date", nullable = false)
    private LocalDateTime analysisDate;
}
