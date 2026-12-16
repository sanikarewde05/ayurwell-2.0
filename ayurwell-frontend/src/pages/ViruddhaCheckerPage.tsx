import React, { useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  AlertCircle,
  ArrowLeftRight,
  CheckCircle2,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { axiosClient } from '../api/axiosClient';
import { TwoFoodInputBox } from '../components/viruddha/TwoFoodInputBox';
import { TwoFoodResultsView } from '../components/viruddha/TwoFoodResultsView';
import type { AppDispatch, RootState } from '../store';
import {
  resetCompatibilityChecker,
  setError,
  setFood1,
  setFood2,
  setLoading,
  setReport,
  swapFoods,
} from '../store/slices/viruddhaSlice';
import { analyzeTwoFoods } from '../utils/foodCompatibilityEngine';
import {
  type GlobalCompatibilityBackendResponse,
  mapBackendCompatibilityToReport,
} from '../utils/globalCompatibilityMapper';

/** Ayurvedic mortar, pestle & twin herbal lotus-leaf emblem SVG for the Food Compatibility Checker header. */
const AyurvedicEmblemArtwork: React.FC = () => (
  <svg
    viewBox="0 0 140 120"
    className="w-28 h-24 sm:w-36 sm:h-28 shrink-0 hidden sm:block drop-shadow-sm"
    fill="none"
    aria-hidden="true"
  >
    {/* Medallion backdrop */}
    <circle cx="70" cy="60" r="48" fill="#12352B" stroke="#87A96B" strokeWidth="3" />
    <circle cx="70" cy="60" r="40" fill="#256753" stroke="#F3C74D" strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="3 4" />

    {/* Botanical Tulsi / Ayurvedic herb sprig emerging cleanly */}
    <path
      d="M70 58C70 40 77 27 92 22C91 37 83 50 70 58Z"
      fill="#87A96B"
      stroke="#F2F6F0"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M70 58C64 42 52 32 41 31C46 44 56 54 70 58Z"
      fill="#F3C74D"
      stroke="#FAF7F2"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    {/* Leaf midribs */}
    <path d="M70 56L85 30" stroke="#F2F6F0" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M70 56L48 37" stroke="#12352B" strokeOpacity="0.5" strokeWidth="1.5" strokeLinecap="round" />

    {/* Tilted pestle resting in mortar */}
    <rect
      x="80"
      y="30"
      width="9"
      height="34"
      rx="4.5"
      transform="rotate(28 80 30)"
      fill="#FAF7F2"
      stroke="#D4AF37"
      strokeWidth="1.8"
    />

    {/* Classic Ayurvedic Kharal / Herbal Mortar Bowl */}
    <path
      d="M42 58H98C98 77 86 90 70 90C54 90 42 77 42 58Z"
      fill="#FAF7F2"
      stroke="#D4AF37"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    {/* Bowl Rim */}
    <rect x="38" y="54" width="64" height="7" rx="3.5" fill="#F3C74D" stroke="#FAF7F2" strokeWidth="1.5" />
    {/* Bowl Base */}
    <rect x="55" y="88" width="30" height="7" rx="3.5" fill="#D4AF37" />
    {/* Subtle shine dot */}
    <circle cx="53" cy="69" r="2.2" fill="#87A96B" />
  </svg>
);

/**
 * Duolingo-themed Food Compatibility Checker preserving all underlying matching,
 * dish decomposition, compatibility scoring, and analysis logic.
 */
export const ViruddhaCheckerPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { food1, food2, report, loading, error } = useSelector(
    (state: RootState) => state.viruddha
  );

  const [pendingConfirmation, setPendingConfirmation] = useState<{
    prompt: string;
    food1Name: string;
    food1Ambiguous: boolean;
    food1IngredientsText: string;
    food2Name: string;
    food2Ambiguous: boolean;
    food2IngredientsText: string;
  } | null>(null);

  const topRef = useRef<HTMLDivElement | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);
  const hasInputsOrResults = Boolean(food1.trim() || food2.trim() || report || error || pendingConfirmation);

  const handleRefresh = () => {
    setPendingConfirmation(null);
    dispatch(resetCompatibilityChecker());
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => {
      document.getElementById('first-food-input')?.focus();
    }, 120);
  };

  const runAnalysis = async (
    trimmed1: string,
    trimmed2: string,
    confirmed1?: string[],
    confirmed2?: string[]
  ) => {
    dispatch(setLoading(true));
    dispatch(setError(null));

    try {
      const res = await axiosClient.post<GlobalCompatibilityBackendResponse>('/compatibility/analyze', {
        food1: trimmed1,
        food2: trimmed2,
        confirmedFood1Ingredients: confirmed1 && confirmed1.length > 0 ? confirmed1 : undefined,
        confirmedFood2Ingredients: confirmed2 && confirmed2.length > 0 ? confirmed2 : undefined,
      });

      const data = res.data;
      if (data.requiresIngredientConfirmation) {
        dispatch(setReport(null));
        setPendingConfirmation({
          prompt: data.confirmationPrompt || 'Please confirm the ingredients for this dish before scoring.',
          food1Name: data.food1?.canonicalName || trimmed1,
          food1Ambiguous: Boolean(data.food1?.ambiguousRecipe),
          food1IngredientsText: (data.food1?.ingredients || []).map((i) => i.name).join(', '),
          food2Name: data.food2?.canonicalName || trimmed2,
          food2Ambiguous: Boolean(data.food2?.ambiguousRecipe),
          food2IngredientsText: (data.food2?.ingredients || []).map((i) => i.name).join(', '),
        });
        return;
      }

      setPendingConfirmation(null);
      dispatch(setReport(mapBackendCompatibilityToReport(data)));
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } catch {
      // Offline / local fallback if backend is unreachable
      setPendingConfirmation(null);
      const computedReport = analyzeTwoFoods(trimmed1, trimmed2);
      dispatch(setReport(computedReport));
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleCheckCompatibility = async () => {
    dispatch(setError(null));

    const trimmed1 = food1.trim();
    const trimmed2 = food2.trim();

    if (!trimmed1 || !trimmed2) {
      dispatch(
        setError('Please enter both First Food / Dish and Second Food / Dish to check compatibility.')
      );
      return;
    }

    await runAnalysis(trimmed1, trimmed2);
  };

  const handleConfirmIngredientsSubmit = async () => {
    if (!pendingConfirmation) return;
    const parseList = (txt: string) =>
      txt
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

    await runAnalysis(
      food1.trim(),
      food2.trim(),
      pendingConfirmation.food1Ambiguous ? parseList(pendingConfirmation.food1IngredientsText) : undefined,
      pendingConfirmation.food2Ambiguous ? parseList(pendingConfirmation.food2IngredientsText) : undefined
    );
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleCheckCompatibility();
  };

  return (
    <div ref={topRef} className="bg-transparent text-[#2C3531] px-1 sm:px-3 py-2 sm:py-3">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* 1. DUOLINGO-STYLE HEADER IN AYURWELL FOREST GREEN */}
        <header className="rounded-3xl bg-[#1B4D3E]/95 backdrop-blur-xs border-2 border-[#12352B] border-b-[6px] text-white p-5 sm:p-7 shadow-[0_14px_34px_-12px_rgba(27,77,62,0.38)]">
          <div className="flex items-center justify-between gap-5">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#1B4D3E] text-[11px] font-extrabold uppercase tracking-wider shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                AyurWell • Quick Food Check
              </span>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white drop-shadow-2xs">
                Food Compatibility Checker
              </h1>
            </div>

            <AyurvedicEmblemArtwork />
          </div>
        </header>

        {/* 2. FOOD INPUT SECTION + 3. 3D CHECK BUTTON */}
        <section aria-label="Food Compatibility Comparison">
          <form onSubmit={handleFormSubmit} className="space-y-5">
            <div className="relative grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-7 items-stretch">
              <TwoFoodInputBox
                id="first-food-input"
                label="First Food / Dish"
                helperText="Type any ingredient or dish"
                variant="primary"
                placeholder="e.g. Milk, Paneer, Dal Khichdi, Vegetable Pulao..."
                value={food1}
                onChange={(val) => dispatch(setFood1(val))}
                onSubmitEnter={handleCheckCompatibility}
              />

              {/* Mobile Swap Button */}
              <div className="flex md:hidden justify-center -my-2 z-10">
                <button
                  type="button"
                  onClick={() => dispatch(swapFoods())}
                  aria-label="Swap First and Second Food"
                  className="p-2.5 rounded-2xl bg-white border-2 border-[#E5E5E5] border-b-4 text-[#1CB0F6] active:border-b-2 active:translate-y-0.5 transition-all"
                >
                  <ArrowLeftRight className="w-4 h-4 rotate-90" />
                </button>
              </div>

              {/* Desktop Swap Button */}
              <button
                type="button"
                onClick={() => dispatch(swapFoods())}
                aria-label="Swap First and Second Food"
                title="Swap foods"
                className="hidden md:flex items-center justify-center absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-2xl bg-white border-2 border-[#E5E5E5] border-b-4 text-[#1CB0F6] hover:border-[#1CB0F6] active:border-b-2 active:translate-y-[calc(-50%+2px)] transition-all cursor-pointer"
              >
                <ArrowLeftRight className="w-5 h-5" />
              </button>

              <TwoFoodInputBox
                id="second-food-input"
                label="Second Food / Dish"
                helperText="Pairing food, drink, or side"
                variant="secondary"
                placeholder="e.g. Fish, Curd, Mango, Chapati, Biryani, Tea..."
                value={food2}
                onChange={(val) => dispatch(setFood2(val))}
                onSubmitEnter={handleCheckCompatibility}
              />
            </div>

            {error && (
              <div
                role="alert"
                className="p-4 rounded-2xl bg-[#FFDFE0] border-2 border-[#FF4B4B] border-b-4 text-[#B81D1D] flex items-start gap-2.5 text-xs sm:text-sm font-bold"
              >
                <AlertCircle className="w-5 h-5 text-[#FF4B4B] shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Duolingo 3D Tactile Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl bg-[#1B4D3E] hover:bg-[#256753] border-2 border-[#12352B] border-b-[5px] active:border-b-2 active:translate-y-[3px] text-white text-base font-extrabold tracking-wide uppercase transition-all disabled:opacity-60 cursor-pointer"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    CHECKING...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 text-[#F3C74D]" />
                    CHECK COMPATIBILITY
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleRefresh}
                disabled={loading || !hasInputsOrResults}
                title="Clear foods and check a new combination"
                aria-label="Refresh food compatibility checker"
                className="sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-white hover:bg-[#FAF7F2] border-2 border-[#E5E5E5] border-b-[5px] active:border-b-2 active:translate-y-[3px] text-[#1B4D3E] text-sm sm:text-base font-extrabold tracking-wide uppercase transition-all disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5 text-[#1B4D3E]" />
                REFRESH
              </button>
            </div>
          </form>
        </section>

        {/* INGREDIENT CONFIRMATION PROMPT FOR AMBIGUOUS / UNFAMILIAR DISHES */}
        {pendingConfirmation && (
          <section className="rounded-3xl bg-white/95 backdrop-blur-xs border-2 border-[#FFC800] border-b-[5px] p-5 sm:p-6 shadow-[0_10px_28px_-14px_rgba(27,77,62,0.14)] space-y-4">
            <div className="flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-[#FF9600] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-base font-extrabold text-[#3C3C3C]">
                  Confirm Dish Ingredients
                </h3>
                <p className="text-xs sm:text-sm text-[#555555] font-medium mt-0.5">
                  {pendingConfirmation.prompt}
                </p>
              </div>
            </div>

            {pendingConfirmation.food1Ambiguous && (
              <div className="space-y-1.5">
                <label className="block text-xs font-extrabold uppercase tracking-wider text-[#1B4D3E]">
                  {pendingConfirmation.food1Name} — Ingredients (comma-separated)
                </label>
                <input
                  type="text"
                  value={pendingConfirmation.food1IngredientsText}
                  onChange={(e) =>
                    setPendingConfirmation({ ...pendingConfirmation, food1IngredientsText: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#F7F7F7] border-2 border-[#E5E5E5] text-sm font-bold text-[#3C3C3C] focus:outline-none focus:border-[#1CB0F6]"
                />
              </div>
            )}

            {pendingConfirmation.food2Ambiguous && (
              <div className="space-y-1.5">
                <label className="block text-xs font-extrabold uppercase tracking-wider text-[#1B4D3E]">
                  {pendingConfirmation.food2Name} — Ingredients (comma-separated)
                </label>
                <input
                  type="text"
                  value={pendingConfirmation.food2IngredientsText}
                  onChange={(e) =>
                    setPendingConfirmation({ ...pendingConfirmation, food2IngredientsText: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#F7F7F7] border-2 border-[#E5E5E5] text-sm font-bold text-[#3C3C3C] focus:outline-none focus:border-[#1CB0F6]"
                />
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={handleConfirmIngredientsSubmit}
                disabled={loading}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#1B4D3E] hover:bg-[#256753] border-2 border-[#12352B] border-b-4 text-white text-xs sm:text-sm font-extrabold uppercase cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4 text-[#F3C74D]" />
                Confirm &amp; Analyze
              </button>
            </div>
          </section>
        )}

        {/* 4. RESULTS DESIGN */}
        {report && (
          <div ref={resultsRef} className="space-y-4">
            <TwoFoodResultsView report={report} />

            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={handleRefresh}
                className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl bg-white hover:bg-[#FAF7F2] border-2 border-[#E5E5E5] border-b-[5px] active:border-b-2 active:translate-y-[3px] text-[#1B4D3E] text-sm font-extrabold tracking-wide uppercase transition-all cursor-pointer shadow-xs"
              >
                <RotateCcw className="w-4 h-4 text-[#1B4D3E]" />
                Check Another Food Combination
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
