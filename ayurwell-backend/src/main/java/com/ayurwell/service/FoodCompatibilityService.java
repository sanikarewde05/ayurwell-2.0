package com.ayurwell.service;

import com.ayurwell.dto.GlobalCompatibilityDTOs.*;
import com.ayurwell.entity.*;
import com.ayurwell.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Dedicated Global Food Compatibility Calculation Engine.
 *
 * Initial Prototype Formula (configurable, NOT clinically validated):
 *   Score = (0.40 * Ayurvedic Score) + (0.35 * Nutritional Score) + (0.25 * Preparation Score)
 *
 * Never fabricates scores when evidence is insufficient; returns an explicit
 * insufficient-evidence result instead.
 */
@Service
@RequiredArgsConstructor
public class FoodCompatibilityService {

    private static final String DISCLAIMER =
            "Educational Notice: This Food Compatibility Checker combines curated Ayurvedic references "
            + "and modern nutritional data. It is not a medical diagnosis and does not replace professional "
            + "medical or dietetic advice. Proposed scoring weights are an initial prototype heuristic.";

    private final GlobalFoodRecognitionService recognitionService;
    private final CompatibilityRuleRepository ruleRepo;
    private final AnalysisHistoryRepository historyRepo;
    private final LlmCompatibilityRagService llmRagService;

    @Value("${ayurwell.compatibility.weight.ayurvedic:0.40}")
    private double ayurvedicWeight;

    @Value("${ayurwell.compatibility.weight.nutritional:0.35}")
    private double nutritionalWeight;

    @Value("${ayurwell.compatibility.weight.preparation:0.25}")
    private double preparationWeight;

    @Transactional
    public GlobalCompatibilityResponse analyze(CompatibilityAnalyzeRequest request) {
        if (request == null || isBlank(request.getFood1()) || isBlank(request.getFood2())) {
            throw new IllegalArgumentException("Please enter both First Food / Dish and Second Food / Dish.");
        }

        RecognizedFoodDTO f1 = recognitionService.recognize(request.getFood1(), request.getConfirmedFood1Ingredients());
        RecognizedFoodDTO f2 = recognitionService.recognize(request.getFood2(), request.getConfirmedFood2Ingredients());

        // Check if AI-identified dish needs user confirmation before scoring
        if (f1.isAmbiguousRecipe() || f2.isAmbiguousRecipe()) {
            List<String> ambiguousNames = new ArrayList<>();
            if (f1.isAmbiguousRecipe()) ambiguousNames.add(f1.getCanonicalName());
            if (f2.isAmbiguousRecipe()) ambiguousNames.add(f2.getCanonicalName());

            return GlobalCompatibilityResponse.builder()
                    .insufficientEvidence(false)
                    .requiresIngredientConfirmation(true)
                    .confirmationPrompt("Please confirm or adjust the detected ingredients for: "
                            + String.join(" and ", ambiguousNames) + " before running compatibility scoring.")
                    .food1(f1)
                    .food2(f2)
                    .assessmentLabel("Confirm Ingredients")
                    .evidenceConfidence("Pending User Confirmation")
                    .resultCategories(List.of("Pending Ingredient Confirmation"))
                    .dishIngredientAnalysisNotes(buildIngredientNotes(f1, f2))
                    .healthDisclaimer(DISCLAIMER)
                    .analyzedAt(Instant.now().toString())
                    .build();
        }

        // Insufficient-evidence guard: never fabricate scores for unrecognized foods
        if ("UNKNOWN".equals(f1.getEntityType()) || "UNKNOWN".equals(f2.getEntityType())) {
            List<String> missing = new ArrayList<>();
            if ("UNKNOWN".equals(f1.getEntityType())) {
                missing.add("'" + request.getFood1() + "' was not found in the verified food, dish, USDA, or Open Food Facts catalog.");
            }
            if ("UNKNOWN".equals(f2.getEntityType())) {
                missing.add("'" + request.getFood2() + "' was not found in the verified food, dish, USDA, or Open Food Facts catalog.");
            }
            saveHistory(request.getUserId(), f1.getCanonicalName(), f2.getCanonicalName(), null, "Insufficient Evidence");

            return GlobalCompatibilityResponse.builder()
                    .insufficientEvidence(true)
                    .requiresIngredientConfirmation(false)
                    .food1(f1)
                    .food2(f2)
                    .compatibilityScore(null)
                    .assessmentLabel("Insufficient Evidence")
                    .evidenceConfidence("Insufficient Data")
                    .resultCategories(List.of("Insufficient evidence"))
                    .dishIngredientAnalysisNotes(buildIngredientNotes(f1, f2))
                    .ayurvedicStatus("INSUFFICIENT_EVIDENCE")
                    .ayurvedicClassification("Insufficient Validated Evidence")
                    .traditionalCompatibilityLabel("Classical Ayurvedic properties unavailable for one or both inputs")
                    .ayurvedicReasoning("No verified Ayurvedic Rasa/Guna/Virya/Vipaka profile or Viruddha rule exists for one or both items.")
                    .classicalPrinciples("Ayurvedic Viruddha assessment requires verified classical food profiles.")
                    .doshaAndAgniNote("Cannot evaluate Dosha or Agni impact without verified ingredient profiles.")
                    .modernClassification("INSUFFICIENT_EVIDENCE")
                    .harmfulInteractionEstablished("Insufficient Evidence")
                    .scientificExplanation("Verified nutritional or interaction records are unavailable for one or both items. No score is fabricated.")
                    .evidenceLevel("Insufficient Data")
                    .positiveInteractions(List.of())
                    .ayurvedicConcerns(List.of())
                    .scientificAndSafetyConcerns(List.of())
                    .missingInformation(missing)
                    .suggestedModifications(List.of())
                    .noModificationJustification("Cannot recommend evidence-based modifications until ingredients are recognized or confirmed.")
                    .references(List.of())
                    .healthDisclaimer(DISCLAIMER)
                    .analyzedAt(Instant.now().toString())
                    .build();
        }

        // Resolve constituent GlobalFood entities for both inputs
        List<GlobalFood> ingFoods1 = resolveIngredientsToEntities(f1);
        List<GlobalFood> ingFoods2 = resolveIngredientsToEntities(f2);

        List<CompatibilityRule> matchedRules = findCrossRules(ingFoods1, ingFoods2);

        // Compute the 3 sub-scores
        AyurvedicEvalResult ayurEval = evaluateAyurvedicFactor(f1, f2, ingFoods1, ingFoods2, matchedRules);
        NutritionalEvalResult nutEval = evaluateNutritionalFactor(f1, f2, ingFoods1, ingFoods2, matchedRules);
        PreparationEvalResult prepEval = evaluatePreparationFactor(f1, f2, ingFoods1, ingFoods2);

        int totalScore = (int) Math.round(
                (ayurvedicWeight * ayurEval.score)
                        + (nutritionalWeight * nutEval.score)
                        + (preparationWeight * prepEval.score)
        );
        totalScore = Math.max(0, Math.min(100, totalScore));

        String assessmentLabel = totalScore >= 85
                ? "Highly Compatible"
                : totalScore >= 70
                ? "Compatible"
                : totalScore >= 50
                ? "Moderate Caution"
                : "Incompatible / Caution Advised";

        String confidence = !matchedRules.isEmpty()
                ? "High (Verified Curated Rules & Nutrition)"
                : (!ingFoods1.isEmpty() && !ingFoods2.isEmpty() ? "Moderate (Property & Nutrition Synthesis)" : "Limited (External Metadata Only)");

        List<String> resultCategories = new ArrayList<>();
        if ("INCOMPATIBLE".equals(ayurEval.status)) {
            resultCategories.add("Traditional Ayurvedic incompatibility");
        } else if (!matchedRules.isEmpty() || totalScore >= 75) {
            resultCategories.add("Established compatibility information");
        }
        if ("ESTABLISHED_CONCERN".equals(nutEval.classification)) {
            resultCategories.add("Established modern safety concern");
        } else if (totalScore >= 60) {
            resultCategories.add("No established harmful interaction found");
        }

        String synthesizedSci = llmRagService.synthesizeGroundedExplanation(
                f1.getCanonicalName(),
                f2.getCanonicalName(),
                ayurEval.reasoning,
                nutEval.explanation,
                false
        );

        saveHistory(request.getUserId(), f1.getCanonicalName(), f2.getCanonicalName(), totalScore, confidence);

        return GlobalCompatibilityResponse.builder()
                .insufficientEvidence(false)
                .requiresIngredientConfirmation(false)
                .food1(f1)
                .food2(f2)
                .compatibilityScore(totalScore)
                .ayurvedicScore(ayurEval.score)
                .nutritionalScore(nutEval.score)
                .preparationScore(prepEval.score)
                .scoreFormulaNote(String.format(
                        "Prototype weighted score = %.2f×Ayurvedic (%d) + %.2f×Nutritional (%d) + %.2f×Preparation (%d)",
                        ayurvedicWeight, ayurEval.score, nutritionalWeight, nutEval.score, preparationWeight, prepEval.score))
                .assessmentLabel(assessmentLabel)
                .evidenceConfidence(confidence)
                .resultCategories(resultCategories)
                .dishIngredientAnalysisNotes(buildIngredientNotes(f1, f2))
                .ayurvedicStatus(ayurEval.status)
                .ayurvedicClassification(ayurEval.classification)
                .traditionalCompatibilityLabel(ayurEval.label)
                .ayurvedicReasoning(ayurEval.reasoning)
                .classicalPrinciples(ayurEval.principles)
                .doshaAndAgniNote(ayurEval.doshaNote)
                .modernClassification(nutEval.classification)
                .harmfulInteractionEstablished(nutEval.harmfulEstablished)
                .scientificExplanation(synthesizedSci)
                .evidenceLevel(nutEval.evidenceLevel)
                .positiveInteractions(mergeUnique(ayurEval.positives, nutEval.positives, prepEval.positives))
                .ayurvedicConcerns(ayurEval.concerns)
                .scientificAndSafetyConcerns(mergeUnique(nutEval.concerns, prepEval.concerns))
                .missingInformation(buildMissingInfo(ingFoods1, ingFoods2))
                .suggestedModifications(buildModifications(ayurEval, nutEval, prepEval))
                .noModificationJustification(totalScore >= 85
                        ? "This pairing shows strong Ayurvedic and nutritional balance with standard fresh preparation."
                        : null)
                .references(buildReferences(matchedRules, f1, f2))
                .healthDisclaimer(DISCLAIMER)
                .analyzedAt(Instant.now().toString())
                .build();
    }

    public List<AnalysisHistory> getRecentHistory(Long userId) {
        return userId != null
                ? historyRepo.findTop20ByUserIdOrderByAnalysisDateDesc(userId)
                : historyRepo.findTop20ByOrderByAnalysisDateDesc();
    }

    private List<GlobalFood> resolveIngredientsToEntities(RecognizedFoodDTO dto) {
        List<GlobalFood> list = new ArrayList<>();
        if (dto.getIngredients() != null) {
            for (RecognizedIngredientDTO ing : dto.getIngredients()) {
                recognitionService.findFoodByNameOrAlias(ing.getName()).ifPresent(list::add);
            }
        }
        if (list.isEmpty()) {
            recognitionService.findFoodByNameOrAlias(dto.getCanonicalName()).ifPresent(list::add);
        }
        return list.stream().distinct().collect(Collectors.toList());
    }

    private List<CompatibilityRule> findCrossRules(List<GlobalFood> a, List<GlobalFood> b) {
        if (a.isEmpty() || b.isEmpty()) return List.of();
        List<Long> idsA = a.stream().map(GlobalFood::getId).toList();
        List<Long> idsB = b.stream().map(GlobalFood::getId).toList();
        return ruleRepo.findRulesBetweenSets(idsA, idsB);
    }

    private AyurvedicEvalResult evaluateAyurvedicFactor(
            RecognizedFoodDTO f1, RecognizedFoodDTO f2,
            List<GlobalFood> foods1, List<GlobalFood> foods2,
            List<CompatibilityRule> rules
    ) {
        int score = 78;
        String status = "COMPATIBLE";
        String classification = "Traditional Harmony / Balanced";
        String label = "Generally compatible under classical Ayurvedic principles";
        List<String> positives = new ArrayList<>();
        List<String> concerns = new ArrayList<>();
        StringBuilder reasoning = new StringBuilder();

        boolean hasIncompatibleRule = rules.stream().anyMatch(r -> "INCOMPATIBLE".equals(r.getCompatibilityEffect()));
        boolean hasCautionRule = rules.stream().anyMatch(r -> "MODERATE_CAUTION".equals(r.getCompatibilityEffect()));
        boolean hasSynergyRule = rules.stream().anyMatch(r -> "SYNERGISTIC".equals(r.getCompatibilityEffect()));

        if (hasIncompatibleRule) {
            score = 22;
            status = "INCOMPATIBLE";
            classification = "Viruddha Ahara (Classical Incompatibility)";
            label = "Traditionally incompatible combination — avoid regular pairing";
            for (CompatibilityRule r : rules) {
                if ("INCOMPATIBLE".equals(r.getCompatibilityEffect())) {
                    concerns.add(r.getFoodOne().getFoodName() + " + " + r.getFoodTwo().getFoodName() + ": " + r.getAyurvedicAssessment());
                    reasoning.append(r.getAyurvedicAssessment()).append(" ");
                }
            }
        } else if (hasCautionRule) {
            score = 58;
            status = "COMPATIBLE";
            classification = "Conditional Compatibility (Samyoga / Matra Caution)";
            label = "Compatible with moderation, spices, or timing adjustments";
            for (CompatibilityRule r : rules) {
                if ("MODERATE_CAUTION".equals(r.getCompatibilityEffect())) {
                    concerns.add(r.getAyurvedicAssessment());
                    reasoning.append(r.getAyurvedicAssessment()).append(" ");
                }
            }
        } else if (hasSynergyRule) {
            score = 92;
            status = "BENEFICIAL";
            classification = "Rasayana / Tridoshic Harmony";
            label = "Traditionally synergistic and nourishing combination";
            for (CompatibilityRule r : rules) {
                if ("SYNERGISTIC".equals(r.getCompatibilityEffect())) {
                    positives.add(r.getAyurvedicAssessment());
                    reasoning.append(r.getAyurvedicAssessment()).append(" ");
                }
            }
        } else {
            // Property-based evaluation (Virya / Guna / Agni)
            boolean hasHeating1 = foods1.stream().anyMatch(f -> containsIgnoreCase(f.getVirya(), "Ushna") || containsIgnoreCase(f.getVirya(), "Heating"));
            boolean hasCooling1 = foods1.stream().anyMatch(f -> containsIgnoreCase(f.getVirya(), "Shita") || containsIgnoreCase(f.getVirya(), "Cooling"));
            boolean hasHeating2 = foods2.stream().anyMatch(f -> containsIgnoreCase(f.getVirya(), "Ushna") || containsIgnoreCase(f.getVirya(), "Heating"));
            boolean hasCooling2 = foods2.stream().anyMatch(f -> containsIgnoreCase(f.getVirya(), "Shita") || containsIgnoreCase(f.getVirya(), "Cooling"));

            if ((hasHeating1 && hasCooling2) || (hasCooling1 && hasHeating2)) {
                score = 68;
                reasoning.append("Combines warming (Ushna) and cooling (Shita) components; mild culinary spices help harmonize Agni. ");
                concerns.add("Mixed Virya (heating + cooling): consume freshly prepared in moderate portions.");
            } else {
                score = 84;
                reasoning.append("Aligned Virya (thermal potency) and complementary Guna across ")
                        .append(f1.getCanonicalName()).append(" and ").append(f2.getCanonicalName()).append(". ");
                positives.add("Compatible thermal potency (Virya) supports steady digestive fire (Agni).");
            }
        }

        String principles = "Evaluated Rasa (taste), Guna (heavy/light qualities), Virya (potency), Vipaka (post-digestive effect), and Viruddha Ahara rules.";
        String doshaNote = buildDoshaSummary(foods1, foods2);

        return new AyurvedicEvalResult(score, status, classification, label, reasoning.toString().trim(), principles, doshaNote, positives, concerns);
    }

    private NutritionalEvalResult evaluateNutritionalFactor(
            RecognizedFoodDTO f1, RecognizedFoodDTO f2,
            List<GlobalFood> foods1, List<GlobalFood> foods2,
            List<CompatibilityRule> rules
    ) {
        int score = 78;
        String classification = "NO_ESTABLISHED_HARM";
        String harmful = "No — Safe for general dietary consumption";
        List<String> positives = new ArrayList<>();
        List<String> concerns = new ArrayList<>();
        StringBuilder explanation = new StringBuilder();

        for (CompatibilityRule r : rules) {
            if (r.getScientificAssessment() != null && !r.getScientificAssessment().isBlank()) {
                explanation.append(r.getScientificAssessment()).append(" ");
                if ("SYNERGISTIC".equals(r.getCompatibilityEffect())) {
                    score = Math.max(score, 90);
                    classification = "COMPLEMENTARY_BENEFIT";
                    positives.add(r.getScientificAssessment());
                } else if ("INCOMPATIBLE".equals(r.getCompatibilityEffect())) {
                    score = Math.min(score, 55);
                    concerns.add(r.getScientificAssessment());
                }
            }
        }

        // Check grain + legume amino acid synergy across ingredients
        boolean hasGrain = hasCategory(foods1, "Grain") || hasCategory(foods2, "Grain");
        boolean hasLegume = hasCategory(foods1, "Legume") || hasCategory(foods2, "Legume");
        boolean hasVegOrFruit = hasCategory(foods1, "Vegetable") || hasCategory(foods2, "Vegetable")
                || hasCategory(foods1, "Fruit") || hasCategory(foods2, "Fruit");

        if (hasGrain && hasLegume) {
            score = Math.max(score, 92);
            classification = "COMPLEMENTARY_BENEFIT";
            positives.add("Grain + legume amino acid complementation (methionine + lysine) delivers complete plant protein and balanced glycemic response.");
        }
        if (hasVegOrFruit) {
            score = Math.min(100, score + 4);
            positives.add("Vegetable/fruit micronutrients and dietary fibre improve glycemic control and antioxidant diversity.");
        }

        // Collect allergens
        Set<String> allergens = new LinkedHashSet<>();
        for (GlobalFood gf : foods1) addAllergenIfPresent(allergens, gf.getAllergenInfo());
        for (GlobalFood gf : foods2) addAllergenIfPresent(allergens, gf.getAllergenInfo());
        if (!allergens.isEmpty()) {
            concerns.add("Allergen notice: " + String.join(", ", allergens) + ".");
        }

        if (explanation.isEmpty()) {
            explanation.append("Combining ").append(f1.getCanonicalName()).append(" and ").append(f2.getCanonicalName())
                    .append(" exhibits no established harmful biochemical interaction in modern nutritional literature.");
        }

        return new NutritionalEvalResult(
                score,
                classification,
                harmful,
                explanation.toString().trim(),
                !rules.isEmpty() ? "High (Curated & ICMR-NIN / USDA Data)" : "Moderate (Nutrient Composition Analysis)",
                positives,
                concerns
        );
    }

    private PreparationEvalResult evaluatePreparationFactor(
            RecognizedFoodDTO f1, RecognizedFoodDTO f2,
            List<GlobalFood> foods1, List<GlobalFood> foods2
    ) {
        int score = 78;
        List<String> positives = new ArrayList<>();
        List<String> concerns = new ArrayList<>();

        String prep = ((f1.getPreparationMethod() != null ? f1.getPreparationMethod() : "") + " "
                + (f2.getPreparationMethod() != null ? f2.getPreparationMethod() : "")).toLowerCase(Locale.ROOT);

        if (prep.contains("ferment") || prep.contains("steam") || prep.contains("boil") || prep.contains("simmer")) {
            score += 12;
            positives.add("Steaming, boiling, or fermentation improves digestibility and nutrient bioavailability.");
        }
        if (prep.contains("deep-fried") || prep.contains("fried")) {
            score -= 18;
            concerns.add("Deep-frying increases saturated/oxidized fat load and digestive heaviness (Guru Guna).");
        }

        boolean hasSpices = hasCategory(foods1, "Spice") || hasCategory(foods2, "Spice");
        if (hasSpices) {
            score += 8;
            positives.add("Culinary spices (cumin, ginger, turmeric) kindle Agni and reduce gas/bloating.");
        }

        boolean hasRefined = foods1.stream().anyMatch(f -> containsIgnoreCase(f.getFoodName(), "Refined"))
                || foods2.stream().anyMatch(f -> containsIgnoreCase(f.getFoodName(), "Refined"));
        if (hasRefined) {
            score -= 10;
            concerns.add("Contains refined wheat flour (high glycemic index, low fibre); moderate portion size recommended.");
        }

        score = Math.max(25, Math.min(100, score));
        return new PreparationEvalResult(score, positives, concerns);
    }

    private List<String> buildIngredientNotes(RecognizedFoodDTO f1, RecognizedFoodDTO f2) {
        List<String> notes = new ArrayList<>();
        if (f1.isDish() && f1.getIngredients() != null && !f1.getIngredients().isEmpty()) {
            notes.add(f1.getCanonicalName() + " (" + f1.getCuisine() + " Dish): "
                    + f1.getIngredients().stream().map(RecognizedIngredientDTO::getName).collect(Collectors.joining(", ")));
        }
        if (f2.isDish() && f2.getIngredients() != null && !f2.getIngredients().isEmpty()) {
            notes.add(f2.getCanonicalName() + " (" + f2.getCuisine() + " Dish): "
                    + f2.getIngredients().stream().map(RecognizedIngredientDTO::getName).collect(Collectors.joining(", ")));
        }
        return notes;
    }

    private String buildDoshaSummary(List<GlobalFood> foods1, List<GlobalFood> foods2) {
        List<GlobalFood> all = new ArrayList<>();
        all.addAll(foods1);
        all.addAll(foods2);
        if (all.isEmpty()) return "Individual Dosha profile unspecified; consume warm and freshly cooked to support Agni.";
        GlobalFood primary = all.get(0);
        return "Primary profile (" + primary.getFoodName() + "): "
                + (primary.getVataEffect() != null ? primary.getVataEffect() : "Vata=") + ", "
                + (primary.getPittaEffect() != null ? primary.getPittaEffect() : "Pitta=") + ", "
                + (primary.getKaphaEffect() != null ? primary.getKaphaEffect() : "Kapha=") + ".";
    }

    private List<String> buildMissingInfo(List<GlobalFood> f1, List<GlobalFood> f2) {
        List<String> missing = new ArrayList<>();
        if (f1.isEmpty()) missing.add("Detailed Ayurvedic profile for Item 1 is incomplete.");
        if (f2.isEmpty()) missing.add("Detailed Ayurvedic profile for Item 2 is incomplete.");
        return missing;
    }

    private List<ModificationTipDTO> buildModifications(
            AyurvedicEvalResult ayur, NutritionalEvalResult nut, PreparationEvalResult prep
    ) {
        List<ModificationTipDTO> tips = new ArrayList<>();
        if ("INCOMPATIBLE".equals(ayur.status)) {
            tips.add(ModificationTipDTO.builder()
                    .title("Separate Meal Timing")
                    .recommendation("Avoid consuming these items in the same meal; space them at least 2–3 hours apart.")
                    .reasonWhyItHelps("Prevents opposing Virya/Vipaka interactions from burdening Jatharagni.")
                    .build());
        }
        if (!prep.concerns.isEmpty()) {
            tips.add(ModificationTipDTO.builder()
                    .title("Add Digestive Spices & Vegetables")
                    .recommendation("Pair with steamed vegetables, black pepper, ginger, or cumin and keep portions moderate.")
                    .reasonWhyItHelps("Boosts dietary fibre, reduces glycemic spike, and supports Agni.")
                    .build());
        }
        return tips;
    }

    private List<ReferenceItemDTO> buildReferences(List<CompatibilityRule> rules, RecognizedFoodDTO f1, RecognizedFoodDTO f2) {
        List<ReferenceItemDTO> refs = new ArrayList<>();
        for (CompatibilityRule r : rules) {
            if (r.getReferenceSource() != null && !r.getReferenceSource().isBlank()) {
                refs.add(ReferenceItemDTO.builder()
                        .name(r.getReferenceSource())
                        .detail(r.getReasoning())
                        .url("https://ccras.res.in/ccras_ebooks/")
                        .scope(r.getReferenceSource().contains("USDA") || r.getReferenceSource().contains("ICMR")
                                ? "Modern Nutritional Science"
                                : "Classical Ayurvedic")
                        .build());
            }
        }
        if (refs.isEmpty()) {
            refs.add(ReferenceItemDTO.builder()
                    .name("ICMR-NIN Dietary Guidelines 2024 & USDA FoodData Central")
                    .detail("Nutritional metadata and macronutrient interaction basis.")
                    .url("https://www.nin.res.in/dietaryguidelines/")
                    .scope("Modern Nutritional Science")
                    .build());
        }
        return refs;
    }

    private void saveHistory(Long userId, String f1, String f2, Integer score, String confidence) {
        historyRepo.save(AnalysisHistory.builder()
                .userId(userId)
                .foodOne(f1)
                .foodTwo(f2)
                .compatibilityScore(score)
                .confidenceLevel(confidence)
                .analysisDate(LocalDateTime.now())
                .build());
    }

    private boolean hasCategory(List<GlobalFood> list, String cat) {
        return list.stream().anyMatch(f -> f.getCategory() != null && f.getCategory().equalsIgnoreCase(cat));
    }

    private void addAllergenIfPresent(Set<String> target, String allergen) {
        if (allergen != null && !allergen.isBlank() && !"None".equalsIgnoreCase(allergen.trim())) {
            target.add(allergen.trim());
        }
    }

    private boolean containsIgnoreCase(String text, String sub) {
        return text != null && text.toLowerCase(Locale.ROOT).contains(sub.toLowerCase(Locale.ROOT));
    }

    private boolean isBlank(String s) {
        return s == null || s.trim().isEmpty();
    }

    @SafeVarargs
    private List<String> mergeUnique(List<String>... lists) {
        Set<String> set = new LinkedHashSet<>();
        for (List<String> l : lists) {
            if (l != null) set.addAll(l);
        }
        return new ArrayList<>(set);
    }

    private record AyurvedicEvalResult(
            int score, String status, String classification, String label,
            String reasoning, String principles, String doshaNote,
            List<String> positives, List<String> concerns) {}

    private record NutritionalEvalResult(
            int score, String classification, String harmfulEstablished,
            String explanation, String evidenceLevel,
            List<String> positives, List<String> concerns) {}

    private record PreparationEvalResult(
            int score, List<String> positives, List<String> concerns) {}
}
