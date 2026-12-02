// ============================================================================
// AYURWELL DISEASE DIET SAFETY & CLINICAL VALIDATION ENGINE
// Mandated by Section 8: Health Safety and Validation Engine
// ============================================================================

import type { EvidenceClassification } from '../data/diseaseDietData';

export type AlertSeverity =
  | 'CRITICAL_ESCALATION'
  | 'RESTRICTION'
  | 'ALLERGY_ALERT'
  | 'CLINICAL_NOTICE'
  | 'SAFE';

export interface SafetyAlertItem {
  id: string;
  severity: AlertSeverity;
  category:
    | 'RENAL_SAFETY'
    | 'MEDICATION_INTERACTION'
    | 'ALLERGY'
    | 'HYPOGLYCEMIA_PREVENTION'
    | 'POTASSIUM_RESTRICTION'
    | 'CLINICAL_DISCLAIMER'
    | 'ALARM_SYMPTOMS';
  title: string;
  message: string;
  actionRequired: string;
  supportingSource: string;
  evidenceClassification: EvidenceClassification;
  lastReviewedDate: string;
}

export interface DiseaseSafetyValidationInput {
  targetDisease: string;
  subCondition?: string;
  allergies?: string[];
  currentMedications?: string[];
  knownIntolerances?: string[];
  hasKidneyDisease?: boolean;
  labValues?: Record<string, string | number>;
  symptomsReported?: string[];
}

export interface DiseaseSafetyValidationResult {
  hasCriticalAlerts: boolean;
  alerts: SafetyAlertItem[];
  filteredFoodsToAvoid: string[];
  safeAlternativeRecommendations: string[];
  redFlagEscalations: string[];
}

export function validateDiseaseDietSafety(input: DiseaseSafetyValidationInput): DiseaseSafetyValidationResult {
  const alerts: SafetyAlertItem[] = [];
  const filteredFoodsToAvoid: string[] = [];
  const safeAlternatives: string[] = [];
  const redFlagEscalations: string[] = [];

  const disease = (input.targetDisease || '').toLowerCase();
  const sub = (input.subCondition || '').toLowerCase();
  const meds = (input.currentMedications || []).map((m) => m.toLowerCase());
  const allergies = (input.allergies || [])
    .filter((a) => a && a.trim().toLowerCase() !== 'none')
    .map((a) => a.toLowerCase());
  const intolerances = (input.knownIntolerances || []).map((i) => i.toLowerCase());

  // 1. Mandatory Clinical Disclaimer Notice
  alerts.push({
    id: 'med-disclaimer',
    severity: 'CLINICAL_NOTICE',
    category: 'CLINICAL_DISCLAIMER',
    title: 'Supportive Integrative Nutrition Protocol',
    message:
      'This personalized Ayurvedic nutrition plan is intended to support wellness and dietary health alongside standard clinical care. It is not an alternative to medical consultation, prescription pharmacology, or emergency care.',
    actionRequired: 'Continue all prescribed medications as advised by your physician. Discuss significant dietary modifications with your healthcare team.',
    supportingSource: 'ICMR-NIN 2024 Dietary Guidelines for Indians',
    evidenceClassification: 'Official nutrition guidance',
    lastReviewedDate: '2024-05-15',
  });

  // Pathway specific checks
  if (disease.includes('thyroid') && sub.includes('hyper')) {
    alerts.push({
      id: 'hyperthyroid-iodine-restriction',
      severity: 'RESTRICTION',
      category: 'CLINICAL_DISCLAIMER',
      title: 'Dietary Iodine Restriction (Hyperthyroidism Pathway)',
      message: 'In hyperthyroidism or Graves disease, excessive iodine intake stimulates glandular thyroxine overproduction.',
      actionRequired: 'Strictly avoid kelp, seaweed, and high-iodine supplements. Use non-iodized or moderately seasoned foods.',
      supportingSource: 'American Thyroid Association Guidelines',
      evidenceClassification: 'Strong guideline support',
      lastReviewedDate: '2024-02-10',
    });
    filteredFoodsToAvoid.push('Kelp / Seaweed supplements', 'Excessive iodized salt concentrates');
  }

  // 2. Renal Safety & Kidney Disease Check
  if (input.hasKidneyDisease) {
    alerts.push({
      id: 'renal-ckd-critical',
      severity: 'CRITICAL_ESCALATION',
      category: 'RENAL_SAFETY',
      title: 'Chronic Kidney Disease (CKD) Renal Restriction Active',
      message:
        'Patient reports renal impairment or Chronic Kidney Disease. In impaired renal clearance, potassium retention can cause life-threatening cardiac arrhythmias, and excessive dietary protein increases blood urea nitrogen (BUN).',
      actionRequired:
        'STRICT RESTRICTION: Exclude tender coconut water, potassium-based salt substitutes, high-potassium fruit juices, and high-protein powder loading. Potassium and protein allowances must be tailored under direct nephrology supervision.',
      supportingSource: 'KDIGO 2024 Clinical Practice Guideline for the Management of CKD',
      evidenceClassification: 'Strong guideline support',
      lastReviewedDate: '2024-03-12',
    });
    filteredFoodsToAvoid.push(
      'Tender Coconut Water',
      'High-potassium salt substitutes (Lona / Low Sodium salts)',
      'Concentrated fruit juices',
      'Excessive pulses (> 2 servings/day without leaching)',
      'Spinach / Palak soups without boiling water discard'
    );
    safeAlternatives.push(
      'Leached and double-boiled gourd vegetables (Lauki, Turai)',
      'Aged white rice preparations in measured portions',
      'Fresh lemon juice and roasted cumin for flavor'
    );
  }

  // 3. Drug-Nutrient Interactions
  for (const med of meds) {
    // Levothyroxine / Thyronorm
    if (med.includes('levothyroxine') || med.includes('thyronorm') || med.includes('eltroxin') || med.includes('euthyrox')) {
      alerts.push({
        id: 'drug-levothyroxine',
        severity: 'RESTRICTION',
        category: 'MEDICATION_INTERACTION',
        title: 'Levothyroxine 4-Hour Chelation Window Rule',
        message:
          'Levothyroxine absorption in the duodenum is severely impeded by dietary calcium (dairy / fortified foods), elemental iron, soy isoflavones, and concentrated dietary fiber.',
        actionRequired:
          'Take Levothyroxine first thing in the morning with plain water. Maintain a strict minimum 4-HOUR separation before consuming dairy calcium, iron-rich meals, or soy products.',
        supportingSource: 'American Thyroid Association (ATA) Guidelines 2024',
        evidenceClassification: 'Strong guideline support',
        lastReviewedDate: '2024-02-10',
      });
      safeAlternatives.push('Take morning medication 45 minutes before black tea or fruit; schedule calcium/iron meals for lunch or dinner.');
    }

    // Insulin & Sulfonylureas (Hypoglycemia precaution)
    if (
      med.includes('insulin') ||
      med.includes('glimepiride') ||
      med.includes('gliclazide') ||
      med.includes('glibenclamide') ||
      med.includes('sulfonylurea')
    ) {
      alerts.push({
        id: 'drug-hypoglycemia',
        severity: 'CRITICAL_ESCALATION',
        category: 'HYPOGLYCEMIA_PREVENTION',
        title: 'Insulin / Secretagogue Hypoglycemia Precautions',
        message:
          'Adopting low-glycemic or reduced-carbohydrate meal plans while taking insulin or secretagogues carries risk of acute hypoglycemia if meal timing is skipped or carbohydrates are excessively curtailed.',
        actionRequired:
          'DO NOT skip planned meals. Keep 15 grams of fast-acting glucose (glucose tablets / fruit juice) immediately accessible. Monitor capillary blood glucose before and 2 hours after meals.',
        supportingSource: 'ADA Standards of Care in Diabetes 2024',
        evidenceClassification: 'Strong guideline support',
        lastReviewedDate: '2024-01-01',
      });
    }

    // ACE Inhibitors / ARBs / Potassium-Sparing Diuretics
    if (
      med.includes('ramipril') ||
      med.includes('enalapril') ||
      med.includes('lisinopril') ||
      med.includes('losartan') ||
      med.includes('telmisartan') ||
      med.includes('valsartan') ||
      med.includes('spironolactone') ||
      med.includes('amiloride')
    ) {
      alerts.push({
        id: 'drug-potassium-sparing',
        severity: 'RESTRICTION',
        category: 'POTASSIUM_RESTRICTION',
        title: 'RAAS Inhibitor & Potassium Sparing Precaution',
        message:
          'ACE inhibitors, ARBs, and spironolactone inhibit aldosterone, diminishing urinary potassium excretion.',
        actionRequired:
          'Do NOT consume commercial potassium-based salt substitutes. Limit daily tender coconut water to no more than 1 glass and monitor serum electrolytes routinely.',
        supportingSource: 'AHA/ACC Hypertension Clinical Practice Guidelines 2023',
        evidenceClassification: 'Strong guideline support',
        lastReviewedDate: '2023-11-15',
      });
      filteredFoodsToAvoid.push('Potassium chloride salt substitutes', 'Excessive tender coconut water (> 250 ml/day)');
    }

    // Blood Thinners (Warfarin / Acenocoumarol)
    if (med.includes('warfarin') || med.includes('coumadin') || med.includes('acenocoumarol')) {
      alerts.push({
        id: 'drug-warfarin-vitk',
        severity: 'RESTRICTION',
        category: 'MEDICATION_INTERACTION',
        title: 'Vitamin K Consistency Precaution (Anticoagulant)',
        message:
          'Sudden drastic increases or decreases in green leafy vegetables high in Vitamin K (spinach, methi, moringa) can destabilize INR levels and alter anticoagulant efficacy.',
        actionRequired:
          'Maintain a consistent day-to-day intake of green vegetables. Do not suddenly double green salad intake without consulting your physician for INR monitoring.',
        supportingSource: 'AHA Cardiovascular Clinical Guidelines',
        evidenceClassification: 'Strong guideline support',
        lastReviewedDate: '2023-10-15',
      });
    }
  }

  // 4. Allergy & Intolerance Screening
  const allAvoidedItems = [...allergies, ...intolerances];
  if (allAvoidedItems.length > 0) {
    alerts.push({
      id: 'allergy-exclusion',
      severity: 'ALLERGY_ALERT',
      category: 'ALLERGY',
      title: 'Personalized Allergen & Intolerance Screen Active',
      message: `The meal recommendation engine has filtered all recipes to exclude declared intolerances: ${allAvoidedItems.join(', ')}.`,
      actionRequired:
        'Always check food labels and culinary restaurant preparations for cross-contamination with nuts, dairy, or gluten.',
      supportingSource: 'FSSAI Food Safety and Standards Regulations',
      evidenceClassification: 'Official nutrition guidance',
      lastReviewedDate: '2024-01-10',
    });

    if (allAvoidedItems.some((a) => a.includes('dairy') || a.includes('lactose') || a.includes('milk'))) {
      filteredFoodsToAvoid.push('Paneer', 'Cow Ghee', 'Curd (Dahi)', 'Takra (Buttermilk)', 'Milk');
      safeAlternatives.push('Tofu', 'Almond Milk', 'Sesame Oil', 'Coconut Yogurt (unsweetened)');
    }
    if (allAvoidedItems.some((a) => a.includes('gluten') || a.includes('wheat') || a.includes('celiac'))) {
      filteredFoodsToAvoid.push('Wheat Phulka', 'Maida', 'Dalia', 'Suji (Semolina)');
      safeAlternatives.push('Jowar Roti', 'Ragi Roti', 'Bajra Roti', 'Brown Rice Khichdi');
    }
    if (allAvoidedItems.some((a) => a.includes('nut') || a.includes('peanut'))) {
      filteredFoodsToAvoid.push('Peanuts', 'Almonds', 'Walnuts', 'Cashews');
      safeAlternatives.push('Pumpkin Seeds', 'Sunflower Seeds', 'Sesame Seeds (Til)');
    }
    if (allAvoidedItems.some((a) => a.includes('soy'))) {
      filteredFoodsToAvoid.push('Soy chunks (Nutrela)', 'Tofu', 'Soy flour');
      safeAlternatives.push('Sprouted Green Moong', 'Black Chana', 'Low-fat Paneer (if non-dairy allergic)');
    }
  }

  // 5. Condition-Specific Red-Flag Symptoms Screening
  if (disease.includes('diabet')) {
    if (input.labValues?.['hba1c'] && Number(input.labValues['hba1c']) > 10.0) {
      alerts.push({
        id: 'hba1c-extreme',
        severity: 'CRITICAL_ESCALATION',
        category: 'ALARM_SYMPTOMS',
        title: 'Severe Hyperglycemia Alert (HbA1c > 10%)',
        message: 'Reported HbA1c exceeds 10%, indicating persistent severe hyperglycemia with elevated risk of microvascular complications.',
        actionRequired: 'Immediate clinical diabetologist consultation for medication adjustment is mandatory.',
        supportingSource: 'ADA Standards of Care 2024',
        evidenceClassification: 'Strong guideline support',
        lastReviewedDate: '2024-01-01',
      });
      redFlagEscalations.push('High HbA1c (>10%): Immediate physician consultation required.');
    }
  } else if (disease.includes('hypertens')) {
    if (input.labValues?.['systolic'] && Number(input.labValues['systolic']) >= 180) {
      alerts.push({
        id: 'bp-emergency',
        severity: 'CRITICAL_ESCALATION',
        category: 'ALARM_SYMPTOMS',
        title: 'Hypertensive Crisis Alert (Systolic >= 180 mmHg)',
        message: 'Severely elevated blood pressure carries imminent risk of stroke, myocardial infarction, or acute aortic dissection.',
        actionRequired: 'Seek EMERGENCY HOSPITAL CARE IMMEDIATELY. Do not rely on home dietary adjustments.',
        supportingSource: 'AHA/ACC Hypertension Guidelines',
        evidenceClassification: 'Strong guideline support',
        lastReviewedDate: '2023-11-15',
      });
      redFlagEscalations.push('Hypertensive Crisis (BP >= 180): Call emergency services immediately.');
    }
  } else if (disease.includes('gerd') || disease.includes('reflux')) {
    redFlagEscalations.push(
      'Dysphagia (difficulty swallowing) or painful swallowing (odynophagia): Requires urgent clinical endoscopy.',
      'Vomiting blood or black tarry stools: Seek immediate emergency hospitalization.'
    );
  } else if (disease.includes('anemia') || disease.includes('iron')) {
    if (input.labValues?.['hemoglobin'] && Number(input.labValues['hemoglobin']) < 7.5) {
      alerts.push({
        id: 'anemia-severe',
        severity: 'CRITICAL_ESCALATION',
        category: 'ALARM_SYMPTOMS',
        title: 'Severe Decompensated Anemia Alert (Hb < 7.5 g/dL)',
        message: 'Extremely low hemoglobin compromises myocardial oxygenation and vital organ perfusion.',
        actionRequired: 'Urgent hospitalization required for clinical evaluation and possible blood transfusion or IV iron therapy.',
        supportingSource: 'WHO Anaemia Severity Classification',
        evidenceClassification: 'Strong guideline support',
        lastReviewedDate: '2023-06-30',
      });
      redFlagEscalations.push('Critical Anemia (Hb < 7.5 g/dL): Seek emergency medical admission.');
    }
  }

  const hasCriticalAlerts = alerts.some((a) => a.severity === 'CRITICAL_ESCALATION');

  return {
    hasCriticalAlerts,
    alerts,
    filteredFoodsToAvoid,
    safeAlternativeRecommendations: safeAlternatives,
    redFlagEscalations,
  };
}
