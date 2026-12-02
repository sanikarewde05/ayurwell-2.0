import React, { useState } from 'react';
import {
  Activity,
  Award,
  CheckCircle2,
  Droplets,
  Flame,
  Leaf,
  SkipForward,
  Sparkles,
  Target,
  TrendingUp,
  Wheat,
  X,
} from 'lucide-react';
import freshSaladBowlBg from '../../assets/fresh_salad_bowl.jpg';
import type { DailyProgressSummary } from '../../types/foodTracking';

interface DailyNutritionProgressDashboardProps {
  summary: DailyProgressSummary | null;
  loading?: boolean;
  dayLabel?: string;
  plannedDayMacros?: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
  };
}

type MacroKey = 'calories' | 'protein' | 'carbs' | 'fat' | 'fiber';

interface MacroCardConfig {
  key: MacroKey;
  label: string;
  unit: string;
  consumed: number;
  target: number;
  remaining: number;
  pct: number;
  planned?: number;
  icon: React.ReactNode;
  iconBoxClass: string;
  pctBadgeClass: string;
  barGradientClass: string;
  activeBorderClass: string;
  accentGlowClass: string;
  ayurvedicNote: string;
}

export const DailyNutritionProgressDashboard: React.FC<DailyNutritionProgressDashboardProps> = ({
  summary,
  loading = false,
  dayLabel,
  plannedDayMacros,
}) => {
  const [selectedMacroKey, setSelectedMacroKey] = useState<MacroKey | null>(null);
  const [showPlannedTargets, setShowPlannedTargets] = useState(false);

  // Safe defaults if summary is null or not loaded yet
  const totalTracked = summary?.totalMealsTracked || 0;
  const isNotTrackedYet = totalTracked === 0;

  const targetCal = summary?.targetCalories || 1850;
  const consumedCal = summary?.totalCaloriesConsumed || 0;
  const remainingCal = summary?.remainingCalories ?? targetCal;
  const calPct = summary?.caloriesProgressPct || 0;

  const targetProt = summary?.targetProtein || 65;
  const consumedProt = summary?.totalProteinConsumed || 0;
  const remainingProt = summary?.remainingProtein ?? targetProt;
  const protPct = summary?.proteinProgressPct || 0;

  const targetCarbs = summary?.targetCarbs || 225;
  const consumedCarbs = summary?.totalCarbsConsumed || 0;
  const remainingCarbs = summary?.remainingCarbs ?? targetCarbs;
  const carbsPct = summary?.carbsProgressPct || 0;

  const targetFat = summary?.targetFat || 55;
  const consumedFat = summary?.totalFatConsumed || 0;
  const remainingFat = summary?.remainingFat ?? targetFat;
  const fatPct = summary?.fatProgressPct || 0;

  const targetFiber = summary?.targetFiber || 35;
  const consumedFiber = summary?.totalFiberConsumed || 0;
  const remainingFiber = summary?.remainingFiber ?? targetFiber;
  const fiberPct = summary?.fiberProgressPct || 0;

  const completionPct = summary?.trackingCompletionPercentage || 0;
  const friendlyMsg =
    summary?.friendlyMessage ||
    'Not tracked yet. Confirm your meals today to see your verified nutrient progress!';

  // SVG Ring math for Daily Log Progress circular gauge
  const ringRadius = 17;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    ringCircumference - (Math.min(100, Math.max(0, completionPct)) / 100) * ringCircumference;

  const macroCards: MacroCardConfig[] = [
    {
      key: 'calories',
      label: 'Calories',
      unit: 'kcal',
      consumed: consumedCal,
      target: targetCal,
      remaining: remainingCal,
      pct: calPct,
      planned: plannedDayMacros ? Math.round(plannedDayMacros.calories) : undefined,
      icon: <Flame className="w-3.5 h-3.5 text-amber-600" />,
      iconBoxClass: 'bg-amber-50 border-amber-200/80',
      pctBadgeClass: 'text-amber-800 bg-amber-50/90 border-amber-200/70',
      barGradientClass: 'from-amber-400 via-amber-500 to-orange-500',
      activeBorderClass: 'border-amber-400 ring-2 ring-amber-400/20',
      accentGlowClass: 'from-amber-400/70 to-orange-500/70',
      ayurvedicNote: 'Supports steady Prana energy without overloading digestive Agni.',
    },
    {
      key: 'protein',
      label: 'Protein',
      unit: 'g',
      consumed: consumedProt,
      target: targetProt,
      remaining: remainingProt,
      pct: protPct,
      planned: plannedDayMacros ? Number(plannedDayMacros.protein.toFixed(1)) : undefined,
      icon: <Activity className="w-3.5 h-3.5 text-emerald-600" />,
      iconBoxClass: 'bg-emerald-50 border-emerald-200/80',
      pctBadgeClass: 'text-emerald-800 bg-emerald-50/90 border-emerald-200/70',
      barGradientClass: 'from-emerald-400 via-emerald-500 to-[#1B4D3E]',
      activeBorderClass: 'border-emerald-500 ring-2 ring-emerald-500/20',
      accentGlowClass: 'from-emerald-400/70 to-[#1B4D3E]/70',
      ayurvedicNote: 'Nourishes Mamsa Dhatu (tissue strength) and sustains satiety.',
    },
    {
      key: 'carbs',
      label: 'Carbohydrates',
      unit: 'g',
      consumed: consumedCarbs,
      target: targetCarbs,
      remaining: remainingCarbs,
      pct: carbsPct,
      planned: plannedDayMacros ? Number(plannedDayMacros.carbs.toFixed(1)) : undefined,
      icon: <Wheat className="w-3.5 h-3.5 text-blue-600" />,
      iconBoxClass: 'bg-blue-50 border-blue-200/80',
      pctBadgeClass: 'text-blue-800 bg-blue-50/90 border-blue-200/70',
      barGradientClass: 'from-blue-400 via-blue-500 to-indigo-600',
      activeBorderClass: 'border-blue-400 ring-2 ring-blue-400/20',
      accentGlowClass: 'from-blue-400/70 to-indigo-500/70',
      ayurvedicNote: 'Complex grains stabilize blood glucose and calm Vata restlessness.',
    },
    {
      key: 'fat',
      label: 'Healthy Fats',
      unit: 'g',
      consumed: consumedFat,
      target: targetFat,
      remaining: remainingFat,
      pct: fatPct,
      planned: plannedDayMacros ? Number(plannedDayMacros.fat.toFixed(1)) : undefined,
      icon: <Droplets className="w-3.5 h-3.5 text-rose-600" />,
      iconBoxClass: 'bg-rose-50 border-rose-200/80',
      pctBadgeClass: 'text-rose-800 bg-rose-50/90 border-rose-200/70',
      barGradientClass: 'from-rose-400 via-rose-500 to-pink-600',
      activeBorderClass: 'border-rose-400 ring-2 ring-rose-400/20',
      accentGlowClass: 'from-rose-400/70 to-pink-500/70',
      ayurvedicNote: 'Warming lipids aid Ojas vitality and fat-soluble herb absorption.',
    },
    {
      key: 'fiber',
      label: 'Dietary Fiber',
      unit: 'g',
      consumed: consumedFiber,
      target: targetFiber,
      remaining: remainingFiber,
      pct: fiberPct,
      planned: plannedDayMacros ? Number(plannedDayMacros.fiber.toFixed(1)) : undefined,
      icon: <Leaf className="w-3.5 h-3.5 text-teal-600" />,
      iconBoxClass: 'bg-teal-50 border-teal-200/80',
      pctBadgeClass: 'text-teal-800 bg-teal-50/90 border-teal-200/70',
      barGradientClass: 'from-teal-400 via-teal-500 to-emerald-600',
      activeBorderClass: 'border-teal-500 ring-2 ring-teal-500/20',
      accentGlowClass: 'from-teal-400/70 to-emerald-500/70',
      ayurvedicNote: 'Clears Ama (metabolic residue) and promotes balanced gut motility.',
    },
  ];

  const selectedMacro = macroCards.find((m) => m.key === selectedMacroKey) || null;

  return (
    <div className="group bg-[#FAF7F2] rounded-[32px] border border-[#E7E0D3]/90 p-6 sm:p-8 space-y-6 shadow-md hover:shadow-xl relative overflow-hidden transition-all duration-500">
      {/* Background Nutrition Photography + Ambient Motion */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <img
          src={freshSaladBowlBg}
          alt=""
          aria-hidden="true"
          className="w-full h-full object-cover object-center opacity-25 group-hover:opacity-32 group-hover:scale-[1.03] transition-all duration-700 animate-ambient-zoom"
        />
        {/* Frosted Cream & Botanical Scrim for Crisp Legibility */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#FAF7F2]/94 via-[#FAF7F2]/86 to-[#ECFDF5]/82 backdrop-blur-[2px]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(16,185,129,0.14),transparent_55%)]" />
      </div>

      {/* Top Subtle Botanical Hairline */}
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#1B4D3E]/25 via-emerald-500/50 to-amber-500/30 pointer-events-none" />

      {/* Decorative Animated Ambient Glow Orbs */}
      <div className="absolute -right-16 -top-16 w-64 h-64 bg-emerald-200/35 rounded-full blur-3xl pointer-events-none animate-soft-pulse" />
      <div className="absolute -left-20 -bottom-20 w-56 h-56 bg-amber-100/40 rounded-full blur-3xl pointer-events-none animate-soft-pulse" />

      {/* TOP HEADER: Section Title & Interactive Verification Ring Pill */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DFD7C8]/80 pb-5 relative z-10">
        <div className="space-y-2">
          <div className="inline-flex flex-wrap items-center gap-2">
            <span className="relative overflow-hidden inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#1B4D3E] text-white shadow-sm">
              <span className="absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent animate-shimmer-sweep pointer-events-none" />
              <Sparkles className="w-3 h-3 text-emerald-300 animate-gentle-float" />
              <span>Intake Tracker</span>
            </span>
            {dayLabel && (
              <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-100/90 backdrop-blur-xs text-emerald-900 border border-emerald-300/80 shadow-2xs">
                {dayLabel}
              </span>
            )}
          </div>
          <h3 className="text-xl sm:text-2xl font-serif font-bold text-gray-900 tracking-tight flex items-center gap-2.5">
            <span>{dayLabel ? `${dayLabel} Nutrition Progress` : 'Your Daily Nutrition Progress'}</span>
            {loading && (
              <span className="text-xs font-sans font-semibold text-emerald-800 bg-emerald-100/80 border border-emerald-200 px-2.5 py-0.5 rounded-full animate-pulse">
                Syncing...
              </span>
            )}
          </h3>
        </div>

        {/* Tracking Completion Frosted Gauge Pill */}
        <div className="self-start sm:self-center px-4 py-2.5 rounded-2xl bg-white/85 backdrop-blur-md border border-[#E0D9CB]/90 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex items-center gap-3.5">
          <div className="relative w-11 h-11 flex items-center justify-center shrink-0">
            <svg className="w-11 h-11 -rotate-90" viewBox="0 0 42 42">
              <circle
                cx="21"
                cy="21"
                r={ringRadius}
                fill="none"
                stroke="#E5E7EB"
                strokeWidth="3.5"
              />
              <circle
                cx="21"
                cy="21"
                r={ringRadius}
                fill="none"
                stroke="#1B4D3E"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                className="transition-all duration-700 ease-out"
              />
            </svg>
            <span className="absolute text-xs font-extrabold text-[#1B4D3E]">
              {totalTracked}/5
            </span>
          </div>
          <div>
            <span className="text-[10px] text-gray-500 uppercase font-bold tracking-wider block">
              Daily Log Progress
            </span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-sm font-bold text-gray-900">{completionPct}% Verified</span>
              <span
                className={`w-2 h-2 rounded-full ${
                  completionPct > 0 ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'
                }`}
              />
            </div>
          </div>
        </div>
      </div>

      {/* FRIENDLY MESSAGE CARD (SHOWN ONLY WHEN MEALS ARE TRACKED) */}
      {!isNotTrackedYet && (
        <div
          className={`relative z-10 p-4 rounded-2xl border backdrop-blur-md flex items-start gap-3 transition-all duration-300 shadow-xs ${
            totalTracked === 5
              ? 'bg-emerald-50/90 border-emerald-200 text-emerald-950'
              : 'bg-white/85 border-[#E7E0D3] text-gray-800'
          }`}
        >
          <div
            className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 shadow-xs ${
              totalTracked === 5
                ? 'bg-emerald-600 text-white'
                : 'bg-emerald-100 text-[#1B4D3E]'
            }`}
          >
            {totalTracked === 5 ? (
              <Award className="w-4 h-4 animate-gentle-float" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-xs font-bold block">Daily Verified Log Insight</span>
            <p className="text-xs leading-relaxed mt-0.5">{friendlyMsg}</p>
          </div>
        </div>
      )}

      {/* MACRONUTRIENT PROGRESS CARDS WITH INTERACTIVE SELECTION & FROSTED GLASS */}
      <div className="space-y-4 relative z-10">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <span className="text-xs font-bold uppercase tracking-wider text-gray-800 flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-[#1B4D3E]" />
            Consumed Nutrition vs Planned Daily Targets
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {plannedDayMacros && (
              <button
                type="button"
                onClick={() => setShowPlannedTargets((prev) => !prev)}
                title="Click to toggle planned meal breakdown on every card"
                className={`text-[11px] font-semibold px-3 py-1 rounded-full border backdrop-blur-xs transition-all duration-200 cursor-pointer flex items-center gap-1.5 ${
                  showPlannedTargets
                    ? 'bg-[#1B4D3E] text-white border-[#1B4D3E] shadow-sm'
                    : 'text-[#1B4D3E] bg-emerald-50/90 border-emerald-200 hover:bg-emerald-100/90'
                }`}
              >
                <span>
                  Planned Total: {Math.round(plannedDayMacros.calories)} kcal (
                  {plannedDayMacros.protein.toFixed(1)}g P / {plannedDayMacros.carbs.toFixed(1)}g C /{' '}
                  {plannedDayMacros.fat.toFixed(1)}g F / {plannedDayMacros.fiber.toFixed(1)}g Fib)
                </span>
              </button>
            )}
            {isNotTrackedYet && (
              <span className="text-[11px] font-semibold text-amber-800 bg-amber-100/85 border border-amber-200/80 backdrop-blur-xs px-3 py-1 rounded-full">
                Showing 0% until you confirm a meal
              </span>
            )}
          </div>
        </div>

        {/* Interactive 5-Nutrient Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {macroCards.map((macro) => {
            const isSelected = selectedMacroKey === macro.key;
            const barWidth = Math.min(100, macro.pct);

            return (
              <button
                key={macro.key}
                type="button"
                onClick={() =>
                  setSelectedMacroKey((prev) => (prev === macro.key ? null : macro.key))
                }
                className={`group/card relative text-left p-4 sm:p-5 rounded-2xl bg-white/88 backdrop-blur-md border space-y-3.5 shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden cursor-pointer ${
                  isSelected
                    ? `${macro.activeBorderClass} -translate-y-1 shadow-md bg-white`
                    : 'border-[#E7E0D3]/90 hover:border-[#D4CBB8]'
                }`}
              >
                {/* Top subtle gradient indicator on hover or active */}
                <span
                  className={`absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r ${macro.accentGlowClass} transition-opacity duration-300 ${
                    isSelected ? 'opacity-100' : 'opacity-0 group-hover/card:opacity-100'
                  }`}
                />

                <div className="space-y-2.5 w-full">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-gray-900 flex items-center gap-1.5">
                      <span
                        className={`w-6 h-6 rounded-lg border flex items-center justify-center transition-transform duration-300 group-hover/card:scale-110 ${macro.iconBoxClass}`}
                      >
                        {macro.icon}
                      </span>
                      <span className="truncate">{macro.label}</span>
                    </span>
                    <span
                      className={`font-bold text-[10px] px-2 py-0.5 rounded-full border shrink-0 ${macro.pctBadgeClass}`}
                    >
                      {macro.pct}%
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between gap-1">
                    <span className="text-xl font-serif font-bold text-gray-900 tracking-tight">
                      {macro.consumed}
                      {macro.unit !== 'kcal' ? macro.unit : ''}
                    </span>
                    <span className="text-[11px] font-medium text-gray-500">
                      / {macro.target} {macro.unit}
                    </span>
                  </div>
                </div>

                {/* Progress Bar & Status Subtext */}
                <div className="space-y-1.5 w-full">
                  <div className="w-full h-2 rounded-full bg-gray-100/90 overflow-hidden p-[1px]">
                    <div
                      className={`h-full bg-gradient-to-r ${macro.barGradientClass} rounded-full transition-all duration-700 ease-out relative`}
                      style={{ width: `${barWidth}%` }}
                    >
                      {barWidth > 0 && (
                        <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer-sweep" />
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-1 text-[10px]">
                    <span className="text-gray-500 font-medium">
                      {isNotTrackedYet
                        ? 'Not tracked yet'
                        : `${macro.remaining} ${macro.unit} left`}
                    </span>
                    {(showPlannedTargets || isSelected) && macro.planned !== undefined && (
                      <span className="font-semibold text-[#1B4D3E]">
                        Plan: {macro.planned}
                        {macro.unit === 'kcal' ? '' : macro.unit}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Interactive Nutrient Spotlight Panel when a user clicks any macro card */}
        {selectedMacro && (
          <div className="p-4 sm:p-5 rounded-2xl bg-white/92 backdrop-blur-md border border-emerald-200/90 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-300">
            <div className="flex items-start gap-3">
              <div
                className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${selectedMacro.iconBoxClass}`}
              >
                {selectedMacro.icon}
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-gray-900">
                    {selectedMacro.label} Breakdown
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${selectedMacro.pctBadgeClass}`}
                  >
                    {selectedMacro.pct}% of daily goal
                  </span>
                  {selectedMacro.planned !== undefined && (
                    <span className="text-[11px] font-semibold text-[#1B4D3E] bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                      Day Menu Provides: {selectedMacro.planned} {selectedMacro.unit}
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-600 leading-relaxed">
                  {selectedMacro.ayurvedicNote}{' '}
                  <span className="font-semibold text-gray-800">
                    ({selectedMacro.consumed} {selectedMacro.unit} logged / {selectedMacro.remaining}{' '}
                    {selectedMacro.unit} remaining to hit {selectedMacro.target}{' '}
                    {selectedMacro.unit})
                  </span>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedMacroKey(null)}
              aria-label="Close nutrient detail"
              className="self-end sm:self-center p-1.5 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* DAILY TRACKING SUMMARY FOOTER */}
      <div className="relative z-10 p-4 sm:p-5 rounded-2xl bg-white/88 backdrop-blur-md border border-[#E7E0D3]/90 shadow-xs grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 text-xs">
        <div className="p-2.5 rounded-xl hover:bg-emerald-50/60 transition-colors duration-200 flex items-start gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200/80 flex items-center justify-center shrink-0 mt-0.5">
            <CheckCircle2 className="w-4 h-4 text-[#1B4D3E]" />
          </div>
          <div>
            <span className="text-[10px] text-gray-500 uppercase font-bold tracking-wider block">
              Meals Verified
            </span>
            <span className="text-sm sm:text-base font-bold text-gray-900 mt-0.5 block">
              {summary?.totalMealsConsumed || 0} / 5 Consumed
            </span>
          </div>
        </div>

        <div className="p-2.5 rounded-xl hover:bg-rose-50/50 transition-colors duration-200 flex items-start gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-rose-50 border border-rose-200/80 flex items-center justify-center shrink-0 mt-0.5">
            <SkipForward className="w-4 h-4 text-rose-600" />
          </div>
          <div>
            <span className="text-[10px] text-gray-500 uppercase font-bold tracking-wider block">
              Meals Skipped
            </span>
            <span className="text-sm sm:text-base font-bold text-rose-700 mt-0.5 block">
              {summary?.totalMealsSkipped || 0} Skipped
            </span>
          </div>
        </div>

        <div className="p-2.5 rounded-xl hover:bg-emerald-50/60 transition-colors duration-200 flex items-start gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200/80 flex items-center justify-center shrink-0 mt-0.5">
            <Flame className="w-4 h-4 text-amber-600" />
          </div>
          <div>
            <span className="text-[10px] text-gray-500 uppercase font-bold tracking-wider block">
              Total Consumed Energy
            </span>
            <span className="text-sm sm:text-base font-bold text-emerald-800 mt-0.5 block">
              {consumedCal} kcal
            </span>
          </div>
        </div>

        <div className="p-2.5 rounded-xl hover:bg-gray-50/80 transition-colors duration-200 flex items-start gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gray-100 border border-gray-200/90 flex items-center justify-center shrink-0 mt-0.5">
            <Target className="w-4 h-4 text-gray-700" />
          </div>
          <div>
            <span className="text-[10px] text-gray-500 uppercase font-bold tracking-wider block">
              Calorie Deficit / Gap
            </span>
            <span className="text-sm sm:text-base font-bold text-gray-900 mt-0.5 block">
              {remainingCal} kcal remaining
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
