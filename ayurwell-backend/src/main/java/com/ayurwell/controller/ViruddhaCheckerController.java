package com.ayurwell.controller;

import com.ayurwell.dto.ViruddhaDTOs.*;
import com.ayurwell.service.ViruddhaCheckerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/viruddha")
public class ViruddhaCheckerController {

    @Autowired
    private ViruddhaCheckerService viruddhaService;

    @GetMapping("/foods")
    public ResponseEntity<List<CompatibilityFoodDTO>> getFoods(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) String category) {
        return ResponseEntity.ok(viruddhaService.getFoods(query, category));
    }

    @PostMapping("/custom-foods")
    public ResponseEntity<CompatibilityFoodDTO> addCustomFood(@RequestBody CustomFoodRequest request) {
        return ResponseEntity.ok(viruddhaService.addCustomFood(request));
    }

    @PostMapping("/check")
    public ResponseEntity<ViruddhaCheckResponse> checkCompatibility(@RequestBody ViruddhaCheckRequest request) {
        return ResponseEntity.ok(viruddhaService.checkCompatibility(request));
    }
}
