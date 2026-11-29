export interface AyushOption {
  label: string;
  value: string;
  dosha?: 'VATA' | 'PITTA' | 'KAPHA' | 'NONE';
}

export interface AyushSubQuestion {
  title: string;
  options: AyushOption[];
}

export interface AyushQuestion {
  id: string;
  num: number;
  section: string;
  title: string;
  type: 'radio' | 'checkbox' | 'select' | 'number';
  placeholder?: string;
  options?: AyushOption[];
  subQuestion?: AyushSubQuestion;
}

export const AYUSH_30_PRAKRITI_QUESTIONS: AyushQuestion[] = [
  // SECTION 1: SHARIRA RACHANA (Anatomical & Physical Traits)
  {
    id: 'q1',
    num: 1,
    section: 'Sharira Rachana (Physical Traits)',
    title: 'Natural Body Build & Skeletal Frame',
    type: 'radio',
    options: [
      { label: 'Slender, thin, narrow frame with prominent joints and bones', value: 'slender', dosha: 'VATA' },
      { label: 'Medium frame, athletic, symmetrical muscle development', value: 'medium', dosha: 'PITTA' },
      { label: 'Broad, heavy, sturdy frame with thick bones and dense musculature', value: 'broad', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q2',
    num: 2,
    section: 'Sharira Rachana (Physical Traits)',
    title: 'Weight Tendency & Ease of Weight Management',
    type: 'radio',
    options: [
      { label: 'Underweight or hard to gain weight; loses weight rapidly when stressed', value: 'hard_gain', dosha: 'VATA' },
      { label: 'Moderate, steady weight; gains or loses weight with planned effort', value: 'moderate', dosha: 'PITTA' },
      { label: 'Tends toward overweight; gains weight easily and struggles to shed it', value: 'gains_easy', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q3',
    num: 3,
    section: 'Sharira Rachana (Physical Traits)',
    title: 'Natural Skin Texture & Moisture',
    type: 'radio',
    options: [
      { label: 'Dry, rough, thin, easily cracked or prone to chapping in cold weather', value: 'dry_rough', dosha: 'VATA' },
      { label: 'Warm, soft, reddish/pinkish, sensitive, prone to moles, freckles or rashes', value: 'warm_sensitive', dosha: 'PITTA' },
      { label: 'Thick, smooth, cool, naturally oily, glowing with few wrinkles', value: 'smooth_oily', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q4',
    num: 4,
    section: 'Sharira Rachana (Physical Traits)',
    title: 'Hair Texture, Volume & Growth Pattern',
    type: 'radio',
    options: [
      { label: 'Dry, thin, wiry, dark or brittle with split ends', value: 'dry_brittle', dosha: 'VATA' },
      { label: 'Fine, straight, soft, copper/blonde/reddish tint; prone to early graying or thinning', value: 'fine_earlygray', dosha: 'PITTA' },
      { label: 'Thick, dense, lustrous, wavy, deep dark color and well-rooted', value: 'thick_wavy', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q5',
    num: 5,
    section: 'Sharira Rachana (Physical Traits)',
    title: 'Eyes, Gaze & Vision Sensitivity',
    type: 'radio',
    options: [
      { label: 'Small, active, dry or dull sclera, blinks frequently', value: 'small_active', dosha: 'VATA' },
      { label: 'Medium, piercing gaze, sensitive to sunlight, reddish sclera', value: 'medium_piercing', dosha: 'PITTA' },
      { label: 'Large, wide, attractive, moist, thick white sclera with long eyelashes', value: 'large_calm', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q6',
    num: 6,
    section: 'Sharira Rachana (Physical Traits)',
    title: 'Teeth Structure & Gum Health',
    type: 'radio',
    options: [
      { label: 'Irregular, protruding, small or uneven with thin/receding gums', value: 'irregular', dosha: 'VATA' },
      { label: 'Medium-sized, yellowish tint, soft gums prone to bleeding or sensitivity', value: 'medium_yellow', dosha: 'PITTA' },
      { label: 'Strong, large, white, well-aligned with firm, pale pink gums', value: 'strong_aligned', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q7',
    num: 7,
    section: 'Sharira Rachana (Physical Traits)',
    title: 'Nail Quality, Shape & Luster',
    type: 'radio',
    options: [
      { label: 'Dry, rough, brittle, cracking easily with ridges or striations', value: 'brittle_ridged', dosha: 'VATA' },
      { label: 'Soft, pink, flexible, medium curvature with natural shine', value: 'pink_flexible', dosha: 'PITTA' },
      { label: 'Thick, broad, strong, smooth, white or pale pink with clear crescent moons', value: 'thick_strong', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q8',
    num: 8,
    section: 'Sharira Rachana (Physical Traits)',
    title: 'Joints Prominence & Mobility Sound',
    type: 'radio',
    options: [
      { label: 'Prominent bones/joints that frequently crack or pop during movement', value: 'cracking_prominent', dosha: 'VATA' },
      { label: 'Moderately proportioned, flexible, warm with loose ligaments', value: 'moderate_flexible', dosha: 'PITTA' },
      { label: 'Large, well-padded joints covered in tissue, sturdy with no popping sound', value: 'well_lubricated', dosha: 'KAPHA' },
    ],
  },

  // SECTION 2: AGNI & KOSHTHA (Metabolism, Digestion & Elimination)
  {
    id: 'q9',
    num: 9,
    section: 'Agni & Koshtha (Digestion & Metabolism)',
    title: 'Digestive Discomfort Frequency & Specific Gastrointestinal Symptoms',
    type: 'radio',
    options: [
      { label: 'Yes, I regularly experience noticeable digestive discomfort', value: 'yes', dosha: 'NONE' },
      { label: 'No, my digestion is generally balanced with rare symptoms', value: 'no', dosha: 'NONE' },
    ],
    subQuestion: {
      title: 'Select any specific digestive symptoms that you regularly experience:',
      options: [
        { label: 'Dry constipation, variable appetite, painful abdominal gas & bloating', value: 'gas_bloat_constipation', dosha: 'VATA' },
        { label: 'Heartburn, hyperacidity, sour burps, burning stomach or loose stools', value: 'acidity_loose_stools', dosha: 'PITTA' },
        { label: 'Sluggish digestion, heaviness in chest/abdomen, nausea, coating on tongue', value: 'heaviness_sluggish', dosha: 'KAPHA' },
      ],
    },
  },
  {
    id: 'q10',
    num: 10,
    section: 'Agni & Koshtha (Digestion & Metabolism)',
    title: 'Appetite Pattern & Meal Timing Response',
    type: 'radio',
    options: [
      { label: 'Vishamagni: Variable and irregular; ravenous one meal, forgets to eat the next', value: 'irregular_appetite', dosha: 'VATA' },
      { label: 'Tikshnagni: Strong, sharp, intense; becomes irritable, dizzy, or acidic if meal is late', value: 'sharp_intense', dosha: 'PITTA' },
      { label: 'Mandagni: Slow, steady, mild; can comfortably skip meals without discomfort', value: 'slow_steady', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q11',
    num: 11,
    section: 'Agni & Koshtha (Digestion & Metabolism)',
    title: 'Thirst Levels & Beverage Temperature Preference',
    type: 'radio',
    options: [
      { label: 'Variable thirst; prefers warm, soothing, or spiced hot drinks', value: 'variable_warm', dosha: 'VATA' },
      { label: 'High thirst; sweats easily and strongly prefers cold, chilled, or iced drinks', value: 'excessive_cold', dosha: 'PITTA' },
      { label: 'Low to moderate thirst; rarely feels dehydrated, drinks out of routine', value: 'low_moderate', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q12',
    num: 12,
    section: 'Agni & Koshtha (Digestion & Metabolism)',
    title: 'Bowel Habits & Nature of Stool (Koshtha)',
    type: 'radio',
    options: [
      { label: 'Krura Koshtha: Hard, dry, pellet-like stools; irregular bowel frequency, prone to gas', value: 'hard_dry', dosha: 'VATA' },
      { label: 'Mridu Koshtha: Soft, yellowish, semi-solid, 2-3 times daily; easily irritated by spicy food', value: 'soft_frequent', dosha: 'PITTA' },
      { label: 'Madhyama Koshtha: Formed, heavy, smooth; regular once daily morning evacuation', value: 'regular_formed', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q13',
    num: 13,
    section: 'Agni & Koshtha (Digestion & Metabolism)',
    title: 'Dominant Taste Craving (Rasa Preference)',
    type: 'select',
    options: [
      { label: 'Sweet, sour, and salty flavors (naturally pacifies Vata)', value: 'sweet_sour_salty', dosha: 'VATA' },
      { label: 'Sweet, bitter, and astringent cooling flavors (pacifies Pitta)', value: 'sweet_bitter_astringent', dosha: 'PITTA' },
      { label: 'Pungent (spicy), bitter, and astringent warming flavors (pacifies Kapha)', value: 'pungent_bitter_astringent', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q14',
    num: 14,
    section: 'Agni & Koshtha (Digestion & Metabolism)',
    title: 'Post-Meal Energy & Feeling in Stomach',
    type: 'radio',
    options: [
      { label: 'Prone to light rumbling, gas or restlessness within 1-2 hours', value: 'rumbling_gas', dosha: 'VATA' },
      { label: 'Feels energetic, warm, and quickly ready for activity once digested', value: 'energetic_warm', dosha: 'PITTA' },
      { label: 'Feels drowsy, sluggish, lethargic, with a desire to take an afternoon nap', value: 'drowsy_sluggish', dosha: 'KAPHA' },
    ],
  },

  // SECTION 3: KRIYA SHARIRA (Physiological Functions & Habits)
  {
    id: 'q15',
    num: 15,
    section: 'Kriya Sharira (Physiological Functions)',
    title: 'Perspiration & Body Scent Profile',
    type: 'radio',
    options: [
      { label: 'Scanty, minimal sweat even in summer; odorless or light scent', value: 'scanty', dosha: 'VATA' },
      { label: 'Profuse, hot perspiration with distinct, sharp or pungent odor', value: 'profuse_strong', dosha: 'PITTA' },
      { label: 'Moderate, steady sweat with pleasant, sweet or mild scent', value: 'moderate_mild', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q16',
    num: 16,
    section: 'Kriya Sharira (Physiological Functions)',
    title: 'Thermal Sensitivity & Climate Adaptation',
    type: 'radio',
    options: [
      { label: 'Strongly dislikes cold, drafty, windy weather; loves warmth and sunshine', value: 'cold_intolerant', dosha: 'VATA' },
      { label: 'Dislikes intense heat, direct summer sun, and humid weather; loves cool air', value: 'heat_intolerant', dosha: 'PITTA' },
      { label: 'Dislikes damp, wet, rainy, or chilly seasons; handles dry warmth best', value: 'damp_intolerant', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q17',
    num: 17,
    section: 'Kriya Sharira (Physiological Functions)',
    title: 'Sleep Duration & Depth',
    type: 'radio',
    options: [
      { label: 'Light, interrupted, easily awakened by noise; 5-6 hours or prone to insomnia', value: 'light_interrupted', dosha: 'VATA' },
      { label: 'Moderate, sound sleep (6-7 hours); wakes up refreshed and alert', value: 'moderate_sound', dosha: 'PITTA' },
      { label: 'Deep, heavy, prolonged sleep (8+ hours); struggles to wake up in the morning', value: 'deep_heavy', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q18',
    num: 18,
    section: 'Kriya Sharira (Physiological Functions)',
    title: 'Typical Themes in Dreams',
    type: 'radio',
    options: [
      { label: 'Flying, running, falling, chaos, fear, sky or restless journeys', value: 'flying_restless', dosha: 'VATA' },
      { label: 'Fire, light, combat, warfare, arguments, lightning, gold or vibrant colors', value: 'fire_arguments', dosha: 'PITTA' },
      { label: 'Lakes, oceans, swans, lush gardens, romantic encounters or slow water scenes', value: 'water_peaceful', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q19',
    num: 19,
    section: 'Kriya Sharira (Physiological Functions)',
    title: 'Physical Stamina & Energy Reserve',
    type: 'radio',
    options: [
      { label: 'Quick bursts of vibrant energy followed by sudden exhaustion and fatigue', value: 'quick_bursts', dosha: 'VATA' },
      { label: 'Moderate, driven, athletic stamina; pushes to achieve targets', value: 'moderate_focused', dosha: 'PITTA' },
      { label: 'High steady endurance, slow to warm up but can sustain prolonged physical effort', value: 'high_endurance', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q20',
    num: 20,
    section: 'Kriya Sharira (Physiological Functions)',
    title: 'Speech Speed, Tone & Clarity',
    type: 'radio',
    options: [
      { label: 'Rapid, talkative, rambling, jumping between topics; voice can be hoarse or shrill', value: 'rapid_jumping', dosha: 'VATA' },
      { label: 'Clear, sharp, convincing, articulate, authoritative, and direct tone', value: 'clear_sharp', dosha: 'PITTA' },
      { label: 'Slow, melodious, deep, steady, soothing voice; speaks thoughtfully and sparingly', value: 'slow_melodious', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q21',
    num: 21,
    section: 'Kriya Sharira (Physiological Functions)',
    title: 'Pace of Walking & Physical Movement',
    type: 'radio',
    options: [
      { label: 'Fast, brisk, light-footed, hurried, frequently changes pace', value: 'fast_hurried', dosha: 'VATA' },
      { label: 'Purposeful, decisive, medium pace with steady and determined stride', value: 'purposeful_decisive', dosha: 'PITTA' },
      { label: 'Graceful, slow, methodical, steady and relaxed gait', value: 'slow_steady', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q22',
    num: 22,
    section: 'Kriya Sharira (Physiological Functions)',
    title: 'Immunity & Resistance to Seasonal Illnesses (Vyadhikshamatva)',
    type: 'radio',
    options: [
      { label: 'Variable immunity; catches seasonal colds, joint stiffness, and dry coughs easily', value: 'variable_immunity', dosha: 'VATA' },
      { label: 'Moderate immunity; susceptible to skin rashes, fevers, eye infections, or inflammation', value: 'moderate_inflammation', dosha: 'PITTA' },
      { label: 'High, robust immunity; rarely falls sick, but prone to congestion, sinus and mucus', value: 'high_robust', dosha: 'KAPHA' },
    ],
  },

  // SECTION 4: MANASA PRAKRITI (Mind, Mental & Emotional Traits)
  {
    id: 'q23',
    num: 23,
    section: 'Manasa Prakriti (Mental & Emotional Profile)',
    title: 'Learning Speed & Memory Retention Pattern',
    type: 'radio',
    options: [
      { label: 'Grasps concepts quickly but forgets easily; active short-term, variable long-term', value: 'quick_forgetful', dosha: 'VATA' },
      { label: 'Learns systematically and retains well; sharp analytical and critical intellect', value: 'sharp_analytical', dosha: 'PITTA' },
      { label: 'Takes time to absorb new information, but once learned, remembers permanently', value: 'slow_permanent', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q24',
    num: 24,
    section: 'Manasa Prakriti (Mental & Emotional Profile)',
    title: 'Stress Response & Emotional Reactivity',
    type: 'radio',
    options: [
      { label: 'Anxiety, nervousness, overthinking, worry, fear, and feeling overwhelmed', value: 'anxiety_worry', dosha: 'VATA' },
      { label: 'Irritation, frustration, anger, impatience, critical thoughts, or confrontation', value: 'anger_impatience', dosha: 'PITTA' },
      { label: 'Withdrawal, emotional calm, stubbornness, procrastination, or complacency', value: 'calm_stubborn', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q25',
    num: 25,
    section: 'Manasa Prakriti (Mental & Emotional Profile)',
    title: 'Decision-Making Style & Adaptability',
    type: 'radio',
    options: [
      { label: 'Indecisive, vacillating, constantly second-guessing choices; enjoys spontaneity', value: 'hesitant_spontaneous', dosha: 'VATA' },
      { label: 'Decisive, quick, firm, confident, and goal-oriented', value: 'firm_decisive', dosha: 'PITTA' },
      { label: 'Slow, cautious, prefers consensus, dislikes sudden changes in plans', value: 'slow_cautious', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q26',
    num: 26,
    section: 'Manasa Prakriti (Mental & Emotional Profile)',
    title: 'Financial Attitude & Spending Behavior',
    type: 'radio',
    options: [
      { label: 'Spontaneous spender; buys impulsively on small novelties, money moves quickly', value: 'spontaneous_spends', dosha: 'VATA' },
      { label: 'Calculated spender; invests in quality, prestige, tech gadgets, or luxury goods', value: 'calculated_quality', dosha: 'PITTA' },
      { label: 'Natural accumulator; cautious saver, spends conservatively and dislikes wasting money', value: 'saver_frugal', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q27',
    num: 27,
    section: 'Manasa Prakriti (Mental & Emotional Profile)',
    title: 'Interpersonal Relationships & Social Habits',
    type: 'radio',
    options: [
      { label: 'Makes friends rapidly, talks enthusiastically, but social circle fluctuates often', value: 'broad_fluctuating', dosha: 'VATA' },
      { label: 'Selective, values intellectual peer groups, takes leadership roles naturally', value: 'selective_leader', dosha: 'PITTA' },
      { label: 'Loyal, nurturing, steadfast, maintains lifelong friendships and cherishes family bonds', value: 'loyal_longlasting', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q28',
    num: 28,
    section: 'Manasa Prakriti (Mental & Emotional Profile)',
    title: 'Preferred Work Environment & Productivity Rhythm',
    type: 'radio',
    options: [
      { label: 'Dynamic, creative, unstructured, thrives on brainstorming multiple ideas at once', value: 'creative_dynamic', dosha: 'VATA' },
      { label: 'Target-driven, structured, competitive, organized with clear milestones', value: 'target_organized', dosha: 'PITTA' },
      { label: 'Steady, predictable, collaborative, comfortable with long-term iterative projects', value: 'steady_methodical', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q29',
    num: 29,
    section: 'Manasa Prakriti (Mental & Emotional Profile)',
    title: 'Reaction to Sudden Changes or Surprises',
    type: 'radio',
    options: [
      { label: 'Becomes nervous, hyperactive, or anxious before adapting', value: 'nervous_restless', dosha: 'VATA' },
      { label: 'Seeks immediate control or solution; frustrated if plans are disrupted', value: 'seeks_control', dosha: 'PITTA' },
      { label: 'Takes time to process; emotionally stable but prefers familiar surroundings', value: 'patient_inertial', dosha: 'KAPHA' },
    ],
  },
  {
    id: 'q30',
    num: 30,
    section: 'Manasa Prakriti (Mental & Emotional Profile)',
    title: 'General Sense of Wellbeing & Vitality (Ojas)',
    type: 'radio',
    options: [
      { label: 'Fluctuating vitality; needs regular grounding routines to maintain mental peace', value: 'fluctuating_vitality', dosha: 'VATA' },
      { label: 'Intense energy; driven by ambitions, needs cooling moderation to avoid burnout', value: 'intense_drive', dosha: 'PITTA' },
      { label: 'Deep internal reservoir of calm strength and peace; needs active stimulation', value: 'deep_calm', dosha: 'KAPHA' },
    ],
  },
];
