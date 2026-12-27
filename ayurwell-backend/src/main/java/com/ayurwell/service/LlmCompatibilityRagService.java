package com.ayurwell.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.Builder;
import lombok.Data;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.*;

/**
 * LLM + RAG service for:
 * 1. Identifying unfamiliar dishes, regional names, and likely culinary ingredients.
 * 2. Explaining verified Ayurvedic + Scientific compatibility retrieved via RAG.
 *
 * STRICT GUARDRAILS:
 * - Never invents Ayurvedic properties, classical references, or studies.
 * - Keeps AI-suggested ingredients clearly tagged as AI_IDENTIFIED and requests confirmation when ambiguous.
 */
@Service
@Slf4j
public class LlmCompatibilityRagService {

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(6))
            .build();
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Value("${AYURWELL_LLM_API_KEY:}")
    private String configuredLlmKey;

    @Value("${ayurwell.gemini.api-key:${GEMINI_API_KEY:}}")
    private String geminiApiKey;

    @Value("${ayurwell.gemini.model:gemini-2.0-flash}")
    private String geminiModel;

    @Value("${OPENAI_API_KEY:}")
    private String openaiApiKey;

    @Value("${AYURWELL_OPENAI_MODEL:gpt-4o-mini}")
    private String openaiModel;

    @Data
    @Builder
    public static class AiDishInference {
        private boolean recognized;
        private String canonicalName;
        private String cuisine;
        private String country;
        private String preparationMethod;
        private List<String> likelyIngredients;
        private boolean ambiguousRecipe;
        private String sourceTag; // AI_IDENTIFIED_LLM | CURATED_CULINARY_PATTERN
    }

    public AiDishInference identifyUnfamiliarDish(String query) {
        if (query == null || query.trim().isEmpty()) {
            return AiDishInference.builder().recognized(false).likelyIngredients(List.of()).build();
        }
        String clean = query.trim();

        // 1. Try real LLM API if configured via environment variables
        String apiKey = !openaiApiKey.isBlank() ? openaiApiKey : configuredLlmKey;
        if (apiKey != null && !apiKey.isBlank()) {
            Optional<AiDishInference> llmResult = callOpenAiForDishExtraction(clean, apiKey);
            if (llmResult.isPresent()) return llmResult.get();
        }

        if (geminiApiKey != null && !geminiApiKey.isBlank()) {
            Optional<AiDishInference> gemResult = callGeminiForDishExtraction(clean, geminiApiKey);
            if (gemResult.isPresent()) return gemResult.get();
        }

        // 2. Deterministic culinary fallback for common global/regional dishes without inventing Ayurvedic claims
        return inferFromCulinaryPatterns(clean);
    }

    public String synthesizeGroundedExplanation(
            String food1,
            String food2,
            String retrievedAyurvedicContext,
            String retrievedScientificContext,
            boolean insufficientEvidence
    ) {
        if (insufficientEvidence) {
            return "Verified classical Ayurvedic or clinical interaction data for '" + food1 + "' and '" + food2
                    + "' is currently insufficient. No compatibility percentage or safety claim is fabricated.";
        }

        String apiKey = !openaiApiKey.isBlank() ? openaiApiKey : configuredLlmKey;
        if (apiKey != null && !apiKey.isBlank()) {
            String prompt = "Using ONLY the retrieved evidence below, write 2 concise educational sentences explaining the pairing of "
                    + food1 + " and " + food2 + " using Ayurvedic principles and modern nutritional science. Do NOT invent classical references, studies, or medical safety claims.\n"
                    + "Ayurvedic Evidence: " + retrievedAyurvedicContext + "\n"
                    + "Scientific Evidence: " + retrievedScientificContext;
            Optional<String> llmText = callOpenAiText(prompt, apiKey);
            if (llmText.isPresent()) return llmText.get();
        }

        if (geminiApiKey != null && !geminiApiKey.isBlank()) {
            String prompt = "Using ONLY the retrieved evidence below, write 2 concise educational sentences explaining the pairing of "
                    + food1 + " and " + food2 + " using Ayurvedic principles (Rasa/Virya/Agni/Dosha) and modern nutritional science. Do NOT invent classical references, studies, or medical safety claims.\n"
                    + "Ayurvedic Evidence: " + retrievedAyurvedicContext + "\n"
                    + "Scientific Evidence: " + retrievedScientificContext;
            Optional<String> gemText = callGeminiText(prompt, geminiApiKey);
            if (gemText.isPresent()) return gemText.get();
        }

        return retrievedScientificContext;
    }

    private Optional<AiDishInference> callOpenAiForDishExtraction(String dishQuery, String apiKey) {
        try {
            String prompt = "Identify the food or dish '" + dishQuery + "'. Return strictly valid JSON with keys: "
                    + "recognized (boolean), canonicalName (string), cuisine (string), country (string), "
                    + "preparationMethod (string), likelyIngredients (array of max 8 basic ingredient names), "
                    + "ambiguousRecipe (boolean). Do NOT include Ayurvedic properties or health claims.";

            Map<String, Object> body = Map.of(
                    "model", openaiModel,
                    "temperature", 0.1,
                    "response_format", Map.of("type", "json_object"),
                    "messages", List.of(
                            Map.of("role", "system", "content", "You are a culinary taxonomy assistant. Output JSON only."),
                            Map.of("role", "user", "content", prompt)
                    )
            );
            HttpRequest req = HttpRequest.newBuilder(URI.create("https://api.openai.com/v1/chat/completions"))
                    .header("Authorization", "Bearer " + apiKey)
                    .header("Content-Type", "application/json")
                    .timeout(Duration.ofSeconds(10))
                    .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(body)))
                    .build();

            HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (resp.statusCode() != 200) return Optional.empty();
            JsonNode content = objectMapper.readTree(resp.body())
                    .path("choices").get(0).path("message").path("content");
            JsonNode parsed = objectMapper.readTree(content.asText());
            return parseAiDishJson(parsed);
        } catch (Exception ex) {
            log.debug("OpenAI dish extraction fallback triggered for '{}': {}", dishQuery, ex.getMessage());
            return Optional.empty();
        }
    }

    private Optional<AiDishInference> callGeminiForDishExtraction(String dishQuery, String apiKey) {
        try {
            String prompt = "Identify the food or dish '" + dishQuery + "'. Return strictly valid JSON with keys: "
                    + "recognized (boolean), canonicalName (string), cuisine (string), country (string), "
                    + "preparationMethod (string), likelyIngredients (array of max 8 basic ingredient names such as Rice, Milk, Ghee, Tomato, Onion, Ginger, Garlic, Lentils, Wheat, Paneer, Curd, Lemon, Cumin, Cooking Oil), "
                    + "ambiguousRecipe (boolean). Do NOT include Ayurvedic properties.";

            Map<String, Object> body = Map.of(
                    "contents", List.of(Map.of("parts", List.of(Map.of("text", prompt)))),
                    "generationConfig", Map.of(
                            "temperature", 0.1,
                            "responseMimeType", "application/json"
                    )
            );
            String url = "https://generativelanguage.googleapis.com/v1beta/models/" + geminiModel + ":generateContent?key=" + apiKey;
            HttpRequest req = HttpRequest.newBuilder(URI.create(url))
                    .header("Content-Type", "application/json")
                    .timeout(Duration.ofSeconds(10))
                    .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(body)))
                    .build();
            HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (resp.statusCode() != 200) return Optional.empty();
            String text = objectMapper.readTree(resp.body())
                    .path("candidates").get(0).path("content").path("parts").get(0).path("text").asText("");
            text = text.replaceAll("```json", "").replaceAll("```", "").trim();
            return parseAiDishJson(objectMapper.readTree(text));
        } catch (Exception ex) {
            log.debug("Gemini dish extraction fallback triggered for '{}': {}", dishQuery, ex.getMessage());
            return Optional.empty();
        }
    }

    private Optional<String> callGeminiText(String prompt, String apiKey) {
        try {
            Map<String, Object> body = Map.of(
                    "contents", List.of(Map.of("parts", List.of(Map.of("text", prompt)))),
                    "generationConfig", Map.of("temperature", 0.2)
            );
            String url = "https://generativelanguage.googleapis.com/v1beta/models/" + geminiModel + ":generateContent?key=" + apiKey;
            HttpRequest req = HttpRequest.newBuilder(URI.create(url))
                    .header("Content-Type", "application/json")
                    .timeout(Duration.ofSeconds(10))
                    .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(body)))
                    .build();
            HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (resp.statusCode() != 200) return Optional.empty();
            String text = objectMapper.readTree(resp.body())
                    .path("candidates").get(0).path("content").path("parts").get(0).path("text").asText("").trim();
            return text.isEmpty() ? Optional.empty() : Optional.of(text);
        } catch (Exception ex) {
            log.debug("Gemini text synthesis fallback triggered: {}", ex.getMessage());
            return Optional.empty();
        }
    }

    private Optional<String> callOpenAiText(String prompt, String apiKey) {
        try {
            Map<String, Object> body = Map.of(
                    "model", openaiModel,
                    "temperature", 0.2,
                    "messages", List.of(Map.of("role", "user", "content", prompt))
            );
            HttpRequest req = HttpRequest.newBuilder(URI.create("https://api.openai.com/v1/chat/completions"))
                    .header("Authorization", "Bearer " + apiKey)
                    .header("Content-Type", "application/json")
                    .timeout(Duration.ofSeconds(8))
                    .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(body)))
                    .build();
            HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (resp.statusCode() != 200) return Optional.empty();
            return Optional.of(objectMapper.readTree(resp.body())
                    .path("choices").get(0).path("message").path("content").asText().trim());
        } catch (Exception ex) {
            return Optional.empty();
        }
    }

    private Optional<AiDishInference> parseAiDishJson(JsonNode parsed) {
        if (!parsed.path("recognized").asBoolean(false)) return Optional.empty();
        List<String> ings = new ArrayList<>();
        for (JsonNode n : parsed.path("likelyIngredients")) {
            String s = n.asText("").trim();
            if (!s.isEmpty()) ings.add(s);
        }
        return Optional.of(AiDishInference.builder()
                .recognized(true)
                .canonicalName(parsed.path("canonicalName").asText(""))
                .cuisine(parsed.path("cuisine").asText("International"))
                .country(parsed.path("country").asText("Global"))
                .preparationMethod(parsed.path("preparationMethod").asText("Cooked"))
                .likelyIngredients(ings)
                .ambiguousRecipe(parsed.path("ambiguousRecipe").asBoolean(true))
                .sourceTag("AI_IDENTIFIED_LLM")
                .build());
    }

    private AiDishInference inferFromCulinaryPatterns(String query) {
        String lower = query.toLowerCase(Locale.ROOT);
        Map<String, List<String>> knownInternational = new LinkedHashMap<>();
        knownInternational.put("shakshuka", List.of("Tomato", "Onion", "Garlic", "Cumin", "Olive Oil"));
        knownInternational.put("paella", List.of("Rice", "Tomato", "Onion", "Olive Oil", "Garlic"));
        knownInternational.put("bibimbap", List.of("Rice", "Mixed Vegetables", "Garlic", "Cooking Oil"));
        knownInternational.put("pad thai", List.of("Rice", "Mixed Vegetables", "Garlic", "Lemon", "Cooking Oil"));
        knownInternational.put("risotto", List.of("Rice", "Cheese", "Olive Oil", "Onion"));
        knownInternational.put("pho", List.of("Rice", "Ginger", "Onion", "Mixed Vegetables"));
        knownInternational.put("biryani", List.of("Rice", "Onion", "Tomato", "Ginger", "Garlic", "Ghee", "Cumin"));
        knownInternational.put("butter chicken", List.of("Tomato", "Ghee", "Ginger", "Garlic", "Cumin"));
        knownInternational.put("palak paneer", List.of("Cottage Cheese (Paneer)", "Mixed Vegetables", "Ginger", "Garlic", "Cumin", "Ghee"));
        knownInternational.put("curd rice", List.of("Rice", "Curd", "Ginger", "Cumin"));
        knownInternational.put("vada pav", List.of("Potato", "Wheat", "Garlic", "Cooking Oil"));
        knownInternational.put("samosa", List.of("Potato", "Wheat", "Cumin", "Cooking Oil"));
        knownInternational.put("aloo paratha", List.of("Wheat", "Potato", "Ghee", "Cumin"));
        knownInternational.put("paratha", List.of("Wheat", "Ghee"));
        knownInternational.put("roti", List.of("Wheat"));
        knownInternational.put("naan", List.of("Wheat", "Curd", "Ghee"));
        knownInternational.put("chole", List.of("Chickpeas", "Tomato", "Onion", "Ginger", "Garlic", "Cumin", "Cooking Oil"));
        knownInternational.put("dhokla", List.of("Chickpeas", "Lemon", "Ginger", "Cooking Oil"));
        knownInternational.put("upma", List.of("Wheat", "Onion", "Ginger", "Cooking Oil"));
        knownInternational.put("kheer", List.of("Milk", "Rice", "Jaggery"));
        knownInternational.put("halwa", List.of("Wheat", "Ghee", "Jaggery"));
        knownInternational.put("lassi", List.of("Curd", "Sugar"));
        knownInternational.put("chaas", List.of("Curd", "Cumin", "Ginger"));
        knownInternational.put("chai", List.of("Milk", "Tea", "Ginger"));
        knownInternational.put("coffee", List.of("Milk", "Coffee"));
        knownInternational.put("noodles", List.of("Wheat", "Mixed Vegetables", "Garlic", "Cooking Oil"));
        knownInternational.put("momos", List.of("Wheat", "Mixed Vegetables", "Garlic", "Ginger"));
        knownInternational.put("omelette", List.of("Egg", "Onion", "Tomato", "Cooking Oil"));
        knownInternational.put("pancake", List.of("Wheat", "Milk", "Egg"));
        knownInternational.put("tiramisu", List.of("Milk", "Cheese", "Coffee", "Wheat"));
        knownInternational.put("smoothie", List.of("Milk", "Banana"));
        knownInternational.put("soup", List.of("Mixed Vegetables", "Garlic", "Ginger", "Olive Oil"));

        for (Map.Entry<String, List<String>> entry : knownInternational.entrySet()) {
            if (lower.contains(entry.getKey())) {
                return AiDishInference.builder()
                        .recognized(true)
                        .canonicalName(capitalizeWords(query))
                        .cuisine("International / Regional")
                        .country("Global")
                        .preparationMethod("Prepared Dish")
                        .likelyIngredients(entry.getValue())
                        .ambiguousRecipe(true)
                        .sourceTag("AI_IDENTIFIED")
                        .build();
            }
        }

        return AiDishInference.builder()
                .recognized(false)
                .canonicalName(query)
                .likelyIngredients(List.of())
                .ambiguousRecipe(true)
                .build();
    }

    private String capitalizeWords(String input) {
        String[] parts = input.trim().split("\\s+");
        StringBuilder sb = new StringBuilder();
        for (String p : parts) {
            if (!p.isEmpty()) {
                if (sb.length() > 0) sb.append(' ');
                sb.append(Character.toUpperCase(p.charAt(0))).append(p.substring(1));
            }
        }
        return sb.toString();
    }
}
