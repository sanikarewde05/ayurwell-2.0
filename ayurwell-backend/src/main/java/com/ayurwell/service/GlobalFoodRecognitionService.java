package com.ayurwell.service;

import com.ayurwell.dto.GlobalCompatibilityDTOs.*;
import com.ayurwell.entity.*;
import com.ayurwell.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

/**
 * Intelligent Global Food & Dish Recognition Service:
 * - Resolves individual ingredients, prepared dishes, regional aliases, spelling variations,
 *   packaged products (Open Food Facts), nutritional records (USDA FDC), and unfamiliar dishes (LLM).
 * - Preserves clear separation between VERIFIED_CURATED records and AI_IDENTIFIED suggestions.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class GlobalFoodRecognitionService {

    private final GlobalFoodRepository foodRepo;
    private final DishRepository dishRepo;
    private final DishIngredientRepository dishIngredientRepo;
    private final FoodAliasRepository aliasRepo;
    private final ExternalNutritionClientService externalNutrition;
    private final LlmCompatibilityRagService llmRagService;

    public List<AutocompleteSuggestionDTO> autocomplete(String query, int limit) {
        String q = query == null ? "" : query.trim().toLowerCase(Locale.ROOT);
        Map<String, AutocompleteSuggestionDTO> dedup = new LinkedHashMap<>();

        List<Dish> dishes = q.isEmpty() ? dishRepo.findAll() : dishRepo.searchDishes(q);
        for (Dish d : dishes) {
            dedup.putIfAbsent(d.getDishName().toLowerCase(Locale.ROOT), AutocompleteSuggestionDTO.builder()
                    .name(d.getDishName())
                    .alternativeNames(d.getAlternativeNames())
                    .category("Prepared Dish")
                    .cuisine(d.getCuisine())
                    .entityType("DISH")
                    .verificationStatus(d.getVerificationStatus())
                    .build());
        }

        List<GlobalFood> foods = q.isEmpty() ? foodRepo.findAll() : foodRepo.searchFoods(q);
        for (GlobalFood f : foods) {
            dedup.putIfAbsent(f.getFoodName().toLowerCase(Locale.ROOT), AutocompleteSuggestionDTO.builder()
                    .name(f.getFoodName())
                    .alternativeNames(f.getAlternativeNames())
                    .category(f.getCategory())
                    .cuisine(f.getCuisine())
                    .entityType("FOOD")
                    .verificationStatus(f.getVerificationStatus())
                    .build());
        }

        if (!q.isEmpty()) {
            for (FoodAlias alias : aliasRepo.searchAliases(q)) {
                GlobalFood canon = alias.getCanonicalFood();
                dedup.putIfAbsent(canon.getFoodName().toLowerCase(Locale.ROOT), AutocompleteSuggestionDTO.builder()
                        .name(canon.getFoodName())
                        .alternativeNames(alias.getAlternativeName() + " (" + alias.getRegion() + ")")
                        .category(canon.getCategory())
                        .cuisine(canon.getCuisine())
                        .entityType("FOOD")
                        .verificationStatus(canon.getVerificationStatus())
                        .build());
            }
        }

        // If few or no matches in curated catalog, query Gemini / AI Dish Recognition so any searched dish is visible
        if (dedup.size() < 3 && q.length() >= 3) {
            LlmCompatibilityRagService.AiDishInference aiDish = llmRagService.identifyUnfamiliarDish(query.trim());
            if (aiDish.isRecognized()) {
                String canon = (aiDish.getCanonicalName() == null || aiDish.getCanonicalName().isBlank())
                        ? query.trim()
                        : aiDish.getCanonicalName();
                dedup.putIfAbsent(canon.toLowerCase(Locale.ROOT), AutocompleteSuggestionDTO.builder()
                        .name(canon)
                        .alternativeNames(String.join(", ", aiDish.getLikelyIngredients()))
                        .category("Prepared Dish")
                        .cuisine(aiDish.getCuisine() != null ? aiDish.getCuisine() : "Global / AI Discovered")
                        .entityType("DISH")
                        .verificationStatus(aiDish.getSourceTag() != null ? aiDish.getSourceTag() : "AI_IDENTIFIED_LLM")
                        .build());
            }
        }

        List<AutocompleteSuggestionDTO> list = new ArrayList<>(dedup.values());
        return list.size() > limit ? list.subList(0, limit) : list;
    }

    @Transactional
    public RecognizedFoodDTO recognize(String rawInput, List<String> confirmedIngredients) {
        String clean = rawInput == null ? "" : rawInput.trim().replaceAll("\\s+", " ");
        if (clean.isEmpty()) {
            return RecognizedFoodDTO.builder()
                    .inputName(rawInput)
                    .canonicalName("")
                    .entityType("UNKNOWN")
                    .verificationStatus("INSUFFICIENT_EVIDENCE")
                    .ingredients(List.of())
                    .build();
        }

        // If user explicitly confirmed ingredients for this dish, persist/update as USER_CONFIRMED
        if (confirmedIngredients != null && !confirmedIngredients.isEmpty()) {
            Dish saved = confirmAndSaveDish(clean, "Global / User-Specified", "Prepared Dish", confirmedIngredients);
            return mapDishToDto(clean, saved, false);
        }

        // 1. Exact or alias match in curated DISHES
        Optional<Dish> dishOpt = findDishByNameOrAlias(clean);
        if (dishOpt.isPresent()) {
            return mapDishToDto(clean, dishOpt.get(), false);
        }

        // 2. Exact or alias match in curated FOODS (individual ingredients)
        Optional<GlobalFood> foodOpt = findFoodByNameOrAlias(clean);
        if (foodOpt.isPresent()) {
            return mapFoodToDto(clean, foodOpt.get());
        }

        // 3. Try LLM + Culinary Pattern Recognition for unfamiliar dishes
        LlmCompatibilityRagService.AiDishInference aiDish = llmRagService.identifyUnfamiliarDish(clean);
        if (aiDish.isRecognized() && !aiDish.getLikelyIngredients().isEmpty()) {
            List<RecognizedIngredientDTO> ingDtos = new ArrayList<>();
            for (String ingName : aiDish.getLikelyIngredients()) {
                Optional<GlobalFood> matched = findFoodByNameOrAlias(ingName);
                ingDtos.add(RecognizedIngredientDTO.builder()
                        .name(matched.map(GlobalFood::getFoodName).orElse(ingName))
                        .category(matched.map(GlobalFood::getCategory).orElse("Ingredient"))
                        .optionalIngredient(false)
                        .verificationStatus(matched.isPresent() ? "VERIFIED_CURATED" : aiDish.getSourceTag())
                        .build());
            }
            return RecognizedFoodDTO.builder()
                    .inputName(clean)
                    .canonicalName(aiDish.getCanonicalName().isBlank() ? clean : aiDish.getCanonicalName())
                    .entityType("DISH")
                    .category("Prepared Dish")
                    .cuisine(aiDish.getCuisine())
                    .preparationMethod(aiDish.getPreparationMethod())
                    .evidenceSource("AI Ingredient Extraction (" + aiDish.getSourceTag() + ") — Pending User Confirmation")
                    .verificationStatus(aiDish.getSourceTag())
                    .dish(true)
                    .ambiguousRecipe(aiDish.isAmbiguousRecipe())
                    .ingredients(ingDtos)
                    .build();
        }

        // 4. Try USDA FoodData Central for raw/international ingredients
        Optional<ExternalNutritionClientService.ExternalFoodNutrition> usdaOpt = externalNutrition.lookupUsdaFood(clean);
        if (usdaOpt.isPresent()) {
            ExternalNutritionClientService.ExternalFoodNutrition ext = usdaOpt.get();
            GlobalFood savedExternal = saveExternalFoodIfMissing(clean, ext, "Ingredient");
            return mapFoodToDto(clean, savedExternal);
        }

        // 5. Try Open Food Facts for packaged products
        Optional<ExternalNutritionClientService.ExternalFoodNutrition> offOpt = externalNutrition.lookupOpenFoodFacts(clean);
        if (offOpt.isPresent()) {
            ExternalNutritionClientService.ExternalFoodNutrition ext = offOpt.get();
            List<RecognizedIngredientDTO> extIngs = new ArrayList<>();
            for (String token : ext.getExtractedIngredients()) {
                Optional<GlobalFood> matched = findFoodByNameOrAlias(token);
                extIngs.add(RecognizedIngredientDTO.builder()
                        .name(matched.map(GlobalFood::getFoodName).orElse(token))
                        .category(matched.map(GlobalFood::getCategory).orElse("Packaged Ingredient"))
                        .optionalIngredient(false)
                        .verificationStatus(matched.isPresent() ? "VERIFIED_CURATED" : "VERIFIED_EXTERNAL")
                        .build());
            }
            return RecognizedFoodDTO.builder()
                    .inputName(clean)
                    .canonicalName(ext.getMatchedName())
                    .entityType("PACKAGED_PRODUCT")
                    .category("Packaged Food")
                    .cuisine("Global")
                    .nutritionalInformation(ext.getNutritionSummary())
                    .allergenInfo(ext.getAllergenInfo())
                    .evidenceSource("Open Food Facts (Nutritional & Label Metadata Only)")
                    .verificationStatus("VERIFIED_EXTERNAL")
                    .dish(!extIngs.isEmpty())
                    .ambiguousRecipe(false)
                    .ingredients(extIngs)
                    .build();
        }

        // 6. Token/Composite food decomposition (e.g. "Garlic Bread", "Mango Smoothie", "Chicken Soup")
        List<RecognizedIngredientDTO> compositeTokens = resolveCompositeTokens(clean);
        if (!compositeTokens.isEmpty()) {
            return RecognizedFoodDTO.builder()
                    .inputName(clean)
                    .canonicalName(clean)
                    .entityType("DISH")
                    .category("Composite / Prepared Food")
                    .cuisine("Global")
                    .preparationMethod("Prepared Dish")
                    .evidenceSource("Matched Constituent Ingredients in AyurWell Catalog")
                    .verificationStatus("COMPOSITE_MATCHED")
                    .dish(true)
                    .ambiguousRecipe(false)
                    .ingredients(compositeTokens)
                    .build();
        }

        // 7. General culinary food-group synthesis for any valid food name entered by the user
        if (clean.matches(".*[a-zA-Z]{2,}.*")) {
            String inferredCat = inferCategoryFromName(clean);
            return RecognizedFoodDTO.builder()
                    .inputName(clean)
                    .canonicalName(clean)
                    .entityType("INGREDIENT")
                    .category(inferredCat)
                    .cuisine("Global")
                    .nutritionalInformation("General " + inferredCat + " nutritional profile")
                    .allergenInfo("Verify ingredients/allergens if sensitive")
                    .evidenceSource("General Culinary Food-Group Synthesis")
                    .verificationStatus("GENERAL_SYNTHESIS")
                    .dish(false)
                    .ambiguousRecipe(false)
                    .ingredients(List.of(RecognizedIngredientDTO.builder()
                            .name(clean)
                            .category(inferredCat)
                            .optionalIngredient(false)
                            .verificationStatus("GENERAL_SYNTHESIS")
                            .build()))
                    .build();
        }

        // 8. Blank/non-food gibberish -> insufficient evidence
        return RecognizedFoodDTO.builder()
                .inputName(clean)
                .canonicalName(clean)
                .entityType("UNKNOWN")
                .category("Unrecognized Food")
                .cuisine("Unknown")
                .evidenceSource("No verified database, USDA, Open Food Facts, or recipe record found")
                .verificationStatus("INSUFFICIENT_EVIDENCE")
                .dish(false)
                .ambiguousRecipe(false)
                .ingredients(List.of())
                .build();
    }

    @Transactional
    public Dish confirmAndSaveDish(String dishName, String cuisine, String prepMethod, List<String> ingredientNames) {
        String cleanName = dishName.trim().replaceAll("\\s+", " ");
        Optional<Dish> existing = dishRepo.findByDishNameIgnoreCase(cleanName);
        if (existing.isPresent()) {
            return existing.get();
        }

        Dish dish = Dish.builder()
                .dishName(cleanName)
                .cuisine(cuisine != null && !cuisine.isBlank() ? cuisine : "Global")
                .country("Global")
                .description("User-verified dish composition")
                .preparationMethod(prepMethod != null && !prepMethod.isBlank() ? prepMethod : "Prepared Dish")
                .sourceInfo("User Confirmed")
                .verificationStatus("USER_CONFIRMED")
                .build();
        Dish savedDish = dishRepo.save(dish);

        for (String ingName : ingredientNames) {
            if (ingName == null || ingName.trim().isEmpty()) continue;
            String cleanIng = ingName.trim();
            GlobalFood food = findFoodByNameOrAlias(cleanIng).orElseGet(() ->
                    foodRepo.save(GlobalFood.builder()
                            .foodName(cleanIng)
                            .category("Ingredient")
                            .cuisine("Global")
                            .evidenceSource("User Confirmed Ingredient")
                            .verificationStatus("USER_CONFIRMED")
                            .build()));
            dishIngredientRepo.save(DishIngredient.builder()
                    .dish(savedDish)
                    .food(food)
                    .optionalIngredient(false)
                    .build());
        }
        return dishRepo.findById(savedDish.getId()).orElse(savedDish);
    }

    public Optional<GlobalFood> findFoodByNameOrAlias(String input) {
        if (input == null || input.trim().isEmpty()) return Optional.empty();
        String q = input.trim();

        Optional<GlobalFood> exact = foodRepo.findByFoodNameIgnoreCase(q);
        if (exact.isPresent()) return exact;

        Optional<FoodAlias> alias = aliasRepo.findFirstByAlternativeNameIgnoreCase(q);
        if (alias.isPresent()) return Optional.of(alias.get().getCanonicalFood());

        String lower = q.toLowerCase(Locale.ROOT);
        for (GlobalFood f : foodRepo.findAll()) {
            if (f.getAlternativeNames() != null) {
                for (String token : f.getAlternativeNames().split(",")) {
                    if (token.trim().equalsIgnoreCase(lower)) {
                        return Optional.of(f);
                    }
                }
            }
        }
        return Optional.empty();
    }

    public Optional<Dish> findDishByNameOrAlias(String input) {
        if (input == null || input.trim().isEmpty()) return Optional.empty();
        String q = input.trim();

        Optional<Dish> exact = dishRepo.findByDishNameIgnoreCase(q);
        if (exact.isPresent()) return exact;

        String lower = q.toLowerCase(Locale.ROOT);
        for (Dish d : dishRepo.findAll()) {
            if (d.getAlternativeNames() != null) {
                for (String token : d.getAlternativeNames().split(",")) {
                    if (token.trim().equalsIgnoreCase(lower)) {
                        return Optional.of(d);
                    }
                }
            }
        }
        return Optional.empty();
    }

    private GlobalFood saveExternalFoodIfMissing(
            String query,
            ExternalNutritionClientService.ExternalFoodNutrition ext,
            String category
    ) {
        String name = ext.getMatchedName() != null && !ext.getMatchedName().isBlank()
                ? ext.getMatchedName()
                : query;
        if (name.length() > 175) name = name.substring(0, 175);
        String finalName = name;
        return foodRepo.findByFoodNameIgnoreCase(finalName).orElseGet(() ->
                foodRepo.save(GlobalFood.builder()
                        .foodName(finalName)
                        .category(category)
                        .alternativeNames(query)
                        .cuisine("Global")
                        .nutritionalInformation(ext.getNutritionSummary())
                        .allergenInfo(ext.getAllergenInfo())
                        .evidenceSource(ext.getSourceName() + " (Nutritional Metadata Only)")
                        .verificationStatus("VERIFIED_EXTERNAL")
                        .build()));
    }

    private RecognizedFoodDTO mapFoodToDto(String inputName, GlobalFood f) {
        return RecognizedFoodDTO.builder()
                .inputName(inputName)
                .canonicalName(f.getFoodName())
                .entityType("INGREDIENT")
                .category(f.getCategory())
                .cuisine(f.getCuisine())
                .alternativeNames(f.getAlternativeNames())
                .rasa(f.getRasa())
                .guna(f.getGuna())
                .virya(f.getVirya())
                .vipaka(f.getVipaka())
                .doshaEffect(String.join(" | ",
                        f.getVataEffect() != null ? f.getVataEffect() : "Vata: Unspecified",
                        f.getPittaEffect() != null ? f.getPittaEffect() : "Pitta: Unspecified",
                        f.getKaphaEffect() != null ? f.getKaphaEffect() : "Kapha: Unspecified"))
                .nutritionalInformation(f.getNutritionalInformation())
                .allergenInfo(f.getAllergenInfo())
                .evidenceSource(f.getEvidenceSource())
                .verificationStatus(f.getVerificationStatus())
                .dish(false)
                .ambiguousRecipe(false)
                .ingredients(List.of(RecognizedIngredientDTO.builder()
                        .name(f.getFoodName())
                        .category(f.getCategory())
                        .optionalIngredient(false)
                        .verificationStatus(f.getVerificationStatus())
                        .build()))
                .build();
    }

    private RecognizedFoodDTO mapDishToDto(String inputName, Dish d, boolean ambiguous) {
        List<RecognizedIngredientDTO> ings = new ArrayList<>();
        Set<String> allergens = new LinkedHashSet<>();
        for (DishIngredient di : d.getIngredients()) {
            GlobalFood gf = di.getFood();
            ings.add(RecognizedIngredientDTO.builder()
                    .name(gf.getFoodName())
                    .category(gf.getCategory())
                    .quantity(di.getQuantity())
                    .unit(di.getUnit())
                    .optionalIngredient(di.isOptionalIngredient())
                    .verificationStatus(gf.getVerificationStatus())
                    .build());
            if (gf.getAllergenInfo() != null && !gf.getAllergenInfo().isBlank() && !"None".equalsIgnoreCase(gf.getAllergenInfo())) {
                allergens.add(gf.getAllergenInfo());
            }
        }
        return RecognizedFoodDTO.builder()
                .inputName(inputName)
                .canonicalName(d.getDishName())
                .entityType("DISH")
                .category("Prepared Dish (" + d.getCuisine() + ")")
                .cuisine(d.getCuisine())
                .alternativeNames(d.getAlternativeNames())
                .preparationMethod(d.getPreparationMethod())
                .allergenInfo(allergens.isEmpty() ? "No major allergens flagged" : String.join("; ", allergens))
                .evidenceSource(d.getSourceInfo())
                .verificationStatus(d.getVerificationStatus())
                .dish(true)
                .ambiguousRecipe(ambiguous)
                .ingredients(ings)
                .build();
    }

    private List<RecognizedIngredientDTO> resolveCompositeTokens(String input) {
        String lower = input.toLowerCase(Locale.ROOT);
        Map<String, GlobalFood> matched = new LinkedHashMap<>();
        for (GlobalFood f : foodRepo.findAll()) {
            String fname = f.getFoodName().toLowerCase(Locale.ROOT);
            if (fname.length() >= 3 && lower.contains(fname)) {
                matched.putIfAbsent(f.getFoodName(), f);
            }
        }
        for (FoodAlias a : aliasRepo.findAll()) {
            String alt = a.getAlternativeName().toLowerCase(Locale.ROOT);
            if (alt.length() >= 3 && lower.contains(alt)) {
                GlobalFood canon = a.getCanonicalFood();
                matched.putIfAbsent(canon.getFoodName(), canon);
            }
        }
        return matched.values().stream()
                .map(gf -> RecognizedIngredientDTO.builder()
                        .name(gf.getFoodName())
                        .category(gf.getCategory())
                        .optionalIngredient(false)
                        .verificationStatus(gf.getVerificationStatus())
                        .build())
                .toList();
    }

    private String inferCategoryFromName(String input) {
        String l = input.toLowerCase(Locale.ROOT);
        if (l.matches(".*(milk|tea|coffee|juice|smoothie|shake|latte|lassi|water|drink).*")) return "Beverage";
        if (l.matches(".*(bread|rice|roti|oat|wheat|pasta|noodle|millet|quinoa|poha|upma).*")) return "Grain";
        if (l.matches(".*(dal|lentil|bean|chickpea|chana|rajma|tofu|soy|pea).*")) return "Legume";
        if (l.matches(".*(apple|banana|mango|orange|berry|grape|melon|fruit|lemon|papaya).*")) return "Fruit";
        if (l.matches(".*(spinach|potato|tomato|onion|carrot|salad|soup|broccoli|veg|sabzi).*")) return "Vegetable";
        if (l.matches(".*(cheese|curd|yogurt|paneer|butter|ghee|cream).*")) return "Dairy";
        if (l.matches(".*(almond|walnut|cashew|peanut|seed|pistachio).*")) return "Nut/Seed";
        if (l.matches(".*(chicken|fish|egg|mutton|meat|prawn|shrimp).*")) return "Animal Protein";
        return "Prepared Food";
    }
}
