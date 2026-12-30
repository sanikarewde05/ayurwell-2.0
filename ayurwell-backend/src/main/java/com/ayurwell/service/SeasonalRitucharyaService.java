package com.ayurwell.service;

import com.ayurwell.dto.SeasonalRitucharyaDTOs.*;
import com.ayurwell.entity.*;
import com.ayurwell.enums.WomensHealthStage;
import com.ayurwell.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.*;

@Service
@RequiredArgsConstructor
public class SeasonalRitucharyaService {

    private final SeasonProfileRepository seasonRepo;
    private final SeasonalFoodRepository foodRepo;
    private final SeasonalRecipeRepository recipeRepo;
    private final SeasonalLifestyleRepository lifestyleRepo;
    private final SeasonalYogaRepository yogaRepo;
    private final SeasonalDrinkRepository drinkRepo;
    private final SeasonalTipRepository tipRepo;
    private final SeasonalSavedPlateRepository savedPlateRepo;
    private final SeasonalGroceryItemRepository groceryRepo;
    private final UserProfileRepository userProfileRepo;
    private final WomensHealthProfileRepository womensProfileRepo;
    private final MedicalSafetyValidationService safetyService;

    public List<SeasonProfile> getAllSeasons() {
        return seasonRepo.findAll();
    }

    public String detectSeasonFromDate(LocalDate date) {
        int m = date.getMonthValue();
        if (m == 3 || m == 4) return "VASANTA";
        if (m == 5 || m == 6) return "GRISHMA";
        if (m == 7 || m == 8) return "VARSHA";
        if (m == 9 || m == 10) return "SHARAD";
        if (m == 11 || m == 12) return "HEMANTA";
        return "SHISHIRA";
    }

    public RitucharyaResponse getPersonalizedRitucharya(
            Long userId,
            String requestedSeason,
            String climateOverride,
            Boolean notificationsEnabled
    ) {
        String detected = detectSeasonFromDate(LocalDate.now());
        String seasonCode = (requestedSeason != null && !requestedSeason.isBlank())
                ? requestedSeason.trim().toUpperCase(Locale.ROOT)
                : mapClimateToSeason(climateOverride, detected);

        List<SeasonProfile> allSeasons = seasonRepo.findAll();
        SeasonProfile seasonInfo = seasonRepo.findBySeasonCode(seasonCode)
                .orElseGet(() -> allSeasons.isEmpty() ? null : allSeasons.get(0));
        if (seasonInfo != null) {
            seasonCode = seasonInfo.getSeasonCode();
        }

        UserProfile up = userProfileRepo.findByUserId(userId).orElse(null);
        WomensHealthProfile wp = womensProfileRepo.findByUserId(userId).orElse(null);

        String prakriti = (up != null && up.getPrimaryDosha() != null) ? up.getPrimaryDosha().name() : "PITTA";
        String agni = (up != null && up.getDigestiveFireAgni() != null) ? up.getDigestiveFireAgni().name() : "SAMA";
        String dietPref = (wp != null && wp.getDietaryPreference() != null && !wp.getDietaryPreference().isBlank())
                ? wp.getDietaryPreference()
                : "Vegetarian";
        double weightKg = (up != null && up.getWeightKg() != null && up.getWeightKg() > 0) ? up.getWeightKg() : 58.0;
        String activity = (up != null && up.getActivityLevel() != null) ? up.getActivityLevel() : "Moderately Active";
        WomensHealthStage whStage = (wp != null && wp.getHealthStage() != null) ? wp.getHealthStage() : WomensHealthStage.NONE;
        boolean isPregnant = whStage == WomensHealthStage.PREGNANCY;

        // Collect allergies + intolerances from WomensHealthProfile
        List<String> rawAllergies = new ArrayList<>();
        if (wp != null && wp.getAllergies() != null && !wp.getAllergies().isBlank()) {
            rawAllergies.addAll(Arrays.asList(wp.getAllergies().split(",")));
        }
        if (wp != null && wp.getIntolerances() != null && !wp.getIntolerances().isBlank()) {
            rawAllergies.addAll(Arrays.asList(wp.getIntolerances().split(",")));
        }
        Set<String> excludedTerms = new LinkedHashSet<>();
        for (String a : rawAllergies) {
            if (a != null && !a.isBlank()) {
                safetyService.expandAllergenTerms(a.trim(), excludedTerms);
            }
        }

        List<String> appliedFilters = new ArrayList<>();
        appliedFilters.add("Diet: " + dietPref);
        if (!excludedTerms.isEmpty()) {
            appliedFilters.add("Allergen/Intolerance Exclusion Active");
        }
        if (whStage != WomensHealthStage.NONE) {
            appliedFilters.add("Women's Health Integration: " + whStage.name());
        }

        // Filter foods, recipes, drinks by safety, allergies, diet, and pregnancy
        List<SeasonalFood> recFoods = foodRepo.findBySeasonCodeAndIsFoodsToLimitFalse(seasonCode).stream()
                .filter(f -> isAllowedByDietAndAllergy(f.getDietaryType(), f.getAllergens(), f.getFoodName(), dietPref, excludedTerms))
                .filter(f -> !isPregnant || Boolean.TRUE.equals(f.getPregnancySafe()))
                .toList();

        List<SeasonalFood> limitFoods = foodRepo.findBySeasonCodeAndIsFoodsToLimitTrue(seasonCode);

        List<SeasonalRecipe> recipes = recipeRepo.findBySeasonCode(seasonCode).stream()
                .filter(r -> isAllowedByDietAndAllergy(r.getDietaryType(), r.getAllergens(), r.getIngredientsText(), dietPref, excludedTerms))
                .filter(r -> !isPregnant || Boolean.TRUE.equals(r.getPregnancySafe()))
                .toList();

        final String activeSeason = seasonCode;
        List<SeasonalLifestyle> routine = lifestyleRepo.findBySeasonCodeOrderBySortOrderAsc(activeSeason);
        List<SeasonalYoga> yoga = yogaRepo.findBySeasonCode(activeSeason).stream()
                .map(y -> adjustYogaForCondition(y, isPregnant, activeSeason))
                .toList();

        List<SeasonalDrink> drinks = drinkRepo.findBySeasonCode(seasonCode).stream()
                .filter(d -> isAllowedByDietAndAllergy("Vegetarian", d.getAllergens(), d.getIngredients(), dietPref, excludedTerms))
                .filter(d -> !isPregnant || Boolean.TRUE.equals(d.getPregnancySafe()))
                .toList();

        // Personalized Hydration Target
        double seasonDelta = ("GRISHMA".equals(seasonCode) || "SHARAD".equals(seasonCode)) ? 0.5 : ("VARSHA".equals(seasonCode) ? 0.1 : 0.0);
        double activityDelta = activity.toLowerCase(Locale.ROOT).contains("heavy") ? 0.4 : (activity.toLowerCase(Locale.ROOT).contains("moderate") ? 0.2 : 0.0);
        double stageDelta = (whStage == WomensHealthStage.PREGNANCY || whStage == WomensHealthStage.POSTPARTUM) ? 0.4 : 0.0;
        double hydrationL = Math.round(Math.min(3.8, Math.max(1.8, (weightKg * 0.033) + seasonDelta + activityDelta + stageDelta)) * 10.0) / 10.0;

        String hydrationNote = String.format(
                "Calculated for %.0f kg body weight, %s activity, %s season%s (adjust if advised for kidney/cardiac fluid limits).",
                weightKg, activity, seasonCode,
                stageDelta > 0 ? ", and maternal/lactation needs" : ""
        );

        // Daily Tip rotating by day of year
        List<SeasonalTip> tips = tipRepo.findBySeasonCode(seasonCode);
        SeasonalTip dailyTip = tips.isEmpty() ? null : tips.get(LocalDate.now().getDayOfYear() % tips.size());

        boolean notifOn = notificationsEnabled == null || notificationsEnabled;
        TransitionAlertDTO alert = buildTransitionAlert(seasonCode, detected, climateOverride, notifOn);

        return RitucharyaResponse.builder()
                .selectedSeasonCode(seasonCode)
                .detectedCurrentSeasonCode(detected)
                .appliedClimateContext(climateOverride != null && !climateOverride.isBlank() ? climateOverride : "Calendar Approximate (" + detected + ")")
                .seasonInfo(seasonInfo)
                .allSeasons(allSeasons)
                .doshaPersonalization(buildDoshaPersonalization(prakriti, agni, seasonCode, seasonInfo))
                .womensHealthGuidance(buildWomensGuidance(whStage, wp, seasonCode))
                .recommendedFoods(recFoods)
                .foodsToLimit(limitFoods)
                .recipes(recipes)
                .dailyRoutine(routine)
                .yogaActivities(yoga)
                .drinks(drinks)
                .hydrationTargetLiters(hydrationL)
                .hydrationExplanation(hydrationNote)
                .dailyMacroTargets(buildDailyMacroTargets(up, wp, prakriti, whStage, seasonCode))
                .dailyTip(dailyTip)
                .todaysPick(recFoods.isEmpty() ? null : recFoods.get(LocalDate.now().getDayOfYear() % recFoods.size()))
                .ritusandhiTransition(buildRituTransition(seasonCode, detected, dietPref, excludedTerms, isPregnant))
                .transitionNotification(alert)
                .appliedSafetyFilters(appliedFilters)
                .references(buildOfficialReferences())
                .disclaimer("AyurWell Seasonal Ritucharya combines traditional Ayurvedic seasonal concepts with ICMR-NIN nutritional data. It does not replace medical care or individualized dietetic therapy.")
                .build();
    }

    public FoodSwapResponseDTO suggestSmartSwap(Long userId, Long foodId, String reason) {
        SeasonalFood orig = foodRepo.findById(foodId)
                .orElseThrow(() -> new IllegalArgumentException("Seasonal food not found."));

        WomensHealthProfile wp = womensProfileRepo.findByUserId(userId).orElse(null);
        String dietPref = (wp != null && wp.getDietaryPreference() != null && !wp.getDietaryPreference().isBlank())
                ? wp.getDietaryPreference() : "Vegetarian";
        boolean isPregnant = wp != null && wp.getHealthStage() == WomensHealthStage.PREGNANCY;

        Set<String> excludedTerms = new LinkedHashSet<>();
        if (wp != null && wp.getAllergies() != null && !wp.getAllergies().isBlank()) {
            for (String a : wp.getAllergies().split(",")) {
                if (!a.isBlank()) safetyService.expandAllergenTerms(a.trim(), excludedTerms);
            }
        }
        if (wp != null && wp.getIntolerances() != null && !wp.getIntolerances().isBlank()) {
            for (String a : wp.getIntolerances().split(",")) {
                if (!a.isBlank()) safetyService.expandAllergenTerms(a.trim(), excludedTerms);
            }
        }

        List<SeasonalFood> candidates = foodRepo.findBySeasonCodeAndIsFoodsToLimitFalse(orig.getSeasonCode()).stream()
                .filter(f -> !Objects.equals(f.getId(), orig.getId()))
                .filter(f -> isAllowedByDietAndAllergy(f.getDietaryType(), f.getAllergens(), f.getFoodName(), dietPref, excludedTerms))
                .filter(f -> !isPregnant || Boolean.TRUE.equals(f.getPregnancySafe()))
                .toList();

        SeasonalFood alt = candidates.stream()
                .filter(f -> f.getCategory().equalsIgnoreCase(orig.getCategory()))
                .findFirst()
                .orElseGet(() -> candidates.stream()
                        .filter(f -> Objects.equals(f.getNutrientFocus(), orig.getNutrientFocus()))
                        .findFirst()
                        .orElse(candidates.isEmpty() ? null : candidates.get(0)));

        if (alt == null) {
            return FoodSwapResponseDTO.builder()
                    .originalFood(orig)
                    .suggestedAlternative(null)
                    .reasonForReplacement("No safe seasonal alternative found under your current allergy/diet filters.")
                    .nutritionalComparison("N/A")
                    .budgetComparison("N/A")
                    .safetyNote("Safety rules prevented recommending an incompatible alternative.")
                    .build();
        }

        String why = (reason != null && !reason.isBlank() ? reason + ": " : "")
                + alt.getFoodName() + " provides a seasonal, allergy-safe option in " + orig.getSeasonCode()
                + " without assuming identical nutrient composition.";
        String nutComp = String.format("%s (%d kcal, %.1fg protein, %.1fg fibre) vs. %s (%d kcal, %.1fg protein, %.1fg fibre)",
                orig.getFoodName(), orig.getCalories(), orig.getProteinG(), orig.getFiberG(),
                alt.getFoodName(), alt.getCalories(), alt.getProteinG(), alt.getFiberG());
        double p1 = orig.getEstimatedPriceInr() != null ? orig.getEstimatedPriceInr() : 25.0;
        double p2 = alt.getEstimatedPriceInr() != null ? alt.getEstimatedPriceInr() : 22.0;
        String budgetComp = String.format("Est. ₹%.0f/serving → ₹%.0f/serving", p1, p2);

        return FoodSwapResponseDTO.builder()
                .originalFood(orig)
                .suggestedAlternative(alt)
                .reasonForReplacement(why)
                .nutritionalComparison(nutComp)
                .budgetComparison(budgetComp)
                .safetyNote("Verified against your allergies, dietary preference, and pregnancy safety filters.")
                .build();
    }

    public PlateEvaluationResponseDTO evaluatePlate(Long userId, PlateEvaluateRequest req) {
        List<SeasonalFood> foods = (req.getFoodIds() == null || req.getFoodIds().isEmpty())
                ? List.of()
                : foodRepo.findAllById(req.getFoodIds());

        int cal = foods.stream().mapToInt(f -> f.getCalories() != null ? f.getCalories() : 0).sum();
        double p = Math.round(foods.stream().mapToDouble(f -> f.getProteinG() != null ? f.getProteinG() : 0).sum() * 10.0) / 10.0;
        double c = Math.round(foods.stream().mapToDouble(f -> f.getCarbsG() != null ? f.getCarbsG() : 0).sum() * 10.0) / 10.0;
        double fib = Math.round(foods.stream().mapToDouble(f -> f.getFiberG() != null ? f.getFiberG() : 0).sum() * 10.0) / 10.0;
        double fat = Math.round(foods.stream().mapToDouble(item -> item.getFatG() != null ? item.getFatG() : 0).sum() * 10.0) / 10.0;

        String meal = req.getMealType() != null ? req.getMealType() : "Lunch";
        double ratio = "Breakfast".equalsIgnoreCase(meal) ? 0.25 : ("Lunch".equalsIgnoreCase(meal) ? 0.35 : ("Dinner".equalsIgnoreCase(meal) ? 0.25 : 0.15));
        UserProfile up = userProfileRepo.findByUserId(userId).orElse(null);
        double dailyTarget = (up != null && up.getWeightKg() != null && up.getWeightKg() > 0) ? up.getWeightKg() * 31.0 : 1850.0;
        int mealCalTarget = (int) Math.round(dailyTarget * ratio);
        double mealProtTarget = Math.round(55.0 * ratio * 10.0) / 10.0;
        double mealFibTarget = Math.round(28.0 * ratio * 10.0) / 10.0;

        List<String> suggestions = new ArrayList<>();
        if (foods.isEmpty()) {
            suggestions.add("Select seasonal foods from the gallery to compose your meal.");
        } else {
            if (p < mealProtTarget * 0.75) suggestions.add("Add a suitable protein source (e.g., moong dal, kala chana, sattu, or paneer/tofu).");
            if (fib < mealFibTarget * 0.75) suggestions.add("Include a fibre-rich seasonal vegetable or fruit to support satiety and glycemic balance.");
            if (cal > mealCalTarget + 180) suggestions.add("Consider moderating portion sizes to align closer to your meal calorie target (~" + mealCalTarget + " kcal).");
            if (cal < mealCalTarget * 0.55) suggestions.add("Add a balanced grain or healthy nut/seed serving to meet meal energy needs.");
            if (suggestions.isEmpty()) suggestions.add("Well-balanced seasonal plate aligned with your meal protein, fibre, and energy targets.");
        }

        String micros = foods.stream()
                .map(SeasonalFood::getVitaminsMinerals)
                .filter(Objects::nonNull)
                .distinct()
                .limit(3)
                .reduce((a, b) -> a + " • " + b)
                .orElse("Select foods to view micronutrient highlights");

        return PlateEvaluationResponseDTO.builder()
                .mealType(meal)
                .selectedFoods(foods)
                .totalCalories(cal)
                .totalProteinG(p)
                .totalCarbsG(c)
                .totalFiberG(fib)
                .totalFatG(fat)
                .micronutrientsSummary(micros)
                .mealTargetCalories(mealCalTarget)
                .mealTargetProteinG(mealProtTarget)
                .mealTargetFiberG(mealFibTarget)
                .smartSuggestions(suggestions)
                .build();
    }

    public SeasonalSavedPlate savePlate(Long userId, PlateEvaluateRequest req) {
        PlateEvaluationResponseDTO eval = evaluatePlate(userId, req);
        String csv = eval.getSelectedFoods().stream().map(SeasonalFood::getFoodName).reduce((a, b) -> a + ", " + b).orElse("");
        return savedPlateRepo.save(SeasonalSavedPlate.builder()
                .userId(userId)
                .seasonCode(req.getSeasonCode() != null ? req.getSeasonCode() : detectSeasonFromDate(LocalDate.now()))
                .mealType(eval.getMealType())
                .plateName(req.getPlateName() != null && !req.getPlateName().isBlank() ? req.getPlateName() : eval.getMealType() + " Seasonal Plate")
                .foodNamesCsv(csv)
                .totalCalories(eval.getTotalCalories())
                .totalProteinG(eval.getTotalProteinG())
                .totalCarbsG(eval.getTotalCarbsG())
                .totalFiberG(eval.getTotalFiberG())
                .totalFatG(eval.getTotalFatG())
                .savedAt(java.time.LocalDateTime.now())
                .build());
    }

    public List<SeasonalSavedPlate> getSavedPlates(Long userId) {
        return savedPlateRepo.findTop10ByUserIdOrderBySavedAtDesc(userId);
    }

    public List<SeasonalGroceryItem> getGroceryList(Long userId) {
        return groceryRepo.findByUserIdOrderByIdDesc(userId);
    }

    public SeasonalGroceryItem addGroceryItem(Long userId, GroceryItemRequest req) {
        return groceryRepo.save(SeasonalGroceryItem.builder()
                .userId(userId)
                .itemName(req.getItemName().trim())
                .category(req.getCategory() != null && !req.getCategory().isBlank() ? req.getCategory() : "Other")
                .quantity(req.getQuantity() != null && !req.getQuantity().isBlank() ? req.getQuantity() : "1 serving")
                .estimatedPriceInr(req.getEstimatedPriceInr() != null ? req.getEstimatedPriceInr() : 25.0)
                .purchased(false)
                .seasonCode(req.getSeasonCode())
                .build());
    }

    public SeasonalGroceryItem toggleGroceryItem(Long itemId) {
        SeasonalGroceryItem item = groceryRepo.findById(itemId)
                .orElseThrow(() -> new IllegalArgumentException("Grocery item not found."));
        item.setPurchased(!Boolean.TRUE.equals(item.getPurchased()));
        return groceryRepo.save(item);
    }

    public void deleteGroceryItem(Long itemId) {
        groceryRepo.deleteById(itemId);
    }

    private RituTransitionDTO buildRituTransition(String currentCode, String detected, String dietPref, Set<String> excluded, boolean isPregnant) {
        List<String> order = List.of("VASANTA", "GRISHMA", "VARSHA", "SHARAD", "HEMANTA", "SHISHIRA");
        int idx = Math.max(0, order.indexOf(currentCode));
        String prevCode = order.get((idx + 5) % 6);
        String nextCode = order.get((idx + 1) % 6);
        String prevName = seasonRepo.findBySeasonCode(prevCode).map(SeasonProfile::getName).orElse(prevCode);
        String nextName = seasonRepo.findBySeasonCode(nextCode).map(SeasonProfile::getName).orElse(nextCode);

        List<SeasonalFood> nextFoods = foodRepo.findBySeasonCodeAndIsFoodsToLimitFalse(nextCode).stream()
                .filter(f -> isAllowedByDietAndAllergy(f.getDietaryType(), f.getAllergens(), f.getFoodName(), dietPref, excluded))
                .filter(f -> !isPregnant || Boolean.TRUE.equals(f.getPregnancySafe()))
                .limit(3)
                .toList();

        int dayInMonth = LocalDate.now().getDayOfMonth();
        int pct = Math.min(95, Math.max(15, (int) Math.round((dayInMonth / 30.0) * 100)));

        return RituTransitionDTO.builder()
                .previousSeasonCode(prevCode).previousSeasonName(prevName)
                .currentSeasonCode(currentCode)
                .upcomingSeasonCode(nextCode).upcomingSeasonName(nextName)
                .transitionProgressPercent(pct)
                .adaptationNote("Ritusandhi principle: Gradually taper " + prevName + " habits and introduce " + nextName + " foods over 1–2 weeks according to your digestive comfort.")
                .transitionAlertMessage("Your next seasonal routine (" + nextName + ") is approaching. Explore the foods and lifestyle changes associated with the upcoming season.")
                .upcomingFoodsToExplore(nextFoods)
                .build();
    }

    private List<ReferenceSourceDTO> buildOfficialReferences() {
        return List.of(
                ReferenceSourceDTO.builder()
                        .title("Ritucharya: Ayurvedic Seasonal Regimen")
                        .publisher("Central Council for Research in Ayurvedic Sciences (CCRAS), Ministry of AYUSH")
                        .url("https://ccras.nic.in/wp-content/uploads/2024/06/RITU-CHARYA-Title-Changed.pdf")
                        .evidenceCategory("Traditional Ayurvedic guidance")
                        .lastReviewedDate("2026-12-29")
                        .build(),
                ReferenceSourceDTO.builder()
                        .title("Charaka Samhita – Tasyashiteeya Adhyaya (Sutra Sthana Ch. 6)")
                        .publisher("Charaka Samhita Online")
                        .url("https://www.carakasamhitaonline.com/index.php/Tasyashiteeya_Adhyaya")
                        .evidenceCategory("Traditional Ayurvedic guidance")
                        .lastReviewedDate("2026-12-29")
                        .build(),
                ReferenceSourceDTO.builder()
                        .title("Dietary Guidelines for Indians 2024")
                        .publisher("ICMR – National Institute of Nutrition (ICMR-NIN)")
                        .url("https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI24thJune2024fin.pdf")
                        .evidenceCategory("Modern nutritional guidance")
                        .lastReviewedDate("2026-12-29")
                        .build(),
                ReferenceSourceDTO.builder()
                        .title("Protocols Developed for Lifestyle Modifications Through Ayurveda")
                        .publisher("All India Institute of Ayurveda (AIIA)")
                        .url("https://www.aiia.gov.in/wp-content/uploads/2023/02/8.1.3-Protocols-developed-for-lifestyle-modifications-through-Ayurveda.pdf")
                        .evidenceCategory("Traditional Ayurvedic lifestyle guidance")
                        .lastReviewedDate("2026-12-29")
                        .build()
        );
    }

    private DailyMacroTargetsDTO buildDailyMacroTargets(UserProfile up, WomensHealthProfile wp, String prakriti, WomensHealthStage whStage, String seasonCode) {
        int age = (up != null && up.getAge() != null && up.getAge() > 0) ? up.getAge() : 28;
        double hCm = (up != null && up.getHeightCm() != null && up.getHeightCm() > 0) ? up.getHeightCm() : 162.0;
        double wKg = (up != null && up.getWeightKg() != null && up.getWeightKg() > 0) ? up.getWeightKg() : 58.0;
        String act = (up != null && up.getActivityLevel() != null) ? up.getActivityLevel().toLowerCase(Locale.ROOT) : "moderate";
        double factor = act.contains("sedentary") ? 1.2 : (act.contains("heavy") || act.contains("very") ? 1.725 : 1.55);

        double ree = (10.0 * wKg) + (6.25 * hCm) - (5.0 * age) - 161.0;
        double tdee = ree * factor;
        if (whStage == WomensHealthStage.PREGNANCY) {
            int tri = (wp != null && wp.getPregnancyTrimester() != null) ? wp.getPregnancyTrimester() : 2;
            tdee += (tri >= 2 ? 350.0 : 0.0);
        } else if (whStage == WomensHealthStage.POSTPARTUM && wp != null && Boolean.TRUE.equals(wp.getIsBreastfeeding())) {
            tdee += 600.0;
        }
        int cal = (int) Math.round(Math.max(1350.0, tdee));

        double protMult = (whStage == WomensHealthStage.MENOPAUSE || whStage == WomensHealthStage.PCOS) ? 1.0 : 0.85;
        double protBonus = (whStage == WomensHealthStage.PREGNANCY) ? 15.0 : (whStage == WomensHealthStage.POSTPARTUM ? 17.0 : 0.0);
        double prot = Math.round((wKg * protMult + protBonus) * 10.0) / 10.0;
        double fat = Math.round(((cal * 0.25) / 9.0) * 10.0) / 10.0;
        double carbs = Math.round(Math.max(130.0, (cal - (prot * 4.0) - (fat * 9.0)) / 4.0) * 10.0) / 10.0;
        double fib = (whStage == WomensHealthStage.PCOS || whStage == WomensHealthStage.MENOPAUSE) ? 30.0 : 26.0;

        String disease = (up != null && up.getTargetDiseaseCondition() != null && !up.getTargetDiseaseCondition().isBlank())
                ? up.getTargetDiseaseCondition()
                : (whStage != WomensHealthStage.NONE ? whStage.name() : "General Wellness");

        return DailyMacroTargetsDTO.builder()
                .targetCalories(cal)
                .targetProteinG(prot)
                .targetCarbsG(carbs)
                .targetFiberG(fib)
                .targetFatG(fat)
                .basisLabel(String.format("Calculated for %d yrs, %.0f cm, %.0f kg (%s)", age, hCm, wKg, prakriti))
                .doshaAndConditionNote("Tailored for " + prakriti + " Prakriti • " + disease + " in " + seasonCode)
                .build();
    }

    private String mapClimateToSeason(String climateOverride, String fallback) {
        if (climateOverride == null || climateOverride.isBlank() || "Auto".equalsIgnoreCase(climateOverride.trim())) {
            return fallback;
        }
        String c = climateOverride.toLowerCase(Locale.ROOT);
        if (c.contains("hot") && c.contains("dry")) return "GRISHMA";
        if (c.contains("rain") || c.contains("monsoon") || c.contains("humid")) return "VARSHA";
        if (c.contains("spring") || c.contains("mild")) return "VASANTA";
        if (c.contains("autumn") || c.contains("warm")) return "SHARAD";
        if (c.contains("cold") && c.contains("dry")) return "SHISHIRA";
        if (c.contains("cool") || c.contains("winter")) return "HEMANTA";
        return fallback;
    }

    private boolean isAllowedByDietAndAllergy(String itemDiet, String allergens, String text, String userDiet, Set<String> excluded) {
        String ud = userDiet.toLowerCase(Locale.ROOT);
        String id = itemDiet != null ? itemDiet.toLowerCase(Locale.ROOT) : "vegetarian";
        String al = allergens != null ? allergens.toLowerCase(Locale.ROOT) : "";
        String txt = text != null ? text.toLowerCase(Locale.ROOT) : "";

        if (ud.contains("vegan") && (id.contains("vegetarian") && al.contains("dairy"))) return false;
        if (ud.contains("lactose") && al.contains("dairy")) return false;
        if (ud.contains("vegetarian") && !ud.contains("non-veg") && id.contains("non-veg")) return false;

        for (String term : excluded) {
            if (term.length() >= 3 && (al.contains(term) || txt.contains(term))) {
                return false;
            }
        }
        return true;
    }

    private SeasonalYoga adjustYogaForCondition(SeasonalYoga y, boolean isPregnant, String seasonCode) {
        if (!isPregnant && !"GRISHMA".equals(seasonCode)) return y;
        String extra = isPregnant && !Boolean.TRUE.equals(y.getPregnancySafe())
                ? " [Pregnancy Modification: Replace intense twists/prone poses with gentle prenatal cat-cow or walking; consult your OB/GYN.]"
                : ("GRISHMA".equals(seasonCode) && Boolean.TRUE.equals(y.getHeatSensitive())
                    ? " [Summer Safety: Practice only during cool early morning or evening hours.]"
                    : "");
        if (extra.isEmpty()) return y;
        return SeasonalYoga.builder()
                .id(y.getId()).seasonCode(y.getSeasonCode()).activityName(y.getActivityName())
                .activityType(y.getActivityType()).imageUrl(y.getImageUrl()).durationMins(y.getDurationMins())
                .difficultyLevel(isPregnant ? "Gentle (Modified)" : y.getDifficultyLevel())
                .instructions(y.getInstructions()).benefits(y.getBenefits())
                .safetyPrecautions(y.getSafetyPrecautions() + extra)
                .pregnancySafe(y.getPregnancySafe()).heatSensitive(y.getHeatSensitive()).build();
    }

    private DoshaPersonalizationDTO buildDoshaPersonalization(String prakriti, String agni, String seasonCode, SeasonProfile info) {
        String p = prakriti.toUpperCase(Locale.ROOT);
        boolean vata = p.contains("VATA");
        boolean pitta = p.contains("PITTA");
        boolean kapha = p.contains("KAPHA");

        String dominant = info != null ? info.getDominantDosha() : seasonCode;
        String why = String.format(
                "Why is this recommendation suitable for your Dosha? Your assessed Prakriti (%s) and %s Agni interact with %s (%s). " +
                "Meals and daily routines are balanced to prevent seasonal aggravation without overriding your nutritional needs.",
                prakriti, agni, seasonCode, dominant
        );

        List<String> foodGuide = new ArrayList<>();
        List<String> routineGuide = new ArrayList<>();
        if (vata) {
            foodGuide.add("Favor warm, freshly cooked, lightly unctuous meals (khichdi, soups, soaked almonds) at regular times.");
            routineGuide.add("Prioritize grounding sleep consistency and gentle warm oil self-massage in dry/windy weather.");
        }
        if (pitta) {
            foodGuide.add("Choose naturally cooling, sweet-bitter seasonal produce (lauki, cucumber, amla, pomegranate) and avoid excess chili.");
            routineGuide.add("Schedule movement in cool morning or evening hours and maintain steady hydration.");
        }
        if (kapha || foodGuide.isEmpty()) {
            foodGuide.add("Favor light, fibre-rich grains (barley, millets, green moong) with mild warming digestive spices.");
            routineGuide.add("Include brisk morning movement and avoid heavy daytime sleeping after lunch.");
        }

        return DoshaPersonalizationDTO.builder()
                .prakriti(prakriti)
                .currentImbalanceOrFocus("Seasonal Watch: " + dominant)
                .agniProfile(agni + " (Seasonal Agni: " + (info != null ? info.getAgniState() : "Balanced") + ")")
                .whySuitableExplanation(why)
                .tailoredFoodGuidelines(foodGuide)
                .tailoredRoutineGuidelines(routineGuide)
                .build();
    }

    private WomensSeasonalGuidanceDTO buildWomensGuidance(WomensHealthStage stage, WomensHealthProfile wp, String seasonCode) {
        if (stage == null || stage == WomensHealthStage.NONE) {
            return WomensSeasonalGuidanceDTO.builder().active(false).conditionStage("NONE").build();
        }
        return switch (stage) {
            case PREGNANCY -> WomensSeasonalGuidanceDTO.builder()
                    .active(true).conditionStage("PREGNANCY")
                    .title("Pregnancy-Safe Seasonal Nutrition (" + seasonCode + ")")
                    .clinicalPriorityNote("Medical pregnancy targets and obstetric safety take priority over seasonal rules.")
                    .seasonalRecommendations(List.of(
                            "Select pregnancy-safe seasonal protein, folate, iron, and calcium foods (moong dal, pasteurized dairy/fortified alternatives, cooked greens).",
                            "Unverified herbs and concentrated herbal teas are automatically filtered out."
                    ))
                    .precautions(List.of("Consult your obstetrician or registered dietitian before adding any herbal decoctions."))
                    .build();
            case PCOS -> WomensSeasonalGuidanceDTO.builder()
                    .active(true).conditionStage("PCOS")
                    .title("PCOS Balanced Seasonal Support (" + seasonCode + ")")
                    .clinicalPriorityNote("Supports steady glycemic response with seasonal fibre and protein without extreme restrictions.")
                    .seasonalRecommendations(List.of(
                            "Pair seasonal whole grains (barley, millets, red rice) with legumes, seeds, and non-starchy seasonal vegetables.",
                            "Maintain consistent meal spacing and daily physical activity suited to the weather."
                    ))
                    .precautions(List.of("Avoid crash fasting or eliminating entire food groups during seasonal shifts."))
                    .build();
            case MENSTRUATION -> WomensSeasonalGuidanceDTO.builder()
                    .active(true).conditionStage("MENSTRUATION")
                    .title("Menstrual Iron & Comfort Seasonal Support (" + seasonCode + ")")
                    .clinicalPriorityNote("Prioritizes seasonal iron + Vitamin C pairings while respecting digestive tolerance.")
                    .seasonalRecommendations(List.of(
                            "Include seasonal iron sources (spinach, kala chana, ragi, soaked raisins) paired with Amla, lemon, or guava.",
                            (wp != null && "Heavy".equalsIgnoreCase(wp.getFlowLevel()))
                                    ? "Heavy bleeding noted: coordinate iron status & evaluation with your healthcare provider."
                                    : "Favor warm, easily digestible meals during active menstrual days."
                    ))
                    .precautions(List.of("Seek clinical evaluation for heavy bleeding, severe pain, or dizziness."))
                    .build();
            case MENOPAUSE -> WomensSeasonalGuidanceDTO.builder()
                    .active(true).conditionStage("MENOPAUSE")
                    .title("Menopause Bone & Cooling Seasonal Support (" + seasonCode + ")")
                    .clinicalPriorityNote("Prioritizes calcium, Vitamin D, fibre, and muscle-preserving protein across seasons.")
                    .seasonalRecommendations(List.of(
                            "Include ragi, sesame seeds, dairy/fortified calcium sources, and seasonal greens.",
                            "Choose cooling seasonal hydration during warm months to stay comfortable."
                    ))
                    .precautions(List.of("Seasonal foods support general wellness and do not replace prescribed clinical care."))
                    .build();
            case POSTPARTUM -> WomensSeasonalGuidanceDTO.builder()
                    .active(true).conditionStage("POSTPARTUM")
                    .title("Postpartum Recovery & Lactation Seasonal Support (" + seasonCode + ")")
                    .clinicalPriorityNote("Maintains adequate energy, protein, iron, and hydration without aggressive calorie restriction.")
                    .seasonalRecommendations(List.of(
                            "Choose warm, freshly cooked seasonal dals, porridges, and nutrient-dense snacks.",
                            "Adjust hydration upward if breastfeeding."
                    ))
                    .precautions(List.of("Avoid unverified postpartum herbal tonics without professional clearance."))
                    .build();
            default -> WomensSeasonalGuidanceDTO.builder().active(false).conditionStage("NONE").build();
        };
    }

    private TransitionAlertDTO buildTransitionAlert(String seasonCode, String detected, String climateOverride, boolean enabled) {
        String msg = switch (seasonCode) {
            case "GRISHMA" -> "Summer (Grishma) guidance active! Explore cooling seasonal foods and personalized hydration.";
            case "VARSHA" -> "Monsoon (Varsha) guidance active! Follow freshly cooked meal & boiled/filtered drinking water practices.";
            case "HEMANTA", "SHISHIRA" -> "Winter (" + seasonCode + ") guidance active! Explore nourishing meals, warm routines, and morning sunlight.";
            case "VASANTA" -> "Spring (Vasanta) guidance active! Favor light grains, bitter greens, and active morning movement.";
            default -> "Autumn (Sharad) guidance active! Explore Pitta-calming foods and balanced evening routines.";
        };
        return TransitionAlertDTO.builder()
                .enabled(enabled)
                .title("Seasonal Transition & Climate Alert")
                .message(msg)
                .basisNote(climateOverride != null && !climateOverride.isBlank()
                        ? "Based on your selected local climate (" + climateOverride + ") and approximate Ritu calendar."
                        : "Based on approximate Indian Ritu calendar (" + detected + "); no live external weather sensor connected.")
                .build();
    }
}
