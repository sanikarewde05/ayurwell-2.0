export type DoshaKey = 'PITTA' | 'VATA' | 'KAPHA' | 'TRIDOSHA';

export interface YogaDiseaseOption {
  id: string;
  label: string;
  category:
  | 'Constitutional'
  | 'Metabolic'
  | 'Cardiovascular'
  | 'Gastrointestinal'
  | 'Hematology'
  | 'Endocrine'
  | "Women's Health";
  clinicalFocus: string;
  doshaSynergyNote: string;
  recommendedPranayamaId: string;
  avoidNote: string;
  suryaNote: string;
}

export interface YogaPose {
  id: string;
  sanskritName: string;
  englishName: string;
  imageUrl: string;
  fallbackImageUrl?: string;
  category: 'Grounding' | 'Cooling' | 'Energizing' | 'Restorative' | 'Digestive';
  doshas: DoshaKey[];
  conditions: string[];
  contraindicatedIn?: string[];
  durationSeconds: number;
  level: 'Beginner' | 'All Levels' | 'Gentle' | 'Intermediate';
  targetBenefits: string[];
  steps: string[];
  breathCue: string;
  caution: string;
}

export interface PranayamaTechnique {
  id: string;
  sanskritName: string;
  englishName: string;
  imageUrl: string;
  doshaTag: string;
  bestFor: string[];
  inhaleSec: number;
  holdSec: number;
  exhaleSec: number;
  recommendedCycles: number;
  instructions: string;
}

export interface SuryaStep {
  step: number;
  name: string;
  english: string;
  breath: 'Inhale' | 'Exhale' | 'Hold';
  focus: string;
}

export const YOGA_DISEASE_OPTIONS: YogaDiseaseOption[] = [
  {
    id: 'General Dosha Balance',
    label: 'General Dosha Balance',
    category: 'Constitutional',
    clinicalFocus: 'Daily Prana, Mobility & Constitutional Harmony',
    doshaSynergyNote: 'Focuses purely on pacifying your assessed Primary & Secondary Prakriti without clinical restrictions.',
    recommendedPranayamaId: 'nadi-shodhana',
    avoidNote: 'Listen to your joints and maintain steady, unstrained nasal breathing.',
    suryaNote: 'Follow full 12-pose Sun Salutations at the pace recommended for your Dosha.',
  },
  {
    id: 'Diabetes',
    label: 'Diabetes Management',
    category: 'Metabolic',
    clinicalFocus: 'Pancreatic Massage, Insulin Sensitivity & Glycemic Control',
    doshaSynergyNote: 'Combines abdominal compressions & spinal twists with Dosha-calibrated energy expenditure.',
    recommendedPranayamaId: 'nadi-shodhana',
    avoidNote: 'Keep snacks nearby if on insulin/hypoglycemics; avoid fast jerky movements if fatigued.',
    suryaNote: 'Practice steady morning rounds before breakfast to improve post-fast glucose uptake.',
  },
  {
    id: 'Hypertension',
    label: 'Hypertension & Heart',
    category: 'Cardiovascular',
    clinicalFocus: 'Parasympathetic Tone, Cortisol Reduction & Gentle Circulation',
    doshaSynergyNote: 'Emphasizes slow supported chest openers, legs-up relaxation, and calming extended exhales.',
    recommendedPranayamaId: 'bhramari',
    avoidNote: 'Avoid breath retention (Kumbhaka), rapid vigorous flows, and head-below-heart inversions.',
    suryaNote: 'Replace fast Sun Salutations with slow supported stretches keeping head above chest.',
  },
  {
    id: 'GERD / Acid Reflux',
    label: 'GERD & Acid Reflux',
    category: 'Gastrointestinal',
    clinicalFocus: 'Diaphragmatic Sphincter Tone & Pitta-Cooling Digestion',
    doshaSynergyNote: 'Calms Pitta gastric acidity and Vata upward reflux using upright seats & gentle bolster relaxation.',
    recommendedPranayamaId: 'shitali',
    avoidNote: 'Strictly avoid inversions, deep prone belly pressure, or forward folds within 3 hours of meals.',
    suryaNote: 'Practice upright gentle stretches on an empty stomach; pause deep folds if reflux flares.',
  },
  {
    id: 'Anemia / Iron Deficiency',
    label: 'Anemia & Iron Rejuvenation',
    category: 'Hematology',
    clinicalFocus: 'Oxygenation, Marrow Vitality & Fatigue-Safe Vitality',
    doshaSynergyNote: 'Uses mild restorative chest expansion and stress-free breathing to improve cellular oxygenation.',
    recommendedPranayamaId: 'nadi-shodhana',
    avoidNote: 'Avoid exhausting power flows or breath holds if feeling dizzy, breathless, or lightheaded.',
    suryaNote: 'Perform 2–4 very gentle rounds; rest in Balasana immediately if heart rate spikes.',
  },
  {
    id: 'Obesity / Weight Management',
    label: 'Obesity & Weight Wellness',
    category: 'Metabolic',
    clinicalFocus: 'Meda Lekhana (Fat Metabolism), Core Activation & Kapha Flow',
    doshaSynergyNote: 'Stimulates metabolic fire (Agni) through Surya Namaskar, core strength postures, and Kapalbhati breathwork.',
    recommendedPranayamaId: 'kapalbhati',
    avoidNote: 'Protect knees with folded mats during kneeling poses; build standing hold duration gradually.',
    suryaNote: 'Flow through 6–10 brisk morning rounds paired with Ujjayi breath to boost metabolic rate.',
  },
  {
    id: 'High Cholesterol',
    label: 'High Cholesterol & Lipids',
    category: 'Cardiovascular',
    clinicalFocus: 'Hepatic Detoxification, Vascular Flow & Lipid Metabolism',
    doshaSynergyNote: 'Pairs liver-stimulating abdominal twists with continuous gentle aerobic yoga movement.',
    recommendedPranayamaId: 'bhramari',
    avoidNote: 'Avoid sudden straining holds; maintain rhythmic smooth breath throughout twists.',
    suryaNote: 'Consistent 5–8 moderate rounds every morning improve peripheral lipid clearance.',
  },
  {
    id: 'Thyroid-related Nutrition Support',
    label: 'Thyroid Support',
    category: 'Endocrine',
    clinicalFocus: 'Cervical Circulation, Endocrine Balance & Metabolic Steadiness',
    doshaSynergyNote: 'Gentle throat-opening stretches (Bridge, Cobra, Cat–Cow, Viparita Karani) paired with Nadi Shodhana & Bhramari support thyroid circulation safely.',
    recommendedPranayamaId: 'nadi-shodhana',
    avoidNote: 'Avoid forced neck flexion if experiencing cervical stiffness or acute hyperthyroid palpitations.',
    suryaNote: 'Include smooth Cat–Cow and gentle Cobra transitions syncing throat expansion with breath.',
  },
  {
    id: 'General Digestive Health',
    label: 'Digestive & Gut Health',
    category: 'Gastrointestinal',
    clinicalFocus: 'Samana Vayu Balance, Bloating Relief & Agni Deepana',
    doshaSynergyNote: 'Targets abdominal compression, gentle twisting, and post-meal Vajrasana for smooth digestion.',
    recommendedPranayamaId: 'nadi-shodhana',
    avoidNote: 'Keep abdominal twists gentle after meals; only Vajrasana should be done right after eating.',
    suryaNote: 'Morning twists and wind-relieving sequence awaken natural gut peristalsis.',
  },
  {
    id: 'PCOS',
    label: 'PCOS / Hormonal Balance',
    category: "Women's Health",
    clinicalFocus: 'Pelvic Blood Flow, Insulin Regulation & Cortisol Lowering',
    doshaSynergyNote: 'Combines pelvic hip-openers (Butterfly, Bridge) with hormone-calming resonance breath.',
    recommendedPranayamaId: 'bhramari',
    avoidNote: 'Avoid high-cortisol exhaustive drills; prioritize consistent soothing rhythm.',
    suryaNote: '4–6 fluid mindful rounds relieve ovarian stiffness without spiking stress cortisol.',
  },
  {
    id: 'Menstrual Care',
    label: 'Menstrual Care',
    category: "Women's Health",
    clinicalFocus: 'Apana Vayu Downward Flow, Cramp Relief & Restorative Rest',
    doshaSynergyNote: 'Purely restorative ground poses soothe uterine spasms and honor downward energy flow.',
    recommendedPranayamaId: 'bhramari',
    avoidNote: 'Avoid inversions, strong abdominal twists, and intense core work during heavy flow.',
    suryaNote: 'Skip vigorous Sun Salutations during heavy flow days; choose Balasana & Butterfly instead.',
  },
  {
    id: 'Menopause Balance',
    label: 'Menopause Balance',
    category: "Women's Health",
    clinicalFocus: 'Cooling Hot Flashes, Bone Density & Nervous Equilibrium',
    doshaSynergyNote: 'Pacifies rising Pitta heat and Vata bone/sleep sensitivity with cooling breath & steady balance.',
    recommendedPranayamaId: 'shitali',
    avoidNote: 'Avoid heated rooms or overexertion during hot flashes; cushion wrists and knees comfortably.',
    suryaNote: 'Slow, cooling 3–5 rounds early in the morning maintain joint mobility & bone strength.',
  },
  {
    id: 'Pregnancy Care',
    label: 'Pregnancy Care',
    category: "Women's Health",
    clinicalFocus: 'Pelvic Opening, Back Relief & Birth Breath Readiness',
    doshaSynergyNote: 'Safe prenatal stretches keep hips supple, ease lumbar load, and calm maternal Prana.',
    recommendedPranayamaId: 'nadi-shodhana',
    avoidNote: 'Strictly avoid prone belly poses (Cobra), deep closed twists, lying flat long on back, or breath holds.',
    suryaNote: 'Skip standard floor-jumping Sun Salutations; perform gentle seated Cat–Cow & Butterfly.',
  },
  {
    id: 'Postpartum Recovery',
    label: 'Postpartum Recovery',
    category: "Women's Health",
    clinicalFocus: 'Vata Grounding, Pelvic Floor Stability & Restorative Sleep',
    doshaSynergyNote: 'Rebuilds core & lower-back warmth gently while restoring sleep-deprived maternal energy.',
    recommendedPranayamaId: 'nadi-shodhana',
    avoidNote: 'Avoid heavy planks or deep twists until cleared post-delivery; support diastasis recti gently.',
    suryaNote: 'Begin with seated shoulder rolls, Cat–Cow, and restorative Bridge before resuming full rounds.',
  },
];

// All 32 Yoga Asanas feature ONE cohesive sunlit Indian Ayurvedic studio model (zero mismatched external stock)
export const YOGA_POSES: YogaPose[] = [
  {
    id: 'vajrasana',
    sanskritName: 'Vajrasana',
    englishName: 'Thunderbolt Digestive Seat',
    imageUrl: '/images/yoga/vajrasana.jpg',
    category: 'Digestive',
    doshas: ['VATA', 'PITTA', 'KAPHA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'GERD / Acid Reflux', 'General Digestive Health', 'Diabetes', 'Obesity / Weight Management', 'High Cholesterol', 'Hypertension', 'Anemia / Iron Deficiency', 'Thyroid-related Nutrition Support', 'PCOS', 'Menstrual Care', 'Menopause Balance', 'Pregnancy Care', 'Postpartum Recovery'],
    durationSeconds: 90,
    level: 'Gentle',
    targetBenefits: [
      'The only classical Asana safe immediately after meals to aid digestion',
      'Reduces upward Pitta acid reflux and calms post-meal bloating',
      'Enhances blood circulation to stomach & abdominal organs',
    ],
    steps: [
      'Kneel with knees together and rest hips evenly onto your heels (big toes touching behind).',
      'Place palms calmly on thighs, lengthen spine effortlessly, and relax jaw.',
      'Hold gently for 1–5 minutes right after lunch or dinner.',
    ],
    breathCue: 'Effortless calm nasal breaths; feel abdominal warmth settle downward.',
    caution: 'Place a folded blanket between calves and thighs if knees or ankles feel tight.',
  },
  {
    id: 'balasana',
    sanskritName: 'Balasana',
    englishName: "Child's Pose",
    imageUrl: '/images/yoga/balasana.jpg',
    category: 'Restorative',
    doshas: ['VATA', 'PITTA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'Hypertension', 'Anemia / Iron Deficiency', 'PCOS', 'Menstrual Care', 'Menopause Balance', 'Pregnancy Care', 'Postpartum Recovery', 'General Digestive Health'],
    durationSeconds: 60,
    level: 'Gentle',
    targetBenefits: [
      'Rapidly lowers sympathetic blood pressure & Vata anxiety',
      'Soothes menstrual cramps, pelvic tension, and fatigue',
      'Gently stretches lower back without straining neck or heart',
    ],
    steps: [
      'Kneel on your mat with big toes touching and knees comfortably wide.',
      'Exhale and fold torso softly between thighs, resting forehead on mat or cushion.',
      'Keep arms relaxed forward or beside hips with palms facing up.',
    ],
    breathCue: 'Slow, deep diaphragmatic breaths expanding the back ribcage.',
    caution: 'Keep knees wide during pregnancy so belly has full comfortable space.',
  },
  {
    id: 'baddha-konasana',
    sanskritName: 'Baddha Konasana',
    englishName: 'Bound Angle (Butterfly) Pose',
    imageUrl: '/images/yoga/baddha-konasana.jpg',
    category: 'Cooling',
    doshas: ['PITTA', 'VATA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'PCOS', 'Menstrual Care', 'Pregnancy Care', 'Postpartum Recovery', 'Menopause Balance', 'Thyroid-related Nutrition Support', 'Hypertension', 'GERD / Acid Reflux', 'Anemia / Iron Deficiency'],
    durationSeconds: 60,
    level: 'Beginner',
    targetBenefits: [
      'Stimulates pelvic & ovarian circulation for PCOS and menstrual wellness',
      'Prepares hips safely for pregnancy comfort and postpartum recovery',
      'Cools Pitta groin heat and relaxes tight inner thighs',
    ],
    steps: [
      'Sit tall on a folded cushion with legs extended forward.',
      'Bend knees and bring soles of your feet together, drawing heels comfortably close.',
      'Keep chest lifted, shoulders dropped, and let knees relax downward naturally.',
    ],
    breathCue: 'Inhale to lengthen spine upward; exhale to release hip tension.',
    caution: 'Support outer knees with pillows if inner thighs feel tight.',
  },
  {
    id: 'marjaryasana',
    sanskritName: 'Marjaryasana – Bitilasana',
    englishName: 'Cat–Cow Spinal Flow',
    imageUrl: '/images/yoga/marjaryasana.jpg',
    category: 'Grounding',
    doshas: ['VATA', 'KAPHA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'Thyroid-related Nutrition Support', 'Diabetes', 'General Digestive Health', 'Pregnancy Care', 'Postpartum Recovery', 'GERD / Acid Reflux', 'Hypertension', 'Anemia / Iron Deficiency', 'Menstrual Care', 'Menopause Balance', 'PCOS'],
    durationSeconds: 60,
    level: 'All Levels',
    targetBenefits: [
      'Gently flexes & expands throat region to nourish Thyroid gland circulation',
      'Relieves back pressure safely during Pregnancy & Postpartum recovery',
      'Warms spinal fluid and massages digestive organs rhythmically',
    ],
    steps: [
      'Begin on hands and knees in tabletop with wrists under shoulders and knees under hips.',
      'Inhale, soften belly slightly, broaden collarbones, and lift chin lightly (Cow).',
      'Exhale, round mid-back smoothly toward ceiling and tuck chin gently (Cat).',
    ],
    breathCue: 'Inhale into gentle chest open; exhale smoothly into spinal arch.',
    caution: 'Keep belly arch mild during pregnancy — focus on mid/upper back movement.',
  },
  {
    id: 'setu-bandhasana',
    sanskritName: 'Setu Bandhasana',
    englishName: 'Supported Bridge Pose',
    imageUrl: '/images/yoga/setu-bandhasana.jpg',
    category: 'Cooling',
    doshas: ['PITTA', 'VATA', 'KAPHA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'Thyroid-related Nutrition Support', 'PCOS', 'Menopause Balance', 'Postpartum Recovery', 'Hypertension', 'Obesity / Weight Management', 'Anemia / Iron Deficiency', 'High Cholesterol'],
    contraindicatedIn: ['Pregnancy Care'],
    durationSeconds: 45,
    level: 'Beginner',
    targetBenefits: [
      'Massages thyroid & parathyroid glands softly through natural chin-lock lift',
      'Tones pelvic floor & lower back after childbirth and supports PCOS balance',
      'Opens heart & chest to counter Kapha heaviness and Pitta stress',
    ],
    steps: [
      'Lie supine with knees bent and feet flat hip-width apart near sitting bones.',
      'Press evenly through heels on an inhale to lift hips smoothly upward.',
      'Rest a yoga block under sacrum for gentle restorative support if desired.',
    ],
    breathCue: 'Slow nasal breathing into side ribs; lower vertebra by vertebra on exhale.',
    caution: 'Do not turn head sideways in Bridge; keep lift gentle if blood pressure is elevated.',
  },
  {
    id: 'ardha-matsyendrasana',
    sanskritName: 'Ardha Matsyendrasana',
    englishName: 'Seated Half Spinal Twist',
    imageUrl: '/images/yoga/ardha-matsyendrasana.jpg',
    category: 'Digestive',
    doshas: ['PITTA', 'KAPHA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'Diabetes', 'High Cholesterol', 'Obesity / Weight Management', 'General Digestive Health', 'PCOS', 'Thyroid-related Nutrition Support', 'Hypertension', 'GERD / Acid Reflux'],
    contraindicatedIn: ['Pregnancy Care', 'Menstrual Care'],
    durationSeconds: 45,
    level: 'All Levels',
    targetBenefits: [
      'Squeezes & refreshes pancreas, liver, and spleen to aid Diabetes & Lipid metabolism',
      'Clears sluggish Kapha toxins (Ama) along digestive tract',
      'Improves spinal rotation and abdominal muscle tone',
    ],
    steps: [
      'Sit tall with left leg extended and cross right foot flat outside left knee.',
      'Inhale to lift crown high; place right fingertips gently behind sacrum.',
      'Exhale and rotate waist softly toward your raised knee; switch sides evenly.',
    ],
    breathCue: 'Grow taller on every inhale; soften deeper into twist on exhale.',
    caution: 'Avoid strong closed twists during pregnancy, menstruation, or active acid reflux.',
  },
  {
    id: 'mandukasana',
    sanskritName: 'Mandukasana',
    englishName: 'Seated Frog Pancreatic Press',
    imageUrl: '/images/yoga/mandukasana.jpg',
    category: 'Digestive',
    doshas: ['KAPHA', 'PITTA', 'TRIDOSHA'],
    conditions: ['Diabetes', 'Obesity / Weight Management', 'High Cholesterol', 'General Digestive Health', 'PCOS'],
    contraindicatedIn: ['Pregnancy Care', 'Hypertension', 'GERD / Acid Reflux', 'Menstrual Care'],
    durationSeconds: 45,
    level: 'Beginner',
    targetBenefits: [
      'Classical Ayurvedic Asana specifically stimulating pancreatic beta-cell circulation',
      'Helps reduce visceral abdominal adiposity and sluggish Agni',
      'Supports balanced post-fast glycemic regulation',
    ],
    steps: [
      'Sit comfortably in Vajrasana (or on a chair) with spine tall.',
      'Make soft fists with thumbs tucked inside and place gently on either side of navel.',
      'Exhale fully and hinge torso forward comfortably while keeping gaze softly ahead.',
    ],
    breathCue: 'Hold gentle forward compression with slow calm breathing through nose.',
    caution: 'Skip during pregnancy, high blood pressure, active ulcer/GERD, or menstruation.',
  },
  {
    id: 'pawanmuktasana',
    sanskritName: 'Pawanmuktasana',
    englishName: 'Wind-Relieving Pose',
    imageUrl: '/images/yoga/pawanmuktasana.jpg',
    category: 'Digestive',
    doshas: ['VATA', 'KAPHA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'General Digestive Health', 'Diabetes', 'Obesity / Weight Management', 'GERD / Acid Reflux', 'Postpartum Recovery', 'Hypertension', 'Menstrual Care', 'High Cholesterol'],
    contraindicatedIn: ['Pregnancy Care'],
    durationSeconds: 45,
    level: 'Beginner',
    targetBenefits: [
      'Releases trapped Vata gas, constipation, and abdominal distension',
      'Gently massages ascending & descending colon to kindle Agni',
      'Eases lumbar stiffness and supports gentle postpartum core awareness',
    ],
    steps: [
      'Lie flat on back with shoulders soft and legs extended.',
      'Exhale and draw right knee (one side at a time if sensitive) gently toward chest.',
      'Hold knee lightly for 5–8 calm breaths before switching to left leg.',
    ],
    breathCue: 'Deep belly inhales pressing gently against thigh; long unhurried exhales.',
    caution: 'Keep head resting on the floor (do not curl chin up) if GERD or neck strain is present.',
  },
  {
    id: 'bhujangasana',
    sanskritName: 'Bhujangasana',
    englishName: 'Gentle Cobra Pose',
    imageUrl: '/images/yoga/bhujangasana.jpg',
    category: 'Energizing',
    doshas: ['KAPHA', 'VATA'],
    conditions: ['General Dosha Balance', 'Obesity / Weight Management', 'Thyroid-related Nutrition Support', 'Diabetes', 'PCOS', 'Anemia / Iron Deficiency', 'High Cholesterol'],
    contraindicatedIn: ['Pregnancy Care', 'GERD / Acid Reflux', 'Hypertension'],
    durationSeconds: 45,
    level: 'Beginner',
    targetBenefits: [
      'Stimulates thyroid & adrenal glands through gentle anterior chest opening',
      'Clears Kapha lung stagnation and tones deep abdominal muscles',
      'Boosts circulation cleanly without demanding heavy inversions',
    ],
    steps: [
      'Lie prone on belly with palms beside lower ribs and elbows tucked inward.',
      'Press tops of feet lightly into mat and roll shoulders back.',
      'Inhale and peel chest smoothly upward keeping lower ribs softly anchored.',
    ],
    breathCue: 'Steady ribcage expansion on inhales; lower gently on exhale.',
    caution: 'Avoid during pregnancy, severe acid reflux, or uncontrolled hypertension.',
  },
  {
    id: 'virasana',
    sanskritName: 'Virasana',
    englishName: 'Hero Digestive Seat',
    imageUrl: '/images/yoga/virasana.jpg',
    category: 'Grounding',
    doshas: ['VATA', 'PITTA', 'KAPHA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'GERD / Acid Reflux', 'General Digestive Health', 'Hypertension', 'Anemia / Iron Deficiency', 'Menstrual Care', 'Menopause Balance', 'Pregnancy Care', 'Postpartum Recovery', 'Diabetes', 'Thyroid-related Nutrition Support', 'PCOS', 'High Cholesterol', 'Obesity / Weight Management'],
    durationSeconds: 90,
    level: 'Gentle',
    targetBenefits: [
      'Relieves swollen ankles, post-meal bloating, and upright Pitta reflux gently',
      'Establishes a calm grounded seat safe across all stages including Pregnancy',
      'Aids downward Apana Vayu flow and mental composure',
    ],
    steps: [
      'Kneel with knees together and calves angled slightly wider than hips; sit onto a folded cushion.',
      'Rest palms softly onto thighs, soften jaw, and lengthen crown skyward.',
      'Breathe calmly for 1–2 minutes (safe even right after light meals).',
    ],
    breathCue: 'Calm effortless nasal breathing settling abdominal warmth.',
    caution: 'Sit on one or two firm cushions between heels if knees or ankles feel tight.',
  },
  {
    id: 'simhasana',
    sanskritName: 'Simhasana',
    englishName: 'Lion Throat & Stress Release',
    imageUrl: '/images/yoga/simhasana.jpg',
    category: 'Cooling',
    doshas: ['PITTA', 'KAPHA', 'VATA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'Thyroid-related Nutrition Support', 'Hypertension', 'PCOS', 'Menopause Balance', 'Menstrual Care', 'Pregnancy Care', 'Postpartum Recovery', 'Anemia / Iron Deficiency', 'GERD / Acid Reflux'],
    durationSeconds: 45,
    level: 'Gentle',
    targetBenefits: [
      'Releases jaw, facial, and throat stiffness while stimulating thyroid region gently',
      'Vents trapped Pitta heat, frustration, and autonomic stress rapidly',
      'Strengthens vocal & pharyngeal muscle tone safely in seated comfort',
    ],
    steps: [
      'Sit comfortably on heels resting palms gently on knees.',
      'Inhale smoothly through nose, then open mouth gently extending tongue downward with soft "haaa" exhale.',
      'Repeat 4–5 calm rounds relaxing face completely afterward.',
    ],
    breathCue: 'Deep nose inhale; expressive tension-melting exhale.',
    caution: 'Keep throat sound soft rather than harsh if experiencing throat soreness.',
  },
  {
    id: 'gomukhasana',
    sanskritName: 'Gomukhasana',
    englishName: 'Cow-Face Upper Chest Opener',
    imageUrl: '/images/yoga/gomukhasana.jpg',
    category: 'Cooling',
    doshas: ['PITTA', 'KAPHA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'Thyroid-related Nutrition Support', 'PCOS', 'Menopause Balance', 'Postpartum Recovery', 'High Cholesterol', 'Hypertension', 'Anemia / Iron Deficiency', 'Pregnancy Care', 'GERD / Acid Reflux'],
    durationSeconds: 45,
    level: 'All Levels',
    targetBenefits: [
      'Opens tight chest & upper back from caregiving/desk posture while seated',
      'Improves lung tidal volume for Anemia oxygenation and Kapha chest congestion',
      'Stimulates shoulder-neck fascia circulation around Thyroid region gently',
    ],
    steps: [
      'Sit comfortably cross-legged on a cushion with spine tall.',
      'Raise right arm overhead and bend elbow behind neck; reach left hand behind lower back.',
      'Use a small towel between hands if needed and switch arms smoothly.',
    ],
    breathCue: 'Breathe wide across upper chest and shoulder blades on each inhale.',
    caution: 'Never pull shoulder joints tightly; hold opposite forearms if preferred.',
  },
  {
    id: 'upavistha-konasana',
    sanskritName: 'Upavistha Konasana',
    englishName: 'Seated Wide-Angle Pelvic Stretch',
    imageUrl: '/images/yoga/upavistha-konasana.jpg',
    category: 'Cooling',
    doshas: ['PITTA', 'VATA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'PCOS', 'Menstrual Care', 'Menopause Balance', 'Pregnancy Care', 'Postpartum Recovery', 'Diabetes', 'High Cholesterol', 'Hypertension'],
    durationSeconds: 45,
    level: 'Beginner',
    targetBenefits: [
      'Enhances pelvic & ovarian circulation cleanly without compressing belly',
      'Cools inner groin Pitta heat and releases tight hamstrings',
      'Safe wide prenatal seat maintaining hip space and lower-back relief',
    ],
    steps: [
      'Sit upright on a folded blanket extending both legs cleanly into a comfortable V.',
      'Place fingertips ahead of hips keeping spine tall rather than slumping.',
      'Hold upright or hinge mildly forward only as comfortable for 30–45 seconds.',
    ],
    breathCue: 'Inhale tall along inner thighs; soften shoulders cleanly on exhale.',
    caution: 'Bend knees slightly over rolled towels if hamstrings feel tight.',
  },
  {
    id: 'supta-baddha-konasana',
    sanskritName: 'Supta Baddha Konasana',
    englishName: 'Reclined Bolster Butterfly',
    imageUrl: '/images/yoga/supta-baddha-konasana.jpg',
    category: 'Restorative',
    doshas: ['PITTA', 'VATA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'GERD / Acid Reflux', 'Hypertension', 'Menstrual Care', 'Pregnancy Care', 'Menopause Balance', 'Anemia / Iron Deficiency', 'PCOS', 'Postpartum Recovery'],
    durationSeconds: 90,
    level: 'Gentle',
    targetBenefits: [
      'Elevated bolster angle keeps chest above stomach — ideal for GERD & Pregnancy',
      'Softens pelvic & uterine tension safely during Menstruation',
      'Deeply calms nervous system & elevated blood pressure without inversion strain',
    ],
    steps: [
      'Place a firm pillow or folded blanket lengthwise behind hips to elevate chest 20–30 degrees.',
      'Bring soles of feet together in Butterfly and recline comfortably back onto bolster.',
      'Rest hands softly over lower ribs or thighs and close eyes.',
    ],
    breathCue: 'Slow, spacious belly and heart breathing for total muscular release.',
    caution: 'Place pillows under outer thighs so hips never feel overstretched.',
  },
  {
    id: 'janu-sirsasana',
    sanskritName: 'Janu Sirsasana',
    englishName: 'Head-to-Knee Calming Fold',
    imageUrl: '/images/yoga/janu-sirsasana.jpg',
    category: 'Cooling',
    doshas: ['PITTA', 'VATA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'Hypertension', 'Diabetes', 'PCOS', 'Menstrual Care', 'Menopause Balance', 'Anemia / Iron Deficiency', 'Postpartum Recovery', 'Pregnancy Care', 'General Digestive Health'],
    contraindicatedIn: ['GERD / Acid Reflux'],
    durationSeconds: 45,
    level: 'Beginner',
    targetBenefits: [
      'Pacifies Pitta irritability, hot flashes, and elevated nervous blood pressure',
      'Massages liver & spleen sequentially to support glycemic & iron assimilation',
      'Adaptable wide-angle torso fold safe even in gentle prenatal sessions',
    ],
    steps: [
      'Sit with right leg extended and rest left sole comfortably against right inner thigh.',
      'Inhale to lift chest tall; exhale and hinge gently forward (angle toward open leg in pregnancy).',
      'Hold 25–45 seconds per side keeping shoulders relaxed.',
    ],
    breathCue: 'Soft belly breathing; relax forehead and jaw on every exhale.',
    caution: 'Sit on a folded cushion if lower back rounds.',
  },
  {
    id: 'paschimottanasana',
    sanskritName: 'Paschimottanasana',
    englishName: 'Seated Forward Fold',
    imageUrl: '/images/yoga/paschimottanasana.jpg',
    category: 'Cooling',
    doshas: ['PITTA', 'VATA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'Diabetes', 'Obesity / Weight Management', 'High Cholesterol', 'PCOS', 'Menopause Balance', 'General Digestive Health', 'Hypertension', 'Anemia / Iron Deficiency', 'Menstrual Care'],
    contraindicatedIn: ['Pregnancy Care', 'GERD / Acid Reflux'],
    durationSeconds: 60,
    level: 'All Levels',
    targetBenefits: [
      'Calms excess Pitta heat and lowers evening cortisol & mental agitation',
      'Gently compresses pancreas & abdominal organs for glycemic balance',
      'Lengthens tight hamstrings and decompresses lower lumbar discs',
    ],
    steps: [
      'Sit tall with both legs extended forward; bend knees slightly if hamstrings feel tight.',
      'Inhale arms high to lengthen spine; exhale folding smoothly from hip creases.',
      'Rest hands comfortably on shins or ankles without rounding upper back.',
    ],
    breathCue: 'Slow, calming exhales letting forehead melt gently toward shins.',
    caution: 'Keep knees softly bent (support forehead on cushion/bolster during Menstrual Care) and avoid deep compression in pregnancy or GERD.',
  },
  {
    id: 'shavasana',
    sanskritName: 'Shavasana',
    englishName: 'Deep Restorative Relaxation',
    imageUrl: '/images/yoga/shavasana.png',
    category: 'Restorative',
    doshas: ['PITTA', 'VATA', 'KAPHA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'Hypertension', 'GERD / Acid Reflux', 'Anemia / Iron Deficiency', 'Menstrual Care', 'Menopause Balance', 'Pregnancy Care', 'Postpartum Recovery', 'PCOS', 'Diabetes', 'Thyroid-related Nutrition Support', 'High Cholesterol', 'General Digestive Health', 'Obesity / Weight Management'],
    durationSeconds: 120,
    level: 'Gentle',
    targetBenefits: [
      'Shuts down stress-cortisol drive, lowering systolic pressure and Pitta heat',
      'Restores cellular Prana cleanly for Anemia fatigue, Menstrual cramps, and Postpartum sleep',
      'Integrates hormonal and autonomic benefits of every preceding pose',
    ],
    steps: [
      'Recline comfortably on mat (rest on left side with pillow between knees during Pregnancy, or elevate head slightly for GERD).',
      'Let feet fall open naturally and rest palms upward a few inches from hips.',
      'Scan forehead, jaw, shoulders, and belly, releasing every muscle completely.',
    ],
    breathCue: 'Effortless natural breath; feel exhale soften weight into earth.',
    caution: 'During Pregnancy or active GERD, use a supportive bolster incline or left-side lying posture.',
  },
  {
    id: 'viparita-karani',
    sanskritName: 'Viparita Karani',
    englishName: 'Legs-Up-the-Wall Restorative Pose',
    imageUrl: '/images/yoga/viparita-karani.jpg',
    category: 'Cooling',
    doshas: ['PITTA', 'VATA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'Hypertension', 'Menopause Balance', 'PCOS', 'Anemia / Iron Deficiency', 'Postpartum Recovery', 'Diabetes', 'Thyroid-related Nutrition Support', 'Menstrual Care'],
    contraindicatedIn: ['GERD / Acid Reflux', 'Pregnancy Care'],
    durationSeconds: 90,
    level: 'Gentle',
    targetBenefits: [
      'Calms baroreceptors to naturally soothe elevated blood pressure & stress',
      'Cools Pitta heat, hot flashes, and tired legs in seconds',
      'Promotes restorative evening sleep and parasympathetic healing',
    ],
    steps: [
      'Sit sideways against a clean wall, then swing both legs straight up the wall as you recline.',
      'Keep hips a few inches away from wall so hamstrings stay relaxed.',
      'Rest arms out comfortably with palms facing skyward and soften eyes.',
    ],
    breathCue: 'Smooth 4-second inhale followed by relaxing 6-second exhale.',
    caution: 'Keep hip elevation low/gentle during menstrual flow or skip on heavy flow days; avoid in acute GERD or pregnancy.',
  },
  {
    id: 'matsyasana',
    sanskritName: 'Matsyasana',
    englishName: 'Supported Fish Thyroid Opener',
    imageUrl: '/images/yoga/matsyasana.jpg',
    category: 'Cooling',
    doshas: ['KAPHA', 'VATA', 'PITTA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'Thyroid-related Nutrition Support', 'Anemia / Iron Deficiency', 'PCOS', 'Menopause Balance', 'Obesity / Weight Management'],
    contraindicatedIn: ['Pregnancy Care', 'Hypertension'],
    durationSeconds: 45,
    level: 'All Levels',
    targetBenefits: [
      'Classical Ayurvedic Asana directly nourishing thyroid & parathyroid circulation',
      'Opens ribcage fully to expand lung oxygen capacity in Anemia',
      'Relieves upper thoracic heaviness and shallow breathing habits',
    ],
    steps: [
      'Rest a firm rolled bolster lengthwise under upper back and lie supine smoothly.',
      'Let chest broaden naturally while keeping neck and throat completely strain-free.',
      'Breathe deep wide chest breaths for 30–45 seconds.',
    ],
    breathCue: 'Deep full chest inhales lifting sternum; unhurried exhales.',
    caution: 'Place a pillow beneath head if neck feels arched.',
  },
  {
    id: 'supta-virasana',
    sanskritName: 'Supta Virasana',
    englishName: 'Reclined Hero Pelvic & Gut Relief',
    imageUrl: '/images/yoga/supta-virasana.jpg',
    category: 'Restorative',
    doshas: ['PITTA', 'VATA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'PCOS', 'Menstrual Care', 'Menopause Balance', 'General Digestive Health', 'GERD / Acid Reflux', 'Hypertension', 'Anemia / Iron Deficiency'],
    contraindicatedIn: ['Pregnancy Care'],
    durationSeconds: 60,
    level: 'All Levels',
    targetBenefits: [
      'Gentle bolster recline opens abdominal diaphragm and relieves GERD/bloating',
      'Cools Pitta pelvic heat and soothes menstrual lower-belly tightness',
      'Stretches deep hip flexors and tired legs safely',
    ],
    steps: [
      'Sit between heels on a cushion and lean back comfortably over a thick bolster.',
      'Lower onto forearms smoothly only as far as knees feel zero strain.',
      'Rest comfortably 30–60 seconds breathing steadily into lower ribs.',
    ],
    breathCue: 'Long slow nasal inhales; melt shoulder blades softly toward bolster.',
    caution: 'Support upper back on bolsters whenever knees feel tight.',
  },
  {
    id: 'bharadvajasana',
    sanskritName: 'Bharadvajasana',
    englishName: 'Bharadvaja Gentle Seated Twist',
    imageUrl: '/images/yoga/bharadvajasana.jpg',
    category: 'Digestive',
    doshas: ['VATA', 'PITTA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'General Digestive Health', 'Diabetes', 'High Cholesterol', 'Menopause Balance', 'Postpartum Recovery', 'Hypertension', 'Anemia / Iron Deficiency'],
    contraindicatedIn: ['Pregnancy Care', 'Menstrual Care'],
    durationSeconds: 45,
    level: 'Gentle',
    targetBenefits: [
      'Mild, gentle seated twist safe for lowering digestive bloating & stress',
      'Stimulates hepatic bile flow and pancreatic circulation without intensity',
      'Relieves lumbar stiffness cleanly in postpartum & desk workers',
    ],
    steps: [
      'Sit sideways with knees bent lightly to one side (rest hip on a folded blanket).',
      'Inhale spine tall; place one palm softly on outer thigh and other fingertips behind hip.',
      'Rotate gently from mid-chest keeping breath calm and unforced.',
    ],
    breathCue: 'Calm even nasal breaths; relax jaw and neck softly.',
    caution: 'Sit on a blanket cushion to keep both sitting bones balanced.',
  },
  {
    id: 'supta-matsyendrasana',
    sanskritName: 'Supta Matsyendrasana',
    englishName: 'Supine Reclined Digestive Twist',
    imageUrl: '/images/yoga/supta-matsyendrasana.jpg',
    category: 'Restorative',
    doshas: ['VATA', 'PITTA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'General Digestive Health', 'Diabetes', 'PCOS', 'Menopause Balance', 'Postpartum Recovery', 'Hypertension', 'High Cholesterol', 'Menstrual Care'],
    contraindicatedIn: ['Pregnancy Care', 'GERD / Acid Reflux'],
    durationSeconds: 45,
    level: 'Gentle',
    targetBenefits: [
      'Massages kidneys, intestines, and lower lumbar discs effortlessly lying down',
      'Soothes Vata sciatic tension and evening restlessness',
      'Encourages restful sleep and pelvic drainage',
    ],
    steps: [
      'Lie flat on back, hug knees gently, and guide both bent knees to one side.',
      'Extend opposite arm smoothly out to floor keeping both shoulders relaxed.',
      'Breathe calmly 30 seconds each side.',
    ],
    breathCue: 'Slow, spacious side-rib breaths melting tension from low back.',
    caution: 'Place a pillow between knees if lumbar feels tender.',
  },
  {
    id: 'svastika-twist',
    sanskritName: 'Svastikasana Twist',
    englishName: 'Gentle Cross-Legged Open Twist',
    imageUrl: '/images/yoga/svastikasana.jpg',
    category: 'Grounding',
    doshas: ['VATA', 'PITTA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'GERD / Acid Reflux', 'Hypertension', 'Pregnancy Care', 'Postpartum Recovery', 'Menstrual Care', 'Menopause Balance', 'Anemia / Iron Deficiency', 'General Digestive Health'],
    durationSeconds: 45,
    level: 'Gentle',
    targetBenefits: [
      'Open-belly thoracic twist completely safe for Pregnancy, GERD, and Hypertension',
      'Calms Vata lower-back tightness and promotes serene Agni',
      'Releases upper-shoulder stiffness cleanly while seated upright',
    ],
    steps: [
      'Sit cross-legged comfortably on a folded blanket with shins crossed calmly.',
      'Place fingertips lightly on opposite knee and turn upper chest mildly outward.',
      'Keep belly soft and unobstructed, breathing smoothly 25s each side.',
    ],
    breathCue: 'Soft belly breathing; lengthen spine upward on inhales.',
    caution: 'Keep twist purely in upper chest/shoulders during pregnancy or menstruation.',
  },
  {
    id: 'paripurna-navasana',
    sanskritName: 'Ardha Navasana',
    englishName: 'Supported Boat Core Pose',
    imageUrl: '/images/yoga/ardha-navasana.jpg',
    category: 'Digestive',
    doshas: ['KAPHA', 'PITTA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'Diabetes', 'Obesity / Weight Management', 'High Cholesterol', 'General Digestive Health', 'Thyroid-related Nutrition Support', 'PCOS'],
    contraindicatedIn: ['Pregnancy Care', 'GERD / Acid Reflux', 'Menstrual Care', 'Postpartum Recovery', 'Hypertension'],
    durationSeconds: 30,
    level: 'All Levels',
    targetBenefits: [
      'Stimulates Samana Vayu digestive organs, pancreas, and core musculature',
      'Reduces visceral midsection adiposity and Kapha sluggishness',
      'Supports deep spinal upright posture and pelvic stability',
    ],
    steps: [
      'Sit with knees bent, feet flat; lean torso slightly back keeping spine tall and chest open.',
      'Lift shins parallel to mat keeping knees bent for lower-back comfort.',
      'Extend arms forward and breathe smoothly for 4–6 counts.',
    ],
    breathCue: 'Steady chest-lifting inhales; avoid sinking into lower back.',
    caution: 'Hold backs of thighs if core fatigues; skip in pregnancy or GERD.',
  },
  {
    id: 'ardha-pawanmuktasana',
    sanskritName: 'Ardha Pawanmuktasana',
    englishName: 'Single-Knee Supine Digestive Press',
    imageUrl: '/images/yoga/ardha-pawanmuktasana.jpg',
    category: 'Digestive',
    doshas: ['VATA', 'KAPHA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'General Digestive Health', 'Diabetes', 'Obesity / Weight Management', 'High Cholesterol', 'PCOS', 'Thyroid-related Nutrition Support', 'Postpartum Recovery', 'Hypertension', 'Menstrual Care'],
    contraindicatedIn: ['Pregnancy Care'],
    durationSeconds: 45,
    level: 'Gentle',
    targetBenefits: [
      'Targets ascending & descending colon sequentially for smooth bowel motility',
      'Stretches opposite hip flexor gently without abdominal strain',
      'Relieves afternoon Vata bloating calmly',
    ],
    steps: [
      'Lie flat, keep left leg extended on mat, and draw right knee lightly toward chest.',
      'Keep head resting softly on floor with relaxed shoulders.',
      'Hold 25 seconds per leg evenly.',
    ],
    breathCue: 'Breathe gently into lower belly against raised thigh.',
    caution: 'Keep head completely rested on floor throughout.',
  },
  {
    id: 'salabhasana',
    sanskritName: 'Salabhasana',
    englishName: 'Locust Spine & Metabolism Pose',
    imageUrl: '/images/yoga/salabhasana.jpg',
    category: 'Digestive',
    doshas: ['KAPHA', 'VATA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'Diabetes', 'Obesity / Weight Management', 'High Cholesterol', 'General Digestive Health', 'Thyroid-related Nutrition Support', 'PCOS'],
    contraindicatedIn: ['Pregnancy Care', 'Hypertension', 'GERD / Acid Reflux'],
    durationSeconds: 30,
    level: 'Beginner',
    targetBenefits: [
      'Gently presses abdomen into mat to ignite gut motility and pancreatic blood flow',
      'Strengthens lower back, glutes, and posture cleanly without neck compression',
      'Counters sedentary lumbar tightness safely',
    ],
    steps: [
      'Lie prone with arms resting cleanly beside hips, palms facing down.',
      'Inhale and lift chest, arms, and straight legs lightly just a few inches off mat.',
      'Keep back of neck long looking softly downward, then relax head to side.',
    ],
    breathCue: 'Inhale gently into belly and ribs; lower slowly on exhale.',
    caution: 'Avoid during pregnancy, acute acid reflux, or elevated blood pressure.',
  },
  {
    id: 'dhanurasana',
    sanskritName: 'Dhanurasana',
    englishName: 'Gentle Bow Pancreatic Pose',
    imageUrl: '/images/yoga/dhanurasana.jpg',
    category: 'Energizing',
    doshas: ['KAPHA', 'TRIDOSHA'],
    conditions: ['Diabetes', 'Obesity / Weight Management', 'High Cholesterol', 'Thyroid-related Nutrition Support', 'PCOS', 'General Digestive Health'],
    contraindicatedIn: ['Pregnancy Care', 'Hypertension', 'GERD / Acid Reflux', 'Menstrual Care', 'Postpartum Recovery'],
    durationSeconds: 30,
    level: 'Intermediate',
    targetBenefits: [
      'Stimulates pancreatic, hepatic, and sluggish Kapha abdominal metabolism',
      'Broadens chest and counters hypothyroid anterior neck stiffness',
      'Builds deep posterior spinal strength and posture tone',
    ],
    steps: [
      'Lie prone, bend both knees, and hold outer ankles gently (or keep Sphinx pose if tight).',
      'Inhale pressing ankles lightly into hands lifting chest mildly off mat.',
      'Release slowly onto belly turning cheek softly to one side.',
    ],
    breathCue: 'Keep calm steady nasal breaths without holding breath.',
    caution: 'Skip with hypertension, GERD, pregnancy, menstruation, or back stiffness.',
  },
  {
    id: 'ardha-ustrasana',
    sanskritName: 'Ardha Ustrasana',
    englishName: 'Supported Half Camel Chest Opener',
    imageUrl: '/images/yoga/ardha-ustrasana.jpg',
    category: 'Energizing',
    doshas: ['KAPHA', 'VATA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'Thyroid-related Nutrition Support', 'Diabetes', 'Obesity / Weight Management', 'Anemia / Iron Deficiency', 'PCOS', 'Postpartum Recovery'],
    contraindicatedIn: ['Pregnancy Care', 'Hypertension', 'GERD / Acid Reflux'],
    durationSeconds: 30,
    level: 'All Levels',
    targetBenefits: [
      'Gently stretches anterior throat, thyroid gland, and tight hip flexors',
      'Clears Kapha chest heaviness and elevates healthy afternoon vitality',
      'More joint-accessible and neck-safe than full Camel backbend',
    ],
    steps: [
      'Kneel hip-width apart placing both palms firmly on lower back sacrum.',
      'Lift sternum smoothly upward toward ceiling while pressing hips gently forward.',
      'Hold 4–5 calm breaths before sitting back onto heels.',
    ],
    breathCue: 'Lift sternum high on inhale; soften shoulders gently down.',
    caution: 'Keep both hands on sacrum throughout rather than dropping head back.',
  },
  {
    id: 'pasasana',
    sanskritName: 'Malasana Twist',
    englishName: 'Garland Squat Digestive Detox',
    imageUrl: '/images/yoga/malasana-twist.jpg',
    category: 'Digestive',
    doshas: ['KAPHA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'Diabetes', 'Obesity / Weight Management', 'High Cholesterol', 'General Digestive Health', 'PCOS', 'Menopause Balance'],
    contraindicatedIn: ['Pregnancy Care', 'Hypertension', 'GERD / Acid Reflux', 'Menstrual Care'],
    durationSeconds: 30,
    level: 'All Levels',
    targetBenefits: [
      'Massages liver, spleen, and lower colon while releasing ankle stiffness',
      'Decongests sluggish Kapha pelvic lymphatics cleanly',
      'Supports natural Apana Vayu elimination',
    ],
    steps: [
      'Squat comfortably with heels supported on a folded towel or sit on a low block.',
      'Bring palms to heart center keeping spine upright and chest broad.',
      'Hold 4–5 steady calm breaths.',
    ],
    breathCue: 'Smooth nasal inhales keeping chest open rather than collapsing.',
    caution: 'Support heels on a folded mat if knees or calves feel tight.',
  },
  {
    id: 'adho-mukha-svanasana',
    sanskritName: 'Adho Mukha Svanasana',
    englishName: 'Supported Downward Stretch',
    imageUrl: '/images/yoga/adho-mukha-svanasana.jpg',
    category: 'Grounding',
    doshas: ['KAPHA', 'VATA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'Obesity / Weight Management', 'Diabetes', 'PCOS', 'Menopause Balance', 'Thyroid-related Nutrition Support'],
    contraindicatedIn: ['Pregnancy Care', 'Hypertension', 'GERD / Acid Reflux'],
    durationSeconds: 45,
    level: 'Beginner',
    targetBenefits: [
      'Decompresses entire spine and stretches tight calves & hamstrings',
      'Warms shoulders, core, and venous circulation evenly',
      'Transitions smoothly out of Cat–Cow spinal flow',
    ],
    steps: [
      'From tabletop, tuck toes and lift hips calmly upward keeping knees generously bent.',
      'Press palms evenly into mat lengthening spine smoothly from wrists to tailbone.',
      'Lower knees softly back down onto mat after 5–6 breaths.',
    ],
    breathCue: 'Long steady exhales grounding heels toward mat.',
    caution: 'Keep knees bent and skip if blood pressure or acid reflux flares.',
  },
  {
    id: 'eka-pada-rajakapotasana',
    sanskritName: 'Supta Kapotasana',
    englishName: 'Gentle Pigeon Pelvic Release',
    imageUrl: '/images/yoga/kapotasana.jpg',
    category: 'Restorative',
    doshas: ['VATA', 'PITTA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'PCOS', 'Menstrual Care', 'Menopause Balance', 'Postpartum Recovery', 'Hypertension', 'General Digestive Health', 'Anemia / Iron Deficiency'],
    contraindicatedIn: ['Pregnancy Care'],
    durationSeconds: 60,
    level: 'Gentle',
    targetBenefits: [
      'Deeply releases trapped hip, glute, and lower-back tension stored from stress',
      'Encourages healthy ovarian/uterine blood flow for PCOS & Menopause wellness',
      'Calms Vata sciatic tightness safely with cushion support',
    ],
    steps: [
      'Lie supine with knees bent, cross right ankle over left knee (Figure-4 Pigeon).',
      'Keep left foot on floor (or draw left thigh softly closer) breathing slowly.',
      'Hold 30 seconds each side.',
    ],
    breathCue: 'Slow expansive belly inhales; soften tight outer hip on each exhale.',
    caution: 'Keep head and shoulders flat on mat for maximum cervical relaxation.',
  },
  {
    id: 'tadasana',
    sanskritName: 'Tadasana',
    englishName: 'Mountain Posture Alignment',
    imageUrl: '/images/yoga/tadasana.jpg',
    category: 'Grounding',
    doshas: ['VATA', 'PITTA', 'KAPHA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'Hypertension', 'Diabetes', 'GERD / Acid Reflux', 'Anemia / Iron Deficiency', 'Obesity / Weight Management', 'High Cholesterol', 'Thyroid-related Nutrition Support', 'General Digestive Health', 'PCOS', 'Menstrual Care', 'Menopause Balance', 'Pregnancy Care', 'Postpartum Recovery'],
    durationSeconds: 60,
    level: 'Gentle',
    targetBenefits: [
      'Stabilizes upright posture, spinal decompression, and calm breathing space',
      'Calms Vata unsteadiness and eases standing fatigue in Anemia & Pregnancy',
      'Keeps stomach comfortably below esophagus to soothe acid reflux',
    ],
    steps: [
      'Stand comfortably with feet hip-width apart (wider during Pregnancy), toes relaxed.',
      'Stack knees gently over ankles, soften ribs down, and roll shoulders back.',
      'Lift crown softly skyward while rooting evenly through both heels.',
    ],
    breathCue: 'Inhale tall from heels to crown; exhale tension out of shoulders.',
    caution: 'Stand near a wall if feeling dizzy.',
  },
  {
    id: 'surya-namaskar',
    sanskritName: 'Surya Namaskar',
    englishName: 'Sun Salutation Metabolic Flow',
    imageUrl: '/images/yoga/warmup-surya-prep.jpg',
    category: 'Energizing',
    doshas: ['KAPHA', 'TRIDOSHA', 'VATA'],
    conditions: ['General Dosha Balance', 'Obesity / Weight Management', 'Diabetes', 'High Cholesterol', 'PCOS', 'Thyroid-related Nutrition Support'],
    contraindicatedIn: ['Pregnancy Care', 'Menstrual Care', 'Hypertension', 'GERD / Acid Reflux'],
    durationSeconds: 90,
    level: 'All Levels',
    targetBenefits: [
      'Ignites full-body metabolic Agni and promotes healthy Meda Lekhana fat metabolism',
      'Engages major muscle groups continuously for cardiovascular stamina & calorie burn',
      'Synchronizes steady nasal breath with rhythmic dynamic spinal flexion & extension',
    ],
    steps: [
      'Begin upright in Pranamasana; inhale sweeping both arms skyward into Hasta Uttanasana.',
      'Exhale folding forward, step into Lunge and Plank, then glide gently through Bhujangasana & Downward Dog.',
      'Step smoothly back forward on inhale and rise tall to complete 4–8 mindful rounds.',
    ],
    breathCue: 'Coordinate every transition cleanly: inhale on chest openings, exhale on folds.',
    caution: 'Keep transitions smooth and low-impact if knees or wrists feel sensitive.',
  },
  {
    id: 'utkatasana',
    sanskritName: 'Utkatasana',
    englishName: 'Fierce Chair Pose',
    imageUrl: '/images/yoga/utkatasana.jpg',
    category: 'Energizing',
    doshas: ['KAPHA', 'TRIDOSHA', 'VATA'],
    conditions: ['General Dosha Balance', 'Obesity / Weight Management', 'Diabetes', 'High Cholesterol', 'PCOS'],
    contraindicatedIn: ['Pregnancy Care'],
    durationSeconds: 45,
    level: 'All Levels',
    targetBenefits: [
      'Activates large quadriceps, glutes, and deep core muscles to elevate resting energy burn',
      'Counters Kapha lower-body heaviness and improves insulin-sensitive glucose uptake',
      'Builds ankle, knee stabilizer, and spinal endurance cleanly',
    ],
    steps: [
      'Stand hip-width apart or with big toes lightly touching and heels anchored.',
      'Inhale raising arms overhead parallel beside ears; exhale sitting hips cleanly back into an invisible chair.',
      'Keep chest lifted, weight balanced toward heels, and knees tracking behind toes for 5 breaths.',
    ],
    breathCue: 'Inhale lengthening side waist skyward; exhale grounding evenly into heels.',
    caution: 'Hold hands at heart center if shoulders tire, and keep knees pain-free.',
  },
  {
    id: 'phalakasana',
    sanskritName: 'Phalakasana',
    englishName: 'Core Plank Pose',
    imageUrl: '/images/yoga/phalakasana.jpg',
    category: 'Energizing',
    doshas: ['KAPHA', 'TRIDOSHA', 'PITTA'],
    conditions: ['General Dosha Balance', 'Obesity / Weight Management', 'High Cholesterol', 'Diabetes', 'PCOS'],
    contraindicatedIn: ['Pregnancy Care', 'Hypertension', 'GERD / Acid Reflux', 'Menstrual Care'],
    durationSeconds: 45,
    level: 'All Levels',
    targetBenefits: [
      'Tones deep transverse abdominis, shoulders, and back stabilizers in one isometric line',
      'Stimulates Samana Vayu digestive core heat and helps tighten waist stability',
      'Builds functional upper-body & pelvic endurance safely',
    ],
    steps: [
      'Align wrists cleanly beneath shoulders (or lower onto forearms if wrists prefer gentler load).',
      'Step feet back to hip-width so heels, hips, and crown form one straight diagonal line.',
      'Draw navel subtly toward spine without dropping lower back or hiking hips.',
    ],
    breathCue: 'Smooth steady nasal inhales; hug lower ribs firmly inward on every exhale.',
    caution: 'Rest knees lightly onto mat whenever lower back begins to sag.',
  },
  {
    id: 'trikonasana',
    sanskritName: 'Trikonasana',
    englishName: 'Extended Triangle Pose',
    imageUrl: '/images/yoga/trikonasana.jpg',
    category: 'Digestive',
    doshas: ['KAPHA', 'VATA', 'PITTA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'Obesity / Weight Management', 'High Cholesterol', 'Diabetes', 'General Digestive Health', 'PCOS', 'GERD / Acid Reflux', 'Pregnancy Care'],
    durationSeconds: 45,
    level: 'Beginner',
    targetBenefits: [
      'Engages lateral obliques, trims stubborn waist stagnation, and tones pelvic stabilizers',
      'Stimulates hepatic & digestive organs gently through clean lateral torso extension',
      'Expands side ribcage and clears mid-back stiffness safely',
    ],
    steps: [
      'Step feet 3.5–4 feet wide, turning right foot out 90 degrees and angling back left heel slightly back.',
      'Extend arms shoulder-height, lengthen right waist forward, then lower right hand smoothly onto shin or block.',
      'Reach left fingertips vertically skyward opening chest broad; hold 4–5 breaths and switch sides.',
    ],
    breathCue: 'Inhale broadening collarbones; exhale lengthening evenly through both sides of waist.',
    caution: 'Keep a micro-bend in the front knee rather than locking the joint.',
  },
  {
    id: 'naukasana',
    sanskritName: 'Naukasana',
    englishName: 'Metabolic Boat Pose',
    imageUrl: '/images/yoga/ardha-navasana.jpg',
    category: 'Digestive',
    doshas: ['KAPHA', 'TRIDOSHA', 'PITTA'],
    conditions: ['General Dosha Balance', 'Obesity / Weight Management', 'Diabetes', 'High Cholesterol', 'General Digestive Health', 'PCOS'],
    contraindicatedIn: ['Pregnancy Care', 'GERD / Acid Reflux', 'Menstrual Care', 'Postpartum Recovery', 'Hypertension'],
    durationSeconds: 40,
    level: 'All Levels',
    targetBenefits: [
      'Directly fires abdominal core & hip flexors to mobilize visceral midsection fat',
      'Stimulates pancreatic, hepatic, and digestive peristalsis strongly',
      'Improves posture balance, spinal resilience, and metabolic stamina',
    ],
    steps: [
      'Sit tall on sit-bones with knees bent, feet resting lightly on mat, chest lifted.',
      'Lean torso slightly back keeping back straight, then lift shins parallel (or extend legs diagonally upward).',
      'Reach arms straight beside knees with palms facing inward and hold steadily for 5 breaths.',
    ],
    breathCue: 'Inhale lifting sternum skyward; exhale bracing core without rounding spine.',
    caution: 'Keep knees gently bent or support backs of thighs if lower back feels strained.',
  },
  {
    id: 'vrikshasana',
    sanskritName: 'Vrikshasana',
    englishName: 'Tree Balance Pose',
    imageUrl: '/images/yoga/vrikshasana.jpg',
    category: 'Grounding',
    doshas: ['VATA', 'PITTA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'Hypertension', 'Anemia / Iron Deficiency', 'Menopause Balance', 'Thyroid-related Nutrition Support'],
    durationSeconds: 45,
    level: 'Beginner',
    targetBenefits: [
      'Stabilizes heart rate and calms sympathetic blood-pressure spikes through mindful balance',
      'Grounds Vata mental scatter and strengthens ankles, legs, and pelvic posture',
      'Promotes calm upright chest breathing without inversion or chest compression',
    ],
    steps: [
      'Stand grounded in Tadasana near a wall for optional light fingertip balance.',
      'Shift weight evenly into left foot and rest right sole gently against left calf or inner thigh (never on knee joint).',
      'Bring palms to heart center (or reach smoothly overhead) breathing steadily for 5 calm breaths per side.',
    ],
    breathCue: 'Smooth unhurried nasal breathing while softening gaze onto a steady point ahead.',
    caution: 'Keep foot low on calf and use wall support if feeling lightheaded.',
  },
  {
    id: 'virabhadrasana-2',
    sanskritName: 'Virabhadrasana II',
    englishName: 'Warrior II Upright Stance',
    imageUrl: '/images/yoga/warrior-2.jpg',
    category: 'Grounding',
    doshas: ['PITTA', 'KAPHA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'GERD / Acid Reflux', 'Obesity / Weight Management', 'Diabetes', 'High Cholesterol', 'PCOS', 'Pregnancy Care', 'Postpartum Recovery'],
    durationSeconds: 45,
    level: 'Beginner',
    targetBenefits: [
      'Maintains chest comfortably elevated above stomach to calm Pitta acid reflux safely',
      'Builds lower-body stamina and core steadiness without inverting or compressing belly',
      'Opens lungs cleanly across wide stance to ease diaphragmatic tightness',
    ],
    steps: [
      'Step feet wide apart; turn right foot out 90 degrees and ground back heel cleanly.',
      'Bend right front knee softly above ankle keeping torso centered upright above hips.',
      'Extend both arms parallel to floor and gaze calmly past right fingertips for 4–5 breaths per side.',
    ],
    breathCue: 'Smooth, unhurried chest expansion while rooting evenly through both feet.',
    caution: 'Keep front knee stacked gently behind toes and widen stance as needed near a wall during pregnancy.',
  },
  {
    id: 'malasana',
    sanskritName: 'Malasana',
    englishName: 'Garland Pose',
    imageUrl: '/images/yoga/malasana.jpg',
    category: 'Digestive',
    doshas: ['KAPHA', 'VATA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'General Digestive Health', 'Obesity / Weight Management', 'Diabetes', 'High Cholesterol', 'PCOS', 'Pregnancy Care'],
    contraindicatedIn: ['Hypertension', 'GERD / Acid Reflux'],
    durationSeconds: 45,
    level: 'Beginner',
    targetBenefits: [
      'Aligns the descending colon naturally to relieve constipation & sluggish gut transit',
      'Awakens Apana Vayu downward elimination and widens pelvic space gently for prenatal readiness',
      'Gentle abdominal thigh compression massages digestive viscera cleanly',
    ],
    steps: [
      'Stand with feet slightly wider than hip-width and turn toes softly outward.',
      'Lower hips down smoothly into a supported squat resting sit-bones onto one or two yoga blocks (especially during Pregnancy Care).',
      'Bring palms together at heart center pressing elbows lightly inside knees for 5 steady breaths.',
    ],
    breathCue: 'Breathe deeply into lower belly and pelvic floor, softening hip tension on exhales.',
    caution: 'Always support sit-bones on blocks or cushions and avoid deep low squats if experiencing pelvic pressure.',
  },
  {
    id: 'apanasana',
    sanskritName: 'Apanasana',
    englishName: 'Knees-to-Chest Pose',
    imageUrl: '/images/yoga/ardha-pawanmuktasana.jpg',
    category: 'Restorative',
    doshas: ['VATA', 'PITTA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'General Digestive Health', 'Menstrual Care', 'Postpartum Recovery', 'Hypertension'],
    contraindicatedIn: ['Pregnancy Care'],
    durationSeconds: 60,
    level: 'Gentle',
    targetBenefits: [
      'Relieves trapped abdominal gas, Vata bloating, and lower-back tightness gently',
      'Calms the enteric nervous system and supports smooth peristalsis without strain',
      'Soothes lumbar sacrum while rocking subtly side-to-side',
    ],
    steps: [
      'Lie comfortably on your back and draw both knees slowly toward your chest.',
      'Wrap hands gently around shins or backs of thighs keeping head and shoulders relaxed on the mat.',
      'Hold 6–8 slow belly breaths or rock softly left and right to massage the lower back.',
    ],
    breathCue: 'Inhale feeling belly expand softly against thighs; exhale hugging knees gently closer.',
    caution: 'Keep chin slightly tucked and head resting flat on the mat.',
  },
  {
    id: 'chakki-chalanasana',
    sanskritName: 'Chakki Chalanasana',
    englishName: 'Mill Churning Pose',
    imageUrl: '/images/yoga/chakki-chalanasana.jpg',
    category: 'Digestive',
    doshas: ['KAPHA', 'VATA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'PCOS', 'Diabetes', 'Obesity / Weight Management', 'Postpartum Recovery'],
    contraindicatedIn: ['Pregnancy Care', 'GERD / Acid Reflux'],
    durationSeconds: 45,
    level: 'Beginner',
    targetBenefits: [
      'Enhances pelvic, ovarian, and uterine blood circulation to support hormonal balance in PCOS',
      'Tones abdominal muscles, trims midsection Kapha stagnation, and improves insulin sensitivity',
      'Relieves lower-back & hip tension cleanly through rhythmic circular stretching',
    ],
    steps: [
      'Sit tall with both legs stretched comfortably wide apart and interlock fingers holding arms straight at shoulder height.',
      'Exhale hinging forward from hips to sweep hands in a wide clockwise circle over right toes, center, and left toes.',
      'Inhale leaning smoothly backward keeping elbows straight; complete 8–10 circles clockwise and counter-clockwise.',
    ],
    breathCue: 'Exhale sweeping arms forward toward toes; inhale gliding cleanly backward.',
    caution: 'Keep knees gently soft if hamstrings feel tight and avoid deep forward circles during pregnancy.',
  },
  {
    id: 'utthita-parsvakonasana',
    sanskritName: 'Utthita Parsvakonasana',
    englishName: 'Modified Extended Side-Angle Pose',
    imageUrl: '/images/yoga/utthita-parsvakonasana.jpg',
    category: 'Grounding',
    doshas: ['VATA', 'KAPHA', 'PITTA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'Pregnancy Care', 'Obesity / Weight Management', 'PCOS'],
    durationSeconds: 45,
    level: 'Beginner',
    targetBenefits: [
      'Opens side ribcage and expands breathing room safely with plenty of space for belly',
      'Builds steady leg strength, hip opening, and pelvic circulation for Pregnancy Care',
      'Relieves mid-back tension cleanly without abdominal compression',
    ],
    steps: [
      'Begin in a wide stance with right foot turned 90 degrees outward and front knee softly bent over ankle.',
      'Rest right forearm lightly across top of right thigh (avoid reaching down to floor during pregnancy) keeping chest rotated open.',
      'Sweep left arm smoothly up or diagonally overhead in line with back leg; hold 4 breaths and switch sides.',
    ],
    breathCue: 'Inhale lengthening top side ribs; exhale rooting evenly into outer edge of back heel.',
    caution: 'Keep forearm supported gently on thigh and never press ribs toward abdomen.',
  },
  {
    id: 'parivrtta-sukhasana',
    sanskritName: 'Parivrtta Sukhasana',
    englishName: 'Gentle Open Seated Twist',
    imageUrl: '/images/yoga/parivrtta-sukhasana.jpg',
    category: 'Grounding',
    doshas: ['VATA', 'PITTA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'Pregnancy Care', 'Menstrual Care', 'Postpartum Recovery'],
    durationSeconds: 45,
    level: 'Gentle',
    targetBenefits: [
      'Eases mid- and upper-back tightness through shoulder opening while keeping belly completely spacious',
      'Supports calm thoracic mobility safely across all stages of Pregnancy Care',
      'Maintains balanced diaphragmatic room without deep closed abdominal twists',
    ],
    steps: [
      'Sit cross-legged on a firm cushion so hips rest slightly higher than knees and belly stays unobstructed.',
      'Inhale lengthening tall through crown; exhale placing left hand gently behind hip and right palm on center thigh (or open chest away from belly).',
      'Turn purely from upper ribcage and shoulders keeping abdomen soft and facing forward; switch sides evenly.',
    ],
    breathCue: 'Inhale lifting spine skyward; exhale softening upper shoulders comfortably.',
    caution: 'Twist only from the upper back & shoulders cleanly away from belly.',
  },
  {
    id: 'parsva-savasana',
    sanskritName: 'Parsva Savasana',
    englishName: 'Side-Lying Corpse Pose',
    imageUrl: '/images/yoga/shavasana.png',
    category: 'Restorative',
    doshas: ['VATA', 'PITTA', 'KAPHA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'Pregnancy Care', 'Postpartum Recovery', 'Hypertension', 'GERD / Acid Reflux'],
    durationSeconds: 180,
    level: 'Gentle',
    targetBenefits: [
      'Promotes optimal uteroplacental blood flow safely on the left side during Pregnancy Care',
      'Eliminates lower-back and vena cava pressure common when lying flat on the back',
      'Deeply calms nervous tension and integrates your prenatal yoga practice',
    ],
    steps: [
      'Recline gently onto your left side with head supported on a soft folded blanket or pillow.',
      'Slide a firm bolster or pillow lengthwise between knees and ankles so hips stay neutral and aligned.',
      'Optional small cushion beneath belly for comfort; close eyes and rest smoothly for 2–3 minutes.',
    ],
    breathCue: 'Effortless slow nasal breathing expanding the top ribcage calmly.',
    caution: 'Rest comfortably on left side rather than flat on your back in second and third trimesters.',
  },
  {
    id: 'ananda-balasana',
    sanskritName: 'Ananda Balasana',
    englishName: 'Happy Baby Pose',
    imageUrl: '/images/yoga/ananda-balasana.jpg',
    category: 'Restorative',
    doshas: ['VATA', 'PITTA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'Postpartum Recovery', 'Menstrual Care', 'Menopause Balance', 'PCOS', 'Hypertension'],
    contraindicatedIn: ['Pregnancy Care', 'GERD / Acid Reflux'],
    durationSeconds: 45,
    level: 'Gentle',
    targetBenefits: [
      'Gently releases tight pelvic floor muscles, hips, and lower sacrum after delivery',
      'Calms Vata postpartum fatigue and lower-back nursing tension safely',
      'Soothes lumbar spine without forceful abdominal core strain',
    ],
    steps: [
      'Lie comfortably on back, draw bent knees wide toward armpits keeping ankles stacked above knees.',
      'Hold outer feet (or behind knees/thighs if hips feel tight) resting tailbone and back of head flat on mat.',
      'Breathe slowly into pelvic floor for 5–6 calm breaths, optionally rocking softly side-to-side.',
    ],
    breathCue: 'Soft belly inhales; exhale letting pelvic floor and hips release deeply.',
    caution: 'Keep head and shoulders flat on mat and hold behind thighs if reaching feet strains lower back.',
  },
];

export const PRANAYAMA_LIST: PranayamaTechnique[] = [
  {
    id: 'nadi-shodhana',
    sanskritName: 'Nadi Shodhana',
    englishName: 'Alternate Nostril Balancing Breath',
    imageUrl: '/images/yoga/nadi-shodhana.jpg',
    doshaTag: 'VATA & TRIDOSHA',
    bestFor: ['Calms racing thoughts & nervous fatigue', 'Supports glycemic & thyroid autonomic balance', 'Safe for Hypertension & Pregnancy (no long holds)'],
    inhaleSec: 4,
    holdSec: 0,
    exhaleSec: 6,
    recommendedCycles: 6,
    instructions:
      'Gently close right nostril with right thumb and inhale smoothly via left nostril (4s). Close left nostril with ring finger and exhale calmly via right nostril (6s). Repeat alternating sides without straining breath hold.',
  },
  {
    id: 'shitali',
    sanskritName: 'Shitali Pranayama',
    englishName: 'Cooling Rolled-Tongue Breath',
    imageUrl: '/images/yoga/shitali.png',
    doshaTag: 'PITTA & COOLING',
    bestFor: ['Cools excess gastric heat & GERD acidity', 'Soothes menopausal hot flashes & irritability', 'Ideal calming breath for Pitta constitutions'],
    inhaleSec: 4,
    holdSec: 1,
    exhaleSec: 6,
    recommendedCycles: 6,
    instructions:
      'Curl tongue lengthwise (or lightly touch teeth together for Sitkari), draw cool air smoothly inward (4s), rest briefly (1s), and exhale slowly through the nose (6s).',
  },
  {
    id: 'bhramari',
    sanskritName: 'Bhramari Pranayama',
    englishName: 'Humming Bee Resonance Breath',
    imageUrl: '/images/yoga/bhramari.jpg',
    doshaTag: 'BP, PCOS & STRESS',
    bestFor: ['Lowers blood pressure & sympathetic cortisol', 'Balances PCOS neuro-endocrine stress & PMS mood', 'Activates vagus nerve safely at any stage'],
    inhaleSec: 4,
    holdSec: 0,
    exhaleSec: 6,
    recommendedCycles: 6,
    instructions:
      'Close eyes gently and rest fingers lightly over temples or ears. Inhale smoothly through nose (4s) and exhale slowly making a soft steady humming vibration (6s).',
  },
  {
    id: 'ujjayi',
    sanskritName: 'Ujjayi Pranayama',
    englishName: 'Victorious Ocean Breath',
    imageUrl: '/images/yoga/pranayama.jpg',
    doshaTag: 'KAPHA, THYROID & METABOLIC',
    bestFor: ['Gently massages & warms Thyroid throat chakra', 'Supports Obesity & Kapha metabolic sluggishness', 'Deepens pose endurance safely'],
    inhaleSec: 4,
    holdSec: 2,
    exhaleSec: 4,
    recommendedCycles: 8,
    instructions:
      'Softly tone the back of throat as if fogging glass with lips sealed. Breathe rhythmically creating a soothing whisper-like ocean sound through the nose.',
  },
  {
    id: 'anulom-vilom',
    sanskritName: 'Anulom Vilom',
    englishName: 'Alternate Nostril Balancing Breath',
    imageUrl: '/images/yoga/nadi-shodhana.jpg',
    doshaTag: 'DIABETES & METABOLIC',
    bestFor: ['Balances insulin-stress autonomic rhythm & blood sugar spikes', 'Harmonizes left & right energetic channels gently', 'Calms sympathetic cortisol without straining breath holds'],
    inhaleSec: 4,
    holdSec: 0,
    exhaleSec: 6,
    recommendedCycles: 8,
    instructions:
      'Close right nostril softly with right thumb and inhale slowly through left nostril (4s). Close left nostril with ring finger and exhale smoothly via right nostril (6s), then inhale right and exhale left.',
  },
  {
    id: 'kapalbhati',
    sanskritName: 'Kapalbhati Pranayama',
    englishName: 'Skull-Shining Pancreatic Breath',
    imageUrl: '/images/yoga/kapalbhati.jpg',
    doshaTag: 'KAPHA & DIABETES',
    bestFor: ['Stimulates pancreatic beta-cell circulation & insulin sensitivity', 'Ignites sluggish abdominal Agni & visceral fat metabolism', 'Clears respiratory passages and energizes mind cleanly'],
    inhaleSec: 1,
    holdSec: 0,
    exhaleSec: 1,
    recommendedCycles: 30,
    instructions:
      'Sit upright in Vajrasana or Sukhasana with palms resting lightly on knees. Take a comfortable breath in, then exhale briskly by drawing navel inward toward spine (1 stroke/sec for 20–30 strokes), letting inhales flow back naturally.',
  },
  {
    id: 'diaphragmatic-breathing',
    sanskritName: 'Diaphragmatic Breathing',
    englishName: 'Belly Breathing',
    imageUrl: '/images/yoga/diaphragmatic-breathing.jpg',
    doshaTag: 'VATA & GUT-BRAIN',
    bestFor: ['Relaxes the gut-brain vagus nerve & soothes IBS / nervous bloating', 'Improves gentle diaphragmatic massage of stomach & intestines', 'Safe daily foundational breath before or after gentle movement'],
    inhaleSec: 4,
    holdSec: 0,
    exhaleSec: 6,
    recommendedCycles: 8,
    instructions:
      'Rest one palm on belly and one on upper chest while seated or supine. Inhale slowly through nose for 4s letting abdomen rise smoothly beneath hand while chest stays calm, then exhale steadily for 6s feeling navel draw softly inward.',
  },
  {
    id: 'agni-sara',
    sanskritName: 'Agni Sara',
    englishName: 'Fire Essence Cleansing',
    imageUrl: '/images/yoga/agni-sara.jpg',
    doshaTag: 'KAPHA & DIGESTIVE AGNI',
    bestFor: ['Kindles sluggish Jatharagni (digestive fire) & clears heaviness', 'Tones deep transverse abdominal wall & stimulates intestinal motility', 'Supports sluggish morning digestion on an empty stomach'],
    inhaleSec: 3,
    holdSec: 6,
    exhaleSec: 4,
    recommendedCycles: 5,
    instructions:
      'Practice only on an empty stomach. Stand with knees slightly bent and palms resting above knees (or sit tall). Inhale deeply, exhale completely, and on empty lungs gently pump navel in and out 8–10 smooth rhythms before relaxing belly and inhaling calmly.',
  },
  {
    id: 'sitkari',
    sanskritName: 'Sitkari Pranayama',
    englishName: 'Hissing Cooling Breath',
    imageUrl: '/images/yoga/sitkari.jpg',
    doshaTag: 'PITTA & MENOPAUSE COOLING',
    bestFor: ['Quickly cools menopausal hot flashes, night sweats & Pitta heat', 'Soothes throat dryness, irritability & evening cortisol spikes', 'Accessible alternative if curling the tongue in Shitali is uncomfortable'],
    inhaleSec: 4,
    holdSec: 1,
    exhaleSec: 6,
    recommendedCycles: 6,
    instructions:
      'Sit tall with jaw relaxed. Lightly bring upper and lower teeth together and part lips gently; draw cool air slowly inward between teeth making a soft hissing sound (4s). Close mouth, pause briefly (1s), and exhale warmly through nose (6s).',
  },
  {
    id: 'dirga-pranayama',
    sanskritName: 'Dirga Pranayama',
    englishName: 'Three-Part Breath',
    imageUrl: '/images/yoga/dirga-pranayama.jpg',
    doshaTag: 'PRENATAL & CALM',
    bestFor: ['Gradually expands belly, side ribs, and upper chest without any breath holds', 'Relieves prenatal shortness of breath & calms labor/daily anxiety', 'Restores oxygen steadily in Fatigue, Pregnancy Care & Menopause'],
    inhaleSec: 5,
    holdSec: 0,
    exhaleSec: 6,
    recommendedCycles: 6,
    instructions:
      'Sit tall on a cushion or rest comfortably in Parsva Savasana. Inhale smoothly into lower belly (part 1), expand outward into side ribs (part 2), and gently lift upper chest under collarbones (part 3) with zero breath holding, then exhale top-to-bottom calmly.',
  },
];

export const YOGA_VIDEO_IDS: Record<string, string> = {
  'warmup-neck-tilt': 'btP95FrJdsA',
  'warmup-neck-rotation': 'Cnzfsc_jZIY',
  'warmup-shoulder-rolls': '3az2ma-Pb1o',
  'warmup-arm-wrist-flow': 'wpe3lHOqqtg',
  'warmup-waist-twist': '8GG4qb9XP_Q',
  'warmup-spine-wave': 'Ov65nNSWrfw',
  'warmup-hip-butterfly': 'hRcvSEtoecg',
  'warmup-leg-knee-ankle': 'lCTGwM-q-6E',
  'warmup-fullbody-flush': '0hVRGlraSnQ',
  'warmup-fullbody-surya-prep': '1xRX1MuoImw',
  vajrasana: '82p0aGNJSF4',
  balasana: '2MJGg-dUKh0',
  'baddha-konasana': 'hRcvSEtoecg',
  marjaryasana: 'Ov65nNSWrfw',
  'setu-bandhasana': 'bZ8JQcTg2oQ',
  'ardha-matsyendrasana': 'wJpyMgbxytU',
  mandukasana: 'UhK1Ri0H1Gw',
  pawanmuktasana: 'p6M6bHmFLEM',
  bhujangasana: 'JsogqA5U-Dc',
  virasana: 'kzQvZksDnFQ',
  simhasana: 'QlHriDjj7O8',
  gomukhasana: 'p3z4qY8JX8s',
  'upavistha-konasana': 'YtjKXDHd5hU',
  'supta-baddha-konasana': 'KJ_Ce1lynCw',
  'janu-sirsasana': 'dOywaKDtr5U',
  paschimottanasana: 'E5FtZEVC424',
  shavasana: 'Mc-38vuwE1Y',
  'viparita-karani': 'TzahhHZvOks',
  matsyasana: 'OL4KHtI2B38',
  'supta-virasana': 'kzQvZksDnFQ',
  bharadvajasana: 'vI12neKIJ_g',
  'supta-matsyendrasana': 'ezyMaQEaVaI',
  'svastika-twist': 'RN3CgZF1tq4',
  'paripurna-navasana': 'CePu8V3vCvg',
  'ardha-pawanmuktasana': '-_KJznvtlR4',
  salabhasana: '2KmWIHSgvRQ',
  dhanurasana: 'GoDFqtP8zLY',
  'ardha-ustrasana': 'PtUljOtkU0M',
  pasasana: 'd-YleDG6Xu4',
  'adho-mukha-svanasana': '2bfgIWSalyM',
  'eka-pada-rajakapotasana': 'WDOBkhKEuu0',
  tadasana: '5NxDs-ovJU8',
  'surya-namaskar': '1xRX1MuoImw',
  utkatasana: 'DNpB3B7xWm8',
  phalakasana: 'nM234df-At8',
  trikonasana: 'h60lC7mCaFA',
  naukasana: 'CePu8V3vCvg',
  vrikshasana: 'w87xI-N38HY',
  'virabhadrasana-2': '6Mckvi-vsZw',
  malasana: 'tCFaN29fNd8',
  apanasana: '-_KJznvtlR4',
  'chakki-chalanasana': 'ZX18yQw4UR8',
  'nadi-shodhana': 'nTNYXrSpPmo',
  'anulom-vilom': 'nTNYXrSpPmo',
  shitali: '_PlipLs_ATk',
  bhramari: 'VtHw7rq7-Y8',
  ujjayi: 'zQavmIH7daQ',
  kapalbhati: '52TOhE94fEg',
  'diaphragmatic-breathing': 'efeuMR8VsnU',
  'agni-sara': 'k9mhW3NFaGM',
  sitkari: '5tW7zrd8U04',
  'utthita-parsvakonasana': 'jgcwv-K79aM',
  'parivrtta-sukhasana': 'ABSW3FzkgOE',
  'parsva-savasana': '9KehbF_6NgY',
  'dirga-pranayama': 'Un-6J2rI9aU',
  'ananda-balasana': '_KV9gKiVsOA',
};

export function getYogaVideoEmbedUrl(id: string): string | null {
  const videoId = YOGA_VIDEO_IDS[id];
  return videoId
    ? `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`
    : null;
}

export function getYogaVideoWatchUrl(id: string, fallbackQuery: string): string {
  const videoId = YOGA_VIDEO_IDS[id];
  return videoId
    ? `https://www.youtube.com/watch?v=${videoId}`
    : `https://www.youtube.com/results?search_query=${encodeURIComponent(fallbackQuery)}`;
}

export const SURYA_STEPS: SuryaStep[] = [
  { step: 1, name: 'Pranamasana', english: 'Prayer Pose', breath: 'Exhale', focus: 'Center heart & intention' },
  { step: 2, name: 'Hasta Uttanasana', english: 'Raised Arms Pose', breath: 'Inhale', focus: 'Lengthen front spine & chest' },
  { step: 3, name: 'Padahastasana', english: 'Standing Forward Fold', breath: 'Exhale', focus: 'Soften hamstrings & abdomen' },
  { step: 4, name: 'Ashwa Sanchalanasana', english: 'Equestrian Lunge', breath: 'Inhale', focus: 'Open right hip flexor & throat' },
  { step: 5, name: 'Dandasana', english: 'Plank Pose', breath: 'Hold', focus: 'Engage core & align shoulders' },
  { step: 6, name: 'Ashtanga Namaskara', english: 'Eight-Limbed Salute', breath: 'Exhale', focus: 'Humility & spinal compression relief' },
  { step: 7, name: 'Bhujangasana', english: 'Cobra Pose', breath: 'Inhale', focus: 'Expand lungs & stimulate Agni' },
  { step: 8, name: 'Adho Mukha Svanasana', english: 'Downward Dog', breath: 'Exhale', focus: 'Decompress spine & stretch calves' },
  { step: 9, name: 'Ashwa Sanchalanasana', english: 'Equestrian Lunge', breath: 'Inhale', focus: 'Balance opposite hip flexor' },
  { step: 10, name: 'Padahastasana', english: 'Standing Forward Fold', breath: 'Exhale', focus: 'Relax neck & crown downward' },
  { step: 11, name: 'Hasta Uttanasana', english: 'Raised Arms Pose', breath: 'Inhale', focus: 'Rise strong through feet & core' },
  { step: 12, name: 'Pranamasana', english: 'Prayer Pose', breath: 'Exhale', focus: 'Seal vital Prana calmly' },
];

export const DOSHA_PRACTICE_PROFILES: Record<
  DoshaKey,
  {
    label: string;
    paceTitle: string;
    sessionWindow: string;
    durationLabel: string;
    guidance: string;
    suryaRounds: string;
  }
> = {
  PITTA: {
    label: 'Pitta Pacifying',
    paceTitle: 'Cooling, Unhurried & Non-Competitive',
    sessionWindow: 'Early Morning • 6:00 – 7:15 AM',
    durationLabel: '25 – 30 Mins',
    guidance: 'Avoid overheating or intense strain; emphasize calming chest/hip openers, twists, and cooling Shitali breathwork.',
    suryaRounds: '4–6 smooth, moderate rounds with cooling exhale emphasis (never race or overheat).',
  },
  VATA: {
    label: 'Vata Grounding',
    paceTitle: 'Slow, Earthy, Warm & Steady',
    sessionWindow: 'Sunrise or Dusk • Warm Space',
    durationLabel: '20 – 25 Mins',
    guidance: 'Move slowly with steady holds in restorative poses; nurture pelvic, spinal & nervous-system grounding.',
    suryaRounds: '3–5 slow, rhythmic rounds keeping joints supported and breath deeply anchored.',
  },
  KAPHA: {
    label: 'Kapha Energizing',
    paceTitle: 'Dynamic, Warming & Invigorating',
    sessionWindow: 'Brahma Muhurta • 5:45 – 7:00 AM',
    durationLabel: '30 – 40 Mins',
    guidance: 'Build gentle internal warmth, stimulate chest & metabolic activation, and flow steadily without sluggish pauses.',
    suryaRounds: '6–10 brisk, energizing rounds paired with Ujjayi breath to clear morning lethargy.',
  },
  TRIDOSHA: {
    label: 'Tridosha Harmonizing',
    paceTitle: 'Balanced Strength, Mobility & Calm',
    sessionWindow: 'Morning • 6:30 – 7:30 AM',
    durationLabel: '25 – 35 Mins',
    guidance: 'Combine mindful Sun Salutations with restorative spinal mobility and balanced alternate-nostril breathwork.',
    suryaRounds: '5–6 balanced rounds synced cleanly with calm nasal breathing.',
  },
};

export function matchYogaDiseaseId(rawCondition?: string | null): string {
  if (!rawCondition) return 'General Dosha Balance';
  const exact = YOGA_DISEASE_OPTIONS.find((d) => d.id.toLowerCase() === rawCondition.toLowerCase());
  if (exact) return exact.id;
  const lower = rawCondition.toLowerCase();
  if (lower.includes('diabet')) return 'Diabetes';
  if (lower.includes('hypertens') || lower.includes('bp') || lower.includes('heart')) return 'Hypertension';
  if (lower.includes('gerd') || lower.includes('reflux') || lower.includes('acid')) return 'GERD / Acid Reflux';
  if (lower.includes('anemia') || lower.includes('iron')) return 'Anemia / Iron Deficiency';
  if (lower.includes('obes') || lower.includes('weight')) return 'Obesity / Weight Management';
  if (lower.includes('cholest') || lower.includes('lipid')) return 'High Cholesterol';
  if (lower.includes('thyroid')) return 'Thyroid-related Nutrition Support';
  if (lower.includes('digest') || lower.includes('gut')) return 'General Digestive Health';
  if (lower.includes('pcos') || lower.includes('pcod')) return 'PCOS';
  if (lower.includes('menstru')) return 'Menstrual Care';
  if (lower.includes('menopaus')) return 'Menopause Balance';
  if (lower.includes('pregnan')) return 'Pregnancy Care';
  if (lower.includes('postpart')) return 'Postpartum Recovery';
  return 'General Dosha Balance';
}

const CATEGORY_FLOW_ORDER: Record<YogaPose['category'], number> = {
  Grounding: 1,
  Digestive: 2,
  Energizing: 3,
  Cooling: 4,
  Restorative: 5,
};

export type YogaSequenceStep =
  | { kind: 'pose'; pose: YogaPose }
  | { kind: 'pranayama'; pranayama: PranayamaTechnique };

export interface YogaDayPlan {
  dayNumber: number;
  shortLabel: string;
  dayName: string;
  themeTitle: string;
  focusSummary: string;
  poses: YogaPose[];
  pranayama: PranayamaTechnique;
  pranayamas?: PranayamaTechnique[];
  closingPoses?: YogaPose[];
  sequence?: YogaSequenceStep[];
  suryaGuidance: string;
}

const SEVEN_DAY_THEMES: Array<{
  dayNumber: number;
  shortLabel: string;
  dayName: string;
  themeTitle: string;
  focusSummary: string;
  preferredCategories: YogaPose['category'][];
  suryaModifier: string;
}> = [
    {
      dayNumber: 1,
      shortLabel: 'Day 1',
      dayName: 'Monday',
      themeTitle: 'Constitutional Foundation & Alignment',
      focusSummary: 'Establish steady posture, calm breath awareness, and gentle joint awakening.',
      preferredCategories: ['Grounding', 'Digestive'],
      suryaModifier: 'Begin with mindful foundational rounds syncing breath cleanly.',
    },
    {
      dayNumber: 2,
      shortLabel: 'Day 2',
      dayName: 'Tuesday',
      themeTitle: 'Agni Activation & Core Circulation',
      focusSummary: 'Stimulate abdominal digestive fire, insulin sensitivity, and lipid metabolism.',
      preferredCategories: ['Digestive', 'Energizing'],
      suryaModifier: 'Maintain steady rhythmic rounds focusing on core engagement.',
    },
    {
      dayNumber: 3,
      shortLabel: 'Day 3',
      dayName: 'Wednesday',
      themeTitle: 'Spinal Fluidity & Endocrine Balance',
      focusSummary: 'Open thoracic chest, neck throat circulation, and glandular equilibrium.',
      preferredCategories: ['Grounding', 'Cooling'],
      suryaModifier: 'Emphasize smooth thoracic & upright spinal lengthening.',
    },
    {
      dayNumber: 4,
      shortLabel: 'Day 4',
      dayName: 'Thursday',
      themeTitle: 'Mid-Week Cooling & Nervous Calm',
      focusSummary: 'Release sympathetic cortisol, soothe Pitta heat, and lengthen exhales.',
      preferredCategories: ['Cooling', 'Restorative'],
      suryaModifier: 'Slow cooling pace today — prioritize gentle restorative holds.',
    },
    {
      dayNumber: 5,
      shortLabel: 'Day 5',
      dayName: 'Friday',
      themeTitle: 'Stability, Bone Strength & Pelvic Space',
      focusSummary: 'Strengthen postural balance, hip mobility, and hormonal relaxation.',
      preferredCategories: ['Energizing', 'Grounding', 'Restorative'],
      suryaModifier: 'Focus on strong heel rooting and steady standing transitions.',
    },
    {
      dayNumber: 6,
      shortLabel: 'Day 6',
      dayName: 'Saturday',
      themeTitle: 'Hepatic Detox & Lymphatic Flow',
      focusSummary: 'Encourage gentle twisting, respiratory oxygenation, and Ama clearance.',
      preferredCategories: ['Digestive', 'Cooling', 'Energizing'],
      suryaModifier: 'Balanced weekend flow pairing deep exhales with gentle twists.',
    },
    {
      dayNumber: 7,
      shortLabel: 'Day 7',
      dayName: 'Sunday',
      themeTitle: 'Deep Restorative & Prana Rejuvenation',
      focusSummary: 'Zero-strain parasympathetic recovery, supported holds, and mental stillness.',
      preferredCategories: ['Restorative', 'Cooling'],
      suryaModifier: 'Skip vigorous rounds on Sunday; rest into calm diaphragmatic breathing.',
    },
  ];

export function getSevenDayYogaPlan(
  primaryDosha: DoshaKey,
  secondaryDosha: string | null,
  diseaseId: string
): YogaDayPlan[] {
  const safePoses = YOGA_POSES.filter(
    (pose) => !(pose.contraindicatedIn && pose.contraindicatedIn.includes(diseaseId))
  );

  const diseaseMeta =
    YOGA_DISEASE_OPTIONS.find((d) => d.id === diseaseId) || YOGA_DISEASE_OPTIONS[0];
  const doshaPace = DOSHA_PRACTICE_PROFILES[primaryDosha];

  const avoidUjjayi = ['Hypertension', 'GERD / Acid Reflux', 'Pregnancy Care', 'Menstrual Care'].includes(
    diseaseId
  );
  if (diseaseId === 'Diabetes') {
    const diabetesDailyAsanaOrders: string[][] = [
      ['mandukasana', 'ardha-matsyendrasana', 'bhujangasana', 'dhanurasana', 'vajrasana', 'tadasana'],
      ['tadasana', 'bhujangasana', 'mandukasana', 'vajrasana', 'dhanurasana', 'ardha-matsyendrasana'],
      ['ardha-matsyendrasana', 'tadasana', 'dhanurasana', 'mandukasana', 'bhujangasana', 'vajrasana'],
      ['vajrasana', 'mandukasana', 'tadasana', 'ardha-matsyendrasana', 'bhujangasana', 'dhanurasana'],
      ['bhujangasana', 'dhanurasana', 'ardha-matsyendrasana', 'tadasana', 'mandukasana', 'vajrasana'],
      ['dhanurasana', 'vajrasana', 'ardha-matsyendrasana', 'bhujangasana', 'tadasana', 'mandukasana'],
      ['vajrasana', 'tadasana', 'mandukasana', 'bhujangasana', 'ardha-matsyendrasana', 'dhanurasana'],
    ];
    const diabetesDailyBreathOrders: string[][] = [
      ['anulom-vilom', 'bhramari', 'kapalbhati'],
      ['kapalbhati', 'anulom-vilom', 'bhramari'],
      ['bhramari', 'kapalbhati', 'anulom-vilom'],
      ['anulom-vilom', 'kapalbhati', 'bhramari'],
      ['kapalbhati', 'bhramari', 'anulom-vilom'],
      ['bhramari', 'anulom-vilom', 'kapalbhati'],
      ['anulom-vilom', 'bhramari', 'kapalbhati'],
    ];
    const shavasanaPose = YOGA_POSES.find((p) => p.id === 'shavasana');

    return SEVEN_DAY_THEMES.map((theme, dayIndex) => {
      const asanaSeq = (diabetesDailyAsanaOrders[dayIndex] ?? diabetesDailyAsanaOrders[0])
        .map((id) => YOGA_POSES.find((p) => p.id === id))
        .filter((p): p is YogaPose => Boolean(p));
      const breathSeq = (diabetesDailyBreathOrders[dayIndex] ?? diabetesDailyBreathOrders[0])
        .map((id) => PRANAYAMA_LIST.find((b) => b.id === id))
        .filter((b): b is PranayamaTechnique => Boolean(b));

      return {
        dayNumber: theme.dayNumber,
        shortLabel: theme.shortLabel,
        dayName: theme.dayName,
        themeTitle: theme.themeTitle,
        focusSummary: `${theme.focusSummary} Customized daily sequence for Diabetes ending with closing Shavasana.`,
        poses: asanaSeq,
        pranayama: breathSeq[0],
        pranayamas: breathSeq,
        closingPoses: shavasanaPose ? [shavasanaPose] : [],
        suryaGuidance: `${doshaPace.suryaRounds} ${theme.suryaModifier}`,
      };
    });
  }

  const buildOrderedSequencePlan = (
    dailySequences: string[][],
    focusSuffix: string
  ): YogaDayPlan[] =>
    SEVEN_DAY_THEMES.map((theme, dayIndex) => {
      const ids = dailySequences[dayIndex] ?? dailySequences[0];
      const sequenceSteps: YogaSequenceStep[] = [];
      const dayPoses: YogaPose[] = [];
      const dayBreaths: PranayamaTechnique[] = [];

      ids.forEach((id) => {
        const pose = YOGA_POSES.find((p) => p.id === id);
        if (pose) {
          dayPoses.push(pose);
          sequenceSteps.push({ kind: 'pose', pose });
          return;
        }
        const breath = PRANAYAMA_LIST.find((b) => b.id === id);
        if (breath) {
          dayBreaths.push(breath);
          sequenceSteps.push({ kind: 'pranayama', pranayama: breath });
        }
      });

      return {
        dayNumber: theme.dayNumber,
        shortLabel: theme.shortLabel,
        dayName: theme.dayName,
        themeTitle: theme.themeTitle,
        focusSummary: `${theme.focusSummary} ${focusSuffix}`,
        poses: dayPoses,
        pranayama: dayBreaths[0] ?? PRANAYAMA_LIST[0],
        pranayamas: dayBreaths,
        sequence: sequenceSteps,
        suryaGuidance: `${doshaPace.suryaRounds} ${theme.suryaModifier}`,
      };
    });

  if (diseaseId === 'Anemia / Iron Deficiency') {
    const anemiaDailySequences: string[][] = [
      ['viparita-karani', 'setu-bandhasana', 'baddha-konasana', 'nadi-shodhana', 'balasana', 'bhramari', 'paschimottanasana'],
      ['baddha-konasana', 'viparita-karani', 'paschimottanasana', 'bhramari', 'setu-bandhasana', 'nadi-shodhana', 'balasana'],
      ['setu-bandhasana', 'balasana', 'viparita-karani', 'nadi-shodhana', 'paschimottanasana', 'bhramari', 'baddha-konasana'],
      ['balasana', 'baddha-konasana', 'nadi-shodhana', 'setu-bandhasana', 'paschimottanasana', 'viparita-karani', 'bhramari'],
      ['paschimottanasana', 'setu-bandhasana', 'bhramari', 'baddha-konasana', 'viparita-karani', 'nadi-shodhana', 'balasana'],
      ['viparita-karani', 'baddha-konasana', 'paschimottanasana', 'nadi-shodhana', 'setu-bandhasana', 'balasana', 'bhramari'],
      ['balasana', 'viparita-karani', 'bhramari', 'baddha-konasana', 'setu-bandhasana', 'paschimottanasana', 'nadi-shodhana'],
    ];
    return buildOrderedSequencePlan(
      anemiaDailySequences,
      'Customized daily oxygenation & iron-rejuvenation sequence for Anemia.'
    );
  }

  if (diseaseId === 'Obesity / Weight Management') {
    const obesityDailySequences: string[][] = [
      ['surya-namaskar', 'utkatasana', 'phalakasana', 'bhujangasana', 'trikonasana', 'naukasana', 'kapalbhati'],
      ['utkatasana', 'trikonasana', 'surya-namaskar', 'phalakasana', 'naukasana', 'bhujangasana', 'kapalbhati'],
      ['trikonasana', 'phalakasana', 'bhujangasana', 'surya-namaskar', 'utkatasana', 'kapalbhati', 'naukasana'],
      ['surya-namaskar', 'bhujangasana', 'utkatasana', 'naukasana', 'trikonasana', 'phalakasana', 'kapalbhati'],
      ['phalakasana', 'utkatasana', 'naukasana', 'surya-namaskar', 'bhujangasana', 'trikonasana', 'kapalbhati'],
      ['bhujangasana', 'surya-namaskar', 'trikonasana', 'naukasana', 'phalakasana', 'utkatasana', 'kapalbhati'],
      ['trikonasana', 'bhujangasana', 'utkatasana', 'surya-namaskar', 'naukasana', 'phalakasana', 'kapalbhati'],
    ];
    return buildOrderedSequencePlan(
      obesityDailySequences,
      'Customized daily fat-metabolism & Agni activation sequence for Obesity & Weight Wellness.'
    );
  }

  if (diseaseId === 'Thyroid-related Nutrition Support') {
    const thyroidDailySequences: string[][] = [
      ['setu-bandhasana', 'bhujangasana', 'marjaryasana', 'viparita-karani', 'nadi-shodhana', 'bhramari'],
      ['marjaryasana', 'setu-bandhasana', 'viparita-karani', 'bhujangasana', 'bhramari', 'nadi-shodhana'],
      ['bhujangasana', 'marjaryasana', 'setu-bandhasana', 'nadi-shodhana', 'viparita-karani', 'bhramari'],
      ['viparita-karani', 'marjaryasana', 'bhujangasana', 'setu-bandhasana', 'bhramari', 'nadi-shodhana'],
      ['setu-bandhasana', 'viparita-karani', 'bhujangasana', 'marjaryasana', 'nadi-shodhana', 'bhramari'],
      ['marjaryasana', 'bhujangasana', 'viparita-karani', 'setu-bandhasana', 'bhramari', 'nadi-shodhana'],
      ['viparita-karani', 'setu-bandhasana', 'marjaryasana', 'bhujangasana', 'nadi-shodhana', 'bhramari'],
    ];
    return buildOrderedSequencePlan(
      thyroidDailySequences,
      'Customized daily cervical circulation & endocrine balance sequence for Thyroid Support.'
    );
  }

  if (diseaseId === 'Hypertension') {
    const hypertensionDailySequences: string[][] = [
      ['tadasana', 'marjaryasana', 'vrikshasana', 'ardha-matsyendrasana', 'supta-baddha-konasana', 'bhramari', 'balasana'],
      ['marjaryasana', 'tadasana', 'ardha-matsyendrasana', 'vrikshasana', 'balasana', 'supta-baddha-konasana', 'bhramari'],
      ['vrikshasana', 'tadasana', 'supta-baddha-konasana', 'marjaryasana', 'ardha-matsyendrasana', 'bhramari', 'balasana'],
      ['supta-baddha-konasana', 'balasana', 'bhramari', 'marjaryasana', 'tadasana', 'vrikshasana', 'ardha-matsyendrasana'],
      ['tadasana', 'vrikshasana', 'marjaryasana', 'supta-baddha-konasana', 'ardha-matsyendrasana', 'balasana', 'bhramari'],
      ['ardha-matsyendrasana', 'marjaryasana', 'tadasana', 'vrikshasana', 'bhramari', 'supta-baddha-konasana', 'balasana'],
      ['balasana', 'supta-baddha-konasana', 'bhramari', 'marjaryasana', 'tadasana', 'vrikshasana', 'ardha-matsyendrasana'],
    ];
    return buildOrderedSequencePlan(
      hypertensionDailySequences,
      'Customized heart-calming & blood-pressure-safe daily sequence for Hypertension & Heart.'
    );
  }

  if (diseaseId === 'GERD / Acid Reflux') {
    const gerdDailySequences: string[][] = [
      ['vajrasana', 'tadasana', 'trikonasana', 'virabhadrasana-2', 'ardha-matsyendrasana', 'marjaryasana', 'supta-baddha-konasana', 'shavasana'],
      ['tadasana', 'virabhadrasana-2', 'vajrasana', 'marjaryasana', 'trikonasana', 'ardha-matsyendrasana', 'supta-baddha-konasana', 'shavasana'],
      ['trikonasana', 'tadasana', 'marjaryasana', 'vajrasana', 'ardha-matsyendrasana', 'virabhadrasana-2', 'supta-baddha-konasana', 'shavasana'],
      ['marjaryasana', 'vajrasana', 'supta-baddha-konasana', 'tadasana', 'virabhadrasana-2', 'trikonasana', 'ardha-matsyendrasana', 'shavasana'],
      ['virabhadrasana-2', 'trikonasana', 'tadasana', 'ardha-matsyendrasana', 'vajrasana', 'marjaryasana', 'supta-baddha-konasana', 'shavasana'],
      ['ardha-matsyendrasana', 'vajrasana', 'marjaryasana', 'trikonasana', 'tadasana', 'virabhadrasana-2', 'supta-baddha-konasana', 'shavasana'],
      ['vajrasana', 'marjaryasana', 'supta-baddha-konasana', 'tadasana', 'trikonasana', 'virabhadrasana-2', 'ardha-matsyendrasana', 'shavasana'],
    ];
    return buildOrderedSequencePlan(
      gerdDailySequences,
      'Customized reflux-safe upright & elevated daily sequence for GERD & Acid Reflux ending in elevated Savasana.'
    );
  }

  if (diseaseId === 'High Cholesterol') {
    const cholesterolDailySequences: string[][] = [
      ['surya-namaskar', 'utkatasana', 'virabhadrasana-2', 'trikonasana', 'phalakasana', 'naukasana', 'ardha-matsyendrasana', 'paschimottanasana', 'bhujangasana', 'dhanurasana', 'pawanmuktasana', 'setu-bandhasana', 'shavasana', 'nadi-shodhana', 'bhramari'],
      ['utkatasana', 'surya-namaskar', 'trikonasana', 'virabhadrasana-2', 'naukasana', 'phalakasana', 'bhujangasana', 'ardha-matsyendrasana', 'dhanurasana', 'paschimottanasana', 'setu-bandhasana', 'pawanmuktasana', 'bhramari', 'nadi-shodhana', 'shavasana'],
      ['virabhadrasana-2', 'trikonasana', 'surya-namaskar', 'phalakasana', 'utkatasana', 'ardha-matsyendrasana', 'naukasana', 'dhanurasana', 'bhujangasana', 'pawanmuktasana', 'paschimottanasana', 'setu-bandhasana', 'nadi-shodhana', 'bhramari', 'shavasana'],
      ['trikonasana', 'virabhadrasana-2', 'utkatasana', 'surya-namaskar', 'naukasana', 'bhujangasana', 'phalakasana', 'paschimottanasana', 'ardha-matsyendrasana', 'setu-bandhasana', 'dhanurasana', 'pawanmuktasana', 'bhramari', 'nadi-shodhana', 'shavasana'],
      ['surya-namaskar', 'phalakasana', 'utkatasana', 'trikonasana', 'virabhadrasana-2', 'dhanurasana', 'bhujangasana', 'naukasana', 'ardha-matsyendrasana', 'pawanmuktasana', 'setu-bandhasana', 'paschimottanasana', 'nadi-shodhana', 'bhramari', 'shavasana'],
      ['naukasana', 'phalakasana', 'surya-namaskar', 'virabhadrasana-2', 'utkatasana', 'trikonasana', 'paschimottanasana', 'ardha-matsyendrasana', 'bhujangasana', 'pawanmuktasana', 'dhanurasana', 'setu-bandhasana', 'bhramari', 'nadi-shodhana', 'shavasana'],
      ['setu-bandhasana', 'pawanmuktasana', 'ardha-matsyendrasana', 'paschimottanasana', 'bhujangasana', 'dhanurasana', 'trikonasana', 'virabhadrasana-2', 'utkatasana', 'phalakasana', 'naukasana', 'surya-namaskar', 'nadi-shodhana', 'bhramari', 'shavasana'],
    ];
    return buildOrderedSequencePlan(
      cholesterolDailySequences,
      'Customized hepatic detox & lipid-metabolism daily sequence for High Cholesterol & Lipids.'
    );
  }

  if (diseaseId === 'General Digestive Health') {
    const digestiveDailySequences: string[][] = [
      ['vajrasana', 'pawanmuktasana', 'ardha-matsyendrasana', 'supta-matsyendrasana', 'marjaryasana', 'malasana', 'paschimottanasana', 'bhujangasana', 'dhanurasana', 'balasana', 'apanasana', 'setu-bandhasana', 'diaphragmatic-breathing', 'agni-sara', 'kapalbhati', 'nadi-shodhana', 'bhramari'],
      ['marjaryasana', 'malasana', 'vajrasana', 'ardha-matsyendrasana', 'pawanmuktasana', 'bhujangasana', 'paschimottanasana', 'dhanurasana', 'apanasana', 'supta-matsyendrasana', 'setu-bandhasana', 'balasana', 'agni-sara', 'diaphragmatic-breathing', 'nadi-shodhana', 'kapalbhati', 'bhramari'],
      ['pawanmuktasana', 'apanasana', 'supta-matsyendrasana', 'marjaryasana', 'vajrasana', 'malasana', 'bhujangasana', 'dhanurasana', 'ardha-matsyendrasana', 'paschimottanasana', 'setu-bandhasana', 'balasana', 'kapalbhati', 'agni-sara', 'diaphragmatic-breathing', 'bhramari', 'nadi-shodhana'],
      ['malasana', 'vajrasana', 'paschimottanasana', 'ardha-matsyendrasana', 'bhujangasana', 'dhanurasana', 'marjaryasana', 'pawanmuktasana', 'apanasana', 'supta-matsyendrasana', 'balasana', 'setu-bandhasana', 'nadi-shodhana', 'diaphragmatic-breathing', 'bhramari', 'agni-sara', 'kapalbhati'],
      ['ardha-matsyendrasana', 'paschimottanasana', 'marjaryasana', 'bhujangasana', 'dhanurasana', 'malasana', 'vajrasana', 'setu-bandhasana', 'supta-matsyendrasana', 'pawanmuktasana', 'apanasana', 'balasana', 'bhramari', 'nadi-shodhana', 'diaphragmatic-breathing', 'kapalbhati', 'agni-sara'],
      ['bhujangasana', 'dhanurasana', 'malasana', 'ardha-matsyendrasana', 'paschimottanasana', 'vajrasana', 'pawanmuktasana', 'marjaryasana', 'setu-bandhasana', 'apanasana', 'supta-matsyendrasana', 'balasana', 'agni-sara', 'kapalbhati', 'bhramari', 'nadi-shodhana', 'diaphragmatic-breathing'],
      ['vajrasana', 'balasana', 'marjaryasana', 'supta-matsyendrasana', 'apanasana', 'pawanmuktasana', 'setu-bandhasana', 'paschimottanasana', 'ardha-matsyendrasana', 'malasana', 'bhujangasana', 'dhanurasana', 'diaphragmatic-breathing', 'nadi-shodhana', 'bhramari', 'agni-sara', 'kapalbhati'],
    ];
    return buildOrderedSequencePlan(
      digestiveDailySequences,
      'Customized Agni-deepana, gut motility & pranayama daily sequence for Digestive & Gut Health.'
    );
  }

  if (diseaseId === 'PCOS') {
    const pcosDailySequences: string[][] = [
      ['baddha-konasana', 'supta-baddha-konasana', 'malasana', 'upavistha-konasana', 'janu-sirsasana', 'surya-namaskar', 'bhujangasana', 'dhanurasana', 'setu-bandhasana', 'chakki-chalanasana', 'balasana', 'viparita-karani', 'shavasana', 'nadi-shodhana', 'bhramari', 'kapalbhati'],
      ['surya-namaskar', 'malasana', 'chakki-chalanasana', 'baddha-konasana', 'upavistha-konasana', 'bhujangasana', 'dhanurasana', 'janu-sirsasana', 'setu-bandhasana', 'supta-baddha-konasana', 'viparita-karani', 'balasana', 'kapalbhati', 'nadi-shodhana', 'bhramari', 'shavasana'],
      ['chakki-chalanasana', 'surya-namaskar', 'upavistha-konasana', 'janu-sirsasana', 'malasana', 'bhujangasana', 'setu-bandhasana', 'dhanurasana', 'baddha-konasana', 'supta-baddha-konasana', 'balasana', 'viparita-karani', 'bhramari', 'kapalbhati', 'nadi-shodhana', 'shavasana'],
      ['supta-baddha-konasana', 'baddha-konasana', 'janu-sirsasana', 'upavistha-konasana', 'chakki-chalanasana', 'malasana', 'setu-bandhasana', 'bhujangasana', 'surya-namaskar', 'dhanurasana', 'viparita-karani', 'balasana', 'nadi-shodhana', 'bhramari', 'kapalbhati', 'shavasana'],
      ['malasana', 'surya-namaskar', 'bhujangasana', 'dhanurasana', 'chakki-chalanasana', 'baddha-konasana', 'upavistha-konasana', 'janu-sirsasana', 'setu-bandhasana', 'viparita-karani', 'supta-baddha-konasana', 'balasana', 'kapalbhati', 'bhramari', 'nadi-shodhana', 'shavasana'],
      ['upavistha-konasana', 'chakki-chalanasana', 'surya-namaskar', 'malasana', 'janu-sirsasana', 'dhanurasana', 'bhujangasana', 'setu-bandhasana', 'baddha-konasana', 'balasana', 'supta-baddha-konasana', 'viparita-karani', 'bhramari', 'nadi-shodhana', 'kapalbhati', 'shavasana'],
      ['viparita-karani', 'balasana', 'supta-baddha-konasana', 'baddha-konasana', 'janu-sirsasana', 'upavistha-konasana', 'chakki-chalanasana', 'setu-bandhasana', 'malasana', 'bhujangasana', 'dhanurasana', 'surya-namaskar', 'nadi-shodhana', 'bhramari', 'kapalbhati', 'shavasana'],
    ];
    return buildOrderedSequencePlan(
      pcosDailySequences,
      'Customized pelvic blood-flow, endocrine balance & pranayama daily sequence for PCOS / Hormonal Balance.'
    );
  }

  if (diseaseId === 'Menstrual Care') {
    const menstrualDailySequences: string[][] = [
      ['supta-baddha-konasana', 'baddha-konasana', 'balasana', 'upavistha-konasana', 'janu-sirsasana', 'paschimottanasana', 'marjaryasana', 'apanasana', 'supta-matsyendrasana', 'viparita-karani', 'shavasana', 'nadi-shodhana', 'bhramari', 'shitali', 'diaphragmatic-breathing'],
      ['baddha-konasana', 'supta-baddha-konasana', 'marjaryasana', 'balasana', 'janu-sirsasana', 'upavistha-konasana', 'paschimottanasana', 'supta-matsyendrasana', 'apanasana', 'viparita-karani', 'diaphragmatic-breathing', 'nadi-shodhana', 'bhramari', 'shitali', 'shavasana'],
      ['balasana', 'marjaryasana', 'baddha-konasana', 'upavistha-konasana', 'supta-baddha-konasana', 'paschimottanasana', 'janu-sirsasana', 'apanasana', 'supta-matsyendrasana', 'viparita-karani', 'bhramari', 'shitali', 'diaphragmatic-breathing', 'nadi-shodhana', 'shavasana'],
      ['upavistha-konasana', 'janu-sirsasana', 'paschimottanasana', 'baddha-konasana', 'supta-baddha-konasana', 'balasana', 'marjaryasana', 'supta-matsyendrasana', 'apanasana', 'viparita-karani', 'shitali', 'diaphragmatic-breathing', 'nadi-shodhana', 'bhramari', 'shavasana'],
      ['marjaryasana', 'balasana', 'apanasana', 'supta-matsyendrasana', 'supta-baddha-konasana', 'baddha-konasana', 'upavistha-konasana', 'janu-sirsasana', 'paschimottanasana', 'viparita-karani', 'nadi-shodhana', 'diaphragmatic-breathing', 'bhramari', 'shitali', 'shavasana'],
      ['apanasana', 'supta-matsyendrasana', 'supta-baddha-konasana', 'balasana', 'baddha-konasana', 'marjaryasana', 'janu-sirsasana', 'upavistha-konasana', 'paschimottanasana', 'viparita-karani', 'bhramari', 'nadi-shodhana', 'shitali', 'diaphragmatic-breathing', 'shavasana'],
      ['viparita-karani', 'supta-baddha-konasana', 'balasana', 'baddha-konasana', 'apanasana', 'marjaryasana', 'upavistha-konasana', 'janu-sirsasana', 'paschimottanasana', 'supta-matsyendrasana', 'diaphragmatic-breathing', 'bhramari', 'shitali', 'nadi-shodhana', 'shavasana'],
    ];
    return buildOrderedSequencePlan(
      menstrualDailySequences,
      'Customized gentle Apana Vayu restorative & cooling daily sequence for Menstrual Care.'
    );
  }

  if (diseaseId === 'Menopause Balance') {
    const menopauseDailySequences: string[][] = [
      ['vrikshasana', 'tadasana', 'utkatasana', 'virabhadrasana-2', 'trikonasana', 'setu-bandhasana', 'supta-baddha-konasana', 'baddha-konasana', 'viparita-karani', 'janu-sirsasana', 'paschimottanasana', 'balasana', 'shavasana', 'shitali', 'sitkari', 'nadi-shodhana', 'bhramari'],
      ['tadasana', 'virabhadrasana-2', 'trikonasana', 'vrikshasana', 'utkatasana', 'setu-bandhasana', 'baddha-konasana', 'janu-sirsasana', 'paschimottanasana', 'supta-baddha-konasana', 'viparita-karani', 'balasana', 'sitkari', 'shitali', 'bhramari', 'nadi-shodhana', 'shavasana'],
      ['utkatasana', 'trikonasana', 'vrikshasana', 'tadasana', 'virabhadrasana-2', 'baddha-konasana', 'setu-bandhasana', 'paschimottanasana', 'janu-sirsasana', 'viparita-karani', 'supta-baddha-konasana', 'balasana', 'nadi-shodhana', 'shitali', 'bhramari', 'sitkari', 'shavasana'],
      ['supta-baddha-konasana', 'viparita-karani', 'balasana', 'baddha-konasana', 'tadasana', 'vrikshasana', 'trikonasana', 'virabhadrasana-2', 'utkatasana', 'setu-bandhasana', 'janu-sirsasana', 'paschimottanasana', 'shitali', 'sitkari', 'bhramari', 'nadi-shodhana', 'shavasana'],
      ['virabhadrasana-2', 'utkatasana', 'tadasana', 'trikonasana', 'vrikshasana', 'setu-bandhasana', 'janu-sirsasana', 'baddha-konasana', 'paschimottanasana', 'supta-baddha-konasana', 'balasana', 'viparita-karani', 'bhramari', 'nadi-shodhana', 'shitali', 'sitkari', 'shavasana'],
      ['trikonasana', 'vrikshasana', 'virabhadrasana-2', 'utkatasana', 'tadasana', 'baddha-konasana', 'paschimottanasana', 'janu-sirsasana', 'setu-bandhasana', 'supta-baddha-konasana', 'viparita-karani', 'balasana', 'sitkari', 'bhramari', 'nadi-shodhana', 'shitali', 'shavasana'],
      ['balasana', 'viparita-karani', 'supta-baddha-konasana', 'baddha-konasana', 'paschimottanasana', 'janu-sirsasana', 'setu-bandhasana', 'tadasana', 'vrikshasana', 'trikonasana', 'virabhadrasana-2', 'utkatasana', 'shitali', 'sitkari', 'nadi-shodhana', 'bhramari', 'shavasana'],
    ];
    return buildOrderedSequencePlan(
      menopauseDailySequences,
      'Customized bone-strength, cooling restorative & pranayama daily sequence for Menopause Balance.'
    );
  }

  if (diseaseId === 'Pregnancy Care') {
    const pregnancyDailySequences: string[][] = [
      ['marjaryasana', 'baddha-konasana', 'malasana', 'utthita-parsvakonasana', 'virabhadrasana-2', 'trikonasana', 'balasana', 'parivrtta-sukhasana', 'tadasana', 'parsva-savasana', 'nadi-shodhana', 'bhramari', 'diaphragmatic-breathing', 'dirga-pranayama'],
      ['tadasana', 'virabhadrasana-2', 'utthita-parsvakonasana', 'trikonasana', 'malasana', 'marjaryasana', 'baddha-konasana', 'parivrtta-sukhasana', 'balasana', 'diaphragmatic-breathing', 'dirga-pranayama', 'nadi-shodhana', 'bhramari', 'parsva-savasana'],
      ['baddha-konasana', 'parivrtta-sukhasana', 'marjaryasana', 'malasana', 'tadasana', 'trikonasana', 'virabhadrasana-2', 'utthita-parsvakonasana', 'balasana', 'nadi-shodhana', 'bhramari', 'dirga-pranayama', 'diaphragmatic-breathing', 'parsva-savasana'],
      ['balasana', 'marjaryasana', 'baddha-konasana', 'parivrtta-sukhasana', 'malasana', 'tadasana', 'trikonasana', 'utthita-parsvakonasana', 'virabhadrasana-2', 'dirga-pranayama', 'diaphragmatic-breathing', 'bhramari', 'nadi-shodhana', 'parsva-savasana'],
      ['trikonasana', 'virabhadrasana-2', 'utthita-parsvakonasana', 'tadasana', 'malasana', 'marjaryasana', 'baddha-konasana', 'parivrtta-sukhasana', 'balasana', 'bhramari', 'nadi-shodhana', 'diaphragmatic-breathing', 'dirga-pranayama', 'parsva-savasana'],
      ['malasana', 'baddha-konasana', 'marjaryasana', 'parivrtta-sukhasana', 'balasana', 'tadasana', 'utthita-parsvakonasana', 'virabhadrasana-2', 'trikonasana', 'diaphragmatic-breathing', 'nadi-shodhana', 'dirga-pranayama', 'bhramari', 'parsva-savasana'],
      ['baddha-konasana', 'balasana', 'marjaryasana', 'parivrtta-sukhasana', 'malasana', 'tadasana', 'trikonasana', 'virabhadrasana-2', 'utthita-parsvakonasana', 'dirga-pranayama', 'nadi-shodhana', 'bhramari', 'diaphragmatic-breathing', 'parsva-savasana'],
    ];
    return buildOrderedSequencePlan(
      pregnancyDailySequences,
      'Customized pelvic-opening, supported prenatal & breath-hold-free pranayama sequence for Pregnancy Care.'
    );
  }

  if (diseaseId === 'Postpartum Recovery') {
    const postpartumDailySequences: string[][] = [
      ['marjaryasana', 'setu-bandhasana', 'balasana', 'supta-baddha-konasana', 'baddha-konasana', 'ananda-balasana', 'apanasana', 'supta-matsyendrasana', 'tadasana', 'virabhadrasana-2', 'viparita-karani', 'shavasana', 'diaphragmatic-breathing', 'nadi-shodhana', 'bhramari', 'dirga-pranayama'],
      ['tadasana', 'virabhadrasana-2', 'marjaryasana', 'baddha-konasana', 'setu-bandhasana', 'supta-baddha-konasana', 'apanasana', 'ananda-balasana', 'supta-matsyendrasana', 'balasana', 'viparita-karani', 'diaphragmatic-breathing', 'dirga-pranayama', 'nadi-shodhana', 'bhramari', 'shavasana'],
      ['supta-baddha-konasana', 'baddha-konasana', 'ananda-balasana', 'apanasana', 'marjaryasana', 'setu-bandhasana', 'tadasana', 'virabhadrasana-2', 'balasana', 'supta-matsyendrasana', 'viparita-karani', 'nadi-shodhana', 'diaphragmatic-breathing', 'bhramari', 'dirga-pranayama', 'shavasana'],
      ['balasana', 'marjaryasana', 'supta-matsyendrasana', 'apanasana', 'ananda-balasana', 'supta-baddha-konasana', 'baddha-konasana', 'setu-bandhasana', 'tadasana', 'virabhadrasana-2', 'viparita-karani', 'dirga-pranayama', 'diaphragmatic-breathing', 'nadi-shodhana', 'bhramari', 'shavasana'],
      ['baddha-konasana', 'marjaryasana', 'tadasana', 'virabhadrasana-2', 'setu-bandhasana', 'balasana', 'ananda-balasana', 'apanasana', 'supta-baddha-konasana', 'supta-matsyendrasana', 'viparita-karani', 'bhramari', 'nadi-shodhana', 'diaphragmatic-breathing', 'dirga-pranayama', 'shavasana'],
      ['apanasana', 'supta-matsyendrasana', 'ananda-balasana', 'setu-bandhasana', 'supta-baddha-konasana', 'baddha-konasana', 'marjaryasana', 'tadasana', 'virabhadrasana-2', 'balasana', 'viparita-karani', 'diaphragmatic-breathing', 'nadi-shodhana', 'dirga-pranayama', 'bhramari', 'shavasana'],
      ['viparita-karani', 'supta-baddha-konasana', 'balasana', 'ananda-balasana', 'apanasana', 'supta-matsyendrasana', 'baddha-konasana', 'marjaryasana', 'setu-bandhasana', 'tadasana', 'virabhadrasana-2', 'dirga-pranayama', 'diaphragmatic-breathing', 'nadi-shodhana', 'bhramari', 'shavasana'],
    ];
    return buildOrderedSequencePlan(
      postpartumDailySequences,
      'Customized pelvic-floor gentle restoration, Vata-calming & pranayama sequence for Postpartum Recovery.'
    );
  }

  const baseBreathId =
    diseaseId === 'General Dosha Balance' && primaryDosha === 'PITTA'
      ? 'shitali'
      : diseaseId === 'General Dosha Balance' && primaryDosha === 'KAPHA'
        ? 'ujjayi'
        : diseaseMeta.recommendedPranayamaId;

  const pranayamaPool = PRANAYAMA_LIST.filter(
    (p) =>
      !['anulom-vilom', 'kapalbhati', 'diaphragmatic-breathing', 'agni-sara', 'sitkari', 'dirga-pranayama'].includes(
        p.id
      ) && !(avoidUjjayi && p.id === 'ujjayi')
  );
  const primaryBreath =
    pranayamaPool.find((p) => p.id === baseBreathId) || pranayamaPool[0] || PRANAYAMA_LIST[0];
  const rotatedPranayamas = [
    primaryBreath,
    ...pranayamaPool.filter((p) => p.id !== primaryBreath.id),
  ];

  const poseUsageCount: Record<string, number> = {};
  const usedComboSignatures = new Set<string>();
  let previousTopIds: string[] = [];
  const dailyPoseTargets = [22, 24, 21, 20, 23, 25, 20];

  const hashPose = (id: string) =>
    id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  return SEVEN_DAY_THEMES.map((theme, dayIndex) => {
    const dayCategoryOrder = (cat: YogaPose['category']) => {
      const prefIdx = theme.preferredCategories.indexOf(cat);
      if (prefIdx !== -1) return prefIdx;
      return 3 + ((CATEGORY_FLOW_ORDER[cat] + dayIndex) % 5);
    };

    const scored = safePoses
      .map((pose) => {
        const conditionMatch = pose.conditions.includes(diseaseId);
        const primaryMatch = pose.doshas.includes(primaryDosha);
        const secondaryMatch = Boolean(
          secondaryDosha && pose.doshas.includes(secondaryDosha as DoshaKey)
        );
        const categoryBonus = theme.preferredCategories.includes(pose.category) ? 14 : 0;
        const usedCount = poseUsageCount[pose.id] || 0;
        const repeatTopPenalty = previousTopIds.includes(pose.id) ? 26 : 0;
        const dayRotationJitter = ((hashPose(pose.id) + dayIndex * 11) % 9);
        const varietyPenalty = usedCount * 16 + repeatTopPenalty;

        const baseRelevance =
          (conditionMatch ? 12 : 0) +
          (primaryMatch ? 6 : 0) +
          (secondaryMatch ? 3 : 0);

        return {
          pose,
          totalScore: baseRelevance + categoryBonus + dayRotationJitter - varietyPenalty,
        };
      })
      .sort((a, b) => b.totalScore - a.totalScore);

    const desiredCount = dailyPoseTargets[dayIndex] ?? 22;
    const targetCount = Math.min(desiredCount, scored.length);
    let candidate = scored.slice(0, targetCount).map((item) => item.pose);
    const sigOf = (list: YogaPose[]) =>
      list
        .map((p) => p.id)
        .sort()
        .join('|');

    if (usedComboSignatures.has(sigOf(candidate)) && scored.length > targetCount) {
      for (let altIdx = targetCount; altIdx < scored.length; altIdx += 1) {
        const swapped = [...candidate.slice(0, targetCount - 1), scored[altIdx].pose];
        if (!usedComboSignatures.has(sigOf(swapped))) {
          candidate = swapped;
          break;
        }
      }
    }

    const dayPoseSeed = (id: string) =>
      (hashPose(id) * (dayIndex * 7 + 5) + dayIndex * 31) % 97;

    const chosenPoses = [...candidate].sort((a, b) => {
      if (a.id === 'shavasana' && b.id !== 'shavasana') return 1;
      if (b.id === 'shavasana' && a.id !== 'shavasana') return -1;
      const catDiff = dayCategoryOrder(a.category) - dayCategoryOrder(b.category);
      if (catDiff !== 0) return catDiff;
      return dayPoseSeed(b.id) - dayPoseSeed(a.id);
    });
    usedComboSignatures.add(sigOf(chosenPoses));

    chosenPoses.forEach((p) => {
      poseUsageCount[p.id] = (poseUsageCount[p.id] || 0) + 1;
    });
    previousTopIds = chosenPoses.slice(0, 6).map((p) => p.id);

    const dayPranayama =
      dayIndex === 0 || dayIndex === 3 || dayIndex === 6
        ? primaryBreath
        : rotatedPranayamas[dayIndex % rotatedPranayamas.length];

    return {
      dayNumber: theme.dayNumber,
      shortLabel: theme.shortLabel,
      dayName: theme.dayName,
      themeTitle: theme.themeTitle,
      focusSummary: `${theme.focusSummary}`,
      poses: chosenPoses,
      pranayama: dayPranayama,
      suryaGuidance: `${doshaPace.suryaRounds} ${theme.suryaModifier}`,
    };
  });
}

export type WarmUpArea =
  | 'Neck Warm Up'
  | 'Shoulder & Arm Warm Up'
  | 'Waist & Spine Warm Up'
  | 'Hip & Leg Warm Up'
  | 'Full Body Warm Up';

export interface WarmUpItem {
  id: string;
  area: WarmUpArea;
  sanskritName: string;
  englishName: string;
  imageUrl: string;
  durationLabel: string;
  benefit: string;
  benefits: string[];
  steps: string[];
  breathCue: string;
  caution: string;
}

export function getPersonalizedWarmUp(
  primaryDosha: DoshaKey,
  diseaseId: string
): WarmUpItem[] {
  const isGentleCondition = [
    'Pregnancy Care',
    'Hypertension',
    'GERD / Acid Reflux',
    'Menstrual Care',
    'Anemia / Iron Deficiency',
  ].includes(diseaseId);

  const isKapha = primaryDosha === 'KAPHA';
  const neckReps = isKapha ? '45s • 8 Smooth Reps' : '35s • 5 Slow Reps';
  const jointReps = isKapha ? '45s • 10 Smooth Reps' : '40s • 6 Slow Reps';

  return [
    {
      id: 'warmup-neck-tilt',
      area: 'Neck Warm Up',
      sanskritName: 'Greeva Sanchalana I',
      englishName: 'Gentle Forward & Side Neck Stretch',
      imageUrl: '/images/yoga/warmup-neck-tilt.jpg',
      durationLabel: neckReps,
      benefit: `Releases cervical stiffness and prepares throat & thyroid circulation calmly for ${primaryDosha}.`,
      benefits: [
        `Releases cervical stiffness and prepares throat & thyroid circulation calmly for ${primaryDosha}.`,
        'Melts upper-trapezius tightness caused by long desk posture or tension headaches.',
        'Stimulates parasympathetic cranial nerve glide safely before standing and seated postures.',
        'Improves gentle synovial lubrication across cervical C1–C7 vertebrae without strain.',
      ],
      steps: [
        'Sit upright comfortably (or stand in Mountain alignment) with shoulders relaxed away from ears.',
        'Exhale to lower chin softly toward chest; inhale back to neutral center.',
        'Tilt right ear gently toward right shoulder without lifting shoulder, then switch smoothly left.',
      ],
      breathCue: 'Inhale to upright center; exhale slowly into gentle neck release.',
      caution:
        diseaseId === 'Hypertension' || diseaseId === 'Thyroid-related Nutrition Support'
          ? 'Keep chin-drop and side tilts mild; avoid forceful backward head tilting.'
          : 'Move slowly without jerking or straining neck ligaments.',
    },
    {
      id: 'warmup-neck-rotation',
      area: 'Neck Warm Up',
      sanskritName: 'Greeva Sanchalana II',
      englishName: 'Slow Cervical Half-Circle Release',
      imageUrl: '/images/yoga/warmup-neck-rotation.jpg',
      durationLabel: neckReps,
      benefit: 'Lubricates upper cervical vertebrae and eases headaches or desk tension before Asanas.',
      benefits: [
        'Lubricates upper cervical vertebrae and eases headaches or desk tension before Asanas.',
        'Relieves tension along sternocleidomastoid and suboccipital base muscles smoothly.',
        'Encourages fresh oxygenated blood flow toward facial sinuses, thyroid, and throat.',
        'Establishes calm breath-to-movement focus before starting deeper therapeutic flows.',
      ],
      steps: [
        'Lower chin lightly toward collarbone keeping spine completely tall.',
        'Inhale sweeping chin gently along collarbone toward right shoulder.',
        'Exhale sweeping slowly across chest toward left shoulder in smooth U-shaped half-circles.',
      ],
      breathCue: 'Coordinate each half-circle smoothly with one full breath.',
      caution: 'Stick to front half-circles rather than full backward neck circles if dizzy.',
    },
    {
      id: 'warmup-shoulder-rolls',
      area: 'Shoulder & Arm Warm Up',
      sanskritName: 'Skandha Chakra',
      englishName: 'Synchronized Shoulder & Scapula Rolls',
      imageUrl: '/images/yoga/warmup-shoulder-rolls.jpg',
      durationLabel: jointReps,
      benefit: 'Opens upper chest lungs, frees frozen shoulder blades, and relieves upper-back Vata tension.',
      benefits: [
        'Opens upper chest lungs, frees frozen shoulder blades, and relieves upper-back Vata tension.',
        'Improves rotator-cuff mobility and thoracic rib expansion for deeper pranayama capacity.',
        'Corrects rounded-shoulder slouching and gently wakes postural mid-back stabilizers.',
        'Releases lymphatic congestion cleanly around armpits, collarbones, and upper ribs.',
      ],
      steps: [
        'Rest fingertips lightly onto shoulders keeping elbows angled smoothly outward.',
        'Inhale lifting elbows forward and up cleanly; open chest wide as elbows trace upward.',
        'Exhale drawing elbows smoothly back and downward; repeat equally in reverse.',
      ],
      breathCue: 'Expand collarbones on upward half-circle; drop shoulder tension on exhale.',
      caution: 'Keep circles smaller and pain-free if recovering from shoulder tightness.',
    },
    {
      id: 'warmup-arm-wrist-flow',
      area: 'Shoulder & Arm Warm Up',
      sanskritName: 'Hasta & Manibandha Flow',
      englishName: 'Arm Sweeps, Elbow & Wrist Mobilizer',
      imageUrl: '/images/yoga/warmup-wrist-flow.jpg',
      durationLabel: jointReps,
      benefit: 'Prepares wrists, forearms, and deltoids cleanly for tabletop, plank, and balance poses.',
      benefits: [
        'Prepares wrists, forearms, and deltoids cleanly for tabletop, plank, and balance poses.',
        'Lubricates carpal tunnels and elbow joints to ease stiffness from typing or phone use.',
        'Lengthens side-waist fascia cleanly during overhead sweeps to ease shallow breathing.',
        'Builds gentle neuromuscular coordination across hands, arms, and shoulder girdle.',
      ],
      steps: [
        'Extend both arms forward at shoulder height; make soft fists with thumbs tucked inside.',
        'Rotate wrists smoothly 6–8 circles clockwise and counter-clockwise.',
        'Inhale sweeping straight arms gracefully overhead, then exhale lowering slowly wide.',
      ],
      breathCue: 'Inhale sweeping arms upward; exhale releasing palms softly downward.',
      caution: 'Keep overhead arm reach soft without arching lower back during pregnancy or BP.',
    },
    {
      id: 'warmup-waist-twist',
      area: 'Waist & Spine Warm Up',
      sanskritName: 'Kati Chakrasana',
      englishName: 'Standing Side-Waist Mobility Flow',
      imageUrl: '/images/yoga/warmup-waist-twist.jpg',
      durationLabel: jointReps,
      benefit: `Warms obliques, sluggish abdominal Agni, and lateral ribcage safely for ${diseaseId}.`,
      benefits: [
        `Warms obliques, sluggish abdominal Agni, and lateral ribcage safely for ${diseaseId}.`,
        'Mobilizes stiff thoracic and lumbar fascia cleanly before seated twists or forward folds.',
        'Gently stimulates hepatic, digestive, and bowel peristalsis through rhythmic waist turns.',
        'Loosens lower-back stiffness while improving intercostal ribcage breathing space.',
      ],
      steps: [
        'Stand comfortably hip-width apart with soft knees and relaxed arms.',
        isGentleCondition
          ? 'Raise one arm gracefully overhead and lean softly sideways keeping chest wide and unobstructed.'
          : 'Swing arms smoothly from side to side wrapping softly around waist while pivoting back heel.',
        'Move rhythmically left and right keeping breath smooth and grounded.',
      ],
      breathCue: 'Smooth balanced breathing syncing movement with natural torso turn.',
      caution:
        diseaseId === 'Pregnancy Care' || diseaseId === 'GERD / Acid Reflux'
          ? 'Choose gentle lateral side-bends rather than fast swinging waist twists.'
          : 'Keep knees subtly soft rather than locking joints during gentle turns.',
    },
    {
      id: 'warmup-spine-wave',
      area: 'Waist & Spine Warm Up',
      sanskritName: 'Marjaryasana Spine Flow',
      englishName: 'Rhythmic Cat–Cow Lumbar & Thoracic Wave',
      imageUrl: '/images/yoga/marjaryasana.jpg',
      durationLabel: '45s • 6 Cycles',
      benefit: 'Nourishes all 24 spinal discs with synovial fluid and awakens Samana Vayu digestion.',
      benefits: [
        'Nourishes all 24 spinal discs with synovial fluid and awakens Samana Vayu digestion.',
        'Gently alternates lumbar flexion & extension to relieve lower-back tightness cleanly.',
        'Improves subtle pelvic tilt awareness and vagal breath synchronization.',
        'Warms surrounding spinal erectors safely for seated, prone, and supine yoga postures.',
      ],
      steps: [
        'Come onto hands and knees in tabletop (pad knees with folded blanket).',
        'Inhale lifting chest slightly forward and broadening collarbones.',
        'Exhale drawing mid-spine gently skyward while tucking chin lightly.',
      ],
      breathCue: 'Inhale opening chest; exhale rounding smoothly from tailbone to crown.',
      caution:
        diseaseId === 'Pregnancy Care'
          ? 'Keep lower-back arch very mild — focus on gentle upper-back rounding and neutral return.'
          : 'Spread fingers evenly across mat to keep wrists light.',
    },
    {
      id: 'warmup-hip-butterfly',
      area: 'Hip & Leg Warm Up',
      sanskritName: 'Titli & Shroni Chakra',
      englishName: 'Seated Butterfly Hip-Socket Loosening',
      imageUrl: '/images/yoga/baddha-konasana.jpg',
      durationLabel: '45s • 10 Gentle Movements',
      benefit: 'Loosens tight hip flexors, groins, and pelvic joints cleanly for seated postures.',
      benefits: [
        'Loosens tight hip flexors, groins, and pelvic joints cleanly for seated postures.',
        'Boosts pelvic floor micro-circulation to ease menstrual, PCOS, or hip stiffness.',
        'Counters prolonged chair sitting by releasing deep adductor & piriformis tightness.',
        'Grounds anxious Apana Vayu downward into a steady, comfortable seat.',
      ],
      steps: [
        'Sit tall on a folded cushion bringing soles of feet together comfortably.',
        'Hold ankles gently and pulse knees softly up and down like butterfly wings.',
        'Pause still with spine lifted for 3 deep pelvic-relaxing breaths.',
      ],
      breathCue: 'Slow diaphragmatic breaths softening inner-thigh resistance.',
      caution: 'Slide pillows under outer thighs if knees sit high off the mat.',
    },
    {
      id: 'warmup-leg-knee-ankle',
      area: 'Hip & Leg Warm Up',
      sanskritName: 'Janu & Gulpha Chakra',
      englishName: 'Knee Flexions & Ankle Joint Rotations',
      imageUrl: '/images/yoga/warmup-leg-knee-ankle.jpg',
      durationLabel: '45s • 8 Reps / Side',
      benefit: 'Prevents knee-joint strain, flushes lower-limb swelling, and wakes calf venous return.',
      benefits: [
        'Prevents knee-joint strain, flushes lower-limb swelling, and wakes calf venous return.',
        'Stimulates ankle & knee synovial fluid before standing balance postures like Vrikshasana.',
        'Eases tired, heavy legs and improves peripheral blood flow down to feet and toes.',
        'Warms quadriceps, hamstrings, and Achilles tendons smoothly without impact.',
      ],
      steps: [
        'Sit tall with legs extended ahead (or lie supine comfortably supporting back of right thigh).',
        'Bend and straighten right knee smoothly 6–8 times, warming synovial knee lubrication.',
        'Trace slow ankle circles in both directions with toes, then switch legs cleanly.',
      ],
      breathCue: 'Inhale extending heel softly; exhale bending knee calmly.',
      caution: 'Support thighs on a folded cushion if seated hamstrings feel tight.',
    },
    {
      id: 'warmup-fullbody-flush',
      area: 'Full Body Warm Up',
      sanskritName: 'Supta Tadasana Stretch',
      englishName: 'Full-Body Prana Lengthening Flush',
      imageUrl: '/images/yoga/warmup-fullbody-flush.jpg',
      durationLabel: '45s • 4 Deep Stretches',
      benefit: 'Unifies upper and lower body fascia from fingertips to heels while regulating breath cadence.',
      benefits: [
        'Unifies upper and lower body fascia from fingertips to heels while regulating breath cadence.',
        'Decompresses intervertebral spaces gently without straining neck or shoulders.',
        'Encourages smooth diaphragmatic excursion and full lung inflation cleanly.',
        'Signals the nervous system to shift out of hurried sympathetic tension.',
      ],
      steps: [
        isGentleCondition
          ? 'Stand upright or kneel softly in wide Child’s Pose resting forehead calmly onto bolster.'
          : 'Extend long across mat reaching fingertips gently forward and pressing hips smoothly back.',
        'Inhale lengthening through both sides of ribcage from pelvis to wrists.',
        'Exhale softening belly, shoulders, and lower back completely.',
      ],
      breathCue: 'Long 4-second full-body inhale followed by relaxing 6-second exhale.',
      caution:
        diseaseId === 'Pregnancy Care'
          ? 'Keep knees comfortably wide or perform standing overhead reach beside a wall.'
          : 'Relax forehead on cushion if hips do not reach heels.',
    },
    {
      id: 'warmup-fullbody-surya-prep',
      area: 'Full Body Warm Up',
      sanskritName: 'Prana Awakening Flow',
      englishName: 'Full-Body Breath & Joint Activation Sequence',
      imageUrl: isGentleCondition ? '/images/yoga/tadasana.jpg' : '/images/yoga/warmup-surya-prep.jpg',
      durationLabel: isKapha ? '60s • 6 Dynamic Flows' : '50s • 4 Mindful Flows',
      benefit: `Prepares circulation, joints, and nervous focus smoothly before Day 1 (${primaryDosha} × ${diseaseId}).`,
      benefits: [
        `Prepares circulation, joints, and nervous focus smoothly before Day 1 (${primaryDosha} × ${diseaseId}).`,
        'Links smooth full-body spinal lengthening seamlessly with deep rhythmic nasal breathing.',
        'Gently elevates systemic warmth and metabolic readiness without joint overload.',
        'Establishes steady balance and mindful posture transitions for the entire session.',
      ],
      steps: [
        'Begin grounded in Mountain Pose with palms at heart center.',
        'Inhale sweeping arms gracefully upward opening chest, shoulders, and spine together.',
        isGentleCondition
          ? 'Exhale returning calmly to upright Prayer Stance; feel steady balanced warmth before your daily plan.'
          : 'Exhale hinging softly halfway forward with bent knees, then inhale rising smoothly tall.',
      ],
      breathCue: 'Synchronize total-body expansion with smooth unhurried nasal breathing.',
      caution:
        diseaseId === 'GERD / Acid Reflux' || diseaseId === 'Hypertension' || diseaseId === 'Pregnancy Care'
          ? 'Stay upright or hinge gently above heart level rather than folding deeply downward.'
          : 'Keep knees gently bent during forward transitions.',
    },
  ];
}
