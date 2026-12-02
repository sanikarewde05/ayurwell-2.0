// ============================================================================
// AYURWELL DISEASE-BASED NUTRITION KNOWLEDGE BASE & CLINICAL EVIDENCE
// Standards & References:
// 1. ICMR - National Institute of Nutrition (NIN) Dietary Guidelines for Indians (2024)
// 2. Indian Food Composition Tables (IFCT 2017)
// 3. American Diabetes Association (ADA) Standards of Care (2024)
// 4. NHLBI Dietary Approaches to Stop Hypertension (DASH Eating Plan)
// 5. WHO Guideline: Sodium intake for adults and children (2023)
// 6. Monash University International PCOS Guidelines (2023)
// 7. NIDDK / ACG Clinical Guidelines for GERD (2023)
// 8. WHO Global Anaemia Prevention & Nutritional Strategies (2023)
// 9. WHO Guidelines on Obesity & Energy Balance (2024)
// 10. American Heart Association (AHA) Cardiovascular Nutrition Guidelines (2023)
// 11. American Thyroid Association (ATA) & KDIGO Renal Guidelines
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
  jurisdiction: 'India (ICMR-NIN)' | 'Global (WHO)' | 'International Guideline' | 'USA (NIH/ADA/AHA)';
  evidenceLevel: EvidenceClassification;
  lastReviewedDate: string;
}

export const SCIENTIFIC_REFERENCES: Record<string, ScientificReference> = {
  ICMR_NIN_2024: {
    key: 'ICMR_NIN_2024',
    title: 'Dietary Guidelines for Indians (2024)',
    publisher: 'ICMR - National Institute of Nutrition, Hyderabad',
    year: 2024,
    url: 'https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI07052024P.pdf',
    scope: 'Indian RDA, EAR, nutrient requirements across non-communicable diseases and life stages, my plate for the day',
    jurisdiction: 'India (ICMR-NIN)',
    evidenceLevel: 'Official nutrition guidance',
    lastReviewedDate: '2024-05-07',
  },
  IFCT_2017: {
    key: 'IFCT_2017',
    title: 'Indian Food Composition Tables (IFCT 2017)',
    publisher: 'ICMR - National Institute of Nutrition',
    year: 2017,
    url: 'https://www.nin.res.in/ebooks/IFCT2017.pdf',
    scope: 'Chemical nutrient profiling of 528 Indian regional whole foods per 100g edible portion',
    jurisdiction: 'India (ICMR-NIN)',
    evidenceLevel: 'Official nutrition guidance',
    lastReviewedDate: '2017-01-01',
  },
  ADA_2024: {
    key: 'ADA_2024',
    title: 'Standards of Care in Diabetes – 2024',
    publisher: 'American Diabetes Association (ADA)',
    year: 2024,
    url: 'https://diabetesjournals.org/care/issue',
    scope: 'Medical Nutrition Therapy, carbohydrate quality, portion regulation, hypoglycemia safety & glycemic index',
    jurisdiction: 'USA (NIH/ADA/AHA)',
    evidenceLevel: 'Strong guideline support',
    lastReviewedDate: '2024-01-01',
  },
  NHLBI_DASH: {
    key: 'NHLBI_DASH',
    title: 'DASH Eating Plan (Dietary Approaches to Stop Hypertension)',
    publisher: 'National Heart, Lung, and Blood Institute (NHLBI / NIH)',
    year: 2023,
    url: 'https://www.nhlbi.nih.gov/education/dash-eating-plan',
    scope: 'Electrolyte balance (sodium reduction, potassium, magnesium, calcium) for systemic vascular blood pressure management',
    jurisdiction: 'USA (NIH/ADA/AHA)',
    evidenceLevel: 'Strong guideline support',
    lastReviewedDate: '2023-12-01',
  },
  WHO_SALT_2023: {
    key: 'WHO_SALT_2023',
    title: 'WHO Global Report on Sodium Intake Reduction',
    publisher: 'World Health Organization (WHO)',
    year: 2023,
    url: 'https://www.who.int/news-room/fact-sheets/detail/salt-reduction',
    scope: 'Population target of < 2,000 mg sodium / day (< 5g salt / day) to mitigate cardiovascular mortality and arterial stiffness',
    jurisdiction: 'Global (WHO)',
    evidenceLevel: 'Strong guideline support',
    lastReviewedDate: '2023-09-14',
  },
  MONASH_PCOS_2023: {
    key: 'MONASH_PCOS_2023',
    title: 'International Evidence-Based Guideline for the Assessment and Management of Polycystic Ovary Syndrome (PCOS)',
    publisher: 'Monash University / ESHRE / ASRM',
    year: 2023,
    url: 'https://www.monash.edu/__data/assets/pdf_file/0003/3379521/Evidence-Based-Guidelines-2023.pdf',
    scope: 'Nutritional therapy targeting hyperinsulinemia, non-restrictive high-fiber dietary approaches, ovulatory support',
    jurisdiction: 'International Guideline',
    evidenceLevel: 'Strong guideline support',
    lastReviewedDate: '2023-08-01',
  },
  NIDDK_GERD: {
    key: 'NIDDK_GERD',
    title: 'Acid Reflux (GER & GERD) in Adults: Diagnosis & Diet Management',
    publisher: 'National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK / NIH)',
    year: 2023,
    url: 'https://www.niddk.nih.gov/health-information/digestive-diseases/acid-reflux-ger-gerd-adults',
    scope: 'Trigger identification, meal volume regulation, gastric emptying preservation, lower esophageal sphincter protection',
    jurisdiction: 'USA (NIH/ADA/AHA)',
    evidenceLevel: 'Official nutrition guidance',
    lastReviewedDate: '2023-10-20',
  },
  WHO_ANEMIA: {
    key: 'WHO_ANEMIA',
    title: 'Global Anaemia Reduction Framework & Nutritional Strategies',
    publisher: 'World Health Organization (WHO)',
    year: 2023,
    url: 'https://www.who.int/publications/i/item/9789240000124',
    scope: 'Iron bioavailability, non-heme iron conversion via ascorbic acid, phytate reduction techniques & differential diagnosis',
    jurisdiction: 'Global (WHO)',
    evidenceLevel: 'Strong guideline support',
    lastReviewedDate: '2023-06-30',
  },
  WHO_OBESITY: {
    key: 'WHO_OBESITY',
    title: 'Obesity and Overweight: Factsheet and Sustainable Energy Balance',
    publisher: 'World Health Organization (WHO)',
    year: 2024,
    url: 'https://www.who.int/news-room/fact-sheets/detail/obesity-and-overweight',
    scope: 'Energy density reduction, dietary satiety index, avoiding restrictive crash diets, long-term metabolic health preservation',
    jurisdiction: 'Global (WHO)',
    evidenceLevel: 'Strong guideline support',
    lastReviewedDate: '2024-03-01',
  },
  AHA_LIPID: {
    key: 'AHA_LIPID',
    title: 'Dietary Guidance to Improve Cardiovascular Health: A Scientific Statement',
    publisher: 'American Heart Association (AHA)',
    year: 2023,
    url: 'https://www.heart.org/en/healthy-living/healthy-eating',
    scope: 'Saturated fat replacement with MUFA/PUFA, viscous soluble fiber for LDL bile acid binding, plant phytosterols',
    jurisdiction: 'USA (NIH/ADA/AHA)',
    evidenceLevel: 'Strong guideline support',
    lastReviewedDate: '2023-11-15',
  },
  ATA_THYROID: {
    key: 'ATA_THYROID',
    title: 'Clinical Practice Guidelines for Thyroid Disorders & Nutrient Interactions',
    publisher: 'American Thyroid Association (ATA)',
    year: 2024,
    url: 'https://www.thyroid.org/professionals/ata-professional-guidelines/',
    scope: 'Iodine sufficiency vs excess risk, selenium deiodinase cofactors, levothyroxine drug-nutrient chelation separation rules',
    jurisdiction: 'USA (NIH/ADA/AHA)',
    evidenceLevel: 'Strong guideline support',
    lastReviewedDate: '2024-02-10',
  },
  KDIGO_RENAL: {
    key: 'KDIGO_RENAL',
    title: 'KDIGO Clinical Practice Guideline for the Management of Chronic Kidney Disease',
    publisher: 'Kidney Disease: Improving Global Outcomes (KDIGO)',
    year: 2024,
    url: 'https://kdigo.org/guidelines/ckd-evaluation-and-management/',
    scope: 'Potassium, protein, and phosphorus restriction criteria in renal impairment, hyperkalemia safety protocols',
    jurisdiction: 'International Guideline',
    evidenceLevel: 'Strong guideline support',
    lastReviewedDate: '2024-03-12',
  },
};

// ============================================================================
// VERIFIED NUTRIENT PROFILES FOR DISEASE MANAGEMENT
// ============================================================================

export interface FoodSourceItem {
  food: string;
  serving: string;
  amount: string;
  ifctCode?: string;
}

export interface DiseaseNutrientProfile {
  id: string;
  name: string;
  targetIntake: string;
  functionInBody: string;
  conditionRelevance: Record<string, string>;
  foodSources: {
    vegetarian: FoodSourceItem[];
    nonVegetarian: FoodSourceItem[];
  };
  absorptionPairing: string;
  safetyPrecaution: string;
  scientificRefKey: string;
  evidenceLevel: EvidenceClassification;
}

export const DISEASE_NUTRIENTS: Record<string, DiseaseNutrientProfile> = {
  fiber: {
    id: 'fiber',
    name: 'Dietary Fiber (Soluble & Insoluble)',
    targetIntake: '35 - 40 g / day (ICMR-NIN 2024)',
    functionInBody: 'Slows gastric emptying, blunts glucose absorption peaks, binds luminal bile acids to lower LDL, and feeds beneficial microbiome to produce anti-inflammatory SCFAs.',
    conditionRelevance: {
      'Diabetes': 'Lowers postprandial blood glucose spikes and improves systemic insulin sensitivity.',
      'High Cholesterol': 'Viscous soluble beta-glucan binds intestinal bile acids, accelerating hepatic LDL clearance.',
      'Obesity / Weight Management': 'Expands intraluminal gastric volume, prolonging fullness hormones (PYY, GLP-1).',
      'PCOS': 'Aids hepatic estrogen clearance and moderates post-meal insulin surges.',
      'General Digestive Health': 'Regulates stool transit time and provides prebiotics for bifidobacteria.',
    },
    foodSources: {
      vegetarian: [
        { food: 'Methi (Fenugreek) Seeds (soaked)', serving: '1 tbsp (12g soaked)', amount: '3.2 g', ifctCode: 'C014' },
        { food: 'Whole Moong Dal (cooked)', serving: '1 katori (100g cooked)', amount: '4.8 g', ifctCode: 'C005' },
        { food: 'Barley / Jau Porridge', serving: '1 bowl (150g)', amount: '6.0 g', ifctCode: 'A004' },
        { food: 'Rolled Oats (cooked)', serving: '1 bowl (150g)', amount: '4.5 g', ifctCode: 'A006' },
        { food: 'Guava (Amrood) with seeds', serving: '1 medium fruit (100g)', amount: '5.4 g', ifctCode: 'F018' },
        { food: 'Psyllium Husk (Isabgol)', serving: '1 tbsp (7g)', amount: '5.0 g', ifctCode: 'F099' },
      ],
      nonVegetarian: [
        { food: 'N/A - Pure plant structural carbohydrate', serving: '-', amount: '0.0 g' },
      ],
    },
    absorptionPairing: 'Gradually increase fiber intake accompanied by at least 2.5 - 3.0 liters of warm water daily to prevent intestinal cramping or gas.',
    safetyPrecaution: 'In active IBS diarrhea or acute diverticulitis flare, reduce coarse insoluble roughage temporarily and focus on gentle soluble mucilaginous sources.',
    scientificRefKey: 'ICMR_NIN_2024',
    evidenceLevel: 'Official nutrition guidance',
  },
  protein: {
    id: 'protein',
    name: 'Adequate Lean & Bioavailable Protein',
    targetIntake: '0.8 - 1.2 g / kg body weight (ICMR-NIN 2024)',
    functionInBody: 'Builds and repairs cell structures, supports cellular enzymes, synthesizes peptide hormones, and preserves active skeletal muscle mass during metabolic stress.',
    conditionRelevance: {
      'Diabetes': 'Maintains muscle glucose sink and increases meal satiety without spiking insulin.',
      'Obesity / Weight Management': 'Protects resting metabolic rate (BMR) and maximizes diet-induced thermogenesis.',
      'PCOS': 'Stabilizes glycemic responses and provides amino acids for neurotransmitter regulation.',
      'Anemia / Iron Deficiency': 'Provides globin peptide backbone for erythrocyte hemoglobin formation.',
      'Thyroid-related Nutrition Support': 'Furnishes L-tyrosine building blocks necessary for thyroid hormone synthesis.',
    },
    foodSources: {
      vegetarian: [
        { food: 'Sprouted Moong Beans', serving: '1 katori (100g)', amount: '8.2 g', ifctCode: 'C005' },
        { food: 'Chana Dal (Bengal gram)', serving: '1 katori cooked (100g)', amount: '7.8 g', ifctCode: 'C002' },
        { food: 'Roasted Chana Sattu', serving: '2 tbsp (30g)', amount: '7.2 g', ifctCode: 'C003' },
        { food: 'Low-fat A2 Paneer', serving: '50g cubes', amount: '9.5 g', ifctCode: 'M004' },
        { food: 'Soy Chunks (Nutrela, boiled)', serving: '30g dry wt', amount: '15.6 g', ifctCode: 'C022' },
      ],
      nonVegetarian: [
        { food: 'Boiled Egg Whites', serving: '2 large egg whites', amount: '7.2 g' },
        { food: 'Skinless Chicken Breast (grilled)', serving: '100g cooked', amount: '26.0 g' },
        { food: 'Steamed Rohu / Catla Fish', serving: '100g cooked', amount: '18.5 g' },
      ],
    },
    absorptionPairing: 'Combine legumes with digestive spices (ginger, hing, cumin, black pepper) to kindle Agni and avoid bloating from oligosaccharide fermentation.',
    safetyPrecaution: 'CRITICAL: In diagnosed Chronic Kidney Disease (CKD Stage 3-5), protein intake must be restricted under nephrology supervision (typically 0.6 - 0.8 g/kg) to limit nitrogenous waste accumulation.',
    scientificRefKey: 'ICMR_NIN_2024',
    evidenceLevel: 'Official nutrition guidance',
  },
  potassium: {
    id: 'potassium',
    name: 'Potassium (Vascular Relaxant & Natriuretic)',
    targetIntake: '3,500 - 4,700 mg / day (DASH / WHO Guidelines)',
    functionInBody: 'Major intracellular cation, stimulates renal sodium excretion, reduces systemic arterial wall tension, and blunts pressor responsiveness.',
    conditionRelevance: {
      'Hypertension': 'Directly counteracts sodium-induced water retention and reduces peripheral vascular resistance.',
      'High Cholesterol': 'Enhances vascular endothelial cell elasticity alongside soluble fiber.',
      'Diabetes': 'Maintains cellular membrane potential and supports metabolic cellular glucose uptake.',
    },
    foodSources: {
      vegetarian: [
        { food: 'Tender Coconut Water', serving: '1 glass (200 ml)', amount: '480 mg', ifctCode: 'F012' },
        { food: 'Cooked Spinach (Palak)', serving: '1 katori (100g)', amount: '460 mg', ifctCode: 'B023' },
        { food: 'Boiled Sweet Potato (Shakarkandi)', serving: '1 medium (120g)', amount: '410 mg', ifctCode: 'D018' },
        { food: 'Banana (Kela)', serving: '1 medium (100g)', amount: '358 mg', ifctCode: 'F005' },
        { food: 'Whole Lentils (Masoor dal)', serving: '1 katori cooked (100g)', amount: '370 mg', ifctCode: 'C011' },
      ],
      nonVegetarian: [
        { food: 'Steamed Salmon / Rohu Fish', serving: '100g cooked', amount: '380 mg' },
        { food: 'Chicken Breast (cooked)', serving: '100g cooked', amount: '330 mg' },
      ],
    },
    absorptionPairing: 'Consume lightly steamed or sautéed vegetables rather than discarding boiling cooking water to retain water-soluble potassium.',
    safetyPrecaution: 'ABSOLUTE CONTRAINDICATION: Restrict strictly in CKD or in patients taking ACE inhibitors, ARBs, or potassium-sparing diuretics (spironolactone) to avoid lethal cardiac arrhythmias from hyperkalemia.',
    scientificRefKey: 'NHLBI_DASH',
    evidenceLevel: 'Strong guideline support',
  },
  sodium_reduction: {
    id: 'sodium_reduction',
    name: 'Sodium Moderation & Restriction',
    targetIntake: '< 2,000 mg Sodium / day (< 5g Table Salt) (WHO 2023)',
    functionInBody: 'Controls extracellular fluid volume and plasma osmolarity; excessive intake causes hypervolemia and arterial endothelial remodeling.',
    conditionRelevance: {
      'Hypertension': 'Crucial clinical intervention to lower systolic pressure by 5-11 mmHg in salt-sensitive individuals.',
      'GERD / Acid Reflux': 'Excess sodium relaxes lower esophageal sphincter tone and worsens mucosal inflammation.',
      'Obesity / Weight Management': 'Prevents water retention and diminishes craving for calorie-dense ultra-processed savory snacks.',
    },
    foodSources: {
      vegetarian: [
        { food: 'Fresh herbs (Coriander, Mint, Curry leaves)', serving: 'Generous garnish', amount: '< 5 mg Na' },
        { food: 'Lemon juice & Kokum souring', serving: '1 tbsp', amount: '< 2 mg Na' },
        { food: 'Roasted Cumin & Black Pepper seasoning', serving: '1 tsp', amount: '< 3 mg Na' },
        { food: 'Home-steamed Dal without added salt in boiling', serving: '1 katori', amount: '12 mg Na' },
      ],
      nonVegetarian: [
        { food: 'Fresh unprocessed poultry/fish (cooked without sodium marinades)', serving: '100g', amount: '65 mg Na' },
      ],
    },
    absorptionPairing: 'Substitutes salt cravings by enhancing Pitta/Kapha balancing flavors with freshly squeezed lemon juice, amchur, kokum, and roasted jeera powder.',
    safetyPrecaution: 'Do NOT use unregulated "potassium salt substitutes" (Lona salt) without kidney function and electrolyte evaluation.',
    scientificRefKey: 'WHO_SALT_2023',
    evidenceLevel: 'Strong guideline support',
  },
  iron: {
    id: 'iron',
    name: 'Bioavailable Iron (Non-Heme & Heme)',
    targetIntake: '19 mg/day (Men) / 29 mg/day (Women) - ICMR-NIN 2024',
    functionInBody: 'Pivotal core of hemoglobin and myoglobin, delivering oxygen to metabolic tissues and supporting mitochondrial cytochrome energy production.',
    conditionRelevance: {
      'Anemia / Iron Deficiency': 'Primary therapeutic target to restore depleted circulating hemoglobin and marrow ferritin stores.',
      'Thyroid-related Nutrition Support': 'Thyroid peroxidase (TPO) is a heme-dependent enzyme; iron deficiency impairs T3 conversion.',
      'PCOS': 'Protects against microcytic anemia from irregular or heavy ovulatory resumption bleeding.',
    },
    foodSources: {
      vegetarian: [
        { food: 'Moringa (Drumstick Leaves, cooked)', serving: '1 katori (100g)', amount: '6.7 mg', ifctCode: 'B017' },
        { food: 'Garden Cress Seeds (Halim / Aliv, soaked)', serving: '1 tbsp (12g)', amount: '12.0 mg', ifctCode: 'C008' },
        { food: 'Black Chickpeas (Kala Chana, boiled)', serving: '1 katori (100g)', amount: '4.6 mg', ifctCode: 'C002' },
        { food: 'Sprouted Ragi Flour (Finger Millet)', serving: '50g (2 rotis)', amount: '2.5 mg', ifctCode: 'A009' },
        { food: 'Black Raisins (Munakka, soaked overnight)', serving: '10-12 pieces (30g)', amount: '2.1 mg', ifctCode: 'F042' },
      ],
      nonVegetarian: [
        { food: 'Mutton Liver (curry)', serving: '50g cooked', amount: '6.4 mg' },
        { food: 'Whole Boiled Egg', serving: '2 eggs', amount: '2.2 mg' },
        { food: 'Rohu River Fish', serving: '100g cooked', amount: '1.4 mg' },
      ],
    },
    absorptionPairing: 'MANDATORY PAIRING: Always combine plant iron sources with Vitamin C catalysts (lemon juice, raw amla, guava) to reduce insoluble ferric iron to absorbable ferrous state. Separate tea/coffee by at least 2 hours.',
    safetyPrecaution: 'Never take unsupervised high-dose therapeutic iron tablets without serum ferritin confirmation. Excessive unabsorbed iron causes mucosal oxidation and constipation.',
    scientificRefKey: 'WHO_ANEMIA',
    evidenceLevel: 'Strong guideline support',
  },
  magnesium: {
    id: 'magnesium',
    name: 'Magnesium (Neuromuscular & Glycemic Cofactor)',
    targetIntake: '350 - 440 mg / day (ICMR-NIN 2024)',
    functionInBody: 'Enzymatic cofactor for over 300 biochemical reactions including insulin tyrosine kinase phosphorylation, DNA replication, and vascular smooth muscle relaxation.',
    conditionRelevance: {
      'Diabetes': 'Enhances post-receptor insulin signaling and stabilizes fasting blood glucose.',
      'Hypertension': 'Triggers peripheral arterial vasodilation and moderates intracellular calcium overload.',
      'PCOS': 'Calms sympathetic tone, regulates insulin sensitivity, and improves sleep quality.',
      'GERD / Acid Reflux': 'Regulates gastrointestinal smooth muscle contractility and motility.',
    },
    foodSources: {
      vegetarian: [
        { food: 'Pumpkin Seeds (Kaddu ke beej)', serving: '2 tbsp (28g)', amount: '150 mg', ifctCode: 'C018' },
        { food: 'Almonds (soaked & peeled)', serving: '15 nuts (20g)', amount: '54 mg', ifctCode: 'C001' },
        { food: 'Cooked Spinach (Palak)', serving: '1 katori (100g)', amount: '79 mg', ifctCode: 'B023' },
        { food: 'Amaranth (Rajgira) seeds', serving: '50g cooked', amount: '65 mg', ifctCode: 'A001' },
      ],
      nonVegetarian: [
        { food: 'Steamed Rohu / Salmon Fish', serving: '100g', amount: '45 mg' },
        { food: 'Egg (Whole boiled)', serving: '2 eggs', amount: '24 mg' },
      ],
    },
    absorptionPairing: 'Pair with vitamin B6 rich foods (legumes, bananas) for enhanced cellular magnesium transport.',
    safetyPrecaution: 'Excessive magnesium supplements (> 350 mg supplemental) cause osmotic diarrhea and must be avoided in kidney failure.',
    scientificRefKey: 'ADA_2024',
    evidenceLevel: 'Strong guideline support',
  },
  omega3: {
    id: 'omega3',
    name: 'Omega-3 Fatty Acids (ALA, EPA, DHA)',
    targetIntake: '1,500 - 2,000 mg / day',
    functionInBody: 'Inhibits inflammatory cyclooxygenase (COX-2) cascades, reduces hepatic lipogenesis, enhances vascular nitric oxide production, and supports cellular membrane fluidity.',
    conditionRelevance: {
      'High Cholesterol': 'Lowers circulating plasma triglycerides by 20-30% and reduces vascular plaque vulnerability.',
      'PCOS': 'Reduces chronic systemic low-grade inflammation and improves ovulatory frequency.',
      'Diabetes': 'Improves membrane fluidity for insulin receptor docking and decreases microvascular stiffness.',
    },
    foodSources: {
      vegetarian: [
        { food: 'Flaxseeds (Alsi, freshly ground)', serving: '1 tbsp (10g)', amount: '2,300 mg ALA', ifctCode: 'C007' },
        { food: 'Chia Seeds (soaked)', serving: '1 tbsp (12g)', amount: '2,100 mg ALA', ifctCode: 'C004' },
        { food: 'Walnuts (Akhrot)', serving: '4 halves (20g)', amount: '1,800 mg ALA', ifctCode: 'C026' },
      ],
      nonVegetarian: [
        { food: 'Rohu / Katla River Fish (curry)', serving: '100g', amount: '850 mg EPA/DHA' },
        { food: 'Mackerel / Sardines (Indian)', serving: '100g', amount: '1,400 mg EPA/DHA' },
      ],
    },
    absorptionPairing: 'Consume freshly ground seeds rather than whole seeds because tough cellulose shells resist human enzymatic breakdown. Store ground flax in dark glass in the refrigerator.',
    safetyPrecaution: 'High supplemental omega-3 doses (>3g/day) may prolong bleeding time; inform your physician before scheduled surgery.',
    scientificRefKey: 'AHA_LIPID',
    evidenceLevel: 'Strong guideline support',
  },
  selenium_zinc: {
    id: 'selenium_zinc',
    name: 'Thyroid Trace Minerals (Selenium & Zinc)',
    targetIntake: 'Selenium: 55 mcg / day, Zinc: 12 - 17 mg / day (ICMR 2024)',
    functionInBody: 'Selenium forms the catalytic center of iodothyronine deiodinases (converting inactive T4 to bioactive T3); zinc is essential for TRH receptor binding.',
    conditionRelevance: {
      'Thyroid-related Nutrition Support': 'Directly mediates conversion of thyroxine (T4) to active triiodothyronine (T3) and neutralizes thyroid follicular oxidative stress.',
      'PCOS': 'Supports ovarian steroidogenesis and modulates androgenic enzyme expression.',
    },
    foodSources: {
      vegetarian: [
        { food: 'Sunflower & Pumpkin Seed mix', serving: '2 tbsp (25g)', amount: '18 mcg Se, 2.1 mg Zn', ifctCode: 'C024' },
        { food: 'White Sesame Seeds (Til)', serving: '1 tbsp (15g)', amount: '1.8 mg Zn', ifctCode: 'C021' },
        { food: 'Boiled Kabuli Chana (Chickpeas)', serving: '1 katori (100g)', amount: '1.5 mg Zn', ifctCode: 'C003' },
        { food: 'Cashew nuts (Kaju)', serving: '10 nuts (15g)', amount: '0.9 mg Zn', ifctCode: 'C001' },
      ],
      nonVegetarian: [
        { food: 'Free-range Whole Egg', serving: '2 eggs', amount: '30 mcg Se, 1.4 mg Zn' },
        { food: 'Steamed Chicken Breast', serving: '100g', amount: '24 mcg Se, 1.2 mg Zn' },
      ],
    },
    absorptionPairing: 'Pre-soak whole legumes and nuts to deactivate phytate phytic acids which chelate zinc.',
    safetyPrecaution: 'Do not consume megadoses of zinc (> 40 mg/day) as this induces secondary copper deficiency and suppresses immune function.',
    scientificRefKey: 'ATA_THYROID',
    evidenceLevel: 'Research-supported information',
  },
};

// ============================================================================
// HEALTH CONDITION DEFINITIONS & CLINICAL NUTRITION PATHWAYS
// ============================================================================

export interface MealItemTemplate {
  title: string;
  description: string;
  portion: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  keyMicros: string;
  ayurvedicRationale: string;
  swapAlternatives: string[];
}

export interface DiseaseConditionProfile {
  id: string;
  label: string;
  category: 'Metabolic' | 'Cardiovascular' | 'Endocrine' | 'Digestive' | 'Hematologic';
  summary: string;
  subConditions?: { id: string; label: string; description: string }[];
  primaryNutrientIds: string[];
  pathyaRecommendations: string[];
  apathyaRestrictions: string[];
  ayurvedicLayer: {
    primaryDosha: 'VATA' | 'PITTA' | 'KAPHA' | 'TRIDOSHA';
    agniType: 'MANDAGNI' | 'TIKSHNAGNI' | 'VISHAMAGNI' | 'SAMAGNI';
    dominantRasas: string[];
    rasasToMinimize: string[];
    virya: 'USHA' | 'SHITA';
    dhatuFocus: string;
    traditionalPreparationTips: string[];
  };
  sampleMealPlan: {
    breakfast: MealItemTemplate;
    midMorning: MealItemTemplate;
    lunch: MealItemTemplate;
    eveningSnack: MealItemTemplate;
    dinner: MealItemTemplate;
  };
  redFlagSymptoms: {
    symptom: string;
    clinicalRisk: string;
    actionRequired: string;
  }[];
  scientificReferenceKeys: string[];
}

export const HEALTH_CONDITIONS_DATA: Record<string, DiseaseConditionProfile> = {
  'Diabetes': {
    id: 'Diabetes',
    label: 'Diabetes (Type 2 / Impaired Glycemia)',
    category: 'Metabolic',
    summary: 'Evidence-based glycemic regulation focusing on high-viscosity soluble fiber, adequate lean protein, magnesium, and portion-regulated complex carbohydrates with traditional Agni stimulation.',
    primaryNutrientIds: ['fiber', 'protein', 'magnesium', 'omega3'],
    pathyaRecommendations: [
      'Low-glycemic whole grains: Foxtail millet (Kangni), Barley (Jau), and Sprouted Ragi in measured portions.',
      'Viscous soluble seeds: Soaked methi (fenugreek) seeds consumed before main meals.',
      'Legumes with skins intact: Whole green moong, horse gram (Kulthi), and black chana.',
      'Bitter & astringent vegetables: Karela (bitter gourd), methi greens, pointed gourd (Parwal), and drumstick.',
      'Cold-pressed cooking oils: Mustard oil and sesame oil used in modest measured quantities (15 ml/day).',
    ],
    apathyaRestrictions: [
      'Refined carbohydrates: Maida, white bread, polished white rice, and semolina sweets.',
      'Free sugars and sweetened beverages: Fruit juices without pulp, sweetened carbonated sodas, and packaged syrups.',
      'Deep-fried savories: Samosas, pakodas, and commercial namkeen mixes containing hydrogenated trans fats.',
      'Late-night heavy carbohydrate dinners that elevate nocturnal insulin resistance.',
    ],
    ayurvedicLayer: {
      primaryDosha: 'KAPHA',
      agniType: 'MANDAGNI',
      dominantRasas: ['Tikta (Bitter)', 'Kashaya (Astringent)', 'Katu (Pungent)'],
      rasasToMinimize: ['Madhura (Sweet)', 'Lavana (Salty)', 'Amla (Sour)'],
      virya: 'USHA',
      dhatuFocus: 'Meda Dhatu (Adipose) & Kleda (Excessive Fluid accumulation)',
      traditionalPreparationTips: [
        'Sauté vegetables in mustard oil with a pinch of turmeric, cumin, and fenugreek to stimulate sluggish Medagni.',
        'Drink warm water boiled with coriander seeds and cumin (CC tea) 30 minutes after meals.',
        'Consume whole grain preparations cooked fresh within 3 hours; avoid stale reheated grain bowls.',
      ],
    },
    sampleMealPlan: {
      breakfast: {
        title: 'Sprouted Moong & Vegetable Cheela with Mint Chutney',
        description: 'Savory crepes crafted from stone-ground sprouted green gram batter folded with finely chopped spinach, grated ginger, and green chillies.',
        portion: '2 medium cheelas (approx 120g) + 2 tbsp mint chutney',
        calories: 280,
        protein: 14.5,
        carbs: 34.0,
        fat: 6.2,
        fiber: 7.8,
        keyMicros: 'Magnesium: 85mg, Folate: 110mcg',
        ayurvedicRationale: 'Moong is Laghu (light) and Ruksha (dry), balancing Kapha without spiking Pitta; ginger enkindles Jatharagni.',
        swapAlternatives: ['Barley (Jau) Vegetable Upma', 'Besan Methi Missi Roti with A2 Curd', 'Oats & Vegetable Idli with Sambar'],
      },
      midMorning: {
        title: 'Roasted Chana Sattu Cooler & Handful of Soaked Walnuts',
        description: 'Roasted Bengal gram sattu flour stirred in room-temperature water with roasted cumin powder, black salt, and a splash of lemon.',
        portion: '1 tall glass (250 ml) + 4 walnut halves (20g)',
        calories: 160,
        protein: 8.2,
        carbs: 18.5,
        fat: 6.5,
        fiber: 4.2,
        keyMicros: 'ALA Omega-3: 1,800mg, Iron: 2.4mg',
        ayurvedicRationale: 'Sattu provides sustained Bala (strength) without aggravating Kleda or kapha congestion.',
        swapAlternatives: ['Fresh Guava with Rock Salt & Cinnamon', 'Sprouted Fenugreek Seed Salad with Cucumber', 'Buttermilk with Roasted Jeera'],
      },
      lunch: {
        title: 'Barley-Wheat Phulka, Chana Dal, Karela Masala & Cucumber Katori',
        description: 'Phulkas made from 50% Jau (barley) and 50% whole wheat, paired with hearty cumin-tempered Chana dal and mildly sautéed bitter gourd.',
        portion: '2 small rotis + 1 katori dal (150g) + 1 katori karela (100g) + cucumber slices',
        calories: 460,
        protein: 19.5,
        carbs: 68.0,
        fat: 10.5,
        fiber: 14.0,
        keyMicros: 'Magnesium: 135mg, Zinc: 3.2mg',
        ayurvedicRationale: 'Karela provides Tikta Rasa which purifies Rakta and balances Meda; barley reduces Kapha.',
        swapAlternatives: ['Foxtail Millet Khichdi with Mixed Veg', 'Brown Rice with Rajma & Steamed Lauki', 'Jowar Roti with Palak Dal'],
      },
      eveningSnack: {
        title: 'Spiced Roasted Makhana & Warm Cinnamon Herbal Infusion',
        description: 'Fox nuts (phool makhana) lightly toasted in half teaspoon of A2 ghee, seasoned with roasted jeera and black pepper, served with cinnamon tea.',
        portion: '1 medium bowl (30g makhana) + 1 cup tea',
        calories: 140,
        protein: 4.1,
        carbs: 22.0,
        fat: 3.2,
        fiber: 3.0,
        keyMicros: 'Calcium: 45mg, Magnesium: 35mg',
        ayurvedicRationale: 'Makhana is light and stabilizing, preventing evening sweet cravings while calming Vata.',
        swapAlternatives: ['Boiled Sprouted Kala Chana Chaat', 'Roasted Flax & Sunflower Seed Mix', 'Cucumber & Carrot Sticks with Hummus'],
      },
      dinner: {
        title: 'Light Yellow Moong Dal Soup with Steamed Ridge Gourd (Turai) & 1 Ragi Roti',
        description: 'Warm, soupy yellow moong dal tempered with hing, jeera, and ghee, accompanied by softly stewed turai and one warm ragi roti.',
        portion: '1 large bowl dal (200 ml) + 1 katori turai (120g) + 1 thin ragi roti',
        calories: 340,
        protein: 14.0,
        carbs: 48.0,
        fat: 6.8,
        fiber: 9.5,
        keyMicros: 'Calcium: 180mg, Iron: 3.8mg',
        ayurvedicRationale: 'Early dinner consisting of Laghu (light) foods prevents Ama accumulation and ensures optimal nocturnal glucose regulation.',
        swapAlternatives: ['Vegetable Dalia with Moong Dal', 'Steamed Tofu & Vegetable Stir Fry with Jeera Rice', 'Lauki Moong Dal Soup with Khakhra'],
      },
    },
    redFlagSymptoms: [
      {
        symptom: 'Tremor, sudden cold sweating, confusion, tachycardia (Blood Glucose < 70 mg/dL)',
        clinicalRisk: 'Severe acute hypoglycemic event from oral secretagogues or insulin.',
        actionRequired: 'Rule of 15: Ingest immediately 15g fast-acting carbohydrate (fruit juice / glucose candy). Re-check capillary glucose in 15 mins.',
      },
      {
        symptom: 'Persistent deep abdominal pain, nausea, fruity breath, blood glucose > 250 mg/dL',
        clinicalRisk: 'Diabetic ketoacidosis (DKA) or hyperosmolar hyperglycemic state (HHS).',
        actionRequired: 'Seek urgent hospital emergency care immediately.',
      },
    ],
    scientificReferenceKeys: ['ADA_2024', 'ICMR_NIN_2024', 'IFCT_2017'],
  },

  'Hypertension': {
    id: 'Hypertension',
    label: 'Hypertension & Cardiovascular Wellness',
    category: 'Cardiovascular',
    summary: 'DASH-aligned cardio-protective nutrition focusing on sodium restriction (<2,000 mg/day), rich natural potassium and magnesium sources, and cooling Pitta-pacifying digestive support.',
    primaryNutrientIds: ['sodium_reduction', 'potassium', 'magnesium', 'fiber'],
    pathyaRecommendations: [
      'High-potassium whole foods: Tender coconut water, sweet potato, spinach, boiled lentils, and ripe bananas (in non-diabetics).',
      'Calcium and magnesium sources: Ragi, white sesame seeds, low-fat A2 curd, and moringa leaves.',
      'Herb-based seasonings: Replace table salt with fresh lemon juice, amchur, roasted cumin, garlic, and fresh mint.',
      'Heart-protective oils: Cold-pressed sesame oil or mustard oil used strictly within 15 ml daily allowance.',
    ],
    apathyaRestrictions: [
      'Commercial pickles (Achar) and papads with high added sodium and chemical preservatives.',
      'Processed bakery products, salted biscuits, namkeen, instant noodles, and canned soups.',
      'Adding raw table salt on top of salads, cut fruits, or cooked dishes at the table.',
      'Excessive caffeine, commercial energy drinks, and alcohol.',
    ],
    ayurvedicLayer: {
      primaryDosha: 'PITTA',
      agniType: 'TIKSHNAGNI',
      dominantRasas: ['Madhura (Sweet)', 'Tikta (Bitter)', 'Kashaya (Astringent)'],
      rasasToMinimize: ['Lavana (Salty)', 'Katu (Pungent)', 'Amla (Sour)'],
      virya: 'SHITA',
      dhatuFocus: 'Rakta Dhatu (Blood circulation) & Hridaya (Cardiovascular channel)',
      traditionalPreparationTips: [
        'Prepare foods with mild cooling spices such as fennel (Saunf), coriander (Dhaniya), and green cardamom.',
        'Drink freshly boiled water infused with coriander seeds cooled to room temperature throughout the day.',
        'Avoid overheated oil frying; prefer slow steaming and gentle tempering.',
      ],
    },
    sampleMealPlan: {
      breakfast: {
        title: 'Ragi & Vegetable Porridge with Crushed Flaxseeds',
        description: 'Warm cooked finger millet porridge simmered with water, grated carrots, and green peas, finished with half-teaspoon fresh flaxseed meal.',
        portion: '1 large bowl (200g)',
        calories: 310,
        protein: 9.0,
        carbs: 52.0,
        fat: 5.5,
        fiber: 9.2,
        keyMicros: 'Potassium: 420mg, Calcium: 260mg, Sodium: 45mg',
        ayurvedicRationale: 'Ragi is Sheeta (cooling) and provides rich organic calcium that stabilizes vascular arterial walls.',
        swapAlternatives: ['Oats & Moong Dal Vegetable Upma', 'Idli with Vegetable Sambar (low salt)', 'Poha with Green Peas & Peanuts (low salt)'],
      },
      midMorning: {
        title: 'Tender Coconut Water & Handful of Soaked Almonds',
        description: 'Fresh naturally hydrating coconut water paired with soaked and peeled almonds.',
        portion: '1 glass coconut water (200 ml) + 10 almonds (15g)',
        calories: 140,
        protein: 4.2,
        carbs: 14.0,
        fat: 7.2,
        fiber: 3.5,
        keyMicros: 'Potassium: 540mg, Magnesium: 62mg, Sodium: 50mg',
        ayurvedicRationale: 'Coconut water pacifies Pitta and Rakta heat while naturally supplying natriuretic potassium.',
        swapAlternatives: ['Fresh Sweet Pomegranate (Anar) bowl', 'Thin Buttermilk with roasted cumin (no salt)', 'Amla & Mint juice'],
      },
      lunch: {
        title: 'Whole Wheat Roti, Palak Moong Dal, Steamed Bottle Gourd & Beetroot Salad',
        description: 'Freshly prepared soft rotis served with iron- and potassium-rich spinach moong dal, softly stewed bottle gourd (lauki), and grated beetroot with lemon.',
        portion: '2 rotis + 1 katori dal (150g) + 1 katori lauki (120g) + small salad',
        calories: 450,
        protein: 18.0,
        carbs: 69.0,
        fat: 8.5,
        fiber: 12.5,
        keyMicros: 'Potassium: 890mg, Magnesium: 145mg, Sodium: 110mg',
        ayurvedicRationale: 'Lauki (bottle gourd) is Hridya (beneficial for heart) and Pitta-shamaka; moong dal provides gentle easy digestion.',
        swapAlternatives: ['Brown Rice with Masoor Dal & Tendli Sabzi', 'Jowar Roti with Methi Dal & Gourd Curry', 'Millet Khichdi with Curd'],
      },
      eveningSnack: {
        title: 'Watermelon Slices or Roasted Unsalted Makhana with Fennel Tea',
        description: 'Fresh juicy watermelon slices or crisp unsalted fox nuts paired with a soothing infusion of fennel seeds.',
        portion: '1 plate fruit (150g) + 1 cup tea',
        calories: 120,
        protein: 3.0,
        carbs: 24.0,
        fat: 1.5,
        fiber: 2.8,
        keyMicros: 'Potassium: 280mg, Lycopene: 4,500mcg',
        ayurvedicRationale: 'Fennel (Saunf) has gentle diuretic and calming properties that relax arterial smooth muscle.',
        swapAlternatives: ['Boiled Sweet Corn with Lemon & Pepper', 'Sprouted Moong Chaat with Cucumber', 'Cucumber Slices with Mint Chutney'],
      },
      dinner: {
        title: 'Warm Vegetable Moong Khichdi with A2 Cow Ghee & Cucumber Salad',
        description: 'Well-cooked soft khichdi prepared with equal parts rice and yellow moong dal with green beans and carrots, drizzled with half tsp pure A2 cow ghee.',
        portion: '1 generous bowl (250g) + cucumber bowl',
        calories: 360,
        protein: 13.5,
        carbs: 56.0,
        fat: 7.5,
        fiber: 7.2,
        keyMicros: 'Potassium: 520mg, Sodium: 95mg',
        ayurvedicRationale: 'Khichdi is Tridoshic and easily digested, allowing deep restorative sleep without nocturnal blood pressure elevations.',
        swapAlternatives: ['Thin Moong Soup with 1 Soft Roti & Tinda Sabzi', 'Oats Khichdi with Steamed Zucchini', 'Dalia Porridge with Bottle Gourd'],
      },
    },
    redFlagSymptoms: [
      {
        symptom: 'Sudden severe occipital headache, blurred vision, chest tightness, BP > 180/120 mmHg',
        clinicalRisk: 'Hypertensive crisis / end-organ encephalopathy or acute coronary ischemia.',
        actionRequired: 'Call emergency medical services immediately or go to nearest emergency ward. Do not wait.',
      },
      {
        symptom: 'Shortness of breath on lying flat, waking at night gasping for breath, bilateral ankle edema',
        clinicalRisk: 'Congestive heart failure secondary to chronic pressure overload.',
        actionRequired: 'Immediate physician evaluation and cardiology assessment.',
      },
    ],
    scientificReferenceKeys: ['NHLBI_DASH', 'WHO_SALT_2023', 'ICMR_NIN_2024'],
  },

  'GERD / Acid Reflux': {
    id: 'GERD / Acid Reflux',
    label: 'GERD & Gastroesophageal Reflux',
    category: 'Digestive',
    summary: 'NIDDK-guided gastric mucosal protection emphasizing gentle soluble fiber, non-acidic nutrient-dense foods, meal timing discipline, and authentic Pitta-pacifying digestive herbs.',
    primaryNutrientIds: ['fiber', 'magnesium', 'protein'],
    pathyaRecommendations: [
      'Soothing mucilaginous foods: Soaked isabgol, soft moong dal khichdi, and boiled ash gourd (Petha).',
      'Pitta-pacifying vegetables: Bottle gourd (Lauki), ridge gourd (Turai), pumpkin (Kaddu), and cucumber.',
      'Cooling digestive carminatives: Fennel seeds (Saunf), coriander seeds (Dhaniya), and green cardamom (Elaichi).',
      'Fresh fruit sources: Sweet ripe papaya, sweet melon, ripe bananas, and sweet red apples.',
      'A2 Cow Ghee: Half to one teaspoon used as culinary carrier to soothe gastric mucosal lining.',
    ],
    apathyaRestrictions: [
      'Acidic triggers: Raw tomatoes, citrus juices, vinegar, and fermented pickles on an empty stomach.',
      'Aggressive irritants: Deep-fried oily snacks, black coffee, raw garlic, pungent red chillies, and peppermint oils.',
      'Late night meals: Eating within 2.5 - 3 hours before lying down flat in bed.',
      'Carbonated sodas and iced cold drinks consumed during meals which extinguish Jatharagni.',
    ],
    ayurvedicLayer: {
      primaryDosha: 'PITTA',
      agniType: 'TIKSHNAGNI',
      dominantRasas: ['Madhura (Sweet)', 'Tikta (Bitter)', 'Kashaya (Astringent)'],
      rasasToMinimize: ['Amla (Sour)', 'Lavana (Salty)', 'Katu (Pungent)'],
      virya: 'SHITA',
      dhatuFocus: 'Amashaya (Stomach lining) & Rasa Dhatu (Nutrient plasma)',
      traditionalPreparationTips: [
        'Cook all vegetables thoroughly until soft and tender; avoid rough, raw salads during symptomatic flare-ups.',
        'Sip room-temperature fennel and coriander seed water between meals.',
        'Maintain an upright posture for at least 45 minutes following all meals.',
      ],
    },
    sampleMealPlan: {
      breakfast: {
        title: 'Warm Rolled Oats Porridge with Stewed Apple & Cardamom',
        description: 'Tender rolled oats cooked in water or diluted almond milk, topped with peeled stewed red apple slices and powdered cardamom.',
        portion: '1 generous bowl (200g)',
        calories: 270,
        protein: 7.5,
        carbs: 48.0,
        fat: 4.2,
        fiber: 6.8,
        keyMicros: 'Soluble Beta-Glucan: 3.2g, Magnesium: 65mg',
        ayurvedicRationale: 'Stewed apple and oatmeal form a protective mucilaginous coating over irritated esophageal and gastric mucosa.',
        swapAlternatives: ['Soft Moong Dal Idli with Coconut Chutney (mild)', 'Suji (Semolina) Porridge with A2 Milk', 'Rice Poha with Steamed Carrots (no chilli)'],
      },
      midMorning: {
        title: 'Fresh Coconut Water & Sweet Papaya Bowl',
        description: 'Cool natural tender coconut water followed by cubes of ripe sweet papaya rich in natural papain enzymes.',
        portion: '1 glass coconut water (200 ml) + 1 small bowl papaya (100g)',
        calories: 120,
        protein: 2.2,
        carbs: 26.0,
        fat: 0.5,
        fiber: 3.2,
        keyMicros: 'Papain enzyme, Potassium: 410mg',
        ayurvedicRationale: 'Papaya gently assists peptic breakdown without irritating hyperacidic Pitta mucosa.',
        swapAlternatives: ['Fennel Seed Infusion with Soaked Munakka', 'Sweet Pomegranate (Anar) Juice (fresh)', 'Amla Candy (low sugar)'],
      },
      lunch: {
        title: 'Soft Rice with Yellow Moong Dal, Stewed Bottle Gourd (Lauki) & Fresh Curd',
        description: 'Steamed aged Basmati rice mixed with gentle yellow moong dal tempered with cumin and ghee, softly stewed lauki, and fresh mild sweet curd.',
        portion: '1 cup rice (120g) + 1 katori dal (150g) + 1 katori lauki (120g) + 2 tbsp fresh curd',
        calories: 420,
        protein: 15.0,
        carbs: 68.0,
        fat: 7.8,
        fiber: 6.5,
        keyMicros: 'Magnesium: 95mg, Calcium: 120mg',
        ayurvedicRationale: 'Yellow moong and lauki possess Sheeta Virya and Madhura Vipaka, neutralizing excess hydrochloric acid.',
        swapAlternatives: ['Soft Wheat Phulkas with Turai Sabzi & Moong Dal', 'Vegetable Dalia Khichdi with Pumpkin', 'Steamed Rice with Mor Kuzhambu (mild)'],
      },
      eveningSnack: {
        title: 'Roasted Unsalted Makhana with Fennel & Licorice (Mulethi) Herbal Tea',
        description: 'Crisp lotus seeds gently toasted with a trace of ghee, served with a warm herbal decoction of saunf and mulethi.',
        portion: '1 bowl makhana (30g) + 1 cup tea',
        calories: 130,
        protein: 3.8,
        carbs: 22.0,
        fat: 2.5,
        fiber: 2.8,
        keyMicros: 'Flavonoids, Glycyrrhizin (natural mucosa protectant)',
        ayurvedicRationale: 'Mulethi (Yashtimadhu) is an ancient documented mucosal protector that reduces esophageal heartburn.',
        swapAlternatives: ['Ripe Banana with a pinch of cardamom', 'Arrowroot Porridge with water', 'Soaked Munakka (Raisins) Water'],
      },
      dinner: {
        title: 'Early Gentle Moong & Ash Gourd Khichdi with A2 Cow Ghee',
        description: 'Light, well-cooked soupy khichdi prepared with yellow moong dal, ash gourd (petha) cubes, and mild cumin tempering, consumed at least 3 hours before sleep.',
        portion: '1 bowl (220g) + 1 tsp A2 ghee',
        calories: 320,
        protein: 12.0,
        carbs: 52.0,
        fat: 6.5,
        fiber: 5.5,
        keyMicros: 'Digestive soothing peptides',
        ayurvedicRationale: 'Ash gourd (Kushmanda) is the premier Medhya and Pitta-pacifying vegetable, preventing nocturnal regurgitation.',
        swapAlternatives: ['Clear Vegetable Broth with Soft Paneer cubes', 'Steamed Pumpkin Soup with 1 Soft Roti', 'Light Moong Dal Soup with Rice Papads'],
      },
    },
    redFlagSymptoms: [
      {
        symptom: 'Dysphagia (difficulty swallowing solids or liquids) or painful swallowing (odynophagia)',
        clinicalRisk: 'Esophageal stricture, peptic ulceration, or esophageal malignancy.',
        actionRequired: 'Urgent gastroenterological endoscopic consultation.',
      },
      {
        symptom: 'Vomiting blood (coffee-ground emesis) or black tarry stools (melena)',
        clinicalRisk: 'Active upper gastrointestinal mucosal bleeding.',
        actionRequired: 'Immediate emergency hospital admission.',
      },
    ],
    scientificReferenceKeys: ['NIDDK_GERD', 'ICMR_NIN_2024', 'IFCT_2017'],
  },

  'Anemia / Iron Deficiency': {
    id: 'Anemia / Iron Deficiency',
    label: 'Anemia & Iron Deficiency Management',
    category: 'Hematologic',
    summary: 'Evidence-based hematologic replenishment protocol based on WHO guidelines: maximizing non-heme iron absorption through mandatory Vitamin C pairing, eliminating tea/calcium inhibitors, and nourishing Rakta Dhatu.',
    primaryNutrientIds: ['iron', 'protein', 'fiber'],
    pathyaRecommendations: [
      'Iron-dense plant foods: Moringa (drumstick leaves), garden cress seeds (Halim), black chana, and sprouted ragi.',
      'Natural Vitamin C catalysts: Fresh amla (Indian gooseberry), guava, fresh lemon juice, and bell peppers.',
      'Traditional hematinic foods: Soaked black raisins (Munakka), dates, dried figs, and beetroot.',
      'Cooking vessel: Preparing tomato and vegetable gravies in pure cast-iron cookware to increase elemental food iron content.',
    ],
    apathyaRestrictions: [
      'Consuming black tea, green tea, or coffee within 2 hours before or after meals (tannins inhibit iron absorption by up to 70%).',
      'High-calcium milk or antacids taken simultaneously with iron-rich therapeutic foods.',
      'Excessive intake of raw unprocessed wheat bran containing high phytates that chelate minerals.',
    ],
    ayurvedicLayer: {
      primaryDosha: 'PITTA',
      agniType: 'VISHAMAGNI',
      dominantRasas: ['Tikta (Bitter)', 'Madhura (Sweet)', 'Kashaya (Astringent)'],
      rasasToMinimize: ['Amla (Excess Sour)', 'Lavana (Excess Salty)'],
      virya: 'USHA',
      dhatuFocus: 'Rakta Dhatu (Erythrocyte tissue) & Dhatu Poshan Nyaya (Tissue nourishment sequence)',
      traditionalPreparationTips: [
        'Macerate soaked halim (garden cress) seeds in lemon water or tender coconut water to activate bioavailability.',
        'Always squeeze fresh lemon juice onto cooked pulses immediately before eating; do not boil lemon juice as heat destroys Vitamin C.',
        'Use iron kadai for cooking green leafy vegetables and dal.',
      ],
    },
    sampleMealPlan: {
      breakfast: {
        title: 'Sprouted Ragi & Moringa Cheela with Fresh Amla Chutney',
        description: 'Iron-packed savory crepe made from sprouted ragi flour and finely chopped drumstick leaves, served with fresh Vitamin C-rich amla coriander chutney.',
        portion: '2 cheelas (120g) + 2 tbsp amla chutney',
        calories: 310,
        protein: 11.5,
        carbs: 48.0,
        fat: 6.5,
        fiber: 9.8,
        keyMicros: 'Elemental Iron: 8.4mg, Vitamin C: 75mg',
        ayurvedicRationale: 'Moringa (Sigru) and Amla work synergistically to stimulate Yakrit (liver) metabolism and replenish Rakta Dhatu.',
        swapAlternatives: ['Garden Cress (Halim) Porridge with Almonds', 'Sprouted Moong Chaat with Lemon & Pomegranate', 'Bajra Methi Roti with Mint Dip'],
      },
      midMorning: {
        title: 'Soaked Black Raisins (Munakka) & Fresh Guava Slices',
        description: 'Ten plump black raisins soaked overnight in water, accompanied by a fresh crisp pink guava.',
        portion: '10 soaked raisins + 1 medium guava (100g)',
        calories: 140,
        protein: 2.8,
        carbs: 32.0,
        fat: 0.8,
        fiber: 6.2,
        keyMicros: 'Elemental Iron: 2.8mg, Vitamin C: 160mg',
        ayurvedicRationale: 'Munakka is Draksha, renowned in Charaka Samhita as a top-tier Rakta Vardhaka (blood-enriching) food.',
        swapAlternatives: ['Beetroot, Carrot & Amla Cold-Pressed Juice', 'Pomegranate Arils with a pinch of rock salt', 'Dried Figs (Anjeer) soaked in water'],
      },
      lunch: {
        title: 'Cast-Iron Cooked Kala Chana Masala, Brown Rice, Spinach Sabzi & Lemon Wedge',
        description: 'Black chickpeas slow-cooked in a cast-iron skillet with ginger and cumin, served with brown rice, sautéed palak, and generous fresh lemon squeeze.',
        portion: '1 katori chana (150g) + 1 cup brown rice (120g) + 1 katori palak (100g) + lemon',
        calories: 480,
        protein: 19.5,
        carbs: 76.0,
        fat: 8.5,
        fiber: 14.2,
        keyMicros: 'Elemental Iron: 9.6mg, Folate: 180mcg',
        ayurvedicRationale: 'Cast iron skillet culinary preparation enriches the food matrix with bioavailable ionized iron.',
        swapAlternatives: ['Mutton Liver Curry with 2 Rotis & Salad (non-veg)', 'Lobiya (Black-Eyed Peas) with Jowar Roti & Greens', 'Masoor Dal with Drumstick Leaves & Rice'],
      },
      eveningSnack: {
        title: 'Roasted Sesame (Til) & Jaggery Laddu with Warm Water',
        description: 'Traditional handcrafted laddu made from iron-rich roasted white sesame seeds bound with organic iron-rich jaggery (Gur).',
        portion: '1 laddu (30g) + warm water',
        calories: 150,
        protein: 4.2,
        carbs: 18.0,
        fat: 7.5,
        fiber: 2.2,
        keyMicros: 'Iron: 3.2mg, Calcium: 220mg',
        ayurvedicRationale: 'Til (Sesame) possesses Ushna Virya and Sukshma Guna, penetrating deep into micro-channels to revitalize Dhatus.',
        swapAlternatives: ['Roasted Peanuts with a small piece of Jaggery', 'Halim Seed Lemon Drink', 'Roasted Makhana with Black Pepper'],
      },
      dinner: {
        title: 'Whole Green Moong Dal with Bottle Gourd, 2 Wheat Rotis & Beetroot Salad',
        description: 'Hearty whole green moong cooked with bottle gourd cubes and finished with fresh coriander and lemon, accompanied by 2 whole wheat rotis and grated beetroot.',
        portion: '1 large bowl dal (180g) + 2 rotis + small beetroot salad',
        calories: 390,
        protein: 16.5,
        carbs: 65.0,
        fat: 6.2,
        fiber: 10.5,
        keyMicros: 'Iron: 5.4mg, Vitamin C: 35mg',
        ayurvedicRationale: 'Light and easily assimilated evening meal ensures proper hepatic Dhatu transformation during nocturnal rest.',
        swapAlternatives: ['Steamed Chicken / Egg Curry with 2 Rotis (non-veg)', 'Masoor Dal Soup with Steamed Veg & Toast', 'Sprouted Moong Khichdi with Tomato Salad'],
      },
    },
    redFlagSymptoms: [
      {
        symptom: 'Extreme dizziness, syncope (fainting), exertional chest pain, severe resting tachycardia, Hb < 7.0 g/dL',
        clinicalRisk: 'Severe decompensated anemia / impending tissue hypoxia and high-output heart failure.',
        actionRequired: 'Immediate emergency hospitalization for blood transfusion / IV iron sucrose evaluation.',
      },
      {
        symptom: 'Persistent shortness of breath at rest, extreme pallor of conjunctiva and palmar creases',
        clinicalRisk: 'Critical hemodynamic compromise.',
        actionRequired: 'Same-day urgent physician assessment and complete CBC with peripheral smear.',
      },
    ],
    scientificReferenceKeys: ['WHO_ANEMIA', 'ICMR_NIN_2024', 'IFCT_2017'],
  },

  'Obesity / Weight Management': {
    id: 'Obesity / Weight Management',
    label: 'Obesity & Sustainable Weight Management',
    category: 'Metabolic',
    summary: 'WHO-aligned metabolic approach focusing on low energy density, high satiety protein and dietary fiber, metabolic rate preservation, and authentic Kapha-reducing Lekhana therapies without restrictive starvation.',
    primaryNutrientIds: ['fiber', 'protein', 'magnesium'],
    pathyaRecommendations: [
      'High satiety whole pulses: Sprouted moong, horse gram (Kulthi), roasted chana, and black beans.',
      'Low energy density vegetables: Lauki (bottle gourd), cucumber, ridge gourd, cabbage, and spinach.',
      'Whole ancient grains: Barley (Jau), finger millet (Ragi), and foxtail millet in measured caloric portions.',
      'Metabolic spices: Ginger, black pepper, long pepper (Trikatu), cinnamon, and cumin to kindle Agni.',
      'Warm water hydration: Sipping 2.5 - 3 liters of warm water throughout the day to support lymphatic clearance.',
    ],
    apathyaRestrictions: [
      'Extreme starvation or crash diets (< 1,200 kcal) which downregulate resting metabolic rate and degrade lean muscle.',
      'Ultra-processed snacks, potato chips, commercial namkeens, and refined bakery foods.',
      'Deep-fried savories and dishes cooked in reused hydrogenated trans-fat cooking oils.',
      'Daytime sleep (Diva Swapna) immediately following lunch, which strongly vitiates Kapha dosha.',
    ],
    ayurvedicLayer: {
      primaryDosha: 'KAPHA',
      agniType: 'MANDAGNI',
      dominantRasas: ['Katu (Pungent)', 'Tikta (Bitter)', 'Kashaya (Astringent)'],
      rasasToMinimize: ['Madhura (Sweet)', 'Lavana (Salty)', 'Snigdha (Unctuous)'],
      virya: 'USHA',
      dhatuFocus: 'Meda Dhatu (Adipose tissue) & Lekhana (Tissue scraping)',
      traditionalPreparationTips: [
        'Prepare Kulthi (Horse gram) soup twice a week; it is classical Ayurveda’s foremost Lekhaniya (scraping) legume.',
        'Season meals with freshly crushed black pepper and roasted cumin to stimulate sluggish thyroid and hepatic metabolism.',
        'Consume the largest meal at midday (12:00 - 1:30 PM) when solar and digestive fire (Jatharagni) peak.',
      ],
    },
    sampleMealPlan: {
      breakfast: {
        title: 'Sprouted Moong & Vegetable Poha with Lemon & Coriander',
        description: 'Thick whole grain poha prepared with 50% sprouted green gram, green peas, carrots, mustard seeds, and generous fresh lemon juice.',
        portion: '1 medium plate (180g)',
        calories: 310,
        protein: 12.0,
        carbs: 48.0,
        fat: 6.0,
        fiber: 7.5,
        keyMicros: 'Magnesium: 75mg, Folate: 95mcg',
        ayurvedicRationale: 'Sprouted moong increases protein density while lemon and mustard seeds ignite morning Agni.',
        swapAlternatives: ['Barley (Jau) Vegetable Dalia', 'Besan Vegetable Cheela with Mint Dip', 'Steamed Oats & Moong Idlis (3 pieces) with Sambar'],
      },
      midMorning: {
        title: 'Warm Ginger & Honey-Lemon Water with 4 Soaked Walnuts',
        description: 'Warm filtered water infused with freshly grated ginger, a teaspoon of raw honey (added when lukewarm), and 4 walnut halves.',
        portion: '1 tall mug + 4 walnut halves (20g)',
        calories: 140,
        protein: 3.5,
        carbs: 12.0,
        fat: 9.0,
        fiber: 2.0,
        keyMicros: 'Omega-3 ALA: 1,800mg',
        ayurvedicRationale: 'Warm ginger water with pure aged honey acts as an authoritative Lekhana Dravya (scraping formulation).',
        swapAlternatives: ['Cucumber & Mint Salad with Roasted Jeera', 'Fresh Papaya Bowl (100g)', 'Sprouted Methi & Moong Salad with Lemon'],
      },
      lunch: {
        title: 'Kulthi (Horse Gram) Dal, 2 Barley Phulkas, Steamed Lauki & Raw Salad Plate',
        description: 'Medicinal horse gram dal tempered with hing and jeera, paired with 2 fiber-dense barley rotis, softly cooked bottle gourd, and a large cucumber-tomato salad.',
        portion: '1 katori kulthi dal (150g) + 2 rotis + 1 katori lauki (120g) + salad',
        calories: 440,
        protein: 18.5,
        carbs: 72.0,
        fat: 6.8,
        fiber: 15.0,
        keyMicros: 'Magnesium: 125mg, Potassium: 680mg',
        ayurvedicRationale: 'Horse gram (Kulthi) directly scrapes accumulated Meda and dissolves sluggish fluid retention.',
        swapAlternatives: ['Jowar Roti with Chana Dal & Cabbage Sabzi', 'Brown Rice with Whole Moong & Steamed Veg', 'Millet Khichdi with Lauki'],
      },
      eveningSnack: {
        title: 'Spiced Roasted Makhana & Green Tea with Mint',
        description: 'Crispy lotus seeds dry-roasted with black pepper, rock salt, and roasted cumin, served with hot fresh mint green tea.',
        portion: '1 bowl makhana (30g) + 1 cup tea',
        calories: 120,
        protein: 3.5,
        carbs: 22.0,
        fat: 1.5,
        fiber: 2.8,
        keyMicros: 'EGCG catechins, Calcium: 40mg',
        ayurvedicRationale: 'High crunch volume and low caloric density satisfy psychological snacking impulses without Kapha accumulation.',
        swapAlternatives: ['Roasted Bengal Gram (Chana) with lemon', 'Steamed Corn with Black Pepper', 'Carrot & Cucumber batons with Mint Dip'],
      },
      dinner: {
        title: 'Clear Vegetable & Moong Dal Soup with 1 Ragi Phulka & Sautéed Mushrooms',
        description: 'A light, warming broth loaded with yellow moong, diced carrots, zucchini, and French beans, accompanied by 1 warm ragi roti and stir-fried mushrooms.',
        portion: '1 large bowl soup (220 ml) + 1 ragi roti + 1 small katori mushrooms (80g)',
        calories: 320,
        protein: 14.5,
        carbs: 45.0,
        fat: 6.0,
        fiber: 9.0,
        keyMicros: 'Selenium: 22mcg, Zinc: 2.4mg',
        ayurvedicRationale: 'Early, light dinner allows the body to initiate nocturnal lipolysis and cellular autophagy unhindered.',
        swapAlternatives: ['Steamed Fish with Steamed Veg (non-veg)', 'Tofu Vegetable Clear Broth', 'Lauki & Moong Dal Khichdi (light bowl)'],
      },
    },
    redFlagSymptoms: [
      {
        symptom: 'Unexplained rapid weight gain (> 3 kg in 1 week) accompanied by ankle edema and shortness of breath',
        clinicalRisk: 'Congestive heart failure, acute nephrotic syndrome, or severe untreated hypothyroidism.',
        actionRequired: 'Prompt medical physician consultation.',
      },
      {
        symptom: 'Loud snoring, daytime excessive somnolence, morning headaches, witnessed apneas during sleep',
        clinicalRisk: 'Obstructive Sleep Apnea (OSA) with chronic nocturnal hypoxia.',
        actionRequired: 'Polysomnography (sleep study) and clinical evaluation.',
      },
    ],
    scientificReferenceKeys: ['WHO_OBESITY', 'ICMR_NIN_2024', 'IFCT_2017'],
  },

  'High Cholesterol': {
    id: 'High Cholesterol',
    label: 'High Cholesterol & Lipid Optimization',
    category: 'Cardiovascular',
    summary: 'AHA and ICMR-NIN evidence-based cardioprotective nutrition: maximizing viscous soluble fiber to bind intestinal bile acids, replacing saturated fats with MUFA/PUFA, plant sterols, and Pitta-pacifying moderation.',
    primaryNutrientIds: ['fiber', 'omega3', 'magnesium', 'protein'],
    pathyaRecommendations: [
      'Viscous soluble fiber champions: Rolled oats, barley (Jau), soaked psyllium husk (Isabgol), and fenugreek seeds.',
      'Cardioprotective plant sterols and fats: Soaked walnuts, freshly ground flaxseeds, chia seeds, and raw almonds.',
      'Antioxidant-rich whole pulses: Whole moong, black chana, and horse gram.',
      'Garlic and ginger: 1-2 crushed raw garlic cloves consumed with warm water to downregulate hepatic HMG-CoA reductase.',
      'Cold-pressed cooking oils: Mustard oil or sesame oil used strictly in measured quantities (< 15 ml/day).',
    ],
    apathyaRestrictions: [
      'Hydrogenated trans-fats: Commercial vanaspati, bakery puffs, biscuits, and deep-fried commercial namkeens.',
      'High saturated fats: Butter, fatty red meats, excessive full-fat dairy creams, and palm oil.',
      'Organ meats and deep-fried seafood preparations.',
      'Discontinuing prescribed statin pharmacology without direct consultation with your cardiologist.',
    ],
    ayurvedicLayer: {
      primaryDosha: 'KAPHA',
      agniType: 'MANDAGNI',
      dominantRasas: ['Tikta (Bitter)', 'Kashaya (Astringent)', 'Katu (Pungent)'],
      rasasToMinimize: ['Madhura (Sweet)', 'Snigdha (Heavy/Unctuous)'],
      virya: 'USHA',
      dhatuFocus: 'Meda Dhatu (Lipid metabolism) & Rasa-Rakta Vaha Srotas',
      traditionalPreparationTips: [
        'Crush 1 small garlic clove, expose to air for 5 minutes (to form allicin), and swallow with warm water in the morning.',
        'Season pulses with cumin, coriander, and fenugreek powder to assist hepatic lipid clearance.',
        'Drink warm water infused with trikatu or coriander seeds after the main meal.',
      ],
    },
    sampleMealPlan: {
      breakfast: {
        title: 'Steel-Cut Oats Porridge with Soaked Walnuts & Ground Flaxseed',
        description: 'Hearty steel-cut oats simmered in water with cinnamon, finished with 4 crushed soaked walnut halves and 1 tsp ground flaxseed meal.',
        portion: '1 generous bowl (200g)',
        calories: 320,
        protein: 9.5,
        carbs: 46.0,
        fat: 10.5,
        fiber: 8.5,
        keyMicros: 'Soluble Beta-Glucan: 3.8g, Omega-3 ALA: 2,400mg',
        ayurvedicRationale: 'Beta-glucan forms a viscous gel that traps cholesterol-rich bile acids, forcing the liver to clear LDL from the blood.',
        swapAlternatives: ['Barley (Jau) Vegetable Dalia with Methi', 'Sprouted Moong Cheela with Coriander Dip', 'Ragi Vegetable Idli with Sambar'],
      },
      midMorning: {
        title: 'Fresh Guava or Apple with a Pinch of Cinnamon & Green Tea',
        description: 'Crisp pectin-rich whole fruit eaten with skin intact, paired with a cup of freshly brewed antioxidant green tea.',
        portion: '1 medium fruit (100g) + 1 cup tea',
        calories: 90,
        protein: 1.5,
        carbs: 20.0,
        fat: 0.5,
        fiber: 4.8,
        keyMicros: 'Pectin fiber, EGCG catechins',
        ayurvedicRationale: 'Pectin binds dietary fat in the gut while green tea polyphenol catechins inhibit LDL oxidation.',
        swapAlternatives: ['Fresh Pomegranate Bowl', 'Soaked Munakka in warm water', 'Sprouted Moong Salad with Lemon'],
      },
      lunch: {
        title: 'Jowar Roti, Whole Masoor Dal, Bhindi (Okra) Masala & Cabbage Slaw',
        description: 'Two soft sorghum rotis served with protein-rich brown lentil dal, mucilage-rich okra sautéed in minimal mustard oil, and a crisp cabbage-cucumber slaw.',
        portion: '2 jowar rotis + 1 katori dal (150g) + 1 katori bhindi (120g) + slaw',
        calories: 460,
        protein: 17.5,
        carbs: 72.0,
        fat: 8.5,
        fiber: 14.8,
        keyMicros: 'Soluble Okra Mucilage, Magnesium: 135mg',
        ayurvedicRationale: 'Okra mucilage and brown lentils physically sweep the gastrointestinal tract, reducing intestinal sterol absorption.',
        swapAlternatives: ['Brown Rice with Chana Dal & Lauki Sabzi', 'Wheat-Barley Roti with Palak Dal', 'Quinoa Pulao with Sprouted Moong'],
      },
      eveningSnack: {
        title: 'Roasted Chana Sattu Drink with Roasted Cumin & Lemon',
        description: 'Traditional sattu flour dissolved in water with black salt, roasted cumin powder, and freshly squeezed lemon juice.',
        portion: '1 tall glass (250 ml)',
        calories: 140,
        protein: 7.5,
        carbs: 22.0,
        fat: 2.2,
        fiber: 4.0,
        keyMicros: 'Iron: 2.5mg, Magnesium: 45mg',
        ayurvedicRationale: 'Sattu provides steady satiety and sustained stamina while avoiding atherogenic fat intake.',
        swapAlternatives: ['Roasted Unsalted Makhana with Black Pepper', 'Steamed Corn with Lemon', 'Boiled Kala Chana Chaat'],
      },
      dinner: {
        title: 'Light Yellow Moong & Vegetable Khichdi with Steamed Zucchini / Turai',
        description: 'Tender khichdi made from 60% yellow moong and 40% aged rice with diced carrots and French beans, served with mildly spiced ridge gourd.',
        portion: '1 bowl (220g) + 1 katori turai (100g)',
        calories: 340,
        protein: 13.5,
        carbs: 58.0,
        fat: 5.5,
        fiber: 8.0,
        keyMicros: 'Plant phytosterols, Potassium: 520mg',
        ayurvedicRationale: 'Light evening nutrition prevents nocturnal hepatic lipid synthesis and supports clean vascular circulation.',
        swapAlternatives: ['Steamed Rohu / Salmon with 1 Roti & Veg (non-veg)', 'Tofu Stir Fry with Steamed Rice', 'Clear Moong Dal Soup with Khakhra'],
      },
    },
    redFlagSymptoms: [
      {
        symptom: 'Retrosternal chest pressure, squeezing pain radiating to left shoulder, arm, neck or jaw, exertional diaphoresis',
        clinicalRisk: 'Acute coronary syndrome / myocardial infarction.',
        actionRequired: 'Call emergency medical services immediately (112 / 108 / 911). Chew 300mg aspirin if instructed by medical staff.',
      },
      {
        symptom: 'Sudden onset unilateral facial droop, arm weakness, slurred speech (FAST warning)',
        clinicalRisk: 'Acute ischemic cerebrovascular stroke.',
        actionRequired: 'Immediate emergency hospital transfer within thrombolytic time window.',
      },
    ],
    scientificReferenceKeys: ['AHA_LIPID', 'ICMR_NIN_2024', 'IFCT_2017'],
  },

  'Thyroid-related Nutrition Support': {
    id: 'Thyroid-related Nutrition Support',
    label: 'Thyroid Nutrition Support (Hypo / Hyperthyroidism)',
    category: 'Endocrine',
    summary: 'Clinical endocrine nutrition addressing iodine sufficiency, selenium-zinc deiodinase cofactors, gut barrier integrity, and the critical 4-hour medication absorption window for levothyroxine.',
    subConditions: [
      { id: 'hypothyroidism', label: 'Hypothyroidism / Hashimoto’s', description: 'Underactive thyroid requiring selenium, zinc, adequate iodine, and strict 4-hour separation from levothyroxine.' },
      { id: 'hyperthyroidism', label: 'Hyperthyroidism / Graves’', description: 'Overactive thyroid requiring iodine restriction, cellular antioxidant protection, and high-satiety nutrient density.' },
    ],
    primaryNutrientIds: ['selenium_zinc', 'protein', 'fiber', 'iron'],
    pathyaRecommendations: [
      'Deiodinase cofactor foods: Pumpkin seeds, sunflower seeds, white sesame seeds, chickpeas, and Brazil nuts (1-2 nuts/week).',
      'Cooked cruciferous vegetables: Cabbage, cauliflower, broccoli, and radishes cooked thoroughly (heat inactivates goitrogenic glucosinolates).',
      'Whole unrefined pulses: Moong dal, lentils, and chickpeas for metabolic tyrosine amino acid precursors.',
      'Adequate, safe iodine: Using standard iodized cooking salt added toward the end of culinary cooking.',
    ],
    apathyaRestrictions: [
      'CRITICAL: Consuming calcium supplements, iron tablets, high-fiber cereals, or soy milk within 4 HOURS of taking Levothyroxine (Thyronorm / Eltroxin).',
      'Raw cruciferous salads (raw cabbage, raw kale, raw radishes) which contain active progoitrin.',
      'Unsupervised mega-dose kelp or seaweed pills that trigger iodine-induced autoimmune thyroid flares.',
      'Extreme prolonged fasting or severe carbohydrate deprivation which suppresses peripheral T4-to-T3 deiodination.',
    ],
    ayurvedicLayer: {
      primaryDosha: 'KAPHA',
      agniType: 'MANDAGNI',
      dominantRasas: ['Katu (Pungent)', 'Tikta (Bitter)', 'Kashaya (Astringent)'],
      rasasToMinimize: ['Madhura (Sweet)', 'Guru (Heavy)'],
      virya: 'USHA',
      dhatuFocus: 'Dhatvagni (Cellular metabolic fire) & Meda Dhatu',
      traditionalPreparationTips: [
        'Take Levothyroxine first thing in the morning with plain water only; wait at least 45 minutes before tea or breakfast, and 4 hours before calcium/iron foods.',
        'Use mild warming spices such as dry ginger, black pepper, and cinnamon to kindle cellular Dhatvagni.',
        'Always boil or steam cruciferous vegetables thoroughly before consuming.',
      ],
    },
    sampleMealPlan: {
      breakfast: {
        title: 'Warm Sprouted Moong & Vegetable Upma with Roasted Pumpkin Seeds',
        description: 'Savory semolina or broken wheat upma loaded with sprouted moong, carrots, and beans, topped with 1 tbsp roasted pumpkin seeds.',
        portion: '1 medium plate (180g) + 1 tbsp seeds (15g)',
        calories: 310,
        protein: 13.0,
        carbs: 44.0,
        fat: 7.5,
        fiber: 7.2,
        keyMicros: 'Zinc: 2.4mg, Selenium: 24mcg, Magnesium: 95mg',
        ayurvedicRationale: 'Provides clean cellular tyrosine and trace minerals to fuel iodothyronine deiodinase activity.',
        swapAlternatives: ['Ragi & Vegetable Cheela with Mint Dip', 'Oats Porridge with Sunflower Seeds & Cinnamon', 'Besan Vegetable Toast with Coriander Chutney'],
      },
      midMorning: {
        title: 'Handful of Soaked Walnuts & Sunflower Seeds with Green Tea',
        description: 'Nutrient-rich soaked walnuts and sunflower seeds providing essential fatty acids and organic selenium.',
        portion: '4 walnut halves + 1 tbsp sunflower seeds (12g) + green tea',
        calories: 150,
        protein: 4.8,
        carbs: 4.5,
        fat: 12.5,
        fiber: 2.5,
        keyMicros: 'Selenium: 28mcg, Omega-3 ALA: 1,800mg',
        ayurvedicRationale: 'Nourishes the Majja and Meda Dhatu while supporting peripheral thyroid hormone conversion.',
        swapAlternatives: ['Seasonal Apple with a pinch of cinnamon', 'Roasted Makhana with Turmeric & Pepper', 'Fresh Guava Slices with Rock Salt'],
      },
      lunch: {
        title: 'Whole Wheat Phulkas, Chana Dal, Thoroughly Cooked Cauliflower-Peas Sabzi & Salad',
        description: 'Two soft phulkas served with zinc-rich Bengal gram dal, well-steamed cauliflower and green peas, and fresh cucumber slices.',
        portion: '2 phulkas + 1 katori chana dal (150g) + 1 katori sabzi (120g) + salad',
        calories: 460,
        protein: 18.5,
        carbs: 70.0,
        fat: 8.5,
        fiber: 12.0,
        keyMicros: 'Zinc: 3.1mg, Iron: 4.2mg',
        ayurvedicRationale: 'Cooking cauliflower thoroughly destroys heat-labile glucosinolates, rendering it completely safe for thyroid metabolism.',
        swapAlternatives: ['Brown Rice with Masoor Dal & Steamed Bottle Gourd', 'Jowar Roti with Methi Dal & Pumpkin Sabzi', 'Millet Khichdi with Moong Dal'],
      },
      eveningSnack: {
        title: 'Boiled Kala Chana Chaat with Fresh Lemon & Ginger',
        description: 'Tender black chickpeas tossed with grated fresh ginger, green chillies, roasted cumin, and fresh lemon juice.',
        portion: '1 small bowl (100g)',
        calories: 160,
        protein: 7.5,
        carbs: 24.0,
        fat: 2.2,
        fiber: 5.5,
        keyMicros: 'Iron: 3.5mg, Zinc: 1.2mg',
        ayurvedicRationale: 'Ginger and black chana kindle sluggish Jatharagni and clear metabolic Ama stagnation.',
        swapAlternatives: ['Roasted Makhana with Roasted Cumin', 'Sprouted Moong Salad with Cucumber', 'Steamed Sweet Corn with Pepper'],
      },
      dinner: {
        title: 'Gentle Yellow Moong Dal Soup with 1 Soft Roti & Sautéed Bottle Gourd',
        description: 'Warm, soupy yellow moong dal prepared with hing, jeera, and ghee, accompanied by 1 warm phulka and stewed bottle gourd.',
        portion: '1 large bowl dal (200 ml) + 1 roti + 1 katori lauki (100g)',
        calories: 330,
        protein: 13.0,
        carbs: 48.0,
        fat: 6.5,
        fiber: 7.2,
        keyMicros: 'Potassium: 480mg, Magnesium: 70mg',
        ayurvedicRationale: 'Light and early dinner prevents sluggish metabolic slowing and supports undisturbed restorative sleep.',
        swapAlternatives: ['Steamed Rohu Fish with Steamed Rice (non-veg)', 'Tofu & Vegetable Stir Fry with Rice', 'Vegetable Dalia Khichdi'],
      },
    },
    redFlagSymptoms: [
      {
        symptom: 'Resting tachycardia (> 120 bpm), severe heat intolerance, tremors, sudden unexplained weight loss',
        clinicalRisk: 'Thyrotoxicosis / severe hyperthyroid thyroid storm.',
        actionRequired: 'Immediate physician evaluation and thyroid panel check (Free T3, Free T4, TSH).',
      },
      {
        symptom: 'Severe lethargy, facial myxedema (periorbital puffiness), hypothermia, confusion',
        clinicalRisk: 'Severe decompensated myxedema crisis.',
        actionRequired: 'Emergency hospital admission immediately.',
      },
    ],
    scientificReferenceKeys: ['ATA_THYROID', 'ICMR_NIN_2024', 'IFCT_2017'],
  },

  'General Digestive Health': {
    id: 'General Digestive Health',
    label: 'Digestive Health & Gut Balance',
    category: 'Digestive',
    summary: 'Clinical gastrointestinal care tailored across constipation, bloating, diarrhea, and IBS pathways: restoring Agni balance, providing prebiotic and probiotic nourishment, and identifying individualized food triggers.',
    subConditions: [
      { id: 'constipation', label: 'Constipation & Sluggish Motility', description: 'Vata-aggravated dryness requiring gentle soluble fiber, hydration, warm unctuous foods, and overnight soaked raisins/prunes.' },
      { id: 'bloating', label: 'Gas, Bloating & Flatulence', description: 'Vishamagni with impaired fermentation requiring digestive spices (caraway, hing, jeera), cooked foods, and oligosaccharide reduction.' },
      { id: 'diarrhea', label: 'Loose Stools & Rapid Transit', description: 'Pitta-Pachaka aggravation requiring electrolyte replacement, astringent rice gruel (Peya), and cooling buttermilk (Takra).' },
      { id: 'ibs', label: 'IBS (Irritable Bowel Syndrome)', description: 'Visceral hypersensitivity requiring gentle low-FODMAP adaptations, stress modulation, and non-fermentable soluble fiber.' },
      { id: 'general', label: 'General Digestive Discomfort', description: 'Balanced Tridoshic nourishment to Kindle Agni and clear metabolic Ama waste.' },
    ],
    primaryNutrientIds: ['fiber', 'magnesium', 'protein'],
    pathyaRecommendations: [
      'Fresh homemade churned buttermilk (Takra): Churned with roasted cumin, rock salt, and grated ginger for optimal microbiome diversity.',
      'Warm CCF infusion: Cumin, coriander, and fennel seeds boiled in water and sipped warm throughout the day.',
      'Easily digested grains: Aged Basmati rice, soft moong dal khichdi, and well-cooked rolled oats.',
      'Digestive spices: Hing (asafoetida), fresh ginger, ajwain (carom seeds), and saunf.',
      'Sufficient warm water: 2.5 - 3.0 liters of warm fluids daily; never drink refrigerated cold water with meals.',
    ],
    apathyaRestrictions: [
      'Drinking iced cold water during meals, which quenches hydrochloric acid and digestive enzymes.',
      'Incompatible food combinations (Viruddha Ahara): Combining dairy milk with sour fruits, melon with other foods, or fish with milk.',
      'Refrigerated leftover foods stored longer than 24 hours (generates toxic Ama).',
      'Eating when not hungry or eating during emotional agitation and stress.',
    ],
    ayurvedicLayer: {
      primaryDosha: 'TRIDOSHA',
      agniType: 'SAMAGNI',
      dominantRasas: ['Madhura (Sweet)', 'Tikta (Bitter)', 'Kashaya (Astringent)'],
      rasasToMinimize: ['Guru (Heavy)', 'Vidahi (Burning)'],
      virya: 'USHA',
      dhatuFocus: 'Kostha (Gastrointestinal tract) & Jatharagni',
      traditionalPreparationTips: [
        'Always temper dals and vegetables with hing (asafoetida) and cumin in hot ghee to neutralize gas-forming flatulence.',
        'Sip half a glass of churned Takra after lunch to restore healthy lactic bacteria.',
        'Chew a small piece of fresh ginger with a pinch of rock salt 10 minutes before meals to stimulate gastric secretion.',
      ],
    },
    sampleMealPlan: {
      breakfast: {
        title: 'Warm Moong Dal Khichdi with Sautéed Carrots & Cumin',
        description: 'Soft, soothing khichdi prepared with equal parts white rice and yellow moong, tempered with cumin and ginger, topped with softly cooked carrots.',
        portion: '1 generous bowl (200g)',
        calories: 290,
        protein: 11.5,
        carbs: 48.0,
        fat: 5.5,
        fiber: 6.2,
        keyMicros: 'Gentle prebiotics, Potassium: 380mg',
        ayurvedicRationale: 'Khichdi is the ultimate restorative Ahara in Ayurveda, rekindling Agni without irritating mucosal tissue.',
        swapAlternatives: ['Soft Suji Upma with Ginger & Curry Leaves', 'Rolled Oats Porridge with Stewed Apple', 'Steamed Rice Idlis with Mild Sambar'],
      },
      midMorning: {
        title: 'Warm Cumin-Coriander-Fennel (CCF) Tea & 5 Soaked Munakka',
        description: 'Fresh decoction of cumin, coriander, and fennel seeds brewed in water, accompanied by 5 sweet soaked black raisins.',
        portion: '1 large mug tea + 5 soaked raisins',
        calories: 60,
        protein: 1.0,
        carbs: 14.0,
        fat: 0.2,
        fiber: 2.2,
        keyMicros: 'Carminative volatile oils (anethole, cuminaldehyde)',
        ayurvedicRationale: 'CCF tea harmonizes all three doshas and calms visceral spasmodic gas.',
        swapAlternatives: ['Fresh Tender Coconut Water', 'Thin Rice Kanji (gruel) with rock salt', 'Sweet Pomegranate Bowl'],
      },
      lunch: {
        title: 'Steamed Rice with Yellow Moong Dal, Lauki Sabzi & Fresh Takra (Buttermilk)',
        description: 'Aged rice served with light yellow moong dal tempered with hing, softly cooked bottle gourd, and a glass of churned buttermilk seasoned with roasted jeera.',
        portion: '1 cup rice (120g) + 1 katori dal (150g) + 1 katori lauki (120g) + 1 glass Takra (150 ml)',
        calories: 410,
        protein: 15.5,
        carbs: 68.0,
        fat: 6.5,
        fiber: 6.8,
        keyMicros: 'Lactobacillus probiotic cultures, Calcium: 140mg',
        ayurvedicRationale: 'Takra is described in Bhavaprakasha as nectar for human digestion, binding loose stools while promoting healthy Agni.',
        swapAlternatives: ['Soft Wheat Phulkas with Turai & Moong Dal', 'Vegetable Dalia with Pumpkin & Takra', 'Moong Dal Cheela with Mint Chutney'],
      },
      eveningSnack: {
        title: 'Roasted Makhana with Ajwain & Black Salt, Warm Ginger Water',
        description: 'Fox nuts toasted with carom seeds (ajwain) and a pinch of rock salt, served with warm ginger water.',
        portion: '1 bowl makhana (30g) + 1 cup warm water',
        calories: 120,
        protein: 3.2,
        carbs: 22.0,
        fat: 1.8,
        fiber: 2.5,
        keyMicros: 'Thymol from ajwain (potent anti-spasmodic)',
        ayurvedicRationale: 'Ajwain relieves flatulence and intestinal colic by dispelling Vata pockets.',
        swapAlternatives: ['Stewed Pear with Cardamom', 'Arrowroot Water Drink', 'Sprouted Moong Soup with Black Pepper'],
      },
      dinner: {
        title: 'Light Bottle Gourd & Moong Soup with 1 Soft Roti',
        description: 'A delicate, comforting soup made from stewed bottle gourd, yellow moong, ginger, and cumin, served with one soft whole wheat phulka.',
        portion: '1 large bowl soup (220 ml) + 1 roti',
        calories: 280,
        protein: 11.0,
        carbs: 45.0,
        fat: 4.8,
        fiber: 6.0,
        keyMicros: 'Hydration electrolytes, Potassium: 420mg',
        ayurvedicRationale: 'Eating a light dinner before 7:30 PM prevents nocturnal fermentation and ensures wakefulness without heavy gas.',
        swapAlternatives: ['Soft Rice Kanji with Ghee & Cumin', 'Clear Vegetable Broth with Moong Dumplings', 'Thin Khichdi with Fresh Coriander'],
      },
    },
    redFlagSymptoms: [
      {
        symptom: 'Presence of visible blood in stool (bright red hematochezia or black tarry melena)',
        clinicalRisk: 'Active lower or upper gastrointestinal hemorrhage, inflammatory bowel disease (IBD), or colorectal lesion.',
        actionRequired: 'Immediate physician evaluation and gastroenterology referral.',
      },
      {
        symptom: 'Involuntary significant weight loss, nocturnal diarrhea waking from sleep, persistent high fever',
        clinicalRisk: 'Severe systemic inflammatory organic bowel pathology or malignancy.',
        actionRequired: 'Prompt comprehensive diagnostic workup (colonoscopy / imaging).',
      },
    ],
    scientificReferenceKeys: ['NIDDK_GERD', 'ICMR_NIN_2024', 'IFCT_2017'],
  },
};
