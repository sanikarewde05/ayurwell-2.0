import React, { useState, useMemo } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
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
  Info,
  Clock,
  Sparkles,
  ShieldCheck,
  Filter,
  Calendar,
  CalendarDays,
  Download,
  AlertCircle,
  Coffee,
  Moon,
  Sun,
  Leaf,
} from 'lucide-react';

interface WomensMealPlannerProps {
  currentStage: WomensHealthStage;
  dietaryPreference?: string;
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

export const WomensMealPlanner: React.FC<WomensMealPlannerProps> = ({
  currentStage,
  dietaryPreference = 'All',
}) => {
  const { user, profile } = useSelector((state: RootState) => state.auth);
  const { profileData } = useSelector((state: RootState) => state.womensHealth);

  const journey = WOMENS_HEALTH_JOURNEYS[currentStage] || WOMENS_HEALTH_JOURNEYS.MENSTRUATION;
  const stagePlan: StageDietPlanStructure = WOMENS_DIET_PLANS[currentStage] || WOMENS_DIET_PLANS.MENSTRUATION;

  // View state: day (5 meals), week (7 days), month (4 weeks)
  const [timeHorizon, setTimeHorizon] = useState<'day' | 'week' | 'month'>('day');
  const [selectedWeekDayIdx, setSelectedWeekDayIdx] = useState<number>(0);
  const [selectedMonthPhaseIdx, setSelectedMonthPhaseIdx] = useState<number>(0);

  // State for meals (allow swapping)
  const [currentMeals, setCurrentMeals] = useState<JourneyMealItem[]>(journey.sampleMeals);
  const [completedMeals, setCompletedMeals] = useState<Record<string, boolean>>({});
  const [activeDietFilter, setActiveDietFilter] = useState<string>(dietaryPreference || 'All');
  const [swappingMealType, setSwappingMealType] = useState<string | null>(null);

  // Sync meals when journey changes
  React.useEffect(() => {
    if (journey?.sampleMeals) {
      setCurrentMeals(journey.sampleMeals);
      setCompletedMeals({});
      setSelectedWeekDayIdx(0);
      setSelectedMonthPhaseIdx(0);
    }
  }, [currentStage]);

  // Daily totals calculation
  const dailyTotals = useMemo(() => {
    return currentMeals.reduce(
      (acc, meal) => {
        acc.calories += meal.calories;
        acc.protein += meal.proteinG;
        acc.carbs += meal.carbsG;
        acc.fat += meal.fatG;
        acc.fiber += meal.fiberG;
        return acc;
      },
      { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
    );
  }, [currentMeals]);

  const toggleMealCompleted = (type: string) => {
    setCompletedMeals((prev) => ({
      ...prev,
      [type]: !prev[type],
    }));
  };

  const handleSwapMeal = (mealType: string, newMeal: JourneyMealItem) => {
    setCurrentMeals((prev) =>
      prev.map((m) => (m.type === mealType ? newMeal : m))
    );
    setSwappingMealType(null);
  };

  // Filter suitability check
  const isMealVisible = (meal: JourneyMealItem) => {
    if (activeDietFilter === 'All') return true;
    return meal.dietarySuitability.includes(activeDietFilter as any);
  };

  // PDF Export trigger
  const handleDownloadPdf = (mode: 'day' | 'week' | 'month' | 'complete') => {
    exportDietPlanToPdf({
      planData: stagePlan,
      currentMeals,
      dailyTotals,
      timeHorizon: mode,
      userProfile: {
        name: profile?.fullName || user?.fullName || 'Sanika',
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
  const activeMonthPhase = stagePlan.monthlyPlan[selectedMonthPhaseIdx] || stagePlan.monthlyPlan[0];

  return (
    <div className="space-y-6">
      {/* SECTION HEADER & PRIMARY ACTION */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-ivory-dark shadow-sm space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-ivory-dark pb-6">
          <div>
            <div className="flex items-center space-x-2 text-xs font-bold text-forest uppercase tracking-widest mb-1.5">
              <Utensils className="w-4 h-4 text-gold" />
              <span>Evidence-Based Indian Ahara Plan</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-forest-dark">
              {timeHorizon === 'day' && '5-Meal Daily Nutrition Schedule'}
              {timeHorizon === 'week' && '7-Day Cyclical Nutrition Plan'}
              {timeHorizon === 'month' && '4-Week Cyclical Roadmap'}
            </h2>
            <p className="text-xs sm:text-sm text-charcoal/70 mt-1 max-w-2xl leading-relaxed">
              Calibrated for <strong className="text-forest font-semibold">{stagePlan.title} ({stagePlan.sanskritSubtitle})</strong> in alignment with ICMR-NIN 2024 dietary guidelines and classical Ayurvedic Ahara principles.
            </p>
          </div>

          {/* Primary PDF Download Action */}
          <div className="flex items-center space-x-2 shrink-0">
            <button
              type="button"
              onClick={() => handleDownloadPdf('complete')}
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-2xl bg-forest hover:bg-forest-light text-white font-bold text-xs shadow-sm hover:shadow-md transition-all transform hover:scale-[1.01]"
              title="Download clinical printable PDF of this personalized diet plan"
            >
              <Download className="w-4 h-4 text-gold" />
              <span>Download Diet Plan (PDF)</span>
            </button>
          </div>
        </div>

        {/* UNIFIED CONTROL TOOLBAR: TIME HORIZON & DIETARY FILTER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-ivory/60 p-2.5 rounded-2xl border border-ivory-dark">
          {/* Left: Day / Week / Month Segmented Switcher */}
          <div className="inline-flex p-1 rounded-xl bg-white border border-ivory-dark gap-1">
            <button
              type="button"
              onClick={() => setTimeHorizon('day')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center space-x-2 ${
                timeHorizon === 'day'
                  ? 'bg-forest text-white shadow-xs'
                  : 'text-charcoal/70 hover:text-forest hover:bg-ivory'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Day Plan (5 Meals)</span>
            </button>

            <button
              type="button"
              onClick={() => setTimeHorizon('week')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center space-x-2 ${
                timeHorizon === 'week'
                  ? 'bg-forest text-white shadow-xs'
                  : 'text-charcoal/70 hover:text-forest hover:bg-ivory'
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Weekly Plan (7 Days)</span>
            </button>

            <button
              type="button"
              onClick={() => setTimeHorizon('month')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center space-x-2 ${
                timeHorizon === 'month'
                  ? 'bg-forest text-white shadow-xs'
                  : 'text-charcoal/70 hover:text-forest hover:bg-ivory'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Monthly Roadmap (4 Weeks)</span>
            </button>
          </div>

          {/* Right: Dietary Filter Pills */}
          <div className="flex flex-wrap items-center gap-1">
            <span className="text-[11px] font-bold text-charcoal/60 px-2 flex items-center gap-1">
              <Filter className="w-3 h-3 text-forest" /> Diet:
            </span>
            {['All', 'Vegetarian', 'Vegan', 'Eggetarian', 'Non-Vegetarian', 'Lactose-Free'].map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveDietFilter(filter)}
                className={`text-xs px-2.5 py-1 rounded-lg font-bold transition-all ${
                  activeDietFilter === filter
                    ? 'bg-forest text-white shadow-xs'
                    : 'bg-white text-charcoal/70 border border-ivory-dark hover:text-forest hover:border-forest/30'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {/* DAILY MACRO TARGETS (SHOWN IN DAY VIEW) */}
        {timeHorizon === 'day' && (
          <div className="space-y-2 pt-1 animate-in fade-in duration-200">
            <div className="flex items-center justify-between text-xs text-charcoal/70 px-1">
              <span className="font-bold text-forest uppercase tracking-wider text-[11px]">
                Daily Nutrition Breakdown (ICMR-NIN 2024 Reference)
              </span>
              <span className="text-[11px] font-medium text-charcoal-muted">
                Values calculated from active 5-meal schedule
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {/* Energy */}
              <div className="bg-stone-50/80 p-3.5 rounded-2xl border border-stone-200/80 hover:border-amber-300 transition-all">
                <div className="flex items-center justify-between text-charcoal/70 text-xs font-bold mb-1">
                  <span>Energy</span>
                  <Flame className="w-3.5 h-3.5 text-amber-600" />
                </div>
                <div className="text-xl sm:text-2xl font-serif font-bold text-charcoal">
                  {Math.round(dailyTotals.calories)}
                </div>
                <div className="text-[11px] text-charcoal/60 font-medium mt-0.5">kcal daily total</div>
              </div>

              {/* Protein */}
              <div className="bg-stone-50/80 p-3.5 rounded-2xl border border-stone-200/80 hover:border-emerald-300 transition-all">
                <div className="flex items-center justify-between text-charcoal/70 text-xs font-bold mb-1">
                  <span>Protein</span>
                  <Activity className="w-3.5 h-3.5 text-emerald-600" />
                </div>
                <div className="text-xl sm:text-2xl font-serif font-bold text-forest">
                  {dailyTotals.protein.toFixed(1)}g
                </div>
                <div className="text-[11px] text-charcoal/60 font-medium mt-0.5">RDA target: 46–65g</div>
              </div>

              {/* Carbohydrates */}
              <div className="bg-stone-50/80 p-3.5 rounded-2xl border border-stone-200/80 hover:border-sky-300 transition-all">
                <div className="flex items-center justify-between text-charcoal/70 text-xs font-bold mb-1">
                  <span>Carbohydrates</span>
                  <Wheat className="w-3.5 h-3.5 text-sky-700" />
                </div>
                <div className="text-xl sm:text-2xl font-serif font-bold text-charcoal">
                  {dailyTotals.carbs.toFixed(1)}g
                </div>
                <div className="text-[11px] text-charcoal/60 font-medium mt-0.5">Complex low-GI grains</div>
              </div>

              {/* Dietary Fibre */}
              <div className="bg-stone-50/80 p-3.5 rounded-2xl border border-stone-200/80 hover:border-purple-300 transition-all">
                <div className="flex items-center justify-between text-charcoal/70 text-xs font-bold mb-1">
                  <span>Dietary Fibre</span>
                  <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                </div>
                <div className="text-xl sm:text-2xl font-serif font-bold text-charcoal">
                  {dailyTotals.fiber.toFixed(1)}g
                </div>
                <div className="text-[11px] text-charcoal/60 font-medium mt-0.5">Goal: ≥ 30g daily</div>
              </div>

              {/* Healthy Fats */}
              <div className="col-span-2 sm:col-span-1 bg-stone-50/80 p-3.5 rounded-2xl border border-stone-200/80 hover:border-rose-300 transition-all">
                <div className="flex items-center justify-between text-charcoal/70 text-xs font-bold mb-1">
                  <span>Healthy Fats</span>
                  <ShieldCheck className="w-3.5 h-3.5 text-rose-600" />
                </div>
                <div className="text-xl sm:text-2xl font-serif font-bold text-charcoal">
                  {dailyTotals.fat.toFixed(1)}g
                </div>
                <div className="text-[11px] text-charcoal/60 font-medium mt-0.5">Ghee, nuts & seeds</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* VIEW A: DAY PLAN (5-MEAL SCHEDULE WITH INTERACTIVE SWAPPING) */}
      {/* ========================================================================= */}
      {timeHorizon === 'day' && (
        <div className="space-y-4 animate-in fade-in duration-300">
          {currentMeals.map((meal, index) => {
            const isCompleted = !!completedMeals[meal.type];
            const isCompatible = isMealVisible(meal);

            return (
              <div
                key={meal.type}
                className={`bg-white rounded-3xl p-5 sm:p-6 border transition-all duration-300 ${
                  isCompleted
                    ? 'border-emerald-300 bg-emerald-50/20 shadow-sm'
                    : 'border-ivory-dark hover:border-forest/40 hover:shadow-md'
                } ${!isCompatible ? 'opacity-50' : ''}`}
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  {/* Left: Meal badge & Description */}
                  <div className="flex-1 space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-forest text-white">
                        <Clock className="w-3.5 h-3.5 text-gold" />
                        <span>Meal {index + 1}: {meal.type}</span>
                      </span>

                      <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold bg-ivory text-charcoal border border-ivory-dark">
                        Portion: {meal.servingSize}
                      </span>

                      {meal.dietarySuitability.map((suit) => (
                        <span
                          key={suit}
                          className="text-[11px] px-2 py-0.5 rounded-full font-bold bg-emerald-100 text-emerald-800"
                        >
                          {suit}
                        </span>
                      ))}

                      {isCompleted && (
                        <span className="inline-flex items-center space-x-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Logged Today</span>
                        </span>
                      )}
                    </div>

                    <h3 className="text-lg sm:text-xl font-serif font-bold text-charcoal">
                      {meal.title}
                    </h3>

                    {/* Highlights Pill */}
                    <div className="inline-block bg-gold/10 text-forest-dark border border-gold/30 px-3 py-1 rounded-xl text-xs font-bold">
                      Key Highlights: {meal.keyNutrientHighlights}
                    </div>

                    {/* Dual Rationale Cards (Clinical + Ayurvedic) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                      <div className="bg-blue-50/60 border border-blue-200/70 p-3.5 rounded-2xl text-xs">
                        <div className="font-bold text-blue-900 mb-1 flex items-center gap-1.5">
                          <Info className="w-3.5 h-3.5 text-blue-700" />
                          <span>Evidence-Based Nutrition Rationale</span>
                        </div>
                        <p className="text-blue-950/80 leading-relaxed font-sans">
                          {meal.whyRecommended}
                        </p>
                      </div>

                      <div className="bg-amber-50/60 border border-amber-200/70 p-3.5 rounded-2xl text-xs">
                        <div className="font-bold text-amber-900 mb-1 flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-amber-700" />
                          <span>Ayurvedic Ahara Principle</span>
                        </div>
                        <p className="text-amber-950/80 leading-relaxed font-sans">
                          {meal.ayurvedicNote}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Right: Macro Pill + Action Buttons */}
                  <div className="lg:w-64 flex flex-col items-stretch justify-between bg-ivory/60 p-4 rounded-2xl border border-ivory-dark space-y-4">
                    <div>
                      <div className="text-xs font-bold text-charcoal/60 uppercase tracking-wider mb-2">
                        Meal Macronutrients
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="bg-white p-2 rounded-xl border border-ivory-dark">
                          <span className="text-[10px] text-charcoal/60 block">Calories</span>
                          <span className="font-bold text-charcoal text-sm">{meal.calories} kcal</span>
                        </div>
                        <div className="bg-white p-2 rounded-xl border border-ivory-dark">
                          <span className="text-[10px] text-charcoal/60 block">Protein</span>
                          <span className="font-bold text-emerald-800 text-sm">{meal.proteinG}g</span>
                        </div>
                        <div className="bg-white p-2 rounded-xl border border-ivory-dark">
                          <span className="text-[10px] text-charcoal/60 block">Carbs</span>
                          <span className="font-bold text-sky-800 text-sm">{meal.carbsG}g</span>
                        </div>
                        <div className="bg-white p-2 rounded-xl border border-ivory-dark">
                          <span className="text-[10px] text-charcoal/60 block">Fibre</span>
                          <span className="font-bold text-purple-800 text-sm">{meal.fiberG}g</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col space-y-2 pt-2 border-t border-ivory-dark">
                      <button
                        onClick={() => toggleMealCompleted(meal.type)}
                        className={`w-full py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center space-x-1.5 transition-all ${
                          isCompleted
                            ? 'bg-emerald-600 text-white shadow-sm'
                            : 'bg-white text-forest border border-forest/30 hover:bg-forest/5'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{isCompleted ? 'Marked Consumed' : 'Mark as Eaten'}</span>
                      </button>

                      <button
                        onClick={() => setSwappingMealType(meal.type)}
                        className="w-full py-2 px-3 rounded-xl font-bold text-xs bg-white text-charcoal/80 border border-ivory-dark hover:bg-ivory hover:text-charcoal flex items-center justify-center space-x-1.5"
                      >
                        <RefreshCw className="w-3.5 h-3.5 text-gold" />
                        <span>Swap Alternative</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW B: WEEKLY PLAN (7-DAY STRUCTURED CYCLICAL ROTATION) */}
      {/* ========================================================================= */}
      {timeHorizon === 'week' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Day Selector Pill Tabs */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
            {stagePlan.weeklyPlan.map((dayItem, idx) => {
              const isSelected = selectedWeekDayIdx === idx;
              return (
                <button
                  key={dayItem.dayNumber}
                  type="button"
                  onClick={() => setSelectedWeekDayIdx(idx)}
                  className={`px-4 py-3 rounded-2xl text-xs font-bold transition-all shrink-0 text-left border ${
                    isSelected
                      ? 'bg-forest text-white border-forest shadow-md'
                      : 'bg-white text-charcoal border-ivory-dark hover:border-forest/40 hover:bg-ivory'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-serif">{dayItem.dayName}</span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full ${
                        isSelected ? 'bg-white/20 text-white' : 'bg-sage-light text-forest'
                      }`}
                    >
                      {dayItem.targetCalories} kcal
                    </span>
                  </div>
                  <div className={`text-[11px] font-normal truncate mt-1 max-w-[140px] ${isSelected ? 'text-white/80' : 'text-charcoal-muted'}`}>
                    {dayItem.themeTitle}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Day Detail Card */}
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-ivory-dark shadow-sm space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-ivory-dark pb-5">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="px-3 py-1 rounded-full bg-forest text-white text-xs font-bold">
                    {activeWeekDay.dayName}
                  </span>
                  <span className="text-xs font-bold text-gold uppercase tracking-wider">
                    • {activeWeekDay.keyNutrient}
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-serif font-bold text-forest-dark">
                  {activeWeekDay.themeTitle}
                </h3>
                <p className="text-xs text-charcoal-muted leading-relaxed max-w-2xl">
                  <strong>Ayurvedic Focus:</strong> {activeWeekDay.ayurvedicFocus}
                </p>
              </div>

              <div className="flex items-center space-x-2 shrink-0">
                <div className="p-3 rounded-2xl bg-sage-light/70 border border-sage/30 text-center min-w-[120px]">
                  <span className="block text-[10px] uppercase font-bold text-sage">Target Energy</span>
                  <span className="text-lg font-bold font-mono text-forest">
                    {activeWeekDay.targetCalories} kcal
                  </span>
                  <span className="text-[10px] text-charcoal-muted block">{activeWeekDay.proteinG}g Protein</span>
                </div>
              </div>
            </div>

            {/* Morning Elixir Callout Banner */}
            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 flex items-start space-x-3">
              <Sun className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-900 block">
                  🌅 Dawn Morning Elixir & Bio-Primer
                </span>
                <p className="text-xs text-amber-950 font-medium leading-relaxed mt-0.5">
                  {activeWeekDay.dailyMorningElixir}
                </p>
              </div>
            </div>

            {/* 4 Main Meals Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Breakfast */}
              <div className="p-4 rounded-2xl bg-ivory/50 border border-ivory-dark space-y-1.5 hover:border-forest/40 transition-all">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-forest flex items-center space-x-1.5">
                    <Coffee className="w-3.5 h-3.5 text-gold" />
                    <span>Breakfast</span>
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-charcoal border border-ivory-dark">
                    Warm Agni Kindler
                  </span>
                </div>
                <p className="text-xs font-bold text-charcoal">{activeWeekDay.breakfast}</p>
              </div>

              {/* Lunch */}
              <div className="p-4 rounded-2xl bg-ivory/50 border border-ivory-dark space-y-1.5 hover:border-forest/40 transition-all">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-forest flex items-center space-x-1.5">
                    <Utensils className="w-3.5 h-3.5 text-gold" />
                    <span>Lunch (Main Meal)</span>
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-charcoal border border-ivory-dark">
                    Peak Digestion
                  </span>
                </div>
                <p className="text-xs font-bold text-charcoal">{activeWeekDay.lunch}</p>
              </div>

              {/* Snack */}
              <div className="p-4 rounded-2xl bg-ivory/50 border border-ivory-dark space-y-1.5 hover:border-forest/40 transition-all">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-forest flex items-center space-x-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-gold" />
                    <span>Evening Snack</span>
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-charcoal border border-ivory-dark">
                    Pranic Boost
                  </span>
                </div>
                <p className="text-xs font-bold text-charcoal">{activeWeekDay.snack}</p>
              </div>

              {/* Dinner */}
              <div className="p-4 rounded-2xl bg-ivory/50 border border-ivory-dark space-y-1.5 hover:border-forest/40 transition-all">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-forest flex items-center space-x-1.5">
                    <Moon className="w-3.5 h-3.5 text-gold" />
                    <span>Dinner</span>
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-charcoal border border-ivory-dark">
                    Light & Restorative
                  </span>
                </div>
                <p className="text-xs font-bold text-charcoal">{activeWeekDay.dinner}</p>
              </div>
            </div>

            {/* Bedtime Nourishment & Herbal Allies Footer */}
            <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center space-x-2">
                <Moon className="w-4 h-4 text-emerald-700 shrink-0" />
                <span className="text-emerald-950">
                  <strong>Bedtime Elixir:</strong> {activeWeekDay.bedtimeDrink}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">Herbal Allies:</span>
                {activeWeekDay.herbalAllies.map((herb) => (
                  <span
                    key={herb}
                    className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-emerald-900 border border-emerald-200"
                  >
                    🌿 {herb}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW C: MONTHLY ROADMAP (4-WEEK CYCLICAL PROGRESSION) */}
      {/* ========================================================================= */}
      {timeHorizon === 'month' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Phase Selector Tabs */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {stagePlan.monthlyPlan.map((phase, idx) => {
              const isSelected = selectedMonthPhaseIdx === idx;
              return (
                <button
                  key={phase.weekNumber}
                  type="button"
                  onClick={() => setSelectedMonthPhaseIdx(idx)}
                  className={`p-4 rounded-2xl text-left border transition-all ${
                    isSelected
                      ? 'bg-forest text-white border-forest shadow-md'
                      : 'bg-white text-charcoal border-ivory-dark hover:border-forest/40 hover:bg-ivory'
                  }`}
                >
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold mb-1.5 ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-sage-light text-forest'
                    }`}
                  >
                    Week {phase.weekNumber}
                  </span>
                  <h4 className="font-serif font-bold text-xs sm:text-sm line-clamp-1">
                    {phase.phaseTitle.split(':')[1] || phase.phaseTitle}
                  </h4>
                  <span
                    className={`block text-[10px] mt-1 truncate ${
                      isSelected ? 'text-white/80' : 'text-charcoal-muted'
                    }`}
                  >
                    {phase.ayurvedicDhatuFocus}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Phase Deep Dive */}
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-ivory-dark shadow-sm space-y-6">
            <div className="border-b border-ivory-dark pb-5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-forest bg-sage-light/60 px-3 py-1 rounded-full">
                  Monthly Phase {activeMonthPhase.weekNumber} Progression
                </span>
                <span className="text-xs font-mono font-bold text-charcoal-muted">
                  Caloric Target: {activeMonthPhase.targetDailyCalories}
                </span>
              </div>
              <h3 className="text-2xl font-serif font-bold text-forest-dark">
                {activeMonthPhase.phaseTitle}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs">
                <div className="p-3 rounded-xl bg-ivory border border-ivory-dark text-charcoal">
                  <strong className="text-forest block mb-0.5">Ayurvedic Dhatu Focus:</strong>
                  <span>{activeMonthPhase.ayurvedicDhatuFocus}</span>
                </div>
                <div className="p-3 rounded-xl bg-ivory border border-ivory-dark text-charcoal">
                  <strong className="text-forest block mb-0.5">Hormonal & Clinical Objective:</strong>
                  <span>{activeMonthPhase.hormonalGoal}</span>
                </div>
              </div>
            </div>

            {/* Pathya (Do's) vs Apathya (Don'ts) Two Columns */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Pathya Ahara */}
              <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 space-y-3">
                <h4 className="font-bold text-xs uppercase tracking-wider text-emerald-900 flex items-center space-x-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Pathya Ahara (Recommended Superfoods)</span>
                </h4>
                <ul className="text-xs text-emerald-950 space-y-2 leading-relaxed">
                  {activeMonthPhase.pathyaAhara.map((item, i) => (
                    <li key={i} className="flex items-start space-x-2">
                      <span className="text-emerald-600 font-bold shrink-0 mt-0.5">✓</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Apathya Ahara */}
              <div className="p-5 rounded-2xl bg-rose-50/70 border border-rose-200/80 space-y-3">
                <h4 className="font-bold text-xs uppercase tracking-wider text-rose-900 flex items-center space-x-1.5">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>Apathya Ahara (Foods to Avoid / Limit)</span>
                </h4>
                <ul className="text-xs text-rose-950 space-y-2 leading-relaxed">
                  {activeMonthPhase.apathyaAhara.map((item, i) => (
                    <li key={i} className="flex items-start space-x-2">
                      <span className="text-rose-600 font-bold shrink-0 mt-0.5">✕</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Lifestyle & Seed Cycling Protocol */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              <div className="p-4 rounded-2xl bg-purple-50/60 border border-purple-200/70 space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-purple-900 flex items-center space-x-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                  <span>Weekly Lifestyle Ritual</span>
                </span>
                <p className="text-xs text-purple-950 leading-relaxed font-sans">
                  {activeMonthPhase.lifestyleRitual}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200/70 space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-900 flex items-center space-x-1.5">
                  <Leaf className="w-3.5 h-3.5 text-amber-600" />
                  <span>Herbal Regimen & Seed Cycling</span>
                </span>
                <p className="text-xs text-amber-950 leading-relaxed font-sans">
                  {activeMonthPhase.seedCyclingOrHerbs}
                </p>
              </div>
            </div>

            {/* Sample Daily Menu for Phase */}
            <div className="p-5 rounded-2xl bg-ivory border border-ivory-dark space-y-3">
              <h4 className="font-serif font-bold text-forest text-sm flex items-center space-x-2">
                <Utensils className="w-4 h-4 text-gold" />
                <span>Sample Full-Day Menu for this Phase</span>
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                <div className="bg-white p-3 rounded-xl border border-ivory-dark space-y-1">
                  <strong className="text-forest block">Breakfast:</strong>
                  <span className="text-charcoal leading-relaxed">{activeMonthPhase.sampleMenu.breakfast}</span>
                </div>
                <div className="bg-white p-3 rounded-xl border border-ivory-dark space-y-1">
                  <strong className="text-forest block">Lunch:</strong>
                  <span className="text-charcoal leading-relaxed">{activeMonthPhase.sampleMenu.lunch}</span>
                </div>
                <div className="bg-white p-3 rounded-xl border border-ivory-dark space-y-1">
                  <strong className="text-forest block">Evening Snack:</strong>
                  <span className="text-charcoal leading-relaxed">{activeMonthPhase.sampleMenu.snack}</span>
                </div>
                <div className="bg-white p-3 rounded-xl border border-ivory-dark space-y-1">
                  <strong className="text-forest block">Dinner:</strong>
                  <span className="text-charcoal leading-relaxed">{activeMonthPhase.sampleMenu.dinner}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MEAL SWAP MODAL */}
      {/* ========================================================================= */}
      {swappingMealType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto border border-ivory-dark shadow-2xl">
            <div className="flex items-center justify-between border-b border-ivory-dark pb-4 mb-6">
              <div>
                <span className="text-xs font-bold text-forest uppercase tracking-wider">
                  Interactive Nutrition Swapping
                </span>
                <h3 className="text-2xl font-serif font-bold text-forest-dark">
                  Alternative Dishes for {swappingMealType}
                </h3>
              </div>
              <button
                onClick={() => setSwappingMealType(null)}
                className="p-2 rounded-full hover:bg-ivory text-charcoal/60 hover:text-charcoal"
              >
                ✕
              </button>
            </div>

            <p className="text-xs sm:text-sm text-charcoal/70 mb-6">
              Select an evidence-based Indian dish alternative. Each option maintains nutrient parity and supports metabolic health for your selected journey.
            </p>

            <div className="space-y-4">
              {(MEAL_SWAP_ALTERNATIVES[swappingMealType] || []).map((altMeal, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl border border-ivory-dark hover:border-forest/50 bg-ivory/30 hover:bg-white transition-all space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-serif font-bold text-charcoal text-base">
                      {altMeal.title}
                    </h4>
                    <span className="text-xs font-bold bg-forest/10 text-forest px-3 py-1 rounded-full">
                      {altMeal.calories} kcal | {altMeal.proteinG}g Protein
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {altMeal.dietarySuitability.map((suit) => (
                      <span
                        key={suit}
                        className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800"
                      >
                        {suit}
                      </span>
                    ))}
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-ivory text-charcoal/70 border border-ivory-dark">
                      Portion: {altMeal.servingSize}
                    </span>
                  </div>

                  <p className="text-xs text-charcoal/80 leading-relaxed font-sans">
                    <strong>Why:</strong> {altMeal.whyRecommended}
                  </p>

                  <div className="flex items-center justify-between pt-2 border-t border-ivory-dark">
                    <span className="text-[11px] text-amber-800 font-medium">
                      🪷 {altMeal.ayurvedicNote}
                    </span>
                    <button
                      onClick={() => handleSwapMeal(swappingMealType, altMeal)}
                      className="px-4 py-1.5 rounded-xl bg-forest hover:bg-forest-light text-white font-bold text-xs shadow-sm transition-all"
                    >
                      Use This Meal
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-ivory-dark text-right">
              <button
                onClick={() => setSwappingMealType(null)}
                className="px-5 py-2 rounded-xl border border-ivory-dark font-bold text-xs text-charcoal hover:bg-ivory"
              >
                Close Without Swapping
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
