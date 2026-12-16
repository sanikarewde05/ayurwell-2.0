package com.ayurwell.entity;

import com.ayurwell.enums.WomensHealthStage;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(
    name = "womens_nutritional_requirements",
    indexes = {
        @Index(name = "idx_wnr_user_stage", columnList = "user_id, health_stage")
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WomensNutritionalRequirement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Enumerated(EnumType.STRING)
    @Column(name = "health_stage", nullable = false, length = 40)
    private WomensHealthStage healthStage;

    private Double bmi;
    private String bmiCategory;
    private Double restingEnergyExpenditure;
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

    @Column(length = 220)
    private String referenceSource;

    @Column(length = 40)
    private String guidelineVersion;

    private LocalDateTime calculatedAt;
}
