import React, { useState, useMemo, useEffect } from 'react';
import {
  ArrowRight,
  RotateCcw,
  Sparkles,
  Check,
  Undo2,
  AlertTriangle,
  Utensils,
} from 'lucide-react';
import type { DietPlan, MealItem } from '../../types';

interface SeasonalFoodItem {
  id: number;
  seasonCode: string;
  foodName: string;
  category: string;
  imageUrl?: string;
  servingSize?: string;
  calories?: number;
  proteinG?: number;
  carbsG?: number;
  fiberG?: number;
  fatG?: number;
  vitaminsMinerals?: string;
  allergens?: string;
  isFoodsToLimit?: boolean;
}

interface DailyMacroTargets {
  targetCalories: number;
  targetProteinG: number;
  targetCarbsG: number;
  targetFiberG: number;
  targetFatG: number;
}

interface ReplacementEntry {
  mealId: number;
  seasonalFood: SeasonalFoodItem;
  quantityGrams: number;
}

interface WomensMealDTO {
  slot?: string;
  title?: string;
  portionSize?: string;
  quantityGrams?: number;
  calories?: number;
  proteinG?: number;
  carbsG?: number;
  fatG?: number;
  fiberG?: number;
}

interface WomensWeeklyDayDTO {
  dayNumber: number;
  meals?: WomensMealDTO[];
}

export interface WomensMedicalPlanProp {
  stage?: string;
  nutritionTargets?: {
    targetCalories?: number;
    proteinG?: number;
    carbsG?: number;
    fatG?: number;
    fiberG?: number;
  };
  meals?: WomensMealDTO[];
  weeklyPlan?: WomensWeeklyDayDTO[];
}

interface Props {
  seasonName: string;
  seasonalFoods: SeasonalFoodItem[];
  dietPlan: DietPlan | null;
  womensPlan?: WomensMedicalPlanProp | null;
  dailyTargets?: DailyMacroTargets | null;
}

const FALLBACK_IMAGE = '/images/ayurvedic_wisdom.jpg';

/** Extract numeric gram/ml amount from a serving string such as "1 cooked cup (150g)" or "240ml". */
function parseServingGrams(servingSize?: string): { amount: number; unit: 'g' | 'ml' } {
  if (!servingSize) return { amount: 100, unit: 'g' };
  const mlMatch = servingSize.match(/(\d+(?:\.\d+)?)\s*ml/i);
  if (mlMatch) return { amount: Math.max(1, parseFloat(mlMatch[1])), unit: 'ml' };
  const gMatch = servingSize.match(/(\d+(?:\.\d+)?)\s*g/i);
  if (gMatch) return { amount: Math.max(1, parseFloat(gMatch[1])), unit: 'g' };
  return { amount: 100, unit: 'g' };
}

function round1(val: number): number {
  return Math.round(val * 10) / 10;
}

function scaleFoodNutrition(food: SeasonalFoodItem, quantityGrams: number) {
  const base = parseServingGrams(food.servingSize);
  const ratio = base.amount > 0 ? quantityGrams / base.amount : 1;
  return {
    unit: base.unit,
    calories: food.calories != null ? Math.round(food.calories * ratio) : null,
    protein: food.proteinG != null ? round1(food.proteinG * ratio) : null,
    carbs: food.carbsG != null ? round1(food.carbsG * ratio) : null,
    fat: food.fatG != null ? round1(food.fatG * ratio) : null,
    fiber: food.fiberG != null ? round1(food.fiberG * ratio) : null,
  };
}

function formatMealSlot(mealType: string): string {
  return mealType
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * Score how well a regular diet meal item matches a seasonal food so replacement suggestions
 * are grounded in nutritional profile and meal role rather than random selection.
 */
function scoreReplacementFit(meal: MealItem, seasonalFood: SeasonalFoodItem, qtyGrams: number): number {
  const scaled = scaleFoodNutrition(seasonalFood, qtyGrams);
  const sCal = scaled.calories ?? 0;
  const sProt = scaled.protein ?? 0;
  const sCarb = scaled.carbs ?? 0;

  const mCal = meal.calories || 0;
  const mProt = meal.protein || 0;
  const mCarb = meal.carbs || 0;

  // Lower distance = better nutritional match
  const calDiff = Math.abs(mCal - sCal) / Math.max(100, mCal);
  const protDiff = Math.abs(mProt - sProt) / Math.max(5, mProt);
  const carbDiff = Math.abs(mCarb - sCarb) / Math.max(15, mCarb);

  let slotBonus = 0;
  const cat = (seasonalFood.category || '').toLowerCase();
  const slot = (meal.mealType || '').toUpperCase();
  if (cat.includes('fruit') || cat.includes('nut') || cat.includes('beverage')) {
    if (slot === 'MID_MORNING' || slot === 'EVENING_SNACK' || slot === 'EARLY_MORNING') slotBonus = -0.5;
  } else if (cat.includes('cereal') || cat.includes('grain')) {
    if (slot === 'BREAKFAST' || slot === 'LUNCH' || slot === 'DINNER') slotBonus = -0.4;
  } else if (cat.includes('pulse') || cat.includes('vegetable')) {
    if (slot === 'LUNCH' || slot === 'DINNER') slotBonus = -0.4;
  }

  return calDiff * 1.2 + protDiff * 0.9 + carbDiff * 0.6 + slotBonus;
}

function normalizeWomensPlan(womensPlan?: WomensMedicalPlanProp | null): DietPlan | null {
  if (!womensPlan) return null;
  const meals: MealItem[] = [];
  let nextId = 900001;

  if (womensPlan.weeklyPlan && womensPlan.weeklyPlan.length > 0) {
    for (const day of womensPlan.weeklyPlan) {
      for (const m of day.meals || []) {
        meals.push({
          id: nextId++,
          dayIndex: day.dayNumber || 1,
          mealType: (m.slot || 'MEAL').toUpperCase().replace(/[\s-]+/g, '_'),
          recipeTitle: m.title || 'Planned Meal',
          recipeDescription: '',
          plannedPortion: m.portionSize || (m.quantityGrams ? `${m.quantityGrams}g` : '1 serving'),
          dayOfWeek: `Day ${day.dayNumber || 1}`,
          calories: m.calories || 0,
          protein: m.proteinG || 0,
          carbs: m.carbsG || 0,
          fat: m.fatG || 0,
          fiber: m.fiberG || 0,
          costInr: 0,
        });
      }
    }
  } else if (womensPlan.meals && womensPlan.meals.length > 0) {
    for (const m of womensPlan.meals) {
      meals.push({
        id: nextId++,
        dayIndex: 1,
        mealType: (m.slot || 'MEAL').toUpperCase().replace(/[\s-]+/g, '_'),
        recipeTitle: m.title || 'Planned Meal',
        recipeDescription: '',
        plannedPortion: m.portionSize || (m.quantityGrams ? `${m.quantityGrams}g` : '1 serving'),
        dayOfWeek: 'Day 1',
        calories: m.calories || 0,
        protein: m.proteinG || 0,
        carbs: m.carbsG || 0,
        fat: m.fatG || 0,
        fiber: m.fiberG || 0,
        costInr: 0,
      });
    }
  }

  if (meals.length === 0) return null;

  const nt = womensPlan.nutritionTargets || {};
  return {
    id: 900000,
    planName: `Women's Health (${womensPlan.stage || 'Personalized'})`,
    targetDisease: womensPlan.stage || 'WOMENS_HEALTH',
    season: 'CURRENT',
    womensHealthStage: womensPlan.stage || '',
    targetCalories: nt.targetCalories,
    totalDailyCalories: nt.targetCalories || 1850,
    dailyAverageProtein: nt.proteinG,
    dailyAverageCarbs: nt.carbsG,
    dailyAverageFat: nt.fatG,
    dailyAverageFiber: nt.fiberG,
    totalDailyBudgetInr: 0,
    ayurvedicNutritionScore: 0,
    meals,
    dietaryTips: [],
  };
}

export const SeasonalFoodReplacementAnalysis: React.FC<Props> = ({
  seasonName,
  seasonalFoods,
  dietPlan,
  womensPlan,
  dailyTargets,
}) => {
  const normalizedWomensPlan = useMemo(() => normalizeWomensPlan(womensPlan), [womensPlan]);
  const hasRegularPlan = Boolean(dietPlan && dietPlan.meals && dietPlan.meals.length > 0);
  const hasWomensPlan = Boolean(normalizedWomensPlan && normalizedWomensPlan.meals.length > 0);

  const [planSource, setPlanSource] = useState<'regular' | 'womens'>(
    hasRegularPlan ? 'regular' : hasWomensPlan ? 'womens' : 'regular'
  );

  const activePlan: DietPlan | null = useMemo(() => {
    if (planSource === 'womens' && normalizedWomensPlan) return normalizedWomensPlan;
    if (hasRegularPlan) return dietPlan;
    return normalizedWomensPlan;
  }, [planSource, normalizedWomensPlan, hasRegularPlan, dietPlan]);

  // Available seasonal foods for the selected season (exclude foods-to-limit)
  const availableSeasonalFoods = useMemo(
    () => (seasonalFoods || []).filter((f) => !f.isFoodsToLimit),
    [seasonalFoods]
  );

  // Determine available days from the active diet plan
  const availableDays = useMemo(() => {
    const meals = activePlan?.meals || [];
    const daySet = new Set<number>();
    meals.forEach((m) => daySet.add(m.dayIndex || 1));
    return Array.from(daySet).sort((a, b) => a - b);
  }, [activePlan]);

  const defaultDay = activePlan?.planProgress?.activeDayIndex || availableDays[0] || 1;
  const [userSelectedDay, setUserSelectedDay] = useState<number | null>(null);
  const effectiveDay =
    userSelectedDay !== null && availableDays.includes(userSelectedDay) ? userSelectedDay : defaultDay;

  // Meals in the user's selected diet plan for the selected day
  const regularMeals = useMemo(() => {
    const meals = activePlan?.meals || [];
    return meals.filter((m) => (m.dayIndex || 1) === effectiveDay);
  }, [activePlan, effectiveDay]);

  // Selected seasonal food + editable quantity (grams or ml)
  const [selectedSeasonalId, setSelectedSeasonalId] = useState<number | null>(
    availableSeasonalFoods[0]?.id ?? null
  );
  const selectedSeasonalFood = useMemo(
    () =>
      availableSeasonalFoods.find((f) => f.id === selectedSeasonalId) ||
      availableSeasonalFoods[0] ||
      null,
    [availableSeasonalFoods, selectedSeasonalId]
  );

  const [quantityGrams, setQuantityGrams] = useState<number>(
    parseServingGrams(availableSeasonalFoods[0]?.servingSize).amount
  );

  // Active replacements map: mealId -> ReplacementEntry
  const [replacements, setReplacements] = useState<Record<number, ReplacementEntry>>({});

  // Target meal ID selected by user (or auto-suggested)
  const [manualMealId, setManualMealId] = useState<number | null>(null);

  // Reset seasonal selection, quantity, and active replacements when the user switches seasons
  useEffect(() => {
    const first = availableSeasonalFoods[0] || null;
    setSelectedSeasonalId(first?.id ?? null);
    setQuantityGrams(parseServingGrams(first?.servingSize).amount);
    setManualMealId(null);
    setReplacements({});
  }, [seasonName, availableSeasonalFoods]);

  const handleSelectSeasonalFood = (food: SeasonalFoodItem) => {
    setSelectedSeasonalId(food.id);
    setQuantityGrams(parseServingGrams(food.servingSize).amount);
    setManualMealId(null);
  };

  const handleSelectRegularMeal = (meal: MealItem) => {
    setManualMealId(meal.id);
    const existingRep = replacements[meal.id];
    if (existingRep) {
      setSelectedSeasonalId(existingRep.seasonalFood.id);
      setQuantityGrams(existingRep.quantityGrams);
    }
  };

  // Suggest best matching meal from regular diet based on nutritional comparison
  const suggestedMeal = useMemo(() => {
    if (!selectedSeasonalFood || regularMeals.length === 0) return null;
    let bestMeal = regularMeals[0];
    let bestScore = Infinity;
    for (const meal of regularMeals) {
      const score = scoreReplacementFit(meal, selectedSeasonalFood, quantityGrams);
      if (score < bestScore) {
        bestScore = score;
        bestMeal = meal;
      }
    }
    return bestMeal;
  }, [regularMeals, selectedSeasonalFood, quantityGrams]);

  const targetMeal = useMemo(() => {
    if (manualMealId != null) {
      const found = regularMeals.find((m) => m.id === manualMealId);
      if (found) return found;
    }
    return suggestedMeal;
  }, [manualMealId, regularMeals, suggestedMeal]);

  const scaledReplacement = useMemo(() => {
    if (!selectedSeasonalFood) return null;
    return scaleFoodNutrition(selectedSeasonalFood, quantityGrams);
  }, [selectedSeasonalFood, quantityGrams]);

  // Calculate Original Daily Totals & Updated Daily Totals after all active replacements
  const nutritionTotals = useMemo(() => {
    const original = regularMeals.reduce(
      (acc, m) => ({
        calories: acc.calories + (m.calories || 0),
        protein: round1(acc.protein + (m.protein || 0)),
        carbs: round1(acc.carbs + (m.carbs || 0)),
        fat: round1(acc.fat + (m.fat || 0)),
        fiber: round1(acc.fiber + (m.fiber || 0)),
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
    );

    const updated = regularMeals.reduce(
      (acc, m) => {
        const rep = replacements[m.id];
        if (rep) {
          const scaled = scaleFoodNutrition(rep.seasonalFood, rep.quantityGrams);
          return {
            calories: acc.calories + (scaled.calories ?? 0),
            protein: round1(acc.protein + (scaled.protein ?? 0)),
            carbs: round1(acc.carbs + (scaled.carbs ?? 0)),
            fat: round1(acc.fat + (scaled.fat ?? 0)),
            fiber: round1(acc.fiber + (scaled.fiber ?? 0)),
          };
        }
        return {
          calories: acc.calories + (m.calories || 0),
          protein: round1(acc.protein + (m.protein || 0)),
          carbs: round1(acc.carbs + (m.carbs || 0)),
          fat: round1(acc.fat + (m.fat || 0)),
          fiber: round1(acc.fiber + (m.fiber || 0)),
        };
      },
      { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
    );

    const target = {
      calories: activePlan?.targetCalories || activePlan?.totalDailyCalories || dailyTargets?.targetCalories || original.calories || 1850,
      protein: activePlan?.dailyAverageProtein || dailyTargets?.targetProteinG || original.protein || 55,
      carbs: activePlan?.dailyAverageCarbs || dailyTargets?.targetCarbsG || original.carbs || 250,
      fat: activePlan?.dailyAverageFat || dailyTargets?.targetFatG || original.fat || 50,
      fiber: activePlan?.dailyAverageFiber || dailyTargets?.targetFiberG || original.fiber || 28,
    };

    return { original, updated, target };
  }, [regularMeals, replacements, activePlan, dailyTargets]);

  const applyReplacement = () => {
    if (!targetMeal || !selectedSeasonalFood) return;
    setReplacements((prev) => ({
      ...prev,
      [targetMeal.id]: {
        mealId: targetMeal.id,
        seasonalFood: selectedSeasonalFood,
        quantityGrams,
      },
    }));
  };

  const removeReplacement = (mealId: number) => {
    setReplacements((prev) => {
      const next = { ...prev };
      delete next[mealId];
      return next;
    });
  };

  const activeReplacementCount = Object.keys(replacements).length;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white/95 rounded-3xl border-2 border-[#E6D9CE] border-b-[6px] p-5 sm:p-6 shadow-[0_12px_30px_-14px_rgba(27,77,62,0.14)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#1B4D3E] border-2 border-[#12352B] border-b-4 flex items-center justify-center shrink-0">
            <Utensils className="w-6 h-6 text-[#F3C74D]" />
          </div>
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#E8F0E7] border border-[#1B4D3E]/20 text-[#1B4D3E] text-[10px] font-extrabold uppercase tracking-wider mb-1">
              {seasonName} • Live Diet Integration
            </span>
            <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#1B4D3E]">
              Seasonal Food Replacement &amp; Nutrition Analysis
            </h3>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(hasRegularPlan || hasWomensPlan) && (
            <select
              aria-label="Select Diet Plan Source"
              value={planSource === 'womens' && hasWomensPlan ? 'womens' : hasRegularPlan ? 'regular' : 'womens'}
              onChange={(e) => {
                setPlanSource(e.target.value as 'regular' | 'womens');
                setUserSelectedDay(null);
                setReplacements({});
                setManualMealId(null);
              }}
              className="px-3.5 py-2 rounded-2xl border-2 border-[#E5E5E5] border-b-4 bg-white text-xs font-extrabold text-[#1B4D3E] cursor-pointer"
            >
              {hasRegularPlan && <option value="regular">Dosha / Disease Diet Plan</option>}
              {hasWomensPlan && (
                <option value="womens">
                  Women&apos;s Health Plan ({womensPlan?.stage || 'Personalized'})
                </option>
              )}
            </select>
          )}
          {availableDays.length > 1 && (
            <select
              aria-label="Select Diet Plan Day"
              value={effectiveDay}
              onChange={(e) => {
                setUserSelectedDay(Number(e.target.value));
                setReplacements({});
                setManualMealId(null);
              }}
              className="px-3.5 py-2 rounded-2xl border-2 border-[#E5E5E5] border-b-4 bg-white text-xs font-extrabold text-[#1B4D3E] cursor-pointer"
            >
              {availableDays.map((d) => (
                <option key={d} value={d}>
                  Plan Day {d}
                </option>
              ))}
            </select>
          )}
          {activeReplacementCount > 0 && (
            <button
              type="button"
              onClick={() => setReplacements({})}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-[#FDEBF0] border-2 border-[#F4C2D0] border-b-4 active:border-b-2 active:translate-y-[2px] text-[#B0305B] text-xs font-extrabold cursor-pointer transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restore Original Diet ({activeReplacementCount})</span>
            </button>
          )}
        </div>
      </div>

      {regularMeals.length === 0 ? (
        <div className="bg-white/95 rounded-3xl border-2 border-[#F3C74D] border-b-[6px] p-6 text-center space-y-2">
          <AlertTriangle className="w-8 h-8 text-[#F59E0B] mx-auto" />
          <h4 className="font-serif font-bold text-lg text-[#1B4D3E]">No Existing Diet Plan Found</h4>
          <p className="text-xs sm:text-sm text-[#56695F] max-w-lg mx-auto">
            Generate a diet plan in Dosha Diet Plan or Disease Diet Planner first so your regular daily meals and nutritional targets can be loaded here.
          </p>
        </div>
      ) : (
        <>
          {/* STEP 1 & 2: EXISTING DIET + SEASONAL FOOD SELECTION */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left: User's Existing Regular Diet */}
            <div className="lg:col-span-5 bg-white/95 rounded-3xl border-2 border-[#E6D9CE] border-b-[6px] p-5 space-y-3.5 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-serif font-bold text-lg text-[#1B4D3E]">Your Existing Diet</h4>
                <span className="px-2.5 py-0.5 rounded-full bg-[#FAF7F2] border border-[#E6D9CE] text-[11px] font-extrabold text-[#56695F]">
                  {regularMeals.length} Meals
                </span>
              </div>

              <div className="space-y-2.5 max-h-[430px] overflow-y-auto pr-1">
                {regularMeals.map((meal) => {
                  const activeRep = replacements[meal.id];
                  const isTarget = targetMeal?.id === meal.id;
                  const isSuggested = suggestedMeal?.id === meal.id;
                  const repScaled = activeRep ? scaleFoodNutrition(activeRep.seasonalFood, activeRep.quantityGrams) : null;

                  return (
                    <div
                      key={meal.id}
                      onClick={() => handleSelectRegularMeal(meal)}
                      className={`p-3.5 rounded-2xl border-2 border-b-4 cursor-pointer transition-all ${
                        activeRep
                          ? 'bg-[#E8F5EE] border-[#1B4D3E]'
                          : isTarget
                          ? 'bg-[#FFF8F4] border-[#F3C74D] ring-2 ring-[#F3C74D]/40'
                          : 'bg-white border-[#E5E5E5] hover:border-[#1B4D3E]/40'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5 mb-1">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#FAF7F2] border border-[#E6D9CE] text-[#1B4D3E]">
                              {formatMealSlot(meal.mealType)}
                            </span>
                            {isSuggested && !activeRep && (
                              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#FFF4E0] border border-[#F3C74D] text-[#9A5B00]">
                                Suggested Match
                              </span>
                            )}
                            {activeRep && (
                              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#1B4D3E] text-[#F3C74D]">
                                Replaced
                              </span>
                            )}
                          </div>
                          <p className={`font-bold text-xs sm:text-sm ${activeRep ? 'line-through text-[#56695F]' : 'text-[#1B4D3E]'}`}>
                            {meal.recipeTitle}
                          </p>
                        </div>

                        {activeRep && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeReplacement(meal.id);
                            }}
                            title="Restore original meal"
                            className="p-1.5 rounded-xl bg-white border border-[#E5E5E5] text-[#D94F76] hover:text-[#B0305B] shrink-0 cursor-pointer"
                          >
                            <Undo2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      {activeRep && repScaled && (
                        <div className="mt-2 pt-2 border-t border-[#1B4D3E]/15 text-xs">
                          <p className="font-extrabold text-[#1B4D3E]">
                            → {activeRep.seasonalFood.foodName} ({activeRep.quantityGrams}{repScaled.unit})
                          </p>
                          <p className="text-[11px] text-[#174B3A] font-semibold">
                            {repScaled.calories ?? 'N/A'} kcal • P: {repScaled.protein ?? 'N/A'}g • C: {repScaled.carbs ?? 'N/A'}g • F: {repScaled.fat ?? 'N/A'}g • Fib: {repScaled.fiber ?? 'N/A'}g
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right: Select Seasonal Food & Quantity */}
            <div className="lg:col-span-7 bg-white/95 rounded-3xl border-2 border-[#E6D9CE] border-b-[6px] p-5 space-y-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-serif font-bold text-lg text-[#1B4D3E]">
                  Select {seasonName} Food
                </h4>
                <span className="text-xs font-bold text-[#56695F]">
                  {availableSeasonalFoods.length} seasonal options
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[260px] overflow-y-auto pr-1">
                {availableSeasonalFoods.map((food) => {
                  const isSelected = selectedSeasonalFood?.id === food.id;
                  return (
                    <button
                      type="button"
                      key={food.id}
                      onClick={() => handleSelectSeasonalFood(food)}
                      className={`p-2.5 rounded-2xl border-2 border-b-4 text-left flex items-center gap-3 cursor-pointer transition-all active:translate-y-[2px] active:border-b-2 ${
                        isSelected
                          ? 'bg-[#E8F5EE] border-[#1B4D3E]'
                          : 'bg-white border-[#E5E5E5] hover:border-[#1B4D3E]/40'
                      }`}
                    >
                      <img
                        src={food.imageUrl || FALLBACK_IMAGE}
                        alt={food.foodName}
                        onError={(e) => { (e.currentTarget as HTMLImageElement).src = FALLBACK_IMAGE; }}
                        className="w-12 h-12 rounded-xl object-cover shrink-0 border border-[#E6D9CE]"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-xs text-[#1B4D3E] truncate">{food.foodName}</p>
                        <p className="text-[10px] font-bold text-[#D94F76] truncate">{food.category}</p>
                        <p className="text-[10px] font-semibold text-[#56695F] truncate">
                          {food.servingSize || '100g'} • {food.calories ?? 'N/A'} kcal • {food.proteinG ?? 'N/A'}g P
                        </p>
                      </div>
                      {isSelected && (
                        <span className="w-6 h-6 rounded-lg bg-[#1B4D3E] text-[#F3C74D] flex items-center justify-center shrink-0">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Quantity Adjuster + Target Meal Selector */}
              {selectedSeasonalFood && scaledReplacement && (
                <div className="p-4 rounded-2xl bg-[#FAF7F2] border-2 border-[#E6D9CE] space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#1B4D3E] mb-1">
                        Quantity ({scaledReplacement.unit})
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={10}
                          max={1000}
                          step={10}
                          value={quantityGrams}
                          onChange={(e) => setQuantityGrams(Math.max(10, Number(e.target.value) || 10))}
                          className="w-24 px-3 py-2 rounded-xl border-2 border-[#E5E5E5] border-b-4 bg-white text-sm font-extrabold text-[#1B4D3E] focus:outline-none focus:border-[#1B4D3E]"
                        />
                        <div className="flex flex-wrap gap-1">
                          {[50, 100, 150, 200].map((preset) => (
                            <button
                              type="button"
                              key={preset}
                              onClick={() => setQuantityGrams(preset)}
                              className={`px-2 py-1 rounded-lg text-[11px] font-extrabold border cursor-pointer ${
                                quantityGrams === preset
                                  ? 'bg-[#1B4D3E] text-white border-[#12352B]'
                                  : 'bg-white text-[#1B4D3E] border-[#E5E5E5]'
                              }`}
                            >
                              {preset}{scaledReplacement.unit}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#1B4D3E] mb-1">
                        Replacing Regular Meal
                      </label>
                      <select
                        value={targetMeal?.id || ''}
                        onChange={(e) => setManualMealId(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl border-2 border-[#E5E5E5] border-b-4 bg-white text-xs font-extrabold text-[#1B4D3E] cursor-pointer focus:outline-none focus:border-[#1B4D3E]"
                      >
                        {regularMeals.map((m) => (
                          <option key={m.id} value={m.id}>
                            {formatMealSlot(m.mealType)}: {m.recipeTitle}
                            {suggestedMeal?.id === m.id ? ' (Suggested Match)' : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Food-Specific Nutritional Benefit Indicators */}
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#E8F5EE] text-[#1B4D3E] font-extrabold">
                      Protein: {scaledReplacement.protein ?? 'N/A'}g
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FFF4E0] text-[#9A5B00] font-extrabold">
                      Fibre: {scaledReplacement.fiber ?? 'N/A'}g
                    </span>
                    {selectedSeasonalFood.vitaminsMinerals && (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F4EAF1] text-[#80516F] font-bold">
                        Key Nutrients: {selectedSeasonalFood.vitaminsMinerals}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* STEP 3: LIVE SIDE-BY-SIDE REPLACEMENT COMPARISON */}
          {targetMeal && selectedSeasonalFood && scaledReplacement && (
            <div className="bg-white/95 rounded-3xl border-2 border-[#E6D9CE] border-b-[6px] p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-serif font-bold text-lg text-[#1B4D3E]">
                  Original Diet Item vs. Seasonal Replacement
                </h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center">
                {/* Original Meal */}
                <div className="md:col-span-4 p-4 rounded-2xl bg-[#FFF8F4] border-2 border-[#E6D9CE] border-b-4 space-y-2">
                  <span className="inline-block px-2 py-0.5 rounded-full bg-[#FFF4E0] border border-[#F3C74D] text-[10px] font-extrabold uppercase text-[#9A5B00]">
                    Original • {formatMealSlot(targetMeal.mealType)}
                  </span>
                  <h5 className="font-bold text-sm text-[#1B4D3E]">{targetMeal.recipeTitle}</h5>
                  <div className="grid grid-cols-2 gap-1.5 text-xs font-bold pt-1">
                    <div className="p-2 rounded-xl bg-white border border-[#E6D9CE]">Cal: {targetMeal.calories} kcal</div>
                    <div className="p-2 rounded-xl bg-white border border-[#E6D9CE]">Prot: {targetMeal.protein}g</div>
                    <div className="p-2 rounded-xl bg-white border border-[#E6D9CE]">Carb: {targetMeal.carbs ?? 0}g</div>
                    <div className="p-2 rounded-xl bg-white border border-[#E6D9CE]">Fat: {targetMeal.fat ?? 0}g • Fib: {targetMeal.fiber ?? 0}g</div>
                  </div>
                </div>

                {/* Delta Comparison */}
                <div className="md:col-span-3 flex flex-col items-center text-center space-y-2 px-2">
                  <div className="w-10 h-10 rounded-2xl bg-[#1B4D3E] text-[#F3C74D] flex items-center justify-center shadow-xs">
                    <ArrowRight className="w-5 h-5" />
                  </div>
                  <button
                    type="button"
                    onClick={applyReplacement}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#1B4D3E] hover:bg-[#256753] border-2 border-[#12352B] border-b-[4px] active:border-b-2 active:translate-y-[2px] text-white text-xs font-extrabold uppercase tracking-wide cursor-pointer transition-all"
                  >
                    <Sparkles className="w-4 h-4 text-[#F3C74D]" />
                    <span>{replacements[targetMeal.id] ? 'Update Replacement' : 'Apply Replacement'}</span>
                  </button>
                  {replacements[targetMeal.id] && (
                    <button
                      type="button"
                      onClick={() => removeReplacement(targetMeal.id)}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FDEBF0] border border-[#F4C2D0] text-[#B0305B] text-[11px] font-extrabold cursor-pointer"
                    >
                      <Undo2 className="w-3.5 h-3.5" />
                      <span>Restore Original</span>
                    </button>
                  )}
                </div>

                {/* Seasonal Replacement */}
                <div className="md:col-span-4 p-4 rounded-2xl bg-[#E8F5EE] border-2 border-[#1B4D3E]/40 border-b-4 space-y-2">
                  <span className="inline-block px-2 py-0.5 rounded-full bg-[#1B4D3E] text-[#F3C74D] text-[10px] font-extrabold uppercase">
                    Seasonal Replacement
                  </span>
                  <h5 className="font-bold text-sm text-[#1B4D3E]">{selectedSeasonalFood.foodName}</h5>
                  <p className="text-[11px] font-semibold text-[#174B3A]">
                    {quantityGrams}{scaledReplacement.unit} ({selectedSeasonalFood.category})
                  </p>
                  <div className="grid grid-cols-2 gap-1.5 text-xs font-bold pt-1">
                    <div className="p-2 rounded-xl bg-white border border-[#1B4D3E]/20">Cal: {scaledReplacement.calories ?? 'N/A'} kcal</div>
                    <div className="p-2 rounded-xl bg-white border border-[#1B4D3E]/20">Prot: {scaledReplacement.protein ?? 'N/A'}g</div>
                    <div className="p-2 rounded-xl bg-white border border-[#1B4D3E]/20">Carb: {scaledReplacement.carbs ?? 'N/A'}g</div>
                    <div className="p-2 rounded-xl bg-white border border-[#1B4D3E]/20">Fat: {scaledReplacement.fat ?? 'N/A'}g • Fib: {scaledReplacement.fiber ?? 'N/A'}g</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: UPDATED DAILY NUTRITION & REMAINING REQUIREMENTS */}
          <div className="bg-white/95 rounded-3xl border-2 border-[#E6D9CE] border-b-[6px] p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-serif font-bold text-lg text-[#1B4D3E]">
                After Replacement
              </h4>
              <span className="text-xs font-bold text-[#56695F]">
                {activeReplacementCount} replacement(s) active
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
              {[
                {
                  label: 'Calories',
                  unit: 'kcal',
                  orig: nutritionTotals.original.calories,
                  upd: nutritionTotals.updated.calories,
                  tgt: nutritionTotals.target.calories,
                  bar: 'bg-[#F3B94F]',
                },
                {
                  label: 'Protein',
                  unit: 'g',
                  orig: nutritionTotals.original.protein,
                  upd: nutritionTotals.updated.protein,
                  tgt: nutritionTotals.target.protein,
                  bar: 'bg-[#1B4D3E]',
                },
                {
                  label: 'Carbohydrates',
                  unit: 'g',
                  orig: nutritionTotals.original.carbs,
                  upd: nutritionTotals.updated.carbs,
                  tgt: nutritionTotals.target.carbs,
                  bar: 'bg-[#80516F]',
                },
                {
                  label: 'Fats',
                  unit: 'g',
                  orig: nutritionTotals.original.fat,
                  upd: nutritionTotals.updated.fat,
                  tgt: nutritionTotals.target.fat,
                  bar: 'bg-[#D94F76]',
                },
                {
                  label: 'Dietary Fibre',
                  unit: 'g',
                  orig: nutritionTotals.original.fiber,
                  upd: nutritionTotals.updated.fiber,
                  tgt: nutritionTotals.target.fiber,
                  bar: 'bg-[#256753]',
                },
              ].map((m) => {
                const pct = m.tgt > 0 ? Math.min(100, Math.round((m.upd / m.tgt) * 100)) : 0;
                const remaining = m.unit === 'kcal' ? Math.round(m.tgt - m.upd) : round1(m.tgt - m.upd);
                const diff = m.unit === 'kcal' ? Math.round(m.upd - m.orig) : round1(m.upd - m.orig);
                return (
                  <div key={m.label} className="p-3.5 rounded-2xl bg-[#FAF7F2] border-2 border-[#E6D9CE] border-b-4 space-y-2 text-xs">
                    <div className="flex items-center justify-between font-extrabold text-[#1B4D3E]">
                      <span>{m.label}</span>
                      <span>{pct}%</span>
                    </div>
                    <div>
                      <div className="font-serif font-bold text-lg text-[#1B4D3E]">
                        {m.upd} <span className="text-[11px] font-sans text-[#56695F]">/ {m.tgt} {m.unit}</span>
                      </div>
                      <div className="text-[10px] font-semibold text-[#56695F]">
                        Original: {m.orig} {m.unit} ({diff >= 0 ? `+${diff}` : diff} {m.unit})
                      </div>
                    </div>
                    <div className="w-full h-2 bg-[#E8F0E7] rounded-full overflow-hidden">
                      <div className={`h-full ${m.bar} rounded-full transition-all duration-300`} style={{ width: `${pct}%` }} />
                    </div>
                    <div className={`text-[11px] font-extrabold ${remaining > 0 ? 'text-[#9A5B00]' : 'text-[#1B4D3E]'}`}>
                      {remaining > 0 ? `Remaining: ${remaining} ${m.unit}` : `Target Met (+${Math.abs(remaining)} ${m.unit})`}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
