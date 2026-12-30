import React, { useState, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../../store';
import { setSearchQuery } from '../../store/slices/recipeSlice';
import type { WomensHealthStage } from '../../types';
import { WOMENS_HEALTH_JOURNEYS, type JourneyMealItem } from '../../data/womensHealthData';
import { WOMENS_DIET_PLANS, type StageDietPlanStructure } from '../../data/womensDietPlanData';
import { exportDietPlanToPdf } from '../../utils/dietPlanPdfExport';
import {
  Utensils,
  Flame,
  Wheat,
  Activity,
  CheckCircle2,
  RefreshCw,
  Clock,
  Sparkles,
  ShieldCheck,
  Filter,
  Calendar,
  CalendarDays,
  Download,
  AlertCircle,
  Leaf,
  LayoutGrid,
  Ban,
  RotateCcw,
  BookOpen,
} from 'lucide-react';

type MealConsumptionStatus = 'NOT_TRACKED' | 'CONSUMED' | 'SKIPPED_MEAL';

interface TrackedMealSlot {
  slotKey: string;
  type: 'Breakfast' | 'Mid-Morning' | 'Lunch' | 'Evening Snack' | 'Dinner';
  title: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
}

interface SwappingTarget {
  mealType: string;
  slotKey: string;
  horizon: 'day' | 'week' | 'month';
}

const SLOT_MACRO_WEIGHTS: Record<TrackedMealSlot['type'], number> = {
  Breakfast: 0.22,
  'Mid-Morning': 0.08,
  Lunch: 0.34,
  'Evening Snack': 0.11,
  Dinner: 0.25,
};

const toEmojiSlot = (t: TrackedMealSlot['type']): 'breakfast' | 'lunch' | 'dinner' | 'elixir' | 'snack' =>
  t === 'Breakfast'
    ? 'breakfast'
    : t === 'Mid-Morning'
      ? 'elixir'
      : t === 'Lunch'
        ? 'lunch'
        : t === 'Evening Snack'
          ? 'snack'
          : 'dinner';

const round1 = (val: number) => Math.round(val * 10) / 10;

interface WomensMealPlannerProps {
  currentStage: WomensHealthStage;
  dietaryPreference?: string;
  medicalPlan?: any;
}

// Healthy swap alternatives for Indian meals
const MEAL_SWAP_ALTERNATIVES: Record<string, JourneyMealItem[]> = {
  Breakfast: [
    {
      type: 'Breakfast',
      title: 'Sprouted Methi & Moong Chilla with Fresh Pudina Chutney',
      servingSize: '2 chillas (160g)',
      calories: 225,
      proteinG: 12.0,
      carbsG: 30.0,
      fatG: 4.5,
      fiberG: 7.2,
      keyNutrientHighlights: 'Protein: 12g, Low GI, Folate: 80mcg',
      dietarySuitability: ['Vegetarian', 'Vegan', 'Lactose-Free'],
      whyRecommended: 'Low glycemic start with sustained plant protein and blood sugar stability.',
      ayurvedicNote: 'Deepana (kindles Agni) and reduces Kapha sluggishness.',
    },
    {
      type: 'Breakfast',
      title: 'Steamed Vegetable Idlis (3 pcs) with Drumstick Sambhar',
      servingSize: '3 idlis + 1 bowl sambhar (200g)',
      calories: 260,
      proteinG: 9.0,
      carbsG: 48.0,
      fatG: 2.5,
      fiberG: 5.5,
      keyNutrientHighlights: 'Easily Digested, Fermented Probiotics, Iron: 2.1mg',
      dietarySuitability: ['Vegetarian', 'Vegan', 'Lactose-Free'],
      whyRecommended: 'Fermented batter is gentle on maternal and menstrual digestion.',
      ayurvedicNote: 'Laghu (light) and Sattvic; promotes easy downward movement.',
    },
    {
      type: 'Breakfast',
      title: 'Two Scrambled Organic Eggs with Spinach & 1 Multi-Grain Toast',
      servingSize: '1 plate (180g)',
      calories: 275,
      proteinG: 16.0,
      carbsG: 22.0,
      fatG: 12.0,
      fiberG: 3.5,
      keyNutrientHighlights: 'Choline: 250mg, Vitamin B12: 1.2mcg, High Bioavailable Protein',
      dietarySuitability: ['Eggetarian', 'Non-Vegetarian', 'Lactose-Free'],
      whyRecommended: 'Excellent bioavailable choline and B12 essential for fetal brain and neuro-recovery.',
      ayurvedicNote: 'Balya and Brimhana (strengthens deep tissues); pair with black pepper.',
    },
  ],
  'Mid-Morning': [
    {
      type: 'Mid-Morning',
      title: 'Amla (Indian Gooseberry) Juice & Handful of Soaked Walnuts',
      servingSize: '1 glass juice (150ml) + 4 walnut halves (15g)',
      calories: 120,
      proteinG: 2.5,
      carbsG: 10.0,
      fatG: 9.0,
      fiberG: 2.5,
      keyNutrientHighlights: 'Vitamin C: 120mg, Plant Omega-3 ALA: 1.5g',
      dietarySuitability: ['Vegetarian', 'Vegan', 'Lactose-Free'],
      whyRecommended: 'Concentrated natural Vitamin C primes the gut for optimal non-heme iron absorption at lunch.',
      ayurvedicNote: 'Rasayana (rejuvenator) and Tridosha-shamaka.',
    },
    {
      type: 'Mid-Morning',
      title: 'Tender Coconut Water with 1 tsp Soaked Sabja (Sweet Basil) Seeds',
      servingSize: '1 glass (220ml)',
      calories: 70,
      proteinG: 1.5,
      carbsG: 12.0,
      fatG: 0.8,
      fiberG: 3.0,
      keyNutrientHighlights: 'Potassium: 400mg, Electrolyte Balance, High Soluble Fiber',
      dietarySuitability: ['Vegetarian', 'Vegan', 'Lactose-Free'],
      whyRecommended: 'Rapid hydration and natural electrolytes to soothe bloating and water retention.',
      ayurvedicNote: 'Sheeta (cooling) Virya, calms aggravated Pitta and burning sensation.',
    },
  ],
  Lunch: [
    {
      type: 'Lunch',
      title: 'Steamed Fish Curry (Pomfret/Rohu) with Brown Rice & Raw Papaya Salad',
      servingSize: '1 fillet (120g) + 1 cup rice (150g)',
      calories: 410,
      proteinG: 26.0,
      carbsG: 45.0,
      fatG: 9.5,
      fiberG: 4.0,
      keyNutrientHighlights: 'EPA+DHA Omega-3: 850mg, Vitamin B12: 2.4mcg, Complete Protein: 26g',
      dietarySuitability: ['Non-Vegetarian', 'Lactose-Free'],
      whyRecommended: 'Marine omega-3 fatty acids strongly suppress inflammatory prostaglandins in dysmenorrhea and PCOS.',
      ayurvedicNote: 'Matsya (fish) increases Agni and strengthens Rakta-Mamsa Dhatus.',
    },
    {
      type: 'Lunch',
      title: 'Kala Chana (Black Chickpea) Masala with 2 Jowar Rotis & Cucumber Salad',
      servingSize: '1 katori chana (160g) + 2 jowar rotis (80g)',
      calories: 395,
      proteinG: 15.0,
      carbsG: 62.0,
      fatG: 6.5,
      fiberG: 11.5,
      keyNutrientHighlights: 'High Fibre: 11.5g, Iron: 4.8mg, Magnesium: 95mg',
      dietarySuitability: ['Vegetarian', 'Vegan', 'Lactose-Free'],
      whyRecommended: 'Extremely high in resistant starch and prebiotic fibre for hormone clearance in the gut.',
      ayurvedicNote: 'Kashaya (astringent) taste clears sluggish Kapha and balances Pitta.',
    },
  ],
  'Evening Snack': [
    {
      type: 'Evening Snack',
      title: 'Sprouted Horsegram (Kulattha) Salad with Pomegranate & Lemon',
      servingSize: '1 bowl (120g)',
      calories: 140,
      proteinG: 8.0,
      carbsG: 22.0,
      fatG: 1.5,
      fiberG: 5.5,
      keyNutrientHighlights: 'Iron: 3.5mg, Protein: 8g, Vitamin C: 25mg',
      dietarySuitability: ['Vegetarian', 'Vegan', 'Lactose-Free'],
      whyRecommended: 'Horsegram is exceptionally high in bioavailable iron and traditional pelvic circulation support.',
      ayurvedicNote: 'Supreme Medohara (fat-metabolizing) and Artava-clearing pulse in Charaka Samhita.',
    },
    {
      type: 'Evening Snack',
      title: 'Steamed Edamame / Boiled Green Peas with Chaat Masala & Lemon',
      servingSize: '1 bowl (130g)',
      calories: 150,
      proteinG: 11.0,
      carbsG: 14.0,
      fatG: 5.0,
      fiberG: 5.0,
      keyNutrientHighlights: 'Isoflavones: 35mg, Folate: 180mcg, Protein: 11g',
      dietarySuitability: ['Vegetarian', 'Vegan', 'Lactose-Free'],
      whyRecommended: 'Natural phytoestrogens provide gentle endocrine receptivity support during menopause transitions.',
      ayurvedicNote: 'Madhura-Kashaya; balances Pitta and Vata.',
    },
  ],
  Dinner: [
    {
      type: 'Dinner',
      title: 'Palak Paneer with 2 Whole Wheat Phulkas & Steamed Carrots',
      servingSize: '1 katori paneer (150g) + 2 phulkas',
      calories: 380,
      proteinG: 16.5,
      carbsG: 40.0,
      fatG: 14.0,
      fiberG: 5.8,
      keyNutrientHighlights: 'Calcium: 380mg, Protein: 16.5g, Folate: 120mcg',
      dietarySuitability: ['Vegetarian'],
      whyRecommended: 'Dense calcium and nocturnal protein synthesis for bone mineral support.',
      ayurvedicNote: 'Brimhana (tissue nourishing); best cooked with cumin and hing to ensure easy digestion.',
    },
    {
      type: 'Dinner',
      title: 'Clear Chicken & Bottle Gourd Broth with Boiled Rice & Turmeric',
      servingSize: '1 large bowl broth (250ml) + 1/2 cup rice',
      calories: 310,
      proteinG: 22.0,
      carbsG: 32.0,
      fatG: 6.0,
      fiberG: 2.5,
      keyNutrientHighlights: 'Easily Absorbed Collagen, Zinc: 3.8mg, Iron: 2.5mg',
      dietarySuitability: ['Non-Vegetarian', 'Lactose-Free'],
      whyRecommended: 'Ultra-light animal protein and collagen to repair postpartum perineal or surgical incisions.',
      ayurvedicNote: 'Mamsa Rasa (meat soup) is classical Ayurvedic nutrition for deep convalescence and tissue loss.',
    },
  ],
};

// Adapts meal descriptions comprehensively according to user-selected dietary filter
const adaptMealForDiet = (
  mealText: string,
  diet: string,
  mealType?: string
): string => {
  if (!mealText) return '';
  if (diet === 'All') return mealText;

  let adapted = mealText;
  const lower = adapted.toLowerCase();
  const slot = (mealType || '').toLowerCase();

  if (diet === 'Vegetarian') {
    adapted = adapted
      .replace(/Steamed Fish Curry \(Pomfret\/Rohu\)|Steamed Fish Curry \(Omega-3\)|Steamed Fish \(Rohu\/Pomfret\) Curry/gi, 'Paneer & Herb Curry')
      .replace(/Clear Country Chicken Broth|Clear Chicken & Bottle Gourd Broth/gi, 'Warm Moong Dal & Bottle Gourd Broth')
      .replace(/Two Scrambled Organic Eggs/gi, 'Spiced Paneer & Spinach Scramble')
      .replace(/Herb-Grilled Chicken Tikka/gi, 'Steamed Tofu / Paneer Tikka')
      .replace(/\s*\+\s*\d+\s*(Farm-Boiled Egg|Boiled Farm Eggs|Scrambled Farm Eggs|Boiled Egg Whites?)/gi, '');
    return adapted;
  }

  if (diet === 'Vegan' || diet === 'Lactose-Free') {
    adapted = adapted
      .replace(/Pure Cow Ghee|A2 Cow Ghee|A2 Ghee|Cow Ghee|Desi Ghee|Pure Ghee|1 tsp Ghee|with Ghee|Ghee/gi, 'cold-pressed sesame oil')
      .replace(/Turmeric Spiced Milk|Warm Cardamom Milk|A2 Cow Milk|Cow Milk|Whole Milk|Milk/gi, 'warm almond milk')
      .replace(/Tofu\s*\/\s*Paneer|Paneer/gi, 'Organic Tofu')
      .replace(/Low-Fat Curd|Fresh Curd|Curd|Yogurt|Buttermilk|Mor Kuzhambu|Chaas/gi, 'probiotic coconut yogurt');
    if (diet === 'Vegan') {
      adapted = adapted
        .replace(/Organic Honey|Raw Honey|Honey/gi, 'pure date syrup')
        .replace(/Two Scrambled Organic Eggs/gi, 'Spiced Tofu & Spinach Scramble')
        .replace(/Steamed Fish Curry \(Pomfret\/Rohu\)|Steamed Fish Curry \(Omega-3\)/gi, 'Organic Tofu & Herb Curry')
        .replace(/Clear Country Chicken Broth|Clear Chicken & Bottle Gourd Broth/gi, 'Warm Moong Dal & Bottle Gourd Broth');
    }
    return adapted;
  }

  if (diet === 'Eggetarian') {
    if (lower.includes('egg')) return adapted;
    if (/tofu\s*\/\s*paneer\s*tikka|paneer\s*tikka/i.test(adapted)) {
      return adapted.replace(/(Steamed\s*)?(Tofu\s*\/\s*Paneer|Paneer)\s*Tikka/i, 'Herb-Grilled Egg & Veggie Skillet');
    }
    if (slot.includes('breakfast') || /porridge|chilla|idli|poha|dalia|upma|dosa|oats|toast/i.test(adapted)) {
      return `${adapted} + 2 Boiled Farm Eggs`;
    }
    if (slot.includes('lunch') || slot.includes('dinner')) {
      return `${adapted} + 2 Boiled Egg Whites`;
    }
    if (slot.includes('snack') && /chana|makhana|sprout|chaat/i.test(adapted)) {
      return `${adapted} + 1 Boiled Egg White`;
    }
    return adapted;
  }

  if (diet === 'Non-Vegetarian') {
    if (/chicken|fish|pomfret|rohu|egg|mamsa/i.test(adapted)) return adapted;
    if (/tofu\s*\/\s*paneer\s*tikka|paneer\s*tikka/i.test(adapted)) {
      return adapted.replace(/(Steamed\s*)?(Tofu\s*\/\s*Paneer|Paneer)\s*Tikka/i, 'Herb-Grilled Chicken Tikka');
    }
    if (/tofu\s*\/\s*paneer\s*curry|paneer\s*curry/i.test(adapted)) {
      return adapted.replace(/(Tofu\s*\/\s*Paneer|Paneer)\s*Curry/i, 'Steamed Fish (Rohu/Pomfret) Curry');
    }
    if (/moong dal soup|masoor dal soup|vegetable stew|lauki-chana dal curry/i.test(adapted)) {
      return adapted.replace(/Light\s*Masoor Dal Soup|Moong Dal Soup|Comforting Moong & Turmeric Vegetable Stew|Vegetable Stew|Mild Lauki-Chana Dal Curry/i, 'Clear Country Chicken & Herb Broth');
    }
    if (/khichdi/i.test(adapted)) {
      return adapted.replace(/(Palak\s*|Yellow\s*|Ancient\s*Barley\s*\(Jav\)\s*&\s*Mixed\s*Vegetable\s*|Wholesome\s*|Soft\s*|Comforting\s*)?(Moong\s*Dal\s*(&\s*Rice\s*|&\s*Bottle Gourd\s*\(Lauki\)\s*)?)?Khichdi/i, 'Chicken & Moong Khichdi (Bone-Broth Style)');
    }
    if (/palak moong dal|moong dal|chana|rajma|sambhar|curry/i.test(adapted)) {
      if (slot.includes('lunch') || slot.includes('dinner')) {
        return `${adapted.replace(/Palak Moong Dal/i, 'Steamed Fish (Omega-3) & Spinach Curry')} (with Lean Protein)`;
      }
    }
    if (slot.includes('breakfast') || /porridge|dalia|poha|upma|chilla|dosa|idli|oats|toast/i.test(adapted)) {
      return `${adapted} + 2 Scrambled Farm Eggs`;
    }
    if (slot.includes('lunch') || slot.includes('dinner')) {
      return `${adapted} + Grilled Country Chicken / Steamed Fish (100g)`;
    }
    if (slot.includes('snack') && /milk|chana|chaat|sprout|makhana/i.test(adapted)) {
      return `${adapted} + 1 Boiled Egg White & Black Pepper`;
    }
    return adapted;
  }

  return adapted;
};

const adjustMacrosForDiet = (
  base: { calories: number; proteinG: number; carbsG: number; fatG: number; fiberG: number },
  originalTitle: string,
  diet: string,
  mealType: string
) => {
  const adaptedTitle = adaptMealForDiet(originalTitle, diet, mealType);
  const changed = adaptedTitle !== originalTitle;
  const slot = mealType.toLowerCase();

  if (!changed || diet === 'All' || diet === 'Vegetarian') {
    return {
      calories: base.calories,
      proteinG: base.proteinG,
      carbsG: base.carbsG,
      fatG: base.fatG,
      fiberG: base.fiberG,
    };
  }

  if (diet === 'Non-Vegetarian') {
    const isMainMeal = slot.includes('lunch') || slot.includes('dinner');
    const isBreakfast = slot.includes('breakfast');
    return {
      calories: Math.round(base.calories + (isMainMeal ? 55 : isBreakfast ? 70 : 35)),
      proteinG: round1(base.proteinG + (isMainMeal ? 11.5 : isBreakfast ? 6.5 : 4.0)),
      carbsG: round1(Math.max(4, base.carbsG - (isMainMeal ? 5.0 : 0))),
      fatG: round1(base.fatG + (isMainMeal ? 2.5 : 3.5)),
      fiberG: base.fiberG,
    };
  }

  if (diet === 'Eggetarian') {
    const isSnack = slot.includes('snack') || slot.includes('mid');
    return {
      calories: Math.round(base.calories + (isSnack ? 25 : 70)),
      proteinG: round1(base.proteinG + (isSnack ? 3.5 : 6.5)),
      carbsG: base.carbsG,
      fatG: round1(base.fatG + (isSnack ? 0.5 : 4.0)),
      fiberG: base.fiberG,
    };
  }

  if (diet === 'Vegan' || diet === 'Lactose-Free') {
    return {
      calories: Math.max(0, Math.round(base.calories - 10)),
      proteinG: base.proteinG,
      carbsG: base.carbsG,
      fatG: round1(Math.max(0.5, base.fatG - 1.5)),
      fiberG: round1(base.fiberG + 0.5),
    };
  }

  return base;
};

interface AllergyFlags {
  hasDairyAllergy: boolean;
  hasGlutenAllergy: boolean;
  hasPeanutOrNutAllergy: boolean;
}

function applyAllergyAndDietAdaptation(
  title: string,
  dietFilter: string,
  mealType: string,
  allergyFlags: AllergyFlags
): { title: string; effectiveDiet: string } {
  const effectiveDiet =
    allergyFlags.hasDairyAllergy && (dietFilter === 'All' || dietFilter === 'Vegetarian')
      ? 'Lactose-Free'
      : dietFilter;
  let safeTitle = adaptMealForDiet(title, effectiveDiet, mealType);
  if (allergyFlags.hasGlutenAllergy) {
    safeTitle = safeTitle
      .replace(/Whole Wheat Phulkas|Whole Wheat Rotis|Whole Wheat Roti|Chapati|Multi-Grain Toast|Wheat/gi, 'Gluten-Free Jowar/Millet Roti')
      .replace(/Oats|Oatmeal/gi, 'Certified GF Oats / Quinoa');
  }
  if (allergyFlags.hasPeanutOrNutAllergy) {
    safeTitle = safeTitle
      .replace(/\b(soaked almonds|almonds|walnuts|walnut|peanuts|peanut|cashew)\b/gi, 'roasted pumpkin & sunflower seeds');
  }
  return { title: safeTitle, effectiveDiet };
}

function buildDaySlots(
  prefix: string,
  day: {
    dayNumber: number;
    breakfast: string;
    dailyMorningElixir: string;
    lunch: string;
    snack: string;
    dinner: string;
    targetCalories: number;
    proteinG: number;
  },
  slotSwaps: Record<string, JourneyMealItem>,
  dietFilter: string,
  calorieScale = 1,
  allergyFlags: AllergyFlags = { hasDairyAllergy: false, hasGlutenAllergy: false, hasPeanutOrNutAllergy: false }
): TrackedMealSlot[] {
  const dayCarbs = round1((day.targetCalories * 0.54) / 4);
  const dayFat = round1((day.targetCalories * 0.25) / 9);
  const dayFiber = round1(Math.max(26, (day.targetCalories / 1000) * 16));

  const baseSlots: Array<{ type: TrackedMealSlot['type']; title: string }> = [
    { type: 'Breakfast', title: day.breakfast },
    { type: 'Mid-Morning', title: day.dailyMorningElixir },
    { type: 'Lunch', title: day.lunch },
    { type: 'Evening Snack', title: day.snack },
    { type: 'Dinner', title: day.dinner },
  ];

  return baseSlots.map(({ type, title }) => {
    const slotKey = `${prefix}-${day.dayNumber}-${type}`;
    const swapped = slotSwaps[slotKey];
    if (swapped) {
      const { title: safeTitle, effectiveDiet } = applyAllergyAndDietAdaptation(swapped.title, dietFilter, type, allergyFlags);
      const adjusted = adjustMacrosForDiet(swapped, swapped.title, effectiveDiet, type);
      return {
        slotKey,
        type,
        title: safeTitle,
        calories: Math.round(adjusted.calories * calorieScale),
        proteinG: round1(adjusted.proteinG * calorieScale),
        carbsG: round1(adjusted.carbsG * calorieScale),
        fatG: round1(adjusted.fatG * calorieScale),
        fiberG: round1(adjusted.fiberG * calorieScale),
      };
    }
    const w = SLOT_MACRO_WEIGHTS[type];
    const baseMacros = {
      calories: Math.round(day.targetCalories * w),
      proteinG: round1(day.proteinG * w),
      carbsG: round1(dayCarbs * w),
      fatG: round1(dayFat * w),
      fiberG: round1(dayFiber * w),
    };
    const { title: safeTitle, effectiveDiet } = applyAllergyAndDietAdaptation(title, dietFilter, type, allergyFlags);
    const adjusted = adjustMacrosForDiet(baseMacros, title, effectiveDiet, type);
    return {
      slotKey,
      type,
      title: safeTitle,
      calories: Math.round(adjusted.calories * calorieScale),
      proteinG: round1(adjusted.proteinG * calorieScale),
      carbsG: round1(adjusted.carbsG * calorieScale),
      fatG: round1(adjusted.fatG * calorieScale),
      fiberG: round1(adjusted.fiberG * calorieScale),
    };
  });
}

function computeNutritionSummary(
  slots: Array<{
    slotKey: string;
    calories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
    fiberG: number;
  }>,
  statuses: Record<string, MealConsumptionStatus>,
  emptyMessage: string
) {
  const planned = { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 };
  const consumed = { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 };
  let mealsConsumed = 0;
  let mealsSkipped = 0;
  let mealsPending = 0;

  slots.forEach((slot) => {
    planned.calories += slot.calories || 0;
    planned.protein += slot.proteinG || 0;
    planned.carbs += slot.carbsG || 0;
    planned.fat += slot.fatG || 0;
    planned.fiber += slot.fiberG || 0;

    const status = statuses[slot.slotKey] || 'NOT_TRACKED';
    if (status === 'CONSUMED') {
      mealsConsumed++;
      consumed.calories += slot.calories || 0;
      consumed.protein += slot.proteinG || 0;
      consumed.carbs += slot.carbsG || 0;
      consumed.fat += slot.fatG || 0;
      consumed.fiber += slot.fiberG || 0;
    } else if (status === 'SKIPPED_MEAL') {
      mealsSkipped++;
    } else {
      mealsPending++;
    }
  });

  const pRounded = {
    calories: round1(planned.calories),
    protein: round1(planned.protein),
    carbs: round1(planned.carbs),
    fat: round1(planned.fat),
    fiber: round1(planned.fiber),
  };
  const cRounded = {
    calories: round1(consumed.calories),
    protein: round1(consumed.protein),
    carbs: round1(consumed.carbs),
    fat: round1(consumed.fat),
    fiber: round1(consumed.fiber),
  };
  const remaining = {
    calories: Math.max(0, round1(pRounded.calories - cRounded.calories)),
    protein: Math.max(0, round1(pRounded.protein - cRounded.protein)),
    carbs: Math.max(0, round1(pRounded.carbs - cRounded.carbs)),
    fat: Math.max(0, round1(pRounded.fat - cRounded.fat)),
    fiber: Math.max(0, round1(pRounded.fiber - cRounded.fiber)),
  };
  const pct = {
    calories: Math.min(100, round1((cRounded.calories / Math.max(1, pRounded.calories)) * 100)),
    protein: Math.min(100, round1((cRounded.protein / Math.max(1, pRounded.protein)) * 100)),
    carbs: Math.min(100, round1((cRounded.carbs / Math.max(1, pRounded.carbs)) * 100)),
    fat: Math.min(100, round1((cRounded.fat / Math.max(1, pRounded.fat)) * 100)),
    fiber: Math.min(100, round1((cRounded.fiber / Math.max(1, pRounded.fiber)) * 100)),
  };

  const totalMeals = slots.length;
  const trackedCount = mealsConsumed + mealsSkipped;
  let friendlyMessage = emptyMessage;
  if (trackedCount > 0) {
    if (trackedCount === totalMeals) {
      friendlyMessage =
        mealsSkipped === 0
          ? `All ${totalMeals} meals confirmed as consumed!`
          : `Verified (${mealsConsumed} consumed, ${mealsSkipped} skipped).`;
    } else {
      friendlyMessage = `${mealsConsumed} consumed, ${mealsSkipped} skipped, ${mealsPending} pending.`;
    }
  }

  return {
    planned: pRounded,
    consumed: cRounded,
    remaining,
    pct,
    totalMeals,
    mealsConsumed,
    mealsSkipped,
    mealsPending,
    friendlyMessage,
  };
}

// Meal emoji selector for visual diet chart (matching Image 2)
const getMealEmoji = (
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'elixir' | 'snack',
  title: string
) => {
  const t = (title || '').toLowerCase();
  if (mealType === 'breakfast') {
    if (t.includes('porridge') || t.includes('oats') || t.includes('dalia') || t.includes('ragi')) return '🥣';
    if (t.includes('chilla') || t.includes('dosa') || t.includes('pancake')) return '🥞';
    if (t.includes('egg')) return '🍳';
    if (t.includes('toast') || t.includes('bread')) return '🍞';
    if (t.includes('idli')) return '⚪';
    if (t.includes('poha')) return '🥗';
    return '🥣';
  }
  if (mealType === 'lunch') {
    if (t.includes('khichdi') || t.includes('rice') || t.includes('pulao')) return '🍲';
    if (t.includes('curry') || t.includes('dal') || t.includes('chana') || t.includes('sambhar')) return '🍛';
    if (t.includes('salad') || t.includes('sprout')) return '🥗';
    if (t.includes('fish') || t.includes('chicken')) return '🍗';
    return '🍲';
  }
  if (mealType === 'dinner') {
    if (t.includes('soup') || t.includes('broth')) return '🍜';
    if (t.includes('stew') || t.includes('khichdi')) return '🍲';
    if (t.includes('roti') || t.includes('phulka') || t.includes('bajra') || t.includes('jowar')) return '🫓';
    return '🥘';
  }
  if (mealType === 'snack') {
    if (t.includes('pomegranate') || t.includes('apple') || t.includes('fruit')) return '🍎';
    if (t.includes('makhana') || t.includes('walnut') || t.includes('almond') || t.includes('seed')) return '🥜';
    return '🥗';
  }
  // elixir
  if (t.includes('coconut')) return '🥥';
  if (t.includes('lemon') || t.includes('amla')) return '🍋';
  if (t.includes('milk') || t.includes('turmeric')) return '🥛';
  if (t.includes('raisin') || t.includes('munakka')) return '🍇';
  return '🍵';
};

const mapMealTypeToEmojiCategory = (
  mealType: string
): 'breakfast' | 'lunch' | 'dinner' | 'elixir' | 'snack' => {
  const lower = mealType.toLowerCase();
  if (lower.includes('breakfast')) return 'breakfast';
  if (lower.includes('mid-morning')) return 'elixir';
  if (lower.includes('lunch')) return 'lunch';
  if (lower.includes('snack')) return 'snack';
  return 'dinner';
};

export const WomensMealPlanner: React.FC<WomensMealPlannerProps> = ({
  currentStage,
  dietaryPreference = 'All',
  medicalPlan,
}) => {
  const { user, profile } = useSelector((state: RootState) => state.auth);
  const { profileData } = useSelector((state: RootState) => state.womensHealth);

  const journey = WOMENS_HEALTH_JOURNEYS[currentStage] || WOMENS_HEALTH_JOURNEYS.MENSTRUATION;
  const stagePlan: StageDietPlanStructure = WOMENS_DIET_PLANS[currentStage] || WOMENS_DIET_PLANS.MENSTRUATION;

  // Compute personalized target calories & scale factor from user's height, weight, age, activity, or backend medicalPlan
  const dispatch = useDispatch();
  const handleViewRecipe = (
    dishTitle: string,
    meta?: {
      mealType?: string;
      calories?: number;
      proteinG?: number;
      carbsG?: number;
      fatG?: number;
      description?: string;
      servingSize?: string;
    }
  ) => {
    const cleanTitle = dishTitle.replace(/\s*\(.*?\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
    const ingredients = cleanTitle
      .split(/\s*(?:with|&|,|\+|\/|and)\s*/i)
      .map((s) => s.trim())
      .filter((s) => s.length > 2)
      .slice(0, 6);
    const fallbackRecipe = {
      id: 9900 + (cleanTitle.length % 900),
      title: dishTitle,
      description:
        meta?.description ||
        `Personalized ${currentStage.toLowerCase()} wellness dish (${meta?.servingSize || '1 serving'}) prepared fresh for balanced nourishment.`,
      mealType: (meta?.mealType || 'BREAKFAST').toUpperCase().replace(/[\s-]+/g, '_'),
      suitableDosha: 'TRIDOSHA',
      suitableSeason: 'VASANTA',
      prepTimeMins: 15,
      costPerServingInr: 45,
      calories: Math.round(meta?.calories || 260),
      proteinGrams: Number((meta?.proteinG || 8.5).toFixed(1)),
      carbsGrams: Number((meta?.carbsG || 36.0).toFixed(1)),
      fatGrams: Number((meta?.fatG || 6.5).toFixed(1)),
      ironMg: 2.5,
      keyIngredients: ingredients.length > 0 ? ingredients : [cleanTitle],
      instructions: `1. Measure fresh ingredients for ${cleanTitle} (${meta?.servingSize || '1 standard serving'}).\n2. Cook or soak gently using mild digestive spices (cumin, ginger, or cardamom) without overheating.\n3. Serve fresh and warm according to your ${currentStage.toLowerCase()} meal plan.`,
      suitableDiseaseConditions: `${currentStage} Support`,
      suitableWomensHealthStage: currentStage,
    };
    dispatch(setSearchQuery(cleanTitle));
    sessionStorage.setItem('ayurwell_recipe_search', cleanTitle);
    sessionStorage.setItem('ayurwell_recipe_open_modal', 'true');
    sessionStorage.setItem('ayurwell_recipe_fallback', JSON.stringify(fallbackRecipe));
    window.dispatchEvent(new CustomEvent('navigate-tab', { detail: 'recipes' }));
  };

  const userWeight = Number(profileData?.weightKg || profile?.weightKg || 56);
  const userHeight = Number(profileData?.heightCm || profile?.heightCm || 162);
  const userAge = Number(profileData?.age || profile?.age || 26);
  const userActivity = String(profileData?.activityLevel || profile?.activityLevel || 'Moderately Active').toLowerCase();
  const actFactor = userActivity.includes('sedentary')
    ? 1.2
    : userActivity.includes('very')
      ? 1.725
      : userActivity.includes('moderate')
        ? 1.55
        : 1.375;

  const baseMealsTotalCalories = useMemo(
    () => Math.max(800, journey.sampleMeals.reduce((acc, m) => acc + m.calories, 0)),
    [journey.sampleMeals]
  );

  const personalizedTargetCalories = useMemo(() => {
    if (medicalPlan?.nutritionTargets?.targetCalories) {
      return Number(medicalPlan.nutritionTargets.targetCalories);
    }
    const ree = 10 * userWeight + 6.25 * userHeight - 5 * userAge - 161;
    let tdee = Math.round(ree * actFactor);
    if (currentStage === 'PREGNANCY') {
      const tri = Number(profileData?.pregnancyTrimester || profileData?.trimester || 1);
      if (tri >= 2) tdee += 350;
    } else if (currentStage === 'POSTPARTUM' && profileData?.isBreastfeeding !== false) {
      tdee += 550;
    }
    return Math.max(1200, tdee);
  }, [medicalPlan, userWeight, userHeight, userAge, actFactor, currentStage, profileData]);

  const calorieScale = useMemo(
    () => Math.max(0.75, Math.min(2.2, personalizedTargetCalories / baseMealsTotalCalories)),
    [personalizedTargetCalories, baseMealsTotalCalories]
  );

  const declaredAllergies = useMemo(() => {
    const raw = [
      ...(profileData?.allergies || []),
      ...(medicalPlan?.safetyReport?.excludedAllergensAndFoods || []),
    ];
    return raw.map((a: string) => a.toLowerCase());
  }, [profileData?.allergies, medicalPlan]);

  const hasDairyAllergy = declaredAllergies.some((a) => a.includes('dairy') || a.includes('milk') || a.includes('lactose'));
  const hasGlutenAllergy = declaredAllergies.some((a) => a.includes('gluten') || a.includes('wheat'));
  const hasPeanutOrNutAllergy = declaredAllergies.some((a) => a.includes('peanut') || a.includes('nut') || a.includes('almond') || a.includes('walnut'));

  // View state: day (5 meals), week (7 days), month (28 days / 4 weeks)
  const [timeHorizon, setTimeHorizon] = useState<'day' | 'week' | 'month'>('day');
  const [selectedWeekDayIdx, setSelectedWeekDayIdx] = useState<number>(0);
  const [selectedMonthDayNum, setSelectedMonthDayNum] = useState<number>(1);
  const [selectedMonthPhaseIdx, setSelectedMonthPhaseIdx] = useState<number>(0);
  const [weeklyViewMode, setWeeklyViewMode] = useState<'chart' | 'detail'>('chart');
  const [monthlyViewMode, setMonthlyViewMode] = useState<'chart' | 'detail' | 'phases'>('chart');
  const [selectedMonthWeekFilter, setSelectedMonthWeekFilter] = useState<number>(0);

  // State for meals (allow swapping, consuming, and skipping across Day, Week, and Month)
  const [currentMeals, setCurrentMeals] = useState<JourneyMealItem[]>(journey.sampleMeals);
  const [mealStatuses, setMealStatuses] = useState<Record<string, MealConsumptionStatus>>({});
  const [slotSwaps, setSlotSwaps] = useState<Record<string, JourneyMealItem>>({});
  const [activeDietFilter, setActiveDietFilter] = useState<string>(dietaryPreference || 'All');
  const [swappingTarget, setSwappingTarget] = useState<SwappingTarget | null>(null);
  const [highlightNutrients, setHighlightNutrients] = useState<boolean>(false);
  const nutritionBreakdownRef = React.useRef<HTMLDivElement | null>(null);

  // 28-Day Cyclical Calendar Data for Monthly Chart
  const monthly28Days = useMemo(() => {
    const days = [];
    const phases = stagePlan.monthlyPlan;
    for (let dayNum = 1; dayNum <= 28; dayNum++) {
      const weekIdx = Math.floor((dayNum - 1) / 7);
      const dayInWeek = ((dayNum - 1) % 7);
      const phase = phases[weekIdx] || phases[0];
      const baseDay = stagePlan.weeklyPlan[dayInWeek] || stagePlan.weeklyPlan[0];

      let breakfast = baseDay.breakfast;
      let lunch = baseDay.lunch;
      let dinner = baseDay.dinner;
      let elixir = baseDay.dailyMorningElixir;

      if (weekIdx === 1) { // Follicular
        breakfast = dayInWeek % 2 === 0 ? phase.sampleMenu.breakfast : baseDay.breakfast;
        lunch = dayInWeek % 2 === 1 ? phase.sampleMenu.lunch : baseDay.lunch;
      } else if (weekIdx === 2) { // Ovulatory
        breakfast = dayInWeek % 2 === 0 ? phase.sampleMenu.breakfast : baseDay.breakfast;
        dinner = dayInWeek % 2 === 1 ? phase.sampleMenu.dinner : baseDay.dinner;
        elixir = 'Tender Coconut Water with 1 tsp soaked Sabja seeds';
      } else if (weekIdx === 3) { // Luteal
        breakfast = dayInWeek % 2 === 0 ? phase.sampleMenu.breakfast : baseDay.breakfast;
        lunch = dayInWeek % 2 === 1 ? phase.sampleMenu.lunch : baseDay.lunch;
        elixir = 'Warm Fenugreek & Cinnamon Infusion + soaked walnuts';
      }

      days.push({
        dayNumber: dayNum,
        weekNumber: weekIdx + 1,
        dayName: `Day ${dayNum} (${baseDay.dayName.split(' ')[1] || 'Day'})`,
        themeTitle: phase.phaseTitle.split(':')[1]?.trim() || phase.phaseTitle,
        phaseTitle: phase.phaseTitle,
        ayurvedicFocus: baseDay.ayurvedicFocus,
        herbalAllies: baseDay.herbalAllies,
        bedtimeDrink: baseDay.bedtimeDrink,
        breakfast,
        lunch,
        snack: baseDay.snack,
        dinner,
        dailyMorningElixir: elixir,
        targetCalories: baseDay.targetCalories,
        proteinG: baseDay.proteinG,
        keyNutrient: baseDay.keyNutrient,
      });
    }
    return days;
  }, [stagePlan]);

  const filteredMonthlyDays = useMemo(() => {
    if (selectedMonthWeekFilter === 0) return monthly28Days;
    return monthly28Days.filter((d) => d.weekNumber === selectedMonthWeekFilter);
  }, [monthly28Days, selectedMonthWeekFilter]);

  // Sync meals when journey changes
  React.useEffect(() => {
    if (journey?.sampleMeals) {
      setCurrentMeals(journey.sampleMeals);
      setMealStatuses({});
      setSlotSwaps({});
      setSelectedWeekDayIdx(0);
      setSelectedMonthDayNum(1);
      setSelectedMonthPhaseIdx(0);
    }
  }, [currentStage]);

  // Sync diet preference if updated from Biometrics / Profile
  React.useEffect(() => {
    if (dietaryPreference) {
      setActiveDietFilter(dietaryPreference);
    }
  }, [dietaryPreference]);

  // Day meals adapted for selected dietary filter, allergies, and user's personalized calorie/macro targets
  const adaptedCurrentMeals = useMemo(() => {
    const effectiveDiet =
      hasDairyAllergy && (activeDietFilter === 'All' || activeDietFilter === 'Vegetarian')
        ? 'Lactose-Free'
        : activeDietFilter;

    return currentMeals.map((meal) => {
      let safeTitle = adaptMealForDiet(meal.title, effectiveDiet, meal.type);
      if (hasGlutenAllergy) {
        safeTitle = safeTitle
          .replace(/Whole Wheat Phulkas|Whole Wheat Rotis|Whole Wheat Roti|Chapati|Multi-Grain Toast|Wheat/gi, 'Gluten-Free Jowar/Millet Roti')
          .replace(/Oats|Oatmeal/gi, 'Certified GF Oats / Quinoa');
      }
      if (hasPeanutOrNutAllergy) {
        safeTitle = safeTitle
          .replace(/\b(soaked almonds|almonds|walnuts|walnut|peanuts|peanut|cashew)\b/gi, 'roasted pumpkin & sunflower seeds');
      }
      const adjusted = adjustMacrosForDiet(meal, meal.title, effectiveDiet, meal.type);
      return {
        ...meal,
        title: safeTitle,
        calories: Math.round(adjusted.calories * calorieScale),
        proteinG: round1(adjusted.proteinG * calorieScale),
        carbsG: round1(adjusted.carbsG * calorieScale),
        fatG: round1(adjusted.fatG * calorieScale),
        fiberG: round1(adjusted.fiberG * calorieScale),
      };
    });
  }, [currentMeals, activeDietFilter, calorieScale, hasDairyAllergy, hasGlutenAllergy, hasPeanutOrNutAllergy]);

  const dayNutrition = useMemo(() => {
    return computeNutritionSummary(
      adaptedCurrentMeals.map((m) => ({ ...m, slotKey: m.type })),
      mealStatuses,
      ''
    );
  }, [adaptedCurrentMeals, mealStatuses]);

  // Weekly slots & summary across all 7 days
  const weeklyDaySlotsMap = useMemo(() => {
    const map: Record<number, TrackedMealSlot[]> = {};
    const allergyFlags = { hasDairyAllergy, hasGlutenAllergy, hasPeanutOrNutAllergy };
    stagePlan.weeklyPlan.forEach((d) => {
      const dayScale = personalizedTargetCalories / Math.max(1200, d.targetCalories);
      map[d.dayNumber] = buildDaySlots('week', d, slotSwaps, activeDietFilter, dayScale, allergyFlags);
    });
    return map;
  }, [stagePlan.weeklyPlan, slotSwaps, activeDietFilter, personalizedTargetCalories, hasDairyAllergy, hasGlutenAllergy, hasPeanutOrNutAllergy]);

  const weeklyNutrition = useMemo(() => {
    return computeNutritionSummary(
      Object.values(weeklyDaySlotsMap).flat(),
      mealStatuses,
      ''
    );
  }, [weeklyDaySlotsMap, mealStatuses]);

  // Monthly slots & summary across filtered days (28 days or selected week)
  const monthlyDaySlotsMap = useMemo(() => {
    const map: Record<number, TrackedMealSlot[]> = {};
    const allergyFlags = { hasDairyAllergy, hasGlutenAllergy, hasPeanutOrNutAllergy };
    filteredMonthlyDays.forEach((d) => {
      const dayScale = personalizedTargetCalories / Math.max(1200, d.targetCalories);
      map[d.dayNumber] = buildDaySlots('month', d, slotSwaps, activeDietFilter, dayScale, allergyFlags);
    });
    return map;
  }, [filteredMonthlyDays, slotSwaps, activeDietFilter, personalizedTargetCalories, hasDairyAllergy, hasGlutenAllergy, hasPeanutOrNutAllergy]);

  const monthlyNutrition = useMemo(() => {
    return computeNutritionSummary(
      Object.values(monthlyDaySlotsMap).flat(),
      mealStatuses,
      ''
    );
  }, [monthlyDaySlotsMap, mealStatuses]);

  const activeNutrition =
    timeHorizon === 'day'
      ? dayNutrition
      : timeHorizon === 'week'
        ? weeklyNutrition
        : monthlyNutrition;

  const handleMarkConsumed = (slotKey: string) => {
    setMealStatuses((prev) => ({ ...prev, [slotKey]: 'CONSUMED' }));
  };

  const handleMarkSkipped = (slotKey: string) => {
    setMealStatuses((prev) => ({ ...prev, [slotKey]: 'SKIPPED_MEAL' }));
  };

  const handleResetMealStatus = (slotKey: string) => {
    setMealStatuses((prev) => ({ ...prev, [slotKey]: 'NOT_TRACKED' }));
  };

  const handleDayBatchStatus = (
    slots: TrackedMealSlot[],
    targetStatus: 'CONSUMED' | 'SKIPPED_MEAL'
  ) => {
    setMealStatuses((prev) => {
      const next = { ...prev };
      slots.forEach((s) => {
        next[s.slotKey] = targetStatus;
      });
      return next;
    });
  };

  const handleCalculateNutrient = () => {
    setHighlightNutrients(true);
    nutritionBreakdownRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => setHighlightNutrients(false), 1800);
  };

  const handleSwapMeal = (target: SwappingTarget, newMeal: JourneyMealItem) => {
    if (target.horizon === 'day') {
      setCurrentMeals((prev) =>
        prev.map((m) => (m.type === target.mealType ? newMeal : m))
      );
    } else {
      setSlotSwaps((prev) => ({
        ...prev,
        [target.slotKey]: newMeal,
      }));
    }
    setSwappingTarget(null);
  };

  // PDF Export trigger — exports the exact active chart selected by the user
  const handleDownloadPdf = (mode: 'day' | 'week' | 'month' | 'complete') => {
    exportDietPlanToPdf({
      planData: stagePlan,
      currentMeals: adaptedCurrentMeals,
      dailyTotals: dayNutrition.planned,
      timeHorizon: mode,
      activeDietFilter,
      weeklyViewMode,
      monthlyViewMode: monthlyViewMode === 'phases' ? 'phases' : 'chart',
      monthlyDays: filteredMonthlyDays,
      selectedMonthWeekFilter,
      adaptMealFn: adaptMealForDiet,
      getEmojiFn: getMealEmoji,
      userProfile: {
        name: profile?.fullName || user?.fullName || 'AyurWell User',
        age: profile?.age || profileData?.age || 26,
        gender: profile?.gender || 'Female',
        prakriti: profileData?.prakriti || profile?.primaryDosha || 'PITTA-KAPHA',
        dietaryPreference:
          activeDietFilter !== 'All'
            ? activeDietFilter
            : profileData?.dietaryPreference || profile?.dietaryPreference || 'Vegetarian',
      },
    });
  };

  const activeWeekDay = stagePlan.weeklyPlan[selectedWeekDayIdx] || stagePlan.weeklyPlan[0];
  const activeWeekDaySlots = weeklyDaySlotsMap[activeWeekDay.dayNumber] || [];
  const activeWeekDayNutrition = computeNutritionSummary(
    activeWeekDaySlots,
    mealStatuses,
    `Day ${activeWeekDay.dayNumber} has not been tracked yet.`
  );
  const activeMonthDay =
    filteredMonthlyDays.find((d) => d.dayNumber === selectedMonthDayNum) ||
    filteredMonthlyDays[0] ||
    monthly28Days[0];
  const activeMonthDaySlots = monthlyDaySlotsMap[activeMonthDay.dayNumber] || [];
  const activeMonthDayNutrition = computeNutritionSummary(
    activeMonthDaySlots,
    mealStatuses,
    `Day ${activeMonthDay.dayNumber} has not been tracked yet.`
  );
  const activeMonthPhase = stagePlan.monthlyPlan[selectedMonthPhaseIdx] || stagePlan.monthlyPlan[0];

  return (
    <div className="space-y-6">
      {/* SECTION HEADER & PRIMARY ACTION */}
      <div className="bg-[#FFF8F4]/98 backdrop-blur-md rounded-3xl border-2 border-[#174B3A]/20 shadow-xl overflow-hidden">
        {/* Deep Emerald Gradient Header Strip */}
        <div className="bg-gradient-to-r from-[#174B3A] via-[#1C5A46] to-[#174B3A] px-6 sm:px-8 py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b-4 border-[#F3B94F]">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="px-3 py-0.5 rounded-full bg-[#F3B94F] text-[#174B3A] text-[13px] font-extrabold uppercase tracking-wider shadow-xs">
                Personalized Ahara Plan
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">
              Personal Diet Plan
            </h2>
          </div>

          {/* Primary PDF Download Action — downloads exact active chart */}
          <div className="flex items-center space-x-2 shrink-0">
            <button
              type="button"
              onClick={() => handleDownloadPdf(timeHorizon)}
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-2xl bg-[#D94F76] hover:bg-[#BE3E63] text-white font-bold text-sm shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all cursor-pointer border border-white/20"
              title="Download printable PDF of the currently selected diet chart"
            >
              <Download className="w-4 h-4 text-[#F3B94F]" />
              <span>
                {timeHorizon === 'day' && 'Download Day Chart (PDF)'}
                {timeHorizon === 'week' && 'Download Weekly Chart (PDF)'}
                {timeHorizon === 'month' && 'Download Monthly Chart (PDF)'}
              </span>
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-7 space-y-6">
          {/* UNIFIED CONTROL TOOLBAR: TIME HORIZON & DIETARY FILTER */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-[#E8F0E7]/75 p-2.5 rounded-2xl border border-[#174B3A]/15">
            {/* Left: Day / Week / Month Segmented Switcher */}
            <div className="flex flex-wrap sm:flex-nowrap items-center p-1 rounded-xl bg-[#FFF8F4] border border-[#E6D9CE] gap-1.5 shadow-2xs">
              <button
                type="button"
                onClick={() => setTimeHorizon('day')}
                className={`px-3.5 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition-all flex items-center space-x-2 cursor-pointer ${timeHorizon === 'day'
                  ? 'bg-[#174B3A] text-white shadow-sm'
                  : 'bg-[#FFF8F4] text-[#263B32] hover:bg-[#E8F0E7]'
                  }`}
              >
                <Clock className={`w-4 h-4 shrink-0 ${timeHorizon === 'day' ? 'text-[#F3B94F]' : 'text-[#D94F76]'}`} />
                <span>Day Meal Plan</span>
              </button>

              <button
                type="button"
                onClick={() => setTimeHorizon('week')}
                className={`px-3.5 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition-all flex items-center space-x-2 cursor-pointer ${timeHorizon === 'week'
                  ? 'bg-[#174B3A] text-white shadow-sm'
                  : 'bg-[#FFF8F4] text-[#263B32] hover:bg-[#E8F0E7]'
                  }`}
              >
                <CalendarDays className={`w-4 h-4 shrink-0 ${timeHorizon === 'week' ? 'text-[#F3B94F]' : 'text-[#80516F]'}`} />
                <span>Weekly Chart (7 Days)</span>
              </button>

              <button
                type="button"
                onClick={() => setTimeHorizon('month')}
                className={`px-3.5 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition-all flex items-center space-x-2 cursor-pointer ${timeHorizon === 'month'
                  ? 'bg-[#174B3A] text-white shadow-sm'
                  : 'bg-[#FFF8F4] text-[#263B32] hover:bg-[#E8F0E7]'
                  }`}
              >
                <Calendar className={`w-4 h-4 shrink-0 ${timeHorizon === 'month' ? 'text-[#F3B94F]' : 'text-[#174B3A]'}`} />
                <span>Monthly Chart (4 Weeks)</span>
              </button>
            </div>

            {/* Right: Dietary Preference Dropdown */}
            <div className="flex items-center gap-2 shrink-0 self-end lg:self-center">
              <label htmlFor="diet-filter-select" className="text-[13px] font-bold text-[#174B3A] flex items-center gap-1 whitespace-nowrap">
                <Filter className="w-3.5 h-3.5 text-[#D94F76]" />
                <span>Diet:</span>
              </label>
              <select
                id="diet-filter-select"
                value={activeDietFilter}
                onChange={(e) => setActiveDietFilter(e.target.value)}
                className="px-3.5 py-2 rounded-xl bg-[#FFF8F4] border-2 border-[#174B3A]/20 text-sm font-bold text-[#174B3A] focus:outline-none focus:border-[#174B3A] cursor-pointer shadow-xs"
              >
                {['All', 'Vegetarian', 'Vegan', 'Eggetarian', 'Non-Vegetarian', 'Lactose-Free'].map((filter) => (
                  <option key={filter} value={filter}>
                    {filter}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* LIVE NUTRITION BREAKDOWN WITH PROGRESS BARS (DAY, WEEKLY & MONTHLY VIEWS) */}
          <div
            ref={nutritionBreakdownRef}
            className={`space-y-3 pt-1 animate-in fade-in duration-200 rounded-2xl transition-all ${highlightNutrients ? 'ring-4 ring-[#F3B94F] bg-[#FFF8F4] p-3 shadow-lg' : ''
              }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm px-1">
              <div>
                <span className="font-extrabold text-[#D94F76] uppercase tracking-wider text-[13px] block">
                  {timeHorizon === 'day'
                    ? 'Daily Nutrition Breakdown (Consumed vs. Planned)'
                    : timeHorizon === 'week'
                      ? '7-Day Weekly Nutrition Breakdown (Consumed vs. Planned)'
                      : `Monthly Nutrition Breakdown (${selectedMonthWeekFilter === 0 ? '28 Days' : `Week ${selectedMonthWeekFilter}`} • Consumed vs. Planned)`}
                </span>
                <span className="text-xs font-semibold text-[#56695F]">
                  {activeNutrition.friendlyMessage}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-xs font-extrabold">
                <span className="px-2.5 py-1 rounded-full bg-[#E8F0E7] text-[#174B3A] border border-[#174B3A]/20">
                  {activeNutrition.mealsConsumed}/{activeNutrition.totalMeals} Consumed
                </span>
                <span className="px-2.5 py-1 rounded-full bg-rose-50 text-rose-800 border border-rose-200">
                  {activeNutrition.mealsSkipped} Skipped
                </span>
                <span className="px-2.5 py-1 rounded-full bg-[#F1E2C9]/70 text-[#8F6214] border border-[#F3B94F]/40">
                  {activeNutrition.mealsPending} Pending
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
              {/* Energy — Warm Gold & Champagne */}
              <div className="bg-[#FFF8F4] p-4 rounded-2xl border-2 border-[#F3B94F]/60 border-t-4 border-t-[#F3B94F] shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
                <div className="flex items-center justify-between text-[#8F6214] text-sm font-extrabold mb-1">
                  <span>Energy</span>
                  <Flame className="w-4 h-4 text-[#F3B94F]" />
                </div>
                <div className="flex items-baseline gap-1 flex-wrap">
                  <span className="text-2xl font-serif font-bold text-[#174B3A]">
                    {Math.round(activeNutrition.consumed.calories)}
                  </span>
                  <span className="text-xs font-bold text-[#56695F]">
                    / {Math.round(activeNutrition.planned.calories)} kcal
                  </span>
                </div>
                <div className="w-full h-1.5 bg-[#F1E2C9] rounded-full overflow-hidden my-2">
                  <div
                    className="h-full bg-[#F3B94F] rounded-full transition-all duration-500"
                    style={{ width: `${activeNutrition.pct.calories}%` }}
                  />
                </div>
                <div className="text-[12px] text-[#56695F] font-semibold">
                  {activeNutrition.remaining.calories > 0
                    ? `Remaining: ${Math.round(activeNutrition.remaining.calories)} kcal`
                    : 'Planned energy met'}
                </div>
              </div>

              {/* Protein — Emerald & Mint */}
              <div className="bg-[#E8F0E7]/85 p-4 rounded-2xl border-2 border-[#174B3A]/25 border-t-4 border-t-[#174B3A] shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
                <div className="flex items-center justify-between text-[#174B3A] text-sm font-extrabold mb-1">
                  <span>Protein</span>
                  <Activity className="w-4 h-4 text-[#174B3A]" />
                </div>
                <div className="flex items-baseline gap-1 flex-wrap">
                  <span className="text-2xl font-serif font-bold text-[#174B3A]">
                    {activeNutrition.consumed.protein.toFixed(1)}g
                  </span>
                  <span className="text-xs font-bold text-[#56695F]">
                    / {activeNutrition.planned.protein.toFixed(1)}g
                  </span>
                </div>
                <div className="w-full h-1.5 bg-white/80 rounded-full overflow-hidden my-2">
                  <div
                    className="h-full bg-[#174B3A] rounded-full transition-all duration-500"
                    style={{ width: `${activeNutrition.pct.protein}%` }}
                  />
                </div>
                <div className="text-[12px] text-[#263B32] font-semibold">
                  {activeNutrition.remaining.protein > 0
                    ? `Remaining: ${activeNutrition.remaining.protein.toFixed(1)}g`
                    : 'Protein target met'}
                </div>
              </div>

              {/* Carbohydrates — Deep Plum */}
              <div className="bg-[#F4EAF1]/85 p-4 rounded-2xl border-2 border-[#80516F]/30 border-t-4 border-t-[#80516F] shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
                <div className="flex items-center justify-between text-[#80516F] text-sm font-extrabold mb-1">
                  <span>Carbohydrates</span>
                  <Wheat className="w-4 h-4 text-[#80516F]" />
                </div>
                <div className="flex items-baseline gap-1 flex-wrap">
                  <span className="text-2xl font-serif font-bold text-[#174B3A]">
                    {activeNutrition.consumed.carbs.toFixed(1)}g
                  </span>
                  <span className="text-xs font-bold text-[#56695F]">
                    / {activeNutrition.planned.carbs.toFixed(1)}g
                  </span>
                </div>
                <div className="w-full h-1.5 bg-white/80 rounded-full overflow-hidden my-2">
                  <div
                    className="h-full bg-[#80516F] rounded-full transition-all duration-500"
                    style={{ width: `${activeNutrition.pct.carbs}%` }}
                  />
                </div>
                <div className="text-[12px] text-[#263B32] font-semibold">
                  {activeNutrition.remaining.carbs > 0
                    ? `Remaining: ${activeNutrition.remaining.carbs.toFixed(1)}g`
                    : 'Carbs target met'}
                </div>
              </div>

              {/* Dietary Fibre — Champagne & Gold/Emerald */}
              <div className="bg-[#F1E2C9]/65 p-4 rounded-2xl border-2 border-[#F3B94F]/45 border-t-4 border-t-[#174B3A] shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
                <div className="flex items-center justify-between text-[#174B3A] text-sm font-extrabold mb-1">
                  <span>Dietary Fibre</span>
                  <Sparkles className="w-4 h-4 text-[#8F6214]" />
                </div>
                <div className="flex items-baseline gap-1 flex-wrap">
                  <span className="text-2xl font-serif font-bold text-[#174B3A]">
                    {activeNutrition.consumed.fiber.toFixed(1)}g
                  </span>
                  <span className="text-xs font-bold text-[#56695F]">
                    / {activeNutrition.planned.fiber.toFixed(1)}g
                  </span>
                </div>
                <div className="w-full h-1.5 bg-[#FFF8F4] rounded-full overflow-hidden my-2">
                  <div
                    className="h-full bg-[#174B3A] rounded-full transition-all duration-500"
                    style={{ width: `${activeNutrition.pct.fiber}%` }}
                  />
                </div>
                <div className="text-[12px] text-[#263B32] font-semibold">
                  {activeNutrition.remaining.fiber > 0
                    ? `Remaining: ${activeNutrition.remaining.fiber.toFixed(1)}g`
                    : 'Fibre target met'}
                </div>
              </div>

              {/* Healthy Fats — Berry Pink & Blush */}
              <div className="col-span-2 sm:col-span-1 bg-[#FDEBF0]/90 p-4 rounded-2xl border-2 border-[#D94F76]/35 border-t-4 border-t-[#D94F76] shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
                <div className="flex items-center justify-between text-[#D94F76] text-sm font-extrabold mb-1">
                  <span>Healthy Fats</span>
                  <ShieldCheck className="w-4 h-4 text-[#D94F76]" />
                </div>
                <div className="flex items-baseline gap-1 flex-wrap">
                  <span className="text-2xl font-serif font-bold text-[#174B3A]">
                    {activeNutrition.consumed.fat.toFixed(1)}g
                  </span>
                  <span className="text-xs font-bold text-[#56695F]">
                    / {activeNutrition.planned.fat.toFixed(1)}g
                  </span>
                </div>
                <div className="w-full h-1.5 bg-white/80 rounded-full overflow-hidden my-2">
                  <div
                    className="h-full bg-[#D94F76] rounded-full transition-all duration-500"
                    style={{ width: `${activeNutrition.pct.fat}%` }}
                  />
                </div>
                <div className="text-[12px] text-[#263B32] font-semibold">
                  {activeNutrition.remaining.fat > 0
                    ? `Remaining: ${activeNutrition.remaining.fat.toFixed(1)}g`
                    : 'Fat target met'}
                </div>
              </div>
            </div>

            {/* DYNAMIC CONSUMPTION-BASED JOURNEY OVERVIEW & MICRONUTRIENT ANALYZER */}
            {(() => {
              const consumedRatio = activeNutrition.planned.calories > 0
                ? Math.min(1.25, activeNutrition.consumed.calories / activeNutrition.planned.calories)
                : 0;
              const adherencePct = activeNutrition.totalMeals > 0
                ? Math.round((activeNutrition.mealsConsumed / activeNutrition.totalMeals) * 100)
                : 0;
              const targets = medicalPlan?.nutritionTargets || {};
              const horizonMult = timeHorizon === 'day' ? 1 : timeHorizon === 'week' ? 7 : (selectedMonthWeekFilter === 0 ? 28 : 7);
              const ironTarget = Math.round((targets.ironMg ?? (currentStage === 'PREGNANCY' ? 27 : currentStage === 'MENOPAUSE' ? 19 : 29)) * horizonMult * 10) / 10;
              const calciumTarget = Math.round((targets.calciumMg ?? (currentStage === 'MENOPAUSE' || currentStage === 'POSTPARTUM' ? 1200 : 1000)) * horizonMult);
              const folateTarget = Math.round((targets.folateMcg ?? (currentStage === 'PREGNANCY' ? 570 : currentStage === 'POSTPARTUM' ? 330 : 220)) * horizonMult);
              const vitDTarget = Math.round((targets.vitaminDMcg ?? 15) * horizonMult * 10) / 10;
              const b12Target = Math.round((targets.vitaminB12Mcg ?? (currentStage === 'POSTPARTUM' ? 3.2 : 2.4)) * horizonMult * 10) / 10;

              const micronutrients = [
                { label: 'Iron', unit: 'mg', target: ironTarget, consumed: Math.round(ironTarget * consumedRatio * 10) / 10, bar: 'bg-[#D94F76]', bg: 'bg-[#FDEBF0]/70 border-[#D94F76]/30' },
                { label: 'Calcium', unit: 'mg', target: calciumTarget, consumed: Math.round(calciumTarget * consumedRatio), bar: 'bg-[#174B3A]', bg: 'bg-[#E8F0E7]/70 border-[#174B3A]/25' },
                { label: 'Folate', unit: 'mcg', target: folateTarget, consumed: Math.round(folateTarget * consumedRatio), bar: 'bg-[#80516F]', bg: 'bg-[#F4EAF1]/70 border-[#80516F]/30' },
                { label: 'Vitamin D', unit: 'mcg', target: vitDTarget, consumed: Math.round(vitDTarget * consumedRatio * 10) / 10, bar: 'bg-[#F3B94F]', bg: 'bg-[#F1E2C9]/60 border-[#F3B94F]/50' },
                { label: 'Vitamin B12', unit: 'mcg', target: b12Target, consumed: Math.round(b12Target * consumedRatio * 10) / 10, bar: 'bg-[#174B3A]', bg: 'bg-[#FFF8F4] border-[#E6D9CE]' },
              ];

              return (
                <div className="mt-4 pt-4 border-t border-[#E6D9CE] space-y-3">
                  <div className="flex items-center justify-end gap-2 text-xs font-extrabold">
                    <span className="px-3 py-1 rounded-full bg-[#174B3A] text-white">
                      Journey Adherence: {adherencePct}%
                    </span>
                    <span className="px-3 py-1 rounded-full bg-[#F1E2C9] text-[#8F6214] border border-[#F3B94F]/50">
                      {Math.round(consumedRatio * 100)}% Nutrient Intake
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    {micronutrients.map((m) => {
                      const pct = m.target > 0 ? Math.min(100, Math.round((m.consumed / m.target) * 100)) : 0;
                      return (
                        <div key={m.label} className={`p-3 rounded-2xl border ${m.bg}`}>
                          <div className="flex items-center justify-between text-xs font-extrabold text-[#263B32] mb-1">
                            <span>{m.label}</span>
                            <span className="text-[#174B3A]">{pct}%</span>
                          </div>
                          <div className="flex items-baseline gap-1 flex-wrap">
                            <span className="text-lg font-serif font-bold text-[#174B3A]">{m.consumed}</span>
                            <span className="text-[11px] font-bold text-[#56695F]">/ {m.target} {m.unit}</span>
                          </div>
                          <div className="w-full h-1.5 bg-white/80 rounded-full overflow-hidden mt-1.5">
                            <div className={`h-full ${m.bar} rounded-full transition-all duration-500`} style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      </div>

      {/* Clinical Safety Gate: Pause automated meal plan when Level 3 high-risk condition is active */}
      {medicalPlan?.safetyReport?.dietGenerationBlocked ? (
        <div className="bg-[#FFF8F4] rounded-3xl border-2 border-[#D94F76] p-6 sm:p-8 shadow-xl space-y-3">
          <div className="flex items-center space-x-3 text-[#B0305B]">
            <AlertCircle className="w-6 h-6 shrink-0" />
            <h3 className="text-lg sm:text-xl font-serif font-bold">
              {medicalPlan.safetyReport.escalationBannerTitle || 'Physician / Registered Dietitian Consultation Required'}
            </h3>
          </div>
          <p className="text-sm text-[#263B32] leading-relaxed">
            {medicalPlan.safetyReport.escalationExplanation ||
              'High-risk clinical parameters were detected. Automated meal generation is paused so your physician or registered dietitian can tailor your diet safely.'}
          </p>
        </div>
      ) : null}

      {/* ========================================================================= */}
      {/* VIEW A: DAY MEAL PLAN (1-DAY VISUAL CHART FORM) */}
      {/* ========================================================================= */}
      {!medicalPlan?.safetyReport?.dietGenerationBlocked && timeHorizon === 'day' && (
        <div className="bg-[#FFF8F4]/98 backdrop-blur-md rounded-3xl border-2 border-[#80516F]/25 shadow-xl overflow-hidden animate-in fade-in duration-300">
          {/* Chart Top Banner — Deep Plum Accent Strip */}
          <div className="bg-gradient-to-r from-[#80516F] via-[#925E7F] to-[#80516F] border-b-4 border-[#F7C7D5] px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-serif font-black tracking-wider text-white text-xl sm:text-2xl uppercase">
                  DAY MEAL PLAN CHART
                </span>
                <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-[#F3B94F] text-[#174B3A] shadow-2xs">
                  {activeDietFilter} Diet
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <span className="text-sm font-extrabold px-3 py-1.5 rounded-full bg-[#FFF8F4] text-[#174B3A] shadow-xs">
                {Math.round(dayNutrition.consumed.calories)} / {Math.round(dayNutrition.planned.calories)} kcal Consumed
              </span>
              <span className="text-sm font-extrabold px-3 py-1.5 rounded-full bg-[#E8F0E7] text-[#174B3A] shadow-xs">
                {dayNutrition.consumed.protein.toFixed(1)} / {dayNutrition.planned.protein.toFixed(1)}g Protein
              </span>
            </div>
          </div>

          {/* Desktop Chart Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#E8F0E7] border-b-2 border-[#174B3A]/20 text-[13px] font-black uppercase tracking-wider text-[#174B3A]">
                  <th className="py-3.5 px-4 w-44">Meal Slot</th>
                  <th className="py-3.5 px-4">Recommended Dish & Portion</th>
                  <th className="py-3.5 px-4 text-right w-40">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6D9CE] text-sm">
                {adaptedCurrentMeals.map((meal, index) => {
                  const status = mealStatuses[meal.type] || 'NOT_TRACKED';
                  const isCompleted = status === 'CONSUMED';
                  const isSkipped = status === 'SKIPPED_MEAL';
                  const emojiCategory = mapMealTypeToEmojiCategory(meal.type);
                  const adaptedTitle = meal.title;
                  const badgePalette =
                    index === 0
                      ? 'bg-[#D94F76] text-white'
                      : index === 1
                        ? 'bg-[#F3B94F] text-[#174B3A]'
                        : index === 2
                          ? 'bg-[#174B3A] text-white'
                          : index === 3
                            ? 'bg-[#80516F] text-white'
                            : 'bg-[#174B3A] text-white';

                  return (
                    <tr
                      key={meal.type}
                      className={`transition-colors ${isCompleted
                        ? 'bg-[#E8F0E7]/75'
                        : isSkipped
                          ? 'bg-rose-50/70 opacity-80'
                          : index % 2 === 0
                            ? 'bg-[#FFF8F4] hover:bg-[#FDEBF0]/45'
                            : 'bg-[#FFF8F4]/70 hover:bg-[#F1E2C9]/45'
                        }`}
                    >
                      <td className="py-4 px-4 align-top">
                        <span className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-[13px] font-extrabold shadow-2xs ${badgePalette}`}>
                          <Clock className="w-3 h-3 shrink-0" />
                          <span>Meal {index + 1}: {meal.type}</span>
                        </span>
                        {isCompleted && (
                          <span className="mt-1.5 inline-flex items-center space-x-1 text-xs font-extrabold text-[#174B3A] bg-[#E8F0E7] border border-[#174B3A]/25 px-2 py-0.5 rounded-full">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Consumed</span>
                          </span>
                        )}
                        {isSkipped && (
                          <span className="mt-1.5 inline-flex items-center space-x-1 text-xs font-extrabold text-rose-800 bg-rose-100 border border-rose-300 px-2 py-0.5 rounded-full">
                            <Ban className="w-3 h-3" />
                            <span>Skipped (0 added)</span>
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-4 align-top">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-full bg-[#FDEBF0] border-2 border-[#D94F76]/45 flex items-center justify-center shrink-0 shadow-xs text-xl">
                            {getMealEmoji(emojiCategory, meal.title)}
                          </div>
                          <div>
                            <div className={`font-serif font-bold text-base leading-snug ${isSkipped ? 'line-through text-[#56695F]' : 'text-[#174B3A]'}`}>
                              {adaptedTitle}
                            </div>
                            <div className="text-[13px] text-[#56695F] font-semibold mt-1">
                              Portion: {meal.servingSize}
                            </div>
                            <div className="flex flex-wrap gap-1.5 mt-1.5 text-[11px] font-bold">
                              <span className="px-2 py-0.5 rounded-md bg-[#FFF8F4] border border-[#F3B94F]/50 text-[#8F6214]">
                                {meal.calories} kcal
                              </span>
                              <span className="px-2 py-0.5 rounded-md bg-[#E8F0E7] border border-[#174B3A]/20 text-[#174B3A]">
                                {meal.proteinG}g P
                              </span>
                              <span className="px-2 py-0.5 rounded-md bg-[#F4EAF1] border border-[#80516F]/20 text-[#80516F]">
                                {meal.carbsG}g C
                              </span>
                              <span className="px-2 py-0.5 rounded-md bg-[#FDEBF0] border border-[#D94F76]/20 text-[#D94F76]">
                                {meal.fatG}g F
                              </span>
                              <span className="px-2 py-0.5 rounded-md bg-[#F1E2C9]/70 border border-[#F3B94F]/40 text-[#263B32]">
                                {meal.fiberG}g Fibre
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4 align-top text-right">
                        <div className="flex flex-col items-end gap-1.5">
                          {!isCompleted && (
                            <button
                              type="button"
                              onClick={() => handleMarkConsumed(meal.type)}
                              className="w-full py-1.5 px-3 rounded-xl font-bold text-[13px] bg-[#174B3A] hover:bg-[#11392C] text-white flex items-center justify-center space-x-1.5 transition-all cursor-pointer shadow-xs hover:-translate-y-0.5"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#F3B94F]" />
                              <span>Consumed</span>
                            </button>
                          )}

                          {!isSkipped && (
                            <button
                              type="button"
                              onClick={() => handleMarkSkipped(meal.type)}
                              className="w-full py-1.5 px-3 rounded-xl font-bold text-[13px] bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 flex items-center justify-center space-x-1.5 transition-all cursor-pointer shadow-xs"
                            >
                              <Ban className="w-3.5 h-3.5" />
                              <span>Skip</span>
                            </button>
                          )}

                          {(isCompleted || isSkipped) && (
                            <button
                              type="button"
                              onClick={() => handleResetMealStatus(meal.type)}
                              className="w-full py-1.5 px-3 rounded-xl font-bold text-[12px] bg-white hover:bg-gray-50 text-[#56695F] border border-[#E6D9CE] flex items-center justify-center space-x-1 transition-all cursor-pointer"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>Reset</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() =>
                              setSwappingTarget({ mealType: meal.type, slotKey: meal.type, horizon: 'day' })
                            }
                            className="w-full py-1.5 px-3 rounded-xl font-bold text-[13px] bg-[#D94F76] hover:bg-[#BE3E63] text-white flex items-center justify-center space-x-1.5 transition-all cursor-pointer shadow-xs hover:-translate-y-0.5"
                          >
                            <RefreshCw className="w-3.5 h-3.5 text-[#F7C7D5]" />
                            <span>Swap Dish</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleViewRecipe(meal.title, {
                                mealType: meal.type,
                                calories: meal.calories,
                                proteinG: meal.proteinG,
                                carbsG: meal.carbsG,
                                fatG: meal.fatG,
                                description: meal.whyRecommended,
                                servingSize: meal.servingSize,
                              })
                            }
                            className="w-full py-1.5 px-3 rounded-xl font-bold text-[13px] bg-[#E8F0E7] hover:bg-[#174B3A] text-[#174B3A] hover:text-white border border-[#174B3A]/25 flex items-center justify-center space-x-1.5 transition-all cursor-pointer shadow-xs"
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>View Recipe</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Responsive Card Chart View */}
          <div className="md:hidden divide-y divide-[#E6D9CE]">
            {adaptedCurrentMeals.map((meal, index) => {
              const status = mealStatuses[meal.type] || 'NOT_TRACKED';
              const isCompleted = status === 'CONSUMED';
              const isSkipped = status === 'SKIPPED_MEAL';
              const emojiCategory = mapMealTypeToEmojiCategory(meal.type);
              const adaptedTitle = meal.title;

              return (
                <div
                  key={meal.type}
                  className={`p-4 space-y-2.5 ${isCompleted ? 'bg-[#E8F0E7]/75' : isSkipped ? 'bg-rose-50/70 opacity-85' : 'bg-[#FFF8F4]'}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-[13px] font-extrabold bg-[#174B3A] text-white">
                        <Clock className="w-3 h-3 text-[#F3B94F]" />
                        <span>Meal {index + 1}: {meal.type}</span>
                      </span>
                      {isCompleted && (
                        <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#174B3A] bg-white px-2 py-0.5 rounded-full border border-[#174B3A]/25">
                          <CheckCircle2 className="w-3 h-3" /> Consumed
                        </span>
                      )}
                      {isSkipped && (
                        <span className="inline-flex items-center gap-1 text-xs font-extrabold text-rose-800 bg-rose-100 px-2 py-0.5 rounded-full border border-rose-300">
                          <Ban className="w-3 h-3" /> Skipped
                        </span>
                      )}
                    </div>
                    <div className="w-9 h-9 rounded-full bg-[#FDEBF0] border border-[#D94F76]/45 flex items-center justify-center text-lg">
                      {getMealEmoji(emojiCategory, meal.title)}
                    </div>
                  </div>

                  <div>
                    <h3 className={`font-serif font-bold text-lg leading-snug ${isSkipped ? 'line-through text-[#56695F]' : 'text-[#174B3A]'}`}>
                      {adaptedTitle}
                    </h3>
                    <p className="text-[13px] text-[#56695F] font-semibold mt-0.5">
                      Portion: {meal.servingSize}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-1.5 text-[11px] font-bold">
                      <span className="px-2 py-0.5 rounded-md bg-white border border-[#F3B94F]/50 text-[#8F6214]">
                        {meal.calories} kcal
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-[#E8F0E7] text-[#174B3A]">
                        {meal.proteinG}g P
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-[#F4EAF1] text-[#80516F]">
                        {meal.carbsG}g C
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-[#FDEBF0] text-[#D94F76]">
                        {meal.fatG}g F
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-[#F1E2C9]/70 text-[#263B32]">
                        {meal.fiberG}g Fibre
                      </span>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-[#F1E2C9]/65 border-l-4 border-[#F3B94F] text-[13px] text-[#263B32]">
                    🌿 {meal.ayurvedicNote}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {!isCompleted && (
                      <button
                        type="button"
                        onClick={() => handleMarkConsumed(meal.type)}
                        className="flex-1 py-2 px-3 rounded-xl font-bold text-sm flex items-center justify-center space-x-1.5 cursor-pointer bg-[#174B3A] hover:bg-[#11392C] text-white shadow-xs"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#F3B94F]" />
                        <span>Consumed</span>
                      </button>
                    )}
                    {!isSkipped && (
                      <button
                        type="button"
                        onClick={() => handleMarkSkipped(meal.type)}
                        className="flex-1 py-2 px-3 rounded-xl font-bold text-sm flex items-center justify-center space-x-1.5 cursor-pointer bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 shadow-xs"
                      >
                        <Ban className="w-3.5 h-3.5" />
                        <span>Skip</span>
                      </button>
                    )}
                    {(isCompleted || isSkipped) && (
                      <button
                        type="button"
                        onClick={() => handleResetMealStatus(meal.type)}
                        className="py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center space-x-1 cursor-pointer bg-white text-[#56695F] border border-[#E6D9CE]"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setSwappingTarget({ mealType: meal.type, slotKey: meal.type, horizon: 'day' })
                      }
                      className="flex-1 py-2 px-3 rounded-xl font-bold text-sm bg-[#D94F76] hover:bg-[#BE3E63] text-white flex items-center justify-center space-x-1.5 cursor-pointer shadow-xs"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-[#F7C7D5]" />
                      <span>Swap Dish</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleViewRecipe(adaptedTitle, {
                          mealType: meal.type,
                          calories: meal.calories,
                          proteinG: meal.proteinG,
                          carbsG: meal.carbsG,
                          fatG: meal.fatG,
                          description: meal.whyRecommended,
                          servingSize: meal.servingSize,
                        })
                      }
                      className="flex-1 py-2 px-3 rounded-xl font-bold text-sm bg-[#E8F0E7] hover:bg-[#174B3A] text-[#174B3A] hover:text-white border border-[#174B3A]/25 flex items-center justify-center space-x-1.5 cursor-pointer shadow-xs"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>View Recipe</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Calculate Nutrient Action Bar */}
          <div className="p-4 bg-[#E8F0E7]/70 border-t border-[#E6D9CE] flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs sm:text-sm font-semibold text-[#263B32]">
              Mark each dish as Consumed, Skipped, or Swapped above, then view your updated totals.
            </span>
            <button
              type="button"
              onClick={handleCalculateNutrient}
              className="ml-auto px-5 py-2.5 rounded-xl bg-[#174B3A] hover:bg-[#11392C] text-white text-sm font-extrabold cursor-pointer shadow-md flex items-center gap-2 transition-all"
            >
              <Activity className="w-4 h-4 text-[#F3B94F]" />
              <span>Calculate Nutrient</span>
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW B: WEEKLY PLAN (7-DAY VISUAL DIET CHART & INSPECTOR) */}
      {/* ========================================================================= */}
      {!medicalPlan?.safetyReport?.dietGenerationBlocked && timeHorizon === 'week' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Header Controls for Week View: Grid Chart vs Day Detail */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FFF8F4]/98 p-4 rounded-2xl border-2 border-[#174B3A]/20 shadow-md">
            <div className="flex items-center space-x-2">
              <span className="text-sm font-extrabold text-[#D94F76] uppercase tracking-wider">
                7-Day Visual Diet Plan Chart
              </span>
            </div>

            <div className="inline-flex p-1 rounded-xl bg-[#E8F0E7] border border-[#174B3A]/15 gap-1.5 text-sm">
              <button
                type="button"
                onClick={() => setWeeklyViewMode('chart')}
                className={`px-3.5 py-1.5 rounded-lg font-bold transition-all flex items-center space-x-1.5 cursor-pointer ${weeklyViewMode === 'chart'
                  ? 'bg-[#174B3A] text-white shadow-sm'
                  : 'bg-[#FFF8F4] text-[#263B32] hover:bg-[#FDEBF0]'
                  }`}
              >
                <LayoutGrid className={`w-3.5 h-3.5 ${weeklyViewMode === 'chart' ? 'text-[#F3B94F]' : 'text-[#D94F76]'}`} />
                <span>Visual Chart (Grid)</span>
              </button>
              <button
                type="button"
                onClick={() => setWeeklyViewMode('detail')}
                className={`px-3.5 py-1.5 rounded-lg font-bold transition-all flex items-center space-x-1.5 cursor-pointer ${weeklyViewMode === 'detail'
                  ? 'bg-[#174B3A] text-white shadow-sm'
                  : 'bg-[#FFF8F4] text-[#263B32] hover:bg-[#FDEBF0]'
                  }`}
              >
                <Clock className={`w-3.5 h-3.5 ${weeklyViewMode === 'detail' ? 'text-[#F3B94F]' : 'text-[#80516F]'}`} />
                <span>Day Inspector</span>
              </button>
            </div>
          </div>

          {/* MODE 1: VISUAL MULTI-DAY CHART */}
          {weeklyViewMode === 'chart' && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
              {stagePlan.weeklyPlan.map((dayItem, idx) => {
                const headerStripClass =
                  idx % 4 === 0
                    ? 'bg-[#174B3A] text-white border-[#F3B94F]'
                    : idx % 4 === 1
                      ? 'bg-[#D94F76] text-white border-[#F7C7D5]'
                      : idx % 4 === 2
                        ? 'bg-[#80516F] text-white border-[#F7C7D5]'
                        : 'bg-[#F3B94F] text-[#174B3A] border-[#174B3A]';
                const subTextClass = idx % 4 === 3 ? 'text-[#263B32]' : 'text-white/90';
                const kcalBadgeClass =
                  idx % 4 === 3 ? 'bg-[#174B3A] text-white' : 'bg-[#FFF8F4] text-[#174B3A]';
                const daySlots = weeklyDaySlotsMap[dayItem.dayNumber] || [];
                const daySum = computeNutritionSummary(daySlots, mealStatuses, '');

                return (
                  <div
                    key={dayItem.dayNumber}
                    onClick={() => {
                      setSelectedWeekDayIdx(idx);
                      setWeeklyViewMode('detail');
                    }}
                    className="bg-[#FFF8F4] rounded-3xl border-2 border-[#E6D9CE] shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden group cursor-pointer hover:border-[#D94F76]"
                  >
                    {/* Varied Day Header Strip */}
                    <div className={`border-b-4 px-4 py-3 ${headerStripClass}`}>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-serif font-black tracking-wider text-lg uppercase">
                          DAY {dayItem.dayNumber}
                        </span>
                        <span className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full shrink-0 shadow-2xs ${kcalBadgeClass}`}>
                          {daySum.consumed.calories}/{daySum.planned.calories} kcal
                        </span>
                      </div>
                      <span className={`text-xs font-bold block leading-snug mt-0.5 ${subTextClass}`}>
                        {dayItem.dayName}
                      </span>
                    </div>

                    {/* Clean Dish-Only Rows */}
                    <div className="p-4 space-y-2.5 flex-1 text-sm">
                      {daySlots.map((slot, sIdx) => {
                        const status = mealStatuses[slot.slotKey] || 'NOT_TRACKED';
                        return (
                          <div
                            key={slot.slotKey}
                            className={`flex items-center justify-between gap-2.5 ${sIdx < daySlots.length - 1 ? 'pb-2 border-b border-[#E6D9CE]/80' : ''}`}
                          >
                            <p
                              className={`text-sm font-semibold leading-snug flex-1 min-w-0 ${status === 'SKIPPED_MEAL'
                                ? 'line-through text-[#8C7A70]'
                                : status === 'CONSUMED'
                                  ? 'text-[#174B3A]'
                                  : 'text-[#263B32]'
                                }`}
                            >
                              {slot.title}
                            </p>
                            <div className="w-8 h-8 rounded-full bg-[#FDEBF0]/70 border border-[#E6D9CE] flex items-center justify-center shrink-0 shadow-xs text-base">
                              {getMealEmoji(toEmojiSlot(slot.type), slot.title)}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="px-4 py-2.5 bg-[#E8F0E7]/55 border-t border-[#E6D9CE] flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#174B3A]">
                        {daySum.consumed.protein}g / {daySum.planned.protein}g Protein
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedWeekDayIdx(idx);
                          setWeeklyViewMode('detail');
                        }}
                        className="px-2.5 py-1 rounded-lg bg-[#F3B94F]/40 hover:bg-[#F3B94F] text-[#174B3A] text-xs font-extrabold cursor-pointer transition-all"
                      >
                        ↻ Swap Dish
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* MODE 2: ACTIVE DAY DEEP DIVE INSPECTOR */}
          {weeklyViewMode === 'detail' && (
            <div className="space-y-6">
              {/* Back + Quick Day Selector */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setWeeklyViewMode('chart')}
                  className="px-4 py-2 rounded-xl bg-[#FFF8F4] border-2 border-[#174B3A]/25 text-[#174B3A] hover:bg-[#E8F0E7] text-sm font-extrabold transition-all cursor-pointer"
                >
                  ← Back to Visual Chart
                </button>
                <div className="flex items-center gap-2 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => handleDayBatchStatus(weeklyDaySlotsMap[activeWeekDay.dayNumber] || [], 'CONSUMED')}
                    className="px-3 py-1.5 rounded-xl bg-[#174B3A] hover:bg-[#11392C] text-white font-bold cursor-pointer"
                  >
                    Mark Day Consumed
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDayBatchStatus(weeklyDaySlotsMap[activeWeekDay.dayNumber] || [], 'SKIPPED_MEAL')}
                    className="px-3 py-1.5 rounded-xl bg-[#FDEBF0] hover:bg-[#D94F76] text-[#D94F76] hover:text-white border border-[#D94F76]/30 font-bold cursor-pointer"
                  >
                    Skip All Day Meals
                  </button>
                </div>
              </div>

              {/* Day Selector Pill Tabs */}
              <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
                {stagePlan.weeklyPlan.map((dayItem, idx) => {
                  const isSelected = selectedWeekDayIdx === idx;
                  const daySum = computeNutritionSummary(weeklyDaySlotsMap[dayItem.dayNumber] || [], mealStatuses, '');
                  return (
                    <button
                      key={dayItem.dayNumber}
                      type="button"
                      onClick={() => setSelectedWeekDayIdx(idx)}
                      className={`px-4 py-3 rounded-2xl text-sm font-bold transition-all shrink-0 text-left border-2 cursor-pointer ${isSelected
                        ? 'bg-[#174B3A] text-white border-[#174B3A] shadow-lg'
                        : 'bg-[#FFF8F4] text-[#263B32] border-[#E6D9CE] hover:border-[#D94F76] hover:bg-[#FDEBF0]'
                        }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-serif">Day {dayItem.dayNumber} ({dayItem.dayName.split(' ')[1] || 'Day'})</span>
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full font-extrabold ${isSelected ? 'bg-[#F3B94F] text-[#174B3A]' : 'bg-[#E8F0E7] text-[#174B3A]'
                            }`}
                        >
                          {daySum.consumed.calories}/{daySum.planned.calories} kcal
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Active Day Detail Card */}
              <div className="bg-[#FFF8F4]/98 backdrop-blur-md rounded-3xl p-6 md:p-8 border-2 border-[#174B3A]/20 shadow-xl space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E6D9CE] pb-5">
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#174B3A] text-white text-sm font-bold shrink-0">
                        {activeWeekDay.dayName}
                      </span>
                    </div>
                    <h3 className="text-2xl sm:text-2xl font-serif font-bold text-[#174B3A]">
                      {activeWeekDay.themeTitle}
                    </h3>
                  </div>

                  <div className="flex items-center space-x-2 shrink-0">
                    <div className="p-3.5 rounded-2xl bg-[#E8F0E7] border-2 border-[#174B3A]/25 text-center min-w-[145px] shadow-xs">
                      <span className="block text-xs uppercase font-extrabold text-[#174B3A]">Consumed Energy</span>
                      <span className="text-xl font-bold font-mono text-[#174B3A]">
                        {activeWeekDayNutrition.consumed.calories} / {activeWeekDayNutrition.planned.calories} kcal
                      </span>
                      <span className="text-xs text-[#D94F76] font-extrabold block">
                        {activeWeekDayNutrition.consumed.protein}g / {activeWeekDayNutrition.planned.protein}g Protein
                      </span>
                    </div>
                  </div>
                </div>

                {/* Interactive Dish Cards for Day Inspector */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(weeklyDaySlotsMap[activeWeekDay.dayNumber] || []).map((slot) => {
                    const status = mealStatuses[slot.slotKey] || 'NOT_TRACKED';
                    const isConsumed = status === 'CONSUMED';
                    const isSkipped = status === 'SKIPPED_MEAL';
                    return (
                      <div
                        key={slot.slotKey}
                        className={`p-4 rounded-2xl border-2 space-y-3 transition-all ${isConsumed
                          ? 'bg-[#E8F0E7]/85 border-[#174B3A]/40'
                          : isSkipped
                            ? 'bg-[#FDEBF0]/60 border-[#D94F76]/35 opacity-80'
                            : 'bg-white border-[#E6D9CE]'
                          }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">{getMealEmoji(toEmojiSlot(slot.type), slot.title)}</span>
                            <div>
                              <span className="text-xs font-extrabold uppercase tracking-wider text-[#174B3A] block">
                                {slot.type}
                              </span>
                              <span className="text-xs text-[#56695F] font-semibold">
                                {slot.calories} kcal • {slot.proteinG}g Protein • {slot.carbsG}g Carbs
                              </span>
                            </div>
                          </div>
                          {isConsumed && (
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#174B3A] text-white">
                              Consumed
                            </span>
                          )}
                          {isSkipped && (
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#D94F76] text-white">
                              Skipped
                            </span>
                          )}
                        </div>

                        <p className={`text-sm font-bold ${isSkipped ? 'line-through text-[#8C7A70]' : 'text-[#263B32]'}`}>
                          {slot.title}
                        </p>

                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#E6D9CE]/80">
                          <button
                            type="button"
                            onClick={() => handleMarkConsumed(slot.slotKey)}
                            className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-all ${isConsumed
                              ? 'bg-[#174B3A] text-white'
                              : 'bg-[#E8F0E7] text-[#174B3A] hover:bg-[#174B3A] hover:text-white'
                              }`}
                          >
                            ✓ Eat
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMarkSkipped(slot.slotKey)}
                            className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-all ${isSkipped
                              ? 'bg-[#D94F76] text-white'
                              : 'bg-[#FDEBF0] text-[#D94F76] hover:bg-[#D94F76] hover:text-white'
                              }`}
                          >
                            ✕ Skip
                          </button>
                          {status !== 'NOT_TRACKED' && (
                            <button
                              type="button"
                              onClick={() => handleResetMealStatus(slot.slotKey)}
                              className="px-2.5 py-1 rounded-lg text-xs font-bold bg-[#FFF8F4] text-[#56695F] border border-[#E6D9CE] hover:bg-[#E6D9CE]/50 cursor-pointer"
                            >
                              Reset
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setSwappingTarget({ mealType: slot.type, slotKey: slot.slotKey, horizon: 'week' })}
                            className="ml-auto px-3 py-1 rounded-lg text-xs font-bold bg-[#F3B94F]/35 hover:bg-[#F3B94F] text-[#174B3A] cursor-pointer transition-all"
                          >
                            ↻ Swap Dish
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleViewRecipe(slot.title, {
                                mealType: slot.type,
                                calories: slot.calories,
                                proteinG: slot.proteinG,
                                carbsG: slot.carbsG,
                                fatG: slot.fatG,
                              })
                            }
                            className="px-3 py-1 rounded-lg text-xs font-bold bg-[#E8F0E7] hover:bg-[#174B3A] text-[#174B3A] hover:text-white border border-[#174B3A]/20 flex items-center space-x-1 cursor-pointer transition-all"
                          >
                            <BookOpen className="w-3 h-3" />
                            <span>View Recipe</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Calculate Nutrient Action Bar at end of Weekly Day Inspector */}
                <div className="p-4 rounded-2xl bg-[#E8F0E7]/75 border border-[#174B3A]/20 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs sm:text-sm font-semibold text-[#263B32]">
                    <span className="font-extrabold text-[#174B3A]">Day {activeWeekDay.dayNumber} Summary:</span>{' '}
                    {activeWeekDayNutrition.consumed.calories}/{activeWeekDayNutrition.planned.calories} kcal •{' '}
                    {activeWeekDayNutrition.consumed.protein}g P • {activeWeekDayNutrition.consumed.carbs}g C •{' '}
                    {activeWeekDayNutrition.consumed.fiber}g Fibre • {activeWeekDayNutrition.consumed.fat}g Fat
                  </div>
                  <button
                    type="button"
                    onClick={handleCalculateNutrient}
                    className="ml-auto px-5 py-2.5 rounded-xl bg-[#174B3A] hover:bg-[#11392C] text-white text-sm font-extrabold cursor-pointer shadow-md flex items-center gap-2 transition-all"
                  >
                    <Activity className="w-4 h-4 text-[#F3B94F]" />
                    <span>Calculate Nutrient</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW C: MONTHLY PLAN (4-WEEK ROADMAP & 28-DAY CHALLENGE GRID) */}
      {/* ========================================================================= */}
      {!medicalPlan?.safetyReport?.dietGenerationBlocked && timeHorizon === 'month' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Header Controls for Month View */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FFF8F4]/98 p-4 rounded-2xl border-2 border-[#174B3A]/20 shadow-md">
            <div className="flex items-center space-x-2">
              <span className="text-sm font-extrabold text-[#D94F76] uppercase tracking-wider">
                Monthly Cyclical Diet Chart (4 Weeks / 28 Days)
              </span>
            </div>

            <div className="inline-flex flex-wrap p-1 rounded-xl bg-[#E8F0E7] border border-[#174B3A]/15 gap-1.5 text-sm">
              <button
                type="button"
                onClick={() => setMonthlyViewMode('chart')}
                className={`px-3.5 py-1.5 rounded-lg font-bold transition-all flex items-center space-x-1.5 cursor-pointer ${monthlyViewMode === 'chart'
                  ? 'bg-[#174B3A] text-white shadow-sm'
                  : 'bg-[#FFF8F4] text-[#263B32] hover:bg-[#FDEBF0]'
                  }`}
              >
                <LayoutGrid className={`w-3.5 h-3.5 ${monthlyViewMode === 'chart' ? 'text-[#F3B94F]' : 'text-[#D94F76]'}`} />
                <span>28-Day Visual Grid</span>
              </button>
              <button
                type="button"
                onClick={() => setMonthlyViewMode('detail')}
                className={`px-3.5 py-1.5 rounded-lg font-bold transition-all flex items-center space-x-1.5 cursor-pointer ${monthlyViewMode === 'detail'
                  ? 'bg-[#174B3A] text-white shadow-sm'
                  : 'bg-[#FFF8F4] text-[#263B32] hover:bg-[#FDEBF0]'
                  }`}
              >
                <Clock className={`w-3.5 h-3.5 ${monthlyViewMode === 'detail' ? 'text-[#F3B94F]' : 'text-[#D94F76]'}`} />
                <span>Day Inspector</span>
              </button>
              <button
                type="button"
                onClick={() => setMonthlyViewMode('phases')}
                className={`px-3.5 py-1.5 rounded-lg font-bold transition-all flex items-center space-x-1.5 cursor-pointer ${monthlyViewMode === 'phases'
                  ? 'bg-[#174B3A] text-white shadow-sm'
                  : 'bg-[#FFF8F4] text-[#263B32] hover:bg-[#FDEBF0]'
                  }`}
              >
                <Calendar className={`w-3.5 h-3.5 ${monthlyViewMode === 'phases' ? 'text-[#F3B94F]' : 'text-[#80516F]'}`} />
                <span>4-Phase Cyclical Roadmap</span>
              </button>
            </div>
          </div>

          {/* MODE 1: 28-DAY CHALLENGE VISUAL GRID */}
          {monthlyViewMode === 'chart' && (
            <div className="space-y-4">
              {/* Week Filter Pills */}
              <div className="flex flex-wrap items-center gap-1.5 bg-[#FFF8F4]/98 p-3 rounded-2xl border-2 border-[#E6D9CE] shadow-sm">
                <span className="text-[13px] font-extrabold text-[#174B3A] px-2 flex items-center gap-1">
                  <Filter className="w-3.5 h-3.5 text-[#D94F76]" /> Filter Weeks:
                </span>
                {[
                  { id: 0, label: 'All 28 Days' },
                  { id: 1, label: 'Week 1 (Days 1–7): Menstrual Reset' },
                  { id: 2, label: 'Week 2 (Days 8–14): Follicular Rebuild' },
                  { id: 3, label: 'Week 3 (Days 15–21): Ovulatory Vitality' },
                  { id: 4, label: 'Week 4 (Days 22–28): Luteal Balance' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedMonthWeekFilter(item.id)}
                    className={`text-sm px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${selectedMonthWeekFilter === item.id
                      ? 'bg-[#174B3A] text-white shadow-sm'
                      : 'bg-[#FFF8F4] text-[#263B32] hover:border-[#D94F76] hover:bg-[#FDEBF0] border border-[#E6D9CE]'
                      }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* 28-Day Multi-Column Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
                {filteredMonthlyDays.map((dayItem) => {
                  const weekIdx = dayItem.weekNumber - 1;
                  const headerStripClass =
                    weekIdx % 4 === 0
                      ? 'bg-[#80516F] text-white border-[#F7C7D5]'
                      : weekIdx % 4 === 1
                        ? 'bg-[#D94F76] text-white border-[#F7C7D5]'
                        : weekIdx % 4 === 2
                          ? 'bg-[#174B3A] text-white border-[#F3B94F]'
                          : 'bg-[#F3B94F] text-[#174B3A] border-[#174B3A]';
                  const subTextClass = weekIdx % 4 === 3 ? 'text-[#263B32]' : 'text-white/90';
                  const kcalBadgeClass =
                    weekIdx % 4 === 3 ? 'bg-[#174B3A] text-white' : 'bg-[#FFF8F4] text-[#174B3A]';
                  const daySlots = monthlyDaySlotsMap[dayItem.dayNumber] || [];
                  const daySum = computeNutritionSummary(daySlots, mealStatuses, '');

                  return (
                    <div
                      key={dayItem.dayNumber}
                      onClick={() => {
                        setSelectedMonthDayNum(dayItem.dayNumber);
                        setMonthlyViewMode('detail');
                      }}
                      className="bg-[#FFF8F4] rounded-3xl border-2 border-[#E6D9CE] shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden group cursor-pointer hover:border-[#D94F76]"
                    >
                      {/* Week-Colored Day Header Strip */}
                      <div className={`border-b-4 px-4 py-3 ${headerStripClass}`}>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-serif font-black tracking-wider text-lg uppercase">
                            DAY {dayItem.dayNumber}
                          </span>
                          <span className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full shrink-0 shadow-2xs ${kcalBadgeClass}`}>
                            {daySum.consumed.calories}/{daySum.planned.calories} kcal
                          </span>
                        </div>
                        <span className={`text-xs font-bold block leading-snug mt-0.5 ${subTextClass}`}>
                          Week {dayItem.weekNumber} • {dayItem.themeTitle}
                        </span>
                      </div>

                      {/* Clean Dish-Only Rows */}
                      <div className="p-4 space-y-2.5 flex-1 text-sm">
                        {daySlots.map((slot, sIdx) => {
                          const status = mealStatuses[slot.slotKey] || 'NOT_TRACKED';
                          return (
                            <div
                              key={slot.slotKey}
                              className={`flex items-center justify-between gap-2.5 ${sIdx < daySlots.length - 1 ? 'pb-2 border-b border-[#E6D9CE]/80' : ''}`}
                            >
                              <p
                                className={`text-sm font-semibold leading-snug flex-1 min-w-0 ${status === 'SKIPPED_MEAL'
                                  ? 'line-through text-[#8C7A70]'
                                  : status === 'CONSUMED'
                                    ? 'text-[#174B3A]'
                                    : 'text-[#263B32]'
                                  }`}
                              >
                                {slot.title}
                              </p>
                              <div className="w-8 h-8 rounded-full bg-[#FDEBF0]/70 border border-[#E6D9CE] flex items-center justify-center shrink-0 shadow-xs text-base">
                                {getMealEmoji(toEmojiSlot(slot.type), slot.title)}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div className="px-4 py-2.5 bg-[#E8F0E7]/55 border-t border-[#E6D9CE] flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#174B3A]">
                          {daySum.consumed.protein}g / {daySum.planned.protein}g Protein
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedMonthDayNum(dayItem.dayNumber);
                            setMonthlyViewMode('detail');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-[#F3B94F]/40 hover:bg-[#F3B94F] text-[#174B3A] text-xs font-extrabold cursor-pointer transition-all"
                        >
                          ↻ Swap Dish
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* MODE 2: MONTHLY DAY INSPECTOR */}
          {monthlyViewMode === 'detail' && activeMonthDay && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setMonthlyViewMode('chart')}
                  className="px-4 py-2 rounded-xl bg-[#FFF8F4] border-2 border-[#174B3A]/25 text-[#174B3A] hover:bg-[#E8F0E7] text-sm font-extrabold transition-all cursor-pointer"
                >
                  ← Back to 28-Day Grid
                </button>
                <div className="flex items-center gap-2 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => handleDayBatchStatus(activeMonthDaySlots, 'CONSUMED')}
                    className="px-3 py-1.5 rounded-xl bg-[#174B3A] hover:bg-[#11392C] text-white font-bold cursor-pointer"
                  >
                    Mark Day {activeMonthDay.dayNumber} Consumed
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDayBatchStatus(activeMonthDaySlots, 'SKIPPED_MEAL')}
                    className="px-3 py-1.5 rounded-xl bg-[#FDEBF0] hover:bg-[#D94F76] text-[#D94F76] hover:text-white border border-[#D94F76]/30 font-bold cursor-pointer"
                  >
                    Skip All Day Meals
                  </button>
                </div>
              </div>

              {/* Day Selector Pill Strip */}
              <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
                {filteredMonthlyDays.map((dayItem) => {
                  const isSelected = activeMonthDay.dayNumber === dayItem.dayNumber;
                  const daySum = computeNutritionSummary(monthlyDaySlotsMap[dayItem.dayNumber] || [], mealStatuses, '');
                  return (
                    <button
                      key={dayItem.dayNumber}
                      type="button"
                      onClick={() => setSelectedMonthDayNum(dayItem.dayNumber)}
                      className={`px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all shrink-0 text-left border-2 cursor-pointer ${isSelected
                        ? 'bg-[#174B3A] text-white border-[#174B3A] shadow-lg'
                        : 'bg-[#FFF8F4] text-[#263B32] border-[#E6D9CE] hover:border-[#D94F76] hover:bg-[#FDEBF0]'
                        }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-serif text-sm">Day {dayItem.dayNumber}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full font-extrabold ${isSelected ? 'bg-[#F3B94F] text-[#174B3A]' : 'bg-[#E8F0E7] text-[#174B3A]'
                            }`}
                        >
                          {daySum.consumed.calories}/{daySum.planned.calories}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Active Monthly Day Inspector Card */}
              <div className="bg-[#FFF8F4]/98 backdrop-blur-md rounded-3xl p-6 md:p-8 border-2 border-[#174B3A]/20 shadow-xl space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E6D9CE] pb-5">
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#174B3A] text-white text-sm font-bold shrink-0">
                        Day {activeMonthDay.dayNumber} • Week {activeMonthDay.weekNumber}
                      </span>
                    </div>
                    <h3 className="text-2xl font-serif font-bold text-[#174B3A]">
                      {activeMonthDay.themeTitle}
                    </h3>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#E8F0E7] border-2 border-[#174B3A]/25 text-center min-w-[145px] shadow-xs">
                    <span className="block text-xs uppercase font-extrabold text-[#174B3A]">Consumed Energy</span>
                    <span className="text-xl font-bold font-mono text-[#174B3A]">
                      {activeMonthDayNutrition.consumed.calories} / {activeMonthDayNutrition.planned.calories} kcal
                    </span>
                    <span className="text-xs text-[#D94F76] font-extrabold block">
                      {activeMonthDayNutrition.consumed.protein}g / {activeMonthDayNutrition.planned.protein}g Protein
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeMonthDaySlots.map((slot) => {
                    const status = mealStatuses[slot.slotKey] || 'NOT_TRACKED';
                    const isConsumed = status === 'CONSUMED';
                    const isSkipped = status === 'SKIPPED_MEAL';
                    return (
                      <div
                        key={slot.slotKey}
                        className={`p-4 rounded-2xl border-2 space-y-3 transition-all ${isConsumed
                          ? 'bg-[#E8F0E7]/85 border-[#174B3A]/40'
                          : isSkipped
                            ? 'bg-[#FDEBF0]/60 border-[#D94F76]/35 opacity-80'
                            : 'bg-white border-[#E6D9CE]'
                          }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">{getMealEmoji(toEmojiSlot(slot.type), slot.title)}</span>
                            <div>
                              <span className="text-xs font-extrabold uppercase tracking-wider text-[#174B3A] block">
                                {slot.type}
                              </span>
                              <span className="text-xs text-[#56695F] font-semibold">
                                {slot.calories} kcal • {slot.proteinG}g Protein • {slot.carbsG}g Carbs
                              </span>
                            </div>
                          </div>
                          {isConsumed && (
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#174B3A] text-white">
                              Consumed
                            </span>
                          )}
                          {isSkipped && (
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#D94F76] text-white">
                              Skipped
                            </span>
                          )}
                        </div>

                        <p className={`text-sm font-bold ${isSkipped ? 'line-through text-[#8C7A70]' : 'text-[#263B32]'}`}>
                          {slot.title}
                        </p>

                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#E6D9CE]/80">
                          <button
                            type="button"
                            onClick={() => handleMarkConsumed(slot.slotKey)}
                            className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-all ${isConsumed
                              ? 'bg-[#174B3A] text-white'
                              : 'bg-[#E8F0E7] text-[#174B3A] hover:bg-[#174B3A] hover:text-white'
                              }`}
                          >
                            ✓ Eat
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMarkSkipped(slot.slotKey)}
                            className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-all ${isSkipped
                              ? 'bg-[#D94F76] text-white'
                              : 'bg-[#FDEBF0] text-[#D94F76] hover:bg-[#D94F76] hover:text-white'
                              }`}
                          >
                            ✕ Skip
                          </button>
                          {status !== 'NOT_TRACKED' && (
                            <button
                              type="button"
                              onClick={() => handleResetMealStatus(slot.slotKey)}
                              className="px-2.5 py-1 rounded-lg text-xs font-bold bg-[#FFF8F4] text-[#56695F] border border-[#E6D9CE] hover:bg-[#E6D9CE]/50 cursor-pointer"
                            >
                              Reset
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setSwappingTarget({ mealType: slot.type, slotKey: slot.slotKey, horizon: 'month' })}
                            className="ml-auto px-3 py-1 rounded-lg text-xs font-bold bg-[#F3B94F]/35 hover:bg-[#F3B94F] text-[#174B3A] cursor-pointer transition-all"
                          >
                            ↻ Swap Dish
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleViewRecipe(slot.title, {
                                mealType: slot.type,
                                calories: slot.calories,
                                proteinG: slot.proteinG,
                                carbsG: slot.carbsG,
                                fatG: slot.fatG,
                              })
                            }
                            className="px-3 py-1 rounded-lg text-xs font-bold bg-[#E8F0E7] hover:bg-[#174B3A] text-[#174B3A] hover:text-white border border-[#174B3A]/20 flex items-center space-x-1 cursor-pointer transition-all"
                          >
                            <BookOpen className="w-3 h-3" />
                            <span>View Recipe</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Calculate Nutrient Action Bar at end of Monthly Day Inspector */}
                <div className="p-4 rounded-2xl bg-[#E8F0E7]/75 border border-[#174B3A]/20 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs sm:text-sm font-semibold text-[#263B32]">
                    <span className="font-extrabold text-[#174B3A]">Day {activeMonthDay.dayNumber} Summary:</span>{' '}
                    {activeMonthDayNutrition.consumed.calories}/{activeMonthDayNutrition.planned.calories} kcal •{' '}
                    {activeMonthDayNutrition.consumed.protein}g P • {activeMonthDayNutrition.consumed.carbs}g C •{' '}
                    {activeMonthDayNutrition.consumed.fiber}g Fibre • {activeMonthDayNutrition.consumed.fat}g Fat
                  </div>
                  <button
                    type="button"
                    onClick={handleCalculateNutrient}
                    className="ml-auto px-5 py-2.5 rounded-xl bg-[#174B3A] hover:bg-[#11392C] text-white text-sm font-extrabold cursor-pointer shadow-md flex items-center gap-2 transition-all"
                  >
                    <Activity className="w-4 h-4 text-[#F3B94F]" />
                    <span>Calculate Nutrient</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* MODE 2: 4-PHASE CYCLICAL ROADMAP */}
          {monthlyViewMode === 'phases' && (
            <div className="space-y-6">
              {/* Phase Selector Tabs */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {stagePlan.monthlyPlan.map((phase, idx) => {
                  const isSelected = selectedMonthPhaseIdx === idx;
                  return (
                    <button
                      key={phase.weekNumber}
                      type="button"
                      onClick={() => setSelectedMonthPhaseIdx(idx)}
                      className={`p-4 rounded-2xl text-left border-2 transition-all cursor-pointer ${isSelected
                        ? 'bg-[#174B3A] text-white border-[#174B3A] shadow-lg'
                        : 'bg-[#FFF8F4] text-[#263B32] border-[#E6D9CE] hover:border-[#D94F76] hover:bg-[#FDEBF0]'
                        }`}
                    >
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-extrabold mb-1.5 ${isSelected ? 'bg-[#F3B94F] text-[#174B3A]' : 'bg-[#E8F0E7] text-[#174B3A]'
                          }`}
                      >
                        Week {phase.weekNumber}
                      </span>
                      <h4 className="font-serif font-bold text-sm sm:text-base line-clamp-1">
                        {phase.phaseTitle.split(':')[1] || phase.phaseTitle}
                      </h4>
                      <span
                        className={`block text-xs mt-1 truncate ${isSelected ? 'text-[#E8F0E7]' : 'text-[#56695F]'
                          }`}
                      >
                        {phase.ayurvedicDhatuFocus}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Active Phase Deep Dive */}
              <div className="bg-[#FFF8F4]/98 backdrop-blur-md rounded-3xl p-6 md:p-8 border-2 border-[#80516F]/25 shadow-xl space-y-6">
                <div className="border-b border-[#E6D9CE] pb-5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-extrabold uppercase tracking-wider text-white bg-[#80516F] px-3 py-1 rounded-full">
                      Monthly Phase {activeMonthPhase.weekNumber} Progression
                    </span>
                    <span className="text-sm font-mono font-bold text-[#174B3A] bg-[#F1E2C9] px-3 py-1 rounded-full">
                      Caloric Target: {activeMonthPhase.targetDailyCalories}
                    </span>
                  </div>
                  <h3 className="text-2xl font-serif font-bold text-[#174B3A]">
                    {activeMonthPhase.phaseTitle}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-sm">
                    <div className="p-3.5 rounded-2xl bg-[#E8F0E7]/85 border border-[#174B3A]/20 text-[#263B32]">
                      <strong className="text-[#174B3A] block mb-0.5">Ayurvedic Dhatu Focus:</strong>
                      <span>{activeMonthPhase.ayurvedicDhatuFocus}</span>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-[#FDEBF0]/85 border border-[#D94F76]/25 text-[#263B32]">
                      <strong className="text-[#D94F76] block mb-0.5">Hormonal & Clinical Objective:</strong>
                      <span>{activeMonthPhase.hormonalGoal}</span>
                    </div>
                  </div>
                </div>

                {/* Pathya (Do's) vs Apathya (Don'ts) Two Columns */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Pathya Ahara */}
                  <div className="p-5 rounded-2xl bg-[#E8F0E7]/85 border-2 border-[#174B3A]/25 space-y-3 shadow-xs">
                    <h4 className="font-extrabold text-sm uppercase tracking-wider text-[#174B3A] flex items-center space-x-1.5">
                      <CheckCircle2 className="w-4 h-4 text-[#174B3A] shrink-0" />
                      <span>Pathya Ahara (Recommended Superfoods)</span>
                    </h4>
                    <ul className="text-sm text-[#263B32] space-y-2 leading-relaxed">
                      {activeMonthPhase.pathyaAhara.map((item, i) => (
                        <li key={i} className="flex items-start space-x-2">
                          <span className="text-[#174B3A] font-extrabold shrink-0 mt-0.5">✓</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Apathya Ahara */}
                  <div className="p-5 rounded-2xl bg-[#FDEBF0]/85 border-2 border-[#D94F76]/30 space-y-3 shadow-xs">
                    <h4 className="font-extrabold text-sm uppercase tracking-wider text-[#B0305B] flex items-center space-x-1.5">
                      <AlertCircle className="w-4 h-4 text-[#D94F76] shrink-0" />
                      <span>Apathya Ahara (Foods to Avoid / Limit)</span>
                    </h4>
                    <ul className="text-sm text-[#263B32] space-y-2 leading-relaxed">
                      {activeMonthPhase.apathyaAhara.map((item, i) => (
                        <li key={i} className="flex items-start space-x-2">
                          <span className="text-[#D94F76] font-extrabold shrink-0 mt-0.5">✕</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Lifestyle & Seed Cycling Protocol */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                  <div className="p-4 rounded-2xl bg-[#F4EAF1]/85 border-2 border-[#80516F]/25 space-y-1.5">
                    <span className="text-sm font-extrabold uppercase tracking-wider text-[#80516F] flex items-center space-x-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#D94F76]" />
                      <span>Weekly Lifestyle Ritual</span>
                    </span>
                    <p className="text-sm text-[#263B32] leading-relaxed font-sans">
                      {activeMonthPhase.lifestyleRitual}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#F1E2C9]/70 border-2 border-[#F3B94F]/50 space-y-1.5">
                    <span className="text-sm font-extrabold uppercase tracking-wider text-[#8F6214] flex items-center space-x-1.5">
                      <Leaf className="w-3.5 h-3.5 text-[#174B3A]" />
                      <span>Herbal Regimen & Seed Cycling</span>
                    </span>
                    <p className="text-sm text-[#263B32] leading-relaxed font-sans">
                      {activeMonthPhase.seedCyclingOrHerbs}
                    </p>
                  </div>
                </div>

                {/* Sample Daily Menu for Phase */}
                <div className="p-5 rounded-2xl bg-[#FFF8F4] border-2 border-[#174B3A]/20 space-y-3 shadow-xs">
                  <h4 className="font-serif font-bold text-[#174B3A] text-base flex items-center space-x-2">
                    <Utensils className="w-4 h-4 text-[#F3B94F]" />
                    <span>Sample Full-Day Menu for this Phase</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-sm">
                    <div className="bg-[#FDEBF0]/60 p-3.5 rounded-xl border border-[#D94F76]/25 space-y-1">
                      <strong className="text-[#D94F76] block">Breakfast:</strong>
                      <span className="text-[#263B32] leading-relaxed">{adaptMealForDiet(activeMonthPhase.sampleMenu.breakfast, activeDietFilter)}</span>
                    </div>
                    <div className="bg-[#E8F0E7]/70 p-3.5 rounded-xl border border-[#174B3A]/20 space-y-1">
                      <strong className="text-[#174B3A] block">Lunch:</strong>
                      <span className="text-[#263B32] leading-relaxed">{adaptMealForDiet(activeMonthPhase.sampleMenu.lunch, activeDietFilter)}</span>
                    </div>
                    <div className="bg-[#F1E2C9]/65 p-3.5 rounded-xl border border-[#F3B94F]/45 space-y-1">
                      <strong className="text-[#8F6214] block">Evening Snack:</strong>
                      <span className="text-[#263B32] leading-relaxed">{adaptMealForDiet(activeMonthPhase.sampleMenu.snack, activeDietFilter)}</span>
                    </div>
                    <div className="bg-[#F4EAF1]/75 p-3.5 rounded-xl border border-[#80516F]/25 space-y-1">
                      <strong className="text-[#80516F] block">Dinner:</strong>
                      <span className="text-[#263B32] leading-relaxed">{adaptMealForDiet(activeMonthPhase.sampleMenu.dinner, activeDietFilter)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* MEAL SWAP MODAL */}
      {/* ========================================================================= */}
      {swappingTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#FFF8F4] rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border-2 border-[#174B3A]/25 shadow-2xl text-[#263B32]">
            <div className="bg-gradient-to-r from-[#174B3A] to-[#1F5F4A] px-6 sm:px-8 py-5 flex items-center justify-between border-b-4 border-[#F3B94F] rounded-t-3xl">
              <div>
                <span className="text-sm font-extrabold text-[#F3B94F] uppercase tracking-wider">
                  Interactive Nutrition Swapping • {activeDietFilter} Diet
                </span>
                <h3 className="text-2xl font-serif font-bold text-white">
                  Alternative Dishes for {swappingTarget.mealType}
                </h3>
              </div>
              <button
                onClick={() => setSwappingTarget(null)}
                className="p-2 rounded-full bg-[#D94F76] hover:bg-[#BE3E63] text-white cursor-pointer shadow-xs"
              >
                ✕
              </button>
            </div>

            <div className="p-6 sm:p-8">
              <p className="text-sm sm:text-base text-[#56695F] mb-6">
                Select an evidence-based dish alternative adapted for your <strong className="text-[#174B3A]">{activeDietFilter}</strong> preference.
              </p>

              <div className="space-y-4">
                {(MEAL_SWAP_ALTERNATIVES[swappingTarget.mealType] || []).map((rawAlt, idx) => {
                  const adaptedTitle = adaptMealForDiet(rawAlt.title, activeDietFilter, swappingTarget.mealType);
                  const adaptedMacros = adjustMacrosForDiet(
                    {
                      calories: rawAlt.calories,
                      proteinG: rawAlt.proteinG,
                      carbsG: rawAlt.carbsG,
                      fiberG: rawAlt.fiberG,
                      fatG: rawAlt.fatG,
                    },
                    rawAlt.title,
                    activeDietFilter,
                    swappingTarget.mealType
                  );
                  const altMeal = { ...rawAlt, title: adaptedTitle, ...adaptedMacros };
                  return (
                    <div
                      key={idx}
                      className="p-5 rounded-2xl border-2 border-[#E6D9CE] hover:border-[#D94F76] bg-white hover:bg-[#FDEBF0]/30 transition-all space-y-3 shadow-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-serif font-bold text-[#174B3A] text-lg">
                          {altMeal.title}
                        </h4>
                        <span className="text-sm font-extrabold bg-[#E8F0E7] text-[#174B3A] px-3 py-1 rounded-full border border-[#174B3A]/20">
                          {altMeal.calories} kcal | {altMeal.proteinG}g Protein
                        </span>
                      </div>

                      <div className="flex items-center justify-end pt-2 border-t border-[#E6D9CE]">
                        <button
                          onClick={() => handleSwapMeal(swappingTarget, altMeal)}
                          className="px-4 py-1.5 rounded-xl bg-[#174B3A] hover:bg-[#11392C] text-white font-bold text-sm shadow-sm transition-all cursor-pointer"
                        >
                          Use This Meal
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 pt-4 border-t border-[#E6D9CE] text-right">
                <button
                  onClick={() => setSwappingTarget(null)}
                  className="px-5 py-2 rounded-xl bg-[#D94F76] hover:bg-[#BE3E63] font-bold text-sm text-white cursor-pointer shadow-sm"
                >
                  Close Without Swapping
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
