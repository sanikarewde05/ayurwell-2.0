// ============================================================================
// AYURWELL WOMEN'S HEALTH MODULE - CLINICAL & AYURVEDIC KNOWLEDGE BASE
// References:
// 1. ICMR - National Institute of Nutrition (NIN) Dietary Guidelines for Indians (2024)
// 2. Indian Food Composition Tables (IFCT 2017)
// 3. WHO Recommendations on Maternal & Postnatal Care (2022)
// 4. International Evidence-Based Guideline for Assessment and Management of PCOS (2023)
// 5. NIH Office of Dietary Supplements (ODS) Fact Sheets
// 6. NIH National Institute on Aging (NIA) Menopause Wellness
// 7. NIH NCCIH Ayurvedic Medicine: In Depth Safety Review
// ============================================================================

export type EvidenceClassification =
  | 'Strong guideline support'
  | 'Official nutrition guidance'
  | 'Research-supported information'
  | 'Traditional Ayurvedic guidance'
  | 'Limited or insufficient evidence'
  | 'Requires professional review';

export interface ScientificReference {
  key: string;
  title: string;
  publisher: string;
  year: number;
  url: string;
  scope: string;
  jurisdiction: 'India (ICMR-NIN)' | 'Global (WHO)' | 'International Guideline' | 'USA (NIH)';
  lastReviewedDate: string;
}

export const SCIENTIFIC_REFERENCES: Record<string, ScientificReference> = {
  ICMR_NIN_2024: {
    key: 'ICMR_NIN_2024',
    title: 'Dietary Guidelines for Indians (2024)',
    publisher: 'ICMR - National Institute of Nutrition, Hyderabad',
    year: 2024,
    url: 'https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI07052024P.pdf',
    scope: 'Indian RDA, EAR, nutrient requirements across female life stages, balanced plate model',
    jurisdiction: 'India (ICMR-NIN)',
    lastReviewedDate: '2024-05-07',
  },
  IFCT_2017: {
    key: 'IFCT_2017',
    title: 'Indian Food Composition Tables (IFCT 2017)',
    publisher: 'ICMR - National Institute of Nutrition',
    year: 2017,
    url: 'https://www.nin.res.in/ebooks/IFCT2017.pdf',
    scope: 'Chemical nutrient analysis of 528 Indian regional whole foods per 100g edible portion',
    jurisdiction: 'India (ICMR-NIN)',
    lastReviewedDate: '2017-01-01',
  },
  WHO_MATERNAL_CARE: {
    key: 'WHO_MATERNAL_CARE',
    title: 'WHO Recommendations on Maternal and Postnatal Care for a Positive Postnatal Experience',
    publisher: 'World Health Organization (WHO)',
    year: 2022,
    url: 'https://www.who.int/publications/i/item/9789240045989',
    scope: 'Global maternal health, postnatal maternal recovery, daily iron-folic acid protocols & lactation guidance',
    jurisdiction: 'Global (WHO)',
    lastReviewedDate: '2022-03-30',
  },
  MONASH_PCOS_2023: {
    key: 'MONASH_PCOS_2023',
    title: 'International Evidence-Based Guideline for the Assessment and Management of Polycystic Ovary Syndrome (PCOS)',
    publisher: 'Monash University / NHMRC / ESHRE / ASRM / Endocrine Society',
    year: 2023,
    url: 'https://www.monash.edu/__data/assets/pdf_file/0003/3379521/Evidence-Based-Guidelines-2023.pdf',
    scope: 'Lifestyle intervention, whole foods, balanced dietary patterns, psychological well-being, avoiding restrictive diet claims',
    jurisdiction: 'International Guideline',
    lastReviewedDate: '2023-08-01',
  },
  NIH_ODS_FACTSHEETS: {
    key: 'NIH_ODS_FACTSHEETS',
    title: 'Dietary Supplement Fact Sheets (Iron, Calcium, Folate, Vitamin D, Vitamin B12, Magnesium, Zinc)',
    publisher: 'National Institutes of Health - Office of Dietary Supplements (NIH ODS)',
    year: 2024,
    url: 'https://ods.od.nih.gov/factsheets/list-all/',
    scope: 'Biochemical nutrient functions, food sources, bioavailability, absorption mechanisms & upper intake levels (UL)',
    jurisdiction: 'USA (NIH)',
    lastReviewedDate: '2024-03-15',
  },
  NIH_NIA_MENOPAUSE: {
    key: 'NIH_NIA_MENOPAUSE',
    title: 'Staying Healthy During and After Menopause',
    publisher: 'National Institute on Aging (NIH NIA)',
    year: 2023,
    url: 'https://www.nia.nih.gov/health/infographics/staying-healthy-during-and-after-menopause',
    scope: 'Bone mineral density protection, calcium & Vitamin D intake, vasomotor symptom lifestyle coping, sleep hygiene',
    jurisdiction: 'USA (NIH)',
    lastReviewedDate: '2023-11-15',
  },
  NCCIH_AYURVEDA: {
    key: 'NCCIH_AYURVEDA',
    title: 'Ayurvedic Medicine: In Depth',
    publisher: 'National Center for Complementary and Integrative Health (NIH NCCIH)',
    year: 2023,
    url: 'https://www.nccih.nih.gov/health/ayurvedic-medicine-in-depth',
    scope: 'Safety evaluation of traditional Ayurvedic practices, food vs medicinal formulations, and evidence limitations',
    jurisdiction: 'USA (NIH)',
    lastReviewedDate: '2023-05-01',
  },
};

// ============================================================================
// VERIFIED NUTRIENT PROFILES (11 Mandatory Dimensions)
// ============================================================================

export interface NutrientProfile {
  id: string;
  name: string;
  unit: string;
  functionInBody: string;
  journeyRelevance: Record<string, string>;
  foodSources: {
    vegetarian: { food: string; serving: string; amount: string; ifctCode?: string }[];
    nonVegetarian: { food: string; serving: string; amount: string; ifctCode?: string }[];
  };
  absorptionPairing: string;
  potentialDietaryGaps: string;
  safetyAndUpperLimit: string;
  recommendedIntakes: Record<string, { rda: string; ear?: string; unit: string; source: string }>;
  scientificReferenceKey: string;
  evidenceClassification: EvidenceClassification;
}

export const VERIFIED_NUTRIENTS: Record<string, NutrientProfile> = {
  iron: {
    id: 'iron',
    name: 'Iron (Elemental / Bioavailable)',
    unit: 'mg',
    functionInBody: 'Essential component of hemoglobin for oxygen transport in erythrocytes, myoglobin synthesis in muscles, and cellular energy production.',
    journeyRelevance: {
      MENSTRUATION: 'Replenishes monthly menstrual blood loss (Rakta Kshaya) and prevents fatigue, dizziness, and low physical stamina.',
      PCOS: 'Supports cellular respiration and energy metabolism; addresses potential heavy menstrual flow when cycles resume.',
      PREGNANCY: 'Critical for maternal blood volume expansion (up to 50% increase) and fetal/placental tissue growth, preventing prenatal anemia.',
      POSTPARTUM: 'Restores blood lost during delivery (lochia) and supports maternal recovery and breast milk synthesis.',
      MENOPAUSE: 'Target decreases post-menopause as menstrual loss ceases, protecting against iron accumulation while sustaining baseline oxygenation.',
    },
    foodSources: {
      vegetarian: [
        { food: 'Moringa (Drumstick) Leaves (cooked)', serving: '1 katori (100g cooked)', amount: '6.7 mg', ifctCode: 'B017' },
        { food: 'Black Raisins (Munakka, soaked)', serving: '30g (approx 10-12 pieces)', amount: '2.1 mg', ifctCode: 'F042' },
        { food: 'Garden Cress Seeds (Halim / Aliv)', serving: '1 tbsp (12g soaked)', amount: '12.0 mg', ifctCode: 'C008' },
        { food: 'Spinach (Palak, cooked)', serving: '1 katori (100g cooked)', amount: '3.4 mg', ifctCode: 'B023' },
        { food: 'Sprouted Ragi Flour (Finger Millet)', serving: '50g (approx 2 rotis)', amount: '2.5 mg', ifctCode: 'A009' },
        { food: 'Black Chana / Bengal Gram', serving: '1 katori boiled (100g)', amount: '4.6 mg', ifctCode: 'C002' },
      ],
      nonVegetarian: [
        { food: 'Country Chicken (cooked)', serving: '100g cooked', amount: '2.1 mg' },
        { food: 'Boiled Egg (Whole)', serving: '2 large eggs (100g)', amount: '2.2 mg' },
        { food: 'Rohu / Catla River Fish', serving: '100g curry', amount: '1.4 mg' },
      ],
    },
    absorptionPairing: 'Pair plant-based (non-heme) iron foods with natural Vitamin C catalysts (fresh lemon juice, amla, guava, or tomatoes) to convert ferric iron to absorbable ferrous form. Avoid black tea, coffee, or calcium-rich milk within 1 hour of iron-rich meals because tannins and polyphenols inhibit absorption.',
    potentialDietaryGaps: 'Vegetarian diets rely exclusively on non-heme iron which has lower bioavailability (5–10% absorption vs 15–35% for heme iron). Low intake of ascorbic acid or excessive tea drinking with meals is the most common cause of dietary gap.',
    safetyAndUpperLimit: 'ICMR-NIN 2024 Tolerable Upper Limit (UL) for adults: 45 mg/day. Excessive iron supplements without clinician confirmation can cause gastrointestinal distress, constipation, and cellular oxidative stress.',
    recommendedIntakes: {
      MENSTRUATION: { rda: '29 mg/day', ear: '15 mg/day', unit: 'mg', source: 'ICMR-NIN 2024' },
      PCOS: { rda: '29 mg/day', ear: '15 mg/day', unit: 'mg', source: 'ICMR-NIN 2024' },
      PREGNANCY: { rda: '27 mg/day (Plus clinician-approved supplementation)', ear: '21 mg/day', unit: 'mg', source: 'ICMR-NIN 2024 & WHO' },
      POSTPARTUM: { rda: '15 mg/day (Lactation 0-6m)', ear: '11 mg/day', unit: 'mg', source: 'ICMR-NIN 2024' },
      MENOPAUSE: { rda: '15 mg/day', ear: '11 mg/day', unit: 'mg', source: 'ICMR-NIN 2024' },
    },
    scientificReferenceKey: 'ICMR_NIN_2024',
    evidenceClassification: 'Official nutrition guidance',
  },

  calcium: {
    id: 'calcium',
    name: 'Calcium (Dietary Bioavailable)',
    unit: 'mg',
    functionInBody: 'Mineralization of bones and teeth (Asthi Dhatu), neuromuscular impulse transmission, muscle contraction, and blood clotting mechanisms.',
    journeyRelevance: {
      MENSTRUATION: 'Supports neuromuscular stability, smooth muscle relaxation in uterine myometrium, and reduction of premenstrual tension.',
      PCOS: 'Aids cellular signaling, follicular maturation, and synergistic metabolic support when paired with Vitamin D.',
      PREGNANCY: 'Supplies substantial calcium required for fetal skeletal mineralization (especially during Trimester 2 and 3) while sparing maternal bone stores.',
      POSTPARTUM: 'Replenishes maternal skeletal reserves drawn during pregnancy and provides calcium secreted continuously in breast milk (~200–250 mg/day).',
      MENOPAUSE: 'Primary defense against accelerated postmenopausal bone mineral loss (osteopenia/osteoporosis) triggered by declining estrogen levels.',
    },
    foodSources: {
      vegetarian: [
        { food: 'Ragi (Finger Millet) Dosa / Porridge', serving: '50g flour (2 dosas)', amount: '172 mg', ifctCode: 'A009' },
        { food: 'White / Black Sesame Seeds (Til)', serving: '1 tbsp (12g roasted)', amount: '174 mg', ifctCode: 'E006' },
        { food: 'Fresh Cow Milk / A2 Milk', serving: '1 glass (200 ml)', amount: '240 mg', ifctCode: 'D001' },
        { food: 'Fresh Paneer (Cottage Cheese)', serving: '50g cubed', amount: '240 mg', ifctCode: 'D006' },
        { food: 'Fresh Set Curd / Dahi', serving: '1 katori (150g)', amount: '180 mg', ifctCode: 'D004' },
        { food: 'Curry Leaves (Kadi Patta, cooked)', serving: '10g (approx 20 leaves)', amount: '83 mg', ifctCode: 'B007' },
        { food: 'Tofu (Calcium-set)', serving: '100g cubed', amount: '200 mg' },
      ],
      nonVegetarian: [
        { food: 'Small Fish with soft bones (e.g., Nethili/Anchovies)', serving: '75g cooked', amount: '280 mg' },
        { food: 'Whole Boiled Egg', serving: '2 large eggs (100g)', amount: '56 mg' },
      ],
    },
    absorptionPairing: 'Pair calcium foods with Vitamin D (safe morning sunlight exposure) and Magnesium (nuts, seeds) for bone matrix incorporation. Avoid consuming calcium at the same moment as high-dose iron supplements, because they compete for intestinal DMT-1 transporters.',
    potentialDietaryGaps: 'Common in individuals with lactose intolerance, low consumption of traditional millets like ragi, or high intake of oxalates and phytates from unsoaked grains.',
    safetyAndUpperLimit: 'ICMR-NIN 2024 Tolerable Upper Limit (UL): 2,500 mg/day (19-50 yrs), 2,000 mg/day (>50 yrs). High-dose synthetic calcium supplements without medical need can increase kidney stone risks.',
    recommendedIntakes: {
      MENSTRUATION: { rda: '1,000 mg/day', ear: '800 mg/day', unit: 'mg', source: 'ICMR-NIN 2024' },
      PCOS: { rda: '1,000 mg/day', ear: '800 mg/day', unit: 'mg', source: 'ICMR-NIN 2024' },
      PREGNANCY: { rda: '1,000 mg/day', ear: '800 mg/day', unit: 'mg', source: 'ICMR-NIN 2024' },
      POSTPARTUM: { rda: '1,200 mg/day (Lactation)', ear: '1,000 mg/day', unit: 'mg', source: 'ICMR-NIN 2024' },
      MENOPAUSE: { rda: '1,000 mg/day', ear: '800 mg/day', unit: 'mg', source: 'ICMR-NIN 2024 & NIH NIA' },
    },
    scientificReferenceKey: 'ICMR_NIN_2024',
    evidenceClassification: 'Official nutrition guidance',
  },

  protein: {
    id: 'protein',
    name: 'Protein (High-Biological Quality)',
    unit: 'g',
    functionInBody: 'Structural building block for cellular repair, enzyme production, immune globulins, and peptide hormone balance.',
    journeyRelevance: {
      MENSTRUATION: 'Supports endometrial repair, neurotransmitter synthesis (serotonin/dopamine), and stable daytime energy.',
      PCOS: 'Reduces glycemic index of meals, blunts postprandial glucose spikes, enhances satiety, and mitigates hyperinsulinemia.',
      PREGNANCY: 'Supports rapid maternal uterine, breast, and blood tissue expansion, along with embryonic and fetal organogenesis.',
      POSTPARTUM: 'Essential for pelvic floor healing, perineal or surgical wound recovery (Cesarean incisions), and maternal milk protein fraction.',
      MENOPAUSE: 'Counters age-related sarcopenia (lean muscle loss), supports metabolic rate, and preserves functional mobility.',
    },
    foodSources: {
      vegetarian: [
        { food: 'Yellow Split Moong Dal (cooked)', serving: '1 large katori (150g)', amount: '10.5 g', ifctCode: 'C005' },
        { food: 'Sprouted Green Gram (Moong)', serving: '1 katori (100g)', amount: '8.2 g', ifctCode: 'C005' },
        { food: 'Fresh Paneer', serving: '60g', amount: '11.0 g', ifctCode: 'D006' },
        { food: 'Sattu (Roasted Bengal Gram Flour)', serving: '3 tbsp (30g)', amount: '7.5 g', ifctCode: 'C002' },
        { food: 'Mixed Nuts & Seeds (Almonds, Walnuts, Pumpkin)', serving: '30g handful', amount: '6.0 g' },
        { food: 'Edamame / Soybean (boiled)', serving: '100g', amount: '12.0 g', ifctCode: 'C013' },
      ],
      nonVegetarian: [
        { food: 'Skinless Chicken Breast (grilled/curry)', serving: '100g cooked', amount: '27.0 g' },
        { food: 'Whole Boiled Eggs', serving: '2 large eggs (100g)', amount: '13.0 g' },
        { food: 'Fish Fillet (Rohu/Pomfret)', serving: '100g cooked', amount: '19.5 g' },
      ],
    },
    absorptionPairing: 'Combine legumes with whole grains (e.g., Moong Dal + Brown Basmati Rice or Roti) to form complete amino acid complementarity (compensating for limiting lysine and methionine).',
    potentialDietaryGaps: 'Cereal-dominated diets that lack adequate lentils, pulses, dairy, or plant proteins often fail to meet optimal daily protein density.',
    safetyAndUpperLimit: 'No defined upper limit for healthy adults consuming whole foods; maintain adequate hydration. Individuals with diagnosed renal conditions must follow clinician-specific protein restrictions.',
    recommendedIntakes: {
      MENSTRUATION: { rda: '46 g/day (0.83 g/kg reference weight 55kg)', ear: '36 g/day', unit: 'g', source: 'ICMR-NIN 2024' },
      PCOS: { rda: '50–60 g/day (High satiety balance)', ear: '40 g/day', unit: 'g', source: 'Monash PCOS 2023 & ICMR-NIN' },
      PREGNANCY: { rda: '55.5 g/day (T2) / 70.0 g/day (T3)', ear: '45 g/day', unit: 'g', source: 'ICMR-NIN 2024' },
      POSTPARTUM: { rda: '63.0 g/day (0-6m) / 58.0 g/day (7-12m)', ear: '50 g/day', unit: 'g', source: 'ICMR-NIN 2024' },
      MENOPAUSE: { rda: '46–55 g/day (Preserve lean muscle mass)', ear: '36 g/day', unit: 'g', source: 'ICMR-NIN 2024 & NIH NIA' },
    },
    scientificReferenceKey: 'ICMR_NIN_2024',
    evidenceClassification: 'Official nutrition guidance',
  },

  folate: {
    id: 'folate',
    name: 'Folate (Vitamin B9)',
    unit: 'mcg',
    functionInBody: 'DNA synthesis, cellular division, erythrocyte maturation, and homocysteine metabolism.',
    journeyRelevance: {
      MENSTRUATION: 'Supports ongoing cellular replacement of the endometrial lining and healthy red blood cell production.',
      PCOS: 'Regulates homocysteine levels and supports cellular insulin sensitivity and regular ovarian function.',
      PREGNANCY: 'Paramount for neural tube defect (NTD) prevention in early gestation and placental vascularization.',
      POSTPARTUM: 'Supports ongoing tissue repair, maternal blood replenishment, and breast milk folate content.',
      MENOPAUSE: 'Regulates cardiovascular homocysteine markers and supports cognitive clarity and vitality.',
    },
    foodSources: {
      vegetarian: [
        { food: 'Spinach / Amaranth Leaves (cooked)', serving: '1 katori (100g)', amount: '142 mcg', ifctCode: 'B023' },
        { food: 'Bengal Gram / Chana Dal', serving: '1 katori cooked (100g)', amount: '125 mcg', ifctCode: 'C002' },
        { food: 'Fresh Orange / Citrus Fruits', serving: '1 medium fruit (130g)', amount: '40 mcg', ifctCode: 'F030' },
        { food: 'Beetroot (steamed/soup)', serving: '1 medium (100g)', amount: '80 mcg', ifctCode: 'A004' },
        { food: 'Avocado / Peanuts', serving: '30g', amount: '45 mcg' },
      ],
      nonVegetarian: [
        { food: 'Boiled Egg (Whole)', serving: '2 large eggs (100g)', amount: '48 mcg' },
        { food: 'Chicken Liver (cooked, non-pregnant only)', serving: '50g', amount: '215 mcg' },
      ],
    },
    absorptionPairing: 'Natural food folates are heat-labile; avoid prolonged overcooking of green leafy vegetables. Steam or lightly cook with cumin tadka to preserve bioactive folate.',
    potentialDietaryGaps: 'Diets lacking dark green leafy vegetables, fresh legumes, and seasonal fruits often fall short of daily requirement.',
    safetyAndUpperLimit: 'Dietary folate from whole foods has no established upper limit. Synthetic folic acid supplement UL is 1,000 mcg/day unless specifically prescribed by a physician.',
    recommendedIntakes: {
      MENSTRUATION: { rda: '220 mcg/day', ear: '180 mcg/day', unit: 'mcg', source: 'ICMR-NIN 2024' },
      PCOS: { rda: '220 mcg/day', ear: '180 mcg/day', unit: 'mcg', source: 'ICMR-NIN 2024' },
      PREGNANCY: { rda: '570 mcg/day (Dietary + 400 mcg clinical folic acid)', ear: '480 mcg/day', unit: 'mcg', source: 'ICMR-NIN 2024 & WHO' },
      POSTPARTUM: { rda: '330 mcg/day (Lactation)', ear: '270 mcg/day', unit: 'mcg', source: 'ICMR-NIN 2024' },
      MENOPAUSE: { rda: '220 mcg/day', ear: '180 mcg/day', unit: 'mcg', source: 'ICMR-NIN 2024' },
    },
    scientificReferenceKey: 'ICMR_NIN_2024',
    evidenceClassification: 'Official nutrition guidance',
  },

  vitaminB12: {
    id: 'vitaminB12',
    name: 'Vitamin B12 (Cobalamin)',
    unit: 'mcg',
    functionInBody: 'Essential cofactor for DNA synthesis, neurological myelin sheath maintenance, and red blood cell formation.',
    journeyRelevance: {
      MENSTRUATION: 'Prevents megaloblastic anemia and supports neurotransmitter synthesis to prevent premenstrual mood slumps.',
      PCOS: 'Particularly important for women taking metformin, which can reduce intestinal B12 absorption over time.',
      PREGNANCY: 'Critical for fetal central nervous system myelination, cognitive development, and maternal energy.',
      POSTPARTUM: 'Enriches breast milk concentration to support infant neurological growth and prevent maternal postpartum brain fog.',
      MENOPAUSE: 'Supports cognitive health, memory retention, nerve conduction, and cardiovascular homocysteine management.',
    },
    foodSources: {
      vegetarian: [
        { food: 'Fresh Cow Milk (A2)', serving: '1 glass (200 ml)', amount: '0.9 mcg', ifctCode: 'D001' },
        { food: 'Fresh Set Curd (Dahi)', serving: '1 katori (150g)', amount: '0.8 mcg', ifctCode: 'D004' },
        { food: 'Fresh Paneer', serving: '50g', amount: '0.7 mcg', ifctCode: 'D006' },
        { food: 'Fortified Plant Milk / Nutritional Yeast', serving: '1 serving', amount: '1.5 mcg' },
      ],
      nonVegetarian: [
        { food: 'Boiled Egg (Whole)', serving: '2 large eggs (100g)', amount: '1.2 mcg' },
        { food: 'Fresh Fish (Rohu / Hilsa / Pomfret)', serving: '100g cooked', amount: '2.4 mcg' },
        { food: 'Chicken Breast (cooked)', serving: '100g', amount: '0.6 mcg' },
      ],
    },
    absorptionPairing: 'Requires gastric hydrochloric acid and gastric intrinsic factor for terminal ileum absorption. Avoid excessive antacid abuse. Maintain healthy digestive fire (Agni).',
    potentialDietaryGaps: 'Strict vegans and vegetarians who consume low amounts of dairy are at very high risk of dietary deficiency; clinical review for supplementation is strongly recommended.',
    safetyAndUpperLimit: 'No defined Tolerable Upper Limit (UL) as excess water-soluble B12 is excreted in urine. High doses should still be clinician-monitored.',
    recommendedIntakes: {
      MENSTRUATION: { rda: '2.5 mcg/day', ear: '2.0 mcg/day', unit: 'mcg', source: 'ICMR-NIN 2024' },
      PCOS: { rda: '2.5 mcg/day (Monitor if on Metformin)', ear: '2.0 mcg/day', unit: 'mcg', source: 'Monash PCOS 2023 & ICMR-NIN' },
      PREGNANCY: { rda: '2.7 mcg/day', ear: '2.2 mcg/day', unit: 'mcg', source: 'ICMR-NIN 2024' },
      POSTPARTUM: { rda: '3.0 mcg/day (Lactation)', ear: '2.4 mcg/day', unit: 'mcg', source: 'ICMR-NIN 2024' },
      MENOPAUSE: { rda: '2.5 mcg/day', ear: '2.0 mcg/day', unit: 'mcg', source: 'ICMR-NIN 2024' },
    },
    scientificReferenceKey: 'ICMR_NIN_2024',
    evidenceClassification: 'Official nutrition guidance',
  },

  magnesium: {
    id: 'magnesium',
    name: 'Magnesium',
    unit: 'mg',
    functionInBody: 'Cofactor in >300 enzymatic reactions, regulating muscle relaxation, glucose control, blood pressure, and sleep neurotransmitters.',
    journeyRelevance: {
      MENSTRUATION: 'Relieves uterine myometrial spasms, reduces period cramps, mitigates fluid retention, and calms PMS irritability.',
      PCOS: 'Enhances insulin receptor tyrosine kinase activity, improving cellular glucose uptake and metabolic resilience.',
      PREGNANCY: 'Prevents maternal nocturnal leg cramps, supports blood pressure regulation, and contributes to fetal tissue formation.',
      POSTPARTUM: 'Eases postpartum musculoskeletal tension, supports maternal nervous system restoration, and fosters restful sleep.',
      MENOPAUSE: 'Synergizes with calcium for bone mineral architecture, improves sleep continuity, and modulates mood fluctuations.',
    },
    foodSources: {
      vegetarian: [
        { food: 'Pumpkin Seeds (raw/roasted)', serving: '2 tbsp (20g)', amount: '106 mg' },
        { food: 'Almonds (soaked and peeled)', serving: '10 nuts (15g)', amount: '40 mg', ifctCode: 'E001' },
        { food: 'Dark Leafy Greens (Palak/Methi cooked)', serving: '1 katori (100g)', amount: '78 mg', ifctCode: 'B023' },
        { food: 'Whole Moong / Black Chana', serving: '1 katori cooked (100g)', amount: '65 mg', ifctCode: 'C005' },
        { food: 'Dark Chocolate / Cacao (70%+)', serving: '25g square', amount: '50 mg' },
      ],
      nonVegetarian: [
        { food: 'River Fish (Rohu / Katla)', serving: '100g cooked', amount: '32 mg' },
        { food: 'Egg (Whole)', serving: '2 eggs (100g)', amount: '24 mg' },
      ],
    },
    absorptionPairing: 'Pair with Vitamin B6-rich whole grains and legumes for optimal intracellular magnesium uptake. Avoid simultaneous high-dose zinc supplements.',
    potentialDietaryGaps: 'High consumption of refined cereals (maida, polished white rice) strips away the magnesium-rich bran and germ layers.',
    safetyAndUpperLimit: 'Whole food sources have no UL. Supplemental magnesium upper limit is 350 mg/day (excess causes osmotic diarrhea).',
    recommendedIntakes: {
      MENSTRUATION: { rda: '370 mg/day', ear: '310 mg/day', unit: 'mg', source: 'ICMR-NIN 2024' },
      PCOS: { rda: '370 mg/day', ear: '310 mg/day', unit: 'mg', source: 'Monash PCOS 2023 & ICMR-NIN' },
      PREGNANCY: { rda: '440 mg/day', ear: '370 mg/day', unit: 'mg', source: 'ICMR-NIN 2024' },
      POSTPARTUM: { rda: '400 mg/day (Lactation)', ear: '335 mg/day', unit: 'mg', source: 'ICMR-NIN 2024' },
      MENOPAUSE: { rda: '370 mg/day', ear: '310 mg/day', unit: 'mg', source: 'ICMR-NIN 2024 & NIH NIA' },
    },
    scientificReferenceKey: 'ICMR_NIN_2024',
    evidenceClassification: 'Official nutrition guidance',
  },

  omega3: {
    id: 'omega3',
    name: 'Omega-3 Fatty Acids (ALA, EPA, DHA)',
    unit: 'g',
    functionInBody: 'Structural components of cell membrane phospholipid bilayers, precursors to anti-inflammatory eicosanoids (resolvins/protectins).',
    journeyRelevance: {
      MENSTRUATION: 'Reduces excessive pro-inflammatory prostaglandin (PGF2a) production, directly alleviating painful menstrual cramps.',
      PCOS: 'Lowers systemic low-grade inflammation, supports healthy lipid profiles (triglycerides), and enhances ovarian micro-environment.',
      PREGNANCY: 'DHA is critically required for fetal cerebral cortex and retinal development during the third trimester.',
      POSTPARTUM: 'Supports maternal mood stabilization, reduces vulnerability to postpartum depression, and enriches infant milk DHA.',
      MENOPAUSE: 'Protects cardiovascular endothelial function and supports joint comfort, ocular moisture, and skin elasticity.',
    },
    foodSources: {
      vegetarian: [
        { food: 'Flaxseeds (ground powder / Alsi)', serving: '1 tbsp (10g)', amount: '2.3 g ALA' },
        { food: 'Walnuts (Akhrot, soaked)', serving: '4 halves (15g)', amount: '1.4 g ALA', ifctCode: 'E007' },
        { food: 'Chia / Sabja Seeds', serving: '1 tbsp (10g)', amount: '1.8 g ALA' },
        { food: 'Mustard Oil (Kachi Ghani, cold pressed)', serving: '1 tbsp (15 ml)', amount: '1.2 g ALA' },
      ],
      nonVegetarian: [
        { food: 'Indian Mackerel (Bangda)', serving: '100g cooked', amount: '1.8 g EPA+DHA' },
        { food: 'Rohu / Hilsa River Fish', serving: '100g cooked', amount: '0.9 g EPA+DHA' },
        { food: 'Omega-3 Enriched Egg', serving: '1 large egg', amount: '0.2 g DHA' },
      ],
    },
    absorptionPairing: 'Fat-soluble fatty acids require dietary lipids and biliary secretion for micellar absorption. Consume ground flaxseeds rather than whole seeds for enzymatic access.',
    potentialDietaryGaps: 'Plant-based diets provide ALA; the endogenous conversion of ALA to long-chain EPA/DHA is limited (approx 5–10% for EPA, <1% for DHA).',
    safetyAndUpperLimit: 'Combined EPA+DHA supplemental upper limit is 3–5 g/day. High doses have mild antiplatelet effects; inform doctor prior to surgery or delivery.',
    recommendedIntakes: {
      MENSTRUATION: { rda: '1.1 g/day (ALA minimum)', unit: 'g', source: 'ICMR-NIN 2024 & NIH ODS' },
      PCOS: { rda: '1.5–2.0 g/day (Anti-inflammatory support)', unit: 'g', source: 'Monash PCOS 2023' },
      PREGNANCY: { rda: '1.4 g/day (Including min 200 mg DHA)', unit: 'g', source: 'ICMR-NIN 2024 & WHO' },
      POSTPARTUM: { rda: '1.3 g/day (Including min 200 mg DHA for milk)', unit: 'g', source: 'ICMR-NIN 2024 & WHO' },
      MENOPAUSE: { rda: '1.1 g/day (Cardiovascular protection)', unit: 'g', source: 'ICMR-NIN 2024 & NIH NIA' },
    },
    scientificReferenceKey: 'MONASH_PCOS_2023',
    evidenceClassification: 'Research-supported information',
  },

  fibre: {
    id: 'fibre',
    name: 'Dietary Fibre (Soluble & Insoluble)',
    unit: 'g',
    functionInBody: 'Promotes regular gastrointestinal motility, feeds beneficial gut microbiota (SCFA generation), and modulates bile acid/cholesterol absorption.',
    journeyRelevance: {
      MENSTRUATION: 'Binds excess recirculating estrogens in the intestine, facilitating healthy elimination and reducing premenstrual breast tenderness.',
      PCOS: 'Slows carbohydrate digestion, blunts insulin response, promotes satiety, and supports weight-neutral metabolic optimization.',
      PREGNANCY: 'Mitigates progesterone-induced intestinal hypomotility, preventing painful prenatal constipation and hemorrhoids.',
      POSTPARTUM: 'Gentle soluble fibre prevents straining during defecation, protecting perineal tears or Cesarean abdominal wall incisions.',
      MENOPAUSE: 'Supports cardiovascular lipid management, steady bowel evacuation, and colon mucosal health as metabolism shifts.',
    },
    foodSources: {
      vegetarian: [
        { food: 'Barley (Jav / Jau) Porridge / Khichdi', serving: '1 katori cooked (100g)', amount: '6.0 g', ifctCode: 'A002' },
        { food: 'Whole Wheat / Multigrain Roti', serving: '2 rotis (60g flour)', amount: '6.6 g', ifctCode: 'A010' },
        { food: 'Guava with seeds (Amrood)', serving: '1 medium (120g)', amount: '6.2 g', ifctCode: 'F018' },
        { food: 'Lady Finger / Bhindi (cooked)', serving: '1 katori (100g)', amount: '3.6 g', ifctCode: 'B015' },
        { food: 'Methi (Fenugreek) Leaves (cooked)', serving: '1 katori (100g)', amount: '4.8 g', ifctCode: 'B010' },
        { food: 'Lentils & Beans (Moong/Chana/Rajma)', serving: '1 katori cooked (100g)', amount: '7.0 g', ifctCode: 'C005' },
      ],
      nonVegetarian: [
        { food: 'Plant foods exclusively provide dietary fibre.', serving: 'Pair with lentils/veggies', amount: 'N/A' },
      ],
    },
    absorptionPairing: 'Always accompany increased fibre intake with sufficient warm hydration (2.0–2.5 L/day). Rapid fibre increase without adequate fluid causes bloating and gas.',
    potentialDietaryGaps: 'Diets heavy in ultra-processed snacks, white bread, maida, and strained juices typically provide less than half the recommended daily fibre.',
    safetyAndUpperLimit: 'No upper limit from food sources. Ensure balanced fluid intake to prevent intestinal compaction.',
    recommendedIntakes: {
      MENSTRUATION: { rda: '30 g/day', ear: '25 g/day', unit: 'g', source: 'ICMR-NIN 2024' },
      PCOS: { rda: '30–35 g/day (High satiety & glucose management)', ear: '28 g/day', unit: 'g', source: 'Monash PCOS 2023 & ICMR-NIN' },
      PREGNANCY: { rda: '30 g/day (Prevent prenatal constipation)', ear: '25 g/day', unit: 'g', source: 'ICMR-NIN 2024' },
      POSTPARTUM: { rda: '30 g/day (Gentle, soft-cooked)', ear: '25 g/day', unit: 'g', source: 'ICMR-NIN 2024' },
      MENOPAUSE: { rda: '30 g/day (Cardiometabolic support)', ear: '25 g/day', unit: 'g', source: 'ICMR-NIN 2024 & NIH NIA' },
    },
    scientificReferenceKey: 'ICMR_NIN_2024',
    evidenceClassification: 'Official nutrition guidance',
  },
};

// ============================================================================
// VERIFIED 5 HEALTH JOURNEY SPECIFICATIONS
// ============================================================================

export interface JourneyMealItem {
  type: 'Breakfast' | 'Mid-Morning' | 'Lunch' | 'Evening Snack' | 'Dinner';
  title: string;
  servingSize: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  keyNutrientHighlights: string;
  dietarySuitability: string[]; // ['Vegetarian', 'Vegan', 'Lactose-Free']
  whyRecommended: string;
  ayurvedicNote: string;
  safetyNote?: string;
}

export interface HealthJourneyMeta {
  id: string;
  stageKey: string;
  title: string;
  sanskritSubtitle: string;
  badge: string;
  accentColor: string;
  bgColor: string;
  borderColor: string;
  description: string;
  clinicalObjective: string;
  primaryClinicalReference: string;
  keyNutrientIds: string[];
  ayurvedicPrinciples: {
    doshaFocus: string;
    agniApproach: string;
    traditionalConcept: string;
    preparationGuidelines: string[];
    traditionalCautions: string[];
  };
  sampleMeals: JourneyMealItem[];
}

export const HEALTH_JOURNEYS_DATA: Record<string, HealthJourneyMeta> = {
  MENSTRUATION: {
    id: 'MENSTRUATION',
    stageKey: 'MENSTRUATION',
    title: 'Menstrual Cycle Health',
    sanskritSubtitle: 'Rajaswala Paricharya',
    badge: 'Monthly Rhythm',
    accentColor: '#be123c', // rose-700
    bgColor: '#fff1f2', // rose-50
    borderColor: '#fecdd3', // rose-200
    description: 'Personalized nutritional support throughout the menstrual cycle, tracking phases and symptoms while replenishing vital micronutrients without restrictive phase-diet claims.',
    clinicalObjective: 'Replenish monthly iron and micronutrient loss, support smooth muscle uterine relaxation, maintain hydration, and balance energy through easily digestible whole foods.',
    primaryClinicalReference: 'ICMR-NIN Dietary Guidelines for Indians (2024) - Iron and Nutrient Recommendations for Women of Reproductive Age',
    keyNutrientIds: ['iron', 'protein', 'calcium', 'magnesium', 'folate', 'fibre'],
    ayurvedicPrinciples: {
      doshaFocus: 'Apana Vata governs the downward movement of menstrual flow (Raja). When irritated by cold, dry, or excessively strenuous routines, cramps and irregular flow manifest.',
      agniApproach: 'Mridu Agni (soft, slightly lowered digestive capacity during active bleeding). Meals must be warm, unctuous (Snigdha), light (Laghu), and fresh.',
      traditionalConcept: 'Rajaswala Paricharya prescribes physical rest, mental quietude, gentle warm foods, and avoiding ice-cold drinks to support the natural physiological cleansing cycle.',
      preparationGuidelines: [
        'Cook meals fresh with mild digestive carminatives: Cumin (Jeera), Ajwain (Carom), and Ginger (Adrak).',
        'Favor warm unctuous soups, soft moong khichdi, stewed apples, and warm jaggery-infused water.',
        'Use cast-iron cookware to naturally enhance the iron content of vegetable curries and dals.',
      ],
      traditionalCautions: [
        'Avoid ice-cold refrigerated water and aerated drinks (obstructs Apana Vata).',
        'Avoid raw, dry, fibrous cold salads during the first 3 days of flow.',
        'Do not skip meals; irregular eating aggravates Vishamagni.',
      ],
    },
    sampleMeals: [
      {
        type: 'Breakfast',
        title: 'Warm Sprouted Ragi & Jaggery Porridge with Soaked Almonds',
        servingSize: '1 bowl (250g)',
        calories: 245,
        proteinG: 6.8,
        carbsG: 44.0,
        fatG: 4.8,
        fiberG: 5.5,
        keyNutrientHighlights: 'Calcium: 180mg, Iron: 3.2mg, Magnesium: 55mg',
        dietarySuitability: ['Vegetarian', 'Vegan', 'Lactose-Free'],
        whyRecommended: 'Ragi provides steady complex carbohydrates and rich natural plant calcium, while jaggery supplies trace iron and warmth.',
        ayurvedicNote: 'Balances Vata with sweet (Madhura) taste and unctuous (Snigdha) warmth, soothing early-morning pelvic cramping.',
      },
      {
        type: 'Mid-Morning',
        title: 'Soaked Black Raisin (Munakka) & Warm Cumin-Fennel Infusion',
        servingSize: '10 soaked raisins + 1 cup water (150ml)',
        calories: 65,
        proteinG: 0.8,
        carbsG: 16.0,
        fatG: 0.1,
        fiberG: 1.2,
        keyNutrientHighlights: 'Iron: 1.8mg, Hydration: 150ml',
        dietarySuitability: ['Vegetarian', 'Vegan', 'Lactose-Free'],
        whyRecommended: 'Munakka supplies bioavailable iron and mild laxative properties to prevent menstrual constipation.',
        ayurvedicNote: 'Pitta-cooling and Vata-pacifying, relieving internal burning and supporting Rakta Dhatu.',
      },
      {
        type: 'Lunch',
        title: 'Palak Moong Dal with Cumin Ghee Tadka & Red Rice / Jowar Roti',
        servingSize: '1 katori dal (150g) + 2 Jowar rotis + Kachumber with Lemon',
        calories: 380,
        proteinG: 14.5,
        carbsG: 58.0,
        fatG: 8.5,
        fiberG: 8.2,
        keyNutrientHighlights: 'Iron: 5.4mg, Folate: 110mcg, Protein: 14.5g',
        dietarySuitability: ['Vegetarian'],
        whyRecommended: 'Split yellow moong is the easiest pulse to digest; palak cooked with lemon juice provides non-heme iron and Vitamin C synergy.',
        ayurvedicNote: 'Tridoshic, rekindles Agni gently without provoking Pitta; promotes downward Apana ease.',
      },
      {
        type: 'Evening Snack',
        title: 'Roasted Makhana (Foxnuts) with Turmeric & Himalayan Pink Salt',
        servingSize: '1 bowl (30g)',
        calories: 110,
        proteinG: 3.0,
        carbsG: 22.0,
        fatG: 1.2,
        fiberG: 2.4,
        keyNutrientHighlights: 'Magnesium: 42mg, Calcium: 45mg',
        dietarySuitability: ['Vegetarian', 'Vegan', 'Lactose-Free'],
        whyRecommended: 'Light, crunchy snack that satisfies hunger without burdening digestion; rich in magnesium to calm premenstrual restlessness.',
        ayurvedicNote: 'Laghu (light) and Vrishya, grounds agitated Vata in the late afternoon.',
      },
      {
        type: 'Dinner',
        title: 'Comforting Moong Dal & Bottle Gourd (Lauki) Khichdi with Pure Cow Ghee',
        servingSize: '1 bowl (250g)',
        calories: 320,
        proteinG: 11.2,
        carbsG: 52.0,
        fatG: 7.0,
        fiberG: 6.0,
        keyNutrientHighlights: 'Digestive Ease: High, Hydration: High, Protein: 11g',
        dietarySuitability: ['Vegetarian'],
        whyRecommended: 'Nutrient-dense yet ultra-light for evening dinner; bottle gourd provides gentle hydration and electrolyte minerals.',
        ayurvedicNote: 'Classical Ahara for convalescence and menstruation; prevents Ama formation overnight.',
      },
    ],
  },

  PCOS: {
    id: 'PCOS',
    stageKey: 'PCOS',
    title: 'PCOS Nutritional Harmony',
    sanskritSubtitle: 'Artava Kshaya Harmony',
    badge: 'Hormonal Balance',
    accentColor: '#7e22ce', // purple-700
    bgColor: '#faf5ff', // purple-50
    borderColor: '#e9d5ff', // purple-200
    description: 'Evidence-based personalized nutritional support for women with PCOS based on the 2023 International Evidence-Based PCOS Guideline, focusing on whole grains, high fibre, and steady glycemic balance.',
    clinicalObjective: 'Improve insulin sensitivity, support ovulatory regularity, mitigate low-grade inflammation, and provide sustainable lifestyle habits without extreme restrictive dieting.',
    primaryClinicalReference: '2023 International Evidence-Based Guideline for Assessment and Management of PCOS (Monash University / NHMRC / Endocrine Society)',
    keyNutrientIds: ['fibre', 'protein', 'magnesium', 'omega3', 'vitaminB12', 'vitaminD'],
    ayurvedicPrinciples: {
      doshaFocus: 'PCOS is characterized by Kapha-Vata dominance. Sluggish Kapha obstructs micro-channels (Artava Vaha Srotas), while disordered Vata impairs regular ovulation.',
      agniApproach: 'Manda Agni (sluggish metabolic fire). Protocol focuses on Deepana-Pachana (kindling Agni and metabolizing Ama/excess Medas) without provoking Pitta.',
      traditionalConcept: 'Emphasis on Yava (Barley), Kulattha (Horsegram), Bitter Gourd (Karela), and warming carminatives like Cinnamon, Fenugreek, and Cumin to clear metabolic stagnation.',
      preparationGuidelines: [
        'Substitute refined flours with ancient low-GI grains: Barley (Jav), Pearl Millet (Bajra), and Finger Millet (Ragi).',
        'Incorporate bitter (Tikta) and astringent (Kashaya) tastes to counteract excessive Kapha-Medas.',
        'Sip warm water infused with lightly roasted methi (fenugreek) seeds before major meals.',
      ],
      traditionalCautions: [
        'Do not practice extreme starvation or crash fasts; severe calorie restriction impairs thyroid function and elevates cortisol.',
        'Avoid cold dairy, sweetened shakes, and heavy bakery trans-fats that clog Srotas.',
        'Seed cycling and herbs are cultural complementary supports, NOT medical replacements for clinical PCOS care.',
      ],
    },
    sampleMeals: [
      {
        type: 'Breakfast',
        title: 'Sprouted Moong & Methi Chilla with Fresh Mint Coriander Chutney',
        servingSize: '2 medium chillas (150g)',
        calories: 220,
        proteinG: 12.0,
        carbsG: 32.0,
        fatG: 4.5,
        fiberG: 7.5,
        keyNutrientHighlights: 'Protein: 12g, Fibre: 7.5g, Low-Glycemic Index',
        dietarySuitability: ['Vegetarian', 'Vegan', 'Lactose-Free'],
        whyRecommended: 'High-protein and rich soluble fibre blunt early-morning insulin spikes and keep you satiated for 4+ hours.',
        ayurvedicNote: 'Pachana (digestive) and Medho-hara (fat metabolizing); fenugreek balances sluggish Kapha.',
      },
      {
        type: 'Mid-Morning',
        title: 'Warm Ceylon Cinnamon Infusion with 4 Soaked Walnuts & 1 tbsp Flaxseed Powder',
        servingSize: '1 cup infusion + 15g walnuts + 10g flaxseed',
        calories: 145,
        proteinG: 3.5,
        carbsG: 4.0,
        fatG: 12.5,
        fiberG: 3.8,
        keyNutrientHighlights: 'Omega-3 ALA: 3.7g, Magnesium: 62mg',
        dietarySuitability: ['Vegetarian', 'Vegan', 'Lactose-Free'],
        whyRecommended: 'Provides essential plant omega-3 fatty acids to reduce inflammatory cytokines; cinnamon enhances insulin receptor sensitivity.',
        ayurvedicNote: 'Warming Virya stimulates peripheral micro-circulation and dissolves Kapha stickiness.',
      },
      {
        type: 'Lunch',
        title: 'Ancient Barley (Jav) & Mixed Vegetable Khichdi with Low-Fat Curd',
        servingSize: '1 bowl khichdi (250g) + 1 small katori curd (100g)',
        calories: 360,
        proteinG: 13.5,
        carbsG: 56.0,
        fatG: 6.0,
        fiberG: 9.2,
        keyNutrientHighlights: 'Soluble Beta-Glucan Fibre: 9.2g, Calcium: 140mg',
        dietarySuitability: ['Vegetarian'],
        whyRecommended: 'Barley has the lowest glycemic index among Indian grains; beta-glucans trap cholesterol and slow glucose absorption.',
        ayurvedicNote: 'Charaka Samhita specifically names Yava (Barley) as supreme food for scraping Medo Dhatu (adiposity) and opening blocked Artava channels.',
      },
      {
        type: 'Evening Snack',
        title: 'Boiled Kala Chana Chaat with Cucumber, Tomato & Lemon Juice',
        servingSize: '1 bowl (120g)',
        calories: 160,
        proteinG: 7.5,
        carbsG: 26.0,
        fatG: 2.0,
        fiberG: 6.5,
        keyNutrientHighlights: 'Fibre: 6.5g, Iron: 3.2mg, Low-GI Carbohydrates',
        dietarySuitability: ['Vegetarian', 'Vegan', 'Lactose-Free'],
        whyRecommended: 'Complex carbs and high fibre curb evening sugar cravings without triggering evening reactive hypoglycemia.',
        ayurvedicNote: 'Astringent (Kashaya) taste clears Kapha moisture and keeps mind clear and active.',
      },
      {
        type: 'Dinner',
        title: 'Steamed Tofu / Paneer Tikka with Sautéed French Beans & Carrots',
        servingSize: '1 plate (200g)',
        calories: 270,
        proteinG: 16.5,
        carbsG: 14.0,
        fatG: 12.0,
        fiberG: 5.0,
        keyNutrientHighlights: 'High Protein: 16.5g, Low-Carb Evening, Calcium: 220mg',
        dietarySuitability: ['Vegetarian', 'Lactose-Free (with Tofu)'],
        whyRecommended: 'Low-carbohydrate, high-protein evening dinner supports nighttime metabolic rest and reduces nocturnal insulin resistance.',
        ayurvedicNote: 'Easy to digest before bedtime; season with cumin, turmeric, and black pepper to prevent gas.',
      },
    ],
  },

  PREGNANCY: {
    id: 'PREGNANCY',
    stageKey: 'PREGNANCY',
    title: 'Pregnancy Care & Vitality',
    sanskritSubtitle: 'Garbhini Paricharya',
    badge: 'Prenatal Vitality',
    accentColor: '#9a3412', // amber-800
    bgColor: '#fffbeb', // amber-50
    borderColor: '#fde68a', // amber-200
    description: 'Safe, trimester-specific nutritional education and meal planning supporting maternal vitality (Ojas) and embryonic tissue formation (Dhatu Samya) under clinical safety guidelines.',
    clinicalObjective: 'Provide adequate protein, bioavailable iron, folate, calcium, and iodine for maternal blood expansion and fetal organogenesis while enforcing strict prenatal food safety rules.',
    primaryClinicalReference: 'ICMR-NIN 2024 Dietary Guidelines for Indian Pregnant Women & WHO Antenatal Nutrition Guidelines',
    keyNutrientIds: ['folate', 'iron', 'calcium', 'protein', 'vitaminB12', 'omega3'],
    ayurvedicPrinciples: {
      doshaFocus: 'All three Doshas must remain in delicate equilibrium; Vata must be kept especially calm and grounded to protect the Garbha (fetus).',
      agniApproach: 'Vishamagni in Trimester 1 (nausea/aversions), transforming into Teekshnagni in Trimester 2/3 as fetal demands peak. Food must be soothing, Sattvic, and freshly cooked.',
      traditionalConcept: 'Garbhini Paricharya provides monthly dietary protocols: cooling fluids and milk in early months, ghee and nourishing grains in mid-pregnancy, and Apana Vayu soothing soups in late pregnancy.',
      preparationGuidelines: [
        'Always wash produce thoroughly and cook food fully. Serve food warm and freshly prepared within 3 hours.',
        'Incorporate mild digestive spices: Green Cardamom (Elaichi), Cumin (Jeera), and fresh Mint (Pudina) for nausea.',
        'Emphasize pure A2 Cow Ghee, organic milk, soaked almonds, and naturally sweet seasonal fruits.',
      ],
      traditionalCautions: [
        'NEVER consume raw or undercooked eggs, unpasteurized dairy, raw sprouts, or street foods (high Listeria/Salmonella risk).',
        'Avoid raw/unripe papaya and excessive pineapple (contains papain and bromelain traditionally associated with uterine contractions).',
        'Avoid intense hot pungents (excessive black mustard, high red chilies, dried fenugreek) that generate excessive internal heat (Ushna Virya).',
        'DO NOT take commercial Ayurvedic churnas, bhasmas, or herbal concoctions without written obstetrician approval.',
      ],
    },
    sampleMeals: [
      {
        type: 'Breakfast',
        title: 'Warm Cardamom Milk with Dry Roasted Poha / Suji Upma & Steamed Peas',
        servingSize: '1 bowl upma (180g) + 1 cup warm pasteurized milk (150ml)',
        calories: 310,
        proteinG: 9.5,
        carbsG: 48.0,
        fatG: 7.5,
        fiberG: 4.2,
        keyNutrientHighlights: 'Calcium: 210mg, Folate: 75mcg, Gentle on Morning Nausea',
        dietarySuitability: ['Vegetarian'],
        whyRecommended: 'Light, bland complex carbohydrates soothe early morning nausea; pasteurized milk provides immediate bioavailable calcium.',
        ayurvedicNote: 'Madhura (sweet) and Sita (cooling) Rasa nourishes the embryonic cells (Rasa Dhatu).',
      },
      {
        type: 'Mid-Morning',
        title: 'Fresh Coconut Water & Sweet Seasonal Fruit Plate (Pomegranate & Sweet Lime)',
        servingSize: '1 glass coconut water (200ml) + 1 small katori fruit (100g)',
        calories: 115,
        proteinG: 2.0,
        carbsG: 26.0,
        fatG: 0.5,
        fiberG: 3.5,
        keyNutrientHighlights: 'Potassium: 350mg, Vitamin C: 45mg (Catalyst for Iron)',
        dietarySuitability: ['Vegetarian', 'Vegan', 'Lactose-Free'],
        whyRecommended: 'Restores vital electrolytes, sustains amniotic fluid volume, and delivers natural Vitamin C to enhance lunch iron uptake.',
        ayurvedicNote: 'Tarpana (deeply hydrating) and Hridya (heart and mind soothing).',
      },
      {
        type: 'Lunch',
        title: 'Wholesome Moong Dal Khichdi with Mixed Veggies, Desi Ghee & Fresh Curd',
        servingSize: '1 large bowl khichdi (250g) + 1 katori curd (120g)',
        calories: 420,
        proteinG: 15.0,
        carbsG: 62.0,
        fatG: 10.5,
        fiberG: 7.0,
        keyNutrientHighlights: 'Protein: 15g, Calcium: 190mg, Folate: 95mcg',
        dietarySuitability: ['Vegetarian'],
        whyRecommended: 'Complete amino acid profile with balanced carbohydrates and healthy fats essential for fetal organ formation.',
        ayurvedicNote: 'Sattvic and Ojas-building; A2 Ghee lubricates bodily tissues and nourishes fetal nervous tissue.',
      },
      {
        type: 'Evening Snack',
        title: 'Roasted Makhana with 5 Soaked Almonds & 2 Soft Medjool Dates',
        servingSize: '1 small bowl (30g makhana + nuts/dates)',
        calories: 165,
        proteinG: 4.2,
        carbsG: 28.0,
        fatG: 3.8,
        fiberG: 3.0,
        keyNutrientHighlights: 'Magnesium: 58mg, Calcium: 60mg, Natural Energy',
        dietarySuitability: ['Vegetarian', 'Vegan', 'Lactose-Free'],
        whyRecommended: 'Dates supply bioavailable energy and minerals; almonds provide Vitamin E and healthy monounsaturated fats.',
        ayurvedicNote: 'Dhatuvardhaka (nourishes all 7 bodily tissues); prevents evening maternal exhaustion.',
      },
      {
        type: 'Dinner',
        title: 'Soft Whole Wheat Chapati with Mild Lauki-Chana Dal Curry',
        servingSize: '2 soft chapatis + 1 katori curry (150g)',
        calories: 340,
        proteinG: 11.5,
        carbsG: 54.0,
        fatG: 6.5,
        fiberG: 6.8,
        keyNutrientHighlights: 'Fibre: 6.8g, Easy Digestibility, Hydration: Moderate',
        dietarySuitability: ['Vegetarian'],
        whyRecommended: 'Easily assimilated dinner that prevents night-time acidity and reflux; supports overnight steady blood sugar.',
        ayurvedicNote: 'Bottle gourd (Lauki) cools internal Pitta heat and ensures sound, uninterrupted sleep.',
      },
    ],
  },

  POSTPARTUM: {
    id: 'POSTPARTUM',
    stageKey: 'POSTPARTUM',
    title: 'Postpartum Restorative Recovery',
    sanskritSubtitle: 'Sutika Paricharya',
    badge: 'Maternal Healing',
    accentColor: '#047857', // emerald-700
    bgColor: '#ecfdf5', // emerald-50
    borderColor: '#a7f3d0', // emerald-200
    description: 'Evidence-based maternal recovery education supporting tissue healing, energy restoration, and individualized lactation nutrition during the postpartum period.',
    clinicalObjective: 'Support surgical or perineal tissue recovery, replenish maternal nutrient reserves (iron, calcium, protein), promote healthy breast milk composition for nursing mothers, and ensure digestive ease.',
    primaryClinicalReference: 'WHO Postnatal Care Recommendations (2022) & ICMR-NIN 2024 Dietary Guidelines for Lactating Women',
    keyNutrientIds: ['protein', 'calcium', 'iron', 'vitaminB12', 'vitaminD', 'fibre'],
    ayurvedicPrinciples: {
      doshaFocus: 'Following delivery, the physical body experiences severe Vata aggravation (Sunyata - emptiness in the abdomen and depleted Dhatus). Warm, unctuous care is essential.',
      agniApproach: 'Atyanta Manda Agni (deeply weakened digestive fire post-labor). Digestion must be carefully rekindled with light congees (Yavagu) before transitioning to denser foods.',
      traditionalConcept: 'Sutika Paricharya (the sacred 40-day maternal rest window) emphasizes warm baths, abdominal binding, rest, and Stanyajanana (breast milk nourishing) foods.',
      preparationGuidelines: [
        'Cook all foods completely soft with pure A2 Desi Cow Ghee, Cumin, and Ginger.',
        'For nursing mothers: Incorporate fennel (Saunf), dill seeds (Suva), and boiled garlic in moderation.',
        'Drink only warm, pre-boiled water to prevent digestive stagnation and colic in nursing infants.',
      ],
      traditionalCautions: [
        'Do NOT consume cold, dry, or raw foods during the first 4–6 weeks post-delivery.',
        'Do not undertake extreme weight-loss diets or intense detox regimens while nursing; caloric restriction impairs milk volume.',
        'Do NOT use unregulated galactagogue supplements or heavy herbal powders without pediatrician/obstetrician approval.',
      ],
    },
    sampleMeals: [
      {
        type: 'Breakfast',
        title: 'Warm Spiced Broken Wheat (Dalia) Porridge with A2 Ghee & Crushed Almonds',
        servingSize: '1 bowl (250g)',
        calories: 280,
        proteinG: 8.5,
        carbsG: 46.0,
        fatG: 7.5,
        fiberG: 5.5,
        keyNutrientHighlights: 'Protein: 8.5g, Iron: 2.8mg, Gentle Warmth: High',
        dietarySuitability: ['Vegetarian'],
        whyRecommended: 'Broken wheat is soft on healing pelvic tissues and provides sustained glucose for milk production.',
        ayurvedicNote: 'Deepana and Balya; pacifies post-delivery Vata turbulence in the lower abdomen.',
      },
      {
        type: 'Mid-Morning',
        title: 'Warm Roasted Cumin & Fennel Seed Water with 1 Small Traditional Gond Ladoo',
        servingSize: '1 glass warm infusion (200ml) + 1 small ladoo (25g)',
        calories: 140,
        proteinG: 2.5,
        carbsG: 16.0,
        fatG: 7.0,
        fiberG: 1.5,
        keyNutrientHighlights: 'Hydration: 200ml, Calcium: 45mg, Healthy Fats',
        dietarySuitability: ['Vegetarian'],
        whyRecommended: 'Fluid intake is the primary driver of healthy milk volume; edible gum (Gond) supplies traditional musculoskeletal support.',
        ayurvedicNote: 'Jeeraka is supreme for rekindling Agni and cleansing the uterus post-delivery.',
      },
      {
        type: 'Lunch',
        title: 'Soft Moong Dal & Rice Khichdi with Boiled Garlic Tadka & Stewed Bottle Gourd',
        servingSize: '1 large bowl (250g) + 1 tbsp pure cow ghee',
        calories: 410,
        proteinG: 14.0,
        carbsG: 58.0,
        fatG: 11.0,
        fiberG: 6.5,
        keyNutrientHighlights: 'Protein: 14g, Easy Absorption: High, Iron: 3.5mg',
        dietarySuitability: ['Vegetarian'],
        whyRecommended: 'Easily digestible proteins support wound collagen synthesis (perineal tears or C-section incision) without causing gas.',
        ayurvedicNote: 'Garlic (Lashuna) is traditionally revered in Sutika Paricharya as a natural galactagogue and Vata pacifier.',
      },
      {
        type: 'Evening Snack',
        title: 'Warm Turmeric Spiced Milk with Pinch of Nutmeg & Roasted Makhana',
        servingSize: '1 cup milk (150ml) + 1 small bowl makhana (25g)',
        calories: 175,
        proteinG: 6.5,
        carbsG: 20.0,
        fatG: 6.5,
        fiberG: 2.0,
        keyNutrientHighlights: 'Calcium: 190mg, Tryptophan: Sleep Support, Magnesium: 35mg',
        dietarySuitability: ['Vegetarian'],
        whyRecommended: 'Promotes restorative sleep between infant feedings; calcium directly supports lactation needs.',
        ayurvedicNote: 'Nutmeg (Jaiphal) calms maternal postpartum nervous exhaustion and encourages sound rest.',
      },
      {
        type: 'Dinner',
        title: 'Light Masoor Dal Soup with Steamed Carrots & Soft Phulka with Ghee',
        servingSize: '1 bowl soup (200ml) + 2 soft phulkas',
        calories: 330,
        proteinG: 12.5,
        carbsG: 50.0,
        fatG: 6.5,
        fiberG: 6.0,
        keyNutrientHighlights: 'Protein: 12.5g, Iron: 3.1mg, Hydration: Moderate',
        dietarySuitability: ['Vegetarian'],
        whyRecommended: 'Non-gassy lentil soup provides clean amino acids for overnight tissue recovery while keeping the stomach light.',
        ayurvedicNote: 'Prevents Ama buildup overnight and maintains clear micro-channels (Srotas).',
      },
    ],
  },

  MENOPAUSE: {
    id: 'MENOPAUSE',
    stageKey: 'MENOPAUSE',
    title: 'Menopause & Longevity Wellness',
    sanskritSubtitle: 'Rajonivritti Paricharya',
    badge: 'Graceful Transition',
    accentColor: '#0f766e', // teal-700
    bgColor: '#f0fdfa', // teal-50
    borderColor: '#99f6e4', // teal-200
    description: 'Evidence-based nutritional and lifestyle guidance for perimenopause, menopause, and postmenopause, prioritizing bone mineral density, sleep continuity, and cardiovascular health.',
    clinicalObjective: 'Preserve bone mineral density (Asthi Dhatu), sustain lean muscle mass, mitigate vasomotor symptoms (hot flashes), and protect cardiovascular health without unverified hormone-reversal claims.',
    primaryClinicalReference: 'NIH National Institute on Aging (NIA) Menopause Health Guidelines & ICMR-NIN 2024 Adult Female Nutrient Requirements',
    keyNutrientIds: ['calcium', 'vitaminD', 'protein', 'magnesium', 'vitaminB12', 'fibre'],
    ayurvedicPrinciples: {
      doshaFocus: 'Menopause (Rajonivritti) represents the natural transition into the Vata stage of life (Vardhakya). Vata naturally increases, manifesting as dryness, sleep changes, and bone depletion (Asthi Kshaya).',
      agniApproach: 'Agni fluctuates between Vishamagni and Mandagni. Nutrition must be nourishing (Brimhana) and grounding without being excessively heavy or clogging.',
      traditionalConcept: 'Emphasis on Asthi Dhatu (bone tissue) nourishment using sesame seeds (Til), A2 milk, ragi, and Pitta-coolingSheetali pranayama to alleviate hot flashes.',
      preparationGuidelines: [
        'Incorporate unctuous (Snigdha) foods like soaked almonds, pure cow ghee, and cold-pressed sesame oil to counteract systemic internal dryness.',
        'Favor calcium-dense traditional whole foods: Ragi, Roasted White Sesame Seeds, and Dark Leafy Greens.',
        'Sip cooling fennel and coriander seed water during afternoon hours if hot flashes or internal heat surges occur.',
      ],
      traditionalCautions: [
        'Avoid excessive caffeine, alcohol, and extremely fiery hot red chilies which trigger adrenergic surges and hot flashes.',
        'Do not rely on unverified phytoestrogen megadoses or unregulated herbal extracts.',
        'Consult a gynecologist immediately if unexpected vaginal bleeding occurs in postmenopause.',
      ],
    },
    sampleMeals: [
      {
        type: 'Breakfast',
        title: 'Sprouted Ragi & Sesame (Til) Dosa with Fresh Coconut Coriander Chutney',
        servingSize: '2 medium dosas (140g) + 2 tbsp chutney',
        calories: 260,
        proteinG: 7.2,
        carbsG: 42.0,
        fatG: 6.5,
        fiberG: 6.8,
        keyNutrientHighlights: 'Calcium: 245mg (High Bone Density Support), Magnesium: 55mg',
        dietarySuitability: ['Vegetarian', 'Vegan', 'Lactose-Free'],
        whyRecommended: 'Delivers nearly 25% of the daily calcium target from whole food sources; ragi and sesame seeds support bone mineral preservation.',
        ayurvedicNote: 'Sesame (Tila) is classical Rasayana for Asthi Dhatu (bones) and balances systemic Vata dryness.',
      },
      {
        type: 'Mid-Morning',
        title: 'Cooling Fennel (Saunf) & Coriander Seed Infusion with 5 Soaked Almonds',
        servingSize: '1 glass infusion (200ml) + 5 almonds (8g)',
        calories: 60,
        proteinG: 1.8,
        carbsG: 3.5,
        fatG: 4.5,
        fiberG: 1.5,
        keyNutrientHighlights: 'Pitta Cooling: High, Hydration: 200ml, Vitamin E: 2mg',
        dietarySuitability: ['Vegetarian', 'Vegan', 'Lactose-Free'],
        whyRecommended: 'Naturally cools vasomotor surges and soothes internal heat sensations without medications.',
        ayurvedicNote: 'Sita Virya (cooling energy) pacifies agitated Pitta that triggers daytime hot flashes.',
      },
      {
        type: 'Lunch',
        title: 'Tofu / Paneer Curry with Sautéed Palak & 2 Multigrain Jowar Rotis',
        servingSize: '1 katori curry (150g) + 2 rotis + cucumber salad',
        calories: 390,
        proteinG: 17.5,
        carbsG: 48.0,
        fatG: 12.0,
        fiberG: 8.5,
        keyNutrientHighlights: 'Protein: 17.5g, Calcium: 310mg, Iron: 3.8mg',
        dietarySuitability: ['Vegetarian', 'Lactose-Free (with Tofu)'],
        whyRecommended: 'High protein preserves lean muscle tissue; soy/tofu provides natural dietary isoflavones; dark greens supply magnesium and calcium.',
        ayurvedicNote: 'Balances both Vata (with warmth and healthy fats) and Pitta (with green leafy cooling properties).',
      },
      {
        type: 'Evening Snack',
        title: 'Golden Roasted Flaxseeds & Pumpkin Seeds Mix with Herbal Chamomile Tea',
        servingSize: '2 tbsp seed mix (20g) + 1 cup tea (150ml)',
        calories: 125,
        proteinG: 5.0,
        carbsG: 5.0,
        fatG: 9.5,
        fiberG: 3.8,
        keyNutrientHighlights: 'Omega-3 ALA: 1.8g, Magnesium: 78mg, Lignans',
        dietarySuitability: ['Vegetarian', 'Vegan', 'Lactose-Free'],
        whyRecommended: 'Flaxseed lignans provide gentle plant-based hormonal modulation; magnesium calms the evening nervous system for sleep.',
        ayurvedicNote: 'Snigdha (unctuous) quality soothes dry skin, joint crepitus, and nervous system agitation.',
      },
      {
        type: 'Dinner',
        title: 'Comforting Moong & Turmeric Vegetable Stew with Steamed Brown Basmati Rice',
        servingSize: '1 bowl stew (200ml) + 1 small katori rice (100g)',
        calories: 310,
        proteinG: 11.0,
        carbsG: 52.0,
        fatG: 5.0,
        fiberG: 6.2,
        keyNutrientHighlights: 'Digestive Comfort: High, Anti-inflammatory: High',
        dietarySuitability: ['Vegetarian', 'Vegan', 'Lactose-Free'],
        whyRecommended: 'Warm, easily digested dinner eaten 2–3 hours before bed minimizes sleep disruptions and nighttime reflux.',
        ayurvedicNote: 'Turmeric (Haridra) and Cumin (Jeera) keep micro-channels clear and reduce overnight joint stiffness.',
      },
    ],
  },
};

export const WOMENS_HEALTH_JOURNEYS = HEALTH_JOURNEYS_DATA;
