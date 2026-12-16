package com.ayurwell.service.womens;

import com.ayurwell.dto.WomensMedicalNutritionDTOs.*;
import com.ayurwell.enums.WomensHealthStage;
import org.springframework.stereotype.Service;

import java.util.*;

/**
 * MODULE 5: Ayurvedic Nutrition Engine.
 *
 * Uses Prakriti, Dosha (Vata/Pitta/Kapha), Agni, Rasa/Guna/Virya/Vipaka, and Ahara Vidhi
 * from verified classical principles.
 * NEVER overrides medical safety validation or automatically prescribes herbs during pregnancy/lactation.
 */
@Service
public class AyurvedicNutritionService {

    public AyurvedicRecommendationDTO recommend(
            WomensAssessmentRequest req,
            Set<String> excludedSafetyTerms,
            com.ayurwell.service.MedicalSafetyValidationService safetyService
    ) {
        String prakriti = (req.getPrakriti() != null && !req.getPrakriti().isBlank()) ? req.getPrakriti() : "Unassessed (Tridoshic Balanced Default)";
        String agni = (req.getAgni() != null && !req.getAgni().isBlank()) ? req.getAgni() : "Sama / Moderate Agni";
        WomensHealthStage stage = req.getStage() != null ? req.getStage() : WomensHealthStage.MENSTRUATION;

        String doshaFocus = switch (stage) {
            case MENSTRUATION -> "Vata-pacifying warm, unctuous (Snigdha) nourishment (Rajaswala Paricharya)";
            case PCOS -> "Kapha-Vata balancing light (Laghu), fibre-rich, Agni-kindling foods";
            case MENOPAUSE -> "Vata-Pitta soothing nourishing foods supporting Asthi (bone) & Majja Dhatu";
            case POSTPARTUM -> "Vata-pacifying warm, freshly cooked Brimhana foods (Sutika Paricharya)";
            case PREGNANCY -> "Garbhini Paricharya: gentle Madhura, Snigdha, Sattvic nourishment (medical food-safety first)";
            default -> "Tridoshic balanced fresh cuisine";
        };

        List<AyurvedicFoodSuggestionDTO> candidates = List.of(
                AyurvedicFoodSuggestionDTO.builder()
                        .foodName("Moong Dal & Rice Khichdi")
                        .rasaGunaViryaVipaka("Madhura/Kashaya Rasa • Laghu Guna • Shita Virya • Madhura Vipaka")
                        .doshaAlignment("Tridoshic (V= P- K=)")
                        .rationale("Mudga (green/yellow moong) with rice is praised in Charaka Samhita as light, nourishing, and gentle on Agni.")
                        .classicalSource("Charaka Samhita Sutra Sthana 27")
                        .build(),
                AyurvedicFoodSuggestionDTO.builder()
                        .foodName("Warm Spiced Milk or Fortified Almond Milk with Cardamom")
                        .rasaGunaViryaVipaka("Madhura Rasa • Snigdha Guna • Shita Virya • Madhura Vipaka")
                        .doshaAlignment("Pacifies Vata & Pitta")
                        .rationale("Nourishes Ojas and provides calcium; cardamom supports digestion. (Dairy excluded automatically if allergic/lactose-intolerant).")
                        .classicalSource("Charaka Samhita Sutra Sthana 27")
                        .build(),
                AyurvedicFoodSuggestionDTO.builder()
                        .foodName("Steamed Ragi (Finger Millet) Porridge")
                        .rasaGunaViryaVipaka("Madhura/Kashaya Rasa • Laghu Guna • Shita Virya")
                        .doshaAlignment("Balances Pitta & Kapha")
                        .rationale("Supports Asthi Dhatu (bone mineral density) and provides natural plant iron and calcium.")
                        .classicalSource("Bhavaprakasha Nighantu")
                        .build(),
                AyurvedicFoodSuggestionDTO.builder()
                        .foodName("Cooked Spinach / Drumstick Leaves with Cumin & Lemon")
                        .rasaGunaViryaVipaka("Kashaya/Tikta Rasa • Laghu Guna • Cumin kindles Agni")
                        .doshaAlignment("Balances Kapha & Pitta when lightly spiced")
                        .rationale("Culinary cumin and fresh lemon improve digestive comfort and mineral bioavailability.")
                        .classicalSource("Bhavaprakasha Nighantu")
                        .build()
        );

        // Filter Ayurvedic suggestions through MedicalSafetyValidationService so medical safety ALWAYS wins!
        List<AyurvedicFoodSuggestionDTO> safeSuggestions = new ArrayList<>();
        for (AyurvedicFoodSuggestionDTO s : candidates) {
            List<String> inferredIngs = List.of(s.getFoodName().toLowerCase(Locale.ROOT).split("[\\s,/()]+"));
            if (safetyService.isMealSafe(inferredIngs, excludedSafetyTerms)) {
                safeSuggestions.add(s);
            }
        }

        String safetyBoundary = (stage == WomensHealthStage.PREGNANCY || stage == WomensHealthStage.POSTPARTUM)
                ? "Ayurvedic guidance is culinary only. No herbs, detoxes, fasting, or Ayurvedic medicines are recommended without obstetric/physician approval."
                : "Ayurvedic recommendations are displayed separately from modern medical nutrition and never override medical safety restrictions.";

        return AyurvedicRecommendationDTO.builder()
                .prakriti(prakriti)
                .agni(agni)
                .doshaFocus(doshaFocus)
                .aharaVidhiTip("Eat freshly cooked warm meals in a calm state, chew thoroughly, and avoid cold iced beverages during meals.")
                .foodSuggestions(safeSuggestions)
                .safetyBoundaryNote(safetyBoundary)
                .build();
    }
}
