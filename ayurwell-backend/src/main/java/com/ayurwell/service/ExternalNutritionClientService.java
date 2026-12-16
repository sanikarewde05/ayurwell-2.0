package com.ayurwell.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.Builder;
import lombok.Data;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/**
 * Integrates external nutritional & product databases:
 * 1. USDA FoodData Central API (calories, macros, vitamins, minerals)
 * 2. Open Food Facts API (packaged foods, ingredients, nutrition labels, allergens)
 *
 * IMPORTANT: External nutrition APIs provide ONLY nutritional/product metadata,
 * never Ayurvedic compatibility rules.
 */
@Service
@Slf4j
public class ExternalNutritionClientService {

    private static final String USDA_SEARCH_URL = "https://api.usda.gov/fdc/v1/foods/search";
    private static final String OFF_SEARCH_URL = "https://world.openfoodfacts.org/cgi/search.pl";

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(4))
            .build();
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Value("${USDA_FDC_API_KEY:DEMO_KEY}")
    private String usdaApiKey;

    @Data
    @Builder
    public static class ExternalFoodNutrition {
        private String matchedName;
        private String sourceName; // USDA FoodData Central | Open Food Facts
        private boolean packagedProduct;
        private String nutritionSummary;
        private String allergenInfo;
        private List<String> extractedIngredients;
    }

    public Optional<ExternalFoodNutrition> lookupUsdaFood(String query) {
        if (query == null || query.trim().isEmpty()) return Optional.empty();
        try {
            String encoded = URLEncoder.encode(query.trim(), StandardCharsets.UTF_8);
            String url = USDA_SEARCH_URL + "?query=" + encoded + "&pageSize=1&api_key=" + URLEncoder.encode(usdaApiKey, StandardCharsets.UTF_8);
            HttpRequest req = HttpRequest.newBuilder(URI.create(url))
                    .timeout(Duration.ofSeconds(5))
                    .GET()
                    .build();
            HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (resp.statusCode() != 200) {
                log.debug("USDA FDC HTTP {} for '{}'", resp.statusCode(), query);
                return Optional.empty();
            }
            JsonNode root = objectMapper.readTree(resp.body());
            JsonNode foods = root.path("foods");
            if (!foods.isArray() || foods.isEmpty()) return Optional.empty();

            JsonNode first = foods.get(0);
            String desc = first.path("description").asText(query);
            List<String> nutrients = new ArrayList<>();
            for (JsonNode n : first.path("foodNutrients")) {
                String nName = n.path("nutrientName").asText("");
                double val = n.path("value").asDouble(-1);
                String unit = n.path("unitName").asText("");
                if (val >= 0 && (nName.contains("Energy") || nName.contains("Protein")
                        || nName.contains("Carbohydrate") || nName.contains("Total lipid")
                        || nName.contains("Fiber") || nName.contains("Calcium") || nName.contains("Iron"))) {
                    nutrients.add(nName + ": " + Math.round(val * 10.0) / 10.0 + " " + unit);
                    if (nutrients.size() >= 6) break;
                }
            }
            if (nutrients.isEmpty()) return Optional.empty();

            return Optional.of(ExternalFoodNutrition.builder()
                    .matchedName(desc)
                    .sourceName("USDA FoodData Central")
                    .packagedProduct(false)
                    .nutritionSummary(String.join(", ", nutrients))
                    .allergenInfo("Verify packaging if sensitive")
                    .extractedIngredients(List.of())
                    .build());
        } catch (Exception ex) {
            log.debug("USDA FDC lookup skipped/failed for '{}': {}", query, ex.getMessage());
            return Optional.empty();
        }
    }

    public Optional<ExternalFoodNutrition> lookupOpenFoodFacts(String query) {
        if (query == null || query.trim().isEmpty()) return Optional.empty();
        try {
            String encoded = URLEncoder.encode(query.trim(), StandardCharsets.UTF_8);
            String url = OFF_SEARCH_URL + "?search_terms=" + encoded + "&search_simple=1&action=process&json=1&page_size=1";
            HttpRequest req = HttpRequest.newBuilder(URI.create(url))
                    .header("User-Agent", "AyurWell/2.0 (Educational Nutrition Platform)")
                    .timeout(Duration.ofSeconds(5))
                    .GET()
                    .build();
            HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (resp.statusCode() != 200) {
                return Optional.empty();
            }
            JsonNode root = objectMapper.readTree(resp.body());
            JsonNode products = root.path("products");
            if (!products.isArray() || products.isEmpty()) return Optional.empty();

            JsonNode prod = products.get(0);
            String productName = prod.path("product_name").asText("").trim();
            if (productName.isEmpty()) return Optional.empty();

            String ingredientsText = prod.path("ingredients_text").asText("").trim();
            String allergens = prod.path("allergens").asText("").replace("en:", "").trim();

            JsonNode nutriments = prod.path("nutriments");
            double kcal = nutriments.path("energy-kcal_100g").asDouble(-1);
            double protein = nutriments.path("proteins_100g").asDouble(-1);
            double carbs = nutriments.path("carbohydrates_100g").asDouble(-1);
            double fat = nutriments.path("fat_100g").asDouble(-1);

            List<String> nutList = new ArrayList<>();
            if (kcal >= 0) nutList.add("Energy " + Math.round(kcal) + " kcal/100g");
            if (protein >= 0) nutList.add("Protein " + Math.round(protein * 10.0) / 10.0 + "g");
            if (carbs >= 0) nutList.add("Carbs " + Math.round(carbs * 10.0) / 10.0 + "g");
            if (fat >= 0) nutList.add("Fat " + Math.round(fat * 10.0) / 10.0 + "g");

            List<String> extracted = new ArrayList<>();
            if (!ingredientsText.isEmpty()) {
                for (String token : ingredientsText.split("[,;]")) {
                    String clean = token.replaceAll("\\(.*?\\)", "").replaceAll("[^a-zA-Z0-9\\s-]", "").trim();
                    if (!clean.isEmpty() && clean.length() > 2 && extracted.size() < 8) {
                        extracted.add(clean);
                    }
                }
            }

            return Optional.of(ExternalFoodNutrition.builder()
                    .matchedName(productName)
                    .sourceName("Open Food Facts")
                    .packagedProduct(true)
                    .nutritionSummary(nutList.isEmpty() ? "Packaged product nutrition retrieved" : String.join(", ", nutList))
                    .allergenInfo(allergens.isEmpty() ? "Check product label" : allergens)
                    .extractedIngredients(extracted)
                    .build());
        } catch (Exception ex) {
            log.debug("Open Food Facts lookup skipped/failed for '{}': {}", query, ex.getMessage());
            return Optional.empty();
        }
    }
}
