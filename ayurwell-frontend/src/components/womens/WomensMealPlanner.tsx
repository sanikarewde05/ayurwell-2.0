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
  LayoutGrid,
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

// Adapts meal descriptions according to user-selected dietary filter
export const adaptMealForDiet = (mealText: string, diet: string): string => {
  if (!mealText) return '';
  if (diet === 'All' || diet === 'Vegetarian') return mealText;
  let adapted = mealText;
  if (diet === 'Vegan' || diet === 'Lactose-Free') {
    adapted = adapted
      .replace(/A2 cow ghee|A2 ghee|cow ghee|pure ghee|1 tsp ghee|ghee/gi, 'cold-pressed sesame oil')
      .replace(/A2 Cow Milk|Cow Milk|whole milk|milk/gi, 'almond milk')
      .replace(/Paneer/gi, 'Organic Tofu')
      .replace(/organic honey|raw honey|honey/gi, 'pure date syrup')
      .replace(/Buttermilk|Mor Kuzhambu|Chaas/gi, 'Spiced Kokum Infusion')
      .replace(/curd|yogurt/gi, 'coconut yogurt');
  }
  if (diet === 'Eggetarian') {
    if (adapted.toLowerCase().includes('porridge') || adapted.toLowerCase().includes('chilla') || adapted.toLowerCase().includes('idli') || adapted.toLowerCase().includes('poha')) {
      adapted += ' + 1 Farm-Boiled Egg';
    }
  }
  if (diet === 'Non-Vegetarian') {
    if (adapted.toLowerCase().includes('soup') || adapted.toLowerCase().includes('stew')) {
      adapted = adapted.replace(/Moong Dal Soup|Vegetable Stew/gi, 'Clear Country Chicken Broth');
    } else if (adapted.toLowerCase().includes('curry') || adapted.toLowerCase().includes('khichdi')) {
      adapted = adapted.replace(/Curry/gi, 'Steamed Fish Curry (Omega-3)');
    }
  }
  return adapted;
};

// Meal emoji selector for visual diet chart (matching Image 2)
export const getMealEmoji = (mealType: 'breakfast' | 'lunch' | 'dinner' | 'elixir', title: string) => {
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
  // elixir
  if (t.includes('coconut')) return '🥥';
  if (t.includes('lemon') || t.includes('amla')) return '🍋';
  if (t.includes('milk') || t.includes('turmeric')) return '🥛';
  if (t.includes('raisin') || t.includes('munakka')) return '🍇';
  return '🍵';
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
  const [weeklyViewMode, setWeeklyViewMode] = useState<'chart' | 'detail'>('chart');
  const [monthlyViewMode, setMonthlyViewMode] = useState<'chart' | 'phases'>('chart');
  const [selectedMonthWeekFilter, setSelectedMonthWeekFilter] = useState<number>(0);

  // State for meals (allow swapping)
  const [currentMeals, setCurrentMeals] = useState<JourneyMealItem[]>(journey.sampleMeals);
  const [completedMeals, setCompletedMeals] = useState<Record<string, boolean>>({});
  const [activeDietFilter, setActiveDietFilter] = useState<string>(dietaryPreference || 'All');
  const [swappingMealType, setSwappingMealType] = useState<string | null>(null);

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
        breakfast,
        lunch,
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
      <div className="bg-[#F4EFE6]/95 backdrop-blur-sm rounded-3xl p-6 sm:p-8 border border-[#DFD5C3] shadow-md space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#DFD5C3] pb-6">
          <div>
            <div className="flex items-center space-x-2 mb-1.5">
              <span className="px-3 py-0.5 rounded-full bg-forest/10 text-forest text-[11px] font-bold uppercase tracking-wider">
                Personalized Ahara Plan
              </span>
              <span className="text-xs text-charcoal/60 font-medium">
                • {stagePlan.title} ({stagePlan.sanskritSubtitle})
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-forest-dark">
              Personal Diet Plan
            </h2>
            <p className="text-xs text-charcoal/70 mt-1">
              {timeHorizon === 'day' && '5-Meal Daily Nutrition Schedule with interactive swapping & macronutrients'}
              {timeHorizon === 'week' && '7-Day Visual Diet Plan Chart calibrated for your stage and dietary preference'}
              {timeHorizon === 'month' && '4-Week Cyclical Roadmap & 28-Day Visual Challenge Chart'}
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
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#EAE2D2]/60 p-2.5 rounded-2xl border border-[#DFD5C3]">
          {/* Left: Day / Week / Month Segmented Switcher */}
          <div className="inline-flex p-1 rounded-xl bg-[#FAF6EE] border border-[#DFD5C3] gap-1">
            <button
              type="button"
              onClick={() => setTimeHorizon('day')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center space-x-2 ${timeHorizon === 'day'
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
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center space-x-2 ${timeHorizon === 'week'
                  ? 'bg-forest text-white shadow-xs'
                  : 'text-charcoal/70 hover:text-forest hover:bg-ivory'
                }`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Weekly Chart (7 Days)</span>
            </button>

            <button
              type="button"
              onClick={() => setTimeHorizon('month')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center space-x-2 ${timeHorizon === 'month'
                  ? 'bg-forest text-white shadow-xs'
                  : 'text-charcoal/70 hover:text-forest hover:bg-ivory'
                }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Monthly Chart (4 Weeks)</span>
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
                className={`text-xs px-2.5 py-1 rounded-lg font-bold transition-all ${activeDietFilter === filter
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
                className={`bg-[#F4EFE6]/95 backdrop-blur-sm rounded-3xl p-5 sm:p-6 border transition-all duration-300 ${isCompleted
                    ? 'border-emerald-300 bg-emerald-50/40 shadow-sm'
                    : 'border-[#DFD5C3] hover:border-forest/40 hover:shadow-md'
                  } ${!isCompatible ? 'opacity-50' : ''}`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Left: Meal badge & Description */}
                  <div className="flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-forest text-white">
                        <Clock className="w-3.5 h-3.5 text-gold" />
                        <span>Meal {index + 1}: {meal.type}</span>
                      </span>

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
                  </div>

                  {/* Right: Macro Pill + Action Buttons */}
                  <div className="lg:w-64 flex flex-col items-stretch justify-between bg-[#EAE2D2]/60 p-4 rounded-2xl border border-[#DFD5C3] space-y-4">
                    <div>
                      <div className="text-xs font-bold text-charcoal/60 uppercase tracking-wider mb-2">
                        Meal Macronutrients
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="bg-[#FAF6EE] p-2 rounded-xl border border-[#DFD5C3]">
                          <span className="text-[10px] text-charcoal/60 block">Calories</span>
                          <span className="font-bold text-charcoal text-sm">{meal.calories} kcal</span>
                        </div>
                        <div className="bg-[#FAF6EE] p-2 rounded-xl border border-[#DFD5C3]">
                          <span className="text-[10px] text-charcoal/60 block">Protein</span>
                          <span className="font-bold text-emerald-800 text-sm">{meal.proteinG}g</span>
                        </div>
                        <div className="bg-[#FAF6EE] p-2 rounded-xl border border-[#DFD5C3]">
                          <span className="text-[10px] text-charcoal/60 block">Carbs</span>
                          <span className="font-bold text-sky-800 text-sm">{meal.carbsG}g</span>
                        </div>
                        <div className="bg-[#FAF6EE] p-2 rounded-xl border border-[#DFD5C3]">
                          <span className="text-[10px] text-charcoal/60 block">Fibre</span>
                          <span className="font-bold text-purple-800 text-sm">{meal.fiberG}g</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col space-y-2 pt-2 border-t border-ivory-dark">
                      <button
                        onClick={() => toggleMealCompleted(meal.type)}
                        className={`w-full py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center space-x-1.5 transition-all ${isCompleted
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
      {/* VIEW B: WEEKLY PLAN (7-DAY VISUAL DIET CHART & INSPECTOR) */}
      {/* ========================================================================= */}
      {timeHorizon === 'week' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Header Controls for Week View: Grid Chart vs Day Detail */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#EAE2D2]/60 p-3 rounded-2xl border border-[#DFD5C3]">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold text-forest uppercase tracking-wider">
                7-Day Visual Diet Plan Chart
              </span>
              <span className="text-[11px] text-charcoal/70">
                • Showing plan adapted for <strong className="text-forest underline">{activeDietFilter}</strong> diet
              </span>
            </div>

            <div className="inline-flex p-1 rounded-xl bg-[#FAF6EE] border border-[#DFD5C3] gap-1 text-xs">
              <button
                type="button"
                onClick={() => setWeeklyViewMode('chart')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center space-x-1.5 ${
                  weeklyViewMode === 'chart'
                    ? 'bg-forest text-white shadow-xs'
                    : 'text-charcoal/70 hover:text-forest'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Visual Chart (Grid)</span>
              </button>
              <button
                type="button"
                onClick={() => setWeeklyViewMode('detail')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center space-x-1.5 ${
                  weeklyViewMode === 'detail'
                    ? 'bg-forest text-white shadow-xs'
                    : 'text-charcoal/70 hover:text-forest'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Day Inspector</span>
              </button>
            </div>
          </div>

          {/* MODE 1: VISUAL MULTI-DAY CHART (MATCHING IMAGE 2) */}
          {weeklyViewMode === 'chart' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
              {stagePlan.weeklyPlan.map((dayItem, idx) => (
                <div
                  key={dayItem.dayNumber}
                  onClick={() => {
                    setSelectedWeekDayIdx(idx);
                  }}
                  className="bg-[#FAF5EB] rounded-2xl border-2 border-[#D8C7AF] shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between overflow-hidden group cursor-pointer hover:border-forest/50"
                >
                  {/* Day Header Banner (like Image 2) */}
                  <div className="bg-[#EFE3D0] border-b border-[#D8C7AF] px-4 py-2.5 flex items-center justify-between">
                    <div>
                      <span className="font-serif font-black tracking-wider text-forest-dark text-base uppercase block">
                        DAY {dayItem.dayNumber}
                      </span>
                      <span className="text-[10px] font-bold text-amber-900 block truncate max-w-[150px]">
                        {dayItem.dayName}
                      </span>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-forest text-white shrink-0">
                      {dayItem.targetCalories} kcal
                    </span>
                  </div>

                  {/* Meal Rows (like Image 2) */}
                  <div className="p-3.5 space-y-2.5 flex-1 text-xs">
                    {/* BREAKFAST */}
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E8DEC9]">
                      <div className="min-w-0 flex-1">
                        <span className="block text-[10px] font-black uppercase tracking-wider text-forest/80 font-sans">
                          BREAKFAST
                        </span>
                        <p className="text-xs font-semibold text-charcoal leading-snug line-clamp-2 mt-0.5">
                          {adaptMealForDiet(dayItem.breakfast, activeDietFilter)}
                        </p>
                      </div>
                      <div className="w-9 h-9 rounded-full bg-[#EEDBC5] border border-[#DCBFA2] flex items-center justify-center shrink-0 shadow-2xs text-base">
                        {getMealEmoji('breakfast', dayItem.breakfast)}
                      </div>
                    </div>

                    {/* LUNCH */}
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E8DEC9]">
                      <div className="min-w-0 flex-1">
                        <span className="block text-[10px] font-black uppercase tracking-wider text-forest/80 font-sans">
                          LUNCH
                        </span>
                        <p className="text-xs font-semibold text-charcoal leading-snug line-clamp-2 mt-0.5">
                          {adaptMealForDiet(dayItem.lunch, activeDietFilter)}
                        </p>
                      </div>
                      <div className="w-9 h-9 rounded-full bg-[#DFE7D5] border border-[#C3D2B4] flex items-center justify-center shrink-0 shadow-2xs text-base">
                        {getMealEmoji('lunch', dayItem.lunch)}
                      </div>
                    </div>

                    {/* DINNER */}
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E8DEC9]">
                      <div className="min-w-0 flex-1">
                        <span className="block text-[10px] font-black uppercase tracking-wider text-forest/80 font-sans">
                          DINNER
                        </span>
                        <p className="text-xs font-semibold text-charcoal leading-snug line-clamp-2 mt-0.5">
                          {adaptMealForDiet(dayItem.dinner, activeDietFilter)}
                        </p>
                      </div>
                      <div className="w-9 h-9 rounded-full bg-[#EBDDD5] border border-[#DAC5B8] flex items-center justify-center shrink-0 shadow-2xs text-base">
                        {getMealEmoji('dinner', dayItem.dinner)}
                      </div>
                    </div>

                    {/* FASTING / ELIXIR */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <span className="block text-[10px] font-black uppercase tracking-wider text-amber-900 font-sans">
                          FASTING / ELIXIR
                        </span>
                        <p className="text-xs font-semibold text-charcoal leading-snug line-clamp-2 mt-0.5">
                          {adaptMealForDiet(dayItem.dailyMorningElixir, activeDietFilter)}
                        </p>
                      </div>
                      <div className="w-9 h-9 rounded-full bg-[#F1E8CD] border border-[#DCCE9F] flex items-center justify-center shrink-0 shadow-2xs text-base">
                        {getMealEmoji('elixir', dayItem.dailyMorningElixir)}
                      </div>
                    </div>
                  </div>

                  {/* Card Bottom / Highlights */}
                  <div className="bg-[#EAE1D1]/60 px-3.5 py-2 border-t border-[#D8C7AF] flex items-center justify-between text-[10px]">
                    <span className="font-bold text-forest truncate mr-1">
                      {dayItem.keyNutrient.split(',')[0]}
                    </span>
                    <span className="font-bold text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded-full shrink-0">
                      {dayItem.proteinG}g Protein
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* MODE 2: ACTIVE DAY DEEP DIVE INSPECTOR */}
          {weeklyViewMode === 'detail' && (
            <div className="space-y-6">
              {/* Day Selector Pill Tabs */}
              <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
                {stagePlan.weeklyPlan.map((dayItem, idx) => {
                  const isSelected = selectedWeekDayIdx === idx;
                  return (
                    <button
                      key={dayItem.dayNumber}
                      type="button"
                      onClick={() => setSelectedWeekDayIdx(idx)}
                      className={`px-4 py-3 rounded-2xl text-xs font-bold transition-all shrink-0 text-left border ${isSelected
                          ? 'bg-forest text-white border-forest shadow-md'
                          : 'bg-[#FAF5EB] text-charcoal border-[#D8C7AF] hover:border-forest/40 hover:bg-[#EFE3D0]'
                        }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-serif">Day {dayItem.dayNumber} ({dayItem.dayName.split(' ')[1] || 'Day'})</span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full ${isSelected ? 'bg-white/20 text-white' : 'bg-sage-light text-forest'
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
              <div className="bg-[#F4EFE6]/95 backdrop-blur-sm rounded-3xl p-6 md:p-8 border border-[#DFD5C3] shadow-md space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DFD5C3] pb-5">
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
                <div className="p-4 rounded-2xl bg-[#F6EDD9] border border-[#DECFAC] flex items-start space-x-3">
                  <Sun className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-900 block">
                      🌅 Dawn Morning Elixir & Bio-Primer
                    </span>
                    <p className="text-xs text-amber-950 font-medium leading-relaxed mt-0.5">
                      {adaptMealForDiet(activeWeekDay.dailyMorningElixir, activeDietFilter)}
                    </p>
                  </div>
                </div>

                {/* 4 Main Meals Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Breakfast */}
                  <div className="p-4 rounded-2xl bg-[#FAF5EB] border border-[#D8C7AF] space-y-1.5 hover:border-forest/40 transition-all">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-forest flex items-center space-x-1.5">
                        <Coffee className="w-3.5 h-3.5 text-gold" />
                        <span>Breakfast</span>
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EDE4D2] text-charcoal border border-[#D5C9B4]">
                        Warm Agni Kindler
                      </span>
                    </div>
                    <p className="text-xs font-bold text-charcoal">{adaptMealForDiet(activeWeekDay.breakfast, activeDietFilter)}</p>
                  </div>

                  {/* Lunch */}
                  <div className="p-4 rounded-2xl bg-[#FAF5EB] border border-[#D8C7AF] space-y-1.5 hover:border-forest/40 transition-all">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-forest flex items-center space-x-1.5">
                        <Utensils className="w-3.5 h-3.5 text-gold" />
                        <span>Lunch (Main Meal)</span>
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EDE4D2] text-charcoal border border-[#D5C9B4]">
                        Peak Digestion
                      </span>
                    </div>
                    <p className="text-xs font-bold text-charcoal">{adaptMealForDiet(activeWeekDay.lunch, activeDietFilter)}</p>
                  </div>

                  {/* Snack */}
                  <div className="p-4 rounded-2xl bg-[#FAF5EB] border border-[#D8C7AF] space-y-1.5 hover:border-forest/40 transition-all">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-forest flex items-center space-x-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-gold" />
                        <span>Evening Snack</span>
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EDE4D2] text-charcoal border border-[#D5C9B4]">
                        Pranic Boost
                      </span>
                    </div>
                    <p className="text-xs font-bold text-charcoal">{adaptMealForDiet(activeWeekDay.snack, activeDietFilter)}</p>
                  </div>

                  {/* Dinner */}
                  <div className="p-4 rounded-2xl bg-[#FAF5EB] border border-[#D8C7AF] space-y-1.5 hover:border-forest/40 transition-all">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-forest flex items-center space-x-1.5">
                        <Moon className="w-3.5 h-3.5 text-gold" />
                        <span>Dinner</span>
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EDE4D2] text-charcoal border border-[#D5C9B4]">
                        Light & Restorative
                      </span>
                    </div>
                    <p className="text-xs font-bold text-charcoal">{adaptMealForDiet(activeWeekDay.dinner, activeDietFilter)}</p>
                  </div>
                </div>

                {/* Bedtime Nourishment & Herbal Allies Footer */}
                <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="flex items-center space-x-2">
                    <Moon className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span className="text-emerald-950">
                      <strong>Bedtime Elixir:</strong> {adaptMealForDiet(activeWeekDay.bedtimeDrink, activeDietFilter)}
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
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW C: MONTHLY PLAN (4-WEEK ROADMAP & 28-DAY CHALLENGE GRID) */}
      {/* ========================================================================= */}
      {timeHorizon === 'month' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Header Controls for Month View: 28-Day Challenge Grid vs 4-Phase Roadmap */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#EAE2D2]/60 p-3 rounded-2xl border border-[#DFD5C3]">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold text-forest uppercase tracking-wider">
                Monthly Cyclical Diet Chart (4 Weeks / 28 Days)
              </span>
              <span className="text-[11px] text-charcoal/70">
                • Adapted for <strong className="text-forest underline">{activeDietFilter}</strong> diet
              </span>
            </div>

            <div className="inline-flex p-1 rounded-xl bg-[#FAF6EE] border border-[#DFD5C3] gap-1 text-xs">
              <button
                type="button"
                onClick={() => setMonthlyViewMode('chart')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center space-x-1.5 ${
                  monthlyViewMode === 'chart'
                    ? 'bg-forest text-white shadow-xs'
                    : 'text-charcoal/70 hover:text-forest'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>28-Day Visual Grid</span>
              </button>
              <button
                type="button"
                onClick={() => setMonthlyViewMode('phases')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center space-x-1.5 ${
                  monthlyViewMode === 'phases'
                    ? 'bg-forest text-white shadow-xs'
                    : 'text-charcoal/70 hover:text-forest'
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>4-Phase Cyclical Roadmap</span>
              </button>
            </div>
          </div>

          {/* MODE 1: 28-DAY CHALLENGE VISUAL GRID (MATCHING IMAGE 2) */}
          {monthlyViewMode === 'chart' && (
            <div className="space-y-4">
              {/* Week Filter Pills */}
              <div className="flex flex-wrap items-center gap-1.5 bg-[#FAF6EE] p-2 rounded-2xl border border-[#DFD5C3]">
                <span className="text-[11px] font-bold text-charcoal/60 px-2 flex items-center gap-1">
                  <Filter className="w-3 h-3 text-forest" /> Filter Weeks:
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
                    className={`text-xs px-3 py-1 rounded-xl font-bold transition-all ${
                      selectedMonthWeekFilter === item.id
                        ? 'bg-forest text-white shadow-xs'
                        : 'bg-[#EDE4D2] text-charcoal/80 hover:bg-[#DFD5C3] border border-[#D5C9B4]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* 28-Day Multi-Column Grid (Image 2 style) */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                {filteredMonthlyDays.map((dayItem) => (
                  <div
                    key={dayItem.dayNumber}
                    className="bg-[#FAF5EB] rounded-2xl border-2 border-[#D8C7AF] shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between overflow-hidden group hover:border-forest/50"
                  >
                    {/* Day Header Banner (like Image 2) */}
                    <div className="bg-[#EFE3D0] border-b border-[#D8C7AF] px-4 py-2.5 flex items-center justify-between">
                      <div>
                        <span className="font-serif font-black tracking-wider text-forest-dark text-base uppercase block">
                          DAY {dayItem.dayNumber}
                        </span>
                        <span className="text-[10px] font-bold text-amber-900 block truncate max-w-[150px]">
                          Week {dayItem.weekNumber} • {dayItem.themeTitle}
                        </span>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-forest text-white shrink-0">
                        {dayItem.targetCalories} kcal
                      </span>
                    </div>

                    {/* Meal Rows (like Image 2) */}
                    <div className="p-3.5 space-y-2.5 flex-1 text-xs">
                      {/* BREAKFAST */}
                      <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E8DEC9]">
                        <div className="min-w-0 flex-1">
                          <span className="block text-[10px] font-black uppercase tracking-wider text-forest/80 font-sans">
                            BREAKFAST
                          </span>
                          <p className="text-xs font-semibold text-charcoal leading-snug line-clamp-2 mt-0.5">
                            {adaptMealForDiet(dayItem.breakfast, activeDietFilter)}
                          </p>
                        </div>
                        <div className="w-9 h-9 rounded-full bg-[#EEDBC5] border border-[#DCBFA2] flex items-center justify-center shrink-0 shadow-2xs text-base">
                          {getMealEmoji('breakfast', dayItem.breakfast)}
                        </div>
                      </div>

                      {/* LUNCH */}
                      <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E8DEC9]">
                        <div className="min-w-0 flex-1">
                          <span className="block text-[10px] font-black uppercase tracking-wider text-forest/80 font-sans">
                            LUNCH
                          </span>
                          <p className="text-xs font-semibold text-charcoal leading-snug line-clamp-2 mt-0.5">
                            {adaptMealForDiet(dayItem.lunch, activeDietFilter)}
                          </p>
                        </div>
                        <div className="w-9 h-9 rounded-full bg-[#DFE7D5] border border-[#C3D2B4] flex items-center justify-center shrink-0 shadow-2xs text-base">
                          {getMealEmoji('lunch', dayItem.lunch)}
                        </div>
                      </div>

                      {/* DINNER */}
                      <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E8DEC9]">
                        <div className="min-w-0 flex-1">
                          <span className="block text-[10px] font-black uppercase tracking-wider text-forest/80 font-sans">
                            DINNER
                          </span>
                          <p className="text-xs font-semibold text-charcoal leading-snug line-clamp-2 mt-0.5">
                            {adaptMealForDiet(dayItem.dinner, activeDietFilter)}
                          </p>
                        </div>
                        <div className="w-9 h-9 rounded-full bg-[#EBDDD5] border border-[#DAC5B8] flex items-center justify-center shrink-0 shadow-2xs text-base">
                          {getMealEmoji('dinner', dayItem.dinner)}
                        </div>
                      </div>

                      {/* FASTING / ELIXIR */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <span className="block text-[10px] font-black uppercase tracking-wider text-amber-900 font-sans">
                            FASTING / ELIXIR
                          </span>
                          <p className="text-xs font-semibold text-charcoal leading-snug line-clamp-2 mt-0.5">
                            {adaptMealForDiet(dayItem.dailyMorningElixir, activeDietFilter)}
                          </p>
                        </div>
                        <div className="w-9 h-9 rounded-full bg-[#F1E8CD] border border-[#DCCE9F] flex items-center justify-center shrink-0 shadow-2xs text-base">
                          {getMealEmoji('elixir', dayItem.dailyMorningElixir)}
                        </div>
                      </div>
                    </div>

                    {/* Card Bottom / Highlights */}
                    <div className="bg-[#EAE1D1]/60 px-3.5 py-2 border-t border-[#D8C7AF] flex items-center justify-between text-[10px]">
                      <span className="font-bold text-forest truncate mr-1">
                        {dayItem.keyNutrient.split(',')[0]}
                      </span>
                      <span className="font-bold text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded-full shrink-0">
                        {dayItem.proteinG}g Protein
                      </span>
                    </div>
                  </div>
                ))}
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
                      className={`p-4 rounded-2xl text-left border transition-all ${isSelected
                          ? 'bg-forest text-white border-forest shadow-md'
                          : 'bg-[#FAF5EB] text-charcoal border-[#D8C7AF] hover:border-forest/40 hover:bg-[#EFE3D0]'
                        }`}
                    >
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold mb-1.5 ${isSelected ? 'bg-white/20 text-white' : 'bg-sage-light text-forest'
                          }`}
                      >
                        Week {phase.weekNumber}
                      </span>
                      <h4 className="font-serif font-bold text-xs sm:text-sm line-clamp-1">
                        {phase.phaseTitle.split(':')[1] || phase.phaseTitle}
                      </h4>
                      <span
                        className={`block text-[10px] mt-1 truncate ${isSelected ? 'text-white/80' : 'text-charcoal-muted'
                          }`}
                      >
                        {phase.ayurvedicDhatuFocus}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Active Phase Deep Dive */}
              <div className="bg-[#F4EFE6]/95 backdrop-blur-sm rounded-3xl p-6 md:p-8 border border-[#DFD5C3] shadow-md space-y-6">
                <div className="border-b border-[#DFD5C3] pb-5 space-y-2">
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
                    <div className="p-3 rounded-xl bg-[#FAF5EB] border border-[#D8C7AF] text-charcoal">
                      <strong className="text-forest block mb-0.5">Ayurvedic Dhatu Focus:</strong>
                      <span>{activeMonthPhase.ayurvedicDhatuFocus}</span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#FAF5EB] border border-[#D8C7AF] text-charcoal">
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
                <div className="p-5 rounded-2xl bg-[#FAF5EB] border border-[#D8C7AF] space-y-3">
                  <h4 className="font-serif font-bold text-forest text-sm flex items-center space-x-2">
                    <Utensils className="w-4 h-4 text-gold" />
                    <span>Sample Full-Day Menu for this Phase</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                    <div className="bg-[#FAF6EE] p-3 rounded-xl border border-[#DFD5C3] space-y-1">
                      <strong className="text-forest block">Breakfast:</strong>
                      <span className="text-charcoal leading-relaxed">{adaptMealForDiet(activeMonthPhase.sampleMenu.breakfast, activeDietFilter)}</span>
                    </div>
                    <div className="bg-[#FAF6EE] p-3 rounded-xl border border-[#DFD5C3] space-y-1">
                      <strong className="text-forest block">Lunch:</strong>
                      <span className="text-charcoal leading-relaxed">{adaptMealForDiet(activeMonthPhase.sampleMenu.lunch, activeDietFilter)}</span>
                    </div>
                    <div className="bg-[#FAF6EE] p-3 rounded-xl border border-[#DFD5C3] space-y-1">
                      <strong className="text-forest block">Evening Snack:</strong>
                      <span className="text-charcoal leading-relaxed">{adaptMealForDiet(activeMonthPhase.sampleMenu.snack, activeDietFilter)}</span>
                    </div>
                    <div className="bg-[#FAF6EE] p-3 rounded-xl border border-[#DFD5C3] space-y-1">
                      <strong className="text-forest block">Dinner:</strong>
                      <span className="text-charcoal leading-relaxed">{adaptMealForDiet(activeMonthPhase.sampleMenu.dinner, activeDietFilter)}</span>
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

                  <div className="flex items-center justify-end pt-2 border-t border-ivory-dark">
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
