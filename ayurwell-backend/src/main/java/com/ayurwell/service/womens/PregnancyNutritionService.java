package com.ayurwell.service.womens;

import com.ayurwell.dto.WomensMedicalNutritionDTOs.*;
import com.ayurwell.enums.WomensHealthStage;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class PregnancyNutritionService {

    public ConditionGuidanceDTO evaluate(WomensAssessmentRequest req) {
        List<String> triage = new ArrayList<>();
        int trimester = req.getPregnancyTrimester() != null ? req.getPregnancyTrimester() : 1;
        triage.add("Trimester " + trimester + " maternal nutrition pathway active (ICMR-NIN 2020/2024).");
        if (Boolean.TRUE.equals(req.getMultiplePregnancy())) {
            triage.add("Multiple pregnancy: specialist obstetric dietitian care required.");
        }

        return ConditionGuidanceDTO.builder()
                .stage(WomensHealthStage.PREGNANCY)
                .pathwayTitle("Pregnancy Care — Gestational Nutrient & Food Safety Pathway")
                .priorityNutrients(List.of("Folate (570 mcg)", "Iron (27 mg)", "Calcium (1000 mg)", "Iodine (220 mcg)", "Protein", "Vitamin B12", "Vitamin D", "Choline (450 mg)"))
                .dietaryFocus(List.of(
                        "Emphasize freshly cooked, pasteurized, well-cooked foods rich in folate, iron, calcium, and protein.",
                        "Use small frequent meals if experiencing nausea/morning sickness.",
                        "Strictly avoid unpasteurized dairy, raw/undercooked eggs or seafood, high-mercury fish, fasting, and unapproved herbs."
                ))
                .clinicalBoundaries(List.of(
                        "Weight-loss diets, fasting, and detox regimens are strictly contraindicated during pregnancy.",
                        "Prenatal iron, folic acid, calcium, and vitamin D supplement dosages must be prescribed by your obstetrician."
                ))
                .symptomTriageFlags(triage)
                .build();
    }
}
