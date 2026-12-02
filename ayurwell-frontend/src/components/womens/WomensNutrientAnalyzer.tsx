import React, { useState, useMemo } from 'react';
import {
  VERIFIED_NUTRIENTS,
} from '../../data/womensHealthData';
import type { WomensHealthStage } from '../../types';
import {
  ShieldCheck,
  Info,
  Calculator,
} from 'lucide-react';

interface WomensNutrientAnalyzerProps {
  currentStage?: WomensHealthStage;
  journeyKey?: string;
  dietaryPreference?: string;
}

export const WomensNutrientAnalyzer: React.FC<WomensNutrientAnalyzerProps> = ({
  currentStage,
  journeyKey: propJourneyKey,
  dietaryPreference: _dietaryPreference = 'All',
}) => {
  const journeyKey = currentStage || propJourneyKey || 'MENSTRUATION';
  const [selectedNutrientId, setSelectedNutrientId] = useState<string>('iron');
  const [calcFoodIndex, setCalcFoodIndex] = useState<number>(0);
  const [calcQuantityGrams, setCalcQuantityGrams] = useState<number>(100);

  const nutrientsList = useMemo(() => {
    return Object.values(VERIFIED_NUTRIENTS);
  }, []);

  const activeNutrient = VERIFIED_NUTRIENTS[selectedNutrientId] || VERIFIED_NUTRIENTS.iron;

  const activeRda = activeNutrient?.recommendedIntakes?.[journeyKey] || activeNutrient?.recommendedIntakes?.MENSTRUATION || { targetAmount: '18-29 mg', basis: 'ICMR-NIN 2024', clinicalJustification: 'Maintenance' };

  // Interactive Serving Calculator
  const calcSources = [
    ...activeNutrient.foodSources.vegetarian.map((v) => ({ ...v, type: 'Vegetarian' })),
    ...activeNutrient.foodSources.nonVegetarian.map((nv) => ({ ...nv, type: 'Non-Vegetarian' })),
  ];
  const selectedFood = calcSources[calcFoodIndex] || calcSources[0];

  // Parse baseline numeric amount per 100g
  const parsedBaseline = useMemo(() => {
    if (!selectedFood || !selectedFood.amount) return 0;
    const match = selectedFood.amount.match(/[\d.]+/);
    return match ? parseFloat(match[0]) : 0;
  }, [selectedFood]);

  const calculatedNutrientValue = useMemo(() => {
    if (!parsedBaseline) return 0;
    return Math.round((parsedBaseline * (calcQuantityGrams / 100)) * 10) / 10;
  }, [parsedBaseline, calcQuantityGrams]);

  return (
    <div className="bg-[#FFF8F4]/98 backdrop-blur-md rounded-3xl border-2 border-[#174B3A]/20 shadow-xl overflow-hidden">
      {/* Deep Emerald Header Strip */}
      <div className="bg-gradient-to-r from-[#174B3A] via-[#1D5D48] to-[#174B3A] px-6 md:px-8 py-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b-4 border-[#F3B94F]">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#F3B94F] block mb-1">
            Clinical Micronutrient Intelligence
          </span>
          <h2 className="text-2xl md:text-2xl font-serif font-bold text-white">
            Personalized Nutrient Analyzer
          </h2>
        </div>

        {/* Reference Citation Pill */}
        <div className="px-4 py-2.5 rounded-2xl bg-[#FFF8F4] border-2 border-[#F3B94F] text-right shrink-0 shadow-sm">
          <span className="block text-xs uppercase font-bold text-[#56695F]">Benchmark Authority</span>
          <span className="text-sm font-extrabold text-[#174B3A] flex items-center space-x-1 justify-end mt-0.5">
            <span>ICMR - NIN (2024)</span>
            <ShieldCheck className="w-3.5 h-3.5 text-[#D94F76]" />
          </span>
        </div>
      </div>

      <div className="p-6 md:p-8 space-y-7">
        {/* Nutrient Selection Tabs */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
          {nutrientsList.map((nutrient, idx) => {
            const isSelected = selectedNutrientId === nutrient.id;
            const iconDotClass =
              idx % 4 === 0
                ? 'bg-[#D94F76]'
                : idx % 4 === 1
                  ? 'bg-[#F3B94F]'
                  : idx % 4 === 2
                    ? 'bg-[#80516F]'
                    : 'bg-[#174B3A]';
            return (
              <button
                key={nutrient.id}
                onClick={() => {
                  setSelectedNutrientId(nutrient.id);
                  setCalcFoodIndex(0);
                }}
                className={`px-4 py-2 rounded-xl text-sm font-bold transition-all shrink-0 flex items-center space-x-2 cursor-pointer ${isSelected
                  ? 'bg-[#174B3A] text-white shadow-md -translate-y-0.5'
                  : 'bg-[#FFF8F4] hover:bg-[#FDEBF0] text-[#263B32] border-2 border-[#E6D9CE] hover:border-[#D94F76]'
                  }`}
              >
                <span className={`w-2 h-2 rounded-full ${isSelected ? 'bg-[#F3B94F]' : iconDotClass}`} />
                <span>{nutrient.name.split(' ')[0]}</span>
                <span className={`text-xs px-1.5 py-0.5 rounded-md font-extrabold ${isSelected ? 'bg-[#F3B94F] text-[#174B3A]' : 'bg-[#E8F0E7] text-[#174B3A]'}`}>
                  {nutrient.unit}
                </span>
              </button>
            );
          })}
        </div>

        {/* Main Selected Nutrient Deep-Dive */}
        <div className="bg-white/90 rounded-3xl border-2 border-[#E6D9CE] p-6 md:p-7 space-y-6 shadow-md">
          {/* Top Info Bar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#E6D9CE] pb-5">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-2xl font-serif font-bold text-[#174B3A]">
                  {activeNutrient.name}
                </h3>
              </div>
            </div>

            {/* RDA Target Badge */}
            <div className="bg-[#E8F0E7] px-4 py-3 rounded-2xl border-2 border-[#174B3A]/25 text-center shrink-0 min-w-[155px] shadow-xs">
              <span className="block text-xs uppercase font-extrabold text-[#174B3A]">ICMR-NIN RDA Target</span>
              <span className="text-xl font-bold font-mono text-[#D94F76] mt-0.5 block">
                {activeRda.rda}
              </span>
              {activeRda.ear && (
                <span className="text-xs text-[#263B32] font-semibold block">EAR: {activeRda.ear}</span>
              )}
            </div>
          </div>

          {/* Journey-Specific Clinical Relevance (Deep Plum / Soft Lavender Accent) */}
          <div className="p-4 rounded-2xl bg-[#F4EAF1] border-2 border-[#80516F]/30 flex items-start space-x-3 shadow-xs">
            <Info className="w-4 h-4 text-[#80516F] shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <span className="text-[13px] font-extrabold uppercase tracking-wider text-[#80516F] block">
                Why this is critical for your selected journey ({journeyKey})
              </span>
              <p className="text-sm text-[#263B32] leading-relaxed font-medium">
                {activeNutrient.journeyRelevance[journeyKey] || activeNutrient.journeyRelevance.MENSTRUATION}
              </p>
            </div>
          </div>

          {/* Food Sources Grid (Vegetarian & Non-Vegetarian) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-extrabold uppercase tracking-wider text-[#174B3A] flex items-center space-x-1.5">
                <span>Verified Indian Food Sources</span>
              </h4>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Vegetarian Sources — Emerald & Mint */}
              <div className="p-4 rounded-2xl bg-[#E8F0E7]/75 border-2 border-[#174B3A]/20 border-t-4 border-t-[#174B3A] space-y-2.5 shadow-sm">
                <span className="text-sm font-extrabold text-[#174B3A] flex items-center space-x-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#174B3A]" />
                  <span>Vegetarian & Plant-Based Options</span>
                </span>
                <ul className="space-y-2">
                  {activeNutrient.foodSources.vegetarian.map((src, i) => (
                    <li key={i} className="flex items-center justify-between text-sm text-[#263B32] border-b border-[#174B3A]/10 pb-1.5 last:border-0 last:pb-0">
                      <div>
                        <span className="font-bold text-[#174B3A]">{src.food}</span>
                        <span className="text-xs text-[#56695F] block">{src.serving}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-[#174B3A] bg-white px-2 py-0.5 rounded-md border border-[#174B3A]/15 font-mono">{src.amount}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Non-Vegetarian Sources — Berry Pink & Blush */}
              <div className="p-4 rounded-2xl bg-[#FDEBF0]/80 border-2 border-[#D94F76]/25 border-t-4 border-t-[#D94F76] space-y-2.5 shadow-sm">
                <span className="text-sm font-extrabold text-[#D94F76] flex items-center space-x-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#D94F76]" />
                  <span>Non-Vegetarian Options (if preferred)</span>
                </span>
                <ul className="space-y-2">
                  {activeNutrient.foodSources.nonVegetarian.map((src, i) => (
                    <li key={i} className="flex items-center justify-between text-sm text-[#263B32] border-b border-[#D94F76]/15 pb-1.5 last:border-0 last:pb-0">
                      <div>
                        <span className="font-bold text-[#263B32]">{src.food}</span>
                        <span className="text-xs text-[#56695F] block">{src.serving}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-[#D94F76] bg-white px-2 py-0.5 rounded-md border border-[#D94F76]/20 font-mono">{src.amount}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Interactive Serving Calculator */}
          <div className="bg-[#FFF8F4] p-5 rounded-2xl border-2 border-[#F3B94F]/55 shadow-sm space-y-4">
            <div className="flex items-center space-x-2">
              <Calculator className="w-4 h-4 text-[#D94F76]" />
              <h4 className="text-sm font-extrabold uppercase tracking-wider text-[#174B3A]">
                Interactive Food Nutrient Calculator
              </h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div>
                <label className="block text-[13px] font-bold text-[#263B32] mb-1">Select Food Item</label>
                <select
                  value={calcFoodIndex}
                  onChange={(e) => setCalcFoodIndex(Number(e.target.value))}
                  className="w-full text-sm px-3 py-2.5 rounded-xl border border-[#E6D9CE] bg-white focus:outline-none focus:border-[#174B3A] text-[#263B32] font-medium"
                >
                  {calcSources.map((s, idx) => (
                    <option key={idx} value={idx}>
                      {s.food} ({s.type})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[13px] font-bold text-[#263B32] mb-1">Serving Portion (Grams)</label>
                <input
                  type="number"
                  min="10"
                  max="500"
                  step="10"
                  value={calcQuantityGrams}
                  onChange={(e) => setCalcQuantityGrams(Math.max(10, Number(e.target.value)))}
                  className="w-full text-sm px-3 py-2 rounded-xl border border-[#E6D9CE] bg-white focus:outline-none focus:border-[#174B3A] text-[#263B32] font-medium"
                />
              </div>

              <div className="p-3 rounded-xl bg-[#174B3A] text-white text-center shadow-sm space-y-1.5">
                <span className="block text-xs uppercase font-bold text-[#F3B94F]">Estimated Content</span>
                <span className="text-lg font-bold font-mono text-white block">
                  {calculatedNutrientValue} {activeNutrient.unit}
                </span>
                {(() => {
                  const rdaTargetNum = parseFloat(String(activeRda.rda).replace(/,/g, '')) || 0;
                  const valNum = Number(calculatedNutrientValue) || 0;
                  const pct = rdaTargetNum > 0 ? Math.min(100, Math.round((valNum / rdaTargetNum) * 100)) : 0;
                  return rdaTargetNum > 0 ? (
                    <div className="space-y-0.5 pt-0.5">
                      <div className="w-full h-1.5 bg-white/20 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#F3B94F] rounded-full transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-xs text-[#E8F0E7] font-semibold block">
                        ~{pct}% of Daily RDA
                      </span>
                    </div>
                  ) : null;
                })()}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
