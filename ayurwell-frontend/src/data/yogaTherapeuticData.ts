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
  category: 'Grounding' | 'Cooling' | 'Energizing' | 'Restorative' | 'Digestive';
  doshas: DoshaKey[];
  conditions: string[];
  contraindicatedIn?: string[];
  durationSeconds: number;
  level: 'Beginner' | 'All Levels' | 'Gentle';
  targetBenefits: string[];
  steps: string[];
  breathCue: string;
  caution: string;
}

export interface PranayamaTechnique {
  id: string;
  sanskritName: string;
  englishName: string;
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
    suryaNote: 'Replace fast Sun Salutations with slow chair/supported stretches keeping head above chest.',
  },
  {
    id: 'GERD / Acid Reflux',
    label: 'GERD & Acid Reflux',
    category: 'Gastrointestinal',
    clinicalFocus: 'Diaphragmatic Sphincter Tone & Pitta-Cooling Digestion',
    doshaSynergyNote: 'Calms Pitta gastric acidity and Vata upward reflux using upright seats & gentle left-side relaxation.',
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
    doshaSynergyNote: 'Stimulates metabolic fire (Agni) through standing poses, twists, and invigorating ocean breath.',
    recommendedPranayamaId: 'ujjayi',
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
    doshaSynergyNote: 'Gentle throat-opening stretches (Bridge, Cobra, Cat–Cow) stimulate thyroid blood supply safely.',
    recommendedPranayamaId: 'ujjayi',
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
    doshaSynergyNote: 'Combines pelvic hip-openers (Butterfly, Garland, Bridge) with hormone-calming resonance breath.',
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
    avoidNote: 'Avoid inversions (Legs-Up-Wall), strong abdominal twists, and intense core work during heavy flow.',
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
    suryaNote: 'Begin only with seated shoulder rolls, Cat–Cow, and restorative Bridge before resuming full rounds.',
  },
];

export const YOGA_POSES: YogaPose[] = [
  {
    id: 'vajrasana',
    sanskritName: 'Vajrasana',
    englishName: 'Thunderbolt Digestive Seat',
    category: 'Digestive',
    doshas: ['VATA', 'PITTA', 'KAPHA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'GERD / Acid Reflux', 'General Digestive Health', 'Diabetes', 'Obesity / Weight Management', 'High Cholesterol'],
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
    category: 'Cooling',
    doshas: ['PITTA', 'VATA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'PCOS', 'Menstrual Care', 'Pregnancy Care', 'Postpartum Recovery', 'Menopause Balance', 'Thyroid-related Nutrition Support'],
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
    category: 'Grounding',
    doshas: ['VATA', 'KAPHA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'Thyroid-related Nutrition Support', 'Diabetes', 'General Digestive Health', 'Pregnancy Care', 'Postpartum Recovery', 'GERD / Acid Reflux', 'Hypertension'],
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
    category: 'Cooling',
    doshas: ['PITTA', 'VATA', 'KAPHA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'Thyroid-related Nutrition Support', 'PCOS', 'Menopause Balance', 'Postpartum Recovery', 'Hypertension', 'Obesity / Weight Management'],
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
    category: 'Digestive',
    doshas: ['PITTA', 'KAPHA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'Diabetes', 'High Cholesterol', 'Obesity / Weight Management', 'General Digestive Health'],
    contraindicatedIn: ['Pregnancy Care', 'Menstrual Care', 'GERD / Acid Reflux'],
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
    category: 'Digestive',
    doshas: ['KAPHA', 'PITTA', 'TRIDOSHA'],
    conditions: ['Diabetes', 'Obesity / Weight Management', 'High Cholesterol', 'General Digestive Health'],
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
    category: 'Digestive',
    doshas: ['VATA', 'KAPHA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'General Digestive Health', 'Diabetes', 'Obesity / Weight Management', 'GERD / Acid Reflux', 'Postpartum Recovery'],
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
    category: 'Energizing',
    doshas: ['KAPHA', 'VATA'],
    conditions: ['General Dosha Balance', 'Obesity / Weight Management', 'Thyroid-related Nutrition Support', 'Diabetes', 'PCOS', 'Anemia / Iron Deficiency'],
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
    id: 'trikonasana',
    sanskritName: 'Trikonasana',
    englishName: 'Extended Triangle Pose',
    category: 'Energizing',
    doshas: ['KAPHA', 'VATA'],
    conditions: ['General Dosha Balance', 'Obesity / Weight Management', 'High Cholesterol', 'Diabetes', 'Thyroid-related Nutrition Support', 'Anemia / Iron Deficiency', 'Menopause Balance'],
    durationSeconds: 45,
    level: 'All Levels',
    targetBenefits: [
      'Activates lateral core metabolism and reduces waist lipid accumulation',
      'Strengthens leg bones & balance safely during Menopause and Vata dominance',
      'Opens lungs cleanly to improve oxygen saturation in Anemia',
    ],
    steps: [
      'Stand with feet wide apart; turn front foot 90° out and back foot slightly in.',
      'Reach forward along front leg and rest lower hand on shin, ankle, or block.',
      'Stretch top arm upward keeping chest wide and open.',
    ],
    breathCue: 'Expand heart across collarbones on inhale; ground both heels on exhale.',
    caution: 'Look straight ahead rather than up if neck stiffness or dizziness occurs.',
  },
  {
    id: 'viparita-karani',
    sanskritName: 'Viparita Karani',
    englishName: 'Legs-Up-the-Wall Restorative Pose',
    category: 'Cooling',
    doshas: ['PITTA', 'VATA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'Hypertension', 'Menopause Balance', 'PCOS', 'Anemia / Iron Deficiency', 'Postpartum Recovery'],
    contraindicatedIn: ['Menstrual Care', 'GERD / Acid Reflux'],
    durationSeconds: 90,
    level: 'Gentle',
    targetBenefits: [
      'Calms baroreceptors to naturally lower elevated blood pressure & stress',
      'Cools Pitta heat, hot flashes, and tired legs in seconds',
      'Promotes restorative evening sleep and parasympathetic healing',
    ],
    steps: [
      'Sit sideways against a clean wall, then gently swing both legs straight up the wall as you recline.',
      'Keep hips a few inches away from wall so hamstrings stay relaxed.',
      'Rest arms out comfortably with palms facing skyward and soften eyes.',
    ],
    breathCue: 'Smooth 4-second inhale followed by relaxing 6-second exhale.',
    caution: 'Skip inversions during active menstruation; keep torso elevated on bolster if GERD flares.',
  },
  {
    id: 'sukhasana-shavasana',
    sanskritName: 'Supta Baddha Konasana',
    englishName: 'Reclined Bolster Butterfly',
    category: 'Restorative',
    doshas: ['PITTA', 'VATA', 'TRIDOSHA'],
    conditions: ['General Dosha Balance', 'GERD / Acid Reflux', 'Hypertension', 'Menstrual Care', 'Pregnancy Care', 'Menopause Balance', 'Anemia / Iron Deficiency', 'PCOS'],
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
];

export const PRANAYAMA_LIST: PranayamaTechnique[] = [
  {
    id: 'nadi-shodhana',
    sanskritName: 'Nadi Shodhana',
    englishName: 'Alternate Nostril Balancing Breath',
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
    doshaTag: 'KAPHA, THYROID & METABOLIC',
    bestFor: ['Gently massages & warms Thyroid throat chakra', 'Supports Obesity & Kapha metabolic sluggishness', 'Deepens pose endurance safely'],
    inhaleSec: 4,
    holdSec: 2,
    exhaleSec: 4,
    recommendedCycles: 8,
    instructions:
      'Softly tone the back of throat as if fogging glass with lips sealed. Breathe rhythmically creating a soothing whisper-like ocean sound through the nose.',
  },
];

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

export function getCuratedPosesForDoshaAndDisease(
  primaryDosha: DoshaKey,
  secondaryDosha: string | null,
  diseaseId: string
): YogaPose[] {
  const safePoses = YOGA_POSES.filter(
    (pose) => !(pose.contraindicatedIn && pose.contraindicatedIn.includes(diseaseId))
  );

  return [...safePoses].sort((a, b) => {
    const aConditionMatch = a.conditions.includes(diseaseId) ? 10 : 0;
    const bConditionMatch = b.conditions.includes(diseaseId) ? 10 : 0;
    const aPrimaryDosha = a.doshas.includes(primaryDosha) ? 4 : 0;
    const bPrimaryDosha = b.doshas.includes(primaryDosha) ? 4 : 0;
    const aSecDosha = secondaryDosha && a.doshas.includes(secondaryDosha as DoshaKey) ? 2 : 0;
    const bSecDosha = secondaryDosha && b.doshas.includes(secondaryDosha as DoshaKey) ? 2 : 0;
    return bConditionMatch + bPrimaryDosha + bSecDosha - (aConditionMatch + aPrimaryDosha + aSecDosha);
  });
}
