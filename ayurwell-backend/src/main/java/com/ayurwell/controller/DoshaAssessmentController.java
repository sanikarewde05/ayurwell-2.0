package com.ayurwell.controller;

import com.ayurwell.dto.DoshaDTOs.*;
import com.ayurwell.entity.User;
import com.ayurwell.service.DoshaAssessmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/dosha")
public class DoshaAssessmentController {

    @Autowired
    private DoshaAssessmentService doshaService;

    @PostMapping("/assess")
    public ResponseEntity<DoshaResultDTO> submitQuiz(@AuthenticationPrincipal User user,
                                                     @RequestBody QuizSubmitRequest request) {
        if (user == null || user.getId() == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(doshaService.calculateAndSavePrakriti(user.getId(), request));
    }

    @GetMapping("/latest")
    public ResponseEntity<DoshaResultDTO> getLatestResult(@AuthenticationPrincipal User user) {
        if (user == null || user.getId() == null) {
            return ResponseEntity.status(401).build();
        }
        DoshaResultDTO result = doshaService.getLatestAssessment(user.getId());
        if (result == null) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(result);
    }
}
