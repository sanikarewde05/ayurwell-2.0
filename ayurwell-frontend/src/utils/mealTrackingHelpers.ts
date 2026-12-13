import type { MealItemTemplate } from '../data/diseaseDietData';
import type { DietPlan, MealItem } from '../types';
import type {
  ConsumptionStatus,
  DailyProgressSummary,
  MealLogItem,
} from '../types/foodTracking';

export interface MealStatusUpdatePayload {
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

export interface PlannedMacrosSummary {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

/** Returns true when a meal status represents verified consumption. */
export function isConsumedStatus(status?: string): boolean {
  if (!status) return false;
  const upper = status.toUpperCase();
  return (
    upper === 'ATE_FULL_MEAL' ||
    upper === 'ATE_PARTIAL_MEAL' ||
    upper === 'ATE_DIFFERENT_FOOD' ||
    upper === 'CONSUMED'
  );
}

/** Returns true when a meal status represents an explicitly skipped meal. */
export function isSkippedStatus(status?: string): boolean {
  if (!status) return false;
  const upper = status.toUpperCase();
  return upper === 'SKIPPED_MEAL' || upper === 'SKIPPED';
}

/** Formats current local time in 12-hour "H:MM AM/PM" form for quick consumption logs. */
export function formatCurrentTime12Hour(): string {
  const now = new Date();
  let hours = now.getHours();
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${hours}:${minutes} ${ampm}`;
}

/** Computes DailyNutritionProgressDashboard summary & planned totals from one day's meals. */
export function buildDayDashboardSummary(
  dayMeals: MealItem[],
  dayIndex: number
): {
  summary: DailyProgressSummary;
  plannedMacros: PlannedMacrosSummary;
} {
  let plannedCal = 0;
  let plannedProt = 0;
  let plannedCarb = 0;
  let plannedFat = 0;
  let plannedFib = 0;

  let consumedCal = 0;
  let consumedProt = 0;
  let consumedCarb = 0;
  let consumedFat = 0;
  let consumedFib = 0;

  let consumedCount = 0;
  let skippedCount = 0;

  dayMeals.forEach((meal) => {
    plannedCal += meal.calories || 0;
    plannedProt += meal.protein || 0;
    plannedCarb += meal.carbs || 0;
    plannedFat += meal.fat || 0;
    plannedFib += meal.fiber || 0;

    if (isConsumedStatus(meal.consumptionStatus)) {
      consumedCount++;
      consumedCal += meal.actualCalories ?? meal.calories ?? 0;
      consumedProt += meal.actualProtein ?? meal.protein ?? 0;
      consumedCarb += meal.actualCarbs ?? meal.carbs ?? 0;
      consumedFat += meal.actualFat ?? meal.fat ?? 0;
      consumedFib += meal.actualFiber ?? meal.fiber ?? 0;
    } else if (isSkippedStatus(meal.consumptionStatus)) {
      skippedCount++;
    }
  });

  const plannedMacros: PlannedMacrosSummary = {
    calories: round1(plannedCal),
    protein: round1(plannedProt),
    carbs: round1(plannedCarb),
    fat: round1(plannedFat),
    fiber: round1(plannedFib),
  };

  const tCal = plannedMacros.calories || 1850;
  const tProt = plannedMacros.protein || 65;
  const tCarb = plannedMacros.carbs || 225;
  const tFat = plannedMacros.fat || 55;
  const tFib = plannedMacros.fiber || 35;

  const cCal = round1(consumedCal);
  const cProt = round1(consumedProt);
  const cCarb = round1(consumedCarb);
  const cFat = round1(consumedFat);
  const cFib = round1(consumedFib);

  const totalMealsForDay = dayMeals.length || 5;
  const trackedCount = consumedCount + skippedCount;

  let friendlyMessage = `Day ${dayIndex} has not been tracked yet.`;
  if (trackedCount > 0) {
    if (trackedCount === totalMealsForDay) {
      friendlyMessage =
        skippedCount === 0
          ? `Day ${dayIndex} completed! All ${totalMealsForDay} meals confirmed as consumed.`
          : `Day ${dayIndex} verified (${consumedCount} consumed, ${skippedCount} skipped).`;
    } else {
      friendlyMessage = `Day ${dayIndex}: ${consumedCount} meal(s) consumed, ${Math.max(0, totalMealsForDay - trackedCount)} pending.`;
    }
  }

  return {
    plannedMacros,
    summary: {
      date: `Day ${dayIndex}`,
      totalPlannedMeals: totalMealsForDay,
      totalMealsTracked: trackedCount,
      totalMealsSkipped: skippedCount,
      totalMealsConsumed: consumedCount,
      trackingCompletionPercentage: round1(
        (consumedCount / Math.max(1, totalMealsForDay)) * 100
      ),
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
      friendlyMessage,
      mealLogs: [],
      mealLogsBySlot: {},
    },
  };
}

/** Applies a meal status update locally on a DietPlan when falling back from backend calls. */
export function applyLocalMealStatusUpdate(
  plan: DietPlan,
  mealId: number,
  payload: MealStatusUpdatePayload
): DietPlan {
  const updatedMeals = plan.meals.map((m) => {
    if (m.id !== mealId) return m;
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
        consumedAtTime: undefined,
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

  return { ...plan, meals: updatedMeals, planProgress: undefined };
}

/** Maps a persisted MealItem into the MealItemTemplate expected by MealTrackingModal. */
export function toMealTemplateForTracking(meal: MealItem): MealItemTemplate {
  return {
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
  };
}

/** Converts an already tracked MealItem into a MealLogItem for editing inside MealTrackingModal. */
export function toExistingLogForTracking(
  meal: MealItem,
  dayIndex: number
): MealLogItem | undefined {
  if (!meal.consumptionStatus || meal.consumptionStatus === 'NOT_TRACKED') {
    return undefined;
  }
  return {
    logDate: `Day ${dayIndex}`,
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
}
