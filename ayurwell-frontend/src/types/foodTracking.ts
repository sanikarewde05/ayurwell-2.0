export type ConsumptionStatus =
  | 'NOT_TRACKED'
  | 'ATE_FULL_MEAL'
  | 'ATE_PARTIAL_MEAL'
  | 'SKIPPED_MEAL'
  | 'ATE_DIFFERENT_FOOD';

export interface MealLogItem {
  id?: number;
  logDate: string;
  mealSlot: string; // BREAKFAST, MID_MORNING, LUNCH, EVENING_SNACK, DINNER
  consumptionStatus: ConsumptionStatus;
  plannedFoodTitle: string;
  plannedFoodDescription?: string;
  actualFoodTitle?: string;
  actualFoodDescription?: string;
  consumptionPercentage?: number;
  quantityConsumed?: string;
  consumedAtTime?: string;
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  fiberGrams: number;
  updatedAt?: string;
}

export interface DailyProgressSummary {
  date: string;
  totalPlannedMeals: number; // 5
  totalMealsTracked: number;
  totalMealsSkipped: number;
  totalMealsConsumed: number;
  trackingCompletionPercentage: number;

  totalCaloriesConsumed: number;
  totalProteinConsumed: number;
  totalCarbsConsumed: number;
  totalFatConsumed: number;
  totalFiberConsumed: number;

  targetCalories: number;
  targetProtein: number;
  targetCarbs: number;
  targetFat: number;
  targetFiber: number;

  remainingCalories: number;
  remainingProtein: number;
  remainingCarbs: number;
  remainingFat: number;
  remainingFiber: number;

  caloriesProgressPct: number;
  proteinProgressPct: number;
  carbsProgressPct: number;
  fatProgressPct: number;
  fiberProgressPct: number;

  friendlyMessage: string;
  mealLogs: MealLogItem[];
  mealLogsBySlot: Record<string, MealLogItem>;
}

export interface FoodSearchItem {
  id: number;
  foodName: string;
  category: string;
  servingSize: string;
  energyKcal: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  fiberGrams: number;
  sanskritName?: string;
}
