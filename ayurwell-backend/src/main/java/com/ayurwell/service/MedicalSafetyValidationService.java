package com.ayurwell.service;

import com.ayurwell.dto.WomensMedicalNutritionDTOs.*;
import com.ayurwell.enums.WomensHealthStage;
import org.springframework.stereotype.Service;

import java.util.*;

/**
 * MODULE 2 & MODULE 8: Medical Safety Validation & Clinical Escalation Engine.
 *
 * Must execute BEFORE diet generation. Modern medical safety rules ALWAYS take priority
 * over Ayurvedic recommendations.
 */
@Service
public class MedicalSafetyValidationService {

    private static final Map<String, List<String>> ALLERGEN_SYNONYMS = Map.ofEntries(
            Map.entry("dairy", List.of("milk", "curd", "yogurt", "paneer", "cheese", "ghee", "butter", "buttermilk", "whey", "casein", "cream", "lactose", "lassi", "dahi")),
            Map.entry("lactose", List.of("milk", "curd", "yogurt", "paneer", "cheese", "buttermilk", "whey", "cream", "dahi")),
            Map.entry("gluten", List.of("wheat", "roti", "chapati", "phulka", "dalia", "suji", "semolina", "maida", "bread", "pita", "barley", "pasta", "noodles")),
            Map.entry("wheat", List.of("wheat", "roti", "chapati", "phulka", "dalia", "suji", "semolina", "maida", "bread", "pita", "pasta")),
            Map.entry("peanuts", List.of("peanut", "peanuts", "groundnut", "moongphali")),
            Map.entry("tree nuts", List.of("almond", "almonds", "walnut", "walnuts", "cashew", "pistachio", "badam", "akhrot")),
            Map.entry("soy", List.of("soy", "soya", "tofu", "edamame", "soybean", "soymilk")),
            Map.entry("eggs", List.of("egg", "eggs", "omelette", "boiled egg", "scrambled egg")),
            Map.entry("fish", List.of("fish", "salmon", "rohu", "pomfret", "tuna", "mackerel", "sushi")),
            Map.entry("shellfish", List.of("shrimp", "prawn", "crab", "lobster", "shellfish")),
            Map.entry("sesame", List.of("sesame", "til", "tahini"))
    );

    public MedicalSafetyReportDTO validate(WomensAssessmentRequest req) {
        List<SafetyFlagDTO> flags = new ArrayList<>();
        Set<String> excludedTerms = new LinkedHashSet<>();
        List<String> medWarnings = new ArrayList<>();
        List<String> urgentWarnings = new ArrayList<>();

        boolean level3Required = false;
        boolean level2Caution = false;

        WomensHealthStage stage = req.getStage() != null ? req.getStage() : WomensHealthStage.NONE;

        // 0. STANDARD AGE & LIFE-STAGE ELIGIBILITY VALIDATION
        if (req.getAge() != null && req.getAge() > 0) {
            int age = req.getAge();
            String ageBlockMsg = switch (stage) {
                case MENOPAUSE -> age < 40
                        ? "Menopause Care is intended for women aged 40 years and older. At age " + age + ", early/premature menopause requires evaluation by a gynecologist or endocrinologist before following an automated menopause diet."
                        : null;
                case PREGNANCY -> (age < 18 || age > 50)
                        ? "Pregnancy Care automated nutrition applies to ages 18–50. At age " + age + ", individualized obstetric and clinical dietitian supervision is required."
                        : null;
                case POSTPARTUM -> (age < 18 || age > 50)
                        ? "Postpartum Care automated nutrition applies to ages 18–50. At age " + age + ", specialist obstetric and pediatric nutrition guidance is required."
                        : null;
                case PCOS -> (age < 15 || age > 49)
                        ? "PCOS Care automated nutrition applies to reproductive ages 15–49. At age " + age + ", please consult a physician or endocrinologist for personalized care."
                        : null;
                case MENSTRUATION -> (age < 11 || age > 55)
                        ? "Menstruation Care automated nutrition applies to ages 11–55. At age " + age + ", please consult a gynecologist or physician to evaluate symptoms."
                        : null;
                default -> null;
            };
            if (ageBlockMsg != null) {
                level3Required = true;
                flags.add(SafetyFlagDTO.builder()
                        .code("AGE_ELIGIBILITY_CRITERIA_NOT_MET")
                        .severity("CRITICAL")
                        .category("MEDICAL_CONDITION")
                        .message(ageBlockMsg)
                        .actionTaken("Automated diet blocked; clinical evaluation recommended")
                        .build());
            }
        }

        // A. ALLERGY VALIDATION (Strict Exclusion + Synonyms)
        if (req.getAllergies() != null) {
            for (String allergy : req.getAllergies()) {
                if (allergy == null || allergy.isBlank() || "none".equalsIgnoreCase(allergy.trim())) continue;
                String clean = allergy.trim();
                expandAllergenTerms(clean, excludedTerms);
                flags.add(SafetyFlagDTO.builder()
                        .code("ALLERGY_EXCLUSION")
                        .severity("WARNING")
                        .category("ALLERGY")
                        .message("Declared allergy '" + clean + "' and its alternative/derived ingredients are strictly excluded from all meals.")
                        .actionTaken("Excluded " + clean + " and hidden derivatives")
                        .build());

                if (clean.toLowerCase(Locale.ROOT).contains("anaphyl") || clean.toLowerCase(Locale.ROOT).contains("severe")) {
                    level3Required = true;
                    flags.add(SafetyFlagDTO.builder()
                            .code("SEVERE_ALLERGY_ESCALATION")
                            .severity("CRITICAL")
                            .category("ALLERGY")
                            .message("Severe allergy declared: verify packaged labels and cross-contamination with an allergist/dietitian.")
                            .actionTaken("Escalated to Level 3 Professional Review")
                            .build());
                }
            }
        }

        // B. FOOD INTOLERANCE VALIDATION (Distinguished from diagnosed allergy)
        if (req.getIntolerances() != null) {
            for (String intol : req.getIntolerances()) {
                if (intol == null || intol.isBlank()) continue;
                String clean = intol.trim();
                expandAllergenTerms(clean, excludedTerms);
                flags.add(SafetyFlagDTO.builder()
                        .code("INTOLERANCE_ADAPTATION")
                        .severity("INFO")
                        .category("INTOLERANCE")
                        .message("Food intolerance ('" + clean + "') distinguished from IgE allergy; intolerant ingredients swapped for gentle alternatives.")
                        .actionTaken("Substituted " + clean + "-free alternatives")
                        .build());
            }
        }

        // User-declared avoided foods
        if (req.getAvoidedFoods() != null) {
            for (String avoided : req.getAvoidedFoods()) {
                if (avoided != null && !avoided.isBlank()) {
                    excludedTerms.add(avoided.trim().toLowerCase(Locale.ROOT));
                }
            }
        }

        // C. MEDICAL CONDITION VALIDATION
        List<String> conditions = req.getMedicalConditions() != null ? req.getMedicalConditions() : List.of();
        for (String cond : conditions) {
            if (cond == null || cond.isBlank() || "none".equalsIgnoreCase(cond.trim())) continue;
            String lc = cond.toLowerCase(Locale.ROOT);

            if (lc.contains("kidney") || lc.contains("renal")) {
                level3Required = true;
                flags.add(SafetyFlagDTO.builder()
                        .code("RENAL_SPECIALIST_REQUIRED")
                        .severity("CRITICAL")
                        .category("MEDICAL_CONDITION")
                        .message("Kidney disease requires individualized renal Medical Nutrition Therapy (protein, potassium, phosphorus, fluid limits).")
                        .actionTaken("Blocked automated diet; escalated to Level 3")
                        .build());
            }
            if (lc.contains("gestational diabetes") || (stage == WomensHealthStage.PREGNANCY && lc.contains("diabetes"))) {
                level3Required = true;
                flags.add(SafetyFlagDTO.builder()
                        .code("GDM_SPECIALIST_REQUIRED")
                        .severity("CRITICAL")
                        .category("MEDICAL_CONDITION")
                        .message("Gestational diabetes requires individualized carbohydrate distribution and obstetric dietitian monitoring.")
                        .actionTaken("Blocked automated diet; escalated to Level 3")
                        .build());
            } else if (lc.contains("diabetes")) {
                level2Caution = true;
                flags.add(SafetyFlagDTO.builder()
                        .code("DIABETES_GLYCEMIC_CONTROL")
                        .severity("WARNING")
                        .category("MEDICAL_CONDITION")
                        .message("Diabetes declared: prioritizing low-glycemic high-fibre meals and balanced carbohydrate distribution.")
                        .actionTaken("Applied glycemic-balanced meal filtering")
                        .build());
            }
            if (lc.contains("severe anemia") || lc.contains("severe anaemia")) {
                level3Required = true;
                flags.add(SafetyFlagDTO.builder()
                        .code("SEVERE_ANEMIA_ESCALATION")
                        .severity("CRITICAL")
                        .category("MEDICAL_CONDITION")
                        .message("Severe anaemia requires medical evaluation and physician-prescribed iron therapy rather than diet alone.")
                        .actionTaken("Escalated to Level 3 Professional Review")
                        .build());
            } else if (lc.contains("anemia") || lc.contains("anaemia") || lc.contains("iron")) {
                level2Caution = true;
                flags.add(SafetyFlagDTO.builder()
                        .code("IRON_DEFICIENCY_SUPPORT")
                        .severity("WARNING")
                        .category("MEDICAL_CONDITION")
                        .message("Anaemia / iron deficiency noted: prioritizing iron-rich foods paired with vitamin C and avoiding tea/coffee near meals.")
                        .actionTaken("Enabled iron-absorption optimization")
                        .build());
            }
            if (lc.contains("hypertension") || lc.contains("pre-eclampsia") || lc.contains("preeclampsia")) {
                if (stage == WomensHealthStage.PREGNANCY || lc.contains("pre-eclampsia")) {
                    level3Required = true;
                    urgentWarnings.add("Pregnancy hypertension / pre-eclampsia requires immediate obstetric supervision.");
                } else {
                    level2Caution = true;
                }
                flags.add(SafetyFlagDTO.builder()
                        .code("HYPERTENSION_SODIUM_CAUTION")
                        .severity(stage == WomensHealthStage.PREGNANCY ? "CRITICAL" : "WARNING")
                        .category("MEDICAL_CONDITION")
                        .message("Hypertension noted: restricting added salt, pickles, and high-sodium packaged foods.")
                        .actionTaken("Applied low-sodium meal constraints")
                        .build());
            }
            if (lc.contains("thyroid") || lc.contains("hypothyroid")) {
                level2Caution = true;
                flags.add(SafetyFlagDTO.builder()
                        .code("THYROID_NUTRITION_NOTE")
                        .severity("INFO")
                        .category("MEDICAL_CONDITION")
                        .message("Thyroid disorder noted: ensuring adequate iodine and selenium while avoiding raw excess goitrogens.")
                        .actionTaken("Adjusted thyroid-supportive meal selection")
                        .build());
            }
            if (lc.contains("osteoporosis")) {
                level2Caution = true;
                flags.add(SafetyFlagDTO.builder()
                        .code("BONE_MINERAL_PRIORITY")
                        .severity("INFO")
                        .category("MEDICAL_CONDITION")
                        .message("Osteoporosis risk noted: prioritizing calcium, vitamin D, and adequate protein.")
                        .actionTaken("Increased calcium and vitamin D target emphasis")
                        .build());
            }
        }

        // C2. LABORATORY & VITALS VALIDATION (BP, Blood Sugar, Haemoglobin & Priority Multi-Condition Rules)
        if (req.getBloodPressure() != null && !req.getBloodPressure().isBlank()) {
            String[] bpParts = req.getBloodPressure().trim().split("/");
            if (bpParts.length == 2) {
                try {
                    int systolic = Integer.parseInt(bpParts[0].replaceAll("[^0-9]", ""));
                    int diastolic = Integer.parseInt(bpParts[1].replaceAll("[^0-9]", ""));
                    if (systolic >= 140 || diastolic >= 90) {
                        if (stage == WomensHealthStage.PREGNANCY) {
                            level3Required = true;
                            urgentWarnings.add("Elevated pregnancy blood pressure (" + systolic + "/" + diastolic + " mmHg) requires immediate obstetric evaluation.");
                        } else {
                            level2Caution = true;
                        }
                        excludedTerms.addAll(List.of("pickle", "papad", "excess salt", "salted"));
                        flags.add(SafetyFlagDTO.builder()
                                .code("LAB_HIGH_BP")
                                .severity(stage == WomensHealthStage.PREGNANCY ? "CRITICAL" : "WARNING")
                                .category("MEDICAL_CONDITION")
                                .message("Elevated blood pressure (" + req.getBloodPressure().trim() + " mmHg) detected: applying sodium-restricted meal selection.")
                                .actionTaken("Prioritized low-sodium DASH/ICMR-aligned meals")
                                .build());
                    }
                } catch (NumberFormatException ignored) {}
            }
        }

        if (req.getBloodSugarMgDl() != null) {
            double sugar = req.getBloodSugarMgDl();
            if ((stage == WomensHealthStage.PREGNANCY && sugar >= 140.0) || sugar >= 180.0) {
                if (stage == WomensHealthStage.PREGNANCY) {
                    level3Required = true;
                    urgentWarnings.add("Elevated pregnancy blood glucose (" + sugar + " mg/dL) requires clinician/GDM dietetic supervision.");
                } else {
                    level2Caution = true;
                }
                excludedTerms.addAll(List.of("jaggery", "sugar", "sweet", "honey"));
                flags.add(SafetyFlagDTO.builder()
                        .code("LAB_ELEVATED_BLOOD_SUGAR")
                        .severity(stage == WomensHealthStage.PREGNANCY ? "CRITICAL" : "WARNING")
                        .category("MEDICAL_CONDITION")
                        .message("Elevated blood sugar (" + sugar + " mg/dL) noted: filtering high-glycemic added sugars.")
                        .actionTaken("Applied low-GI, high-fibre carbohydrate balancing")
                        .build());
            } else if (sugar >= 126.0) {
                level2Caution = true;
                flags.add(SafetyFlagDTO.builder()
                        .code("LAB_BORDERLINE_GLUCOSE")
                        .severity("INFO")
                        .category("MEDICAL_CONDITION")
                        .message("Blood glucose (" + sugar + " mg/dL) noted: prioritizing complex whole grains and balanced meal spacing.")
                        .actionTaken("Enabled glycemic balance priority")
                        .build());
            }
        }

        if (req.getHaemoglobinGdl() != null) {
            double hb = req.getHaemoglobinGdl();
            double cutoff = (stage == WomensHealthStage.PREGNANCY) ? 11.0 : 12.0;
            if (hb < 8.0) {
                level3Required = true;
                urgentWarnings.add("Severe anaemia (Haemoglobin " + hb + " g/dL) requires urgent medical evaluation and supervised therapy.");
                flags.add(SafetyFlagDTO.builder()
                        .code("LAB_SEVERE_ANEMIA")
                        .severity("CRITICAL")
                        .category("MEDICAL_CONDITION")
                        .message("Haemoglobin " + hb + " g/dL indicates severe anaemia.")
                        .actionTaken("Escalated to Level 3 Clinical Review")
                        .build());
            } else if (hb < cutoff) {
                level2Caution = true;
                flags.add(SafetyFlagDTO.builder()
                        .code("LAB_LOW_HAEMOGLOBIN")
                        .severity("WARNING")
                        .category("MEDICAL_CONDITION")
                        .message("Haemoglobin " + hb + " g/dL is below the reference threshold (" + cutoff + " g/dL): prioritizing iron + vitamin C rich foods.")
                        .actionTaken("Boosted dietary iron and absorption pairing")
                        .build());
            }
        }

        if (req.getDoctorInstructions() != null && !req.getDoctorInstructions().isBlank()) {
            flags.add(SafetyFlagDTO.builder()
                    .code("DOCTOR_INSTRUCTIONS_RECORDED")
                    .severity("INFO")
                    .category("MEDICAL_CONDITION")
                    .message("Doctor-provided instructions recorded: \"" + req.getDoctorInstructions().trim() + "\". Clinical guidance takes precedence over general meal suggestions.")
                    .actionTaken("Preserved clinician priority note")
                    .build());
        }

        // Priority-based multi-condition safety notice when 2+ conditions coexist
        if (req.getMedicalConditions() != null && req.getMedicalConditions().size() >= 2) {
            flags.add(SafetyFlagDTO.builder()
                    .code("MULTI_CONDITION_PRIORITY_ORDER")
                    .severity("INFO")
                    .category("MEDICAL_CONDITION")
                    .message("Multiple conditions detected: applying strict safety priority (1. Pregnancy/Allergy Safety -> 2. Renal/Cardiac/Glycemic -> 3. Anaemia/Thyroid -> 4. Ayurvedic Prakriti).")
                    .actionTaken("Enforced hierarchical medical safety filtering")
                    .build());
        }

        // D. MEDICATION VALIDATION (Never alter dosage/timing; flag interactions)
        if (req.getCurrentMedications() != null) {
            for (String med : req.getCurrentMedications()) {
                if (med == null || med.isBlank() || "none".equalsIgnoreCase(med.trim())) continue;
                String lm = med.toLowerCase(Locale.ROOT);
                level2Caution = true;

                if (lm.contains("levothyroxine") || lm.contains("thyroxine") || lm.contains("eltroxin")) {
                    String warn = "Levothyroxine: high-calcium foods, soy, and iron supplements can impair absorption if taken together. Keep medication timing as prescribed by your physician.";
                    medWarnings.add(warn);
                    flags.add(SafetyFlagDTO.builder().code("MED_THYROID_INTERACTION").severity("WARNING").category("MEDICATION").message(warn).actionTaken("Flagged for physician/pharmacist spacing guidance").build());
                } else if (lm.contains("warfarin") || lm.contains("anticoagulant")) {
                    String warn = "Warfarin / Anticoagulant: maintain consistent daily Vitamin K intake (e.g., spinach, leafy greens); do not make sudden dietary swings without clinician review.";
                    medWarnings.add(warn);
                    flags.add(SafetyFlagDTO.builder().code("MED_WARFARIN_VITK").severity("WARNING").category("MEDICATION").message(warn).actionTaken("Flagged for anticoagulation clinic consistency").build());
                } else if (lm.contains("metformin")) {
                    String warn = "Metformin: long-term use may reduce Vitamin B12 absorption; ensure regular B12 monitoring with your doctor.";
                    medWarnings.add(warn);
                    flags.add(SafetyFlagDTO.builder().code("MED_METFORMIN_B12").severity("INFO").category("MEDICATION").message(warn).actionTaken("Highlighted Vitamin B12 intake").build());
                } else {
                    String warn = "Medication declared ('" + med.trim() + "'): review any concentrated herbs or supplements with your prescribing clinician.";
                    medWarnings.add(warn);
                    flags.add(SafetyFlagDTO.builder().code("MED_GENERAL_REVIEW").severity("INFO").category("MEDICATION").message(warn).actionTaken("Flagged for professional review").build());
                }
            }
        }

        // E & F. PREGNANCY, POSTPARTUM, MENSTRUATION & AYURVEDIC SAFETY
        if (stage == WomensHealthStage.PREGNANCY) {
            excludedTerms.addAll(List.of("raw egg", "unpasteurized", "high-mercury fish", "swordfish", "king mackerel", "ashwagandha", "shatavari", "aloe vera", "detox"));
            if (Boolean.TRUE.equals(req.getMultiplePregnancy())) {
                level3Required = true;
                flags.add(SafetyFlagDTO.builder()
                        .code("MULTIPLE_PREGNANCY_SPECIALIST")
                        .severity("CRITICAL")
                        .category("PREGNANCY_SAFETY")
                        .message("Multiple pregnancy requires specialist obstetric nutrition monitoring.")
                        .actionTaken("Escalated to Level 3 Professional Review")
                        .build());
            }
            flags.add(SafetyFlagDTO.builder()
                    .code("PREGNANCY_FOOD_SAFETY")
                    .severity("INFO")
                    .category("PREGNANCY_SAFETY")
                    .message("Excluded unpasteurized dairy, undercooked eggs/meat, high-mercury fish, fasting, and unapproved herbal preparations.")
                    .actionTaken("Applied prenatal food safety filter")
                    .build());
        }

        if (stage == WomensHealthStage.POSTPARTUM) {
            excludedTerms.addAll(List.of("high-mercury fish", "unapproved herbal"));
            if (req.getRecoveryComplications() != null && !req.getRecoveryComplications().isBlank()) {
                level3Required = true;
                urgentWarnings.add("Postpartum recovery complications reported: consult your obstetrician before following an automated nutrition plan.");
            }
            if (Boolean.TRUE.equals(req.getBloodLossOrAnemiaHistory())) {
                level2Caution = true;
            }
        }

        if (stage == WomensHealthStage.MENSTRUATION && "Heavy".equalsIgnoreCase(req.getFlowLevel()) && "Severe".equalsIgnoreCase(req.getCrampsSeverity())) {
            level2Caution = true;
            urgentWarnings.add("Heavy menstrual bleeding with severe pain or dizziness warrants gynecological evaluation for anaemia or underlying causes.");
        }

        String escalationLevel = level3Required
                ? "LEVEL_3_PROFESSIONAL_REVIEW"
                : level2Caution ? "LEVEL_2_CAUTION" : "LEVEL_1_STANDARD";

        String bannerTitle = switch (escalationLevel) {
            case "LEVEL_3_PROFESSIONAL_REVIEW" -> "Level 3 — Professional Medical & Dietetic Review Required";
            case "LEVEL_2_CAUTION" -> "Level 2 — Caution & Clinical Coordination Recommended";
            default -> "Level 1 — Standard Personalized Guidance";
        };

        String explanation = switch (escalationLevel) {
            case "LEVEL_3_PROFESSIONAL_REVIEW" ->
                    "High-risk clinical conditions were detected. Automated therapeutic meal generation is paused so a qualified physician or registered dietitian can tailor your nutrition safely.";
            case "LEVEL_2_CAUTION" ->
                    "Your plan has been safety-filtered for declared allergies, intolerances, and medical notes. Review flagged medication or symptom items with your healthcare provider.";
            default ->
                    "No high-risk clinical contraindications identified. All meals are checked against your declared dietary preferences and safety profile.";
        };

        return MedicalSafetyReportDTO.builder()
                .escalationLevel(escalationLevel)
                .dietGenerationBlocked(level3Required)
                .requiresClinicianReview(level3Required || level2Caution)
                .escalationBannerTitle(bannerTitle)
                .escalationExplanation(explanation)
                .urgentCareWarnings(urgentWarnings)
                .excludedAllergensAndFoods(new ArrayList<>(excludedTerms))
                .medicationInteractionWarnings(medWarnings)
                .flags(flags)
                .build();
    }

    public boolean isMealSafe(List<String> ingredients, Set<String> excludedTerms) {
        if (ingredients == null || ingredients.isEmpty()) return false; // Flag incomplete ingredient info!
        if (excludedTerms == null || excludedTerms.isEmpty()) return true;
        for (String ing : ingredients) {
            if (ing == null) continue;
            String li = ing.toLowerCase(Locale.ROOT);
            for (String ex : excludedTerms) {
                if (li.contains(ex)) {
                    return false;
                }
            }
        }
        return true;
    }

    private void expandAllergenTerms(String input, Set<String> excludedTerms) {
        String lower = input.toLowerCase(Locale.ROOT);
        excludedTerms.add(lower);
        for (Map.Entry<String, List<String>> entry : ALLERGEN_SYNONYMS.entrySet()) {
            if (lower.contains(entry.getKey())) {
                excludedTerms.addAll(entry.getValue());
            }
        }
    }
}
