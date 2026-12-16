package com.ayurwell.service.womens;

import com.ayurwell.dto.WomensMedicalNutritionDTOs.*;
import com.ayurwell.enums.WomensHealthStage;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class MenstruationNutritionService {

    public ConditionGuidanceDTO evaluate(WomensAssessmentRequest req) {
        List<String> triage = new ArrayList<>();
        if ("Heavy".equalsIgnoreCase(req.getFlowLevel())) {
            triage.add("Heavy menstrual bleeding reported: evaluate serum ferritin/hemoglobin with a clinician.");
        }
        if ("Severe".equalsIgnoreCase(req.getCrampsSeverity())) {
            triage.add("Severe menstrual cramps reported: seek gynecological evaluation; diet supports energy and comfort alongside medical care.");
        }

        return ConditionGuidanceDTO.builder()
                .stage(WomensHealthStage.MENSTRUATION)
                .pathwayTitle("Menstruation Care — Cycle-Aware Iron & Hydration Pathway")
                .priorityNutrients(List.of("Iron (29 mg/day ICMR-NIN)", "Vitamin C (Iron absorption)", "Folate", "Vitamin B12", "Protein", "Hydration"))
                .dietaryFocus(List.of(
                        "Pair plant iron sources (ragi, green gram, garden cress, spinach) with Vitamin C (amla, lemon).",
                        "Space tea/coffee at least 60 minutes away from iron-rich meals.",
                        "Include warm, easily digestible meals to reduce bloating and digestive discomfort."
                ))
                .clinicalBoundaries(List.of(
                        "Food alone does not treat heavy menstrual bleeding (menorrhagia) or severe dysmenorrhea.",
                        "Nutrition supports iron stores and energy alongside medical evaluation when symptoms are severe."
                ))
                .symptomTriageFlags(triage)
                .build();
    }
}
