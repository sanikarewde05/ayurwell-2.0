import React, { useState, useEffect, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../store';
import { setCurrentPlan } from '../store/slices/dietSlice';
import { axiosClient } from '../api/axiosClient';
import { getFoodImage } from '../utils/foodImages';
import type { DietPlan, MealItem } from '../types';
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
  UtensilsCrossed
} from 'lucide-react';

interface DoshaDietPlanPageProps {
  setActiveTab: (tab: string) => void;
}

const COMMON_ALLERGIES = ['Dairy/Lactose', 'Gluten', 'Peanuts', 'Tree Nuts', 'Soy', 'Sesame'];
const DIET_PREFERENCES = ['Vegetarian', 'Vegan', 'Eggetarian', 'Non-Vegetarian'];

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

const parseAyurvedicTags = (raw?: string): { label: string; value: string }[] => {
  if (!raw) return [];
  return raw
    .split('|')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const idx = part.indexOf(':');
      if (idx === -1) return { label: 'Note', value: part };
      return {
        label: part.slice(0, idx).trim(),
        value: part.slice(idx + 1).trim(),
      };
    });
};

const MEAL_META: Record<string, { label: string; course: string; time: string; icon: React.ReactNode }> = {
  BREAKFAST: {
    label: 'Breakfast',
    course: 'Morning Awakening',
    time: '7:30 – 8:30 AM',
    icon: <Sun className="w-3.5 h-3.5 text-[#F3C74D]" />,
  },
  MID_MORNING: {
    label: 'Mid-Morning',
    course: 'Light Rasayana',
    time: '10:30 – 11:00 AM',
    icon: <Coffee className="w-3.5 h-3.5 text-[#F3C74D]" />,
  },
  LUNCH: {
    label: 'Lunch',
    course: 'Signature Peak-Agni Main',
    time: '12:30 – 1:30 PM',
    icon: <Flame className="w-3.5 h-3.5 text-[#F3C74D]" />,
  },
  EVENING_SNACK: {
    label: 'Evening Snack',
    course: 'Prana Refreshment',
    time: '4:30 – 5:00 PM',
    icon: <Sunset className="w-3.5 h-3.5 text-[#F3C74D]" />,
  },
  DINNER: {
    label: 'Dinner',
    course: 'Twilight Restoration',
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

  const primaryDosha =
    doshaResult?.primaryPrakriti ||
    profile?.primaryDosha ||
    localSavedPrakriti?.primaryPrakriti ||
    'TRIDOSHA';

  const secondaryDosha =
    doshaResult?.secondaryPrakriti ||
    localSavedPrakriti?.secondaryPrakriti ||
    null;

  const [dietaryPreference, setDietaryPreference] = useState<string>(profile?.dietaryPreference || 'Vegetarian');
  const [selectedAllergies, setSelectedAllergies] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('ayurwell_user_allergies');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [customAllergy, setCustomAllergy] = useState<string>('');
  const [activeDayIndex, setActiveDayIndex] = useState<number>(1);
  const [plan, setPlan] = useState<DietPlan | null>(currentPlan || null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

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
    }
  }, [currentPlan]);

  const generateDoshaPlan = async (overrideAllergies?: string[], overrideDiet?: string) => {
    setLoading(true);
    setError(null);
    const allergiesToUse = overrideAllergies ?? selectedAllergies;
    const dietToUse = overrideDiet ?? dietaryPreference;

    try {
      const res = await axiosClient.post('/diet/generate', {
        primaryDosha,
        secondaryDosha: secondaryDosha || undefined,
        allergies: allergiesToUse,
        targetDisease: profile?.targetDiseaseCondition || 'General Digestive Health',
        season: 'VASANTA',
        dietaryPreference: dietToUse,
        maxDailyBudget: profile?.budgetPerDayInr || 200,
        durationDays: 7,
      });
      if (res.data) {
        dispatch(setCurrentPlan(res.data));
        setPlan(res.data);
        setActiveDayIndex(1);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to generate Dosha diet plan. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!currentPlan) {
      generateDoshaPlan();
    }
  }, []);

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

  const dayMeals: MealItem[] = useMemo(() => {
    if (!plan?.meals) return [];
    return plan.meals.filter((m) => m.dayIndex === activeDayIndex || (!m.dayIndex && activeDayIndex === 1));
  }, [plan, activeDayIndex]);

  const morningMeals = useMemo(
    () => dayMeals.filter((m) => m.mealType === 'BREAKFAST' || m.mealType === 'MID_MORNING'),
    [dayMeals]
  );
  const lunchMeal = useMemo(
    () => dayMeals.find((m) => m.mealType === 'LUNCH') || null,
    [dayMeals]
  );
  const eveningMeals = useMemo(
    () => dayMeals.filter((m) => m.mealType === 'EVENING_SNACK' || m.mealType === 'DINNER'),
    [dayMeals]
  );

  const daysArray = useMemo(() => {
    const count = plan?.durationDays || 7;
    return Array.from({ length: count }, (_, i) => i + 1);
  }, [plan?.durationDays]);

  const considerations = (plan?.ayurvedicConsiderations || {}) as Record<string, any>;

  const renderStandardMealCard = (meal: MealItem, idx: number) => {
    const foodImg = getFoodImage(meal.recipeTitle);
    const meta = MEAL_META[meal.mealType] || {
      label: meal.mealType,
      course: 'Daily Dish',
      time: 'Daily Ritual',
      icon: <Sparkles className="w-3.5 h-3.5 text-[#F3C74D]" />,
    };
    const ayurTags = parseAyurvedicTags(meal.ayurvedicProperties);

    return (
      <div
        key={`${meal.id || idx}-${meal.mealType}`}
        className="group bg-white border border-[#E6DFCE] hover:border-[#DFB052] rounded-[1.75rem] overflow-hidden shadow-[0_4px_20px_rgba(20,61,50,0.05)] hover:shadow-[0_18px_40px_rgba(20,61,50,0.12)] transition-all duration-300 flex flex-col justify-between"
      >
        <div>
          {/* Dish Photo Frame */}
          <div className="relative w-full h-56 sm:h-60 overflow-hidden bg-[#143D32]/10">
            <img
              src={foodImg}
              alt={meal.recipeTitle}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = '/images/moong_dal_khichdi.jpg';
              }}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A1F18]/90 via-[#0A1F18]/20 to-black/20 pointer-events-none" />

            {/* Top Floating Badges */}
            <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
              <span className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#0F2C22]/90 backdrop-blur-md text-white border border-[#DFB45E]/40 shadow-md">
                {meta.icon}
                <span>{meta.label}</span>
              </span>

              {selectedAllergies.length > 0 && (
                <span className="inline-flex items-center space-x-1 text-[10px] font-bold px-3 py-1 rounded-full bg-emerald-600/95 backdrop-blur-md text-white shadow-sm">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Allergy-Safe</span>
                </span>
              )}
            </div>

            {/* Bottom Photo Bar */}
            <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between text-white">
              <div>
                <span className="block text-[10px] uppercase tracking-widest text-[#F3C74D] font-bold">
                  {meta.course}
                </span>
                <div className="flex items-center space-x-1.5 text-xs font-medium text-white/95 mt-0.5">
                  <Clock className="w-3.5 h-3.5 text-[#F3C74D]" />
                  <span>{meta.time}</span>
                </div>
              </div>
              <span className="px-3.5 py-1 rounded-full bg-black/55 backdrop-blur-md border border-[#DFB45E]/40 text-xs font-bold text-[#F3C74D]">
                {Math.round(meal.calories)} kcal
              </span>
            </div>
          </div>

          {/* Culinary Card Body */}
          <div className="p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              {meal.suitableDosha && (
                <span className="inline-flex items-center space-x-1.5 text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#EEF4EE] text-[#143D32] border border-[#143D32]/15">
                  <Leaf className="w-3 h-3 text-[#2D734E]" />
                  <span>{meal.suitableDosha} Suitable</span>
                </span>
              )}

              <div className="flex items-center gap-1.5 text-[11px] font-bold">
                <span className="px-2.5 py-0.5 rounded-lg bg-[#EEF4EE] text-[#15803D]">
                  C {meal.carbs ?? 0}g
                </span>
                <span className="px-2.5 py-0.5 rounded-lg bg-[#FEF6E6] text-[#9E7124]">
                  P {meal.protein}g
                </span>
                <span className="px-2.5 py-0.5 rounded-lg bg-[#EDF4F0] text-[#2D734E]">
                  F {meal.fat ?? 0}g
                </span>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-serif font-bold text-[#143D32] leading-snug group-hover:text-[#1F5A4A] transition-colors">
                {meal.recipeTitle}
              </h3>
              <p className="text-xs sm:text-[13px] text-charcoal-muted leading-relaxed mt-1.5">
                {meal.recipeDescription}
              </p>
            </div>

            {meal.keyIngredients && meal.keyIngredients.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {meal.keyIngredients.map((ing) => (
                  <span
                    key={ing}
                    className="text-[11px] font-medium bg-[#FAF7F0] px-2.5 py-1 rounded-full border border-[#E6DFCE] text-charcoal"
                  >
                    {ing}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Parsed Rasa & Clinical Footer */}
        {(ayurTags.length > 0 || meal.whyRecommended) && (
          <div className="mx-6 mb-6 bg-gradient-to-br from-[#FAF6EC] to-[#F4EFE2] border border-[#E6DCC6] rounded-2xl p-4 space-y-2.5">
            {ayurTags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {ayurTags.map((tag) => (
                  <span
                    key={`${tag.label}-${tag.value}`}
                    className="inline-flex items-center space-x-1 text-[10.5px] bg-white/90 px-2.5 py-1 rounded-lg border border-[#E6DCC6] text-[#143D32]"
                  >
                    <span className="font-bold text-[#9E7124]">{tag.label}:</span>
                    <span className="font-semibold">{tag.value}</span>
                  </span>
                ))}
              </div>
            )}
            {meal.whyRecommended && (
              <p className="text-[11.5px] text-charcoal-muted italic leading-relaxed">
                “{meal.whyRecommended}”
              </p>
            )}
          </div>
        )}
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
                {formatDosha(primaryDosha)} &amp; {formatDosha(secondaryDosha)}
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
                    {formatDosha(secondaryDosha)}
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

      {/* 2. COMPACT EXECUTIVE PREFERENCES & ALLERGY RIBBON */}
      <div className="bg-gradient-to-r from-[#FAF6EC] via-white to-[#FAF6EC] rounded-3xl border border-[#E6DCC6] shadow-sm p-5 space-y-4 print:hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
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
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      active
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
                  className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                    active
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
            {/* 7-Day Header & Selector */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white rounded-3xl border border-[#EAE5D9] px-6 py-4 shadow-2xs">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-2xl bg-[#EEF4EE] flex items-center justify-center text-[#143D32] shrink-0">
                  <UtensilsCrossed className="w-5 h-5 text-[#C89438]" />
                </div>
                <div>
                  <h2 className="text-xl font-serif font-bold text-[#143D32]">
                    Day {activeDayIndex} Tasting Schedule
                  </h2>
                  <p className="text-xs text-charcoal-muted">
                    5 handcrafted Ayurvedic servings calibrated for {formatDosha(primaryDosha)} &amp; {formatDosha(secondaryDosha)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 bg-[#FAF8F5] p-1.5 rounded-2xl border border-[#E6DFCE] print:hidden">
                {daysArray.map((day) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setActiveDayIndex(day)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeDayIndex === day
                        ? 'bg-gradient-to-r from-[#143D32] to-[#1B4B3D] text-[#F3C74D] shadow-md ring-2 ring-[#DFB45E]/30'
                        : 'text-charcoal hover:bg-white hover:text-[#143D32]'
                    }`}
                  >
                    Day {day}
                  </button>
                ))}
              </div>
            </div>

            {/* Course 1: Morning Rituals (2-Column) */}
            {morningMeals.length > 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {morningMeals.map((meal, idx) => renderStandardMealCard(meal, idx))}
              </div>
            )}

            {/* Course 2: Centerpiece Feature Dish — Lunch (Full-Width Horizontal Split) */}
            {lunchMeal && (
              <div className="group bg-white border border-[#DFB45E]/60 hover:border-[#DFB052] rounded-[2rem] overflow-hidden shadow-[0_10px_36px_rgba(20,61,50,0.09)] hover:shadow-[0_20px_48px_rgba(20,61,50,0.14)] transition-all duration-300 flex flex-col lg:flex-row">
                {/* Large Culinary Photography Left Half */}
                <div className="relative w-full lg:w-[46%] min-h-[270px] lg:min-h-[340px] shrink-0 overflow-hidden bg-[#143D32]/10">
                  <img
                    src={getFoodImage(lunchMeal.recipeTitle)}
                    alt={lunchMeal.recipeTitle}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = '/images/moong_dal_khichdi.jpg';
                    }}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A1F18]/90 via-[#0A1F18]/20 to-black/20 pointer-events-none" />

                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                    <span className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#143D32]/95 backdrop-blur-md text-[#F3C74D] border border-[#DFB45E]/50 shadow-lg">
                      <Flame className="w-3.5 h-3.5 text-[#F3C74D]" />
                      <span>Signature Main Course • Lunch</span>
                    </span>

                    {selectedAllergies.length > 0 && (
                      <span className="inline-flex items-center space-x-1 text-[10px] font-bold px-3 py-1 rounded-full bg-emerald-600/95 backdrop-blur-md text-white shadow-sm">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Allergy-Safe</span>
                      </span>
                    )}
                  </div>

                  <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between text-white">
                    <div>
                      <span className="block text-[10px] uppercase tracking-widest text-[#F3C74D] font-bold">
                        Peak Digestive Jatharagni
                      </span>
                      <div className="flex items-center space-x-1.5 text-xs font-medium text-white mt-0.5">
                        <Clock className="w-3.5 h-3.5 text-[#F3C74D]" />
                        <span>12:30 – 1:30 PM</span>
                      </div>
                    </div>
                    <span className="px-4 py-1.5 rounded-full bg-black/55 backdrop-blur-md border border-[#DFB45E]/40 text-xs font-bold text-[#F3C74D]">
                      {Math.round(lunchMeal.calories)} kcal
                    </span>
                  </div>
                </div>

                {/* Gourmet Menu Editorial Right Half */}
                <div className="flex-1 p-6 sm:p-8 flex flex-col justify-between space-y-5 bg-gradient-to-br from-white via-[#FCFBF8] to-[#F8F3E8]">
                  <div className="space-y-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {lunchMeal.suitableDosha && (
                        <span className="inline-flex items-center space-x-1.5 text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#EEF4EE] text-[#143D32] border border-[#143D32]/15">
                          <Leaf className="w-3 h-3 text-[#2D734E]" />
                          <span>{lunchMeal.suitableDosha} Suitable</span>
                        </span>
                      )}

                      <div className="flex items-center gap-1.5 text-[11px] font-bold">
                        <span className="px-2.5 py-0.5 rounded-lg bg-[#EEF4EE] text-[#15803D]">
                          Carbs {lunchMeal.carbs ?? 0}g
                        </span>
                        <span className="px-2.5 py-0.5 rounded-lg bg-[#FEF6E6] text-[#9E7124]">
                          Prot {lunchMeal.protein}g
                        </span>
                        <span className="px-2.5 py-0.5 rounded-lg bg-[#EDF4F0] text-[#2D734E]">
                          Fat {lunchMeal.fat ?? 0}g
                        </span>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-2xl sm:text-[26px] font-serif font-bold text-[#143D32] leading-tight">
                        {lunchMeal.recipeTitle}
                      </h3>
                      <p className="text-xs sm:text-sm text-charcoal-muted leading-relaxed mt-2">
                        {lunchMeal.recipeDescription}
                      </p>
                    </div>

                    {lunchMeal.keyIngredients && lunchMeal.keyIngredients.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="text-[11px] font-bold text-[#143D32] mr-1">Ingredients:</span>
                        {lunchMeal.keyIngredients.map((ing) => (
                          <span
                            key={ing}
                            className="text-[11px] font-medium bg-white px-3 py-1 rounded-full border border-[#E6DFCE] text-charcoal shadow-2xs"
                          >
                            {ing}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Golden Hairline & Full Pathya Insight */}
                  <div className="bg-[#FAF5E9] border border-[#E6DCC6] rounded-2xl p-4 space-y-2.5">
                    {lunchMeal.ayurvedicProperties && (
                      <div className="flex flex-wrap gap-1.5">
                        {parseAyurvedicTags(lunchMeal.ayurvedicProperties).map((tag) => (
                          <span
                            key={`${tag.label}-${tag.value}`}
                            className="inline-flex items-center space-x-1 text-[11px] bg-white px-2.5 py-1 rounded-lg border border-[#E6DCC6] text-[#143D32]"
                          >
                            <span className="font-bold text-[#9E7124]">{tag.label}:</span>
                            <span className="font-semibold">{tag.value}</span>
                          </span>
                        ))}
                      </div>
                    )}
                    {lunchMeal.whyRecommended && (
                      <p className="text-xs text-charcoal-muted italic leading-relaxed">
                        “{lunchMeal.whyRecommended}”
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Course 3: Evening & Twilight Rituals (2-Column) */}
            {eveningMeals.length > 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {eveningMeals.map((meal, idx) => renderStandardMealCard(meal, idx))}
              </div>
            )}
          </div>

          {/* 4. AYURVEDIC GUIDANCE (DARK EMERALD SANCTUARY) & ALLERGEN SHIELD */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
            <div className="bg-gradient-to-br from-[#143D32] via-[#113329] to-[#0B211A] rounded-[1.75rem] border border-[#DFB45E]/35 shadow-xl p-6 sm:p-7 text-white space-y-5 relative overflow-hidden">
              <div className="absolute -bottom-16 -right-16 w-56 h-56 bg-[#DFB45E]/10 rounded-full blur-2xl pointer-events-none" />

              <div className="flex items-center justify-between pb-3.5 border-b border-white/15 relative z-10">
                <div className="flex items-center space-x-2.5">
                  <div className="w-9 h-9 rounded-full bg-[#DFB45E]/20 border border-[#DFB45E]/40 flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-[#F3C74D]" />
                  </div>
                  <h3 className="text-lg font-serif font-bold text-[#F3C74D]">
                    Dual-Dosha Ayurvedic Rituals
                  </h3>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#B8CCC1]">
                  Pathya Guide
                </span>
              </div>

              {considerations.dominantElements && (
                <div className="bg-black/25 backdrop-blur-sm rounded-2xl p-4 border border-white/10 text-xs space-y-1.5 relative z-10 text-[#DCE7DC]">
                  <div>
                    <strong className="text-[#F3C74D]">Dominant Elements:</strong> {considerations.dominantElements}
                  </div>
                  {considerations.recommendedVirya && (
                    <div>
                      <strong className="text-[#F3C74D]">Recommended Virya:</strong> {considerations.recommendedVirya}
                    </div>
                  )}
                  {Array.isArray(considerations.recommendedRasas) && (
                    <div>
                      <strong className="text-[#F3C74D]">Recommended Rasas:</strong> {considerations.recommendedRasas.join(', ')}
                    </div>
                  )}
                </div>
              )}

              <ul className="space-y-2.5 text-xs text-[#E8F0EC] relative z-10">
                {(plan.dietaryTips || []).map((tip, i) => (
                  <li key={i} className="flex items-start space-x-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#F3C74D] shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-gradient-to-br from-[#FFF9F6] to-[#FAF4EE] rounded-[1.75rem] border border-[#F0D6CA] shadow-sm p-6 sm:p-7 space-y-5">
              <div className="flex items-center justify-between pb-3.5 border-b border-[#F0D6CA]">
                <div className="flex items-center space-x-2.5">
                  <div className="w-9 h-9 rounded-full bg-[#FCECE6] border border-[#F2C3B1] flex items-center justify-center text-[#C85A32]">
                    <ShieldAlert className="w-4 h-4" />
                  </div>
                  <h3 className="text-lg font-serif font-bold text-[#9E3A1E]">
                    Allergens &amp; Foods to Limit
                  </h3>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#C85A32]">
                  Apathya Shield
                </span>
              </div>

              <ul className="space-y-3 text-xs text-charcoal">
                {(plan.foodsToLimit || []).map((item, i) => (
                  <li key={i} className="flex items-start space-x-2.5 bg-white/85 rounded-2xl p-3.5 border border-[#F2E2DA]">
                    <AlertTriangle className="w-4 h-4 text-[#C85A32] shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
