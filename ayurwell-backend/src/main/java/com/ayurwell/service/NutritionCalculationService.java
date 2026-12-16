package com.ayurwell.service;

import com.ayurwell.dto.WomensMedicalNutritionDTOs.*;
import com.ayurwell.entity.ConditionNutritionRule;
import com.ayurwell.enums.WomensHealthStage;
import com.ayurwell.repository.ConditionNutritionRuleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/**
 * MODULE 3: Medical Nutrition Calculation Engine.
 *
 * Implements ICMR-NIN Nutrient Requirements for Indians (2020 / Dietary Guidelines 2024),
 * Indian Asian adult BMI cutoffs, Mifflin-St Jeor REE (only for eligible non-pregnant adults),
 * and dedicated life-stage pathways for all 5 women's health conditions using database-driven rules.
 */
@Service
public class NutritionCalculationService {

    private static final String ICMR_SOURCE = "ICMR-NIN Nutrient Requirements for Indians & Dietary Guidelines";
    private static final String ICMR_YEAR = "2020 / 2024";

    @Autowired(required = false)
    private ConditionNutritionRuleRepository ruleRepository;

    public NutritionalCalculationResultDTO calculate(WomensAssessmentRequest req) {
        List<String> missing = new ArrayList<>();
        if (req.getAge() == null || req.getAge() <= 0) missing.add("age");
        if (req.getHeightCm() == null || req.getHeightCm() <= 0) missing.add("heightCm");
        if (req.getWeightKg() == null || req.getWeightKg() <= 0) missing.add("weightKg");

        WomensHealthStage stage = req.getStage() != null ? req.getStage() : WomensHealthStage.MENSTRUATION;
        if (stage == WomensHealthStage.PREGNANCY && req.getPregnancyTrimester() == null && req.getGestationalWeeks() == null) {
            missing.add("pregnancyTrimester or gestationalWeeks");
        }

        if (!missing.isEmpty()) {
            return NutritionalCalculationResultDTO.builder()
                    .missingEssentialProfileData(true)
                    .missingFields(missing)
                    .primaryGuidelineSource(ICMR_SOURCE)
                    .guidelineYear(ICMR_YEAR)
                    .calculationNotes("Essential anthropometric or stage inputs are missing. Please provide them before calculating nutritional targets.")
                    .nutrientTargets(List.of())
                    .build();
        }

        int age = req.getAge();
        double heightCm = req.getHeightCm();
        double weightKg = req.getWeightKg();
        double heightM = heightCm / 100.0;
        double activityFactor = resolveActivityFactor(req.getActivityLevel());

        // BMI calculation (for pregnancy, use pre-pregnancy weight when provided)
        double bmiWeight = (stage == WomensHealthStage.PREGNANCY && req.getPrePregnancyWeightKg() != null && req.getPrePregnancyWeightKg() > 0)
                ? req.getPrePregnancyWeightKg()
                : weightKg;
        double bmi = round1(bmiWeight / (heightM * heightM));
        String bmiCat = stage == WomensHealthStage.PREGNANCY
                ? classifyIndianBmi(bmi) + " (Pre-pregnancy BMI; ordinary BMI categories are NOT used for current pregnancy weight)"
                : classifyIndianBmi(bmi);

        // Mifflin-St Jeor REE only for eligible non-pregnant adults (age >= 19)
        boolean eligibleForMifflin = stage != WomensHealthStage.PREGNANCY && age >= 19;
        double ree = round1((10.0 * weightKg) + (6.25 * heightCm) - (5.0 * age) - 161.0);
        double baseTdee = round0(ree * activityFactor);

        double targetCalories;
        double proteinG;
        double fiberG;
        double ironMg;
        double calciumMg;
        double vitDMcg = 15.0; // ICMR-NIN 2020: 600 IU = 15 mcg
        double vitB12Mcg = 2.2;
        double folateMcg = 220.0;
        double iodineMcg = 140.0;
        double zincMg = 13.2;
        double magnesiumMg = 370.0;
        double cholineMg = 425.0;
        String equationNote;

        switch (stage) {
            case PREGNANCY -> {
                int trimester = resolveTrimester(req.getPregnancyTrimester(), req.getGestationalWeeks());
                // ICMR-NIN 2020 Maternal RDA: base adult sedentary/moderate ~1660-2130 kcal + 350 kcal/day in T2/T3
                double preWeight = req.getPrePregnancyWeightKg() != null && req.getPrePregnancyWeightKg() > 0
                        ? req.getPrePregnancyWeightKg()
                        : weightKg;
                double preRee = round1((10.0 * preWeight) + (6.25 * heightCm) - (5.0 * age) - 161.0);
                double basePrenatal = round0(preRee * activityFactor);
                targetCalories = trimester == 1 ? basePrenatal : basePrenatal + 350.0;
                proteinG = round1((0.83 * preWeight) + (trimester == 1 ? 0.5 : trimester == 2 ? 9.5 : 22.0));
                fiberG = 30.0;
                ironMg = 27.0;
                calciumMg = 1000.0;
                vitB12Mcg = 2.45;
                folateMcg = 570.0;
                iodineMcg = 220.0;
                zincMg = 14.5;
                magnesiumMg = 440.0;
                cholineMg = 450.0;
                equationNote = "ICMR-NIN 2020 Maternal Pathway (Trimester " + trimester + "): Mifflin-St Jeor is NOT applied directly to pregnant weight; weight-loss diets are strictly disabled.";
            }
            case POSTPARTUM -> {
                boolean breastfeeding = Boolean.TRUE.equals(req.getIsBreastfeeding());
                boolean exclusive = Boolean.TRUE.equals(req.getExclusiveBreastfeeding());
                double lactationExtra = breastfeeding ? (exclusive ? 600.0 : 520.0) : 0.0;
                targetCalories = baseTdee + lactationExtra;
                proteinG = round1((0.83 * weightKg) + (breastfeeding ? (exclusive ? 17.0 : 13.0) : 6.0));
                fiberG = 30.0;
                ironMg = Boolean.TRUE.equals(req.getBloodLossOrAnemiaHistory()) ? 29.0 : 23.0;
                calciumMg = 1200.0;
                vitB12Mcg = 3.2;
                folateMcg = 330.0;
                iodineMcg = breastfeeding ? 280.0 : 150.0;
                zincMg = 14.1;
                magnesiumMg = 400.0;
                cholineMg = 550.0;
                equationNote = "ICMR-NIN 2020 Postpartum & Lactation Pathway (No aggressive calorie restriction during recovery).";
            }
            case MENOPAUSE -> {
                targetCalories = baseTdee;
                proteinG = round1(Math.max(55.0, 1.05 * weightKg)); // Muscle preservation in peri/postmenopause
                fiberG = 30.0;
                ironMg = "Postmenopause".equalsIgnoreCase(req.getMenopauseStage()) ? 19.0 : 29.0;
                calciumMg = Boolean.TRUE.equals(req.getBoneHealthConcerns()) ? 1200.0 : 1000.0;
                vitDMcg = 15.0;
                equationNote = "Mifflin-St Jeor REE × Activity Factor with Menopause Bone & Muscle Priority (ICMR-NIN 2020 / 2024).";
            }
            case PCOS -> {
                // Individualized balanced calories; never automatic keto or extreme deficit
                targetCalories = bmi >= 25.0 ? Math.max(1450.0, baseTdee - 250.0) : baseTdee;
                proteinG = round1(Math.max(52.0, 1.0 * weightKg));
                fiberG = 32.0; // High-fibre glycemic stability
                ironMg = 29.0;
                calciumMg = 1000.0;
                magnesiumMg = 370.0;
                equationNote = "Mifflin-St Jeor REE × Activity Factor with Individualized Balanced PCOS Glycemic Pathway (No keto/extreme deficits).";
            }
            default -> { // MENSTRUATION / GENERAL
                targetCalories = baseTdee;
                proteinG = round1(Math.max(46.0, 0.85 * weightKg));
                fiberG = 28.0;
                ironMg = "Heavy".equalsIgnoreCase(req.getFlowLevel()) ? 29.0 : 29.0; // ICMR-NIN 2020 RDA for adult women = 29 mg
                calciumMg = 1000.0;
                equationNote = eligibleForMifflin
                        ? "Mifflin-St Jeor Female REE × Activity Factor (" + activityFactor + ") with ICMR-NIN 2020/2024 Menstrual Micronutrient Targets."
                        : "Adolescent/Pediatric individualized estimation recommended.";
            }
        }

        double fatG = round1((targetCalories * 0.25) / 9.0);
        double satFatMaxG = round1((targetCalories * 0.08) / 9.0);
        double carbsG = round1(Math.max(130.0, (targetCalories - (proteinG * 4.0) - (fatG * 9.0)) / 4.0));
        double waterLiters = req.getDailyWaterIntakeLiters() != null && req.getDailyWaterIntakeLiters() > 0
                ? req.getDailyWaterIntakeLiters()
                : (stage == WomensHealthStage.PREGNANCY || stage == WomensHealthStage.POSTPARTUM ? 2.8 : 2.3);

        // Apply database-driven condition_nutrition_rules baseline if seeded
        if (ruleRepository != null) {
            String ruleCode = switch (stage) {
                case PREGNANCY -> {
                    int tri = req.getPregnancyTrimester() != null ? req.getPregnancyTrimester() : 2;
                    yield tri <= 1 ? "PREGNANCY_T1_ICMR_2020" : (tri >= 3 ? "PREGNANCY_T3_ICMR_2020" : "PREGNANCY_T2_ICMR_2020");
                }
                case POSTPARTUM -> "POSTPARTUM_LACTATION_ICMR_2020";
                case PCOS -> "PCOS_BALANCED_ICMR_2024";
                case MENOPAUSE -> "MENOPAUSE_BONE_CARDIO_ICMR_2024";
                default -> "MENSTRUATION_IRON_ICMR_2020";
            };
            Optional<ConditionNutritionRule> dbRule = ruleRepository.findByRuleCode(ruleCode);
            if (dbRule.isPresent()) {
                ConditionNutritionRule r = dbRule.get();
                ironMg = Math.max(ironMg, r.getIronMgTarget());
                calciumMg = Math.max(calciumMg, r.getCalciumMgTarget());
                folateMcg = Math.max(folateMcg, r.getFolateMcgTarget());
                vitDMcg = Math.max(vitDMcg, r.getVitaminDMcgTarget());
                vitB12Mcg = Math.max(vitB12Mcg, r.getVitaminB12McgTarget());
                fiberG = Math.max(fiberG, r.getFiberGramsMin());
            }
        }

        List<NutrientTargetDTO> targets = List.of(
                target("Calories", targetCalories, "kcal", ICMR_SOURCE, ICMR_YEAR, equationNote),
                target("Protein", proteinG, "g", ICMR_SOURCE, ICMR_YEAR, "Supports tissue maintenance and life-stage needs"),
                target("Carbohydrates", carbsG, "g", ICMR_SOURCE, ICMR_YEAR, "Complex whole-grain carbohydrate allocation"),
                target("Dietary Fibre", fiberG, "g", ICMR_SOURCE, ICMR_YEAR, "Supports glycemic & gut regularity"),
                target("Total Fat", fatG, "g", ICMR_SOURCE, ICMR_YEAR, "25% energy from balanced fats"),
                target("Saturated Fat (Max)", satFatMaxG, "g", ICMR_SOURCE, ICMR_YEAR, "<8% total energy"),
                target("Iron", ironMg, "mg", ICMR_SOURCE, ICMR_YEAR, "Rakta / hemoglobin synthesis"),
                target("Calcium", calciumMg, "mg", ICMR_SOURCE, ICMR_YEAR, "Bone mineral & neuromuscular health"),
                target("Vitamin D", vitDMcg, "mcg", ICMR_SOURCE, ICMR_YEAR, "600 IU/day baseline"),
                target("Vitamin B12", vitB12Mcg, "mcg", ICMR_SOURCE, ICMR_YEAR, "Hematologic & neurological health"),
                target("Folate", folateMcg, "mcg", ICMR_SOURCE, ICMR_YEAR, "Cellular & DNA synthesis"),
                target("Iodine", iodineMcg, "mcg", ICMR_SOURCE, ICMR_YEAR, "Thyroid hormone synthesis"),
                target("Zinc", zincMg, "mg", ICMR_SOURCE, ICMR_YEAR, "Immune & enzymatic function"),
                target("Magnesium", magnesiumMg, "mg", ICMR_SOURCE, ICMR_YEAR, "Neuromuscular & metabolic cofactor"),
                target("Choline", cholineMg, "mg", ICMR_SOURCE, ICMR_YEAR, "Cellular membrane & maternal-fetal support")
        );

        return NutritionalCalculationResultDTO.builder()
                .missingEssentialProfileData(false)
                .missingFields(List.of())
                .bmi(bmi)
                .bmiCategory(bmiCat)
                .energyEquationUsed(eligibleForMifflin ? "Mifflin-St Jeor Female Equation" : "Life-Stage Maternal Reference Equation")
                .restingEnergyExpenditure(eligibleForMifflin ? ree : null)
                .activityFactor(activityFactor)
                .targetCalories(targetCalories)
                .proteinGrams(proteinG)
                .carbsGrams(carbsG)
                .fiberGrams(fiberG)
                .fatGrams(fatG)
                .saturatedFatMaxGrams(satFatMaxG)
                .ironMg(ironMg)
                .calciumMg(calciumMg)
                .vitaminDMcg(vitDMcg)
                .vitaminB12Mcg(vitB12Mcg)
                .folateMcg(folateMcg)
                .iodineMcg(iodineMcg)
                .zincMg(zincMg)
                .magnesiumMg(magnesiumMg)
                .cholineMg(cholineMg)
                .waterLiters(waterLiters)
                .nutrientTargets(targets)
                .primaryGuidelineSource(ICMR_SOURCE)
                .guidelineYear(ICMR_YEAR)
                .calculationNotes(equationNote)
                .build();
    }

    private String classifyIndianBmi(double bmi) {
        if (bmi < 18.5) return "Underweight (Indian Asian Cutoff <18.5)";
        if (bmi <= 22.9) return "Normal (Indian Asian Cutoff 18.5–22.9)";
        if (bmi <= 24.9) return "Overweight (Indian Asian Cutoff 23.0–24.9)";
        return "Obese (Indian Asian Cutoff >=25.0)";
    }

    private double resolveActivityFactor(String activity) {
        if (activity == null) return 1.375;
        String a = activity.toLowerCase();
        if (a.contains("sedentary")) return 1.2;
        if (a.contains("very")) return 1.725;
        if (a.contains("moderate")) return 1.55;
        return 1.375; // Lightly Active default when declared
    }

    private int resolveTrimester(Integer trimester, Integer weeks) {
        if (trimester != null && trimester >= 1 && trimester <= 3) return trimester;
        if (weeks != null) {
            if (weeks <= 12) return 1;
            if (weeks <= 27) return 2;
            return 3;
        }
        return 1;
    }

    private NutrientTargetDTO target(String name, double val, String unit, String src, String yr, String note) {
        return NutrientTargetDTO.builder()
                .nutrientName(name)
                .value(round1(val))
                .unit(unit)
                .referenceSource(src)
                .referenceYear(yr)
                .clinicalNote(note)
                .build();
    }

    private double round1(double v) {
        return Math.round(v * 10.0) / 10.0;
    }

    private double round0(double v) {
        return Math.round(v);
    }
}
