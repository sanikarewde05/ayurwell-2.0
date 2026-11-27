export interface PrakritiQuestionOption {
  label: string;
  value: string;
  dosha?: 'VATA' | 'PITTA' | 'KAPHA' | 'NONE';
}

export interface PrakritiSubQuestion {
  title: string;
  options: PrakritiQuestionOption[];
}

export interface PrakritiQuestion {
  id: string;
  num: number;
  section: string;
  title: string;
  type: 'radio' | 'checkbox' | 'select' | 'number';
  placeholder?: string;
  options?: PrakritiQuestionOption[];
  subQuestion?: PrakritiSubQuestion;
}

export const AYUSH_30_PRAKRITI_QUESTIONS: PrakritiQuestion[] = [
  // SECTION 1: PHYSICAL CHARACTERISTICS (Sharirika Lakshana)
  {
    id: 'q1',
    num: 1,
    section: 'Physical Characteristics',
    title: 'Body Frame & Skeletal Build',
    type: 'radio',
    options: [
      { label: 'Thin, slender, tall or very short, prominent bones & joints', value: 'thin', dosha: 'VATA' },
      { label: 'Medium, symmetrical, athletic build, moderate muscle definition', value: 'medium', dosha: 'PITTA' },
      { label: 'Broad, sturdy, well-developed, solid bones with heavier frame', value: 'broad', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q2',
    num: 2,
    section: 'Physical Characteristics',
    title: 'Body Weight Tendency',
    type: 'radio',
    options: [
      { label: 'Low weight, difficult to gain weight, loses weight rapidly when stressed', value: 'underweight', dosha: 'VATA' },
      { label: 'Moderate weight, stable, gains or loses weight with equal ease', value: 'moderate_weight', dosha: 'PITTA' },
      { label: 'Heavy weight, gains weight quickly, finds weight loss challenging', value: 'heavy_weight', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q3',
    num: 3,
    section: 'Physical Characteristics',
    title: 'Skin Texture & Complexion',
    type: 'radio',
    options: [
      { label: 'Dry, rough, thin, cool to touch, cracks easily in winter', value: 'dry_rough', dosha: 'VATA' },
      { label: 'Warm, soft, reddish/pinkish hue, prone to freckles, moles or acne', value: 'warm_sensitive', dosha: 'PITTA' },
      { label: 'Thick, oily, smooth, cool, lustrous and fair/radiant complexion', value: 'smooth_oily', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q4',
    num: 4,
    section: 'Physical Characteristics',
    title: 'Hair Nature & Texture',
    type: 'radio',
    options: [
      { label: 'Dry, brittle, frizzy, split ends, dull or dark tone', value: 'dry_brittle', dosha: 'VATA' },
      { label: 'Fine, soft, straight, oily, prone to early graying or thinning', value: 'fine_oily', dosha: 'PITTA' },
      { label: 'Thick, dense, lustrous, wavy or curly, deeply rooted and oily', value: 'thick_dense', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q5',
    num: 5,
    section: 'Physical Characteristics',
    title: 'Eye Characteristics & Appearance',
    type: 'radio',
    options: [
      { label: 'Small, dry, blinking frequently, sunken or active gaze', value: 'small_active', dosha: 'VATA' },
      { label: 'Medium, sharp, penetrating, sensitive to bright sunlight and glare', value: 'sharp_piercing', dosha: 'PITTA' },
      { label: 'Large, wide, calm, white sclera, thick and attractive eyelashes', value: 'large_calm', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q6',
    num: 6,
    section: 'Physical Characteristics',
    title: 'Teeth & Gums Condition',
    type: 'radio',
    options: [
      { label: 'Irregular, protruding or spaced, thin gums prone to sensitivity', value: 'irregular_thin', dosha: 'VATA' },
      { label: 'Medium-sized, yellowish tint, soft gums prone to bleeding or inflammation', value: 'medium_yellow', dosha: 'PITTA' },
      { label: 'Large, gleaming white, even, with firm, pink and healthy gums', value: 'large_white', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q7',
    num: 7,
    section: 'Physical Characteristics',
    title: 'Nails Quality & Shape',
    type: 'radio',
    options: [
      { label: 'Dry, brittle, rough, longitudinally ridged, easily broken', value: 'brittle_ridged', dosha: 'VATA' },
      { label: 'Soft, pink, flexible with moderate sheen and healthy beds', value: 'soft_pink', dosha: 'PITTA' },
      { label: 'Strong, thick, smooth, polished, wide with uniform shape', value: 'strong_thick', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q8',
    num: 8,
    section: 'Physical Characteristics',
    title: 'Joints & Movement Sound',
    type: 'radio',
    options: [
      { label: 'Prominent joints that crack or pop during movement, dry synovial fluid', value: 'cracking_prominent', dosha: 'VATA' },
      { label: 'Moderate joints, flexible, well-aligned, warm with good mobility', value: 'flexible_moderate', dosha: 'PITTA' },
      { label: 'Large, well-lubricated joints, deeply seated in muscle, sturdy without sound', value: 'lubricated_sturdy', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q9',
    num: 9,
    section: 'Physical Characteristics',
    title: 'Veins & Tendon Visibility',
    type: 'radio',
    options: [
      { label: 'Yes, clearly visible and prominent through thin skin', value: 'yes', dosha: 'VATA' },
      { label: 'Moderately visible with normal skin thickness', value: 'moderate', dosha: 'PITTA' },
      { label: 'Concealed and hidden beneath thick subcutaneous tissue', value: 'no', dosha: 'KAPHA' },
    ],
    subQuestion: {
      title: 'Specify areas where veins are most prominent:',
      options: [
        { label: 'Back of Hands & Forearms', value: 'hands', dosha: 'VATA' },
        { label: 'Feet & Ankles', value: 'feet', dosha: 'VATA' },
        { label: 'Temples & Neck', value: 'temples', dosha: 'VATA' },
      ],
    },
  },
  {
    id: 'q10',
    num: 10,
    section: 'Physical Characteristics',
    title: 'Forehead & Facial Contour',
    type: 'radio',
    options: [
      { label: 'Narrow, elongated or asymmetrical facial shape with sharp angles', value: 'narrow_long', dosha: 'VATA' },
      { label: 'Moderate, triangular or heart-shaped with distinct cheekbones', value: 'triangular_moderate', dosha: 'PITTA' },
      { label: 'Broad, round or square facial contour with soft, full features', value: 'broad_round', dosha: 'KAPHA' },
    ],
  },

  // SECTION 2: PHYSIOLOGICAL FUNCTIONS (Sharirika Kriya)
  {
    id: 'q11',
    num: 11,
    section: 'Physiological Functions',
    title: 'Appetite & Hunger Pattern',
    type: 'radio',
    options: [
      { label: 'Variable, irregular, easily skips meals or forgets to eat', value: 'variable_appetite', dosha: 'VATA' },
      { label: 'Sharp, intense, cannot tolerate delayed meals, gets irritable when hungry', value: 'sharp_intense', dosha: 'PITTA' },
      { label: 'Steady, moderate, can skip meals comfortably without severe distress', value: 'steady_slow', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q12',
    num: 12,
    section: 'Physiological Functions',
    title: 'Digestive Power (Agni)',
    type: 'radio',
    options: [
      { label: 'Vishamagni: Irregular digestion, frequent gas, bloating, and dryness', value: 'vishamagni', dosha: 'VATA' },
      { label: 'Tikshnagni: Very fast digestion, acid reflux, heartburn, burning sensation', value: 'tikshnagni', dosha: 'PITTA' },
      { label: 'Mandagni: Slow, heavy digestion, feeling full for hours after meals', value: 'mandagni', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q13',
    num: 13,
    section: 'Physiological Functions',
    title: 'Thirst Level & Water Intake',
    type: 'radio',
    options: [
      { label: 'Variable or low thirst, forgets drinking water, prefers warm drinks', value: 'variable_thirst', dosha: 'VATA' },
      { label: 'High thirst, drinks large volumes, intensely prefers cold or iced drinks', value: 'high_thirst', dosha: 'PITTA' },
      { label: 'Low to moderate thirst, can go hours comfortably without needing water', value: 'low_thirst', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q14',
    num: 14,
    section: 'Physiological Functions',
    title: 'Bowel Habits & Elimination',
    type: 'radio',
    options: [
      { label: 'Dry, hard, pellet-like stools, prone to constipation and irregular timing', value: 'constipation_hard', dosha: 'VATA' },
      { label: 'Soft, loose, multiple evacuations per day, burning sensation occasionally', value: 'soft_frequent', dosha: 'PITTA' },
      { label: 'Heavy, well-formed, regular once-daily morning evacuation without strain', value: 'regular_heavy', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q15',
    num: 15,
    section: 'Physiological Functions',
    title: 'Temperature & Weather Sensitivity',
    type: 'radio',
    options: [
      { label: 'Dislikes cold, wind, and drafts; strongly loves warm sunshine and heat', value: 'averse_cold', dosha: 'VATA' },
      { label: 'Intolerant of hot weather, bright sun and humidity; strongly loves cool climes', value: 'averse_heat', dosha: 'PITTA' },
      { label: 'Dislikes cold, damp, rainy, or cloudy weather; comfortably handles heat', value: 'averse_damp', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q16',
    num: 16,
    section: 'Physiological Functions',
    title: 'Perspiration & Body Scent',
    type: 'radio',
    options: [
      { label: 'Scanty, minimal sweating even during intense exertion, virtually odorless', value: 'scanty_sweat', dosha: 'VATA' },
      { label: 'Profuse sweating, especially on forehead and chest, warm with distinct odor', value: 'profuse_sweat', dosha: 'PITTA' },
      { label: 'Moderate, steady perspiration mainly during vigorous exercise, pleasant or mild', value: 'moderate_sweat', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q17',
    num: 17,
    section: 'Physiological Functions',
    title: 'Sleep Quality & Duration',
    type: 'radio',
    options: [
      { label: 'Light, interrupted, takes long to fall asleep, 5-6 hours, restless dreams', value: 'light_restless', dosha: 'VATA' },
      { label: 'Moderate, sound, 6-7 hours, awakens refreshed and ready to act quickly', value: 'moderate_sound', dosha: 'PITTA' },
      { label: 'Deep, heavy, continuous, 8+ hours, difficulty waking up in the morning', value: 'deep_heavy', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q18',
    num: 18,
    section: 'Physiological Functions',
    title: 'Physical Stamina & Energy Curve',
    type: 'radio',
    options: [
      { label: 'Bursts of high energy followed by sudden exhaustion, fatigues quickly', value: 'burst_fatigue', dosha: 'VATA' },
      { label: 'Moderate, disciplined stamina driven by focus, tires when overheated', value: 'moderate_focused', dosha: 'PITTA' },
      { label: 'Exceptional endurance, slow to start but can maintain sustained effort for hours', value: 'high_endurance', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q19',
    num: 19,
    section: 'Physiological Functions',
    title: 'Speech Pace & Voice Tone',
    type: 'radio',
    options: [
      { label: 'Fast, rapid, talkative, wandering topics, voice tends to become dry/hoarse', value: 'fast_dry', dosha: 'VATA' },
      { label: 'Clear, sharp, precise, articulate, persuasive and commanding tone', value: 'sharp_clear', dosha: 'PITTA' },
      { label: 'Slow, melodious, calm, soft-spoken with deep tonal resonance', value: 'slow_melodious', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q20',
    num: 20,
    section: 'Physiological Functions',
    title: 'Dietary Taste / Rasa Inclinations',
    type: 'radio',
    options: [
      { label: 'Naturally craves sweet, sour, salty, warm, oily and grounding food', value: 'sweet_sour_salty', dosha: 'VATA' },
      { label: 'Naturally craves sweet, bitter, astringent, cool and refreshing food', value: 'sweet_bitter_astringent', dosha: 'PITTA' },
      { label: 'Naturally craves pungent (spicy), bitter, astringent, warm and light food', value: 'pungent_bitter_astringent', dosha: 'KAPHA' },
    ],
  },

  // SECTION 3: PSYCHOLOGICAL & BEHAVIORAL TRAITS (Manasa Prakriti)
  {
    id: 'q21',
    num: 21,
    section: 'Psychological & Behavioral',
    title: 'Mental Activity & Thinking Nature',
    type: 'radio',
    options: [
      { label: 'Restless, creative, imaginative, multi-tasking, minds jumps between ideas', value: 'racing_creative', dosha: 'VATA' },
      { label: 'Analytical, sharp, organized, goal-directed, highly logical and critical', value: 'analytical_focused', dosha: 'PITTA' },
      { label: 'Calm, patient, deliberate, methodical, avoids unnecessary mental haste', value: 'calm_methodical', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q22',
    num: 22,
    section: 'Psychological & Behavioral',
    title: 'Memory & Retention Power',
    type: 'radio',
    options: [
      { label: 'Quick to learn and understand, but forgets quickly over time', value: 'quick_learn_forget', dosha: 'VATA' },
      { label: 'Sharp, precise memory, retains facts with clarity and logical organization', value: 'sharp_precise', dosha: 'PITTA' },
      { label: 'Takes time to learn new concepts, but once learned, remembers forever', value: 'slow_permanent', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q23',
    num: 23,
    section: 'Psychological & Behavioral',
    title: 'Decision Making & Conviction',
    type: 'radio',
    options: [
      { label: 'Hesitant, overthinks, changes decisions frequently, influenced by doubts', value: 'hesitant_changeable', dosha: 'VATA' },
      { label: 'Quick, decisive, confident, stands firm on chosen path with conviction', value: 'decisive_confident', dosha: 'PITTA' },
      { label: 'Slow to decide, consults others, very reluctant to change once decided', value: 'slow_unyielding', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q24',
    num: 24,
    section: 'Psychological & Behavioral',
    title: 'Emotional Response Under Stress',
    type: 'radio',
    options: [
      { label: 'Anxiety, nervousness, fear, worry, panic and overstimulation', value: 'anxiety_fear', dosha: 'VATA' },
      { label: 'Irritation, anger, frustration, impatience, confrontational reactions', value: 'anger_irritation', dosha: 'PITTA' },
      { label: 'Withdrawal, silence, procrastination, stubbornness, calm resistance', value: 'withdrawal_stubborn', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q25',
    num: 25,
    section: 'Psychological & Behavioral',
    title: 'Financial & Spending Habits',
    type: 'radio',
    options: [
      { label: 'Spends money quickly on impulse, often wondering where it went', value: 'impulsive_spends', dosha: 'VATA' },
      { label: 'Spends planned funds on luxury, quality, gadgets and purposeful items', value: 'purposeful_quality', dosha: 'PITTA' },
      { label: 'Saves carefully, accumulates wealth methodically, avoids wasteful spending', value: 'careful_saver', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q26',
    num: 26,
    section: 'Psychological & Behavioral',
    title: 'Walking Pace & Body Movements',
    type: 'radio',
    options: [
      { label: 'Fast, brisk, light footsteps, restless hands and active fidgeting', value: 'brisk_fidgety', dosha: 'VATA' },
      { label: 'Moderate, purposeful, determined stride with steady head movement', value: 'purposeful_steady', dosha: 'PITTA' },
      { label: 'Slow, graceful, grounded, deliberate steps with relaxed posture', value: 'slow_graceful', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q27',
    num: 27,
    section: 'Psychological & Behavioral',
    title: 'Dream Themes & Patterns',
    type: 'radio',
    options: [
      { label: 'Flying, running, falling, chaos, fear, cold or windy environments', value: 'flying_fear', dosha: 'VATA' },
      { label: 'Fiery, wars, debates, problem-solving, bright lights or colorful action', value: 'fiery_action', dosha: 'PITTA' },
      { label: 'Lakes, oceans, swans, romance, slow motion, peaceful water scenery', value: 'water_peaceful', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q28',
    num: 28,
    section: 'Psychological & Behavioral',
    title: 'Friendship & Social Relationships',
    type: 'radio',
    options: [
      { label: 'Many casual friends, highly social, easily changes circles and contacts', value: 'many_casual', dosha: 'VATA' },
      { label: 'Selected circle of close friends, values loyalty, natural leader in groups', value: 'selective_loyal', dosha: 'PITTA' },
      { label: 'Long-standing, deeply loyal, unwavering, keeps lifelong friendships', value: 'deep_lifelong', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q29',
    num: 29,
    section: 'Psychological & Behavioral',
    title: 'Reaction to Pressure & Tight Deadlines',
    type: 'radio',
    options: [
      { label: 'Feels overwhelmed, scatters focus, loses sleep and worries intensely', value: 'overwhelmed_scattered', dosha: 'VATA' },
      { label: 'Takes charge, hyper-focuses, drives hard to meet targets on time', value: 'takes_charge', dosha: 'PITTA' },
      { label: 'Remains unhurried, paces calmly, may postpone or take calculated time', value: 'unhurried_steady', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q30',
    num: 30,
    section: 'Psychological & Behavioral',
    title: 'Immunity & Natural Resilience (Ojas)',
    type: 'radio',
    options: [
      { label: 'Delicate, catches seasonal ailments easily, slow recuperation', value: 'delicate_variable', dosha: 'VATA' },
      { label: 'Moderate, prone to fever, inflammatory conditions or skin eruptions', value: 'inflammatory_moderate', dosha: 'PITTA' },
      { label: 'Strong, robust, high natural vitality, rarely falls sick', value: 'robust_strong', dosha: 'KAPHA' },
    ],
  },
];
