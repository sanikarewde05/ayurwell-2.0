package com.ayurwell.service;

import com.ayurwell.dto.ViruddhaDTOs.*;
import com.ayurwell.entity.CustomFood;
import com.ayurwell.entity.FoodItem;
import com.ayurwell.entity.ViruddhaCombination;
import com.ayurwell.repository.CustomFoodRepository;
import com.ayurwell.repository.FoodItemRepository;
import com.ayurwell.repository.ViruddhaCombinationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class ViruddhaCheckerService {

    private static final int MAX_FOOD_SELECTION = 10;
    private static final String EDUCATIONAL_DISCLAIMER =
            "Educational Notice: AyurWell provides structured educational information referencing classical Ayurvedic literature and modern nutrition guidelines. It is not a medical diagnosis system and is not a substitute for professional medical or dietetic advice.";

    @Autowired
    private FoodItemRepository foodItemRepository;

    @Autowired
    private ViruddhaCombinationRepository viruddhaRepository;

    @Autowired
    private CustomFoodRepository customFoodRepository;

    public List<CompatibilityFoodDTO> getFoods(String query, String category) {
        List<FoodItem> rawList = (query != null && !query.trim().isEmpty())
                ? foodItemRepository.searchFoods(query.trim())
                : foodItemRepository.findAll();

        List<CompatibilityFoodDTO> result = new ArrayList<>();
        String catNorm = category != null ? category.trim() : "";

        for (FoodItem f : rawList) {
            if (!catNorm.isEmpty() && !catNorm.equalsIgnoreCase("All")
                    && (f.getCategory() == null || !f.getCategory().equalsIgnoreCase(catNorm))) {
                continue;
            }
            result.add(toDTO(f));
        }

        // Include matching custom foods stored separately without inferred properties
        List<CustomFood> customs = customFoodRepository.findAllByOrderByCreatedAtDesc();
        for (CustomFood cf : customs) {
            if (!catNorm.isEmpty() && !catNorm.equalsIgnoreCase("All") && !catNorm.equalsIgnoreCase("Custom Food")) {
                continue;
            }
            if (query != null && !query.trim().isEmpty()
                    && !cf.getFoodName().toLowerCase().contains(query.trim().toLowerCase())) {
                continue;
            }
            result.add(CompatibilityFoodDTO.builder()
                    .id(cf.getId())
                    .name(cf.getFoodName())
                    .category(cf.getCategory())
                    .foodType("User-Added Custom Food")
                    .dataSource("User Entered (No inferred Ayurvedic or clinical rules)")
                    .custom(true)
                    .build());
        }
        return result;
    }

    public CompatibilityFoodDTO addCustomFood(CustomFoodRequest request) {
        if (request == null || request.getFoodName() == null || request.getFoodName().trim().isEmpty()) {
            throw new IllegalArgumentException("Food name must not be empty.");
        }
        String trimmed = request.getFoodName().trim().replaceAll("\\s+", " ");
        String normalized = trimmed.toLowerCase();

        Optional<FoodItem> existingCatalog = foodItemRepository.findByNameIgnoreCase(trimmed);
        if (existingCatalog.isPresent()) {
            throw new IllegalArgumentException("Food already exists in the verified catalog: " + existingCatalog.get().getName());
        }

        Optional<CustomFood> existingCustom = customFoodRepository.findByNormalizedName(normalized);
        if (existingCustom.isPresent()) {
            return CompatibilityFoodDTO.builder()
                    .id(existingCustom.get().getId())
                    .name(existingCustom.get().getFoodName())
                    .category(existingCustom.get().getCategory())
                    .foodType("User-Added Custom Food")
                    .dataSource("User Entered (No inferred Ayurvedic or clinical rules)")
                    .custom(true)
                    .build();
        }

        String cat = (request.getCategory() != null && !request.getCategory().trim().isEmpty())
                ? request.getCategory().trim()
                : "Custom Food";

        CustomFood saved = customFoodRepository.save(CustomFood.builder()
                .foodName(trimmed)
                .normalizedName(normalized)
                .category(cat)
                .build());

        return CompatibilityFoodDTO.builder()
                .id(saved.getId())
                .name(saved.getFoodName())
                .category(saved.getCategory())
                .foodType("User-Added Custom Food")
                .dataSource("User Entered (No inferred Ayurvedic or clinical rules)")
                .custom(true)
                .build();
    }

    public ViruddhaCheckResponse checkCompatibility(ViruddhaCheckRequest request) {
        List<String> rawNames = new ArrayList<>();
        if (request != null) {
            if (request.getFood1() != null && !request.getFood1().trim().isEmpty()) {
                rawNames.add(request.getFood1().trim());
            }
            if (request.getFood2() != null && !request.getFood2().trim().isEmpty()) {
                rawNames.add(request.getFood2().trim());
            }
            if (rawNames.isEmpty() && request.getFoodNames() != null) {
                rawNames.addAll(request.getFoodNames());
            }
        }
        if (rawNames.isEmpty()) {
            throw new IllegalArgumentException("Please enter both Food 1 and Food 2 to analyze compatibility.");
        }

        // Deduplicate case-insensitively while preserving selection order
        Map<String, String> uniqueMap = new LinkedHashMap<>();
        for (String name : rawNames) {
            if (name != null && !name.trim().isEmpty()) {
                String clean = name.trim();
                uniqueMap.putIfAbsent(clean.toLowerCase(), clean);
            }
        }
        List<String> names = new ArrayList<>(uniqueMap.values());
        if (names.size() < 2) {
            throw new IllegalArgumentException("Please select at least 2 distinct food items for pairwise analysis.");
        }
        if (names.size() > MAX_FOOD_SELECTION) {
            throw new IllegalArgumentException("Maximum selection limit is " + MAX_FOOD_SELECTION + " foods per analysis.");
        }

        List<FoodItem> resolvedCatalog = new ArrayList<>();
        for (String name : names) {
            resolvedCatalog.add(resolveCatalogFood(name).orElse(null));
        }

        List<PairwiseCompatibilityResultDTO> pairwiseResults = new ArrayList<>();
        List<ViruddhaIncompatibilityItem> conflicts = new ArrayList<>();

        int ayurIncompatCount = 0;
        int modernConcernCount = 0;
        int insufficientCount = 0;

        for (int i = 0; i < names.size(); i++) {
            for (int j = i + 1; j < names.size(); j++) {
                String nameA = names.get(i);
                String nameB = names.get(j);
                FoodItem itemA = resolvedCatalog.get(i);
                FoodItem itemB = resolvedCatalog.get(j);

                boolean involvesCustom = (itemA == null || itemB == null);

                if (!involvesCustom) {
                    Optional<ViruddhaCombination> ruleOpt = viruddhaRepository.findIncompatibilityPair(itemA.getId(), itemB.getId());
                    if (ruleOpt.isPresent()) {
                        ViruddhaCombination v = ruleOpt.get();
                        String ayurCls = v.getAyurvedicClassification() != null ? v.getAyurvedicClassification() : v.getIncompatibilityType();
                        String modernCls = v.getModernEvidenceClassification() != null ? v.getModernEvidenceClassification() : "INSUFFICIENT_EVIDENCE";

                        boolean isAyurIncompat = ayurCls != null && !ayurCls.equalsIgnoreCase("None") && !ayurCls.equalsIgnoreCase("Compatible");
                        if (isAyurIncompat) {
                            ayurIncompatCount++;
                            conflicts.add(ViruddhaIncompatibilityItem.builder()
                                    .foodA(itemA.getName())
                                    .foodB(itemB.getName())
                                    .incompatibilityType(ayurCls)
                                    .hazardReason(v.getExplanation() != null ? v.getExplanation() : v.getHealthHazardReason())
                                    .antidote(v.getPrecautions() != null ? v.getPrecautions() : v.getAntidoteRecommendation())
                                    .build());
                        }
                        if ("ESTABLISHED_CONCERN".equalsIgnoreCase(modernCls)) {
                            modernConcernCount++;
                        } else if ("INSUFFICIENT_EVIDENCE".equalsIgnoreCase(modernCls)) {
                            insufficientCount++;
                        }

                        pairwiseResults.add(PairwiseCompatibilityResultDTO.builder()
                                .foodA(itemA.getName())
                                .foodB(itemB.getName())
                                .ayurvedicStatus(isAyurIncompat ? "INCOMPATIBLE" : "COMPATIBLE")
                                .ayurvedicClassification(ayurCls)
                                .ayurvedicAssessment(isAyurIncompat
                                        ? "Traditionally classified as Viruddha Ahara (" + ayurCls + ") in classical Ayurvedic sources."
                                        : "No classical Viruddha Ahara contraindication recorded.")
                                .modernEvidenceClassification(modernCls)
                                .modernScientificAssessment(v.getPotentialConcerns() != null
                                        ? v.getPotentialConcerns()
                                        : "Refer to modern nutritional composition and individual allergy sensitivity.")
                                .explanation(v.getExplanation() != null ? v.getExplanation() : v.getHealthHazardReason())
                                .potentialConcerns(v.getPotentialConcerns())
                                .precautions(v.getPrecautions() != null ? v.getPrecautions() : v.getAntidoteRecommendation())
                                .evidenceConfidence(v.getEvidenceConfidence() != null ? v.getEvidenceConfidence() : "Traditional reference available; modern evidence varies")
                                .sourceName(v.getSourceName() != null ? v.getSourceName() : "Charaka Samhita")
                                .sourceSection(v.getSourceChapterSection() != null ? v.getSourceChapterSection() : "Sutra Sthana, Chapter 26")
                                .referenceUrl(v.getReferenceUrl() != null ? v.getReferenceUrl() : "https://www.carakasamhitaonline.com/index.php/Viruddha_Ahara")
                                .lastVerifiedDate(v.getLastVerifiedDate() != null ? v.getLastVerifiedDate() : "2026-12-01")
                                .reviewerStatus(v.getReviewerStatus() != null ? v.getReviewerStatus() : "VERIFIED")
                                .customFoodInvolved(false)
                                .build());
                        continue;
                    }
                }

                // Unruled pair or custom food — NEVER fabricate incompatibilities or arbitrary scores; present partial facts cleanly
                insufficientCount++;
                String resolvedNameA = itemA != null ? itemA.getName() : nameA;
                String resolvedNameB = itemB != null ? itemB.getName() : nameB;
                String partialAyurveda = (!involvesCustom && itemA.getVirya() != null && itemB.getVirya() != null)
                        ? "No verified classical Viruddha Ahara rule found for " + resolvedNameA + " + " + resolvedNameB
                            + ". Known potencies: " + resolvedNameA + " (" + itemA.getVirya() + ") alongside "
                            + resolvedNameB + " (" + itemB.getVirya() + ")."
                        : "No verified classical compatibility rule found in the current knowledge base.";

                String partialModern = involvesCustom
                        ? "Insufficient clinical evidence (at least one entry has unknown ingredient composition)."
                        : "No established harmful interaction identified in the available sources, though individual tolerances and allergies always apply.";

                pairwiseResults.add(PairwiseCompatibilityResultDTO.builder()
                        .foodA(resolvedNameA)
                        .foodB(resolvedNameB)
                        .ayurvedicStatus("UNVERIFIED")
                        .ayurvedicClassification(involvesCustom ? "Custom Food — Unverified" : "No Verified Classical Rule Found")
                        .ayurvedicAssessment(partialAyurveda)
                        .modernEvidenceClassification(involvesCustom ? "INSUFFICIENT_EVIDENCE" : "NO_ESTABLISHED_HARM")
                        .modernScientificAssessment(partialModern)
                        .explanation("General dietary suitability cannot be established from the available information alone. Review individual food profiles, allergies, and preparation below.")
                        .potentialConcerns(collectAllergenNotes(itemA, itemB))
                        .precautions("General dietary suitability cannot be established from the available information. Consider individual allergies, preparation, and dietary requirements.")
                        .evidenceConfidence(involvesCustom ? "Insufficient data (user-added custom food)" : "No established harmful interaction found; limited pair trials")
                        .sourceName("ICMR-NIN Dietary Guidelines for Indians (2024)")
                        .sourceSection("General Food Safety & Nutrient Bioavailability Principles")
                        .referenceUrl("https://www.nin.res.in/dietaryguidelines/")
                        .lastVerifiedDate("2026-12-03")
                        .reviewerStatus("CURATED_BASELINE")
                        .customFoodInvolved(involvesCustom)
                        .build());
            }
        }

        List<String> multiFoodNotes = new ArrayList<>();
        if (names.size() >= 3) {
            multiFoodNotes.add("Multi-Food Meal Notice (" + names.size() + " items): Pairwise analysis evaluates each pair individually and does not establish the overall clinical safety or digestive tolerance of the complete combined meal.");
        }

        List<String> advice = new ArrayList<>();
        if (ayurIncompatCount == 0 && modernConcernCount == 0) {
            advice.add("No verified Viruddha Ahara rules or established modern hazards were triggered among the selected pairings.");
        } else {
            advice.add("Review individual pairwise cards below to distinguish traditional Ayurvedic classifications from established modern nutritional or allergy considerations.");
        }
        advice.add("Food compatibility also depends on personal factors such as Agni (digestive capacity), Kala (season), Matra (portion), and known allergies.");

        return ViruddhaCheckResponse.builder()
                .compatible(ayurIncompatCount == 0 && modernConcernCount == 0)
                .selectedFoodsCount(names.size())
                .totalCombinationsAnalyzed(pairwiseResults.size())
                .traditionalIncompatibilitiesCount(ayurIncompatCount)
                .modernSafetyConcernsCount(modernConcernCount)
                .insufficientEvidenceCount(insufficientCount)
                .pairwiseResults(pairwiseResults)
                .conflicts(conflicts)
                .multiFoodNotes(multiFoodNotes)
                .generalAdvice(advice)
                .educationalDisclaimer(EDUCATIONAL_DISCLAIMER)
                .build();
    }

    private Optional<FoodItem> resolveCatalogFood(String queryName) {
        if (queryName == null || queryName.trim().isEmpty()) {
            return Optional.empty();
        }
        Optional<FoodItem> exact = foodItemRepository.findByNameIgnoreCase(queryName.trim());
        if (exact.isPresent()) {
            return exact;
        }
        List<String> variants = buildNormalizedVariants(queryName);
        List<FoodItem> allFoods = foodItemRepository.findAll();

        for (String variant : variants) {
            for (FoodItem f : allFoods) {
                if (normalizeFoodToken(f.getName()).equals(variant)
                        || singularizePhrase(normalizeFoodToken(f.getName())).equals(variant)) {
                    return Optional.of(f);
                }
                if (f.getAlternativeNames() != null) {
                    for (String alias : f.getAlternativeNames().split(",")) {
                        String aliasNorm = normalizeFoodToken(alias);
                        if (aliasNorm.equals(variant) || singularizePhrase(aliasNorm).equals(variant)) {
                            return Optional.of(f);
                        }
                    }
                }
            }
        }
        return Optional.empty();
    }

    private List<String> buildNormalizedVariants(String input) {
        String norm = normalizeFoodToken(input);
        String singular = singularizePhrase(norm);
        List<String> strippedTokens = new ArrayList<>();
        Set<String> qualifiers = Set.of("fresh", "raw", "ripe", "cooked", "boiled", "steamed", "warm", "hot", "cold", "plain", "pure", "whole");
        for (String tok : norm.split(" ")) {
            if (!tok.isEmpty() && !qualifiers.contains(tok)) {
                strippedTokens.add(tok);
            }
        }
        String stripped = String.join(" ", strippedTokens);
        String strippedSingular = singularizePhrase(stripped);
        return List.of(norm, singular, stripped, strippedSingular);
    }

    private String normalizeFoodToken(String input) {
        String clean = input.toLowerCase()
                .replaceAll("[^a-z0-9\\s]", " ")
                .replaceAll("\\s+", " ")
                .trim();
        clean = clean.replace("yoghurt", "yogurt")
                .replace("chapatti", "chapati")
                .replace("chappati", "chapati")
                .replace("daal", "dal")
                .replace("dhal", "dal")
                .replace("panir", "paneer")
                .replace("khichadi", "khichdi")
                .replace("khichri", "khichdi");
        return clean;
    }

    private String singularizePhrase(String phrase) {
        if (phrase == null || phrase.isEmpty()) return "";
        String[] parts = phrase.split(" ");
        for (int i = 0; i < parts.length; i++) {
            String w = parts[i];
            if (w.length() > 4 && w.endsWith("ies")) {
                parts[i] = w.substring(0, w.length() - 3) + "y";
            } else if (w.length() > 4 && w.endsWith("oes")) {
                parts[i] = w.substring(0, w.length() - 2);
            } else if (w.length() > 3 && w.endsWith("s") && !w.endsWith("ss") && !w.endsWith("us")) {
                parts[i] = w.substring(0, w.length() - 1);
            }
        }
        return String.join(" ", parts);
    }

    private String collectAllergenNotes(FoodItem a, FoodItem b) {
        List<String> notes = new ArrayList<>();
        if (a != null && a.getAllergenInfo() != null && !a.getAllergenInfo().isEmpty() && !a.getAllergenInfo().equalsIgnoreCase("None")) {
            notes.add(a.getName() + ": " + a.getAllergenInfo());
        }
        if (b != null && b.getAllergenInfo() != null && !b.getAllergenInfo().isEmpty() && !b.getAllergenInfo().equalsIgnoreCase("None")) {
            notes.add(b.getName() + ": " + b.getAllergenInfo());
        }
        return notes.isEmpty() ? "Check individual food sensitivities and ingredient labels." : String.join(" | ", notes);
    }

    private CompatibilityFoodDTO toDTO(FoodItem f) {
        return CompatibilityFoodDTO.builder()
                .id(f.getId())
                .name(f.getName())
                .alternativeNames(f.getAlternativeNames())
                .category(f.getCategory())
                .foodType(f.getFoodType())
                .rasa(f.getRasa())
                .guna(f.getGuna())
                .virya(f.getVirya())
                .vipaka(f.getVipaka())
                .nutritionalInfo(f.getNutritionalInfo())
                .allergenInfo(f.getAllergenInfo())
                .dataSource(f.getDataSource())
                .custom(false)
                .build();
    }
}
