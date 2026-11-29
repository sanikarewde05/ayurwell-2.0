import React, { useState, useMemo } from 'react';
import {
  VERIFIED_NUTRIENTS,
  SCIENTIFIC_REFERENCES,
} from '../../data/womensHealthData';
import type {
  NutrientProfile,
  EvidenceClassification,
} from '../../data/womensHealthData';
import type { WomensHealthStage } from '../../types';
import {
  Sparkles,
  ShieldCheck,
  Info,
  CheckCircle2,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Calculator,
  AlertTriangle,
  BookOpen,
} from 'lucide-react';

interface WomensNutrientAnalyzerProps {
  currentStage?: WomensHealthStage;
  journeyKey?: string;
  dietaryPreference?: string;
}

export const WomensNutrientAnalyzer: React.FC<WomensNutrientAnalyzerProps> = ({
  currentStage,
  journeyKey: propJourneyKey,
  dietaryPreference = 'All',
}) => {
  const journeyKey = currentStage || propJourneyKey || 'MENSTRUATION';
  const [selectedNutrientId, setSelectedNutrientId] = useState<string>('iron');
  const [calcFoodIndex, setCalcFoodIndex] = useState<number>(0);
  const [calcQuantityGrams, setCalcQuantityGrams] = useState<number>(100);
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({
    iron: true,
  });

  const nutrientsList = useMemo(() => {
    return Object.values(VERIFIED_NUTRIENTS);
  }, []);

  const activeNutrient = VERIFIED_NUTRIENTS[selectedNutrientId] || VERIFIED_NUTRIENTS.iron;

  const toggleExpand = (id: string) => {
    setExpandedCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const activeRda = activeNutrient?.recommendedIntakes?.[journeyKey] || activeNutrient?.recommendedIntakes?.MENSTRUATION || { targetAmount: '18-29 mg', basis: 'ICMR-NIN 2024', clinicalJustification: 'Maintenance' };
  const activeReference = (activeNutrient?.scientificReferenceKey && SCIENTIFIC_REFERENCES[activeNutrient.scientificReferenceKey]) || SCIENTIFIC_REFERENCES.ICMR_NIN_2024;

  // Evidence badge color helper
  const getEvidenceBadgeClass = (evidence: EvidenceClassification) => {
    switch (evidence) {
      case 'Strong guideline support':
        return 'bg-purple-100 text-purple-900 border-purple-300';
      case 'Official nutrition guidance':
        return 'bg-emerald-100 text-emerald-900 border-emerald-300';
      case 'Research-supported information':
        return 'bg-sky-100 text-sky-900 border-sky-300';
      case 'Traditional Ayurvedic guidance':
        return 'bg-amber-100 text-amber-900 border-amber-300';
      case 'Requires professional review':
        return 'bg-red-100 text-red-900 border-red-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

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
    <div className="bg-white rounded-3xl border border-ivory-dark shadow-ayur p-6 md:p-8 space-y-7">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-ivory-dark pb-5">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-sage-light text-forest text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-gold" />
            <span>ICMR-NIN 2024 & IFCT 2017 Verified</span>
          </div>
          <h2 className="text-xl md:text-2xl font-serif font-bold text-forest">
            Personalized Nutrient Analyzer
          </h2>
          <p className="text-xs text-charcoal-muted mt-1 max-w-2xl leading-relaxed">
            Evidence-based nutritional science tailored for your current health journey. Every nutrient is linked to verified Indian Food Composition Tables (IFCT 2017) and ICMR-NIN Recommended Dietary Allowances (RDA).
          </p>
        </div>

        {/* Reference Citation Pill */}
        <div className="p-3 rounded-2xl bg-ivory border border-ivory-dark text-right shrink-0">
          <span className="block text-[10px] uppercase font-bold text-charcoal-muted">Benchmark Authority</span>
          <span className="text-xs font-bold text-forest flex items-center space-x-1 justify-end mt-0.5">
            <span>ICMR - NIN (2024)</span>
            <ShieldCheck className="w-3.5 h-3.5 text-sage" />
          </span>
        </div>
      </div>

      {/* Nutrient Selection Tabs */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
        {nutrientsList.map((nutrient) => {
          const isSelected = selectedNutrientId === nutrient.id;
          return (
            <button
              key={nutrient.id}
              onClick={() => {
                setSelectedNutrientId(nutrient.id);
                setCalcFoodIndex(0);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center space-x-2 ${isSelected
                  ? 'bg-forest text-white shadow-md'
                  : 'bg-ivory hover:bg-sage-light text-charcoal border border-ivory-dark'
                }`}
            >
              <span>{nutrient.name.split(' ')[0]}</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-md ${isSelected ? 'bg-white/20 text-white' : 'bg-gray-200 text-charcoal-muted'}`}>
                {nutrient.unit}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Selected Nutrient Deep-Dive */}
      <div className="bg-gradient-to-br from-[#FAF8F5] to-white rounded-2xl border border-ivory-dark p-6 md:p-7 space-y-6">
        {/* Top Info Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-ivory-dark pb-5">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-xl font-serif font-bold text-forest">
                {activeNutrient.name}
              </h3>
              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${getEvidenceBadgeClass(activeNutrient.evidenceClassification)}`}>
                {activeNutrient.evidenceClassification}
              </span>
            </div>
            <p className="text-xs text-charcoal leading-relaxed max-w-2xl">
              {activeNutrient.functionInBody}
            </p>
          </div>

          {/* RDA Target Badge */}
          <div className="bg-sage-light/70 p-3.5 rounded-2xl border border-sage/30 text-center shrink-0 min-w-[140px]">
            <span className="block text-[10px] uppercase font-bold text-sage">ICMR-NIN RDA Target</span>
            <span className="text-lg font-bold font-mono text-forest mt-0.5 block">
              {activeRda.rda}
            </span>
            {activeRda.ear && (
              <span className="text-[10px] text-charcoal-muted block">EAR: {activeRda.ear}</span>
            )}
          </div>
        </div>

        {/* Journey-Specific Clinical Relevance */}
        <div className="p-4 rounded-xl bg-purple-50/60 border border-purple-100 flex items-start space-x-3">
          <Info className="w-4 h-4 text-purple-700 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-purple-900 block">
              Why this is critical for your selected journey ({journeyKey})
            </span>
            <p className="text-xs text-purple-950 leading-relaxed">
              {activeNutrient.journeyRelevance[journeyKey] || activeNutrient.journeyRelevance.MENSTRUATION}
            </p>
          </div>
        </div>

        {/* Food Sources Grid (Vegetarian & Non-Vegetarian) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-forest flex items-center space-x-1.5">
              <span>Verified Indian Food Sources (IFCT 2017)</span>
            </h4>
            <span className="text-[10px] text-charcoal-muted">Standardized Indian regional portions</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Vegetarian Sources */}
            <div className="p-4 rounded-xl bg-white border border-ivory-dark space-y-2.5 shadow-xs">
              <span className="text-xs font-bold text-emerald-800 flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-600" />
                <span>Vegetarian & Plant-Based Options</span>
              </span>
              <ul className="space-y-2">
                {activeNutrient.foodSources.vegetarian.map((src, i) => (
                  <li key={i} className="flex items-center justify-between text-xs text-charcoal border-b border-ivory-dark/60 pb-1.5 last:border-0 last:pb-0">
                    <div>
                      <span className="font-semibold text-forest">{src.food}</span>
                      <span className="text-[10px] text-charcoal-muted block">{src.serving}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-emerald-900 font-mono">{src.amount}</span>
                      {src.ifctCode && (
                        <span className="text-[9px] text-charcoal-muted block">IFCT #{src.ifctCode}</span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Non-Vegetarian Sources */}
            <div className="p-4 rounded-xl bg-white border border-ivory-dark space-y-2.5 shadow-xs">
              <span className="text-xs font-bold text-rose-800 flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded-full bg-rose-600" />
                <span>Non-Vegetarian Options (if preferred)</span>
              </span>
              <ul className="space-y-2">
                {activeNutrient.foodSources.nonVegetarian.map((src, i) => (
                  <li key={i} className="flex items-center justify-between text-xs text-charcoal border-b border-ivory-dark/60 pb-1.5 last:border-0 last:pb-0">
                    <div>
                      <span className="font-semibold text-forest">{src.food}</span>
                      <span className="text-[10px] text-charcoal-muted block">{src.serving}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-rose-900 font-mono">{src.amount}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Absorption Catalyst & Dietary Gaps (Two Columns) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Absorption Catalyst */}
          <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200/80 space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-900 flex items-center space-x-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Bioavailability & Absorption Pairings</span>
            </span>
            <p className="text-xs text-amber-950 leading-relaxed">
              {activeNutrient.absorptionPairing}
            </p>
          </div>

          {/* Potential Dietary Gaps & Safety */}
          <div className="p-4 rounded-xl bg-sky-50/60 border border-sky-200/80 space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-sky-900 flex items-center space-x-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-sky-600" />
              <span>Common Dietary Gaps & Upper Limits</span>
            </span>
            <p className="text-xs text-sky-950 leading-relaxed">
              {activeNutrient.potentialDietaryGaps}
            </p>
            <p className="text-[11px] text-sky-900/80 pt-1 font-medium border-t border-sky-100">
              {activeNutrient.safetyAndUpperLimit}
            </p>
          </div>
        </div>

        {/* Interactive Serving Calculator */}
        <div className="bg-white p-5 rounded-2xl border border-ivory-dark shadow-xs space-y-4">
          <div className="flex items-center space-x-2">
            <Calculator className="w-4 h-4 text-forest" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-forest">
              Interactive IFCT Food Nutrient Calculator
            </h4>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <div>
              <label className="block text-[11px] font-semibold text-charcoal mb-1">Select Food Item</label>
              <select
                value={calcFoodIndex}
                onChange={(e) => setCalcFoodIndex(Number(e.target.value))}
                className="w-full text-xs px-3 py-2.5 rounded-xl border border-ivory-dark bg-ivory focus:border-forest text-charcoal"
              >
                {calcSources.map((s, idx) => (
                  <option key={idx} value={idx}>
                    {s.food} ({s.type})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-charcoal mb-1">Serving Portion (Grams)</label>
              <input
                type="number"
                min="10"
                max="500"
                step="10"
                value={calcQuantityGrams}
                onChange={(e) => setCalcQuantityGrams(Math.max(10, Number(e.target.value)))}
                className="w-full text-xs px-3 py-2 rounded-xl border border-ivory-dark bg-ivory focus:border-forest text-charcoal"
              />
            </div>

            <div className="p-2.5 rounded-xl bg-sage-light text-center border border-sage/30">
              <span className="block text-[10px] uppercase font-bold text-sage">Estimated Content</span>
              <span className="text-base font-bold font-mono text-forest">
                {calculatedNutrientValue} {activeNutrient.unit}
              </span>
            </div>
          </div>
          <span className="text-[10px] text-charcoal-muted italic block">
            *Calculation uses chemical values per 100g edible portion from Indian Food Composition Tables (IFCT 2017).
          </span>
        </div>

        {/* Scientific Citation Footer */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2 text-[11px] text-charcoal-muted border-t border-ivory-dark">
          <div className="flex items-center space-x-2">
            <BookOpen className="w-3.5 h-3.5 text-sage" />
            <span>
              Reference: <strong className="text-forest">{activeReference.title}</strong> ({activeReference.publisher}, {activeReference.year})
            </span>
          </div>

          <a
            href={activeReference.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center space-x-1 text-forest hover:text-sage font-bold underline transition-colors"
          >
            <span>View Official Publication</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
};
