import React, { useState, useEffect, useMemo } from 'react';
import { useDispatch } from 'react-redux';
import {
  Printer,
  RefreshCw,
  Clock,
  Utensils,
  CheckCircle2,
  Edit3,
  Check,
  Ban,
  BookOpen,
  ArrowRight,
  Sparkles,
  CalendarDays,
  Award,
  AlertTriangle,
  RotateCcw,
  Leaf,
  HeartPulse,
  ChevronDown,
  X,
} from 'lucide-react';
import type { MealItemTemplate } from '../../data/diseaseDietData';
import type { DietPlan, MealItem, SwapOption, DayProgress, PlanProgress } from '../../types';
import type { DailyProgressSummary, MealLogItem, ConsumptionStatus } from '../../types/foodTracking';
import { axiosClient } from '../../api/axiosClient';
import { getFoodImage } from '../../utils/foodImages';
import { setSearchQuery } from '../../store/slices/recipeSlice';
import { DailyNutritionProgressDashboard } from './DailyNutritionProgressDashboard';
import { MealTrackingModal } from './MealTrackingModal';
import ayurvedicNutritionBg from '../../assets/ayurvedic_nutrition_bg.jpg';

interface DiseaseMealPlannerProps {
  plan: DietPlan | null;
  conditionName: string;
  subConditionLabel?: string;
  durationDays: number;
  onDurationChange: (days: number) => void;
  dietaryPreference: string;
  allergies: string[];
  userPrakriti: string;
  onPlanUpdated: (updatedPlan: DietPlan) => void;
  onRequestNewPlan: (duration: number) => void;
  onRenewPlan: (duration: number) => void;
  loading?: boolean;
  initialMeals?: {
    breakfast: MealItemTemplate;
    midMorning: MealItemTemplate;
    lunch: MealItemTemplate;
    eveningSnack: MealItemTemplate;
    dinner: MealItemTemplate;
  };
}

interface SlotMeta {
  slotName: string;
  defaultTimeWindow: string;
  tag: string;
}

const SLOT_METADATA: Record<string, SlotMeta> = {
  EARLY_MORNING: {
    slotName: 'Early Morning',
    defaultTimeWindow: '6:30 - 7:00 AM',
    tag: 'Morning Hydration & Tonic',
  },
  MID_MORNING: {
    slotName: 'Early Morning',
    defaultTimeWindow: '6:30 - 7:00 AM',
    tag: 'Morning Hydration & Tonic',
  },
  BREAKFAST: {
    slotName: 'Breakfast',
    defaultTimeWindow: '8:00 - 9:00 AM',
    tag: 'Morning Agni Ignition',
  },
  LUNCH: {
    slotName: 'Lunch',
    defaultTimeWindow: '12:30 - 1:30 PM',
    tag: 'Peak Jatharagni',
  },
  EVENING_SNACK: {
    slotName: 'Evening Snack',
    defaultTimeWindow: '4:30 - 5:30 PM',
    tag: 'Gentle Energy',
  },
  DINNER: {
    slotName: 'Dinner',
    defaultTimeWindow: '7:00 - 8:00 PM',
    tag: 'Early & Light',
  },
};

const SLOT_ORDER = ['EARLY_MORNING', 'MID_MORNING', 'BREAKFAST', 'LUNCH', 'EVENING_SNACK', 'DINNER'];

function isConsumedStatus(status?: string): boolean {
  if (!status) return false;
  const u = status.toUpperCase();
  return u === 'ATE_FULL_MEAL' || u === 'ATE_PARTIAL_MEAL' || u === 'ATE_DIFFERENT_FOOD' || u === 'CONSUMED';
}

function isSkippedStatus(status?: string): boolean {
  if (!status) return false;
  const u = status.toUpperCase();
  return u === 'SKIPPED_MEAL' || u === 'SKIPPED';
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function getDisplayIngredients(meal: MealItem): string[] {
  if (
    meal.keyIngredients &&
    meal.keyIngredients.length > 0 &&
    !(meal.keyIngredients.length === 1 && meal.keyIngredients[0] === 'Traditional Ayurvedic Ingredients')
  ) {
    return meal.keyIngredients;
  }
  const source = `${meal.recipeTitle || ''} ${meal.recipeDescription || ''}`.toLowerCase();
  const knownIngredients: Array<[string, string]> = [
    ['jeera', 'Cumin Seeds'],
    ['cumin', 'Cumin Seeds'],
    ['ajwain', 'Ajwain'],
    ['walnut', 'Walnuts'],
    ['almond', 'Almonds'],
    ['moong', 'Moong Dal'],
    ['spinach', 'Spinach'],
    ['palak', 'Spinach'],
    ['bottle gourd', 'Bottle Gourd'],
    ['lauki', 'Bottle Gourd'],
    ['oats', 'Rolled Oats'],
    ['ragi', 'Ragi Flour'],
    ['jowar', 'Jowar'],
    ['bajra', 'Bajra'],
    ['quinoa', 'Quinoa'],
    ['ginger', 'Fresh Ginger'],
    ['turmeric', 'Turmeric'],
    ['tulsi', 'Tulsi Leaves'],
    ['mint', 'Fresh Mint'],
    ['coriander', 'Coriander'],
    ['makhana', 'Foxnuts (Makhana)'],
    ['coconut', 'Tender Coconut'],
    ['raisin', 'Black Raisins'],
    ['pomegranate', 'Pomegranate'],
    ['methi', 'Fenugreek'],
    ['khichdi', 'Moong Dal & Rice'],
    ['buttermilk', 'Buttermilk (Takra)'],
    ['amla', 'Fresh Amla'],
    ['chia', 'Chia Seeds'],
    ['flax', 'Flaxseeds'],
    ['ghee', 'A2 Ghee'],
  ];
  const matched: string[] = [];
  for (const [kw, label] of knownIngredients) {
    if (source.includes(kw) && !matched.includes(label)) {
      matched.push(label);
      if (matched.length >= 5) break;
    }
  }
  return matched.length > 0 ? matched : ['Whole Grains', 'Fresh Herbs', 'Ayurvedic Spices'];
}

interface MealBenefitBreakdown {
  coreBenefit: string;
  conditionPoints: string[];
  ingredientBenefits: Array<{ ingredient: string; benefit: string }>;
  doshaNote: string;
  safetyDisclaimer?: string;
}

const INGREDIENT_BENEFIT_MAP: Array<[RegExp, string]> = [
  [
    /methi|fenugreek/i,
    'Traditionally valued for warming properties and digestive support; contains soluble fibre that may support digestion and healthy blood glucose levels (further research needed).',
  ],
  [/jeera|cumin/i, 'Traditionally valued in Ayurveda for its warming properties and digestive support (strained in warm infusions; individual tolerance varies).'],
  [/ajwain/i, 'Traditionally valued for its warming properties and digestive support (strained in warm infusions; may trigger symptoms in sensitive digestion).'],
  [/walnut|akshota/i, 'Provides plant-based omega-3 fatty acids (ALA), healthy fats and antioxidants, contributing to a balanced diet.'],
  [
    /almond|vatama/i,
    'Provides healthy fats, plant-based protein, and vitamin E as part of a balanced diet.',
  ],
  [
    /raisin|munakka|draksha/i,
    'Traditionally valued in Ayurveda for its nourishing and cooling properties, offering energy and a small amount of dietary fibre and iron.',
  ],
  [
    /amla|gooseberry|amalaki/i,
    'Traditionally valued for cooling and rejuvenating properties; naturally rich in Vitamin C supporting immune function and non-haem iron absorption.',
  ],
  [
    /coconut/i,
    'Refreshing natural beverage containing electrolytes such as potassium that support normal fluid balance.',
  ],
  [
    /sabja|basil seed/i,
    'Provides dietary fibre and forms a soothing gel-like texture when completely soaked in clean water.',
  ],
  [
    /pomegranate|dadima/i,
    'Traditionally valued as Dadima; provides natural antioxidants, polyphenols, and dietary fibre as part of a balanced diet.',
  ],
  [/tulsi/i, 'Traditionally valued in Ayurveda for its warming and wellness-supporting properties.'],
  [/ginger/i, 'Traditionally used to support digestion and adds a gentle warming flavour.'],
  [/pumpkin seed/i, 'Provides plant-based protein, healthy fats, zinc and other minerals that contribute to normal immune function and overall nutritional health.'],
  [
    /barley|jav/i,
    'Provides beta-glucan soluble fibre, which supports healthy cholesterol levels and may help moderate post-meal blood glucose (contains gluten).',
  ],
  [/mustard/i, 'Aromatic tempering spice used in small measured amounts for flavour.'],
  [/curry leaf|curry leaves/i, 'Aromatic culinary leaves providing micronutrients and fibre in traditional tempering.'],
  [/rock salt|sendha/i, 'Provides seasoning in a limited quantity; still contains sodium and should be restricted in hypertension.'],
  [
    /ragi|finger millet/i,
    'Provides calcium (~344 mg/100g) and dietary fibre; contains phytates that may reduce mineral absorption (sprouting lowers but does not eliminate them). Monitor portion size and total carbohydrates.',
  ],
  [/cardamom/i, 'Adds traditional warming aroma and gentle digestive comfort.'],
  [/almond milk/i, 'Unsweetened fortified almond milk supplies calcium (~450 mg/cup) and Vitamin D (~2.5 µg/cup).'],
  [/jowar|sorghum/i, 'Provides complex carbohydrates, dietary fibre and plant compounds; naturally gluten-free when cross-contamination is prevented.'],
  [/bajra/i, 'Provides plant-based non-heme iron, dietary fibre and minerals; naturally gluten-free subject to purity and cross-contamination control (not a thyroid treatment).'],
  [/moong/i, 'Provides plant-based protein and dietary fibre as part of a balanced meal.'],
  [/spinach|palak/i, 'Contributes folate, non-heme iron, potassium and other micronutrients.'],
  [/oats/i, 'Provides beta-glucan soluble fibre, which can support healthy LDL cholesterol levels as part of a balanced diet.'],
  [/tur dal/i, 'Provides plant-based protein and dietary fibre for steady daily nutrition.'],
  [/sambar spice/i, 'Traditional spice blend used in measured amounts for gentle savoury flavour.'],
  [/red rice|poha/i, 'Provides carbohydrates for energy; commercial flattened rice requires certified gluten-free sourcing for celiac disease.'],
  [/green peas|peas/i, 'Contributes plant protein, dietary fibre and micronutrients.'],
  [/cold-pressed oil/i, 'Measured cooking fat (~1 tsp) used for gentle spice tempering.'],
  [/lemon juice/i, 'Optional fresh lemon juice provides vitamin C, which can improve non-heme iron absorption.'],
  [/pink salt/i, 'Provides trace seasoning in limited quantities; still contains sodium and should be moderated for hypertension.'],
  [/lauki|bottle gourd|alabu/i, 'Contributes moisture, dietary fibre and micronutrients as part of a gentle traditional meal.'],
  [/turai|ridge gourd/i, 'Light, low-calorie soothing vegetable easy to digest at evening meals.'],
  [/karela|bitter gourd/i, 'Contributes dietary fibre and bioactive plant compounds (Tikta Rasa in Ayurveda); does not replace diabetes medication and requires monitoring total meal carbohydrates.'],
  [/quinoa|millet|kangni/i, 'Complete plant amino acids and complex slow-release carbohydrates.'],
  [/makhana|foxnut/i, 'Low-sodium crunchy antioxidant snack keeping heart and kidneys light.'],
  [/chana|chickpea|sattu|besan/i, 'Provides plant-based protein, dietary fibre and minerals as part of a balanced diet.'],
  [/aged parboiled rice|parboiled rice/i, 'Provides carbohydrates and energy; portion size should be monitored for blood glucose management.'],
  [/hing|asafoetida/i, 'Traditional culinary spice used in tiny pinches; verify pure/gluten-free sourcing since commercial compounded hing can contain wheat flour.'],
  [/brown rice/i, 'Whole grain carbohydrate source providing energy and some dietary fibre.'],
  [/ash gourd|white pumpkin/i, 'Contributes hydration (water content) and dietary fibre in a light vegetable stew.'],
  [/rajma|kidney bean/i, 'Provides plant protein, dietary fibre and plant iron; must be soaked overnight and pressure-cooked thoroughly until soft.'],
  [/turmeric/i, 'Curcumin delivers potent anti-inflammatory support and liver detox balance.'],
  [/coriander|mint|pudina/i, 'Cooling digestive herbs that pacify Pitta without suppressing digestive fire.'],
  [/ghee/i, 'Nourishes Ojas and aids fat-soluble vitamin & herbal compound absorption.'],
  [/paneer|tofu|egg/i, 'Bioavailable protein supporting lean muscle repair and steady metabolic rate.'],
  [/zucchini|carrot|french bean|cucumber/i, 'Rich in potassium, crunch, and prebiotic fiber for lighter evening meals.'],
  [/guava|amrood/i, 'Low-GI pectin fiber plus natural vitamin C aiding collagen & digestion.'],
  [/buttermilk|takra|curd/i, 'Natural probiotics supporting healthy gut flora and soothing digestion.'],
];

function buildMealBenefits(
  meal: MealItem,
  conditionName: string,
  userPrakriti: string
): MealBenefitBreakdown {
  const ingredients = getDisplayIngredients(meal);
  const ingredientBenefits = ingredients.slice(0, 4).map((ingredient) => {
    const matched = INGREDIENT_BENEFIT_MAP.find(([regex]) => regex.test(ingredient));
    return {
      ingredient,
      benefit:
        matched?.[1] ||
        'Provides clean whole-food phytonutrients and balanced fiber tailored to your daily meal plan.',
    };
  });

  const conditionPoints: string[] = [];
  if ((meal.fiber ?? 0) >= 6) {
    conditionPoints.push(
      `High dietary fiber (${meal.fiber}g) slows nutrient absorption, supporting satiety, gut motility, and steady energy for ${conditionName}.`
    );
  } else if ((meal.protein ?? 0) >= 12) {
    conditionPoints.push(
      `Strong protein density (${meal.protein}g) helps preserve lean tissue and prevents mid-day energy crashes.`
    );
  } else {
    conditionPoints.push(
      `Light caloric load (${meal.calories} kcal) keeps digestion effortless without sluggishness.`
    );
  }

  if ((meal.ironMg ?? 0) >= 2.5 || (meal.calciumMg ?? 0) >= 60) {
    const parts: string[] = [];
    if ((meal.ironMg ?? 0) >= 2.5) parts.push(`${meal.ironMg} mg Iron`);
    if ((meal.calciumMg ?? 0) >= 60) parts.push(`${meal.calciumMg} mg Calcium`);
    if ((meal.folateMcg ?? 0) >= 30) parts.push(`${meal.folateMcg} mcg Folate`);
    conditionPoints.push(`Delivers key micronutrients: ${parts.join(', ')}.`);
  }

  const coreBenefit =
    meal.whyRecommended ||
    `Carefully portioned for ${conditionName} management while keeping your ${userPrakriti} Prakriti balanced.`;

  const doshaNote =
    meal.ayurvedicProperties ||
    `Formulated to harmonize ${meal.suitableDosha || userPrakriti} Dosha while gently supporting digestive Jatharagni.`;

  const hayLower = `${meal.recipeTitle} ${ingredients.join(' ')}`.toLowerCase();
  const isMethiWater = hayLower.includes('methi') || hayLower.includes('fenugreek');
  const isRaisinsAlmonds =
    (hayLower.includes('raisin') || hayLower.includes('munakka')) && hayLower.includes('almond');
  const isAmlaMint =
    (hayLower.includes('amla') || hayLower.includes('amalaki')) &&
    (hayLower.includes('mint') || hayLower.includes('pudina'));
  const isCoconutSabja =
    hayLower.includes('coconut water') && (hayLower.includes('sabja') || hayLower.includes('basil seed'));
  const isJeeraAjwainWalnut =
    (hayLower.includes('jeera') || hayLower.includes('cumin')) &&
    hayLower.includes('ajwain') &&
    hayLower.includes('walnut');
  const isPomegranateCumin =
    (hayLower.includes('pomegranate') || hayLower.includes('dadima')) &&
    (hayLower.includes('cumin') || hayLower.includes('jeera'));
  const isTulsiGingerPumpkin =
    hayLower.includes('tulsi') && hayLower.includes('ginger') && hayLower.includes('pumpkin');
  const isBarleyUpma =
    (hayLower.includes('barley') || hayLower.includes('jav')) && hayLower.includes('upma');
  const isRagiPorridge =
    (hayLower.includes('ragi') || hayLower.includes('finger millet')) && hayLower.includes('porridge');
  const isMoongCheela =
    hayLower.includes('moong') && hayLower.includes('spinach') && hayLower.includes('cheela');
  const isMethiOatsIdli =
    hayLower.includes('methi') && hayLower.includes('oats') && hayLower.includes('idli');
  const isRedRicePoha =
    hayLower.includes('red rice') && hayLower.includes('poha');
  const isMissiRoti =
    hayLower.includes('besan') && hayLower.includes('missi roti');
  const isQuinoaMoongPoha =
    hayLower.includes('quinoa') && hayLower.includes('moong') && hayLower.includes('poha');
  const isDaliaPorridge =
    (hayLower.includes('broken wheat') || hayLower.includes('dalia')) && hayLower.includes('carrot');
  const isEggWhiteBhurji =
    hayLower.includes('egg white') && hayLower.includes('spinach') && hayLower.includes('jowar');
  const isMoongEggOmelette =
    hayLower.includes('moong') && hayLower.includes('egg white') && hayLower.includes('omelette');
  const isTridoshicKhichdi =
    hayLower.includes('moong') && hayLower.includes('khichdi') && hayLower.includes('lauki');
  const isJowarBhakriUsal =
    hayLower.includes('jowar') && hayLower.includes('moong usal');
  const isPhulkaDalKarela =
    hayLower.includes('phulka') && hayLower.includes('tur dal') && hayLower.includes('karela');
  const isBajraPalakDal =
    hayLower.includes('bajra') && hayLower.includes('palak dal');
  const isBrownRiceRasam =
    hayLower.includes('brown rice') && hayLower.includes('rasam');
  const safetyDisclaimer = isMethiWater
    ? 'People taking diabetes medication should consult a healthcare professional before consuming fenugreek regularly, as it may lower blood glucose. Avoid medicinal quantities during pregnancy.'
    : isRaisinsAlmonds
      ? 'This recipe is a general nutritional snack and is not a substitute for medical treatment. People with almond allergies should avoid it. Individuals with diabetes should consider the carbohydrate content when planning their meals.'
      : isAmlaMint
        ? 'People with acid reflux may find amla or mint irritating. Individuals taking glucose-lowering medication should consult a healthcare professional before regularly using amla in medicinal quantities.'
        : isCoconutSabja
          ? 'People with chronic kidney disease, high blood potassium or those taking certain potassium-affecting medications should consult a healthcare professional before regularly consuming tender coconut water. Always soak sabja seeds completely before consumption.'
          : isJeeraAjwainWalnut
            ? 'People with walnut allergies should avoid this recipe. Individuals with IBS or sensitive digestion should monitor their tolerance to cumin and ajwain. This recipe is a general dietary beverage and is not a substitute for medical treatment.'
            : isPomegranateCumin
              ? 'This recipe is a general nutritional snack and is not a substitute for medical treatment. People with acid reflux should monitor their tolerance to pomegranate. Wash the fruit thoroughly before consumption.'
              : isTulsiGingerPumpkin
                ? 'Use unsalted pumpkin seeds. People taking blood-thinning or glucose-lowering medication should consult their healthcare professional before using Tulsi or ginger regularly in medicinal quantities. Avoid medicinal quantities of Tulsi during pregnancy unless approved by a healthcare professional.'
                : isBarleyUpma
                  ? 'Contains gluten: barley contains gluten and is not suitable for celiac disease or gluten sensitivity. Rock salt still contains sodium—limit quantity for blood pressure control. A2 cow ghee is optional and adds saturated fat.'
                  : isRagiPorridge
                    ? 'Monitor portion size and total carbohydrate intake (do not assume ragi is low glycemic). Ragi contains phytates that may reduce mineral absorption; sprouting helps reduce but does not eliminate phytates. Use unsweetened fortified almond milk where plant milk is chosen, and avoid almonds/almond milk if allergic.'
                    : isMoongCheela
                      ? 'Pink salt still contains sodium—use in a limited quantity. Measure ghee (~1 tsp) and cook the cheela thoroughly on both sides. Wash spinach, mint, and coriander leaves thoroughly (especially during pregnancy). Monitor serving size and total carbohydrate intake rather than assuming the dish is automatically diabetes-safe.'
                      : isMethiOatsIdli
                        ? 'Use plain, unsweetened yogurt (or water for dairy-free). Keep added salt limited—total sodium (~432.6 mg/serving) accounts for added salt plus sodium from yogurt and vegetables. Measure ghee/oil (~3 g) and ensure idlis and sambar are thoroughly cooked. Do not assume diabetes-safe; monitor serving size and total carbohydrates.'
                        : isRedRicePoha
                          ? 'Pink salt still contains sodium—keep added salt limited. Measure cold-pressed oil (1 tsp). Omit optional lemon juice if GERD/acid reflux is triggered. Not universally allergy-safe. For celiac disease, use certified gluten-free poha and dedicated clean cookware to prevent cross-contamination.'
                          : isMissiRoti
                            ? 'GERD tolerance varies: adjust ajwain spices and omit optional mint or lemon juice in the coriander dip if they trigger reflux. Measure ghee (~4 g) to control saturated fat (~2.8 g from ghee), keep added salt limited, and monitor carbohydrate portions for diabetes.'
                            : isQuinoaMoongPoha
                              ? 'For celiac disease, use certified gluten-free quinoa, poha, and spices and prevent cross-contamination during preparation. Monitor carbohydrate portions (~52.6 g/serving) if managing diabetes.'
                              : isDaliaPorridge
                                ? 'Not suitable for Celiac Disease, Wheat Allergy, or Gluten-Free diets (whole wheat contains gluten). Whole wheat contains fructans that may trigger IBS in some individuals. For pregnancy safety, wash carrots thoroughly, cook dalia completely, and prepare hygienically.'
                                : isEggWhiteBhurji
                                  ? 'Diet Type: Eggetarian (not suitable for vegetarian or vegan diets). Naturally gluten-free only if jowar flour is certified pure and protected from cross-contamination. Egg whites contain minimal Vitamin B12 (~0.1 µg per 3 whites; B12 is mainly in yolk) and minimal iron; spinach provides the plant non-heme iron.'
                                  : isMoongEggOmelette
                                    ? 'Diet Type: Eggetarian (Main Protein Sources: Egg Whites and Yellow Moong Dal). Contains Gluten (whole wheat phulka) — not suitable for Celiac Disease, Wheat Allergy, or strict Gluten-Free diets. Measure cooking oil/ghee (~1 tsp) and monitor phulka portion size.'
                                    : isTridoshicKhichdi
                                      ? 'Diet Type: Vegetarian (contains A2 cow ghee dairy fat; Main Protein Source: Yellow Moong Dal). Gluten-free only provided all ingredients (including hing/asafoetida) are uncontaminated and certified gluten-free. Limit added rock salt for hypertension, monitor carbohydrate portion (~60.1 g carbs/bowl) for diabetes, and monitor individual tolerance to ghee or moong dal for GERD/IBS.'
                                      : isJowarBhakriUsal
                                        ? 'Diet Type: Vegetarian | Dosha Compatibility: Pitta-friendly (traditional classification; does not determine clinical suitability). Food Safety: Thoroughly cook sprouted moong (never serve raw or lightly cooked sprouts to pregnant users) and prepare unsweetened Takra using pasteurized curd (low-fat preferred for high cholesterol). Subject to gluten cross-contamination control for Celiac Disease; monitor total carbs (~68.7 g) for Diabetes and limit added rock salt for Hypertension.'
                                        : isPhulkaDalKarela
                                          ? 'Diet Type: Vegetarian (Main Protein Source: Tur Dal) | Gluten Status: Contains Gluten (whole wheat phulkas) — unsuitable for Celiac Disease, Wheat Allergy, or strict Gluten-Free diets. Ayurvedic Taste: Tikta Rasa from Karela (kept separate from clinical suitability). Note: Karela does not treat diabetes or replace diabetes medication; account for total carbohydrates (~71.7 g from 2 phulkas + dal + vegetables) and measured oil (~1 tsp).'
                                          : isBajraPalakDal
                                            ? 'Diet Type: Vegetarian | Highlights: Plant-based Iron (8.9 mg), Folate (195.7 µg), Protein (18.0 g) & Fiber (14.6 g); Vitamin C from Lemon supports non-heme iron absorption. Does not cure anemia, replace prescribed iron/folate supplements during pregnancy, or treat thyroid disorders. Wash spinach and carrots thoroughly for pregnancy safety, keep added rock salt limited for hypertension, and verify pure bajra flour for Celiac Disease.'
                                            : isBrownRiceRasam
                                              ? 'Diet Type: Vegetarian | Dairy-Free, Gluten-Free & Nut-Free (subject to ingredient purity, sourcing, and cross-contamination control—not guaranteed allergen-free). GERD: black pepper may trigger reflux; omit or reduce for a milder preparation. Diabetes: monitor total carbohydrates (~68.0 g) and portion size. Digestive Sensitivity: moong dal may cause gas or bloating in some individuals. Pregnancy: prepare hygienically and cook thoroughly; does not supply all pregnancy nutrients.'
                                              : undefined;

  return {
    coreBenefit,
    conditionPoints,
    ingredientBenefits,
    doshaNote,
    safetyDisclaimer,
  };
}

export const DiseaseMealPlanner: React.FC<DiseaseMealPlannerProps> = ({
  plan,
  conditionName,
  subConditionLabel,
  durationDays,
  onDurationChange,
  dietaryPreference,
  allergies,
  userPrakriti,
  onPlanUpdated,
  onRequestNewPlan,
  onRenewPlan,
  loading = false,
}) => {
  const dispatch = useDispatch();

  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [updatingItemId, setUpdatingItemId] = useState<number | null>(null);

  // Swap modal state
  const [swapTargetMeal, setSwapTargetMeal] = useState<MealItem | null>(null);
  const [swapOptions, setSwapOptions] = useState<SwapOption[]>([]);
  const [loadingSwapOptions, setLoadingSwapOptions] = useState<boolean>(false);
  const [swapping, setSwapping] = useState<boolean>(false);

  // Detailed tracking modal state (for Partial, Different food, Custom time, Reset)
  const [trackingTargetMeal, setTrackingTargetMeal] = useState<MealItem | null>(null);

  // Confirm Get New Diet Plan modal state
  const [showConfirmNewPlanModal, setShowConfirmNewPlanModal] = useState<boolean>(false);
  const [newPlanDurationChoice, setNewPlanDurationChoice] = useState<number>(durationDays);

  // Renewal modal state
  const [showRenewModal, setShowRenewModal] = useState<boolean>(false);
  const [renewDurationChoice, setRenewDurationChoice] = useState<number>(durationDays);

  // Editable planned time windows per slot
  const [customPlannedTimes, setCustomPlannedTimes] = useState<Record<string, string>>({});
  const [editingTimeKey, setEditingTimeKey] = useState<string | null>(null);
  const [tempTimeInput, setTempTimeInput] = useState<string>('');

  // Meal Benefit Tab state per meal card
  const [expandedBenefitMealId, setExpandedBenefitMealId] = useState<number | null>(null);
  const [activeBenefitSubTab, setActiveBenefitSubTab] = useState<'HEALTH' | 'AYURVEDA'>('HEALTH');

  const effectiveDuration = plan?.durationDays || durationDays || 7;

  // Keep selectedDay within bounds & snap to activeDayIndex when a new plan loads
  useEffect(() => {
    setNewPlanDurationChoice(effectiveDuration);
    setRenewDurationChoice(effectiveDuration);
    if (plan?.planProgress?.activeDayIndex) {
      const act = plan.planProgress.activeDayIndex;
      if (act >= 1 && act <= effectiveDuration) {
        setSelectedDay(act);
        return;
      }
    }
    setSelectedDay((prev) => (prev >= 1 && prev <= effectiveDuration ? prev : 1));
  }, [plan?.id, effectiveDuration]);

  // Compute planProgress locally as fallback/guarantee if planProgress wasn't hydrated
  const computedProgress: PlanProgress = useMemo(() => {
    if (plan?.planProgress && plan.planProgress.days && plan.planProgress.days.length === effectiveDuration) {
      return plan.planProgress;
    }
    const allMeals = plan?.meals || [];
    const days: DayProgress[] = [];
    let completedDays = 0;
    let totalMeals = 0;
    let totalConsumed = 0;
    let totalSkipped = 0;
    let totalPending = 0;
    let firstIncomplete: number | null = null;

    for (let d = 1; d <= effectiveDuration; d++) {
      const dayItems = allMeals.filter((m) => (m.dayIndex || 1) === d);
      let dConsumed = 0;
      let dSkipped = 0;
      let dPending = 0;
      let pCal = 0, pProt = 0, pCarb = 0, pFat = 0, pFib = 0;
      let cCal = 0, cProt = 0, cCarb = 0, cFat = 0, cFib = 0;

      dayItems.forEach((item) => {
        pCal += item.calories || 0;
        pProt += item.protein || 0;
        pCarb += item.carbs || 0;
        pFat += item.fat || 0;
        pFib += item.fiber || 0;

        if (isConsumedStatus(item.consumptionStatus)) {
          dConsumed++;
          cCal += item.actualCalories ?? item.calories ?? 0;
          cProt += item.actualProtein ?? item.protein ?? 0;
          cCarb += item.actualCarbs ?? item.carbs ?? 0;
          cFat += item.actualFat ?? item.fat ?? 0;
          cFib += item.actualFiber ?? item.fiber ?? 0;
        } else if (isSkippedStatus(item.consumptionStatus)) {
          dSkipped++;
        } else {
          dPending++;
        }
      });

      const done = dayItems.length > 0 && dPending === 0;
      if (done) {
        completedDays++;
      } else if (firstIncomplete === null) {
        firstIncomplete = d;
      }

      totalMeals += dayItems.length;
      totalConsumed += dConsumed;
      totalSkipped += dSkipped;
      totalPending += dPending;

      days.push({
        dayIndex: d,
        dayLabel: `Day ${d}`,
        status: done ? 'COMPLETED' : 'UPCOMING',
        totalMeals: dayItems.length,
        mealsConsumed: dConsumed,
        mealsSkipped: dSkipped,
        mealsPending: dPending,
        plannedCalories: round1(pCal),
        plannedProtein: round1(pProt),
        plannedCarbs: round1(pCarb),
        plannedFat: round1(pFat),
        plannedFiber: round1(pFib),
        consumedCalories: round1(cCal),
        consumedProtein: round1(cProt),
        consumedCarbs: round1(cCarb),
        consumedFat: round1(cFat),
        consumedFiber: round1(cFib),
      });
    }

    const activeDay = firstIncomplete ?? effectiveDuration;
    days.forEach((dp) => {
      if (dp.status !== 'COMPLETED' && dp.dayIndex === activeDay) {
        dp.status = 'ACTIVE';
      }
    });

    const denom = Math.max(1, totalMeals);
    return {
      totalDays: effectiveDuration,
      completedDays,
      remainingDays: Math.max(0, effectiveDuration - completedDays),
      activeDayIndex: activeDay,
      totalMeals,
      mealsConsumed: totalConsumed,
      mealsSkipped: totalSkipped,
      mealsPending: totalPending,
      overallProgressPct: round1((totalConsumed * 100) / denom),
      trackedCompletionPct: round1(((totalConsumed + totalSkipped) * 100) / denom),
      planCompleted: completedDays === effectiveDuration && totalMeals > 0,
      days,
    };
  }, [plan, effectiveDuration]);

  // Meals for the currently selected day (strictly sorted Early Morning -> Dinner)
  const dayMeals: MealItem[] = useMemo(() => {
    const raw = (plan?.meals || []).filter((m) => (m.dayIndex || 1) === selectedDay);
    return [...raw].sort((a, b) => {
      const idxA = SLOT_ORDER.indexOf(a.mealType);
      const idxB = SLOT_ORDER.indexOf(b.mealType);
      return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
    });
  }, [plan, selectedDay]);

  const currentDayProgress: DayProgress | undefined = computedProgress.days.find(
    (d) => d.dayIndex === selectedDay
  );

  // Daily Summary object adapted for DailyNutritionProgressDashboard (STRICTLY VERIFIED CONSUMPTION ONLY)
  const selectedDayDashboardSummary: DailyProgressSummary = useMemo(() => {
    const tCal = currentDayProgress?.plannedCalories || 1850;
    const tProt = currentDayProgress?.plannedProtein || 65;
    const tCarb = currentDayProgress?.plannedCarbs || 225;
    const tFat = currentDayProgress?.plannedFat || 55;
    const tFib = currentDayProgress?.plannedFiber || 35;

    const cCal = currentDayProgress?.consumedCalories || 0;
    const cProt = currentDayProgress?.consumedProtein || 0;
    const cCarb = currentDayProgress?.consumedCarbs || 0;
    const cFat = currentDayProgress?.consumedFat || 0;
    const cFib = currentDayProgress?.consumedFiber || 0;

    const totalMealsForDay = dayMeals.length || 5;
    const trackedCount = (currentDayProgress?.mealsConsumed || 0) + (currentDayProgress?.mealsSkipped || 0);
    const consumedCount = currentDayProgress?.mealsConsumed || 0;
    const skippedCount = currentDayProgress?.mealsSkipped || 0;

    let friendlyMsg = `Day ${selectedDay} has not been tracked yet.`;
    if (trackedCount > 0) {
      if (trackedCount === totalMealsForDay) {
        friendlyMsg = skippedCount === 0
          ? `Day ${selectedDay} completed! All ${totalMealsForDay} meals confirmed as consumed.`
          : `Day ${selectedDay} verified (${consumedCount} consumed, ${skippedCount} skipped).`;
      } else {
        friendlyMsg = `Day ${selectedDay}: ${consumedCount} meal(s) consumed, ${totalMealsForDay - trackedCount} pending.`;
      }
    }

    return {
      date: `Day ${selectedDay}`,
      totalPlannedMeals: totalMealsForDay,
      totalMealsTracked: trackedCount,
      totalMealsSkipped: skippedCount,
      totalMealsConsumed: consumedCount,
      trackingCompletionPercentage: round1((consumedCount / Math.max(1, totalMealsForDay)) * 100),
      totalCaloriesConsumed: cCal,
      totalProteinConsumed: cProt,
      totalCarbsConsumed: cCarb,
      totalFatConsumed: cFat,
      totalFiberConsumed: cFib,
      targetCalories: tCal,
      targetProtein: tProt,
      targetCarbs: tCarb,
      targetFat: tFat,
      targetFiber: tFib,
      remainingCalories: Math.max(0, round1(tCal - cCal)),
      remainingProtein: Math.max(0, round1(tProt - cProt)),
      remainingCarbs: Math.max(0, round1(tCarb - cCarb)),
      remainingFat: Math.max(0, round1(tFat - cFat)),
      remainingFiber: Math.max(0, round1(tFib - cFib)),
      caloriesProgressPct: Math.min(100, round1((cCal / Math.max(1, tCal)) * 100)),
      proteinProgressPct: Math.min(100, round1((cProt / Math.max(1, tProt)) * 100)),
      carbsProgressPct: Math.min(100, round1((cCarb / Math.max(1, tCarb)) * 100)),
      fatProgressPct: Math.min(100, round1((cFat / Math.max(1, tFat)) * 100)),
      fiberProgressPct: Math.min(100, round1((cFib / Math.max(1, tFib)) * 100)),
      friendlyMessage: friendlyMsg,
      mealLogs: [],
      mealLogsBySlot: {},
    };
  }, [currentDayProgress, dayMeals.length, selectedDay]);

  const handleViewRecipe = (recipeTitle: string) => {
    dispatch(setSearchQuery(recipeTitle));
    sessionStorage.setItem('ayurwell_recipe_search', recipeTitle);
    window.dispatchEvent(new CustomEvent('navigate-tab', { detail: 'recipes' }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Update meal status (Consumed, Skipped, Partial, Different Food, Not Tracked)
  const updateMealStatusInBackend = async (
    meal: MealItem,
    payload: {
      consumptionStatus: ConsumptionStatus | 'CONSUMED' | 'NOT_TRACKED';
      actualFoodTitle?: string;
      actualFoodDescription?: string;
      consumptionPercentage?: number;
      quantityConsumed?: string;
      consumedAtTime?: string;
      calories?: number;
      proteinGrams?: number;
      carbsGrams?: number;
      fatGrams?: number;
      fiberGrams?: number;
    }
  ) => {
    if (!plan) return;
    setUpdatingItemId(meal.id);
    try {
      const res = await axiosClient.post<DietPlan>(
        `/diet/plans/${plan.id}/meals/${meal.id}/status`,
        payload
      );
      if (res.data) {
        onPlanUpdated(res.data);
      }
    } catch (err) {
      console.warn('Backend status update failed, applying local state:', err);
      // Fallback local update
      const updatedMeals = plan.meals.map((m) => {
        if (m.id !== meal.id) return m;
        const st = payload.consumptionStatus;
        if (st === 'NOT_TRACKED') {
          return {
            ...m,
            consumptionStatus: 'NOT_TRACKED',
            actualFoodTitle: undefined,
            actualFoodDescription: undefined,
            consumptionPercentage: undefined,
            quantityConsumed: undefined,
            consumedAtTime: undefined,
            actualCalories: undefined,
            actualProtein: undefined,
            actualCarbs: undefined,
            actualFat: undefined,
            actualFiber: undefined,
          };
        }
        if (st === 'SKIPPED_MEAL') {
          return {
            ...m,
            consumptionStatus: 'SKIPPED_MEAL',
            actualFoodTitle: 'Skipped',
            quantityConsumed: '0% (Skipped)',
            actualCalories: 0,
            actualProtein: 0,
            actualCarbs: 0,
            actualFat: 0,
            actualFiber: 0,
          };
        }
        return {
          ...m,
          consumptionStatus: st,
          actualFoodTitle: payload.actualFoodTitle || m.recipeTitle,
          actualFoodDescription: payload.actualFoodDescription || m.recipeDescription,
          consumptionPercentage: payload.consumptionPercentage ?? 100,
          quantityConsumed: payload.quantityConsumed || '100% (Full Meal)',
          consumedAtTime: payload.consumedAtTime,
          actualCalories: payload.calories ?? m.calories,
          actualProtein: payload.proteinGrams ?? m.protein,
          actualCarbs: payload.carbsGrams ?? (m.carbs || 0),
          actualFat: payload.fatGrams ?? (m.fat || 0),
          actualFiber: payload.fiberGrams ?? (m.fiber || 0),
        };
      });
      onPlanUpdated({ ...plan, meals: updatedMeals, planProgress: undefined });
    } finally {
      setUpdatingItemId(null);
    }
  };

  // Quick 1-click Consumed
  const handleQuickConsumed = (meal: MealItem) => {
    const now = new Date();
    let h = now.getHours();
    const min = String(now.getMinutes()).padStart(2, '0');
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    const formattedNow = `${h}:${min} ${ampm}`;

    updateMealStatusInBackend(meal, {
      consumptionStatus: 'ATE_FULL_MEAL',
      actualFoodTitle: meal.recipeTitle,
      actualFoodDescription: meal.recipeDescription,
      consumptionPercentage: 100,
      quantityConsumed: meal.plannedPortion ? `100% (${meal.plannedPortion})` : '100% (Full Meal)',
      consumedAtTime: formattedNow,
      calories: meal.calories,
      proteinGrams: meal.protein,
      carbsGrams: meal.carbs || 0,
      fatGrams: meal.fat || 0,
      fiberGrams: meal.fiber || 0,
    });
  };

  // Quick 1-click Skipped
  const handleQuickSkipped = (meal: MealItem) => {
    updateMealStatusInBackend(meal, {
      consumptionStatus: 'SKIPPED_MEAL',
      actualFoodTitle: 'Skipped',
      consumptionPercentage: 0,
      quantityConsumed: '0% (Skipped)',
      calories: 0,
      proteinGrams: 0,
      carbsGrams: 0,
      fatGrams: 0,
      fiberGrams: 0,
    });
  };

  // Open Swap modal & fetch condition/dosha/allergy-filtered options from backend
  const handleOpenSwap = async (meal: MealItem) => {
    setSwapTargetMeal(meal);
    setLoadingSwapOptions(true);
    setSwapOptions([]);
    try {
      const normalizedDosha = (userPrakriti || 'TRIDOSHA').toUpperCase().replace(/[^A-Z_]/g, '_');
      const validDosha = ['VATA', 'PITTA', 'KAPHA', 'TRIDOSHA', 'VATA_PITTA', 'PITTA_KAPHA', 'VATA_KAPHA'].includes(normalizedDosha)
        ? normalizedDosha
        : 'TRIDOSHA';

      const res = await axiosClient.get<SwapOption[]>('/diet/swap-options', {
        params: {
          mealType: meal.mealType,
          disease: conditionName,
          dosha: validDosha,
          dietaryPref: dietaryPreference || 'Vegetarian',
          allergies: allergies.filter((a) => a.toLowerCase() !== 'none').join(','),
          excludeTitle: meal.recipeTitle,
        },
      });
      if (Array.isArray(res.data)) {
        setSwapOptions(res.data);
      }
    } catch (err) {
      console.warn('Swap options fetch failed:', err);
    } finally {
      setLoadingSwapOptions(false);
    }
  };

  // Confirm Swap of ONLY the single selected meal item
  const handleSelectSwapOption = async (opt: SwapOption) => {
    if (!plan || !swapTargetMeal) return;
    setSwapping(true);
    try {
      const res = await axiosClient.post<DietPlan>(`/diet/plans/${plan.id}/swap`, {
        mealItemId: swapTargetMeal.id,
        dayIndex: swapTargetMeal.dayIndex || selectedDay,
        mealType: swapTargetMeal.mealType,
        newTitle: opt.title,
        newDescription: opt.description,
        plannedPortion: opt.plannedPortion || '1 standard serving',
        calories: opt.calories,
        protein: opt.protein,
        carbs: opt.carbs,
        fat: opt.fat,
        fiber: opt.fiber,
        ironMg: opt.ironMg,
        calciumMg: opt.calciumMg,
        vitaminB12Mcg: opt.vitaminB12Mcg,
        costInr: opt.costInr,
        suitableDosha: opt.suitableDosha,
        keyIngredients: opt.keyIngredients,
        whyRecommended: opt.whyRecommended,
        ayurvedicProperties: opt.ayurvedicProperties,
      });
      if (res.data) {
        onPlanUpdated(res.data);
      }
      setSwapTargetMeal(null);
    } catch (err) {
      console.warn('Backend swap failed, updating locally:', err);
      const updatedMeals = plan.meals.map((m) =>
        m.id === swapTargetMeal.id
          ? {
              ...m,
              recipeTitle: opt.title,
              recipeDescription: opt.description,
              plannedPortion: opt.plannedPortion || m.plannedPortion,
              calories: opt.calories,
              protein: opt.protein,
              carbs: opt.carbs,
              fat: opt.fat,
              fiber: opt.fiber,
              suitableDosha: opt.suitableDosha,
              whyRecommended: opt.whyRecommended,
              consumptionStatus: 'NOT_TRACKED',
              actualFoodTitle: undefined,
              actualCalories: undefined,
            }
          : m
      );
      onPlanUpdated({ ...plan, meals: updatedMeals, planProgress: undefined });
      setSwapTargetMeal(null);
    } finally {
      setSwapping(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const getMealTemplateForModal = (meal: MealItem): MealItemTemplate => ({
    title: meal.recipeTitle,
    description: meal.recipeDescription,
    portion: meal.plannedPortion || '1 standard serving',
    calories: meal.calories || 0,
    protein: meal.protein || 0,
    carbs: meal.carbs || 0,
    fat: meal.fat || 0,
    fiber: meal.fiber || 0,
    keyMicros: `Iron: ${meal.ironMg || 2}mg`,
    ayurvedicRationale: meal.whyRecommended || 'Ayurvedic Pathya formulation',
    swapAlternatives: [],
  });

  const getExistingLogForModal = (meal: MealItem): MealLogItem | undefined => {
    if (!meal.consumptionStatus || meal.consumptionStatus === 'NOT_TRACKED') return undefined;
    return {
      logDate: `Day ${selectedDay}`,
      mealSlot: meal.mealType,
      consumptionStatus: meal.consumptionStatus as ConsumptionStatus,
      plannedFoodTitle: meal.recipeTitle,
      plannedFoodDescription: meal.recipeDescription,
      actualFoodTitle: meal.actualFoodTitle || meal.recipeTitle,
      actualFoodDescription: meal.actualFoodDescription,
      consumptionPercentage: meal.consumptionPercentage ?? 100,
      quantityConsumed: meal.quantityConsumed,
      consumedAtTime: meal.consumedAtTime,
      calories: meal.actualCalories ?? meal.calories,
      proteinGrams: meal.actualProtein ?? meal.protein,
      carbsGrams: meal.actualCarbs ?? (meal.carbs || 0),
      fatGrams: meal.actualFat ?? (meal.fat || 0),
      fiberGrams: meal.actualFiber ?? (meal.fiber || 0),
    };
  };

  return (
    <div className="space-y-7 print:space-y-3">
      {/* PRINT-ONLY CLINICAL HEADER */}
      <div className="hidden print:block rounded-2xl border-2 border-[#1B4D3E] bg-[#FAF8F5] p-4 text-[#1B4D3E] print-avoid-break">
        <div className="flex items-start justify-between gap-4 border-b border-[#D8CEBA] pb-2.5">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-amber-800 block">
              AyurWell • Therapeutic Diet Plan
            </span>
            <h2 className="text-xl font-serif font-bold text-[#1B4D3E] mt-0.5">
              {conditionName}{subConditionLabel ? ` — ${subConditionLabel}` : ''}
            </h2>
          </div>
          <div className="text-right text-[10px] text-gray-600 shrink-0">
            <span className="inline-block px-2.5 py-1 rounded-md border border-[#1B4D3E] bg-emerald-50 font-bold text-[#1B4D3E] uppercase">
              Day {selectedDay} of {effectiveDuration}
            </span>
            <span className="block mt-1">Printed {new Date().toLocaleDateString()}</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 pt-2 text-[11px] text-gray-800">
          <span><strong>Prakriti:</strong> {userPrakriti || 'Balanced'}</span>
          <span>•</span>
          <span><strong>Diet Style:</strong> {dietaryPreference}</span>
          <span>•</span>
          <span><strong>Excludes:</strong> {allergies.length > 0 ? allergies.join(', ') : 'None'}</span>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* TOP SECTION: PERSONALIZED DIET PLAN + 1–7 DAY DURATION SELECTOR */}
      {/* ========================================================================= */}
      <div className="print:hidden relative overflow-hidden rounded-[28px] border border-[#DCE7D3] shadow-sm hover:shadow-xl hover:border-emerald-300 transition-all duration-500 ease-out group">
        {/* Ambient Animated Ayurvedic Nutrition Background Image */}
        <div
          className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 ease-out group-hover:scale-[1.04] animate-ambient-zoom"
          style={{ backgroundImage: `url(${ayurvedicNutritionBg})` }}
        />

        {/* Soft Frosted Cream Scrim for Crisp Typography & Contrast */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#FAF8F5]/95 via-[#FAF8F5]/86 to-[#FAF8F5]/55 sm:from-[#FAF8F5]/95 sm:via-[#FAF8F5]/82 sm:to-[#FAF8F5]/45 pointer-events-none" />

        {/* Subtle Botanical Emerald Glow */}
        <div className="absolute -left-16 -top-16 w-72 h-72 bg-emerald-200/35 rounded-full blur-3xl pointer-events-none animate-soft-pulse" />
        <div className="absolute -right-12 -bottom-16 w-64 h-64 bg-amber-200/25 rounded-full blur-3xl pointer-events-none animate-soft-pulse" />

        {/* Foreground Content */}
        <div className="relative z-10 p-6 sm:p-8 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E7E0D3]/80 pb-5">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                {/* Shimmering Plan Badge */}
                <span className="relative overflow-hidden inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#1B4D3E] bg-emerald-100/90 backdrop-blur-xs px-3.5 py-1 rounded-full border border-emerald-300/80 shadow-2xs">
                  <span className="absolute inset-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/70 to-transparent pointer-events-none animate-shimmer-sweep" />
                  <Sparkles className="w-3.5 h-3.5 text-emerald-700 animate-gentle-float relative z-10" />
                  <span className="relative z-10">{effectiveDuration}-Day Personalized Diet Plan</span>
                </span>
                {subConditionLabel && (
                  <span className="text-[11px] font-semibold text-emerald-900 bg-white/90 backdrop-blur-xs px-3 py-1 rounded-full border border-emerald-200 shadow-2xs">
                    {subConditionLabel}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#1B4D3E] to-[#256753] text-white flex items-center justify-center shadow-md shrink-0 group-hover:rotate-3 group-hover:scale-105 transition-transform duration-300">
                  <Utensils className="w-5 h-5 text-emerald-200" />
                </div>
                <h3 className="text-xl sm:text-2xl lg:text-[26px] font-serif font-bold text-gray-900 tracking-tight group-hover:text-emerald-950 transition-colors">
                  Interactive Multi-Day Meal Schedule
                </h3>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 print:hidden self-start lg:self-center">
              <button
                type="button"
                onClick={handlePrint}
                className="px-4 py-2 text-xs rounded-xl bg-white/95 backdrop-blur-xs border border-gray-300/90 hover:border-[#1B4D3E] hover:bg-emerald-50 text-gray-800 hover:text-[#1B4D3E] flex items-center gap-2 transition-all duration-300 font-bold cursor-pointer shadow-2xs hover:shadow-sm hover:-translate-y-0.5 active:scale-95"
              >
                <Printer className="w-3.5 h-3.5 text-emerald-700" />
                <span>Print Plan</span>
              </button>
            </div>
          </div>

          {/* 1–7 DAY INTERACTIVE FROSTED GLASS DURATION SELECTOR */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 bg-white/85 backdrop-blur-md rounded-2xl p-4 sm:p-4.5 border border-[#E0D9CB]/90 shadow-xs hover:shadow-md transition-all duration-300">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1B4D3E] to-[#256753] text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform duration-300">
                <CalendarDays className="w-4.5 h-4.5 text-emerald-200 animate-gentle-float" />
              </div>
              <div>
                <span className="text-xs font-bold text-gray-900 block">Diet Plan Duration</span>
                <span className="text-[11px] text-gray-600 flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Currently active:{' '}
                  <strong className="text-[#1B4D3E]">
                    {effectiveDuration} {effectiveDuration === 1 ? 'Day' : 'Days'}
                  </strong>
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {[1, 2, 3, 4, 5, 6, 7].map((days) => {
                const isSelected = effectiveDuration === days;
                return (
                  <button
                    key={days}
                    type="button"
                    disabled={loading}
                    onClick={() => {
                      if (days !== effectiveDuration) {
                        onDurationChange(days);
                      }
                    }}
                    className={`relative overflow-hidden px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer disabled:opacity-50 hover:-translate-y-0.5 active:scale-95 ${
                      isSelected
                        ? 'bg-gradient-to-r from-[#1B4D3E] to-[#24614F] text-white shadow-md ring-2 ring-emerald-500/25 scale-[1.03]'
                        : 'bg-white/95 text-gray-700 border border-[#E0D9CB] hover:border-emerald-500 hover:bg-emerald-50/80 hover:text-[#1B4D3E] shadow-2xs'
                    }`}
                  >
                    {isSelected && (
                      <span className="absolute inset-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none animate-shimmer-sweep" />
                    )}
                    <span className="relative z-10">
                      {days} {days === 1 ? 'Day' : 'Days'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* PLAN COMPLETION & RENEWAL BANNER (WHEN FINAL DAY COMPLETED) */}
      {/* ========================================================================= */}
      {computedProgress.planCompleted && (
        <div className="print:hidden bg-gradient-to-r from-[#1B4D3E] via-[#215E4C] to-[#1B4D3E] text-white rounded-3xl p-6 sm:p-8 shadow-lg border border-emerald-700 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 animate-in fade-in duration-500">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-400/20 border border-emerald-300/40 flex items-center justify-center shrink-0">
              <Award className="w-8 h-8 text-amber-300" />
            </div>
            <div className="space-y-1">
              <span className="inline-block px-3 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-400/20 text-amber-200 border border-amber-300/30">
                Plan Cycle Completed
              </span>
              <h3 className="text-xl sm:text-2xl font-serif font-bold text-white">
                Your {effectiveDuration}-Day Diet Plan is Completed!
              </h3>
              <p className="text-xs sm:text-sm text-emerald-100/90">
                You completed all {effectiveDuration} days ({computedProgress.mealsConsumed} meals consumed). Your health profile and preferences are saved—start your next fresh cycle anytime!
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setRenewDurationChoice(effectiveDuration);
              setShowRenewModal(true);
            }}
            className="px-6 py-3 rounded-2xl bg-white hover:bg-emerald-50 text-[#1B4D3E] font-bold text-xs sm:text-sm shadow-md transition-all flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-emerald-700" />
            <span>Update Diet Plan</span>
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MIDDLE SECTION: DAY NAVIGATION TABS & 5 MEAL CARDS */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-3xl print:rounded-none p-6 sm:p-8 print:p-0 shadow-sm print:shadow-none border border-[#E7E0D3] print:border-0 space-y-6 print:space-y-3">
        {/* DAY-WISE NAVIGATION TABS (Day 1 .. Day N, grouped by Week for Monthly plans) */}
        <div className="space-y-3 print:hidden">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
                Daily Schedule Navigation ({effectiveDuration >= 28 ? `Monthly • ${effectiveDuration} Days` : effectiveDuration === 7 ? 'Weekly • 7 Days' : `${effectiveDuration} ${effectiveDuration === 1 ? 'Day' : 'Days'}`})
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                Auto-Refreshes Monthly
              </span>
            </div>
            <span className="text-[11px] text-gray-500 font-medium">
              Viewing <strong className="text-[#1B4D3E]">Day {selectedDay}</strong> of {effectiveDuration}
            </span>
          </div>

          {effectiveDuration > 7 && (
            <div className="flex flex-wrap items-center gap-1.5 bg-[#FAF7F2] p-1.5 rounded-2xl border border-[#E7E0D3]">
              {Array.from({ length: Math.ceil(effectiveDuration / 7) }, (_, wIdx) => {
                const weekNum = wIdx + 1;
                const startDay = wIdx * 7 + 1;
                const endDay = Math.min(effectiveDuration, weekNum * 7);
                const isActiveWeek = Math.ceil(selectedDay / 7) === weekNum;
                return (
                  <button
                    key={weekNum}
                    type="button"
                    onClick={() => setSelectedDay(startDay)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isActiveWeek
                        ? 'bg-[#1B4D3E] text-white shadow-xs'
                        : 'text-gray-700 hover:bg-white'
                    }`}
                  >
                    Week {weekNum} (Days {startDay}–{endDay})
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-gray-100">
            {computedProgress.days
              .filter((dayInfo) => effectiveDuration <= 7 || Math.ceil(dayInfo.dayIndex / 7) === Math.ceil(selectedDay / 7))
              .map((dayInfo) => {
              const isSelected = selectedDay === dayInfo.dayIndex;
              const isCompleted = dayInfo.status === 'COMPLETED';
              const isActiveLifecycle = dayInfo.status === 'ACTIVE';

              return (
                <button
                  key={dayInfo.dayIndex}
                  type="button"
                  onClick={() => setSelectedDay(dayInfo.dayIndex)}
                  className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer border ${
                    isSelected
                      ? 'bg-[#1B4D3E] text-white border-[#1B4D3E] shadow-sm'
                      : isCompleted
                      ? 'bg-emerald-50/80 text-emerald-900 border-emerald-300 hover:bg-emerald-100/70'
                      : isActiveLifecycle
                      ? 'bg-[#FAF7F2] text-[#1B4D3E] border-emerald-400 hover:bg-emerald-50'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-emerald-300'
                  }`}
                >
                  <span>Day {dayInfo.dayIndex}</span>
                  {isCompleted ? (
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full flex items-center gap-0.5 ${
                        isSelected ? 'bg-white/20 text-white' : 'bg-emerald-600 text-white'
                      }`}
                    >
                      <Check className="w-2.5 h-2.5 stroke-[3]" /> Done
                    </span>
                  ) : isActiveLifecycle ? (
                    <span
                      className={`text-[10px] px-2 py-0.2 rounded-full flex items-center gap-1 ${
                        isSelected ? 'bg-emerald-400/25 text-emerald-100' : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Active
                    </span>
                  ) : (
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                        isSelected ? 'bg-white/15 text-white/90' : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      Upcoming
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* 5 MEAL CARDS FOR SELECTED DAY */}
        {loading && dayMeals.length === 0 ? (
          <div className="py-12 text-center text-sm text-gray-500 animate-pulse">
            Personalizing your {effectiveDuration}-day Ayurvedic nutrition schedule...
          </div>
        ) : (
          <div className="space-y-5 print:space-y-2.5">
            {dayMeals.map((meal, idx) => {
              const meta = SLOT_METADATA[meal.mealType] || {
                slotName: meal.mealType,
                defaultTimeWindow: 'Flexible',
                tag: 'Balanced Nutrition',
              };
              const timeKey = `${selectedDay}-${meal.mealType}`;
              const displayTimeWindow = customPlannedTimes[timeKey] || meta.defaultTimeWindow;

              const consumed = isConsumedStatus(meal.consumptionStatus);
              const skipped = isSkippedStatus(meal.consumptionStatus);
              const isTracked = consumed || skipped;
              const isBusy = updatingItemId === meal.id;

              return (
                <div
                  key={meal.id || `${selectedDay}-${meal.mealType}-${idx}`}
                  className={`rounded-3xl print:rounded-xl border transition-all p-5 sm:p-6 print:p-3 bg-white shadow-2xs print:shadow-none space-y-4 print:space-y-2 print-avoid-break ${
                    consumed
                      ? 'border-emerald-300 bg-emerald-50/15 hover:border-emerald-400'
                      : skipped
                      ? 'border-rose-200 bg-rose-50/15'
                      : 'border-gray-200 hover:border-emerald-300'
                  }`}
                >
                  {/* CARD TOP HEADER */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-gray-100 pb-3.5">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-sm shrink-0 border ${
                          consumed
                            ? 'bg-emerald-600 text-white border-emerald-700'
                            : skipped
                            ? 'bg-rose-100 text-rose-800 border-rose-300'
                            : 'bg-emerald-50 text-[#1B4D3E] border-emerald-200/60'
                        }`}
                      >
                        {consumed ? <Check className="w-5 h-5 stroke-[3]" /> : idx + 1}
                      </div>

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-serif font-bold text-gray-900 text-base sm:text-lg">
                            {meta.slotName}
                          </h4>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100/70 px-2.5 py-0.5 rounded-full">
                            {meta.tag}
                          </span>

                          {/* MEAL STATUS BADGE: Not Tracked | Consumed | Skipped */}
                          {!isTracked ? (
                            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-600 bg-gray-100 px-2.5 py-0.5 rounded-full border border-gray-200 flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
                              Not Tracked
                            </span>
                          ) : consumed ? (
                            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100/90 px-2.5 py-0.5 rounded-full border border-emerald-300 flex items-center gap-1 shadow-2xs">
                              <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                              {meal.consumptionStatus === 'ATE_PARTIAL_MEAL'
                                ? `Consumed (${meal.consumptionPercentage || 50}%)`
                                : meal.consumptionStatus === 'ATE_DIFFERENT_FOOD'
                                ? 'Consumed (Custom)'
                                : 'Consumed'}
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold uppercase tracking-wider text-rose-800 bg-rose-100/90 px-2.5 py-0.5 rounded-full border border-rose-300 flex items-center gap-1 shadow-2xs">
                              <Ban className="w-3 h-3 text-rose-700" />
                              Skipped
                            </span>
                          )}
                        </div>

                        {/* PLANNED & ACTUAL TIME ROW */}
                        {editingTimeKey === timeKey ? (
                          <div className="flex items-center gap-1.5 mt-1">
                            <input
                              type="text"
                              value={tempTimeInput}
                              onChange={(e) => setTempTimeInput(e.target.value)}
                              placeholder="e.g. 8:00 - 9:00 AM"
                              className="text-xs bg-white border border-emerald-400 rounded-lg px-2.5 py-1 w-36 font-semibold text-gray-800 outline-none shadow-2xs"
                              autoFocus
                            />
                            <button
                              type="button"
                              onClick={() => {
                                if (tempTimeInput.trim()) {
                                  setCustomPlannedTimes((prev) => ({
                                    ...prev,
                                    [timeKey]: tempTimeInput.trim(),
                                  }));
                                }
                                setEditingTimeKey(null);
                              }}
                              className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-[#1B4D3E] text-white hover:bg-emerald-900 cursor-pointer"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingTimeKey(null)}
                              className="text-gray-400 hover:text-gray-600 text-xs px-1 cursor-pointer"
                            >
                              ✕
                            </button>
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px]">
                            <div className="flex items-center gap-1 text-gray-500">
                              <Clock className="w-3 h-3 text-gray-400" />
                              <span>
                                Planned: <strong className="text-gray-700">{displayTimeWindow}</strong>
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingTimeKey(timeKey);
                                  setTempTimeInput(displayTimeWindow);
                                }}
                                className="print:hidden text-gray-400 hover:text-emerald-700 text-[10px] ml-1 underline cursor-pointer"
                                title="Edit planned schedule"
                              >
                                ✎ edit
                              </button>
                            </div>

                            {consumed && meal.consumedAtTime && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-300/80 px-2.5 py-0.5 rounded-full shadow-2xs">
                                <Check className="w-3 h-3 text-emerald-600 stroke-[3]" />
                                Taken at: {meal.consumedAtTime}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* ACTION BUTTONS: CONSUMED, SKIPPED, DETAILS/TIME, SWAP */}
                    <div className="flex flex-wrap items-center gap-2 self-start md:self-center print:hidden">
                      {!isTracked ? (
                        <>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleQuickConsumed(meal)}
                            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#1B4D3E] hover:bg-[#143E32] text-white flex items-center gap-1.5 transition-all cursor-pointer shadow-xs disabled:opacity-50"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                            <span>Consumed</span>
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleQuickSkipped(meal)}
                            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 flex items-center gap-1 transition-all cursor-pointer disabled:opacity-50"
                          >
                            <Ban className="w-3 h-3" />
                            <span>Skip</span>
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setTrackingTargetMeal(meal)}
                            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 flex items-center gap-1 transition-all cursor-pointer"
                            title="Log custom quantity, alternate food, or meal time"
                          >
                            <Edit3 className="w-3 h-3 text-gray-500" />
                            <span>Details</span>
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setTrackingTargetMeal(meal)}
                          className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-white hover:bg-gray-50 text-gray-800 border border-gray-300 flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-gray-500" />
                          <span>Edit Status</span>
                        </button>
                      )}

                      {/* Swap & View Recipe Buttons */}
                      <button
                        type="button"
                        onClick={() => handleOpenSwap(meal)}
                        className="text-xs text-[#1B4D3E] hover:bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200 flex items-center gap-1 font-semibold transition-all cursor-pointer"
                        title="Swap this dish for an alternative"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>Swap</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleViewRecipe(meal.recipeTitle)}
                        className="text-xs bg-[#1B4D3E] hover:bg-[#143E32] text-white px-3 py-1.5 rounded-xl flex items-center gap-1 font-semibold transition-all cursor-pointer shadow-2xs"
                        title="Open full recipe details"
                      >
                        <BookOpen className="w-3 h-3" />
                        <span>View Recipe</span>
                      </button>
                    </div>
                  </div>

                  {/* MEAL IMAGE & RECIPE DETAILS ROW */}
                  <div className="flex flex-col sm:flex-row print:flex-row items-start gap-4 sm:gap-5 print:gap-3 pt-1 print:pt-0">
                    {/* Food Image */}
                    <div
                      onClick={() => handleViewRecipe(meal.recipeTitle)}
                      className="relative w-full sm:w-40 h-44 sm:h-32 print:w-28 print:h-24 rounded-2xl print:rounded-xl overflow-hidden shrink-0 group/img cursor-pointer border border-[#E7E0D3] shadow-xs print:shadow-none bg-[#FAF7F2]"
                      title="Click to view recipe in Ayurvedic Recipe Hub"
                    >
                      <img
                        src={getFoodImage(meal.recipeTitle)}
                        alt={meal.recipeTitle}
                        className="w-full h-full object-cover group-hover/img:scale-108 transition-transform duration-500"
                        loading="lazy"
                      />
                      <div className="print:hidden absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 group-hover/img:opacity-40 transition-opacity pointer-events-none" />
                      <div className="print:hidden absolute bottom-2 left-2 right-2 flex items-center justify-between text-white text-[10px] font-bold pointer-events-none">
                        <span className="bg-[#1B4D3E]/90 backdrop-blur-xs px-2 py-0.5 rounded-md flex items-center gap-1 shadow-xs border border-white/20">
                          <BookOpen className="w-2.5 h-2.5" /> Recipe
                        </span>
                        <span className="text-[10px] opacity-90 flex items-center gap-0.5">
                          Hub <ArrowRight className="w-2.5 h-2.5 inline" />
                        </span>
                      </div>
                    </div>

                    {/* Dish Title, Description, Portion, Ayurvedic Rationale & View Recipe Button */}
                    <div className="flex-1 space-y-2 min-w-0 w-full">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                        <h5
                          onClick={() => handleViewRecipe(meal.recipeTitle)}
                          className="text-base sm:text-lg font-bold text-gray-900 hover:text-emerald-800 transition-colors cursor-pointer flex items-center gap-2 group/title"
                          title="View Recipe in Ayurvedic Recipe Hub"
                        >
                          <Utensils className="w-4 h-4 text-emerald-700 shrink-0" />
                          <span className="group-hover/title:underline">{meal.recipeTitle}</span>
                        </h5>
                      </div>

                      <p className="text-xs text-gray-600 leading-relaxed">{meal.recipeDescription}</p>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="inline-flex flex-wrap items-center gap-1.5 bg-emerald-50/85 border border-emerald-200/80 rounded-xl px-2.5 py-1.5 max-w-2xl">
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1B4D3E] mr-0.5 shrink-0">
                            <Leaf className="w-3.5 h-3.5 text-emerald-700" />
                            Ingredients:
                          </span>
                          {getDisplayIngredients(meal).map((ingredient, ingIdx) => (
                            <span
                              key={ingIdx}
                              className="text-[11px] font-medium text-emerald-950 bg-white/95 border border-emerald-200/75 px-2 py-0.5 rounded-lg shadow-2xs"
                            >
                              {ingredient}
                            </span>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 ml-auto print:hidden">
                          <button
                            type="button"
                            onClick={() => {
                              if (expandedBenefitMealId === meal.id) {
                                setExpandedBenefitMealId(null);
                              } else {
                                setExpandedBenefitMealId(meal.id);
                                setActiveBenefitSubTab('HEALTH');
                              }
                            }}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer shadow-2xs ${
                              expandedBenefitMealId === meal.id
                                ? 'bg-[#1B4D3E] text-white border-[#1B4D3E]'
                                : 'text-[#1B4D3E] bg-emerald-50 hover:bg-[#1B4D3E] hover:text-white border-emerald-200'
                            }`}
                          >
                            <HeartPulse className="w-3.5 h-3.5" />
                            <span>Benefit</span>
                            <ChevronDown
                              className={`w-3.5 h-3.5 transition-transform duration-300 ${
                                expandedBenefitMealId === meal.id ? 'rotate-180' : ''
                              }`}
                            />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleViewRecipe(meal.recipeTitle)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-[#1B4D3E] bg-[#EAF3EA] hover:bg-[#1B4D3E] hover:text-white border border-[#C5DDC4] transition-all cursor-pointer shadow-2xs group/recipe-btn"
                          >
                            <BookOpen className="w-3.5 h-3.5 text-emerald-700 group-hover/recipe-btn:text-emerald-200 transition-colors" />
                            <span>View Recipe</span>
                            <ArrowRight className="w-3 h-3 text-emerald-700 group-hover/recipe-btn:text-emerald-200 group-hover/recipe-btn:translate-x-0.5 transition-all" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* EXPANDABLE BENEFIT TAB PANEL WHEN USER CLICKS "BENEFIT" */}
                  {expandedBenefitMealId === meal.id && (() => {
                    const benefitInfo = buildMealBenefits(meal, conditionName, userPrakriti);
                    return (
                      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#FAF7F2] via-white to-emerald-50/60 border border-emerald-200/90 shadow-xs space-y-4 animate-in fade-in duration-300">
                        {/* Benefit Panel Tab Bar */}
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E7E0D3] pb-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setActiveBenefitSubTab('HEALTH')}
                              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                                activeBenefitSubTab === 'HEALTH'
                                  ? 'bg-[#1B4D3E] text-white shadow-2xs'
                                  : 'bg-white text-gray-700 border border-[#E0D9CB] hover:border-emerald-400'
                              }`}
                            >
                              <HeartPulse className="w-3.5 h-3.5" />
                              <span>Meal Benefits</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setActiveBenefitSubTab('AYURVEDA')}
                              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                                activeBenefitSubTab === 'AYURVEDA'
                                  ? 'bg-[#1B4D3E] text-white shadow-2xs'
                                  : 'bg-white text-gray-700 border border-[#E0D9CB] hover:border-emerald-400'
                              }`}
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>Ayurvedic &amp; Dosha Profile</span>
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => setExpandedBenefitMealId(null)}
                            aria-label="Close meal benefit tab"
                            className="p-1.5 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        {activeBenefitSubTab === 'HEALTH' ? (
                          <div className="space-y-3.5 text-xs">
                            {/* Highlight Core Benefit */}
                            <div className="p-3.5 rounded-xl bg-emerald-50/80 border border-emerald-200/80 text-emerald-950">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block mb-1">
                                Why This Meal Helps You ({conditionName})
                              </span>
                              <p className="text-xs leading-relaxed font-medium">{benefitInfo.coreBenefit}</p>
                            </div>

                            {/* Condition & Nutrition Points */}
                            {benefitInfo.conditionPoints.length > 0 && (
                              <div className="space-y-1.5">
                                {benefitInfo.conditionPoints.map((pt, pIdx) => (
                                  <div key={pIdx} className="flex items-start gap-2 text-gray-700">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                                    <span className="leading-relaxed">{pt}</span>
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Key Ingredient-Level Benefits */}
                            <div className="space-y-2 pt-1">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">
                                Key Ingredient Benefits
                              </span>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                {benefitInfo.ingredientBenefits.map((item, bIdx) => (
                                  <div
                                    key={bIdx}
                                    className="p-3 rounded-xl bg-white border border-[#E7E0D3] shadow-2xs space-y-0.5"
                                  >
                                    <span className="font-bold text-[#1B4D3E] flex items-center gap-1.5">
                                      <Leaf className="w-3 h-3 text-emerald-600 shrink-0" />
                                      {item.ingredient}
                                    </span>
                                    <p className="text-[11px] text-gray-600 leading-relaxed">{item.benefit}</p>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {benefitInfo.safetyDisclaimer && (
                              <div className="p-3 rounded-xl bg-amber-50/85 border border-amber-200 flex items-start gap-2 text-amber-950">
                                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                                <div className="space-y-0.5">
                                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-900 block">
                                    Safety Information
                                  </span>
                                  <p className="text-[11px] leading-relaxed font-medium">
                                    {benefitInfo.safetyDisclaimer}
                                  </p>
                                </div>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                            <div className="p-3.5 rounded-xl bg-white border border-[#E7E0D3] space-y-1">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 block">
                                Dosha &amp; Energetics Balance
                              </span>
                              <p className="text-gray-700 leading-relaxed">{benefitInfo.doshaNote}</p>
                            </div>
                            <div className="p-3.5 rounded-xl bg-white border border-[#E7E0D3] space-y-1">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block">
                                Ideal Timing &amp; Digestive Fire
                              </span>
                              <p className="text-gray-700 leading-relaxed">
                                Best taken during <strong>{meta.slotName}</strong> ({displayTimeWindow}) to align with{' '}
                                <strong>{meta.tag}</strong> and support clean assimilation for{' '}
                                <strong>{meal.suitableDosha || userPrakriti}</strong> constitution.
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* PLANNED MACROS ROW */}
                  <div className="flex flex-wrap items-center gap-2 text-xs pt-1">
                    <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mr-1">
                      Planned:
                    </span>
                    <span className="bg-gray-100 text-gray-900 px-2.5 py-0.5 rounded-lg font-bold">
                      {meal.calories} kcal
                    </span>
                    <span className="bg-emerald-50 text-emerald-900 border border-emerald-200 px-2.5 py-0.5 rounded-lg font-semibold">
                      Protein: {meal.protein}g
                    </span>
                    <span className="bg-amber-50 text-amber-900 border border-amber-200 px-2.5 py-0.5 rounded-lg font-semibold">
                      Carbs: {meal.carbs ?? 0}g
                    </span>
                    <span className="bg-blue-50 text-blue-900 border border-blue-200 px-2.5 py-0.5 rounded-lg font-semibold">
                      Fat: {meal.fat ?? 0}g
                    </span>
                    <span className="bg-teal-50 text-teal-900 border border-teal-200 px-2.5 py-0.5 rounded-lg font-semibold">
                      Fiber: {meal.fiber ?? 0}g
                    </span>
                  </div>

                  {/* VERIFIED CONSUMPTION SUB-BAR (ONLY SHOWN WHEN USER EXPLICITLY TRACKED) */}
                  {isTracked && (
                    <div
                      className={`p-3.5 rounded-2xl border flex flex-wrap items-center justify-between gap-3 text-xs ${
                        consumed
                          ? 'bg-emerald-50/60 border-emerald-200'
                          : 'bg-rose-50/60 border-rose-200'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-6 h-6 rounded-lg text-white flex items-center justify-center text-xs font-bold shrink-0 ${
                            consumed ? 'bg-emerald-600' : 'bg-rose-500'
                          }`}
                        >
                          {consumed ? '✓' : '✕'}
                        </div>
                        <div>
                          <span className="font-bold text-gray-900 block">
                            {consumed
                              ? `Consumed: ${meal.actualFoodTitle || meal.recipeTitle}`
                              : 'Skipped Meal (0 kcal credited)'}
                          </span>
                          <span className="text-[11px] text-gray-600">
                            {meal.quantityConsumed || (consumed ? '100% Consumed' : 'Skipped')} •{' '}
                            {consumed ? `${meal.actualCalories ?? meal.calories} kcal` : '0 kcal'}
                          </span>
                        </div>
                      </div>

                      {consumed && (
                        <div className="flex items-center gap-1.5 font-bold text-[11px]">
                          <span className="px-2 py-0.5 bg-white rounded-md border border-emerald-200 text-emerald-900">
                            {meal.actualProtein ?? meal.protein}g Protein
                          </span>
                          <span className="px-2 py-0.5 bg-white rounded-md border border-emerald-200 text-amber-900">
                            {meal.actualCarbs ?? (meal.carbs || 0)}g Carbs
                          </span>
                          <span className="px-2 py-0.5 bg-white rounded-md border border-emerald-200 text-blue-900">
                            {meal.actualFat ?? (meal.fat || 0)}g Fat
                          </span>
                          <span className="px-2 py-0.5 bg-white rounded-md border border-emerald-200 text-teal-900">
                            {meal.actualFiber ?? (meal.fiber || 0)}g Fiber
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* BOTTOM SECTION: DAILY NUTRITIONAL SUMMARY (PLANNED VS CONSUMED) */}
      {/* ========================================================================= */}
      <div className="print:hidden">
        <DailyNutritionProgressDashboard
          summary={selectedDayDashboardSummary}
          loading={updatingItemId !== null}
          dayLabel={`Day ${selectedDay}`}
          plannedDayMacros={{
            calories: currentDayProgress?.plannedCalories || 0,
            protein: currentDayProgress?.plannedProtein || 0,
            carbs: currentDayProgress?.plannedCarbs || 0,
            fat: currentDayProgress?.plannedFat || 0,
            fiber: currentDayProgress?.plannedFiber || 0,
          }}
        />
      </div>

      {/* ========================================================================= */}
      {/* BOTTOM SECTION: 3. GET NEW DIET PLAN ACTION */}
      {/* ========================================================================= */}
      <div className="print:hidden bg-[#FAF7F2] rounded-3xl border border-[#E7E0D3] p-6 sm:p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h4 className="text-base sm:text-lg font-serif font-bold text-gray-900">
            Want a Fresh Personalized Meal Plan?
          </h4>
          <p className="text-xs text-gray-600 max-w-xl">
            Generate a brand-new {effectiveDuration}-day diet schedule calibrated to your {userPrakriti} Prakriti, {conditionName}, allergies, and preferences.
          </p>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={() => {
            setNewPlanDurationChoice(effectiveDuration);
            setShowConfirmNewPlanModal(true);
          }}
          className="px-6 py-3 rounded-2xl bg-[#1B4D3E] hover:bg-[#143E32] text-white font-bold text-xs sm:text-sm shadow-sm transition-all flex items-center gap-2 shrink-0 cursor-pointer disabled:opacity-60"
        >
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>Get New Diet Plan</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* SWAP DISH MODAL (NUTRITION + DOSHA + ALLERGY CALIBRATED) */}
      {/* ========================================================================= */}
      {swapTargetMeal && (
        <div className="print:hidden fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-2xl w-full shadow-2xl border border-[#E7E0D3] space-y-5 max-h-[88vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 shrink-0">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                  Day {swapTargetMeal.dayIndex || selectedDay} • {(SLOT_METADATA[swapTargetMeal.mealType]?.slotName || swapTargetMeal.mealType)} Replacement
                </span>
                <h4 className="text-lg font-serif font-bold text-gray-900">
                  Swap &ldquo;{swapTargetMeal.recipeTitle}&rdquo;
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setSwapTargetMeal(null)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-gray-600 shrink-0">
              Showing alternatives filtered for <strong>{conditionName}</strong>, <strong>{userPrakriti}</strong> Dosha, <strong>{dietaryPreference || 'Vegetarian'}</strong> preference{allergies.length > 0 ? `, and allergies (${allergies.join(', ')})` : ''}. Swapping only updates this single meal.
            </p>

            <div className="space-y-3 overflow-y-auto pr-1 flex-1">
              {loadingSwapOptions ? (
                <div className="py-10 text-center text-xs text-gray-500 animate-pulse">
                  Finding personalized alternatives...
                </div>
              ) : swapOptions.length === 0 ? (
                <div className="py-8 text-center text-xs text-gray-500">
                  No additional alternatives found matching all current restrictions.
                </div>
              ) : (
                swapOptions.map((opt) => (
                  <div
                    key={opt.id}
                    className="p-4 rounded-2xl border border-gray-200 hover:border-emerald-600 hover:bg-emerald-50/40 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <img
                        src={getFoodImage(opt.title)}
                        alt={opt.title}
                        className="w-16 h-16 rounded-xl object-cover shrink-0 border border-[#E7E0D3]"
                      />
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-gray-900 text-sm">{opt.title}</span>
                          {opt.suitableDosha && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                              {opt.suitableDosha}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-600 line-clamp-2">{opt.description}</p>
                        {opt.plannedPortion && (
                          <span className="text-[11px] text-gray-500 block">
                            Portion: <strong>{opt.plannedPortion}</strong>
                          </span>
                        )}
                        <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px] font-semibold">
                          <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-900">{opt.calories} kcal</span>
                          <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-900">Protein: {opt.protein}g</span>
                          <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-900">Carbs: {opt.carbs}g</span>
                          <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-900">Fat: {opt.fat}g</span>
                          <span className="px-2 py-0.5 rounded bg-stone-100 text-stone-800">Fibre: {opt.fiber ?? 0}g</span>
                          <span className="px-2 py-0.5 rounded bg-teal-50 text-teal-900">Fib: {opt.fiber}g</span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={swapping}
                      onClick={() => handleSelectSwapOption(opt)}
                      className="px-4 py-2 rounded-xl bg-[#1B4D3E] hover:bg-emerald-900 text-white text-xs font-bold shrink-0 cursor-pointer transition-colors disabled:opacity-50"
                    >
                      {swapping ? 'Saving...' : 'Select'}
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="text-right pt-2 border-t border-gray-100 shrink-0">
              <button
                type="button"
                onClick={() => setSwapTargetMeal(null)}
                className="text-xs text-gray-500 hover:underline cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* CONFIRM GET NEW DIET PLAN MODAL */}
      {/* ========================================================================= */}
      {showConfirmNewPlanModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-md w-full shadow-2xl border border-[#E7E0D3] space-y-5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-lg font-serif font-bold text-gray-900">
                  Replace Current Diet Plan?
                </h4>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Are you sure you want to replace your current diet plan? A brand-new personalized plan will be generated based on your profile and preferences.
                </p>
              </div>
            </div>

            <div className="space-y-2 bg-[#FAF7F2] p-4 rounded-2xl border border-[#E7E0D3]">
              <span className="text-xs font-bold text-gray-800 block">Choose Weekly / Monthly Schedule:</span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { days: 7, label: 'Weekly (7 Days)' },
                  { days: 30, label: 'Monthly (30 Days)' },
                  { days: 3, label: '3 Days' },
                  { days: 1, label: '1 Day' },
                ].map((opt) => (
                  <button
                    key={opt.days}
                    type="button"
                    onClick={() => setNewPlanDurationChoice(opt.days)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      newPlanDurationChoice === opt.days
                        ? 'bg-[#1B4D3E] text-white'
                        : 'bg-white text-gray-700 border border-gray-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowConfirmNewPlanModal(false)}
                className="px-4 py-2 rounded-xl border border-gray-300 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  setShowConfirmNewPlanModal(false);
                  onRequestNewPlan(newPlanDurationChoice);
                }}
                className="px-5 py-2 rounded-xl bg-[#1B4D3E] hover:bg-emerald-900 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {loading ? 'Generating...' : `Generate ${newPlanDurationChoice}-Day Plan`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* UPDATE / RENEW COMPLETED DIET PLAN MODAL */}
      {/* ========================================================================= */}
      {showRenewModal && (
        <div className="print:hidden fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-md w-full shadow-2xl border border-[#E7E0D3] space-y-5">
            <div className="space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                Start New Plan Cycle
              </span>
              <h4 className="text-xl font-serif font-bold text-gray-900">
                Update Diet Plan
              </h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                Choose a Weekly (7 Days) or Monthly (30 Days) schedule for your next cycle. Your {conditionName} focus, {userPrakriti} Prakriti, allergies, and preferences will be carried forward automatically.
              </p>
            </div>

            <div className="space-y-2 bg-[#FAF7F2] p-4 rounded-2xl border border-[#E7E0D3]">
              <span className="text-xs font-bold text-gray-800 block">Select New Plan Schedule:</span>
              <div className="flex flex-wrap gap-2">
                {[
                  { days: 7, label: 'Weekly (7 Days)' },
                  { days: 30, label: 'Monthly (30 Days)' },
                  { days: 3, label: '3 Days' },
                  { days: 1, label: '1 Day' },
                ].map((opt) => (
                  <button
                    key={opt.days}
                    type="button"
                    onClick={() => setRenewDurationChoice(opt.days)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                      renewDurationChoice === opt.days
                        ? 'bg-[#1B4D3E] text-white shadow-xs'
                        : 'bg-white text-gray-700 border border-gray-200 hover:border-emerald-400'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowRenewModal(false)}
                className="px-4 py-2 rounded-xl border border-gray-300 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  setShowRenewModal(false);
                  onRenewPlan(renewDurationChoice);
                }}
                className="px-5 py-2 rounded-xl bg-[#1B4D3E] hover:bg-emerald-900 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {loading ? 'Creating...' : `Start ${renewDurationChoice}-Day Cycle`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MEAL TRACKING MODAL (FOR PARTIAL / DIFFERENT FOOD / CUSTOM TIME / RESET) */}
      {/* ========================================================================= */}
      {trackingTargetMeal && (
        <MealTrackingModal
          isOpen={!!trackingTargetMeal}
          onClose={() => setTrackingTargetMeal(null)}
          mealSlotKey={trackingTargetMeal.mealType}
          mealSlotName={SLOT_METADATA[trackingTargetMeal.mealType]?.slotName || trackingTargetMeal.mealType}
          timeWindow={
            customPlannedTimes[`${selectedDay}-${trackingTargetMeal.mealType}`] ||
            SLOT_METADATA[trackingTargetMeal.mealType]?.defaultTimeWindow ||
            'Flexible'
          }
          plannedMeal={getMealTemplateForModal(trackingTargetMeal)}
          existingLog={getExistingLogForModal(trackingTargetMeal)}
          targetMacros={{
            calories: currentDayProgress?.plannedCalories || 1850,
            protein: currentDayProgress?.plannedProtein || 65,
            carbs: currentDayProgress?.plannedCarbs || 225,
            fat: currentDayProgress?.plannedFat || 55,
            fiber: currentDayProgress?.plannedFiber || 35,
          }}
          onSaveLog={async (logData) => {
            await updateMealStatusInBackend(trackingTargetMeal, {
              consumptionStatus: logData.consumptionStatus,
              actualFoodTitle: logData.actualFoodTitle,
              actualFoodDescription: logData.actualFoodDescription,
              consumptionPercentage: logData.consumptionPercentage,
              quantityConsumed: logData.quantityConsumed,
              consumedAtTime: logData.consumedAtTime,
              calories: logData.calories,
              proteinGrams: logData.proteinGrams,
              carbsGrams: logData.carbsGrams,
              fatGrams: logData.fatGrams,
              fiberGrams: logData.fiberGrams,
            });
          }}
          onDeleteLog={async () => {
            await updateMealStatusInBackend(trackingTargetMeal, {
              consumptionStatus: 'NOT_TRACKED',
            });
          }}
        />
      )}
    </div>
  );
};
