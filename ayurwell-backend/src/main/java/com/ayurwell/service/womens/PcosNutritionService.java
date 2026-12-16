package com.ayurwell.service.womens;

import com.ayurwell.dto.WomensMedicalNutritionDTOs.*;
import com.ayurwell.enums.WomensHealthStage;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class PcosNutritionService {

    public ConditionGuidanceDTO evaluate(WomensAssessmentRequest req, NutritionalCalculationResultDTO calc) {
        List<String> triage = new ArrayList<>();
        if (Boolean.TRUE.equals(req.getInsulinResistance())) {
            triage.add("Insulin resistance noted: emphasize low-glycemic whole grains, legumes, and post-meal light walking.");
        }
        if (calc != null && calc.getBmi() != null && calc.getBmi() < 23.0) {
            triage.add("Lean/normal BMI PCOS profile: maintain adequate energy without calorie restriction.");
        }

        return ConditionGuidanceDTO.builder()
                .stage(WomensHealthStage.PCOS)
                .pathwayTitle("PCOS Care — Individualized Glycemic & Fibre Balance Pathway")
                .priorityNutrients(List.of("Dietary Fibre (30–35g)", "Lean/Plant Protein", "Complex Low-GI Grains", "Magnesium", "Healthy Fats"))
                .dietaryFocus(List.of(
                        "Combine whole grains (barley, oats, millets, brown rice) with legumes, vegetables, and adequate protein.",
                        "Include soluble fibre and anti-inflammatory fats (walnuts, flax, olive oil/ghee in moderation).",
                        "Avoid extreme calorie deficits, fasting, or unnecessary elimination of healthy carbohydrates."
                ))
                .clinicalBoundaries(List.of(
                        "No single diet composition (e.g., keto or very-low-carb) is universally superior for PCOS.",
                        "Not every woman with PCOS is overweight or insulin resistant; targets are individualized."
                ))
                .symptomTriageFlags(triage)
                .build();
    }
}
