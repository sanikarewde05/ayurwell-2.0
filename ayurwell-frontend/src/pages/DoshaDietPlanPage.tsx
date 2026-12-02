import React, { useState, useEffect, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../store';
import { setCurrentPlan } from '../store/slices/dietSlice';
import { setSearchQuery } from '../store/slices/recipeSlice';
import { axiosClient } from '../api/axiosClient';
import { getFoodImage } from '../utils/foodImages';
import type { DietPlan, MealItem, SwapOption } from '../types';
import {
  ArrowLeft,
  Leaf,
  ShieldAlert,
  Sparkles,
  Flame,
  Wind,
  Droplets,
  RefreshCw,
  Printer,
  CheckCircle2,
  Plus,
  X,
  Clock,
  AlertTriangle,
  Sun,
  Sunset,
  Moon,
  Coffee,
  UtensilsCrossed,
  CalendarDays,
  BookOpen
} from 'lucide-react';

interface DoshaDietPlanPageProps {
  setActiveTab: (tab: string) => void;
}

const COMMON_ALLERGIES = ['Dairy/Lactose', 'Gluten', 'Peanuts', 'Tree Nuts', 'Soy', 'Sesame'];
const DIET_PREFERENCES = ['Vegetarian', 'Vegan', 'Eggetarian', 'Non-Vegetarian'];

const getCurrentRituSeason = () => {
  const m = new Date().getMonth() + 1;
  if (m <= 2) return 'SHISHIRA';
  if (m <= 4) return 'VASANTA';
  if (m <= 6) return 'GRISHMA';
  if (m <= 8) return 'VARSHA';
  if (m <= 10) return 'SHARAD';
  return 'HEMANTA';
};

const getCurrentYearMonth = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
};

const getCurrentMonthLabel = () =>
  new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

const formatDosha = (val: string | null | undefined) => {
  if (!val) return 'Balanced';
  return String(val)
    .toLowerCase()
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join('-');
};

const getDoshaIcon = (dosha: string | null | undefined) => {
  const norm = (dosha || '').toUpperCase();
  if (norm.includes('PITTA')) return <Flame className="w-4 h-4 text-[#F3C74D]" />;
  if (norm.includes('VATA')) return <Wind className="w-4 h-4 text-[#A7D7C5]" />;
  if (norm.includes('KAPHA')) return <Droplets className="w-4 h-4 text-[#9ED2E6]" />;
  return <Sparkles className="w-4 h-4 text-[#F3C74D]" />;
};

const MEAL_META: Record<string, { label: string; time: string; icon: React.ReactNode }> = {
  EARLY_MORNING: {
    label: 'Early Morning',
    time: '6:30 – 7:00 AM',
    icon: <Sun className="w-3.5 h-3.5 text-[#F3C74D]" />,
  },
  BREAKFAST: {
    label: 'Breakfast',
    time: '7:30 – 8:30 AM',
    icon: <Sun className="w-3.5 h-3.5 text-[#F3C74D]" />,
  },
  MID_MORNING: {
    label: 'Mid-Morning',
    time: '10:30 – 11:00 AM',
    icon: <Coffee className="w-3.5 h-3.5 text-[#F3C74D]" />,
  },
  LUNCH: {
    label: 'Lunch',
    time: '12:30 – 1:30 PM',
    icon: <Flame className="w-3.5 h-3.5 text-[#F3C74D]" />,
  },
  EVENING_SNACK: {
    label: 'Evening Snack',
    time: '4:30 – 5:00 PM',
    icon: <Sunset className="w-3.5 h-3.5 text-[#F3C74D]" />,
  },
  DINNER: {
    label: 'Dinner',
    time: '7:00 – 8:00 PM',
    icon: <Moon className="w-3.5 h-3.5 text-[#F3C74D]" />,
  },
};

export const DoshaDietPlanPage: React.FC<DoshaDietPlanPageProps> = ({ setActiveTab }) => {
  const dispatch = useDispatch();
  const { profile } = useSelector((state: RootState) => state.auth);
  const { result: doshaResult } = useSelector((state: RootState) => state.dosha);
  const { currentPlan } = useSelector((state: RootState) => state.diet);

  const localSavedPrakriti = useMemo(() => {
    try {
      const saved = localStorage.getItem('ayurwell_latest_prakriti');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  }, []);

  const [assessedPrakriti, setAssessedPrakriti] = useState<{
    primaryPrakriti?: string;
    secondaryPrakriti?: string;
  } | null>(null);

  useEffect(() => {
    axiosClient
      .get('/dosha/latest')
      .then((res) => {
        if (res.data?.primaryPrakriti) {
          setAssessedPrakriti({
            primaryPrakriti: res.data.primaryPrakriti,
            secondaryPrakriti: res.data.secondaryPrakriti,
          });
          try {
            localStorage.setItem('ayurwell_latest_prakriti', JSON.stringify(res.data));
          } catch {
            // ignore storage failure
          }
        }
      })
      .catch(() => { });
  }, []);

  const primaryDosha =
    doshaResult?.primaryPrakriti ||
    assessedPrakriti?.primaryPrakriti ||
    localSavedPrakriti?.primaryPrakriti ||
    profile?.primaryDosha ||
    'TRIDOSHA';

  const rawSecondaryDosha =
    doshaResult?.secondaryPrakriti ||
    assessedPrakriti?.secondaryPrakriti ||
    localSavedPrakriti?.secondaryPrakriti ||
    null;

  const secondaryDosha =
    rawSecondaryDosha &&
    rawSecondaryDosha !== 'NONE' &&
    rawSecondaryDosha !== 'TRIDOSHA' &&
    rawSecondaryDosha.toUpperCase() !== primaryDosha.toUpperCase()
      ? rawSecondaryDosha
      : null;

  const [dietaryPreference, setDietaryPreference] = useState<string>(
    currentPlan?.dietaryPreference || profile?.dietaryPreference || 'Vegetarian'
  );
  const [selectedAllergies, setSelectedAllergies] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('ayurwell_user_allergies');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [customAllergy, setCustomAllergy] = useState<string>('');
  const [durationDays, setDurationDays] = useState<number>(() =>
    currentPlan?.durationDays && currentPlan.durationDays >= 28 ? 30 : currentPlan?.durationDays || 7
  );
  const [activeDayIndex, setActiveDayIndex] = useState<number>(1);
  const [plan, setPlan] = useState<DietPlan | null>(currentPlan || null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [swapTargetMeal, setSwapTargetMeal] = useState<MealItem | null>(null);
  const [swapOptions, setSwapOptions] = useState<SwapOption[]>([]);
  const [loadingSwapOptions, setLoadingSwapOptions] = useState<boolean>(false);
  const [swapping, setSwapping] = useState<boolean>(false);
  const [recipeModalMeal, setRecipeModalMeal] = useState<MealItem | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('ayurwell_user_allergies', JSON.stringify(selectedAllergies));
    } catch {
      // ignore storage failure
    }
  }, [selectedAllergies]);

  useEffect(() => {
    if (currentPlan) {
      setPlan(currentPlan);
      if (currentPlan.durationDays) {
        setDurationDays(currentPlan.durationDays);
      }
    }
  }, [currentPlan]);

  const generateDoshaPlan = async (
    overrideAllergies?: string[],
    overrideDiet?: string,
    overrideDuration?: number
  ) => {
    setLoading(true);
    setError(null);
    const allergiesToUse = overrideAllergies ?? selectedAllergies;
    const dietToUse = overrideDiet ?? dietaryPreference;
    const durationToUse = overrideDuration ?? durationDays;

    try {
      const res = await axiosClient.post('/diet/generate', {
        primaryDosha,
        secondaryDosha: secondaryDosha || 'NONE',
        allergies: allergiesToUse,
        targetDisease: profile?.targetDiseaseCondition || 'General Digestive Health',
        season: getCurrentRituSeason(),
        dietaryPreference: dietToUse,
        maxDailyBudget: profile?.budgetPerDayInr || 200,
        durationDays: durationToUse,
        replaceCurrentPlan: true,
        generationSeed: Date.now(),
      });
      if (res.data) {
        dispatch(setCurrentPlan(res.data));
        setPlan(res.data);
        setDurationDays(res.data.durationDays || durationToUse);
        setActiveDayIndex(1);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to generate Dosha diet plan. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const syncOrGenerateMonthlyPlan = async () => {
      const currentMonthKey = getCurrentYearMonth();
      const expectedSecondary = (secondaryDosha || 'NONE').toUpperCase();

      const matchesPlan = (candidate: DietPlan | null | undefined) => {
        if (!candidate || !candidate.meals || candidate.meals.length === 0) return false;
        const considerationsMap = candidate.ayurvedicConsiderations as Record<string, any> | undefined;
        const planPrimary = String(considerationsMap?.primaryPrakriti || '').toUpperCase();
        const planSecondary = String(considerationsMap?.secondaryPrakriti || 'NONE').toUpperCase();
        const planMonth = String(candidate.createdAt || '').slice(0, 7);
        const isCurrentMonth = !planMonth || planMonth === currentMonthKey;
        return (
          isCurrentMonth &&
          planPrimary === primaryDosha.toUpperCase() &&
          planSecondary === expectedSecondary
        );
      };

      if (matchesPlan(currentPlan)) {
        return;
      }

      if (!currentPlan) {
        try {
          const latestRes = await axiosClient.get('/diet/latest');
          if (latestRes.data && matchesPlan(latestRes.data)) {
            dispatch(setCurrentPlan(latestRes.data));
            setPlan(latestRes.data);
            if (latestRes.data.durationDays) {
              setDurationDays(latestRes.data.durationDays);
            }
            return;
          }
        } catch {
          // proceed to generate fresh plan
        }
      }

      generateDoshaPlan();
    };

    syncOrGenerateMonthlyPlan();
  }, [primaryDosha, secondaryDosha]);

const toggleAllergy = (allergy: string) => {
  setSelectedAllergies((prev) =>
    prev.includes(allergy) ? prev.filter((a) => a !== allergy) : [...prev, allergy]
  );
};

const handleAddCustomAllergy = () => {
  const trimmed = customAllergy.trim();
  if (trimmed && !selectedAllergies.some((a) => a.toLowerCase() === trimmed.toLowerCase())) {
    setSelectedAllergies((prev) => [...prev, trimmed]);
    setCustomAllergy('');
  }
};

const handleOpenSwap = async (meal: MealItem) => {
  setSwapTargetMeal(meal);
  setLoadingSwapOptions(true);
  setSwapOptions([]);
  try {
    const pNorm = primaryDosha.toUpperCase();
    const sNorm = secondaryDosha ? secondaryDosha.toUpperCase() : '';
    const combo = sNorm ? `${pNorm}_${sNorm}` : pNorm;
    const validDoshaMap: Record<string, string> = {
      VATA_PITTA: 'VATA_PITTA',
      PITTA_VATA: 'VATA_PITTA',
      PITTA_KAPHA: 'PITTA_KAPHA',
      KAPHA_PITTA: 'PITTA_KAPHA',
      VATA_KAPHA: 'VATA_KAPHA',
      KAPHA_VATA: 'VATA_KAPHA',
      VATA: 'VATA',
      PITTA: 'PITTA',
      KAPHA: 'KAPHA',
      TRIDOSHA: 'TRIDOSHA',
    };
    const swapDosha = validDoshaMap[combo] || validDoshaMap[pNorm] || 'TRIDOSHA';

    const res = await axiosClient.get<SwapOption[]>('/diet/swap-options', {
      params: {
        mealType: meal.mealType,
        disease: profile?.targetDiseaseCondition || 'General Digestive Health',
        dosha: swapDosha,
        dietaryPref: dietaryPreference || 'Vegetarian',
        allergies: selectedAllergies.filter((a) => a.toLowerCase() !== 'none').join(','),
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

const handleSelectSwapOption = async (opt: SwapOption) => {
  if (!plan || !swapTargetMeal) return;
  setSwapping(true);
  try {
    const res = await axiosClient.post<DietPlan>(`/diet/plans/${plan.id}/swap`, {
      mealItemId: swapTargetMeal.id,
      dayIndex: swapTargetMeal.dayIndex || activeDayIndex,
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
      dispatch(setCurrentPlan(res.data));
      setPlan(res.data);
    }
    setSwapTargetMeal(null);
  } catch {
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
            keyIngredients: opt.keyIngredients,
            whyRecommended: opt.whyRecommended,
            ayurvedicProperties: opt.ayurvedicProperties,
          }
        : m
    );
    const updated = { ...plan, meals: updatedMeals };
    dispatch(setCurrentPlan(updated));
    setPlan(updated);
    setSwapTargetMeal(null);
  } finally {
    setSwapping(false);
  }
};

const handleOpenInRecipeExplorer = (recipeTitle: string) => {
  dispatch(setSearchQuery(recipeTitle));
  sessionStorage.setItem('ayurwell_recipe_search', recipeTitle);
  setRecipeModalMeal(null);
  setActiveTab('recipes');
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const dayMeals: MealItem[] = useMemo(() => {
  if (!plan?.meals) return [];
  return plan.meals.filter((m) => m.dayIndex === activeDayIndex || (!m.dayIndex && activeDayIndex === 1));
}, [plan, activeDayIndex]);

const daysArray = useMemo(() => {
  const count = plan?.durationDays || 7;
  return Array.from({ length: count }, (_, i) => i + 1);
}, [plan?.durationDays]);

const considerations = (plan?.ayurvedicConsiderations || {}) as Record<string, any>;

const renderLinewiseMealCard = (meal: MealItem, idx: number) => {
  const foodImg = getFoodImage(meal.recipeTitle);
  const meta = MEAL_META[meal.mealType] || {
    label: meal.mealType,
    time: 'Daily',
    icon: <Sparkles className="w-3.5 h-3.5 text-[#F3C74D]" />,
  };
  const isLunch = meal.mealType === 'LUNCH';

  return (
    <div
      key={`${meal.id || idx}-${meal.mealType}`}
      className={`group bg-white rounded-2xl overflow-hidden transition-all duration-300 flex flex-col sm:flex-row ${isLunch
          ? 'border border-[#DFB45E]/70 shadow-[0_6px_22px_rgba(20,61,50,0.08)] hover:shadow-[0_12px_28px_rgba(20,61,50,0.12)]'
          : 'border border-[#E6DFCE] hover:border-[#DFB052] shadow-xs hover:shadow-md'
        }`}
    >
      {/* Compact Left Food Photo Frame */}
      <div className="relative w-full sm:w-56 md:w-64 h-44 sm:h-48 shrink-0 overflow-hidden bg-[#143D32]/10">
        <img
          src={foodImg}
          alt={meal.recipeTitle}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = '/images/moong_dal_khichdi.jpg';
          }}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A1F18]/85 via-transparent to-black/25 pointer-events-none" />

        {/* Top Meal Slot Pill */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-1.5">
          <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#0F2C22]/90 backdrop-blur-md text-white border border-[#DFB45E]/40 shadow-sm">
            {meta.icon}
            <span>{meta.label}</span>
          </span>

          {selectedAllergies.length > 0 && (
            <span className="inline-flex items-center space-x-1 text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-emerald-600/95 text-white shadow-sm">
              <CheckCircle2 className="w-2.5 h-2.5" />
              <span>Safe</span>
            </span>
          )}
        </div>

        {/* Bottom Time & Calories */}
        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-white">
          <div className="flex items-center space-x-1 text-[11px] font-medium text-white/95">
            <Clock className="w-3 h-3 text-[#F3C74D]" />
            <span>{meta.time}</span>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-md border border-[#DFB45E]/40 text-[11px] font-bold text-[#F3C74D]">
            {Math.round(meal.calories)} kcal
          </span>
        </div>
      </div>

      {/* Clean Compact Right Culinary Content */}
      <div className="flex-1 p-4 sm:p-5 flex flex-col justify-center space-y-2.5 bg-gradient-to-br from-white to-[#FAF7F0]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {meal.suitableDosha && (
            <span className="inline-flex items-center space-x-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#EEF4EE] text-[#143D32] border border-[#143D32]/15">
              <Leaf className="w-2.5 h-2.5 text-[#2D734E]" />
              <span>{meal.suitableDosha} Suitable</span>
            </span>
          )}

          <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] font-bold">
            <span className="px-2.5 py-0.5 rounded-md bg-[#EEF4EE] text-[#15803D]">
              Carbs {meal.carbs ?? 0}g
            </span>
            <span className="px-2.5 py-0.5 rounded-md bg-[#FEF6E6] text-[#9E7124]">
              Protein {meal.protein}g
            </span>
            <span className="px-2.5 py-0.5 rounded-md bg-[#EDF4F0] text-[#2D734E]">
              Fat {meal.fat ?? 0}g
            </span>
            <span className="px-2.5 py-0.5 rounded-md bg-[#FAF6EC] text-[#6B5B3E]">
              Fibre {meal.fiber ?? 0}g
            </span>
          </div>
        </div>

        <div>
          <h3 className="text-base sm:text-lg font-serif font-bold text-[#143D32] leading-snug">
            {meal.recipeTitle}
          </h3>
          <p className="text-xs text-charcoal-muted leading-relaxed mt-0.5 line-clamp-1">
            {meal.recipeDescription}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            {meal.keyIngredients && meal.keyIngredients.length > 0 && (
              <>
                <span className="text-[10.5px] font-bold text-[#143D32] mr-0.5">Ingredients:</span>
                {meal.keyIngredients.map((ing) => (
                  <span
                    key={ing}
                    className="text-[10.5px] font-medium bg-white px-2.5 py-0.5 rounded-full border border-[#E6DFCE] text-charcoal"
                  >
                    {ing}
                  </span>
                ))}
              </>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0 ml-auto print:hidden">
            <button
              type="button"
              onClick={() => handleOpenSwap(meal)}
              className="px-3 py-1.5 rounded-xl border border-[#143D32]/25 bg-white hover:bg-[#EEF4EE] text-[#143D32] text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
              title="Swap this dish for another compatible option"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#2D734E]" />
              <span>Swap</span>
            </button>
            <button
              type="button"
              onClick={() => setRecipeModalMeal(meal)}
              className="px-3.5 py-1.5 rounded-xl bg-[#143D32] hover:bg-[#1B4B3D] text-[#F3C74D] text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
              title="View full recipe & nutrition details"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>View Recipe</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

return (
  <div className="space-y-8 pb-20 print:p-0">
    {/* Top Action Bar */}
    <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
      <button
        type="button"
        onClick={() => setActiveTab('dashboard')}
        className="inline-flex items-center space-x-2 text-xs font-bold text-[#143D32] hover:text-[#1B4B3D] bg-white px-4 py-2.5 rounded-full border border-[#E6DFCE] shadow-xs hover:shadow-sm transition-all cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Dashboard Overview</span>
      </button>

      {plan && (
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center space-x-2 text-xs font-bold text-[#143D32] bg-white hover:bg-[#FAF8F5] px-4 py-2.5 rounded-full border border-[#E6DFCE] shadow-xs hover:shadow-sm transition-all cursor-pointer"
        >
          <Printer className="w-4 h-4 text-[#C89438]" />
          <span>Print Culinary Menu</span>
        </button>
      )}
    </div>

    {/* 1. LUXURY BOTANICAL WAVE & SUNLIT CULINARY HERO BANNER */}
    <div className="relative overflow-hidden rounded-[2rem] bg-[#163827] text-white shadow-2xl border border-[#DFB45E]/40 min-h-[270px] sm:min-h-[295px] flex items-center">
      {/* Right-Side Uncropped Sunlit Culinary Spread */}
      <div className="hidden md:block absolute top-0 right-0 bottom-0 w-[56%] overflow-hidden bg-[#F7F1E3]">
        <img
          src="/images/dosha_diet_hero.jpg"
          alt="Ayurvedic Culinary Wellness Spread"
          className="w-full h-full object-cover object-[center_54%] pointer-events-none select-none"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#163827]/25 via-transparent to-transparent pointer-events-none" />
      </div>

      {/* Crisp Vector Botanical Emerald Wave + Brushed Gold S-Curve Divider */}
      <svg
        viewBox="0 0 1200 320"
        preserveAspectRatio="none"
        className="hidden md:block absolute inset-0 w-full h-full pointer-events-none select-none z-[5]"
      >
        <defs>
          <linearGradient id="emeraldWaveGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#143726" />
            <stop offset="60%" stopColor="#183F2C" />
            <stop offset="100%" stopColor="#123021" />
          </linearGradient>
          <linearGradient id="goldCurveStroke" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#EBD08A" />
            <stop offset="50%" stopColor="#C89D48" />
            <stop offset="100%" stopColor="#DFB45E" />
          </linearGradient>
        </defs>

        {/* Deep Emerald Left Shape */}
        <path
          d="M 0 0 L 585 0 C 535 75, 645 145, 625 225 C 612 275, 648 302, 678 320 L 0 320 Z"
          fill="url(#emeraldWaveGrad)"
        />

        {/* Subtle Botanical Leaf Shadows on Left Wave */}
        <g fill="#0E281B" opacity="0.45">
          <path d="M 30 0 C 60 35, 95 45, 130 30 C 100 5, 65 0, 30 0 Z" />
          <path d="M 0 40 C 45 55, 75 85, 70 125 C 35 105, 10 75, 0 40 Z" />
          <path d="M 45 270 C 85 245, 125 255, 150 295 C 110 310, 75 300, 45 270 Z" />
        </g>

        {/* Delicate Soft Wave Accent Inside Emerald */}
        <path
          d="M 460 320 C 520 245, 575 185, 625 225 C 612 275, 648 302, 678 320 Z"
          fill="#1D4B34"
          opacity="0.45"
        />

        {/* Brushed Matte-Gold S-Curve Border */}
        <path
          d="M 585 0 C 535 75, 645 145, 625 225 C 612 275, 648 302, 678 320"
          fill="none"
          stroke="url(#goldCurveStroke)"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
      </svg>

      {/* Mobile Fallback Gradient */}
      <div className="md:hidden absolute inset-0 bg-gradient-to-br from-[#163827] via-[#1B422F] to-[#112C1F] pointer-events-none" />

      {/* Left Content Frame aligned within the emerald botanical zone */}
      <div className="relative z-10 w-full md:max-w-[50%] p-6 sm:p-8 lg:px-10 lg:py-8 space-y-4">
        {/* Top Golden Leaf Pill */}
        <div className="inline-flex items-center space-x-2.5 bg-[#122E20]/80 backdrop-blur-sm px-3.5 py-1.5 rounded-full border border-[#DFB45E]/60 shadow-sm">
          <span className="w-5 h-5 rounded-full bg-[#DFB45E]/20 border border-[#DFB45E]/60 flex items-center justify-center">
            <Leaf className="w-3 h-3 text-[#F3C74D]" />
          </span>
          <span className="text-[11px] sm:text-xs font-serif font-medium tracking-wide text-[#F3D78A]">
            Your Ayurvedic Diet Plan
          </span>
        </div>

        {/* Main Serif Display Heading */}
        <div className="space-y-1.5">
          <h1 className="text-3xl sm:text-4xl lg:text-[40px] font-serif font-bold text-white leading-[1.12] tracking-tight drop-shadow-sm">
            Curated for{' '}
            <span className="text-[#E8C576]">
              {formatDosha(primaryDosha)}
              {secondaryDosha ? ` & ${formatDosha(secondaryDosha)}` : ''}
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-[#DCE7DC] font-normal tracking-wide">
            Nourish your body with the right balance.
          </p>
        </div>

        {/* Ornamental Lotus & Hairline Divider */}
        <div className="flex items-center space-x-3 max-w-sm py-0.5">
          <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#DFB45E]/70 to-[#DFB45E]/40" />
          <svg viewBox="0 0 60 32" className="w-7 h-4 text-[#DFB45E] fill-none stroke-current shrink-0" strokeWidth="1.8">
            <path d="M30 4 C27 14 23 21 30 27 C37 21 33 14 30 4 Z" />
            <path d="M30 27 C23 21 15 15 17 9 C22 14 27 21 30 27 Z" />
            <path d="M30 27 C37 21 45 15 43 9 C38 14 33 21 30 27 Z" />
            <path d="M30 27 C19 23 8 18 10 13 C17 17 24 23 30 27 Z" />
            <path d="M30 27 C41 23 52 18 50 13 C43 17 36 23 30 27 Z" />
          </svg>
          <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[#DFB45E]/70 to-[#DFB45E]/40" />
        </div>

        {/* Smoked-Emerald Constitution & Allergy Pills Row */}
        <div className="flex flex-wrap items-stretch gap-2.5 pt-0.5">
          <div className="inline-flex items-center space-x-4 bg-[#102B1E]/85 backdrop-blur-md border border-white/15 rounded-2xl px-4 py-2.5 shadow-md">
            <div className="flex items-center space-x-2">
              {getDoshaIcon(primaryDosha)}
              <div>
                <span className="block text-[10px] text-[#B8CCC1] leading-tight">Primary</span>
                <span className="text-xs sm:text-sm font-serif font-bold text-white leading-tight">
                  {formatDosha(primaryDosha)}
                </span>
              </div>
            </div>

            <div className="h-6 w-[1px] bg-white/15" />

            <div className="flex items-center space-x-2">
              {getDoshaIcon(secondaryDosha)}
              <div>
                <span className="block text-[10px] text-[#B8CCC1] leading-tight">Secondary</span>
                <span className="text-xs sm:text-sm font-serif font-bold text-white leading-tight">
                  {secondaryDosha ? formatDosha(secondaryDosha) : 'None'}
                </span>
              </div>
            </div>
          </div>

          <div className="inline-flex items-center space-x-2.5 bg-[#102B1E]/85 backdrop-blur-md border border-white/15 rounded-2xl px-4 py-2.5 shadow-md">
            <ShieldAlert className="w-4 h-4 text-[#DFB45E] shrink-0" />
            <div>
              <span className="block text-[10px] text-[#B8CCC1] leading-tight">Allergy Guard</span>
              <span
                className="text-xs sm:text-sm font-serif font-bold text-white leading-tight truncate max-w-[140px] block"
                title={selectedAllergies.join(', ')}
              >
                {selectedAllergies.length > 0 ? selectedAllergies.join(', ') : 'None Selected'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    {/* 2. COMPACT EXECUTIVE PREFERENCES, SCHEDULE & ALLERGY RIBBON */}
    <div className="bg-gradient-to-r from-[#FAF6EC] via-white to-[#FAF6EC] rounded-3xl border border-[#E6DCC6] shadow-sm p-5 space-y-4 print:hidden">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          {/* Plan Duration Prompt: Weekly / Monthly */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#143D32] flex items-center space-x-1.5">
              <CalendarDays className="w-3.5 h-3.5 text-[#C89438]" />
              <span>Plan Duration:</span>
            </span>
            <div className="flex items-center gap-1 bg-[#EFE9DA] p-1 rounded-2xl border border-[#E2D9C5]">
              {[
                { days: 7, label: 'Weekly (7 Days)' },
                { days: 30, label: 'Monthly (30 Days)' },
              ].map((opt) => {
                const active = durationDays === opt.days;
                return (
                  <button
                    key={opt.days}
                    type="button"
                    disabled={loading}
                    onClick={() => {
                      setDurationDays(opt.days);
                      setActiveDayIndex(1);
                      generateDoshaPlan(undefined, undefined, opt.days);
                    }}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer disabled:opacity-60 ${active
                        ? 'bg-[#143D32] text-[#F3C74D] shadow-sm'
                        : 'text-charcoal hover:bg-white/80'
                      }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#143D32] flex items-center space-x-1.5">
              <Leaf className="w-3.5 h-3.5 text-[#2D734E]" />
              <span>Diet Style:</span>
            </span>
            <div className="flex flex-wrap gap-1.5 bg-[#EFE9DA] p-1 rounded-2xl border border-[#E2D9C5]">
              {DIET_PREFERENCES.map((pref) => {
                const active = dietaryPreference === pref;
                return (
                  <button
                    key={pref}
                    type="button"
                    onClick={() => {
                      setDietaryPreference(pref);
                      generateDoshaPlan(undefined, pref);
                    }}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${active
                        ? 'bg-[#143D32] text-[#F3C74D] shadow-sm'
                        : 'text-charcoal hover:bg-white/80'
                      }`}
                  >
                    {pref}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => generateDoshaPlan()}
          disabled={loading}
          className="self-start lg:self-auto px-6 py-2.5 rounded-full bg-gradient-to-r from-[#F3C74D] to-[#DFB052] hover:from-[#F8D46B] hover:to-[#E5BC64] text-[#143D32] font-bold text-xs sm:text-sm shadow-[0_6px_18px_rgba(223,176,82,0.35)] flex items-center space-x-2 transition-all cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`w-4 h-4 text-[#143D32] ${loading ? 'animate-spin' : ''}`} />
          <span>{loading ? 'Refreshing Menu...' : 'Refresh Menu'}</span>
        </button>
      </div>

      <div className="pt-3.5 border-t border-[#EAE2D0] flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center space-x-1.5 text-xs font-bold text-[#9E3A1E] mr-1">
            <ShieldAlert className="w-4 h-4 text-[#C85A32]" />
            <span>Exclude Allergies:</span>
          </span>

          {COMMON_ALLERGIES.map((allergy) => {
            const active = selectedAllergies.includes(allergy);
            return (
              <button
                key={allergy}
                type="button"
                onClick={() => toggleAllergy(allergy)}
                className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer ${active
                    ? 'bg-[#C85A32] text-white border-[#C85A32] shadow-xs'
                    : 'bg-white text-charcoal border-[#E6DFCE] hover:border-[#143D32]/40'
                  }`}
              >
                {active ? `✓ ${allergy}` : `+ ${allergy}`}
              </button>
            );
          })}

          {selectedAllergies
            .filter((a) => !COMMON_ALLERGIES.includes(a))
            .map((custom) => (
              <button
                key={custom}
                type="button"
                onClick={() => toggleAllergy(custom)}
                className="px-3 py-1 rounded-full text-xs font-semibold bg-[#C85A32] text-white border border-[#C85A32] flex items-center space-x-1 cursor-pointer"
              >
                <span>{custom}</span>
                <X className="w-3 h-3" />
              </button>
            ))}
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <input
            type="text"
            value={customAllergy}
            onChange={(e) => setCustomAllergy(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddCustomAllergy();
              }
            }}
            placeholder="Other allergy (e.g. Coconut)..."
            className="px-3.5 py-1.5 text-xs bg-white border border-[#E6DFCE] rounded-full focus:outline-none focus:border-[#143D32] w-48 sm:w-52"
          />
          <button
            type="button"
            onClick={handleAddCustomAllergy}
            className="px-3.5 py-1.5 bg-[#EEF4EE] hover:bg-[#DCE9DC] text-[#143D32] rounded-full text-xs font-bold flex items-center space-x-1 cursor-pointer transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>
      </div>
    </div>

    {error && (
      <div className="bg-red-50 border border-red-200 text-red-700 px-5 py-3.5 rounded-2xl text-xs font-semibold flex items-center space-x-2">
        <AlertTriangle className="w-4 h-4 shrink-0" />
        <span>{error}</span>
      </div>
    )}

    {/* 3. EDITORIAL 2-1-2 CULINARY SHOWCASE */}
    {plan && (
      <>
        <div className="space-y-6">
          {/* Schedule Header & Week/Day Selector */}
          <div className="bg-white rounded-3xl border border-[#EAE5D9] px-6 py-4 shadow-2xs space-y-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-2xl bg-[#EEF4EE] flex items-center justify-center text-[#143D32] shrink-0">
                  <UtensilsCrossed className="w-5 h-5 text-[#C89438]" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-serif font-bold text-[#143D32]">
                      Day {activeDayIndex} Tasting Schedule
                    </h2>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#EEF4EE] text-[#143D32] border border-[#DCE8DD]">
                      {daysArray.length >= 28 ? 'Monthly • 30 Days' : `Weekly • ${daysArray.length} Days`}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#FEF6E6] text-[#9E7124] border border-[#F2E0BA]">
                      {getCurrentMonthLabel()} • Auto-Refreshes Monthly
                    </span>
                  </div>
                  <p className="text-xs text-charcoal-muted">
                    Unique daily servings calibrated for {formatDosha(primaryDosha)}
                    {secondaryDosha ? ` & ${formatDosha(secondaryDosha)}` : ''}
                  </p>
                </div>
              </div>

              {daysArray.length > 7 && (
                <div className="flex flex-wrap gap-1.5 bg-[#FAF8F5] p-1 rounded-2xl border border-[#E6DFCE] print:hidden">
                  {Array.from({ length: Math.ceil(daysArray.length / 7) }, (_, wIdx) => {
                    const weekNum = wIdx + 1;
                    const startDay = wIdx * 7 + 1;
                    const endDay = Math.min(daysArray.length, weekNum * 7);
                    const activeWeek = Math.ceil(activeDayIndex / 7) === weekNum;
                    return (
                      <button
                        key={weekNum}
                        type="button"
                        onClick={() => setActiveDayIndex(startDay)}
                        className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${activeWeek
                            ? 'bg-[#143D32] text-[#F3C74D] shadow-xs'
                            : 'text-charcoal hover:bg-white'
                          }`}
                      >
                        Week {weekNum} ({startDay}–{endDay})
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5 bg-[#FAF8F5] p-1.5 rounded-2xl border border-[#E6DFCE] print:hidden">
              {daysArray
                .filter((day) => daysArray.length <= 7 || Math.ceil(day / 7) === Math.ceil(activeDayIndex / 7))
                .map((day) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setActiveDayIndex(day)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${activeDayIndex === day
                        ? 'bg-gradient-to-r from-[#143D32] to-[#1B4B3D] text-[#F3C74D] shadow-md ring-2 ring-[#DFB45E]/30'
                        : 'text-charcoal hover:bg-white hover:text-[#143D32]'
                      }`}
                  >
                    Day {day}
                  </button>
                ))}
            </div>
          </div>

          {/* Linewise Full-Width Meal Showcase */}
          <div className="flex flex-col space-y-5">
            {dayMeals.map((meal, idx) => renderLinewiseMealCard(meal, idx))}
          </div>
        </div>

          {/* 4. REFINED CONCISE PATHYA & APATHYA CARDS */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2 items-stretch">
            {/* Left: Dark Emerald Sanctuary — Daily Pathya Tips */}
            <div className="relative overflow-hidden bg-gradient-to-br from-[#143D32] via-[#113329] to-[#0B211A] rounded-3xl border border-[#DFB45E]/40 shadow-[0_12px_32px_rgba(20,61,50,0.14)] p-6 text-white flex flex-col">
              <div className="absolute -top-12 -right-12 w-44 h-44 bg-[#DFB45E]/10 rounded-full blur-2xl pointer-events-none" />

              <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-white/15 relative z-10">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-[#DFB45E]/20 border border-[#DFB45E]/50 flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4 text-[#F3C74D]" />
                  </div>
                  <div>
                    <h3 className="text-base font-serif font-bold text-[#F3C74D] leading-tight">
                      Daily Pathya Essentials
                    </h3>
                    <span className="text-[10px] uppercase tracking-widest text-[#B8CCC1] font-semibold">
                      {formatDosha(primaryDosha)}
                      {secondaryDosha ? ` & ${formatDosha(secondaryDosha)}` : ''} Focus
                    </span>
                  </div>
                </div>

                {considerations.recommendedVirya && (
                  <span className="px-3 py-1 rounded-full bg-[#1D4E40] border border-[#DFB45E]/35 text-[10.5px] font-semibold text-[#F3D78A] shrink-0">
                    {considerations.recommendedVirya}
                  </span>
                )}
              </div>

              <ul className="space-y-2.5 pt-4 text-xs text-[#E8F0EC] relative z-10">
                {(plan.dietaryTips || []).slice(0, 3).map((tip, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 bg-white/[0.06] border border-white/[0.08] rounded-xl px-3.5 py-2.5 backdrop-blur-2xs"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#F3C74D] shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right: Warm Ivory Card — Foods to Limit */}
            <div className="relative overflow-hidden bg-gradient-to-br from-white via-[#FFFDF9] to-[#FDF5EF] rounded-3xl border border-[#EBD4C8] shadow-[0_10px_28px_rgba(158,58,30,0.06)] p-6 flex flex-col">
              <div className="absolute -bottom-12 -right-12 w-40 h-40 bg-[#C85A32]/5 rounded-full blur-2xl pointer-events-none" />

              <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-[#F2DFD5] relative z-10">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-[#FCECE6] border border-[#F2C3B1] flex items-center justify-center text-[#C85A32] shrink-0">
                    <ShieldAlert className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-serif font-bold text-[#8E3219] leading-tight">
                      Foods to Limit
                    </h3>
                    <span className="text-[10px] uppercase tracking-widest text-[#C85A32] font-semibold">
                      Apathya Shield
                    </span>
                  </div>
                </div>

                <span className="px-3 py-1 rounded-full bg-[#FCECE6] border border-[#F2C3B1] text-[10.5px] font-semibold text-[#9E3A1E] shrink-0">
                  {selectedAllergies.length > 0 ? 'Allergy Guard On' : 'Keep in Moderation'}
                </span>
              </div>

              <ul className="space-y-2.5 pt-4 text-xs text-charcoal relative z-10">
                {(plan.foodsToLimit || []).slice(0, 3).map((item, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 bg-white rounded-xl px-3.5 py-2.5 border border-[#F3E2D9] shadow-2xs"
                  >
                    <AlertTriangle className="w-4 h-4 text-[#C85A32] shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
      </>
    )}

    {/* SWAP DISH MODAL */}
    {swapTargetMeal && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4 animate-in fade-in print:hidden">
        <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-2xl w-full shadow-2xl border border-[#E6DFCE] space-y-4 max-h-[88vh] flex flex-col">
          <div className="flex items-center justify-between border-b border-[#EAE2D0] pb-3 shrink-0">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#2D734E]">
                Day {swapTargetMeal.dayIndex || activeDayIndex} • {MEAL_META[swapTargetMeal.mealType]?.label || swapTargetMeal.mealType} Replacement
              </span>
              <h4 className="text-lg font-serif font-bold text-[#143D32]">
                Swap &ldquo;{swapTargetMeal.recipeTitle}&rdquo;
              </h4>
            </div>
            <button
              type="button"
              onClick={() => setSwapTargetMeal(null)}
              className="w-8 h-8 rounded-full bg-[#FAF6EC] hover:bg-[#EFE9DA] flex items-center justify-center text-[#143D32] font-bold cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs text-charcoal-muted shrink-0">
            Alternatives calibrated strictly for <strong>{formatDosha(primaryDosha)}{secondaryDosha ? ` & ${formatDosha(secondaryDosha)}` : ''}</strong>, <strong>{dietaryPreference}</strong>{selectedAllergies.length > 0 ? `, excluding ${selectedAllergies.join(', ')}` : ''}.
          </p>

          <div className="space-y-3 overflow-y-auto pr-1 flex-1">
            {loadingSwapOptions ? (
              <div className="py-10 text-center text-xs text-charcoal-muted animate-pulse">
                Finding compatible Ayurvedic alternatives...
              </div>
            ) : swapOptions.length === 0 ? (
              <div className="py-8 text-center text-xs text-charcoal-muted">
                No additional alternatives match your active filters.
              </div>
            ) : (
              swapOptions.map((opt) => (
                <div
                  key={opt.id}
                  className="p-4 rounded-2xl border border-[#E6DFCE] hover:border-[#143D32] hover:bg-[#FAF8F4] transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <img
                      src={getFoodImage(opt.title)}
                      alt={opt.title}
                      className="w-16 h-16 rounded-xl object-cover shrink-0 border border-[#E6DFCE]"
                    />
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-serif font-bold text-[#143D32] text-sm">{opt.title}</span>
                        {opt.suitableDosha && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EEF4EE] text-[#143D32]">
                            {opt.suitableDosha}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-charcoal-muted line-clamp-2">{opt.description}</p>
                      <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[10.5px] font-bold">
                        <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-800">{Math.round(opt.calories)} kcal</span>
                        <span className="px-2 py-0.5 rounded bg-[#FEF6E6] text-[#9E7124]">Protein {opt.protein}g</span>
                        <span className="px-2 py-0.5 rounded bg-[#EEF4EE] text-[#15803D]">Carbs {opt.carbs}g</span>
                        <span className="px-2 py-0.5 rounded bg-[#EDF4F0] text-[#2D734E]">Fat {opt.fat}g</span>
                        <span className="px-2 py-0.5 rounded bg-[#FAF6EC] text-[#6B5B3E]">Fibre {opt.fiber ?? 0}g</span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={swapping}
                    onClick={() => handleSelectSwapOption(opt)}
                    className="px-4 py-2 rounded-xl bg-[#143D32] hover:bg-[#1B4B3D] text-[#F3C74D] text-xs font-bold shrink-0 cursor-pointer disabled:opacity-50"
                  >
                    {swapping ? 'Swapping...' : 'Select'}
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    )}

    {/* VIEW RECIPE MODAL */}
    {recipeModalMeal && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4 animate-in fade-in print:hidden">
        <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-[#E6DFCE] overflow-hidden max-h-[90vh] flex flex-col">
          <div className="relative h-56 w-full shrink-0 overflow-hidden bg-[#143D32]">
            <img
              src={getFoodImage(recipeModalMeal.recipeTitle)}
              alt={recipeModalMeal.recipeTitle}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B221B]/85 via-transparent to-black/25" />
            <button
              type="button"
              onClick={() => setRecipeModalMeal(null)}
              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2 text-white">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#143D32]/90 border border-[#DFB45E]/40 text-[#F3C74D]">
                    {MEAL_META[recipeModalMeal.mealType]?.label || recipeModalMeal.mealType}
                  </span>
                  {recipeModalMeal.suitableDosha && (
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-xs text-white">
                      {recipeModalMeal.suitableDosha} Suitable
                    </span>
                  )}
                </div>
                <h4 className="text-lg sm:text-xl font-serif font-bold leading-snug">
                  {recipeModalMeal.recipeTitle}
                </h4>
              </div>
              <span className="px-3 py-1 rounded-full bg-black/60 border border-[#DFB45E]/40 text-xs font-bold text-[#F3C74D] shrink-0">
                {Math.round(recipeModalMeal.calories)} kcal
              </span>
            </div>
          </div>

          <div className="p-6 space-y-4 overflow-y-auto flex-1">
            <p className="text-xs sm:text-sm text-charcoal leading-relaxed">
              {recipeModalMeal.recipeDescription}
            </p>

            {recipeModalMeal.plannedPortion && (
              <div className="bg-[#FAF6EC] border border-[#E6DCC6] rounded-2xl px-4 py-2.5 text-xs text-[#143D32]">
                <strong>Recommended Portion:</strong> {recipeModalMeal.plannedPortion}
              </div>
            )}

            <div className="grid grid-cols-4 gap-2 text-center">
              <div className="bg-[#EEF4EE] rounded-xl p-2.5">
                <span className="block text-[10px] font-bold text-[#15803D] uppercase">Carbs</span>
                <span className="text-sm font-bold text-[#143D32]">{recipeModalMeal.carbs ?? 0}g</span>
              </div>
              <div className="bg-[#FEF6E6] rounded-xl p-2.5">
                <span className="block text-[10px] font-bold text-[#9E7124] uppercase">Protein</span>
                <span className="text-sm font-bold text-[#143D32]">{recipeModalMeal.protein}g</span>
              </div>
              <div className="bg-[#EDF4F0] rounded-xl p-2.5">
                <span className="block text-[10px] font-bold text-[#2D734E] uppercase">Fat</span>
                <span className="text-sm font-bold text-[#143D32]">{recipeModalMeal.fat ?? 0}g</span>
              </div>
              <div className="bg-[#FAF6EC] rounded-xl p-2.5">
                <span className="block text-[10px] font-bold text-gray-600 uppercase">Fiber</span>
                <span className="text-sm font-bold text-[#143D32]">{recipeModalMeal.fiber ?? 0}g</span>
              </div>
            </div>

            {recipeModalMeal.keyIngredients && recipeModalMeal.keyIngredients.length > 0 && (
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-[#143D32] block">Key Ingredients</span>
                <div className="flex flex-wrap gap-1.5">
                  {recipeModalMeal.keyIngredients.map((ing) => (
                    <span
                      key={ing}
                      className="text-xs font-medium bg-[#FAF8F4] px-3 py-1 rounded-full border border-[#E6DFCE] text-charcoal"
                    >
                      {ing}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {recipeModalMeal.whyRecommended && (
              <div className="bg-[#EEF4EE]/70 border border-[#DCE8DD] rounded-2xl p-3.5 text-xs text-[#143D32] leading-relaxed">
                <strong>Why This Suits You:</strong> {recipeModalMeal.whyRecommended}
              </div>
            )}

            {recipeModalMeal.ayurvedicProperties && (
              <p className="text-[11px] font-medium text-charcoal-muted">
                {recipeModalMeal.ayurvedicProperties}
              </p>
            )}
          </div>

          <div className="px-6 py-4 bg-[#FAF8F4] border-t border-[#EAE2D0] flex items-center justify-between gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleOpenInRecipeExplorer(recipeModalMeal.recipeTitle)}
              className="px-4 py-2 rounded-xl border border-[#143D32]/25 bg-white hover:bg-[#EEF4EE] text-[#143D32] text-xs font-bold cursor-pointer"
            >
              Browse in Recipe Hub
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const m = recipeModalMeal;
                  setRecipeModalMeal(null);
                  handleOpenSwap(m);
                }}
                className="px-4 py-2 rounded-xl border border-[#143D32]/25 text-[#143D32] hover:bg-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Swap Dish</span>
              </button>
              <button
                type="button"
                onClick={() => setRecipeModalMeal(null)}
                className="px-4 py-2 rounded-xl bg-[#143D32] text-[#F3C74D] text-xs font-bold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    )}
  </div>
);
};
