package com.ayurwell.service.womens;

import com.ayurwell.dto.WomensMedicalNutritionDTOs.*;
import com.ayurwell.enums.WomensHealthStage;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class PostpartumNutritionService {

    public ConditionGuidanceDTO evaluate(WomensAssessmentRequest req) {
        List<String> triage = new ArrayList<>();
        boolean lactating = Boolean.TRUE.equals(req.getIsBreastfeeding());
        if (lactating) {
            triage.add("Lactation nutrition active: energy (+520 to +600 kcal/day), iodine (280 mcg), choline (550 mg), and protein targets increased per ICMR-NIN.");
        } else {
            triage.add("Non-lactating postpartum recovery: gentle, nutrient-dense tissue repair without aggressive weight-loss deficits.");
        }
        if (Boolean.TRUE.equals(req.getBloodLossOrAnemiaHistory())) {
            triage.add("Postpartum blood-loss/anaemia history: coordinate iron supplementation and ferritin follow-up with your physician.");
        }

        return ConditionGuidanceDTO.builder()
                .stage(WomensHealthStage.POSTPARTUM)
                .pathwayTitle("Postpartum Care — Maternal Recovery & Lactation Nutrition Pathway")
                .priorityNutrients(List.of("Protein", "Iron", "Calcium (1200 mg)", "Folate", "Vitamin B12 (3.2 mcg)", "Iodine", "Choline (550 mg)", "Hydration"))
                .dietaryFocus(List.of(
                        "Provide warm, nutrient-dense, easy-to-digest meals supporting tissue healing and steady energy.",
                        "Ensure adequate fluid intake matched to thirst and breastfeeding needs.",
                        "Avoid restrictive postpartum crash diets or unverified traditional herbs without physician clearance."
                ))
                .clinicalBoundaries(List.of(
                        "No single food guarantees increased breast milk supply; adequate total energy, hydration, and latch support are primary.",
                        "Herbal galactagogues or concentrated supplements require physician/pediatrician approval during breastfeeding."
                ))
                .symptomTriageFlags(triage)
                .build();
    }
}
