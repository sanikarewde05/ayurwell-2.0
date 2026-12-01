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
  UtensilsCrossed,
  Sparkles,
  Flame,
  RefreshCw,
  Printer,
  CheckCircle2,
  Plus,
  X,
  Clock,
  AlertTriangle
} from 'lucide-react';

interface DoshaDietPlanPageProps {
  setActiveTab: (tab: string) => void;
}

const COMMON_ALLERGIES = ['Dairy/Lactose', 'Gluten', 'Peanuts', 'Tree Nuts', 'Soy', 'Sesame'];

const formatDosha = (val: string | null | undefined) => {
  if (!val) return 'Not Set';
  return String(val)
    .toLowerCase()
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join('-');
};

const MEAL_LABELS: Record<string, string> = {
  BREAKFAST: 'Breakfast',
  MID_MORNING: 'Mid-Morning',
  LUNCH: 'Lunch',
  EVENING_SNACK: 'Evening Snack',
  DINNER: 'Dinner',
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

  const generateDoshaPlan = async (overrideAllergies?: string[]) => {
    setLoading(true);
    setError(null);
    const allergiesToUse = overrideAllergies ?? selectedAllergies;

    try {
      const res = await axiosClient.post('/diet/generate', {
        primaryDosha,
        secondaryDosha: secondaryDosha || undefined,
        allergies: allergiesToUse,
        targetDisease: profile?.targetDiseaseCondition || 'General Digestive Health',
        season: 'VASANTA',
        dietaryPreference,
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

  // On mount, if no plan is loaded yet, generate based on primaryDosha, secondaryDosha & allergies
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
    <div className="space-y-7 pb-16 print:p-0">
      {/* Top Back Link */}
      <div className="flex items-center justify-between print:hidden">
        <button
          type="button"
          onClick={() => setActiveTab('dashboard')}
          className="inline-flex items-center space-x-2 text-xs font-bold text-forest hover:text-forest-light bg-white px-4 py-2 rounded-full border border-ivory-dark shadow-xs transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard Overview</span>
        </button>

        {plan && (
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center space-x-2 text-xs font-bold text-charcoal bg-white hover:bg-ivory px-4 py-2 rounded-full border border-ivory-dark shadow-xs transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4 text-forest" />
            <span>Print Plan</span>
          </button>
        )}
      </div>

      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#143D32] via-[#1B4B3D] to-[#0D2A22] text-white p-6 sm:p-8 shadow-xl border border-[#DFB45E]/30">
        <div className="absolute -top-20 -right-20 w-72 h-72 bg-[#DFB45E]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-md px-3.5 py-1 rounded-full border border-[#DFB45E]/40 text-[11px] font-bold tracking-wider uppercase text-[#F3C74D]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Dual-Dosha &amp; Allergy-Safe Pathya Ahara</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white leading-tight">
              Your {formatDosha(primaryDosha)} &amp; {formatDosha(secondaryDosha)} Diet Plan
            </h1>
            <p className="text-xs sm:text-sm text-[#DCE7DC] leading-relaxed">
              Curated dynamically around your Primary Dosha (<strong className="text-[#F3C74D]">{formatDosha(primaryDosha)}</strong>), Secondary Dosha (<strong className="text-[#F3C74D]">{formatDosha(secondaryDosha)}</strong>), and food sensitivity exclusions.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 lg:justify-end">
            <div className="bg-black/30 backdrop-blur-md border border-white/15 rounded-2xl px-4 py-2.5">
              <span className="block text-[10px] uppercase tracking-wider text-[#B8CCC1]">Primary Dosha</span>
              <span className="text-sm font-serif font-bold text-[#F3C74D]">{formatDosha(primaryDosha)}</span>
            </div>
            <div className="bg-black/30 backdrop-blur-md border border-white/15 rounded-2xl px-4 py-2.5">
              <span className="block text-[10px] uppercase tracking-wider text-[#B8CCC1]">Secondary Dosha</span>
              <span className="text-sm font-serif font-bold text-white">{formatDosha(secondaryDosha)}</span>
            </div>
            <div className="bg-black/30 backdrop-blur-md border border-white/15 rounded-2xl px-4 py-2.5">
              <span className="block text-[10px] uppercase tracking-wider text-[#B8CCC1]">Allergies Excluded</span>
              <span className="text-sm font-serif font-bold text-[#F7A386]">
                {selectedAllergies.length > 0 ? selectedAllergies.join(', ') : 'None'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Controls: Adjust Dosha, Secondary Dosha & Allergies */}
      <div className="bg-white rounded-3xl border border-ivory-dark shadow-ayur p-6 space-y-5 print:hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-ivory-dark pb-3">
          <div className="flex items-center space-x-2">
            <Leaf className="w-4 h-4 text-forest" />
            <h2 className="text-base font-serif font-bold text-forest">Customize Dosha &amp; Allergy Parameters</h2>
          </div>
          <span className="text-[11px] text-charcoal-muted">Changes filter meals and regenerate your 7-day plan</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-charcoal">Primary Dosha (Assessed)</label>
            <div className="w-full px-3.5 py-2.5 rounded-xl border border-ivory-dark bg-ivory text-xs font-bold text-forest flex items-center justify-between">
              <span>{formatDosha(primaryDosha)}</span>
              <span className="text-[10px] font-semibold text-sage bg-sage-light px-2 py-0.5 rounded-full">Quiz Result</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-charcoal">Secondary Dosha (Assessed)</label>
            <div className="w-full px-3.5 py-2.5 rounded-xl border border-ivory-dark bg-ivory text-xs font-bold text-[#9E7124] flex items-center justify-between">
              <span>{secondaryDosha ? formatDosha(secondaryDosha) : 'Balanced'}</span>
              <span className="text-[10px] font-semibold text-sage bg-sage-light px-2 py-0.5 rounded-full">Quiz Result</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-charcoal">Diet Preference</label>
            <select
              value={dietaryPreference}
              onChange={(e) => setDietaryPreference(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-ivory-dark bg-ivory text-xs font-semibold text-forest focus:outline-none focus:border-forest"
            >
              <option value="Vegetarian">Vegetarian</option>
              <option value="Vegan">Vegan</option>
              <option value="Eggetarian">Eggetarian</option>
              <option value="Non-Vegetarian">Non-Vegetarian</option>
            </select>
          </div>
        </div>

        {/* Allergies Section */}
        <div className="space-y-2.5 pt-2 border-t border-ivory-dark">
          <div className="flex items-center space-x-2">
            <ShieldAlert className="w-4 h-4 text-[#C85A32]" />
            <label className="text-xs font-bold text-charcoal">Excluded Food Allergies &amp; Sensitivities</label>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {COMMON_ALLERGIES.map((allergy) => {
              const active = selectedAllergies.includes(allergy);
              return (
                <button
                  key={allergy}
                  type="button"
                  onClick={() => toggleAllergy(allergy)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#C85A32] text-white border-[#C85A32] shadow-xs'
                      : 'bg-ivory text-charcoal border-ivory-dark hover:bg-white'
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
                  className="px-3 py-1.5 rounded-full text-xs font-semibold bg-[#C85A32] text-white border border-[#C85A32] flex items-center space-x-1 cursor-pointer"
                >
                  <span>{custom}</span>
                  <X className="w-3 h-3" />
                </button>
              ))}

            <div className="flex items-center space-x-1.5">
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
                className="px-3 py-1.5 text-xs bg-ivory border border-ivory-dark rounded-xl focus:outline-none focus:border-forest"
              />
              <button
                type="button"
                onClick={handleAddCustomAllergy}
                className="px-3 py-1.5 bg-[#EEF4EE] hover:bg-[#E2ECE2] text-forest rounded-xl text-xs font-bold flex items-center space-x-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={() => generateDoshaPlan()}
            disabled={loading}
            className="px-6 py-3 rounded-full bg-gradient-to-r from-[#143D32] to-[#1B4B3D] hover:from-[#1B4B3D] hover:to-[#245E4D] text-white font-bold text-xs sm:text-sm shadow-md flex items-center space-x-2 cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 text-[#F3C74D] ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Updating Diet Plan...' : 'Update & Regenerate Diet Plan'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-5 py-3.5 rounded-2xl text-xs font-semibold flex items-center space-x-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Plan Content */}
      {plan && (
        <>
          {/* 7-Day Selector & Food Cards */}
          <div className="bg-white rounded-3xl border border-[#EAE5D9] shadow-[0_8px_30px_rgba(20,61,50,0.06)] p-5 sm:p-7 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#EAE5D9] pb-5">
              <div className="space-y-1">
                <div className="inline-flex items-center space-x-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9E7124]">
                  <Sparkles className="w-3.5 h-3.5 text-[#DFB052]" />
                  <span>Daily Culinary Schedule</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#143D32] flex items-center space-x-2">
                  <UtensilsCrossed className="w-5 h-5 text-[#DFB052] shrink-0" />
                  <span>{plan.planName}</span>
                </h2>
                <p className="text-xs text-charcoal-muted">
                  Prioritized for <strong className="text-[#143D32]">{formatDosha(primaryDosha)}</strong> (primary) and{' '}
                  <strong className="text-[#143D32]">{secondaryDosha ? formatDosha(secondaryDosha) : 'Balanced'}</strong> (secondary)
                  {selectedAllergies.length > 0 ? ` • Excludes ${selectedAllergies.join(', ')}` : ''}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5 bg-[#FAF8F5] p-1.5 rounded-2xl border border-[#EAE5D9] print:hidden">
                {daysArray.map((day) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setActiveDayIndex(day)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeDayIndex === day
                        ? 'bg-gradient-to-r from-[#143D32] to-[#1B4B3D] text-white shadow-md ring-2 ring-[#DFB45E]/40'
                        : 'text-charcoal hover:bg-white hover:text-forest'
                    }`}
                  >
                    Day {day}
                  </button>
                ))}
              </div>
            </div>

            {/* Day Meals Cards with Photorealistic Food Imagery */}
            <div className="space-y-5">
              {dayMeals.map((meal, idx) => {
                const foodImg = getFoodImage(meal.recipeTitle);
                return (
                  <div
                    key={`${meal.id || idx}-${meal.mealType}`}
                    className="group bg-gradient-to-br from-[#FAF8F5] via-white to-[#F7F3EA] border border-[#E6DFCE] hover:border-[#DFB052] rounded-3xl overflow-hidden shadow-xs hover:shadow-[0_12px_32px_rgba(20,61,50,0.09)] transition-all duration-300 flex flex-col md:flex-row"
                  >
                    {/* Food Image Showcase Frame */}
                    <div className="relative w-full md:w-64 lg:w-72 h-52 md:h-auto shrink-0 overflow-hidden bg-[#143D32]/10">
                      <img
                        src={foodImg}
                        alt={meal.recipeTitle}
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = '/images/moong_dal_khichdi.jpg';
                        }}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent pointer-events-none" />

                      {/* Top-Left Meal Slot Pill */}
                      <div className="absolute top-3.5 left-3.5">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#143D32]/90 backdrop-blur-md text-[#F3C74D] border border-[#DFB45E]/40 shadow-md">
                          {MEAL_LABELS[meal.mealType] || meal.mealType}
                        </span>
                      </div>

                      {/* Bottom-Left Calorie Badge */}
                      <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between text-white">
                        <div className="bg-black/50 backdrop-blur-md border border-white/20 rounded-xl px-3 py-1">
                          <span className="text-xs font-bold text-white">{Math.round(meal.calories)} kcal</span>
                        </div>
                        {selectedAllergies.length > 0 && (
                          <span className="inline-flex items-center space-x-1 text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-600/90 backdrop-blur-md text-white shadow-sm">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Allergy-Safe</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Meal Culinary & Ayurvedic Details */}
                    <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between space-y-4">
                      <div className="space-y-2.5">
                        {/* Badges & Macro Pills */}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            {meal.suitableDosha && (
                              <span className="inline-flex items-center space-x-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#EEF4EE] text-[#143D32] border border-[#143D32]/15">
                                <Leaf className="w-3 h-3 text-[#2D734E]" />
                                <span>{meal.suitableDosha} Suitable</span>
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                            <span className="px-2 py-0.5 rounded-lg bg-[#EEF4EE] text-[#15803D]">
                              Carbs {meal.carbs ?? 0}g
                            </span>
                            <span className="px-2 py-0.5 rounded-lg bg-[#FEF6E6] text-[#9E7124]">
                              Prot {meal.protein}g
                            </span>
                            <span className="px-2 py-0.5 rounded-lg bg-[#EDF4F0] text-[#2D734E]">
                              Fat {meal.fat ?? 0}g
                            </span>
                          </div>
                        </div>

                        {/* Recipe Title & Description */}
                        <div>
                          <h3 className="text-lg sm:text-xl font-serif font-bold text-[#143D32] leading-snug group-hover:text-[#1B4B3D] transition-colors">
                            {meal.recipeTitle}
                          </h3>
                          <p className="text-xs sm:text-[13px] text-charcoal-muted leading-relaxed mt-1">
                            {meal.recipeDescription}
                          </p>
                        </div>

                        {/* Key Ingredients Pills */}
                        {meal.keyIngredients && meal.keyIngredients.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5 pt-1">
                            <span className="text-[11px] font-bold text-[#143D32] mr-0.5">Ingredients:</span>
                            {meal.keyIngredients.map((ing) => (
                              <span
                                key={ing}
                                className="text-[11px] bg-white px-2.5 py-0.5 rounded-full border border-[#E6DFCE] text-charcoal shadow-2xs"
                              >
                                {ing}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Ayurvedic Properties & Clinical Rationale Bar */}
                      {(meal.ayurvedicProperties || meal.whyRecommended) && (
                        <div className="bg-[#F4EFE4]/75 border border-[#E6DCC6] rounded-2xl px-4 py-3 space-y-1 text-[11px]">
                          {meal.ayurvedicProperties && (
                            <div className="flex items-center space-x-1.5 text-[#143D32] font-bold">
                              <Flame className="w-3.5 h-3.5 text-[#C89438] shrink-0" />
                              <span>{meal.ayurvedicProperties}</span>
                            </div>
                          )}
                          {meal.whyRecommended && (
                            <p className="text-charcoal-muted italic leading-relaxed">{meal.whyRecommended}</p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Ayurvedic Considerations, Tips & Allergen / Foods to Limit */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-gradient-to-br from-[#FAF8F5] to-white rounded-3xl border border-[#E6DFCE] shadow-sm p-6 space-y-4">
              <div className="flex items-center space-x-2.5 pb-3 border-b border-[#EAE5D9]">
                <div className="w-8 h-8 rounded-full bg-[#EEF4EE] flex items-center justify-center text-[#143D32]">
                  <Clock className="w-4 h-4 text-[#C89438]" />
                </div>
                <h3 className="text-base font-serif font-bold text-[#143D32]">
                  Dual-Dosha Ayurvedic Guidance
                </h3>
              </div>

              {considerations.dominantElements && (
                <div className="bg-[#EEF4EE]/60 rounded-2xl p-4 border border-[#143D32]/10 text-xs space-y-1.5">
                  <div>
                    <strong className="text-[#143D32]">Dominant Elements:</strong> {considerations.dominantElements}
                  </div>
                  {considerations.recommendedVirya && (
                    <div>
                      <strong className="text-[#143D32]">Recommended Virya:</strong> {considerations.recommendedVirya}
                    </div>
                  )}
                  {Array.isArray(considerations.recommendedRasas) && (
                    <div>
                      <strong className="text-[#143D32]">Recommended Rasas:</strong> {considerations.recommendedRasas.join(', ')}
                    </div>
                  )}
                </div>
              )}

              <ul className="space-y-2.5 text-xs text-charcoal">
                {(plan.dietaryTips || []).map((tip, i) => (
                  <li key={i} className="flex items-start space-x-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#2D734E] shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-gradient-to-br from-[#FFF9F6] to-white rounded-3xl border border-[#F2DCD2] shadow-sm p-6 space-y-4">
              <div className="flex items-center space-x-2.5 pb-3 border-b border-[#F2DCD2]">
                <div className="w-8 h-8 rounded-full bg-[#FCECE6] flex items-center justify-center text-[#C85A32]">
                  <ShieldAlert className="w-4 h-4" />
                </div>
                <h3 className="text-base font-serif font-bold text-[#9E3A1E]">
                  Allergens &amp; Foods to Limit
                </h3>
              </div>
              <ul className="space-y-2.5 text-xs text-charcoal">
                {(plan.foodsToLimit || []).map((item, i) => (
                  <li key={i} className="flex items-start space-x-2.5">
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
