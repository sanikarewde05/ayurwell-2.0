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
  Coffee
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

const MEAL_META: Record<string, { label: string; time: string; icon: React.ReactNode }> = {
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
    label: 'Lunch • Peak Agni',
    time: '12:30 – 1:30 PM',
    icon: <Flame className="w-3.5 h-3.5 text-[#F3C74D]" />,
  },
  EVENING_SNACK: {
    label: 'Evening Snack',
    time: '4:30 – 5:00 PM',
    icon: <Sunset className="w-3.5 h-3.5 text-[#F3C74D]" />,
  },
  DINNER: {
    label: 'Dinner • Light',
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

  const daysArray = useMemo(() => {
    const count = plan?.durationDays || 7;
    return Array.from({ length: count }, (_, i) => i + 1);
  }, [plan?.durationDays]);

  const considerations = (plan?.ayurvedicConsiderations || {}) as Record<string, any>;

  return (
    <div className="space-y-8 pb-20 print:p-0">
      {/* Top Floating Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <button
          type="button"
          onClick={() => setActiveTab('dashboard')}
          className="inline-flex items-center space-x-2 text-xs font-bold text-[#143D32] hover:text-[#1B4B3D] bg-white/95 backdrop-blur-sm px-4 py-2.5 rounded-full border border-[#E6DFCE] shadow-xs hover:shadow-sm transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard Overview</span>
        </button>

        {plan && (
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center space-x-2 text-xs font-bold text-[#143D32] bg-white/95 hover:bg-[#FAF8F5] px-4 py-2.5 rounded-full border border-[#E6DFCE] shadow-xs hover:shadow-sm transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4 text-[#C89438]" />
            <span>Print Culinary Schedule</span>
          </button>
        )}
      </div>

      {/* 1. LUXURY BOTANICAL CULINARY HERO */}
      <div className="relative overflow-hidden rounded-[2rem] bg-[#0E2920] text-white shadow-2xl border border-[#DFB45E]/35">
        {/* Blended Right-Side Culinary Backdrop */}
        <img
          src="/images/wellness_hero_perfect.jpg"
          alt="Ayurvedic Kitchen"
          className="hidden md:block absolute right-0 top-0 h-full w-1/2 object-cover opacity-30 mix-blend-luminosity pointer-events-none select-none"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0E2920] via-[#13382C]/95 to-[#0E2920]/70 pointer-events-none" />
        <div className="absolute -top-24 -left-24 w-72 h-72 bg-[#DFB45E]/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 p-6 sm:p-9 lg:p-10 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="space-y-4 max-w-2xl">
            <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-[#DFB45E]/40 text-[11px] font-bold tracking-[0.16em] uppercase text-[#F3C74D]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Personalized Ahara Rituals</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-white leading-[1.15] tracking-tight">
              Your <span className="text-[#F3C74D]">{formatDosha(primaryDosha)}</span> &amp;{' '}
              <span className="text-[#E9D7A8]">{formatDosha(secondaryDosha)}</span> Culinary Menu
            </h1>

            <p className="text-xs sm:text-sm text-[#D5E3DC] leading-relaxed max-w-xl">
              Crafted from classical Tridosha Samhita principles to pacify your dominant constitution, harmonize your secondary Prakriti, and keep every meal free from your declared allergens.
            </p>
          </div>

          {/* Constitution Triad Glass Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3 gap-3 shrink-0">
            <div className="bg-black/35 backdrop-blur-md border border-[#DFB45E]/30 rounded-2xl px-4 py-3 min-w-[140px]">
              <span className="block text-[10px] uppercase tracking-widest text-[#B8CCC1] mb-1">Primary Dosha</span>
              <div className="flex items-center space-x-2">
                {getDoshaIcon(primaryDosha)}
                <span className="text-base font-serif font-bold text-[#F3C74D]">{formatDosha(primaryDosha)}</span>
              </div>
            </div>

            <div className="bg-black/35 backdrop-blur-md border border-white/15 rounded-2xl px-4 py-3 min-w-[140px]">
              <span className="block text-[10px] uppercase tracking-widest text-[#B8CCC1] mb-1">Secondary Dosha</span>
              <div className="flex items-center space-x-2">
                {getDoshaIcon(secondaryDosha)}
                <span className="text-base font-serif font-bold text-white">{formatDosha(secondaryDosha)}</span>
              </div>
            </div>

            <div className="bg-black/35 backdrop-blur-md border border-[#F7A386]/30 rounded-2xl px-4 py-3 min-w-[155px]">
              <span className="block text-[10px] uppercase tracking-widest text-[#B8CCC1] mb-1">Allergy Shield</span>
              <div className="flex items-center space-x-1.5">
                <ShieldAlert className="w-4 h-4 text-[#F7A386] shrink-0" />
                <span className="text-xs font-bold text-[#FFD1C1] truncate max-w-[130px]" title={selectedAllergies.join(', ')}>
                  {selectedAllergies.length > 0 ? selectedAllergies.join(', ') : 'No Restrictions'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. SLEEK DIET STYLE & ALLERGY GUARD TOOLBAR */}
      <div className="bg-gradient-to-br from-[#FAF8F5] to-white rounded-3xl border border-[#E6DFCE] shadow-sm p-5 sm:p-6 space-y-5 print:hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Diet Style Pill Segmented Control */}
          <div className="space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-charcoal-muted flex items-center space-x-1.5">
              <Leaf className="w-3.5 h-3.5 text-[#2D734E]" />
              <span>Culinary Preference</span>
            </span>
            <div className="flex flex-wrap gap-1.5 bg-[#F1ECE1] p-1 rounded-2xl border border-[#E4DEC9]">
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
                        ? 'bg-[#143D32] text-white shadow-sm'
                        : 'text-charcoal hover:bg-white/80'
                    }`}
                  >
                    {pref}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Update Button */}
          <button
            type="button"
            onClick={() => generateDoshaPlan()}
            disabled={loading}
            className="self-start lg:self-end px-6 py-3 rounded-full bg-gradient-to-r from-[#F3C74D] to-[#DFB052] hover:from-[#F8D46B] hover:to-[#E5BC64] text-[#143D32] font-bold text-xs sm:text-sm shadow-md hover:shadow-lg flex items-center space-x-2 transition-all cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 text-[#143D32] ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Refreshing Menu...' : 'Apply Filters & Refresh Menu'}</span>
          </button>
        </div>

        {/* Allergies Strip */}
        <div className="pt-4 border-t border-[#EAE5D9] flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center space-x-1.5 text-xs font-bold text-[#9E3A1E] mr-1">
              <ShieldAlert className="w-4 h-4 text-[#C85A32]" />
              <span>Exclude Allergens:</span>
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
              className="px-3.5 py-1.5 text-xs bg-white border border-[#E6DFCE] rounded-full focus:outline-none focus:border-[#143D32] w-48 sm:w-56"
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

      {/* 3. CULINARY BENTO SHOWCASE (7-DAY MENU WITH RICH FOOD PHOTOGRAPHY) */}
      {plan && (
        <>
          <div className="space-y-5">
            {/* Day Selector Ribbon */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white rounded-3xl border border-[#EAE5D9] p-4 sm:p-5 shadow-2xs">
              <div>
                <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#143D32]">
                  Day {activeDayIndex} Ayurvedic Meal Menu
                </h2>
                <p className="text-xs text-charcoal-muted">
                  5 balanced daily servings calibrated for {formatDosha(primaryDosha)} &amp; {formatDosha(secondaryDosha)}
                </p>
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

            {/* Bento Culinary Cards Grid: Lunch spans wider as Hero Dish, others form lush visual grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-5">
              {dayMeals.map((meal, idx) => {
                const foodImg = getFoodImage(meal.recipeTitle);
                const meta = MEAL_META[meal.mealType] || {
                  label: meal.mealType,
                  time: 'Daily Ritual',
                  icon: <Sparkles className="w-3.5 h-3.5 text-[#F3C74D]" />,
                };
                // Top 2 cards span 3 cols each (50/50), remaining 3 span 2 cols each (33/33/33) for a balanced editorial grid!
                const colSpanClass = idx < 2 ? 'lg:col-span-3' : 'lg:col-span-2';
                const imageHeightClass = idx < 2 ? 'h-56 sm:h-64' : 'h-48 sm:h-52';

                return (
                  <div
                    key={`${meal.id || idx}-${meal.mealType}`}
                    className={`${colSpanClass} group bg-white border border-[#E6DFCE] hover:border-[#DFB052] rounded-3xl overflow-hidden shadow-xs hover:shadow-[0_16px_38px_rgba(20,61,50,0.12)] transition-all duration-300 flex flex-col justify-between`}
                  >
                    <div>
                      {/* Food Photograph Header */}
                      <div className={`relative w-full ${imageHeightClass} overflow-hidden bg-[#143D32]/10`}>
                        <img
                          src={foodImg}
                          alt={meal.recipeTitle}
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = '/images/moong_dal_khichdi.jpg';
                          }}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0B211A]/85 via-[#0B211A]/20 to-black/25 pointer-events-none" />

                        {/* Top Bar: Meal Time Pill & Allergy Safe Badge */}
                        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#143D32]/90 backdrop-blur-md text-white border border-[#DFB45E]/40 shadow-md">
                            {meta.icon}
                            <span>{meta.label}</span>
                          </span>

                          {selectedAllergies.length > 0 && (
                            <span className="inline-flex items-center space-x-1 text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-600/95 backdrop-blur-md text-white shadow-sm">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Allergy-Safe</span>
                            </span>
                          )}
                        </div>

                        {/* Bottom Image Overlay: Serving Time & Calories */}
                        <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between text-white">
                          <div className="flex items-center space-x-1.5 text-[11px] font-medium text-[#EFE6D2]">
                            <Clock className="w-3.5 h-3.5 text-[#F3C74D]" />
                            <span>{meta.time}</span>
                          </div>
                          <span className="px-3 py-1 rounded-full bg-black/55 backdrop-blur-md border border-white/20 text-xs font-bold text-[#F3C74D]">
                            {Math.round(meal.calories)} kcal
                          </span>
                        </div>
                      </div>

                      {/* Culinary Content */}
                      <div className="p-5 space-y-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          {meal.suitableDosha && (
                            <span className="inline-flex items-center space-x-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#EEF4EE] text-[#143D32] border border-[#143D32]/15">
                              <Leaf className="w-3 h-3 text-[#2D734E]" />
                              <span>{meal.suitableDosha} Suitable</span>
                            </span>
                          )}

                          <div className="flex items-center gap-1.5 text-[10.5px] font-bold">
                            <span className="px-2 py-0.5 rounded-md bg-[#EEF4EE] text-[#15803D]">
                              C {meal.carbs ?? 0}g
                            </span>
                            <span className="px-2 py-0.5 rounded-md bg-[#FEF6E6] text-[#9E7124]">
                              P {meal.protein}g
                            </span>
                            <span className="px-2 py-0.5 rounded-md bg-[#EDF4F0] text-[#2D734E]">
                              F {meal.fat ?? 0}g
                            </span>
                          </div>
                        </div>

                        <div>
                          <h3 className="text-lg font-serif font-bold text-[#143D32] leading-snug group-hover:text-[#1F5A4A] transition-colors">
                            {meal.recipeTitle}
                          </h3>
                          <p className="text-xs text-charcoal-muted leading-relaxed mt-1.5">
                            {meal.recipeDescription}
                          </p>
                        </div>

                        {/* Key Ingredients */}
                        {meal.keyIngredients && meal.keyIngredients.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-0.5">
                            {meal.keyIngredients.map((ing) => (
                              <span
                                key={ing}
                                className="text-[10.5px] font-medium bg-[#FAF8F5] px-2.5 py-0.5 rounded-full border border-[#E6DFCE] text-charcoal"
                              >
                                {ing}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Footer Ayurvedic Properties & Rationale */}
                    {(meal.ayurvedicProperties || meal.whyRecommended) && (
                      <div className="mx-5 mb-5 bg-[#FAF6EC] border border-[#EAE0C8] rounded-2xl px-3.5 py-2.5 space-y-1 text-[11px]">
                        {meal.ayurvedicProperties && (
                          <div className="flex items-center space-x-1.5 text-[#143D32] font-bold">
                            <Flame className="w-3.5 h-3.5 text-[#C89438] shrink-0" />
                            <span className="line-clamp-1" title={meal.ayurvedicProperties}>
                              {meal.ayurvedicProperties}
                            </span>
                          </div>
                        )}
                        {meal.whyRecommended && (
                          <p className="text-charcoal-muted italic leading-relaxed line-clamp-2" title={meal.whyRecommended}>
                            {meal.whyRecommended}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 4. AYURVEDIC GUIDANCE (DARK EMERALD LUXURY) & ALLERGEN PRECAUTIONS */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-gradient-to-br from-[#143D32] via-[#12352B] to-[#0B211A] rounded-3xl border border-[#DFB45E]/35 shadow-xl p-6 sm:p-7 text-white space-y-5 relative overflow-hidden">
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

            <div className="bg-gradient-to-br from-[#FFF9F6] to-[#FAF4EE] rounded-3xl border border-[#F0D6CA] shadow-sm p-6 sm:p-7 space-y-5">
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
                  <li key={i} className="flex items-start space-x-2.5 bg-white/80 rounded-2xl p-3 border border-[#F2E2DA]">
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
