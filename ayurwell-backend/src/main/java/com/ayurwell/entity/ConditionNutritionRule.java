package com.ayurwell.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "condition_nutrition_rules", indexes = {
    @Index(name = "idx_cnr_stage", columnList = "health_stage"),
    @Index(name = "idx_cnr_code", columnList = "rule_code")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ConditionNutritionRule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "health_stage", nullable = false, length = 40)
    private String healthStage; // MENSTRUATION, PCOS, MENOPAUSE, POSTPARTUM, PREGNANCY

    @Column(name = "rule_code", nullable = false, unique = true, length = 80)
    private String ruleCode;

    @Column(name = "priority_order", nullable = false)
    private Integer priorityOrder; // 1 = highest medical safety priority (e.g. PREGNANCY)

    @Column(name = "calorie_adjustment_kcal", nullable = false)
    private Double calorieAdjustmentKcal;

    @Column(name = "protein_multiplier_per_kg", nullable = false)
    private Double proteinMultiplierPerKg;

    @Column(name = "protein_bonus_grams", nullable = false)
    private Double proteinBonusGrams;

    @Column(name = "iron_mg_target", nullable = false)
    private Double ironMgTarget;

    @Column(name = "calcium_mg_target", nullable = false)
    private Double calciumMgTarget;

    @Column(name = "folate_mcg_target", nullable = false)
    private Double folateMcgTarget;

    @Column(name = "vitamin_d_mcg_target", nullable = false)
    private Double vitaminDMcgTarget;

    @Column(name = "vitamin_b12_mcg_target", nullable = false)
    private Double vitaminB12McgTarget;

    @Column(name = "fiber_grams_min", nullable = false)
    private Double fiberGramsMin;

    @Column(name = "guideline_source", nullable = false, length = 220)
    private String guidelineSource;

    @Column(name = "guideline_year", nullable = false, length = 40)
    private String guidelineYear;

    @Column(name = "verification_status", nullable = false, length = 60)
    private String verificationStatus;
}
