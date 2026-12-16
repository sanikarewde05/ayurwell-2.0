package com.ayurwell.config;

import com.ayurwell.entity.ConditionNutritionRule;
import com.ayurwell.repository.ConditionNutritionRuleRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class WomensConditionRulesSeeder implements CommandLineRunner {

    private final ConditionNutritionRuleRepository ruleRepository;

    @Override
    public void run(String... args) {
        seedRules();
    }

    private void seedRules() {
        List<ConditionNutritionRule> rules = List.of(
            ConditionNutritionRule.builder()
                .healthStage("PREGNANCY")
                .ruleCode("PREGNANCY_T1_ICMR_2020")
                .priorityOrder(1)
                .calorieAdjustmentKcal(0.0)
                .proteinMultiplierPerKg(0.83)
                .proteinBonusGrams(0.0)
                .ironMgTarget(27.0)
                .calciumMgTarget(1000.0)
                .folateMcgTarget(570.0)
                .vitaminDMcgTarget(15.0)
                .vitaminB12McgTarget(2.45)
                .fiberGramsMin(28.0)
                .guidelineSource("ICMR-NIN Maternal Nutrition RDA")
                .guidelineYear("2020/2024")
                .verificationStatus("VERIFIED_GUIDELINE")
                .build(),
            ConditionNutritionRule.builder()
                .healthStage("PREGNANCY")
                .ruleCode("PREGNANCY_T2_ICMR_2020")
                .priorityOrder(1)
                .calorieAdjustmentKcal(350.0)
                .proteinMultiplierPerKg(0.83)
                .proteinBonusGrams(9.5)
                .ironMgTarget(27.0)
                .calciumMgTarget(1000.0)
                .folateMcgTarget(570.0)
                .vitaminDMcgTarget(15.0)
                .vitaminB12McgTarget(2.45)
                .fiberGramsMin(30.0)
                .guidelineSource("ICMR-NIN Maternal Nutrition RDA")
                .guidelineYear("2020/2024")
                .verificationStatus("VERIFIED_GUIDELINE")
                .build(),
            ConditionNutritionRule.builder()
                .healthStage("PREGNANCY")
                .ruleCode("PREGNANCY_T3_ICMR_2020")
                .priorityOrder(1)
                .calorieAdjustmentKcal(350.0)
                .proteinMultiplierPerKg(0.83)
                .proteinBonusGrams(22.0)
                .ironMgTarget(27.0)
                .calciumMgTarget(1000.0)
                .folateMcgTarget(570.0)
                .vitaminDMcgTarget(15.0)
                .vitaminB12McgTarget(2.45)
                .fiberGramsMin(30.0)
                .guidelineSource("ICMR-NIN Maternal Nutrition RDA")
                .guidelineYear("2020/2024")
                .verificationStatus("VERIFIED_GUIDELINE")
                .build(),
            ConditionNutritionRule.builder()
                .healthStage("POSTPARTUM")
                .ruleCode("POSTPARTUM_LACTATION_ICMR_2020")
                .priorityOrder(2)
                .calorieAdjustmentKcal(600.0)
                .proteinMultiplierPerKg(0.83)
                .proteinBonusGrams(17.0)
                .ironMgTarget(23.0)
                .calciumMgTarget(1200.0)
                .folateMcgTarget(330.0)
                .vitaminDMcgTarget(15.0)
                .vitaminB12McgTarget(3.2)
                .fiberGramsMin(28.0)
                .guidelineSource("ICMR-NIN Lactation & Postpartum RDA")
                .guidelineYear("2020/2024")
                .verificationStatus("VERIFIED_GUIDELINE")
                .build(),
            ConditionNutritionRule.builder()
                .healthStage("PCOS")
                .ruleCode("PCOS_BALANCED_ICMR_2024")
                .priorityOrder(3)
                .calorieAdjustmentKcal(0.0)
                .proteinMultiplierPerKg(1.0)
                .proteinBonusGrams(0.0)
                .ironMgTarget(29.0)
                .calciumMgTarget(1000.0)
                .folateMcgTarget(220.0)
                .vitaminDMcgTarget(15.0)
                .vitaminB12McgTarget(2.2)
                .fiberGramsMin(32.0)
                .guidelineSource("ICMR-NIN 2024 & International PCOS Evidence-Based Guideline")
                .guidelineYear("2023/2024")
                .verificationStatus("VERIFIED_GUIDELINE")
                .build(),
            ConditionNutritionRule.builder()
                .healthStage("MENOPAUSE")
                .ruleCode("MENOPAUSE_BONE_CARDIO_ICMR_2024")
                .priorityOrder(4)
                .calorieAdjustmentKcal(0.0)
                .proteinMultiplierPerKg(1.05)
                .proteinBonusGrams(0.0)
                .ironMgTarget(19.0)
                .calciumMgTarget(1200.0)
                .folateMcgTarget(220.0)
                .vitaminDMcgTarget(15.0)
                .vitaminB12McgTarget(2.4)
                .fiberGramsMin(28.0)
                .guidelineSource("ICMR-NIN Adult Women & Postmenopausal Bone Health RDA")
                .guidelineYear("2020/2024")
                .verificationStatus("VERIFIED_GUIDELINE")
                .build(),
            ConditionNutritionRule.builder()
                .healthStage("MENSTRUATION")
                .ruleCode("MENSTRUATION_IRON_ICMR_2020")
                .priorityOrder(5)
                .calorieAdjustmentKcal(0.0)
                .proteinMultiplierPerKg(0.83)
                .proteinBonusGrams(0.0)
                .ironMgTarget(29.0)
                .calciumMgTarget(1000.0)
                .folateMcgTarget(220.0)
                .vitaminDMcgTarget(15.0)
                .vitaminB12McgTarget(2.2)
                .fiberGramsMin(25.0)
                .guidelineSource("ICMR-NIN Adult Women Iron & Folate RDA")
                .guidelineYear("2020/2024")
                .verificationStatus("VERIFIED_GUIDELINE")
                .build()
        );

        int inserted = 0;
        for (ConditionNutritionRule rule : rules) {
            if (ruleRepository.findByRuleCode(rule.getRuleCode()).isEmpty()) {
                ruleRepository.save(rule);
                inserted++;
            }
        }
        if (inserted > 0) {
            log.info("Seeded {} database-driven Women's Health condition_nutrition_rules", inserted);
        }
    }
}
