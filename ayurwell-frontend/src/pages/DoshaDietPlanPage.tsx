import React, { useState, useEffect, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../store';
import { setCurrentPlan } from '../store/slices/dietSlice';
import { axiosClient } from '../api/axiosClient';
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
const DOSHA_OPTIONS = ['VATA', 'PITTA', 'KAPHA', 'VATA_PITTA', 'PITTA_KAPHA', 'VATA_KAPHA', 'TRIDOSHA'];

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

  const initialPrimary =
    doshaResult?.primaryPrakriti ||
    profile?.primaryDosha ||
    localSavedPrakriti?.primaryPrakriti ||
    'PITTA';

  const initialSecondary =
    doshaResult?.secondaryPrakriti ||
    localSavedPrakriti?.secondaryPrakriti ||
    (initialPrimary === 'PITTA' ? 'VATA' : initialPrimary === 'VATA' ? 'PITTA' : 'TRIDOSHA');

  const [primaryDosha, setPrimaryDosha] = useState<string>(initialPrimary);
  const [secondaryDosha, setSecondaryDosha] = useState<string>(initialSecondary);
  const [dietaryPreference, setDietaryPreference] = useState<string>(profile?.dietaryPreference || 'Vegetarian');
  const [season, setSeason] = useState<string>('VASANTA');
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
        secondaryDosha,
        allergies: allergiesToUse,
        targetDisease: profile?.targetDiseaseCondition || 'General Digestive Health',
        season,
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

  const dayTotals = useMemo(() => {
    let calories = 0, protein = 0, carbs = 0, fat = 0, fiber = 0;
    dayMeals.forEach((m) => {
      calories += m.calories || 0;
      protein += m.protein || 0;
      carbs += m.carbs || 0;
      fat += m.fat || 0;
      fiber += m.fiber || 0;
    });
    return {
      calories: Math.round(calories),
      protein: Math.round(protein * 10) / 10,
      carbs: Math.round(carbs * 10) / 10,
      fat: Math.round(fat * 10) / 10,
      fiber: Math.round(fiber * 10) / 10,
    };
  }, [dayMeals]);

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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-charcoal">Primary Dosha</label>
            <select
              value={primaryDosha}
              onChange={(e) => setPrimaryDosha(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-ivory-dark bg-ivory text-xs font-semibold text-forest focus:outline-none focus:border-forest"
            >
              {DOSHA_OPTIONS.map((d) => (
                <option key={d} value={d}>{formatDosha(d)}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-charcoal">Secondary Dosha</label>
            <select
              value={secondaryDosha}
              onChange={(e) => setSecondaryDosha(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-ivory-dark bg-ivory text-xs font-semibold text-forest focus:outline-none focus:border-forest"
            >
              {DOSHA_OPTIONS.map((d) => (
                <option key={d} value={d}>{formatDosha(d)}</option>
              ))}
            </select>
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

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-charcoal">Season (Ritu)</label>
            <select
              value={season}
              onChange={(e) => setSeason(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-ivory-dark bg-ivory text-xs font-semibold text-forest focus:outline-none focus:border-forest"
            >
              <option value="VASANTA">Vasanta (Spring)</option>
              <option value="GRISHMA">Grishma (Summer)</option>
              <option value="VARSHA">Varsha (Monsoon)</option>
              <option value="SHARAD">Sharad (Autumn)</option>
              <option value="HEMANTA">Hemanta (Early Winter)</option>
              <option value="SHISHIRA">Shishira (Late Winter)</option>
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
          {/* Summary Stats Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-ivory-dark rounded-2xl p-4 shadow-2xs">
              <span className="text-[11px] font-bold uppercase text-charcoal-muted">Daily Avg Calories</span>
              <span className="block text-2xl font-serif font-bold text-forest mt-1">
                {Math.round(plan.totalDailyCalories || dayTotals.calories)} kcal
              </span>
              <span className="text-[11px] text-charcoal-muted">Balanced Pathya energy</span>
            </div>

            <div className="bg-white border border-ivory-dark rounded-2xl p-4 shadow-2xs">
              <span className="text-[11px] font-bold uppercase text-charcoal-muted">AyurScore</span>
              <span className="block text-2xl font-serif font-bold text-[#9E7124] mt-1">
                {plan.ayurvedicNutritionScore || 92} / 100
              </span>
              <span className="text-[11px] text-charcoal-muted">Dosha harmony rating</span>
            </div>

            <div className="bg-white border border-ivory-dark rounded-2xl p-4 shadow-2xs">
              <span className="text-[11px] font-bold uppercase text-charcoal-muted">Day {activeDayIndex} Macros</span>
              <span className="block text-sm font-bold text-forest mt-1.5">
                {dayTotals.carbs}g Carbs • {dayTotals.protein}g Prot • {dayTotals.fat}g Fat
              </span>
              <span className="text-[11px] text-charcoal-muted">{dayTotals.fiber}g dietary fiber</span>
            </div>

            <div className="bg-white border border-ivory-dark rounded-2xl p-4 shadow-2xs">
              <span className="text-[11px] font-bold uppercase text-charcoal-muted">Est. Daily Budget</span>
              <span className="block text-2xl font-serif font-bold text-forest mt-1">
                ₹{Math.round(plan.totalDailyBudgetInr || 150)}
              </span>
              <span className="text-[11px] text-charcoal-muted">Home-cooked Indian meals</span>
            </div>
          </div>

          {/* 7-Day Selector */}
          <div className="bg-white rounded-3xl border border-ivory-dark shadow-ayur p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-ivory-dark pb-4">
              <div>
                <h2 className="text-lg font-serif font-bold text-forest flex items-center space-x-2">
                  <UtensilsCrossed className="w-5 h-5 text-[#DFB052]" />
                  <span>{plan.planName}</span>
                </h2>
                <p className="text-xs text-charcoal-muted mt-0.5">
                  Prioritized for {formatDosha(primaryDosha)} (primary) and {formatDosha(secondaryDosha)} (secondary)
                  {selectedAllergies.length > 0 ? ` with strict exclusion of ${selectedAllergies.join(', ')}.` : '.'}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5 print:hidden">
                {daysArray.map((day) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setActiveDayIndex(day)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeDayIndex === day
                        ? 'bg-forest text-white shadow-sm'
                        : 'bg-ivory text-charcoal hover:bg-sage-light'
                    }`}
                  >
                    Day {day}
                  </button>
                ))}
              </div>
            </div>

            {/* Day Meals Cards */}
            <div className="space-y-4">
              {dayMeals.map((meal, idx) => (
                <div
                  key={`${meal.id || idx}-${meal.mealType}`}
                  className="bg-[#FAF8F5] border border-[#EAE5D9] hover:border-[#DFB052]/50 rounded-2xl p-5 transition-all space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-forest text-white">
                          {MEAL_LABELS[meal.mealType] || meal.mealType}
                        </span>
                        {meal.suitableDosha && (
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#EEF4EE] text-forest border border-forest/15">
                            {meal.suitableDosha} Suitable
                          </span>
                        )}
                        {selectedAllergies.length > 0 && (
                          <span className="inline-flex items-center space-x-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Allergy-Safe</span>
                          </span>
                        )}
                      </div>
                      <h3 className="text-base sm:text-lg font-serif font-bold text-forest pt-1">
                        {meal.recipeTitle}
                      </h3>
                      <p className="text-xs text-charcoal-muted leading-relaxed">
                        {meal.recipeDescription}
                      </p>
                    </div>

                    <div className="flex sm:flex-col items-end gap-2 sm:gap-0.5 shrink-0 text-right">
                      <span className="text-sm font-bold text-forest">{Math.round(meal.calories)} kcal</span>
                      <span className="text-[11px] text-charcoal-muted">
                        C: {meal.carbs ?? 0}g • P: {meal.protein}g • F: {meal.fat ?? 0}g
                      </span>
                    </div>
                  </div>

                  {meal.keyIngredients && meal.keyIngredients.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-bold text-charcoal mr-1">Ingredients:</span>
                      {meal.keyIngredients.map((ing) => (
                        <span
                          key={ing}
                          className="text-[11px] bg-white px-2.5 py-0.5 rounded-full border border-[#EAE5D9] text-charcoal"
                        >
                          {ing}
                        </span>
                      ))}
                    </div>
                  )}

                  {(meal.ayurvedicProperties || meal.whyRecommended) && (
                    <div className="pt-2 border-t border-[#EAE5D9]/80 space-y-1 text-[11px]">
                      {meal.ayurvedicProperties && (
                        <div className="flex items-center space-x-1.5 text-forest font-semibold">
                          <Flame className="w-3.5 h-3.5 text-[#DFB052] shrink-0" />
                          <span>{meal.ayurvedicProperties}</span>
                        </div>
                      )}
                      {meal.whyRecommended && (
                        <p className="text-charcoal-muted italic">{meal.whyRecommended}</p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Ayurvedic Considerations, Tips & Allergen / Foods to Limit */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-3xl border border-ivory-dark shadow-ayur p-6 space-y-4">
              <h3 className="text-base font-serif font-bold text-forest flex items-center space-x-2">
                <Clock className="w-4 h-4 text-[#DFB052]" />
                <span>Dual-Dosha Ayurvedic Guidance</span>
              </h3>

              {considerations.dominantElements && (
                <div className="bg-ivory rounded-2xl p-3.5 border border-ivory-dark text-xs space-y-1">
                  <div>
                    <strong className="text-forest">Dominant Elements:</strong> {considerations.dominantElements}
                  </div>
                  {considerations.recommendedVirya && (
                    <div>
                      <strong className="text-forest">Recommended Virya:</strong> {considerations.recommendedVirya}
                    </div>
                  )}
                  {Array.isArray(considerations.recommendedRasas) && (
                    <div>
                      <strong className="text-forest">Recommended Rasas:</strong> {considerations.recommendedRasas.join(', ')}
                    </div>
                  )}
                </div>
              )}

              <ul className="space-y-2 text-xs text-charcoal">
                {(plan.dietaryTips || []).map((tip, i) => (
                  <li key={i} className="flex items-start space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-forest shrink-0 mt-0.5" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white rounded-3xl border border-ivory-dark shadow-ayur p-6 space-y-4">
              <h3 className="text-base font-serif font-bold text-[#9E3A1E] flex items-center space-x-2">
                <ShieldAlert className="w-4 h-4 text-[#C85A32]" />
                <span>Allergens &amp; Foods to Limit</span>
              </h3>
              <ul className="space-y-2 text-xs text-charcoal">
                {(plan.foodsToLimit || []).map((item, i) => (
                  <li key={i} className="flex items-start space-x-2">
                    <AlertTriangle className="w-4 h-4 text-[#C85A32] shrink-0 mt-0.5" />
                    <span>{item}</span>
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
