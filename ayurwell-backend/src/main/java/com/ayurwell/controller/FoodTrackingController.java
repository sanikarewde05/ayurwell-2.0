package com.ayurwell.controller;

import com.ayurwell.dto.FoodTrackingDTOs.*;
import com.ayurwell.entity.User;
import com.ayurwell.repository.UserRepository;
import com.ayurwell.service.FoodTrackingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/food-tracking")
public class FoodTrackingController {

    @Autowired
    private FoodTrackingService trackingService;

    @Autowired
    private UserRepository userRepository;

    private Long resolveUserId(User user) {
        if (user != null) return user.getId();
        User demo = userRepository.findByEmail("demo@ayurwell.com").orElse(null);
        return demo != null ? demo.getId() : null;
    }

    @PostMapping("/log")
    public ResponseEntity<DailyProgressSummaryResponse> logMeal(
            @AuthenticationPrincipal User user,
            @RequestBody MealLogRequest request) {
        Long userId = resolveUserId(user);
        if (userId == null) {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.ok(trackingService.logMealConsumption(userId, request));
    }

    @GetMapping("/daily")
    public ResponseEntity<DailyProgressSummaryResponse> getDailyProgress(
            @AuthenticationPrincipal User user,
            @RequestParam(required = false) String date,
            @RequestParam(required = false) Double targetCalories,
            @RequestParam(required = false) Double targetProtein,
            @RequestParam(required = false) Double targetCarbs,
            @RequestParam(required = false) Double targetFat,
            @RequestParam(required = false) Double targetFiber) {
        Long userId = resolveUserId(user);
        if (userId == null) {
            return ResponseEntity.badRequest().build();
        }
        LocalDate localDate = (date != null && !date.isBlank()) ? LocalDate.parse(date) : LocalDate.now();
        return ResponseEntity.ok(trackingService.getDailyProgress(userId, localDate,
                targetCalories, targetProtein, targetCarbs, targetFat, targetFiber));
    }

    @DeleteMapping("/log")
    public ResponseEntity<DailyProgressSummaryResponse> deleteMealLog(
            @AuthenticationPrincipal User user,
            @RequestParam(required = false) String date,
            @RequestParam String mealSlot) {
        Long userId = resolveUserId(user);
        if (userId == null) {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.ok(trackingService.deleteMealLog(userId, date, mealSlot));
    }

    @GetMapping("/search")
    public ResponseEntity<List<FoodSearchItemDTO>> searchFoods(@RequestParam(required = false, defaultValue = "") String query) {
        return ResponseEntity.ok(trackingService.searchFoods(query));
    }
}
