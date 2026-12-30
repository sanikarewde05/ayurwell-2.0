export type DoshaType = 'VATA' | 'PITTA' | 'KAPHA' | 'VATA_PITTA' | 'PITTA_KAPHA' | 'VATA_KAPHA' | 'TRIDOSHA';

export type WomensHealthStage = 'PCOS' | 'PREGNANCY' | 'POSTPARTUM' | 'MENSTRUATION' | 'MENOPAUSE' | 'ANEMIA' | 'NONE';

export type RituSeason = 'VASANTA' | 'GRISHMA' | 'VARSHA' | 'SHARAD' | 'HEMANTA' | 'SHISHIRA';

export interface User {
  id: number;
  email: string;
  fullName: string;
  role: string;
}

export interface UserProfile {
  id: number;
  userId: number;
  email: string;
  fullName: string;
  age: number;
  gender: string;
  weightKg: number;
  heightCm: number;
  bmi: number;
  activityLevel: string;
  budgetPerDayInr: number;
  primaryHealthGoal: string;
  primaryDosha?: DoshaType;
  digestiveFireAgni: string;
  targetDiseaseCondition: string;
  dietaryPreference?: string;
  allergies?: string[];
  medicalConditions?: string[];
  profileCompleted?: boolean;
}

export interface DoshaAssessmentResult {
  vataScore: number;
  pittaScore: number;
  kaphaScore: number;
  primaryPrakriti: DoshaType;
  secondaryPrakriti: DoshaType;
  description: string;
  dietaryRecommendations: string[];
  lifestyleTips: string[];
  herbsRecommended: string[];
}

export interface MealItem {
  id: number;
  dayIndex?: number;
  mealType: 'EARLY_MORNING' | 'BREAKFAST' | 'MID_MORNING' | 'LUNCH' | 'EVENING_SNACK' | 'DINNER' | string;
  recipeTitle: string;
  recipeDescription: string;
  plannedPortion?: string;
  dayOfWeek: string;
  calories: number;
  protein: number;
  carbs?: number;
  fat?: number;
  fiber?: number;
  ironMg?: number;
  calciumMg?: number;
  vitaminB12Mcg?: number;
  vitaminDIu?: number;
  folateMcg?: number;
  costInr: number;
  suitableDosha?: string;
  isGlutenFree?: boolean;
  isDairyFree?: boolean;
  isNutFree?: boolean;
  keyIngredients?: string[];
  whyRecommended?: string;
  ayurvedicProperties?: string;
  consumptionStatus?: 'NOT_TRACKED' | 'ATE_FULL_MEAL' | 'ATE_PARTIAL_MEAL' | 'ATE_DIFFERENT_FOOD' | 'SKIPPED_MEAL' | 'CONSUMED' | string;
  actualFoodTitle?: string;
  actualFoodDescription?: string;
  consumptionPercentage?: number;
  quantityConsumed?: string;
  consumedAtTime?: string;
  actualCalories?: number;
  actualProtein?: number;
  actualCarbs?: number;
  actualFat?: number;
  actualFiber?: number;
  statusUpdatedAt?: string;
}

export interface DayProgress {
  dayIndex: number;
  dayLabel: string;
  status: 'COMPLETED' | 'ACTIVE' | 'UPCOMING' | string;
  totalMeals: number;
  mealsConsumed: number;
  mealsSkipped: number;
  mealsPending: number;
  plannedCalories: number;
  plannedProtein: number;
  plannedCarbs: number;
  plannedFat: number;
  plannedFiber: number;
  consumedCalories: number;
  consumedProtein: number;
  consumedCarbs: number;
  consumedFat: number;
  consumedFiber: number;
}

export interface PlanProgress {
  totalDays: number;
  completedDays: number;
  remainingDays: number;
  activeDayIndex: number;
  totalMeals: number;
  mealsConsumed: number;
  mealsSkipped: number;
  mealsPending: number;
  overallProgressPct: number;
  trackedCompletionPct: number;
  planCompleted: boolean;
  days: DayProgress[];
}

export interface DietPlan {
  id: number;
  planName: string;
  targetDisease: string;
  subCondition?: string;
  season: string;
  womensHealthStage: string;
  durationDays?: number;
  dietaryPreference?: string;
  cuisinePreference?: string;
  allergies?: string[];
  targetCalories?: number;
  status?: 'ACTIVE' | 'COMPLETED' | 'ARCHIVED' | string;
  cycleNumber?: number;
  completedAt?: string;
  totalDailyBudgetInr: number;
  totalDailyCalories: number;
  dailyAverageProtein?: number;
  dailyAverageCarbs?: number;
  dailyAverageFat?: number;
  dailyAverageFiber?: number;
  dailyAverageIron?: number;
  dailyAverageCalcium?: number;
  dailyAverageB12?: number;
  dailyAverageVitD?: number;
  dailyAverageFolate?: number;
  ayurvedicNutritionScore: number;
  meals: MealItem[];
  planProgress?: PlanProgress;
  dietaryTips: string[];
  foodsToLimit?: string[];
  ayurvedicConsiderations?: Record<string, any>;
  createdAt?: string;
}

export interface SwapOption {
  id: number;
  title: string;
  description: string;
  plannedPortion?: string;
  mealType: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  ironMg?: number;
  calciumMg?: number;
  vitaminB12Mcg?: number;
  costInr: number;
  suitableDosha?: string;
  isGlutenFree?: boolean;
  isDairyFree?: boolean;
  isNutFree?: boolean;
  keyIngredients?: string[];
  whyRecommended?: string;
  ayurvedicProperties?: string;
}

export type FoodCompatibilityCategory =
  | 'Dairy and Milk Products'
  | 'Fruits'
  | 'Vegetables'
  | 'Cereals and Grains'
  | 'Pulses and Legumes'
  | 'Nuts and Seeds'
  | 'Meat and Poultry'
  | 'Fish and Seafood'
  | 'Spices and Herbs'
  | 'Oils and Fats'
  | 'Beverages'
  | 'Sweeteners'
  | 'Custom Food';

export type ModernEvidenceClassification =
  | 'ESTABLISHED_CONCERN'
  | 'COMPLEMENTARY_BENEFIT'
  | 'LIMITED_OR_EMERGING'
  | 'NO_ESTABLISHED_HARM'
  | 'INSUFFICIENT_EVIDENCE';

export type AyurvedicPairStatus = 'INCOMPATIBLE' | 'COMPATIBLE' | 'BENEFICIAL' | 'UNVERIFIED';

export interface CompatibilityFoodItem {
  id: string;
  name: string;
  alternativeNames: string[];
  category: FoodCompatibilityCategory;
  foodType: string;
  isDish?: boolean;
  ingredients?: string[];
  ingredientDisplayNames?: string[];
  rasa?: string;
  guna?: string;
  virya?: string;
  vipaka?: string;
  nutritionalInfo?: string;
  allergenInfo?: string;
  dataSource: string;
  isCustom?: boolean;
}

export interface SuggestedModificationItem {
  title: string;
  recommendation: string;
  reasonWhyItHelps: string;
}

export interface CompatibilityRuleRecord {
  ruleId: string;
  food1Id: string;
  food2Id: string;
  ayurvedicStatus: AyurvedicPairStatus;
  ayurvedicClassification: string;
  viruddhaCategories?: string[];
  ayurvedicPrinciples: string;
  doshaAndAgniNote: string;
  modernEvidenceClassification: ModernEvidenceClassification;
  modernScientificSummary: string;
  explanation: string;
  whyCompatible: string[];
  whyIncompatibleTraditional: string[];
  whyIncompatibleScientific: string[];
  evidenceLimitations: string;
  suggestedModifications: SuggestedModificationItem[];
  evidenceLevel: string;
  sourceName: string;
  sourceChapterOrSection: string;
  referenceUrl: string;
  modernSourceName: string;
  modernReferenceUrl: string;
}

export interface CharakaViruddhaCategoryInfo {
  number: number;
  name: string;
  sanskritTerm: string;
  meaning: string;
  evaluationScope: 'PAIRWISE_EVALUABLE' | 'CONTEXT_REQUIRED';
  note: string;
}

export interface VerifiedReferenceItem {
  id: string;
  title: string;
  authority: string;
  section: string;
  url: string;
  scope: 'Ayurvedic Classical' | 'Modern Nutrition & Food Safety';
}

export type CompatibilityCategoryFlag =
  | 'Established compatibility information'
  | 'Traditional Ayurvedic incompatibility'
  | 'Established modern safety concern'
  | 'No established harmful interaction found'
  | 'Insufficient evidence';

export interface TwoFoodCompatibilityReport {
  food1Input: string;
  food2Input: string;
  food1Item: CompatibilityFoodItem;
  food2Item: CompatibilityFoodItem;
  resultCategories: CompatibilityCategoryFlag[];
  dishIngredientAnalysisNotes: string[];
  compatibilityRatio: number | null;
  ratioDisplayLabel: string;
  ayurvedicComponentScore: number | null;
  modernComponentScore: number | null;
  ratioMethodologyExplanation: string;
  ratioScoreMeaning: string;
  ayurvedicAssessment: {
    status: AyurvedicPairStatus;
    classification: string;
    traditionalCompatibilityLabel: string;
    reason: string;
    relevantPrinciples: string;
    doshaAndAgniNote: string;
    classicalReference: string;
    referenceUrl: string;
  };
  modernScientificAssessment: {
    classification: ModernEvidenceClassification;
    harmfulInteractionEstablished: string;
    scientificExplanation: string;
    evidenceLevel: string;
    authoritativeSource: string;
    referenceUrl: string;
  };
  whyCompatible: string[];
  whyIncompatible: {
    ayurvedicConcerns: string[];
    scientificAndSafetyConcerns: string[];
    evidenceLimitations: string[];
  };
  suggestedModifications: SuggestedModificationItem[];
  noModificationJustification: string | null;
  references: Array<{
    name: string;
    detail: string;
    url: string;
    scope: 'Classical Ayurvedic' | 'Modern Nutritional Science' | 'Food Safety';
  }>;
  healthDisclaimer: string;
  analyzedAt: string;
}

export interface RecipeNutritionVariant {
  label: string;
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  saturatedFatGrams?: number;
  fiberGrams: number;
  betaGlucanGrams?: number;
  calciumMg: number;
  ironMg: number;
  magnesiumMg: number;
  vitaminDMcg: number;
  vitaminB12Mcg?: number;
  folateMcg?: number;
  vitaminCMg?: number;
  sodiumMg?: number;
  dietType?: string;
  keyIngredients?: string[];
  instructions?: string;
}

export interface RecipeOptionalExclusion {
  key: string;
  label: string;
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  saturatedFatGrams: number;
  fiberGrams: number;
  ironMg: number;
  folateMcg: number;
  magnesiumMg: number;
  calciumMg: number;
}

export interface Recipe {
  id: number;
  title: string;
  description: string;
  mealType: 'EARLY_MORNING' | 'MID_MORNING' | 'BREAKFAST' | 'LUNCH' | 'EVENING_SNACK' | 'DINNER';
  suitableDosha: DoshaType;
  suitableSeason: RituSeason;
  prepTimeMins: number;
  costPerServingInr: number;
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  saturatedFatGrams?: number;
  fiberGrams?: number;
  betaGlucanGrams?: number;
  strainedFiberGrams?: number;
  calciumMg?: number;
  magnesiumMg?: number;
  vitaminDMcg?: number;
  vitaminB12Mcg?: number;
  folateMcg?: number;
  vitaminCMg?: number;
  sodiumMg?: number;
  dietType?: string;
  glutenStatusNote?: string;
  nutritionVariants?: RecipeNutritionVariant[];
  gerdCustomizations?: RecipeOptionalExclusion[];
  nutritionSourceNote?: string;
  ironMg: number;
  prepTimeNote?: string;
  keyIngredients?: string[];
  whyRecommended?: string;
  safetyInformation?: string;
  isGlutenFree?: boolean;
  isDairyFree?: boolean;
  isNutFree?: boolean;
  instructions: string;
  suitableDiseaseConditions: string;
  suitableWomensHealthStage: string;
}

export interface WomensHealthPlan {
  stage: WomensHealthStage;
  title: string;
  overview: string;
  recommendedFoods: string[];
  foodsToAvoid: string[];
  lifestyleGuidelines: string[];
  recommendedHerbs: string[];
  suggestedMeals: MealItem[];
  doshaTailoredInsights?: string[];
  trimesterNotice?: string | null;
  nutrientProfiles?: any[];
  safetyAlerts?: any[];
  scientificReferences?: any[];
  evidenceClassification?: string;
  dietaryDisclaimer?: string;
}

export interface WomensHealthProfileData {
  id?: number;
  userId?: number;
  age?: number | null;
  heightCm?: number | null;
  weightKg?: number | null;
  activityLevel?: string | null;
  prakriti?: string | null;
  bmi?: number | null;
  stage: WomensHealthStage | null;
  pregnancyTrimester?: number | null;
  trimester?: number | null;
  cyclePhase?: string | null;
  symptoms?: string[];
  lastPeriodDate?: string | null;
  cycleLengthDays?: number;
  periodDurationDays?: number;
  flowLevel?: string | null;
  crampsSeverity?: string | null;
  mood?: string | null;
  energyLevel?: string | null;
  currentCycleDay?: number | null;
  estimatedNextPeriod?: string | null;
  estimatedCyclePhase?: string | null;
  isPeriodActive?: boolean;
  menopauseSymptoms?: string[];
  hotFlashFrequency?: number | null;
  sleepQualityRating?: number | null;
  sleepQualityScore?: number | null;
  dailyIronTargetMg?: number;
  dailyIronIntakeMg?: number;
  isBreastfeeding?: boolean | null;
  deliveryType?: string | null;
  daysPostpartum?: number | null;
  menopauseStage?: string | null;
  boneHealthConcerns?: boolean | null;
  pcosDiagnosed?: boolean | null;
  dietaryPreference?: string | null;
  allergies?: string[] | null;
  medicalConditions?: string[] | null;
  plan?: WomensHealthPlan | null;
}

export type WomensHealthProfileRequest = WomensHealthProfileData;

export interface WomensHealthLogItem {
  id?: number;
  logDate: string;
  logType: string;
  flowLevel?: string | null;
  crampsSeverity?: string | null;
  mood?: string | null;
  energy?: string | null;
  symptoms?: string[];
  ironIntakeMg?: number | null;
  waterIntakeL?: number | null;
  sleepHours?: number | null;
  wellnessScore?: number | null;
  notes?: string | null;
}

export interface DailyLogItem {
  date: string;
  calories: number;
  waterLiters: number;
  energyLevel: number;
  digestionQuality: number;
  ayurScore: number;
  ironMg: number;
  calciumMg: number;
}

export interface DeficiencyRisk {
  nutrientName: string;
  riskLevel: 'Low' | 'Moderate' | 'High';
  symptomsToWatch: string;
  recommendedAyurvedicFoods: string[];
}

export interface AnalyticsSummary {
  currentAyurScore: number;
  averageCalories: number;
  averageWaterLiters: number;
  historicalLogs: DailyLogItem[];
  deficiencyRisks: DeficiencyRisk[];
  monthlyDigestiveHealthInsight: string;
}

export type ReminderCategory =
  | 'HYDRATION'
  | 'YOGA_EXERCISE'
  | 'MEAL'
  | 'SLEEP'
  | 'WELLNESS_CHECKIN'
  | 'HERBAL_TEA'
  | 'MEDITATION';

export type ReminderFrequency =
  | 'DAILY'
  | 'INTERVAL'
  | 'WEEKDAYS'
  | 'WEEKENDS'
  | 'CUSTOM_DAYS'
  | 'ONCE';

export interface Reminder {
  id: number;
  title: string;
  reminderTime: string;
  category: ReminderCategory;
  subType?: string;
  description: string;
  frequency?: ReminderFrequency;
  intervalMinutes?: number | null;
  activeStartTime?: string | null;
  activeEndTime?: string | null;
  daysOfWeekCsv?: string;
  waterAmountMl?: number | null;
  snoozedUntilIso?: string | null;
  lastCompletedAtIso?: string | null;
  lastTriggeredDate?: string | null;
  soundEnabled?: boolean;
  enabled: boolean;
}

export interface ReminderCompletionLog {
  id: number;
  reminderId: number;
  reminderTitle: string;
  category: string;
  subType?: string | null;
  actionStatus: 'COMPLETED' | 'SNOOZED' | 'SKIPPED' | string;
  logDate: string;
  loggedAtIso: string;
  waterMlLogged?: number | null;
  notes?: string | null;
}

export interface WaterGoalPreference {
  dailyGoalMl: number;
  cupSizeMl: number;
  intervalMinutes: number;
  windowStart: string;
  windowEnd: string;
  autoRemindersEnabled: boolean;
}

export interface WaterIntakeLog {
  id: number;
  logDate: string;
  amountMl: number;
  loggedAtIso: string;
  note?: string | null;
}

export interface SleepScheduleConfig {
  targetBedtime: string;
  targetWakeTime: string;
  screenOffMinutesBefore: number;
  relaxationMinutesBefore: number;
  consistentScheduleEnabled: boolean;
}

export interface WellnessCheckIn {
  id: number;
  checkInDate: string;
  mood: string;
  energyLevel: number;
  skinCondition: string;
  sleepHours?: number | null;
  journalEntry?: string | null;
  createdAtIso: string;
}

export interface WeeklyWellnessReport {
  totalCheckInsLast7Days: number;
  averageEnergyLevel: number;
  averageSleepHours: number;
  dominantMood: string;
  dominantSkinCondition: string;
  currentStreakDays: number;
  moodCounts: Record<string, number>;
  entries: WellnessCheckIn[];
}

export interface SmartReminderState {
  reminders: Reminder[];
  completionHistory: ReminderCompletionLog[];
  waterGoal: WaterGoalPreference;
  todayWaterLogs: WaterIntakeLog[];
  totalWaterConsumedMl: number;
  sleepConfig: SleepScheduleConfig;
  wellnessCheckIns: WellnessCheckIn[];
  weeklyWellnessReport: WeeklyWellnessReport;
}

export interface ActiveAlertNotification {
  uid: string;
  reminderId: number;
  title: string;
  category: ReminderCategory;
  subType?: string;
  description: string;
  scheduledTime: string;
  waterAmountMl?: number | null;
  triggeredAtIso: string;
  isCatchUp?: boolean;
}
