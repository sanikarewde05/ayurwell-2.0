package com.ayurwell.service.womens;

import com.ayurwell.dto.WomensMedicalNutritionDTOs.*;
import com.ayurwell.entity.*;
import com.ayurwell.enums.WomensHealthStage;
import com.ayurwell.repository.*;
import com.ayurwell.service.LlmCompatibilityRagService;
import com.ayurwell.service.MedicalSafetyValidationService;
import com.ayurwell.service.NutritionCalculationService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDateTime;
import java.util.*;

/**
 * MODULE 1, 6 & 7: Personalized Women's Medical & Ayurvedic Diet Generation Engine.
 *
 * Orchestrates:
 * 1. Automatic retrieval & merge of existing UserProfile + WomensHealthProfile
 * 2. MedicalSafetyValidationService (must run BEFORE diet generation)
 * 3. NutritionCalculationService (deterministic ICMR-NIN & Mifflin-St Jeor)
 * 4. Condition-specific service (Menstruation, PCOS, Menopause, Postpartum, Pregnancy)
 * 5. AyurvedicNutritionService (filtered by medical safety)
 * 6. 7-slot meal generation & per-ingredient safety validation
 * 7. Clinical Escalation Level 1/2/3 enforcement & history persistence
 */
@Service
@RequiredArgsConstructor
public class PersonalizedWomensDietService {

    private static final String MEDICAL_DISCLAIMER =
            "Educational & Decision-Support Notice: AyurWell is not a diagnostic or treatment tool. "
            + "All nutritional targets reference ICMR-NIN guidelines (2020/2024) and must be coordinated "
            + "with your physician or registered dietitian for clinical conditions.";

    private final UserProfileRepository userProfileRepo;
    private final WomensHealthProfileRepository womensProfileRepo;
    private final WomensNutritionalRequirementRepository requirementRepo;
    private final HealthRecommendationHistoryRepository historyRepo;

    private final MedicalSafetyValidationService safetyService;
    private final NutritionCalculationService calculationService;
    private final MenstruationNutritionService menstruationService;
    private final PcosNutritionService pcosService;
    private final MenopauseNutritionService menopauseService;
    private final PostpartumNutritionService postpartumService;
    private final PregnancyNutritionService pregnancyService;
    private final AyurvedicNutritionService ayurvedicService;
    private final LlmCompatibilityRagService llmRagService;

    @Transactional
    public PersonalizedWomensPlanResponse generatePersonalizedPlan(Long userId, WomensAssessmentRequest rawReq) {
        WomensAssessmentRequest merged = mergeWithStoredProfile(userId, rawReq);
        WomensHealthStage stage = merged.getStage() != null ? merged.getStage() : WomensHealthStage.MENSTRUATION;

        // 1. Run Medical Safety Validation FIRST
        MedicalSafetyReportDTO safetyReport = safetyService.validate(merged);

        // 2. Run Deterministic Nutritional Calculations
        NutritionalCalculationResultDTO calc = calculationService.calculate(merged);

        // 3. Condition-specific clinical guidance
        ConditionGuidanceDTO conditionGuidance = switch (stage) {
            case PCOS -> pcosService.evaluate(merged, calc);
            case MENOPAUSE -> menopauseService.evaluate(merged);
            case POSTPARTUM -> postpartumService.evaluate(merged);
            case PREGNANCY -> pregnancyService.evaluate(merged);
            default -> menstruationService.evaluate(merged);
        };

        // 4. Ayurvedic recommendations filtered by medical safety rules
        Set<String> excludedTerms = new LinkedHashSet<>(safetyReport.getExcludedAllergensAndFoods());
        AyurvedicRecommendationDTO ayurvedic = ayurvedicService.recommend(merged, excludedTerms, safetyService);

        // If essential inputs (age, height, weight, or trimester) are missing, stop before generating a diet
        if (calc.isMissingEssentialProfileData()) {
            return PersonalizedWomensPlanResponse.builder()
                    .stage(stage)
                    .profileComplete(false)
                    .missingProfileFields(calc.getMissingFields())
                    .safetyReport(safetyReport)
                    .nutritionTargets(calc)
                    .conditionGuidance(conditionGuidance)
                    .ayurvedicGuidance(ayurvedic)
                    .meals(List.of())
                    .llmNarrativeExplanation("Please provide missing essential profile fields (" + String.join(", ", calc.getMissingFields()) + ") so we can calculate accurate medical nutrition targets.")
                    .medicalDisclaimer(MEDICAL_DISCLAIMER)
                    .generatedAt(Instant.now().toString())
                    .build();
        }

        // Persist calculated requirements
        requirementRepo.save(WomensNutritionalRequirement.builder()
                .userId(userId)
                .healthStage(stage)
                .bmi(calc.getBmi())
                .bmiCategory(calc.getBmiCategory())
                .restingEnergyExpenditure(calc.getRestingEnergyExpenditure())
                .targetCalories(calc.getTargetCalories())
                .proteinGrams(calc.getProteinGrams())
                .carbsGrams(calc.getCarbsGrams())
                .fiberGrams(calc.getFiberGrams())
                .fatGrams(calc.getFatGrams())
                .saturatedFatMaxGrams(calc.getSaturatedFatMaxGrams())
                .ironMg(calc.getIronMg())
                .calciumMg(calc.getCalciumMg())
                .vitaminDMcg(calc.getVitaminDMcg())
                .vitaminB12Mcg(calc.getVitaminB12Mcg())
                .folateMcg(calc.getFolateMcg())
                .iodineMcg(calc.getIodineMcg())
                .zincMg(calc.getZincMg())
                .magnesiumMg(calc.getMagnesiumMg())
                .cholineMg(calc.getCholineMg())
                .referenceSource(calc.getPrimaryGuidelineSource())
                .guidelineVersion(calc.getGuidelineYear())
                .calculatedAt(LocalDateTime.now())
                .build());

        // MODULE 8: Level 3 Escalation blocks automated therapeutic diet generation!
        if (safetyReport.isDietGenerationBlocked()) {
            saveHistory(userId, stage, safetyReport, calc);
            return PersonalizedWomensPlanResponse.builder()
                    .stage(stage)
                    .profileComplete(true)
                    .missingProfileFields(List.of())
                    .safetyReport(safetyReport)
                    .nutritionTargets(calc)
                    .conditionGuidance(conditionGuidance)
                    .ayurvedicGuidance(ayurvedic)
                    .meals(List.of())
                    .llmNarrativeExplanation(safetyReport.getEscalationExplanation())
                    .medicalDisclaimer(MEDICAL_DISCLAIMER)
                    .generatedAt(Instant.now().toString())
                    .build();
        }

        // 5. Generate & safety-validate 5-meal daily plan + 7-day weekly plan scaled to approved targets
        List<ValidatedMealItemDTO> meals = buildValidatedMeals(merged, calc, excludedTerms, 0);
        List<WeeklyDayPlanDTO> weeklyPlan = buildWeeklyPlan(merged, calc, excludedTerms);

        int totalCal = meals.stream().mapToInt(m -> m.getCalories() != null ? m.getCalories() : 0).sum();
        double totalP = round1(meals.stream().mapToDouble(m -> m.getProteinG() != null ? m.getProteinG() : 0).sum());
        double totalC = round1(meals.stream().mapToDouble(m -> m.getCarbsG() != null ? m.getCarbsG() : 0).sum());
        double totalF = round1(meals.stream().mapToDouble(m -> m.getFatG() != null ? m.getFatG() : 0).sum());
        double totalFib = round1(meals.stream().mapToDouble(m -> m.getFiberG() != null ? m.getFiberG() : 0).sum());

        TargetComparisonDTO targetComparison = buildTargetComparison(totalCal, totalP, totalC, totalF, totalFib, calc);

        String narrative = llmRagService.synthesizeGroundedExplanation(
                stage.name() + " Nutrition Plan",
                merged.getDietaryPreference() != null ? merged.getDietaryPreference() : "Balanced Diet",
                ayurvedic.getDoshaFocus(),
                conditionGuidance.getPathwayTitle() + " (" + Math.round(calc.getTargetCalories()) + " kcal, "
                        + calc.getProteinGrams() + "g protein, " + calc.getIronMg() + "mg iron, " + calc.getCalciumMg() + "mg calcium).",
                false
        );

        saveHistory(userId, stage, safetyReport, calc);

        return PersonalizedWomensPlanResponse.builder()
                .stage(stage)
                .profileComplete(true)
                .missingProfileFields(List.of())
                .safetyReport(safetyReport)
                .nutritionTargets(calc)
                .conditionGuidance(conditionGuidance)
                .ayurvedicGuidance(ayurvedic)
                .meals(meals)
                .weeklyPlan(weeklyPlan)
                .targetComparison(targetComparison)
                .totalPlannedCalories(totalCal)
                .totalPlannedProteinG(totalP)
                .totalPlannedCarbsG(totalC)
                .totalPlannedFatG(totalF)
                .totalPlannedFiberG(totalFib)
                .llmNarrativeExplanation(narrative)
                .medicalDisclaimer(MEDICAL_DISCLAIMER)
                .generatedAt(Instant.now().toString())
                .build();
    }

    public List<HealthRecommendationHistory> getHistory(Long userId) {
        return historyRepo.findTop15ByUserIdOrderByGeneratedAtDesc(userId);
    }

    private WomensAssessmentRequest mergeWithStoredProfile(Long userId, WomensAssessmentRequest req) {
        UserProfile up = userProfileRepo.findByUserId(userId).orElse(null);
        WomensHealthProfile wp = womensProfileRepo.findByUserId(userId).orElse(null);

        WomensAssessmentRequest.WomensAssessmentRequestBuilder b = WomensAssessmentRequest.builder()
                .stage(req != null && req.getStage() != null ? req.getStage()
                        : (wp != null && wp.getHealthStage() != null ? wp.getHealthStage() : WomensHealthStage.MENSTRUATION))
                .age(firstNonNull(req != null ? req.getAge() : null, up != null ? up.getAge() : null))
                .heightCm(firstNonNull(req != null ? req.getHeightCm() : null, up != null ? up.getHeightCm() : null))
                .weightKg(firstNonNull(req != null ? req.getWeightKg() : null, up != null ? up.getWeightKg() : null))
                .activityLevel(firstNonBlank(req != null ? req.getActivityLevel() : null, up != null ? up.getActivityLevel() : null))
                .dietaryPreference(firstNonBlank(req != null ? req.getDietaryPreference() : null, wp != null ? wp.getDietaryPreference() : null))
                .prakriti(firstNonBlank(req != null ? req.getPrakriti() : null, up != null && up.getPrimaryDosha() != null ? up.getPrimaryDosha().name() : null))
                .agni(firstNonBlank(req != null ? req.getAgni() : null, up != null && up.getDigestiveFireAgni() != null ? up.getDigestiveFireAgni().name() : null))
                .availableBudgetInr(firstNonNull(req != null ? req.getAvailableBudgetInr() : null, up != null ? up.getBudgetPerDayInr() : null));

        b.allergies(mergeCsvAndList(req != null ? req.getAllergies() : null, wp != null ? wp.getAllergies() : null));
        b.intolerances(mergeCsvAndList(req != null ? req.getIntolerances() : null, wp != null ? wp.getIntolerances() : null));
        b.medicalConditions(mergeCsvAndList(req != null ? req.getMedicalConditions() : null, wp != null ? wp.getMedicalConditions() : (up != null ? up.getTargetDiseaseCondition() : null)));
        b.currentMedications(mergeCsvAndList(req != null ? req.getCurrentMedications() : null, wp != null ? wp.getCurrentMedications() : null));
        b.nutritionalDeficiencies(mergeCsvAndList(req != null ? req.getNutritionalDeficiencies() : null, wp != null ? wp.getNutritionalDeficiencies() : null));
        b.digestiveProblems(mergeCsvAndList(req != null ? req.getDigestiveProblems() : null, wp != null ? wp.getDigestiveProblems() : null));
        b.avoidedFoods(mergeCsvAndList(req != null ? req.getAvoidedFoods() : null, wp != null ? wp.getAvoidedFoods() : null));

        if (req != null) {
            b.dailyWaterIntakeLiters(firstNonNull(req.getDailyWaterIntakeLiters(), wp != null ? wp.getDailyWaterIntakeLiters() : null))
             .prePregnancyWeightKg(firstNonNull(req.getPrePregnancyWeightKg(), wp != null ? wp.getPrePregnancyWeightKg() : null))
             .gestationalWeeks(firstNonNull(req.getGestationalWeeks(), wp != null ? wp.getGestationalWeeks() : null))
             .pregnancyTrimester(firstNonNull(req.getPregnancyTrimester(), wp != null ? wp.getPregnancyTrimester() : null))
             .multiplePregnancy(firstNonNull(req.getMultiplePregnancy(), wp != null ? wp.getMultiplePregnancy() : null))
             .daysPostpartum(firstNonNull(req.getDaysPostpartum(), wp != null ? wp.getDaysPostpartum() : null))
             .isBreastfeeding(firstNonNull(req.getIsBreastfeeding(), wp != null ? wp.getIsBreastfeeding() : null))
             .exclusiveBreastfeeding(firstNonNull(req.getExclusiveBreastfeeding(), wp != null ? wp.getExclusiveBreastfeeding() : null))
             .deliveryType(firstNonBlank(req.getDeliveryType(), wp != null ? wp.getDeliveryType() : null))
             .bloodLossOrAnemiaHistory(firstNonNull(req.getBloodLossOrAnemiaHistory(), wp != null ? wp.getBloodLossOrAnemiaHistory() : null))
             .recoveryComplications(firstNonBlank(req.getRecoveryComplications(), wp != null ? wp.getRecoveryComplications() : null))
             .cycleLengthDays(firstNonNull(req.getCycleLengthDays(), wp != null ? wp.getCycleLengthDays() : null))
             .periodDurationDays(firstNonNull(req.getPeriodDurationDays(), wp != null ? wp.getPeriodDurationDays() : null))
             .flowLevel(firstNonBlank(req.getFlowLevel(), wp != null ? wp.getFlowLevel() : null))
             .crampsSeverity(firstNonBlank(req.getCrampsSeverity(), wp != null ? wp.getCrampsSeverity() : null))
             .fatigueReported(req.getFatigueReported())
             .menopauseStage(firstNonBlank(req.getMenopauseStage(), wp != null ? wp.getMenopauseStage() : null))
             .boneHealthConcerns(firstNonNull(req.getBoneHealthConcerns(), wp != null ? wp.getBoneHealthConcerns() : null))
             .hotFlashFrequency(firstNonNull(req.getHotFlashFrequency(), wp != null ? wp.getHotFlashFrequency() : null))
             .sleepQualityRating(firstNonNull(req.getSleepQualityRating(), wp != null ? wp.getSleepQualityRating() : null))
             .pcosDiagnosed(firstNonNull(req.getPcosDiagnosed(), wp != null ? wp.getPcosDiagnosed() : null))
             .insulinResistance(req.getInsulinResistance())
             .waistCircumferenceCm(firstNonNull(req.getWaistCircumferenceCm(), wp != null ? wp.getWaistCircumferenceCm() : null))
             .menstrualRegularity(firstNonBlank(req.getMenstrualRegularity(), wp != null ? wp.getMenstrualRegularity() : null))
             .metabolicHistory(firstNonBlank(req.getMetabolicHistory(), wp != null ? wp.getMetabolicHistory() : null))
             .bloodPressure(firstNonBlank(req.getBloodPressure(), wp != null ? wp.getBloodPressure() : null))
             .bloodSugarMgDl(firstNonNull(req.getBloodSugarMgDl(), wp != null ? wp.getBloodSugarMgDl() : null))
             .haemoglobinGdl(firstNonNull(req.getHaemoglobinGdl(), wp != null ? wp.getHaemoglobinGdl() : null))
             .doctorInstructions(firstNonBlank(req.getDoctorInstructions(), wp != null ? wp.getDoctorInstructions() : null));
        }

        return b.build();
    }

    private List<ValidatedMealItemDTO> buildValidatedMeals(
            WomensAssessmentRequest req,
            NutritionalCalculationResultDTO calc,
            Set<String> excludedTerms,
            int dayOffset
    ) {
        String dietPref = req.getDietaryPreference() != null ? req.getDietaryPreference().toLowerCase(Locale.ROOT) : "vegetarian";
        boolean veganOrDairyFree = dietPref.contains("vegan") || dietPref.contains("lactose") || excludedTerms.contains("milk") || excludedTerms.contains("dairy");
        boolean glutenFree = excludedTerms.contains("gluten") || excludedTerms.contains("wheat");
        boolean nonVegAllowed = dietPref.contains("non-veg");
        boolean eggAllowed = nonVegAllowed || dietPref.contains("egg");

        double targetKcal = calc.getTargetCalories();
        // Distribute calories across 5 balanced daily meals summing to 1.00
        record SlotSpec(String slot, double pct) {}
        List<SlotSpec> slots = List.of(
                new SlotSpec("Breakfast", 0.24),
                new SlotSpec("Mid-Morning", 0.12),
                new SlotSpec("Lunch", 0.32),
                new SlotSpec("Evening Snack", 0.12),
                new SlotSpec("Dinner", 0.20)
        );

        List<MealCandidate> pool = buildCandidatePool();
        List<ValidatedMealItemDTO> chosen = new ArrayList<>();

        for (SlotSpec spec : slots) {
            double slotKcal = targetKcal * spec.pct();
            List<MealCandidate> safeForSlot = new ArrayList<>();
            for (MealCandidate c : pool) {
                if (!c.slot.equals(spec.slot)) continue;
                if (c.containsDairy && veganOrDairyFree) continue;
                if (c.containsGluten && glutenFree) continue;
                if (c.containsMeatOrFish && !nonVegAllowed) continue;
                if (c.containsEgg && !eggAllowed) continue;
                if (!safetyService.isMealSafe(c.ingredients, excludedTerms)) continue;
                safeForSlot.add(c);
            }
            if (safeForSlot.isEmpty()) continue;
            MealCandidate selected = safeForSlot.get(dayOffset % safeForSlot.size());

            double scale = Math.max(0.6, Math.min(1.8, slotKcal / Math.max(80.0, selected.baseCalories)));
            int scaledKcal = (int) Math.round(selected.baseCalories * scale);
            chosen.add(ValidatedMealItemDTO.builder()
                    .slot(spec.slot)
                    .title(selected.title)
                    .portionSize(selected.portionLabel + " (" + Math.round(selected.baseGrams * scale) + "g)")
                    .quantityGrams(round1(selected.baseGrams * scale))
                    .calories(scaledKcal)
                    .proteinG(round1(selected.baseProtein * scale))
                    .carbsG(round1(selected.baseCarbs * scale))
                    .fatG(round1(selected.baseFat * scale))
                    .fiberG(round1(selected.baseFiber * scale))
                    .keyMicronutrients(selected.micronutrients)
                    .reasonForRecommendation(selected.rationale)
                    .cuisine(selected.cuisine)
                    .ingredients(selected.ingredients)
                    .safetyValidated(true)
                    .validationNote("Passed allergy, intolerance, medical, and life-stage safety validation.")
                    .build());
        }
        return chosen;
    }

    private List<WeeklyDayPlanDTO> buildWeeklyPlan(
            WomensAssessmentRequest req,
            NutritionalCalculationResultDTO calc,
            Set<String> excludedTerms
    ) {
        String[] dayNames = {"Day 1 (Mon)", "Day 2 (Tue)", "Day 3 (Wed)", "Day 4 (Thu)", "Day 5 (Fri)", "Day 6 (Sat)", "Day 7 (Sun)"};
        String[] focuses = {
                "Iron & Folate Foundation", "Glycemic & Fibre Balance", "Calcium & Bone Support",
                "Digestive Agni Harmony", "Complete Plant/Bioavailable Protein", "Antioxidant & Micronutrient Variety", "Restorative Tridoshic Balance"
        };
        List<WeeklyDayPlanDTO> week = new ArrayList<>();
        for (int i = 0; i < 7; i++) {
            List<ValidatedMealItemDTO> dayMeals = buildValidatedMeals(req, calc, excludedTerms, i);
            int dCal = dayMeals.stream().mapToInt(m -> m.getCalories() != null ? m.getCalories() : 0).sum();
            double dP = round1(dayMeals.stream().mapToDouble(m -> m.getProteinG() != null ? m.getProteinG() : 0).sum());
            double dC = round1(dayMeals.stream().mapToDouble(m -> m.getCarbsG() != null ? m.getCarbsG() : 0).sum());
            double dF = round1(dayMeals.stream().mapToDouble(m -> m.getFatG() != null ? m.getFatG() : 0).sum());
            double dFib = round1(dayMeals.stream().mapToDouble(m -> m.getFiberG() != null ? m.getFiberG() : 0).sum());
            week.add(WeeklyDayPlanDTO.builder()
                    .dayNumber(i + 1)
                    .dayLabel(dayNames[i])
                    .focus(focuses[i])
                    .meals(dayMeals)
                    .dayTotalCalories(dCal)
                    .dayTotalProteinG(dP)
                    .dayTotalCarbsG(dC)
                    .dayTotalFatG(dF)
                    .dayTotalFiberG(dFib)
                    .build());
        }
        return week;
    }

    private TargetComparisonDTO buildTargetComparison(
            int totalCal, double totalP, double totalC, double totalF, double totalFib,
            NutritionalCalculationResultDTO calc
    ) {
        int targetCal = (int) Math.round(calc.getTargetCalories());
        int delta = totalCal - targetCal;
        boolean inRange = Math.abs(delta) <= 150;
        return TargetComparisonDTO.builder()
                .caloriesComparison(totalCal + " / " + targetCal + " kcal")
                .proteinComparison(totalP + " / " + calc.getProteinGrams() + " g")
                .carbsComparison(totalC + " / " + calc.getCarbsGrams() + " g")
                .fatComparison(totalF + " / " + calc.getFatGrams() + " g")
                .fiberComparison(totalFib + " / " + calc.getFiberGrams() + " g")
                .calorieDeltaKcal(delta)
                .withinRecommendedRange(inRange)
                .summaryNote(inRange
                        ? "Planned 5-meal daily totals align within ±150 kcal of your individualized ICMR-NIN target."
                        : "Portions adjusted to respect safety constraints; calorie variance is " + delta + " kcal vs. target.")
                .build();
    }

    private List<MealCandidate> buildCandidatePool() {
        return List.of(
                // Early Morning
                new MealCandidate("Early Morning", "Soaked Black Raisin & Pumpkin Seed Elixir", "1 glass + 1 tbsp", 160, 110, 2.5, 22, 2.0, 1.8,
                        "Iron, Potassium, Zinc", "Supports iron uptake and morning hydration.", "Indian",
                        List.of("black raisins", "water", "pumpkin seeds"), false, false, false, false),
                // Breakfast
                new MealCandidate("Breakfast", "Sprouted Moong & Oats Chilla with Mint Chutney", "2 chillas", 200, 340, 15.0, 48, 8.5, 9.0,
                        "Plant Protein, Folate, Soluble Fibre", "Gluten-free, dairy-free high-fibre low-GI breakfast.", "Indian",
                        List.of("moong dal", "oats", "cumin", "coriander", "olive oil"), false, false, false, false),
                new MealCandidate("Breakfast", "Steel-Cut Oatmeal with Chia & Fortified Almond Milk", "1 bowl", 250, 330, 11.0, 50, 9.0, 8.5,
                        "Beta-glucan Fibre, Calcium, Omega-3 ALA", "Dairy-free, international wholesome breakfast.", "Global",
                        List.of("oats", "almond milk", "chia seeds", "cinnamon"), false, false, false, false),
                // Mid-Morning
                new MealCandidate("Mid-Morning", "Fresh Guava / Citrus Bowl with Roasted Chana", "1 small bowl", 140, 150, 5.5, 26, 2.2, 6.0,
                        "Vitamin C, Dietary Fibre, Plant Protein", "Enhances non-heme iron absorption.", "Indian",
                        List.of("guava", "roasted chickpeas", "lemon"), false, false, false, false),
                // Lunch
                new MealCandidate("Lunch", "Rajma & Steamed Brown Rice with Spinach-Lemon Salad", "1 bowl rice + 1 katori curry", 360, 520, 20.0, 82, 10.5, 13.0,
                        "Complete Amino Acids, Iron, Folate, Vitamin C", "Gluten-free, dairy-free complete protein meal.", "Indian",
                        List.of("kidney beans", "brown rice", "spinach", "tomato", "cumin", "lemon", "olive oil"), false, false, false, false),
                new MealCandidate("Lunch", "Quinoa & Chickpea Mediterranean Bowl with Olive Oil", "1 large bowl", 340, 510, 19.0, 72, 14.0, 12.5,
                        "Folate, Iron, Magnesium, Monounsaturated Fats", "Gluten-free, dairy-free international balanced meal.", "Mediterranean",
                        List.of("quinoa", "chickpeas", "bell peppers", "cucumber", "olive oil", "lemon"), false, false, false, false),
                // Evening Snack
                new MealCandidate("Evening Snack", "Roasted Makhana & Mixed Seed Trail Mix", "1 cup", 45, 180, 5.0, 22, 7.5, 2.8,
                        "Calcium, Magnesium, Zinc", "Light roasted snack supporting bone & metabolic health.", "Indian",
                        List.of("foxnuts", "flax seeds", "sunflower seeds", "turmeric"), false, false, false, false),
                // Dinner
                new MealCandidate("Dinner", "Moong Dal Khichdi with Bottle Gourd & Cumin", "1 bowl", 300, 380, 15.0, 62, 7.0, 7.5,
                        "Folate, Potassium, Easily Digestible Protein", "Light gluten-free, dairy-free tridoshic dinner.", "Indian",
                        List.of("moong dal", "rice", "bottle gourd", "cumin", "turmeric", "olive oil"), false, false, false, false),
                new MealCandidate("Dinner", "Vegetable & Lentil Stew with Millet Flatbread", "1 bowl + 1 bhakri", 280, 390, 14.5, 64, 7.5, 8.5,
                        "Iron, Magnesium, Complex Carbs", "Gluten-free, dairy-free comforting dinner.", "Indian",
                        List.of("lentils", "sorghum millet", "carrots", "spinach", "garlic", "olive oil"), false, false, false, false),
                // Bedtime
                new MealCandidate("Bedtime", "Warm Fortified Almond Milk with Cardamom", "1 cup", 180, 95, 3.0, 8, 5.0, 1.2,
                        "Calcium, Vitamin D, Magnesium", "Dairy-free soothing evening nourishment.", "Global",
                        List.of("almond milk", "cardamom"), false, false, false, false),
                new MealCandidate("Bedtime", "Warm Pasteurized Turmeric Milk with Cardamom", "1 cup", 180, 125, 6.0, 10, 6.0, 0.5,
                        "Calcium, Vitamin B12, Protein", "Calming bedtime calcium source.", "Indian",
                        List.of("milk", "turmeric", "cardamom"), true, false, false, false)
        );
    }

    private void saveHistory(Long userId, WomensHealthStage stage, MedicalSafetyReportDTO safety, NutritionalCalculationResultDTO calc) {
        historyRepo.save(HealthRecommendationHistory.builder()
                .userId(userId)
                .healthStage(stage)
                .safetyEscalationLevel(safety.getEscalationLevel())
                .targetCalories(calc.getTargetCalories())
                .proteinGrams(calc.getProteinGrams())
                .ironMg(calc.getIronMg())
                .calciumMg(calc.getCalciumMg())
                .safetyFlagsSummary(safety.getEscalationBannerTitle())
                .guidelineReference(calc.getPrimaryGuidelineSource() + " (" + calc.getGuidelineYear() + ")")
                .generatedAt(LocalDateTime.now())
                .build());
    }

    private List<String> mergeCsvAndList(List<String> reqList, String storedCsv) {
        Set<String> set = new LinkedHashSet<>();
        if (reqList != null) {
            for (String s : reqList) {
                if (s != null && !s.isBlank()) set.add(s.trim());
            }
        }
        if (set.isEmpty() && storedCsv != null && !storedCsv.isBlank()) {
            for (String s : storedCsv.split(",")) {
                if (!s.isBlank()) set.add(s.trim());
            }
        }
        return new ArrayList<>(set);
    }

    private <T> T firstNonNull(T a, T b) {
        return a != null ? a : b;
    }

    private String firstNonBlank(String a, String b) {
        return (a != null && !a.isBlank()) ? a : b;
    }

    private double round1(double v) {
        return Math.round(v * 10.0) / 10.0;
    }

    private record MealCandidate(
            String slot, String title, String portionLabel, double baseGrams,
            double baseCalories, double baseProtein, double baseCarbs, double baseFat, double baseFiber,
            String micronutrients, String rationale, String cuisine, List<String> ingredients,
            boolean containsDairy, boolean containsGluten, boolean containsMeatOrFish, boolean containsEgg
    ) {}
}
