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
const adaptMealForDiet = (mealText: string, diet: string): string => {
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

  // PDF Export trigger — exports the exact active chart selected by the user
  const handleDownloadPdf = (mode: 'day' | 'week' | 'month' | 'complete') => {
    exportDietPlanToPdf({
      planData: stagePlan,
      currentMeals,
      dailyTotals,
      timeHorizon: mode,
      activeDietFilter,
      weeklyViewMode,
      monthlyViewMode,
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
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#E8F0E7]/75 p-2.5 rounded-2xl border border-[#174B3A]/15">
            {/* Left: Day / Week / Month Segmented Switcher */}
            <div className="inline-flex p-1 rounded-xl bg-[#FFF8F4] border border-[#E6D9CE] gap-1.5 shadow-2xs">
              <button
                type="button"
                onClick={() => setTimeHorizon('day')}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-bold transition-all flex items-center space-x-2 cursor-pointer ${timeHorizon === 'day'
                  ? 'bg-[#174B3A] text-white shadow-sm'
                  : 'bg-[#FFF8F4] text-[#263B32] hover:bg-[#E8F0E7]'
                  }`}
              >
                <Clock className={`w-3.5 h-3.5 ${timeHorizon === 'day' ? 'text-[#F3B94F]' : 'text-[#D94F76]'}`} />
                <span>Day Meal Plan</span>
              </button>

              <button
                type="button"
                onClick={() => setTimeHorizon('week')}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-bold transition-all flex items-center space-x-2 cursor-pointer ${timeHorizon === 'week'
                  ? 'bg-[#174B3A] text-white shadow-sm'
                  : 'bg-[#FFF8F4] text-[#263B32] hover:bg-[#E8F0E7]'
                  }`}
              >
                <CalendarDays className={`w-3.5 h-3.5 ${timeHorizon === 'week' ? 'text-[#F3B94F]' : 'text-[#80516F]'}`} />
                <span>Weekly Chart (7 Days)</span>
              </button>

              <button
                type="button"
                onClick={() => setTimeHorizon('month')}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-bold transition-all flex items-center space-x-2 cursor-pointer ${timeHorizon === 'month'
                  ? 'bg-[#174B3A] text-white shadow-sm'
                  : 'bg-[#FFF8F4] text-[#263B32] hover:bg-[#E8F0E7]'
                  }`}
              >
                <Calendar className={`w-3.5 h-3.5 ${timeHorizon === 'month' ? 'text-[#F3B94F]' : 'text-[#174B3A]'}`} />
                <span>Monthly Chart (4 Weeks)</span>
              </button>
            </div>

            {/* Right: Dietary Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[13px] font-bold text-[#174B3A] px-2 flex items-center gap-1">
                <Filter className="w-3.5 h-3.5 text-[#D94F76]" /> Diet:
              </span>
              {['All', 'Vegetarian', 'Vegan', 'Eggetarian', 'Non-Vegetarian', 'Lactose-Free'].map((filter) => (
                <button
                  key={filter}
                  onClick={() => setActiveDietFilter(filter)}
                  className={`text-sm px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${activeDietFilter === filter
                    ? 'bg-[#174B3A] text-white shadow-sm'
                    : 'bg-[#FFF8F4] text-[#263B32] border border-[#E6D9CE] hover:border-[#D94F76] hover:bg-[#FDEBF0]'
                    }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          {/* DAILY MACRO TARGETS WITH PROGRESS BARS (SHOWN IN DAY VIEW) */}
          {timeHorizon === 'day' && (
            <div className="space-y-3 pt-1 animate-in fade-in duration-200">
              <div className="flex items-center justify-between text-sm px-1">
                <span className="font-extrabold text-[#D94F76] uppercase tracking-wider text-[13px]">
                  Daily Nutrition Breakdown (ICMR-NIN 2024 Reference)
                </span>
                <span className="text-[13px] font-semibold text-[#56695F]">
                  Values calculated from active 5-meal schedule
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
                {/* Energy — Warm Gold & Champagne */}
                <div className="bg-[#FFF8F4] p-4 rounded-2xl border-2 border-[#F3B94F]/60 border-t-4 border-t-[#F3B94F] shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
                  <div className="flex items-center justify-between text-[#8F6214] text-sm font-extrabold mb-1">
                    <span>Energy</span>
                    <Flame className="w-4 h-4 text-[#F3B94F]" />
                  </div>
                  <div className="text-2xl sm:text-2xl font-serif font-bold text-[#174B3A]">
                    {Math.round(dailyTotals.calories)}
                  </div>
                  <div className="w-full h-1.5 bg-[#F1E2C9] rounded-full overflow-hidden my-2">
                    <div
                      className="h-full bg-[#F3B94F] rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, Math.round((dailyTotals.calories / 2000) * 100))}%` }}
                    />
                  </div>
                  <div className="text-[13px] text-[#56695F] font-semibold">kcal daily total</div>
                </div>

                {/* Protein — Emerald & Mint */}
                <div className="bg-[#E8F0E7]/85 p-4 rounded-2xl border-2 border-[#174B3A]/25 border-t-4 border-t-[#174B3A] shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
                  <div className="flex items-center justify-between text-[#174B3A] text-sm font-extrabold mb-1">
                    <span>Protein</span>
                    <Activity className="w-4 h-4 text-[#174B3A]" />
                  </div>
                  <div className="text-2xl sm:text-2xl font-serif font-bold text-[#174B3A]">
                    {dailyTotals.protein.toFixed(1)}g
                  </div>
                  <div className="w-full h-1.5 bg-white/80 rounded-full overflow-hidden my-2">
                    <div
                      className="h-full bg-[#174B3A] rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, Math.round((dailyTotals.protein / 55) * 100))}%` }}
                    />
                  </div>
                  <div className="text-[13px] text-[#263B32] font-semibold">RDA target: 46–65g</div>
                </div>

                {/* Carbohydrates — Deep Plum */}
                <div className="bg-[#F4EAF1]/85 p-4 rounded-2xl border-2 border-[#80516F]/30 border-t-4 border-t-[#80516F] shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
                  <div className="flex items-center justify-between text-[#80516F] text-sm font-extrabold mb-1">
                    <span>Carbohydrates</span>
                    <Wheat className="w-4 h-4 text-[#80516F]" />
                  </div>
                  <div className="text-2xl sm:text-2xl font-serif font-bold text-[#174B3A]">
                    {dailyTotals.carbs.toFixed(1)}g
                  </div>
                  <div className="w-full h-1.5 bg-white/80 rounded-full overflow-hidden my-2">
                    <div
                      className="h-full bg-[#80516F] rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, Math.round((dailyTotals.carbs / 200) * 100))}%` }}
                    />
                  </div>
                  <div className="text-[13px] text-[#263B32] font-semibold">Complex low-GI grains</div>
                </div>

                {/* Dietary Fibre — Champagne & Gold/Emerald */}
                <div className="bg-[#F1E2C9]/65 p-4 rounded-2xl border-2 border-[#F3B94F]/45 border-t-4 border-t-[#174B3A] shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
                  <div className="flex items-center justify-between text-[#174B3A] text-sm font-extrabold mb-1">
                    <span>Dietary Fibre</span>
                    <Sparkles className="w-4 h-4 text-[#8F6214]" />
                  </div>
                  <div className="text-2xl sm:text-2xl font-serif font-bold text-[#174B3A]">
                    {dailyTotals.fiber.toFixed(1)}g
                  </div>
                  <div className="w-full h-1.5 bg-[#FFF8F4] rounded-full overflow-hidden my-2">
                    <div
                      className="h-full bg-[#174B3A] rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, Math.round((dailyTotals.fiber / 30) * 100))}%` }}
                    />
                  </div>
                  <div className="text-[13px] text-[#263B32] font-semibold">Goal: ≥ 30g daily</div>
                </div>

                {/* Healthy Fats — Berry Pink & Blush */}
                <div className="col-span-2 sm:col-span-1 bg-[#FDEBF0]/90 p-4 rounded-2xl border-2 border-[#D94F76]/35 border-t-4 border-t-[#D94F76] shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
                  <div className="flex items-center justify-between text-[#D94F76] text-sm font-extrabold mb-1">
                    <span>Healthy Fats</span>
                    <ShieldCheck className="w-4 h-4 text-[#D94F76]" />
                  </div>
                  <div className="text-2xl sm:text-2xl font-serif font-bold text-[#174B3A]">
                    {dailyTotals.fat.toFixed(1)}g
                  </div>
                  <div className="w-full h-1.5 bg-white/80 rounded-full overflow-hidden my-2">
                    <div
                      className="h-full bg-[#D94F76] rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, Math.round((dailyTotals.fat / 45) * 100))}%` }}
                    />
                  </div>
                  <div className="text-[13px] text-[#263B32] font-semibold">Ghee, nuts & seeds</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* VIEW A: DAY MEAL PLAN (1-DAY VISUAL CHART FORM) */}
      {/* ========================================================================= */}
      {timeHorizon === 'day' && (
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

            <div className="flex items-center gap-2 shrink-0">
              <span className="text-sm font-extrabold px-3 py-1.5 rounded-full bg-[#FFF8F4] text-[#174B3A] shadow-xs">
                {Math.round(dailyTotals.calories)} kcal Total
              </span>
              <span className="text-sm font-extrabold px-3 py-1.5 rounded-full bg-[#E8F0E7] text-[#174B3A] shadow-xs">
                {dailyTotals.protein.toFixed(1)}g Protein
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
                  <th className="py-3.5 px-4">Ayurvedic Principle</th>
                  <th className="py-3.5 px-4 text-right w-40">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6D9CE] text-sm">
                {currentMeals.map((meal, index) => {
                  const isCompleted = !!completedMeals[meal.type];
                  const emojiCategory = mapMealTypeToEmojiCategory(meal.type);
                  const adaptedTitle = adaptMealForDiet(meal.title, activeDietFilter);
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
                      className={`transition-colors ${
                        isCompleted
                          ? 'bg-[#E8F0E7]/75'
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
                            <span>Logged Today</span>
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-4 align-top">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-full bg-[#FDEBF0] border-2 border-[#D94F76]/45 flex items-center justify-center shrink-0 shadow-xs text-xl">
                            {getMealEmoji(emojiCategory, meal.title)}
                          </div>
                          <div>
                            <div className="font-serif font-bold text-base text-[#174B3A] leading-snug">
                              {adaptedTitle}
                            </div>
                            <div className="text-[13px] text-[#56695F] font-semibold mt-1">
                              Portion: {meal.servingSize}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4 align-top">
                        <div className="p-2.5 rounded-xl bg-[#F1E2C9]/65 border-l-4 border-[#F3B94F] text-[13px] text-[#263B32] leading-relaxed font-medium">
                          🌿 {meal.ayurvedicNote}
                        </div>
                      </td>

                      <td className="py-4 px-4 align-top text-right">
                        <div className="flex flex-col items-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleMealCompleted(meal.type)}
                            className={`w-full py-1.5 px-3 rounded-xl font-bold text-[13px] flex items-center justify-center space-x-1.5 transition-all cursor-pointer shadow-xs hover:-translate-y-0.5 ${
                              isCompleted
                                ? 'bg-[#174B3A] text-white shadow-sm'
                                : 'bg-[#174B3A] hover:bg-[#11392C] text-white'
                            }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#F3B94F]" />
                            <span>{isCompleted ? 'Eaten' : 'Mark Eaten'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setSwappingMealType(meal.type)}
                            className="w-full py-1.5 px-3 rounded-xl font-bold text-[13px] bg-[#D94F76] hover:bg-[#BE3E63] text-white flex items-center justify-center space-x-1.5 transition-all cursor-pointer shadow-xs hover:-translate-y-0.5"
                          >
                            <RefreshCw className="w-3.5 h-3.5 text-[#F7C7D5]" />
                            <span>Swap Dish</span>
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
            {currentMeals.map((meal, index) => {
              const isCompleted = !!completedMeals[meal.type];
              const emojiCategory = mapMealTypeToEmojiCategory(meal.type);
              const adaptedTitle = adaptMealForDiet(meal.title, activeDietFilter);

              return (
                <div
                  key={meal.type}
                  className={`p-4 space-y-2.5 ${isCompleted ? 'bg-[#E8F0E7]/75' : 'bg-[#FFF8F4]'}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-[13px] font-extrabold bg-[#174B3A] text-white">
                      <Clock className="w-3 h-3 text-[#F3B94F]" />
                      <span>Meal {index + 1}: {meal.type}</span>
                    </span>
                    <div className="w-9 h-9 rounded-full bg-[#FDEBF0] border border-[#D94F76]/45 flex items-center justify-center text-lg">
                      {getMealEmoji(emojiCategory, meal.title)}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-serif font-bold text-lg text-[#174B3A] leading-snug">
                      {adaptedTitle}
                    </h3>
                    <p className="text-[13px] text-[#56695F] font-semibold mt-0.5">
                      Portion: {meal.servingSize}
                    </p>
                  </div>

                  <div className="p-2.5 rounded-xl bg-[#F1E2C9]/65 border-l-4 border-[#F3B94F] text-[13px] text-[#263B32]">
                    🌿 {meal.ayurvedicNote}
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => toggleMealCompleted(meal.type)}
                      className="flex-1 py-2 px-3 rounded-xl font-bold text-sm flex items-center justify-center space-x-1.5 cursor-pointer bg-[#174B3A] hover:bg-[#11392C] text-white shadow-xs"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#F3B94F]" />
                      <span>{isCompleted ? 'Eaten' : 'Mark Eaten'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSwappingMealType(meal.type)}
                      className="flex-1 py-2 px-3 rounded-xl font-bold text-sm bg-[#D94F76] hover:bg-[#BE3E63] text-white flex items-center justify-center space-x-1.5 cursor-pointer shadow-xs"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-[#F7C7D5]" />
                      <span>Swap Dish</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW B: WEEKLY PLAN (7-DAY VISUAL DIET CHART & INSPECTOR) */}
      {/* ========================================================================= */}
      {timeHorizon === 'week' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Header Controls for Week View: Grid Chart vs Day Detail */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FFF8F4]/98 p-4 rounded-2xl border-2 border-[#174B3A]/20 shadow-md">
            <div className="flex items-center space-x-2">
              <span className="text-sm font-extrabold text-[#D94F76] uppercase tracking-wider">
                7-Day Visual Diet Plan Chart
              </span>
              <span className="text-[13px] text-[#56695F] font-medium">
                • Showing plan adapted for <strong className="text-[#174B3A] underline">{activeDietFilter}</strong> diet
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
              {stagePlan.weeklyPlan.map((dayItem, idx) => {
                const headerStripClass =
                  idx % 4 === 0
                    ? 'bg-[#174B3A] text-white border-[#F3B94F]'
                    : idx % 4 === 1
                      ? 'bg-[#D94F76] text-white border-[#F7C7D5]'
                      : idx % 4 === 2
                        ? 'bg-[#80516F] text-white border-[#F7C7D5]'
                        : 'bg-[#F3B94F] text-[#174B3A] border-[#174B3A]';
                const subTextClass = idx % 4 === 3 ? 'text-[#263B32]' : 'text-white/85';
                const kcalBadgeClass =
                  idx % 4 === 3 ? 'bg-[#174B3A] text-white' : 'bg-[#FFF8F4] text-[#174B3A]';

                return (
                  <div
                    key={dayItem.dayNumber}
                    onClick={() => {
                      setSelectedWeekDayIdx(idx);
                    }}
                    className="bg-[#FFF8F4] rounded-3xl border-2 border-[#E6D9CE] shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden group cursor-pointer hover:border-[#D94F76]"
                  >
                    {/* Varied Day Header Strip */}
                    <div className={`border-b-4 px-4 py-3 flex items-center justify-between ${headerStripClass}`}>
                      <div>
                        <span className="font-serif font-black tracking-wider text-lg uppercase block">
                          DAY {dayItem.dayNumber}
                        </span>
                        <span className={`text-xs font-bold block truncate max-w-[150px] ${subTextClass}`}>
                          {dayItem.dayName}
                        </span>
                      </div>
                      <span className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full shrink-0 shadow-2xs ${kcalBadgeClass}`}>
                        {dayItem.targetCalories} kcal
                      </span>
                    </div>

                    {/* Meal Rows */}
                    <div className="p-4 space-y-2.5 flex-1 text-sm">
                      {/* BREAKFAST */}
                      <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E6D9CE]/80">
                        <div className="min-w-0 flex-1">
                          <span className="block text-xs font-black uppercase tracking-wider text-[#D94F76] font-sans">
                            BREAKFAST
                          </span>
                          <p className="text-sm font-semibold text-[#263B32] leading-snug line-clamp-2 mt-0.5">
                            {adaptMealForDiet(dayItem.breakfast, activeDietFilter)}
                          </p>
                        </div>
                        <div className="w-9 h-9 rounded-full bg-[#FDEBF0] border border-[#D94F76]/45 flex items-center justify-center shrink-0 shadow-xs text-lg">
                          {getMealEmoji('breakfast', dayItem.breakfast)}
                        </div>
                      </div>

                      {/* LUNCH */}
                      <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E6D9CE]/80">
                        <div className="min-w-0 flex-1">
                          <span className="block text-xs font-black uppercase tracking-wider text-[#174B3A] font-sans">
                            LUNCH
                          </span>
                          <p className="text-sm font-semibold text-[#263B32] leading-snug line-clamp-2 mt-0.5">
                            {adaptMealForDiet(dayItem.lunch, activeDietFilter)}
                          </p>
                        </div>
                        <div className="w-9 h-9 rounded-full bg-[#E8F0E7] border border-[#174B3A]/25 flex items-center justify-center shrink-0 shadow-xs text-lg">
                          {getMealEmoji('lunch', dayItem.lunch)}
                        </div>
                      </div>

                      {/* DINNER */}
                      <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E6D9CE]/80">
                        <div className="min-w-0 flex-1">
                          <span className="block text-xs font-black uppercase tracking-wider text-[#80516F] font-sans">
                            DINNER
                          </span>
                          <p className="text-sm font-semibold text-[#263B32] leading-snug line-clamp-2 mt-0.5">
                            {adaptMealForDiet(dayItem.dinner, activeDietFilter)}
                          </p>
                        </div>
                        <div className="w-9 h-9 rounded-full bg-[#F4EAF1] border border-[#80516F]/30 flex items-center justify-center shrink-0 shadow-xs text-lg">
                          {getMealEmoji('dinner', dayItem.dinner)}
                        </div>
                      </div>

                      {/* FASTING / ELIXIR */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <span className="block text-xs font-black uppercase tracking-wider text-[#8F6214] font-sans">
                            FASTING / ELIXIR
                          </span>
                          <p className="text-sm font-semibold text-[#263B32] leading-snug line-clamp-2 mt-0.5">
                            {adaptMealForDiet(dayItem.dailyMorningElixir, activeDietFilter)}
                          </p>
                        </div>
                        <div className="w-9 h-9 rounded-full bg-[#F1E2C9] border border-[#F3B94F]/55 flex items-center justify-center shrink-0 shadow-xs text-lg">
                          {getMealEmoji('elixir', dayItem.dailyMorningElixir)}
                        </div>
                      </div>
                    </div>

                    {/* Card Bottom / Highlights */}
                    <div className="bg-[#E8F0E7]/65 px-4 py-2.5 border-t border-[#E6D9CE] flex items-center justify-between text-xs">
                      <span className="font-bold text-[#174B3A] truncate mr-1">
                        {dayItem.keyNutrient.split(',')[0]}
                      </span>
                      <span className="font-extrabold text-white bg-[#174B3A] px-2.5 py-0.5 rounded-full shrink-0">
                        {dayItem.proteinG}g Protein
                      </span>
                    </div>
                  </div>
                );
              })}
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
                          {dayItem.targetCalories} kcal
                        </span>
                      </div>
                      <div className={`text-[13px] font-normal truncate mt-1 max-w-[140px] ${isSelected ? 'text-[#E8F0E7]' : 'text-[#56695F]'}`}>
                        {dayItem.themeTitle}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Active Day Detail Card */}
              <div className="bg-[#FFF8F4]/98 backdrop-blur-md rounded-3xl p-6 md:p-8 border-2 border-[#174B3A]/20 shadow-xl space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E6D9CE] pb-5">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="px-3 py-1 rounded-full bg-[#174B3A] text-white text-sm font-bold">
                        {activeWeekDay.dayName}
                      </span>
                      <span className="text-sm font-extrabold text-[#D94F76] uppercase tracking-wider">
                        • {activeWeekDay.keyNutrient}
                      </span>
                    </div>
                    <h3 className="text-2xl sm:text-2xl font-serif font-bold text-[#174B3A]">
                      {activeWeekDay.themeTitle}
                    </h3>
                    <p className="text-sm text-[#56695F] leading-relaxed max-w-2xl">
                      <strong className="text-[#263B32]">Ayurvedic Focus:</strong> {activeWeekDay.ayurvedicFocus}
                    </p>
                  </div>

                  <div className="flex items-center space-x-2 shrink-0">
                    <div className="p-3.5 rounded-2xl bg-[#E8F0E7] border-2 border-[#174B3A]/25 text-center min-w-[125px] shadow-xs">
                      <span className="block text-xs uppercase font-extrabold text-[#174B3A]">Target Energy</span>
                      <span className="text-xl font-bold font-mono text-[#174B3A]">
                        {activeWeekDay.targetCalories} kcal
                      </span>
                      <span className="text-xs text-[#D94F76] font-extrabold block">{activeWeekDay.proteinG}g Protein</span>
                    </div>
                  </div>
                </div>

                {/* Morning Elixir Callout Banner */}
                <div className="p-4 rounded-2xl bg-[#F1E2C9]/70 border-2 border-[#F3B94F]/55 flex items-start space-x-3 shadow-xs">
                  <Sun className="w-5 h-5 text-[#8F6214] shrink-0 mt-0.5" />
                  <div>
                    <span className="text-sm font-extrabold uppercase tracking-wider text-[#174B3A] block">
                      🌅 Dawn Morning Elixir & Bio-Primer
                    </span>
                    <p className="text-sm text-[#263B32] font-medium leading-relaxed mt-0.5">
                      {adaptMealForDiet(activeWeekDay.dailyMorningElixir, activeDietFilter)}
                    </p>
                  </div>
                </div>

                {/* 4 Main Meals Grid — Distinct Stage/Meal Accents */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-[#FDEBF0]/80 border-2 border-[#D94F76]/30 space-y-1.5 hover:shadow-md transition-all">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-extrabold uppercase tracking-wider text-[#D94F76] flex items-center space-x-1.5">
                        <Coffee className="w-3.5 h-3.5 text-[#D94F76]" />
                        <span>Breakfast</span>
                      </span>
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#D94F76] text-white">
                        Warm Agni Kindler
                      </span>
                    </div>
                    <p className="text-sm font-bold text-[#263B32]">{adaptMealForDiet(activeWeekDay.breakfast, activeDietFilter)}</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#E8F0E7]/85 border-2 border-[#174B3A]/25 space-y-1.5 hover:shadow-md transition-all">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-extrabold uppercase tracking-wider text-[#174B3A] flex items-center space-x-1.5">
                        <Utensils className="w-3.5 h-3.5 text-[#174B3A]" />
                        <span>Lunch (Main Meal)</span>
                      </span>
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#174B3A] text-white">
                        Peak Digestion
                      </span>
                    </div>
                    <p className="text-sm font-bold text-[#263B32]">{adaptMealForDiet(activeWeekDay.lunch, activeDietFilter)}</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#F1E2C9]/70 border-2 border-[#F3B94F]/50 space-y-1.5 hover:shadow-md transition-all">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-extrabold uppercase tracking-wider text-[#8F6214] flex items-center space-x-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#F3B94F]" />
                        <span>Evening Snack</span>
                      </span>
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#F3B94F] text-[#174B3A]">
                        Pranic Boost
                      </span>
                    </div>
                    <p className="text-sm font-bold text-[#263B32]">{adaptMealForDiet(activeWeekDay.snack, activeDietFilter)}</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#F4EAF1]/85 border-2 border-[#80516F]/30 space-y-1.5 hover:shadow-md transition-all">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-extrabold uppercase tracking-wider text-[#80516F] flex items-center space-x-1.5">
                        <Moon className="w-3.5 h-3.5 text-[#80516F]" />
                        <span>Dinner</span>
                      </span>
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#80516F] text-white">
                        Light & Restorative
                      </span>
                    </div>
                    <p className="text-sm font-bold text-[#263B32]">{adaptMealForDiet(activeWeekDay.dinner, activeDietFilter)}</p>
                  </div>
                </div>

                {/* Bedtime Nourishment & Herbal Allies Footer */}
                <div className="p-4 rounded-2xl bg-[#E8F0E7] border-2 border-[#174B3A]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm">
                  <div className="flex items-center space-x-2">
                    <Moon className="w-4 h-4 text-[#D94F76] shrink-0" />
                    <span className="text-[#263B32]">
                      <strong className="text-[#174B3A]">Bedtime Elixir:</strong> {adaptMealForDiet(activeWeekDay.bedtimeDrink, activeDietFilter)}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-extrabold text-[#174B3A] uppercase tracking-wider">Herbal Allies:</span>
                    {activeWeekDay.herbalAllies.map((herb) => (
                      <span
                        key={herb}
                        className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#FFF8F4] text-[#174B3A] border border-[#174B3A]/20"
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
          {/* Header Controls for Month View */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FFF8F4]/98 p-4 rounded-2xl border-2 border-[#174B3A]/20 shadow-md">
            <div className="flex items-center space-x-2">
              <span className="text-sm font-extrabold text-[#D94F76] uppercase tracking-wider">
                Monthly Cyclical Diet Chart (4 Weeks / 28 Days)
              </span>
              <span className="text-[13px] text-[#56695F] font-medium">
                • Adapted for <strong className="text-[#174B3A] underline">{activeDietFilter}</strong> diet
              </span>
            </div>

            <div className="inline-flex p-1 rounded-xl bg-[#E8F0E7] border border-[#174B3A]/15 gap-1.5 text-sm">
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
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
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
                  const subTextClass = weekIdx % 4 === 3 ? 'text-[#263B32]' : 'text-white/85';
                  const kcalBadgeClass =
                    weekIdx % 4 === 3 ? 'bg-[#174B3A] text-white' : 'bg-[#FFF8F4] text-[#174B3A]';

                  return (
                    <div
                      key={dayItem.dayNumber}
                      className="bg-[#FFF8F4] rounded-3xl border-2 border-[#E6D9CE] shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden group hover:border-[#D94F76]"
                    >
                      {/* Week-Colored Day Header Strip */}
                      <div className={`border-b-4 px-4 py-3 flex items-center justify-between ${headerStripClass}`}>
                        <div>
                          <span className="font-serif font-black tracking-wider text-lg uppercase block">
                            DAY {dayItem.dayNumber}
                          </span>
                          <span className={`text-xs font-bold block truncate max-w-[150px] ${subTextClass}`}>
                            Week {dayItem.weekNumber} • {dayItem.themeTitle}
                          </span>
                        </div>
                        <span className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full shrink-0 shadow-2xs ${kcalBadgeClass}`}>
                          {dayItem.targetCalories} kcal
                        </span>
                      </div>

                      {/* Meal Rows */}
                      <div className="p-4 space-y-2.5 flex-1 text-sm">
                        {/* BREAKFAST */}
                        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E6D9CE]/80">
                          <div className="min-w-0 flex-1">
                            <span className="block text-xs font-black uppercase tracking-wider text-[#D94F76] font-sans">
                              BREAKFAST
                            </span>
                            <p className="text-sm font-semibold text-[#263B32] leading-snug line-clamp-2 mt-0.5">
                              {adaptMealForDiet(dayItem.breakfast, activeDietFilter)}
                            </p>
                          </div>
                          <div className="w-9 h-9 rounded-full bg-[#FDEBF0] border border-[#D94F76]/45 flex items-center justify-center shrink-0 shadow-xs text-lg">
                            {getMealEmoji('breakfast', dayItem.breakfast)}
                          </div>
                        </div>

                        {/* LUNCH */}
                        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E6D9CE]/80">
                          <div className="min-w-0 flex-1">
                            <span className="block text-xs font-black uppercase tracking-wider text-[#174B3A] font-sans">
                              LUNCH
                            </span>
                            <p className="text-sm font-semibold text-[#263B32] leading-snug line-clamp-2 mt-0.5">
                              {adaptMealForDiet(dayItem.lunch, activeDietFilter)}
                            </p>
                          </div>
                          <div className="w-9 h-9 rounded-full bg-[#E8F0E7] border border-[#174B3A]/25 flex items-center justify-center shrink-0 shadow-xs text-lg">
                            {getMealEmoji('lunch', dayItem.lunch)}
                          </div>
                        </div>

                        {/* DINNER */}
                        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E6D9CE]/80">
                          <div className="min-w-0 flex-1">
                            <span className="block text-xs font-black uppercase tracking-wider text-[#80516F] font-sans">
                              DINNER
                            </span>
                            <p className="text-sm font-semibold text-[#263B32] leading-snug line-clamp-2 mt-0.5">
                              {adaptMealForDiet(dayItem.dinner, activeDietFilter)}
                            </p>
                          </div>
                          <div className="w-9 h-9 rounded-full bg-[#F4EAF1] border border-[#80516F]/30 flex items-center justify-center shrink-0 shadow-xs text-lg">
                            {getMealEmoji('dinner', dayItem.dinner)}
                          </div>
                        </div>

                        {/* FASTING / ELIXIR */}
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <span className="block text-xs font-black uppercase tracking-wider text-[#8F6214] font-sans">
                              FASTING / ELIXIR
                            </span>
                            <p className="text-sm font-semibold text-[#263B32] leading-snug line-clamp-2 mt-0.5">
                              {adaptMealForDiet(dayItem.dailyMorningElixir, activeDietFilter)}
                            </p>
                          </div>
                          <div className="w-9 h-9 rounded-full bg-[#F1E2C9] border border-[#F3B94F]/55 flex items-center justify-center shrink-0 shadow-xs text-lg">
                            {getMealEmoji('elixir', dayItem.dailyMorningElixir)}
                          </div>
                        </div>
                      </div>

                      {/* Card Bottom / Highlights */}
                      <div className="bg-[#E8F0E7]/65 px-4 py-2.5 border-t border-[#E6D9CE] flex items-center justify-between text-xs">
                        <span className="font-bold text-[#174B3A] truncate mr-1">
                          {dayItem.keyNutrient.split(',')[0]}
                        </span>
                        <span className="font-extrabold text-white bg-[#174B3A] px-2.5 py-0.5 rounded-full shrink-0">
                          {dayItem.proteinG}g Protein
                        </span>
                      </div>
                    </div>
                  );
                })}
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
      {swappingMealType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#FFF8F4] rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border-2 border-[#174B3A]/25 shadow-2xl text-[#263B32]">
            <div className="bg-gradient-to-r from-[#174B3A] to-[#1F5F4A] px-6 sm:px-8 py-5 flex items-center justify-between border-b-4 border-[#F3B94F] rounded-t-3xl">
              <div>
                <span className="text-sm font-extrabold text-[#F3B94F] uppercase tracking-wider">
                  Interactive Nutrition Swapping
                </span>
                <h3 className="text-2xl font-serif font-bold text-white">
                  Alternative Dishes for {swappingMealType}
                </h3>
              </div>
              <button
                onClick={() => setSwappingMealType(null)}
                className="p-2 rounded-full bg-[#D94F76] hover:bg-[#BE3E63] text-white cursor-pointer shadow-xs"
              >
                ✕
              </button>
            </div>

            <div className="p-6 sm:p-8">
              <p className="text-sm sm:text-base text-[#56695F] mb-6">
                Select an evidence-based Indian dish alternative. Each option maintains nutrient parity and supports metabolic health for your selected journey.
              </p>

              <div className="space-y-4">
                {(MEAL_SWAP_ALTERNATIVES[swappingMealType] || []).map((altMeal, idx) => (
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
                        onClick={() => handleSwapMeal(swappingMealType, altMeal)}
                        className="px-4 py-1.5 rounded-xl bg-[#174B3A] hover:bg-[#11392C] text-white font-bold text-sm shadow-sm transition-all cursor-pointer"
                      >
                        Use This Meal
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-4 border-t border-[#E6D9CE] text-right">
                <button
                  onClick={() => setSwappingMealType(null)}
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
