package com.ayurwell.service.womens;

import com.ayurwell.dto.WomensMedicalNutritionDTOs.*;
import com.ayurwell.enums.WomensHealthStage;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class MenopauseNutritionService {

    public ConditionGuidanceDTO evaluate(WomensAssessmentRequest req) {
        List<String> triage = new ArrayList<>();
        if (Boolean.TRUE.equals(req.getBoneHealthConcerns())) {
            triage.add("Bone mineral priority: aim for 1,200 mg/day Calcium, Vitamin D, and resistance-exercise protein support.");
        }
        if (req.getHotFlashFrequency() != null && req.getHotFlashFrequency() >= 4) {
            triage.add("Frequent vasomotor symptoms reported: limit spicy/caffeinated triggers and discuss evidence-based options with your doctor.");
        }

        return ConditionGuidanceDTO.builder()
                .stage(WomensHealthStage.MENOPAUSE)
                .pathwayTitle("Menopause Care — Bone Mineral, Muscle & Cardiovascular Pathway")
                .priorityNutrients(List.of("Calcium (1000–1200 mg)", "Vitamin D (15 mcg / 600 IU)", "Protein (~1.05g/kg)", "Dietary Fibre (30g)", "Heart-Healthy Fats"))
                .dietaryFocus(List.of(
                        "Distribute high-quality protein across all meals to preserve lean muscle mass.",
                        "Prioritize calcium-rich foods (ragi, sesame, dairy or fortified plant milk, greens) and Vitamin D.",
                        "Emphasize high-fibre whole grains, vegetables, and unsaturated fats for cardiovascular protection."
                ))
                .clinicalBoundaries(List.of(
                        "Food or herbal preparations do not treat menopause or replace prescribed hormone replacement therapy (HRT)."
                ))
                .symptomTriageFlags(triage)
                .build();
    }
}
