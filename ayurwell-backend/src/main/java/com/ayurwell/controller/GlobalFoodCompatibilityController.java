package com.ayurwell.controller;

import com.ayurwell.dto.GlobalCompatibilityDTOs.*;
import com.ayurwell.entity.AnalysisHistory;
import com.ayurwell.entity.Dish;
import com.ayurwell.service.FoodCompatibilityService;
import com.ayurwell.service.GlobalFoodRecognitionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/compatibility")
@RequiredArgsConstructor
public class GlobalFoodCompatibilityController {

    private final FoodCompatibilityService compatibilityService;
    private final GlobalFoodRecognitionService recognitionService;

    @GetMapping("/autocomplete")
    public ResponseEntity<List<AutocompleteSuggestionDTO>> autocomplete(
            @RequestParam(name = "query", required = false, defaultValue = "") String query,
            @RequestParam(name = "limit", required = false, defaultValue = "10") int limit
    ) {
        return ResponseEntity.ok(recognitionService.autocomplete(query, Math.min(25, Math.max(1, limit))));
    }

    @GetMapping("/recognize")
    public ResponseEntity<RecognizedFoodDTO> recognize(@RequestParam(name = "name") String name) {
        return ResponseEntity.ok(recognitionService.recognize(name, null));
    }

    @PostMapping("/confirm-dish")
    public ResponseEntity<RecognizedFoodDTO> confirmDish(@RequestBody ConfirmDishIngredientsRequest request) {
        if (request == null || request.getDishName() == null || request.getDishName().trim().isEmpty()) {
            throw new IllegalArgumentException("Dish name is required.");
        }
        Dish saved = recognitionService.confirmAndSaveDish(
                request.getDishName(),
                request.getCuisine(),
                request.getPreparationMethod(),
                request.getIngredients() != null ? request.getIngredients() : List.of()
        );
        return ResponseEntity.ok(recognitionService.recognize(saved.getDishName(), null));
    }

    @PostMapping("/analyze")
    public ResponseEntity<GlobalCompatibilityResponse> analyze(@RequestBody CompatibilityAnalyzeRequest request) {
        return ResponseEntity.ok(compatibilityService.analyze(request));
    }

    @GetMapping("/history")
    public ResponseEntity<List<AnalysisHistory>> history(@RequestParam(name = "userId", required = false) Long userId) {
        return ResponseEntity.ok(compatibilityService.getRecentHistory(userId));
    }
}
