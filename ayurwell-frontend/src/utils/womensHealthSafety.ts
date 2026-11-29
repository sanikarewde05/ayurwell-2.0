// ============================================================================
// AYURWELL WOMEN'S HEALTH MODULE - CENTRALIZED SAFETY & VALIDATION ENGINE
// Mandated by Section 8: Health Safety and Validation Engine
// ============================================================================

import type { EvidenceClassification } from '../data/womensHealthData';

export type AlertSeverity = 'CRITICAL_ESCALATION' | 'RESTRICTION' | 'ALLERGY_ALERT' | 'CLINICAL_NOTICE' | 'SAFE';

export interface SafetyValidationResult {
  hasCriticalAlerts: boolean;
  alerts: SafetyAlertItem[];
  filteredFoodsToAvoid: string[];
  safeAlternativeRecommendations: string[];
}

export interface SafetyAlertItem {
  id: string;
  severity: AlertSeverity;
  category: 'ALLERGY' | 'PREGNANCY_SAFETY' | 'POSTPARTUM_SAFETY' | 'MEDICATION_INTERACTION' | 'SUPPLEMENT_SAFETY' | 'MEDICAL_ESCALATION';
  title: string;
  message: string;
  actionRequired: string;
  supportingSource: string;
  evidenceClassification: EvidenceClassification;
  lastReviewedDate: string;
}

export interface MedicalEscalationRule {
  symptomKeywords: string[];
  stageApplicable: string;
  title: string;
  clinicalReasoning: string;
  immediateAction: string;
  emergencyLevel: 'URGENT_EMERGENCY' | 'PROMPT_CONSULTATION';
}

// 1. Defined Medical Escalation (Red-Flag) Rules
export const MEDICAL_ESCALATION_RULES: MedicalEscalationRule[] = [
  {
    symptomKeywords: ['heavy bleeding', 'flooding', 'soaked pad', 'clots', 'hemorrhage'],
    stageApplicable: 'MENSTRUATION',
    title: 'Excessive Menstrual Hemorrhage Warning',
    clinicalReasoning: 'Soaking through one or more menstrual pads or tampons every hour for two or more consecutive hours, or passing blood clots larger than a quarter, indicates abnormal uterine bleeding that warrants prompt clinical evaluation to exclude underlying fibroids, polyps, or acute anemia.',
    immediateAction: 'Seek urgent clinical medical care. Rest quietly with legs elevated, hydrate with electrolytes, and do not attempt to self-treat with home remedies or herbal preparations.',
    emergencyLevel: 'URGENT_EMERGENCY',
  },
  {
    symptomKeywords: ['severe pelvic pain', 'sharp pain', 'fainting', 'collapse'],
    stageApplicable: 'ANY',
    title: 'Severe Acute Pelvic Pain Alert',
    clinicalReasoning: 'Sudden, severe, or sharp unilateral or lower abdominal pain may indicate acute pelvic conditions such as ovarian torsion, ruptured cyst, pelvic inflammatory disease (PID), or ectopic pregnancy.',
    immediateAction: 'Contact emergency medical services or visit the nearest emergency department immediately for clinical physical examination and pelvic ultrasound.',
    emergencyLevel: 'URGENT_EMERGENCY',
  },
  {
    symptomKeywords: ['vaginal bleeding', 'spotting', 'cramping', 'fluid leak', 'blurred vision', 'swelling face', 'fever', 'reduced movement'],
    stageApplicable: 'PREGNANCY',
    title: 'Obstetric Urgent Care Warning',
    clinicalReasoning: 'Vaginal bleeding, persistent leakage of fluid, severe frontal headache, sudden facial or hand edema, visual disturbances (scotoma), or noticeable reduction in fetal movements are clinical danger signs during pregnancy (potential signs of preeclampsia, placental complications, or preterm labor).',
    immediateAction: 'Contact your obstetrician or hospital maternity emergency unit immediately. Do not wait for a scheduled prenatal appointment.',
    emergencyLevel: 'URGENT_EMERGENCY',
  },
  {
    symptomKeywords: ['fever', 'chills', 'foul smelling', 'heavy bleeding', 'calf pain', 'severe depression', 'harm'],
    stageApplicable: 'POSTPARTUM',
    title: 'Postpartum Maternal Warning Signs',
    clinicalReasoning: 'Maternal fever (>100.4°F/38°C), foul-smelling lochia discharge, severe unilateral calf pain or swelling (deep vein thrombosis risk), or sudden onset of uncontrollable anxiety/depression are clinical signs requiring immediate medical assessment.',
    immediateAction: 'Contact your obstetrician, midwife, or emergency healthcare provider immediately.',
    emergencyLevel: 'URGENT_EMERGENCY',
  },
  {
    symptomKeywords: ['bleeding', 'spotting', 'discharge'],
    stageApplicable: 'MENOPAUSE',
    title: 'Postmenopausal Bleeding Clinical Alert',
    clinicalReasoning: 'Any unexpected vaginal bleeding or staining that occurs 12 months or more after your final menstrual period is considered postmenopausal bleeding and requires formal gynecological evaluation to evaluate endometrial thickness and rule out endometrial hyperplasia or malignancy.',
    immediateAction: 'Schedule a prompt consultation with a qualified gynecologist for clinical assessment and transvaginal ultrasonography.',
    emergencyLevel: 'PROMPT_CONSULTATION',
  },
];

// 2. Pregnancy Food Safety Blacklist (Strictly Applied)
export interface PregnancyRestrictionItem {
  foodOrCategory: string;
  reason: string;
  food: string;
  risk: string;
  safeAlternative: string;
}

export const PREGNANCY_STRICT_RESTRICTIONS: PregnancyRestrictionItem[] = [
  {
    foodOrCategory: 'Raw, Undercooked, or Runny Eggs',
    reason: 'Risk of Salmonella infection leading to severe maternal dehydration and fever.',
    food: 'Raw, Undercooked Eggs',
    risk: 'Salmonella infection & maternal fever',
    safeAlternative: 'Hard-boiled eggs or thoroughly cooked paneer',
  },
  {
    foodOrCategory: 'Unpasteurized Milk, Soft Cheeses (e.g., raw Brie, Camembert, Feta)',
    reason: 'High susceptibility to Listeria monocytogenes, which can cross the placenta and cause miscarriage or fetal infection.',
    food: 'Unpasteurized Dairy / Soft Cheeses',
    risk: 'Listeria monocytogenes crossing placenta',
    safeAlternative: 'Boiled pasteurized A2 cow milk, well-cooked fresh paneer',
  },
  {
    foodOrCategory: 'Raw Sprouts (Alfalfa, Clover, Radish, Raw Moong Sprouts)',
    reason: 'Warm, humid sprouting conditions harbor bacteria like E. coli and Salmonella that cannot be completely washed away without thorough cooking.',
    food: 'Raw Sprouts',
    risk: 'Bacterial contamination (E. coli & Salmonella)',
    safeAlternative: 'Steamed or sautéed sprout usal / cooked moong dal',
  },
  {
    foodOrCategory: 'Raw / Unripe Papaya & Excessive Pineapple',
    reason: 'Unripe papaya contains concentrated latex and papain enzymes that can stimulate uterine smooth muscle contractions; pineapple contains high levels of bromelain.',
    food: 'Unripe Papaya & Excessive Pineapple',
    risk: 'Uterine smooth muscle contractions from latex/bromelain',
    safeAlternative: 'Ripe sweet mango, pomegranate (Dadima), sweet apples',
  },
  {
    foodOrCategory: 'High-Mercury Apex Predator Fish (Shark, Swordfish, King Mackerel)',
    reason: 'Methylmercury accumulation is toxic to developing fetal central nervous system and brain tissue.',
    food: 'High-Mercury Predator Fish',
    risk: 'Neurotoxic methylmercury accumulation',
    safeAlternative: 'Plant omega-3 from soaked chia seeds, walnuts, or mild freshwater fish',
  },
  {
    foodOrCategory: 'Excessive Caffeine (> 200 mg per day / > 2 small cups)',
    reason: 'Crosses the placental barrier freely; excess caffeine is associated with fetal growth restriction and low birth weight.',
    food: 'Excessive Caffeine (>200 mg/day)',
    risk: 'Fetal growth restriction and sleep disruption',
    safeAlternative: 'Warm CCF tea (Coriander-Cumin-Fennel) or saffron almond milk',
  },
];

// 3. Centralized Validation Function
export function validateWomensHealthSafety(
  paramsOrProfile?: any,
  stage?: string,
  _ignoredFoods?: any[],
  symptoms?: string[]
): SafetyValidationResult {
  const alerts: SafetyAlertItem[] = [];
  const filteredFoodsToAvoid: string[] = [];
  const safeAlternatives: string[] = [];

  let journey = 'MENSTRUATION';
  let declaredAllergies: string[] = [];
  let diagnosedConditions: string[] = [];
  let userSymptoms: string[] = [];
  let pregnancyTrimester: number | undefined;
  let isBreastfeeding: boolean | undefined;

  if (paramsOrProfile && typeof paramsOrProfile === 'object' && 'journey' in paramsOrProfile) {
    journey = paramsOrProfile.journey || 'MENSTRUATION';
    declaredAllergies = paramsOrProfile.declaredAllergies || [];
    diagnosedConditions = paramsOrProfile.diagnosedConditions || [];
    userSymptoms = paramsOrProfile.userSymptoms || [];
    pregnancyTrimester = paramsOrProfile.pregnancyTrimester;
    isBreastfeeding = paramsOrProfile.isBreastfeeding;
  } else {
    journey = stage || paramsOrProfile?.stage || 'MENSTRUATION';
    declaredAllergies = paramsOrProfile?.allergies || [];
    diagnosedConditions = paramsOrProfile?.medicalConditions || [];
    userSymptoms = symptoms || paramsOrProfile?.symptoms || [];
    pregnancyTrimester = paramsOrProfile?.trimester || paramsOrProfile?.pregnancyTrimester;
    isBreastfeeding = paramsOrProfile?.isBreastfeeding;
  }

  // A. Check Medical Escalation Symptoms
  MEDICAL_ESCALATION_RULES.forEach((rule) => {
    if (rule.stageApplicable === 'ANY' || rule.stageApplicable === journey) {
      const matched = userSymptoms.some((userSym) =>
        rule.symptomKeywords.some((keyword) =>
          userSym.toLowerCase().includes(keyword.toLowerCase())
        )
      );

      if (matched) {
        alerts.push({
          id: `escalate_${rule.stageApplicable}_${Date.now()}`,
          severity: 'CRITICAL_ESCALATION',
          category: 'MEDICAL_ESCALATION',
          title: rule.title,
          message: `${rule.clinicalReasoning} ${rule.immediateAction}`,
          actionRequired: rule.immediateAction,
          supportingSource: 'ACOG / RCOG / WHO Clinical Practice Guidelines',
          evidenceClassification: 'Requires professional review',
          lastReviewedDate: '2024-04-01',
        });
      }
    }
  });

  // B. Pregnancy Safety Engine
  if (journey === 'PREGNANCY') {
    PREGNANCY_STRICT_RESTRICTIONS.forEach((item, idx) => {
      filteredFoodsToAvoid.push(item.foodOrCategory);
      alerts.push({
        id: `preg_safety_${idx}`,
        severity: 'RESTRICTION',
        category: 'PREGNANCY_SAFETY',
        title: `Pregnancy Precaution: Avoid ${item.foodOrCategory}`,
        message: item.reason,
        actionRequired: 'Ensure all food is fully cooked, milk is pasteurized, and avoid raw preparations.',
        supportingSource: 'WHO & ICMR-NIN 2024 Antenatal Food Safety Guidelines',
        evidenceClassification: 'Official nutrition guidance',
        lastReviewedDate: '2024-05-07',
      });
    });

    alerts.push({
      id: 'preg_supp_notice',
      severity: 'CLINICAL_NOTICE',
      category: 'SUPPLEMENT_SAFETY',
      title: 'Prenatal Supplementation Protocol',
      message: 'Iron (minimum 27 mg) and Folic Acid (400–500 mcg) supplementation during pregnancy must be initiated and monitored by your treating obstetrician/gynecologist. AyurWell never independently prescribes medicinal supplement dosages.',
      actionRequired: 'Discuss your blood panel (CBC, ferritin, thyroid, HbA1c) with your doctor.',
      supportingSource: 'WHO Antenatal Care Recommendations for a Positive Pregnancy Experience',
      evidenceClassification: 'Official nutrition guidance',
      lastReviewedDate: '2024-03-01',
    });

    if (pregnancyTrimester) {
      alerts.push({
        id: `preg_trimester_${pregnancyTrimester}_notice`,
        severity: 'CLINICAL_NOTICE',
        category: 'PREGNANCY_SAFETY',
        title: `Trimester ${pregnancyTrimester} Nutritional Focus`,
        message: pregnancyTrimester === 1
          ? 'First trimester focus: Folate, gentle hydration, small frequent light meals to manage morning sickness and organogenesis.'
          : pregnancyTrimester === 2
          ? 'Second trimester focus: Calcium (1000 mg/day), iron bioavailability, steady protein accretion, and fetal skeletal growth.'
          : 'Third trimester focus: Dense micronutrients, optimal hydration, digestive comfort, and maternal energy reserves.',
        actionRequired: 'Ensure regular antenatal checkups and maternal ultrasound scans as advised by your doctor.',
        supportingSource: 'ICMR-NIN 2024 / WHO Antenatal Guidelines',
        evidenceClassification: 'Official nutrition guidance',
        lastReviewedDate: '2024-05-07',
      });
    }
  }

  // C. Postpartum Safety Engine
  if (journey === 'POSTPARTUM') {
    if (isBreastfeeding) {
      alerts.push({
        id: 'postpartum_nursing_energy',
        severity: 'CLINICAL_NOTICE',
        category: 'POSTPARTUM_SAFETY',
        title: 'Nutritional Support for Lactation',
        message: 'Lactation requires an additional estimated 450–500 kcal and 15–18g of high-quality protein daily, along with at least 2.5–3.0 liters of warm fluids to maintain milk volume and maternal energy.',
        actionRequired: 'Prioritize nutrient-dense warm meals (dal khichdi, ragi, milk, daliya); avoid calorie-restrictive weight-loss diets.',
        supportingSource: 'ICMR-NIN 2024 Dietary Guidelines for Lactating Mothers',
        evidenceClassification: 'Official nutrition guidance',
        lastReviewedDate: '2024-05-07',
      });
    }

    alerts.push({
      id: 'postpartum_recovery_caution',
      severity: 'RESTRICTION',
      category: 'POSTPARTUM_SAFETY',
      title: 'Gentle Digestive Rehabilitation',
      message: 'Following delivery, maternal digestive fire is naturally sensitive. Avoid cold refrigerated water, heavy deep-fried oily foods, and gas-producing raw cabbage/beans for the initial 4–6 weeks.',
      actionRequired: 'Favor warm, freshly cooked soft foods tempered with mild digestive carminatives (cumin, ajwain, fennel).',
      supportingSource: 'WHO Postnatal Care 2022 & Traditional Sutika Paricharya Principles',
      evidenceClassification: 'Traditional Ayurvedic guidance',
      lastReviewedDate: '2024-03-30',
    });
  }

  // D. Allergy Checking Engine
  declaredAllergies.forEach((allergy, aIdx) => {
    const aLower = allergy.toLowerCase();
    filteredFoodsToAvoid.push(`Allergen: ${allergy}`);

    if (aLower.includes('dairy') || aLower.includes('milk') || aLower.includes('lactose')) {
      safeAlternatives.push('Replace dairy milk with calcium-fortified plant milk, tofu, or sesame seed milk.');
      safeAlternatives.push('Substitute paneer with firm soybean tofu.');
    } else if (aLower.includes('nut') || aLower.includes('peanut')) {
      safeAlternatives.push('Replace tree nuts with roasted pumpkin seeds, sunflower seeds, or roasted makhana.');
    } else if (aLower.includes('gluten') || aLower.includes('wheat')) {
      safeAlternatives.push('Replace whole wheat rotis with 100% naturally gluten-free millets: Ragi, Jowar, or Bajra.');
    } else if (aLower.includes('soy')) {
      safeAlternatives.push('Replace edamame and tofu with yellow split moong dal, black chana, and sprouted horsegram.');
    }

    alerts.push({
      id: `allergy_rule_${aIdx}`,
      severity: 'ALLERGY_ALERT',
      category: 'ALLERGY',
      title: `Declared Food Allergy: ${allergy}`,
      message: `All meal plans and ingredient recommendations strictly exclude ${allergy} and its derived food fractions to prevent allergic reactions.`,
      actionRequired: 'Review detailed ingredient tags on all prepared recipes.',
      supportingSource: 'Clinical Allergy Safety Standards',
      evidenceClassification: 'Strong guideline support',
      lastReviewedDate: '2024-01-01',
    });
  });

  // E. Medical Conditions Engine
  diagnosedConditions.forEach((cond, cIdx) => {
    const cLower = cond.toLowerCase();
    if (cLower.includes('diabetes') || cLower.includes('gestational diabetes') || cLower.includes('insulin')) {
      filteredFoodsToAvoid.push('Refined sugar, sweetened juices, high-GI jaggery sweets');
      safeAlternatives.push('Emphasize whole barley (Jav), fenugreek (methi) seeds, and bitter gourd to stabilize postprandial glucose.');
      alerts.push({
        id: `cond_diabetes_${cIdx}`,
        severity: 'RESTRICTION',
        category: 'MEDICATION_INTERACTION',
        title: 'Glycemic Management Precaution',
        message: 'Dietary carbohydrate distribution is calibrated to lower glycemic impact. Jaggery and sweet fruit purees are replaced with whole grains and soluble fibre.',
        actionRequired: 'Follow your physician’s blood glucose self-monitoring timetable.',
        supportingSource: 'ICMR-NIN 2024 & Monash PCOS 2023 Guidelines',
        evidenceClassification: 'Strong guideline support',
        lastReviewedDate: '2024-05-01',
      });
    }

    if (cLower.includes('thyroid') || cLower.includes('hypothyroid')) {
      alerts.push({
        id: `cond_thyroid_${cIdx}`,
        severity: 'CLINICAL_NOTICE',
        category: 'MEDICATION_INTERACTION',
        title: 'Thyroid Medication Timing Precaution',
        message: 'If you take synthetic thyroid hormone (Levothyroxine/Thyronorm), take it with plain water first thing in the morning on an empty stomach. Wait at least 4 hours before consuming calcium-rich dairy, iron supplements, or concentrated soy, as they significantly inhibit thyroxine absorption.',
        actionRequired: 'Maintain a 4-hour window between morning thyroid medicine and high-calcium / high-iron foods.',
        supportingSource: 'Endocrine Society Clinical Practice Guidelines',
        evidenceClassification: 'Strong guideline support',
        lastReviewedDate: '2024-02-15',
      });
    }

    if (cLower.includes('hypertension') || cLower.includes('blood pressure')) {
      filteredFoodsToAvoid.push('Commercial pickles with high salt, papad, processed salty snacks');
      safeAlternatives.push('Season with mild herbs, lemon juice, and potassium-rich coconut water and bottle gourd.');
    }
  });

  const hasCriticalAlerts = alerts.some((a) => a.severity === 'CRITICAL_ESCALATION');

  return {
    hasCriticalAlerts,
    alerts,
    filteredFoodsToAvoid: Array.from(new Set(filteredFoodsToAvoid)),
    safeAlternativeRecommendations: Array.from(new Set(safeAlternatives)),
  };
}
