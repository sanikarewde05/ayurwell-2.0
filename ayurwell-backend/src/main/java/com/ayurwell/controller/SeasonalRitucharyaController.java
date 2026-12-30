package com.ayurwell.controller;

import com.ayurwell.dto.SeasonalRitucharyaDTOs.*;
import com.ayurwell.entity.SeasonProfile;
import com.ayurwell.entity.SeasonalGroceryItem;
import com.ayurwell.entity.SeasonalSavedPlate;
import com.ayurwell.entity.User;
import com.ayurwell.repository.UserRepository;
import com.ayurwell.service.SeasonalRitucharyaService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/ritucharya")
@RequiredArgsConstructor
public class SeasonalRitucharyaController {

    private final SeasonalRitucharyaService ritucharyaService;
    private final UserRepository userRepository;

    private Long resolveUserId(User user) {
        if (user != null && user.getId() != null) {
            return user.getId();
        }
        return userRepository.findByEmail("demo@ayurwell.com")
                .map(User::getId)
                .orElse(1L);
    }

    @GetMapping("/seasons")
    public ResponseEntity<List<SeasonProfile>> getSeasons() {
        return ResponseEntity.ok(ritucharyaService.getAllSeasons());
    }

    @GetMapping("/personalized")
    public ResponseEntity<RitucharyaResponse> getPersonalized(
            @AuthenticationPrincipal User user,
            @RequestParam(required = false) String season,
            @RequestParam(required = false) String climate,
            @RequestParam(required = false) Boolean notificationsEnabled
    ) {
        Long userId = resolveUserId(user);
        return ResponseEntity.ok(ritucharyaService.getPersonalizedRitucharya(userId, season, climate, notificationsEnabled));
    }

    @GetMapping("/swap")
    public ResponseEntity<FoodSwapResponseDTO> getSmartSwap(
            @AuthenticationPrincipal User user,
            @RequestParam Long foodId,
            @RequestParam(required = false) String reason
    ) {
        return ResponseEntity.ok(ritucharyaService.suggestSmartSwap(resolveUserId(user), foodId, reason));
    }

    @PostMapping("/plate/evaluate")
    public ResponseEntity<PlateEvaluationResponseDTO> evaluatePlate(
            @AuthenticationPrincipal User user,
            @RequestBody PlateEvaluateRequest request
    ) {
        return ResponseEntity.ok(ritucharyaService.evaluatePlate(resolveUserId(user), request));
    }

    @PostMapping("/plate/save")
    public ResponseEntity<SeasonalSavedPlate> savePlate(
            @AuthenticationPrincipal User user,
            @RequestBody PlateEvaluateRequest request
    ) {
        return ResponseEntity.ok(ritucharyaService.savePlate(resolveUserId(user), request));
    }

    @GetMapping("/plate/saved")
    public ResponseEntity<List<SeasonalSavedPlate>> getSavedPlates(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ritucharyaService.getSavedPlates(resolveUserId(user)));
    }

    @GetMapping("/grocery")
    public ResponseEntity<List<SeasonalGroceryItem>> getGroceryList(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ritucharyaService.getGroceryList(resolveUserId(user)));
    }

    @PostMapping("/grocery")
    public ResponseEntity<SeasonalGroceryItem> addGroceryItem(
            @AuthenticationPrincipal User user,
            @RequestBody GroceryItemRequest request
    ) {
        return ResponseEntity.ok(ritucharyaService.addGroceryItem(resolveUserId(user), request));
    }

    @PatchMapping("/grocery/{id}/toggle")
    public ResponseEntity<SeasonalGroceryItem> toggleGroceryItem(@PathVariable Long id) {
        return ResponseEntity.ok(ritucharyaService.toggleGroceryItem(id));
    }

    @DeleteMapping("/grocery/{id}")
    public ResponseEntity<Void> deleteGroceryItem(@PathVariable Long id) {
        ritucharyaService.deleteGroceryItem(id);
        return ResponseEntity.noContent().build();
    }
}
