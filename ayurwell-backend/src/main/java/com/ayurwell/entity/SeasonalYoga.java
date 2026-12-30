package com.ayurwell.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "seasonal_yoga", indexes = {
    @Index(name = "idx_sy_season", columnList = "season_code")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SeasonalYoga {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "season_code", nullable = false, length = 30)
    private String seasonCode;

    @Column(name = "activity_name", nullable = false, length = 140)
    private String activityName;

    @Column(name = "activity_type", nullable = false, length = 60)
    private String activityType; // Yoga, Stretching, Walking, Breathing, Relaxation

    @Column(name = "image_url", length = 300)
    private String imageUrl;

    private Integer durationMins;

    @Column(name = "difficulty_level", length = 40)
    private String difficultyLevel; // Gentle, Moderate, Active

    @Column(length = 500)
    private String instructions;

    @Column(length = 350)
    private String benefits;

    @Column(name = "safety_precautions", length = 350)
    private String safetyPrecautions;

    @Column(name = "pregnancy_safe")
    private Boolean pregnancySafe;

    @Column(name = "heat_sensitive")
    private Boolean heatSensitive;
}
