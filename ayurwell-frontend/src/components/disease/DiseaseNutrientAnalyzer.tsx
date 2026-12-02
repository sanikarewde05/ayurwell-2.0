import React, { useState } from 'react';
import {
  Flame,
  ChevronDown,
  ChevronUp,
  ShieldAlert,
  Apple,
  Egg,
} from 'lucide-react';
import {
  DISEASE_NUTRIENTS,
  type DiseaseNutrientProfile,
} from '../../data/diseaseDietData';

interface DiseaseNutrientAnalyzerProps {
  conditionName: string;
  nutrientIds: string[];
  onOpenReferenceModal?: (refKey: string) => void;
}

export const DiseaseNutrientAnalyzer: React.FC<DiseaseNutrientAnalyzerProps> = ({
  conditionName,
  nutrientIds,
}) => {
  const [expandedNutrient, setExpandedNutrient] = useState<string | null>(
    nutrientIds.length > 0 ? nutrientIds[0] : null
  );
  const [dietFilter, setDietFilter] = useState<'ALL' | 'VEG' | 'NON_VEG'>('ALL');

  const nutrients: DiseaseNutrientProfile[] = nutrientIds
    .map((id) => DISEASE_NUTRIENTS[id])
    .filter(Boolean);

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-[#E7E0D3] space-y-7">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-5">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#1B4D3E] bg-[#FAF7F2] px-3 py-1 rounded-full border border-[#E7E0D3]">
            Key Nutrients & Indian Food Sources
          </span>
          <h3 className="text-xl sm:text-2xl font-serif font-bold text-gray-900 mt-1">
            Target Nutrients for {conditionName}
          </h3>
        </div>

        {/* DIET TOGGLE */}
        <div className="flex items-center gap-1 bg-[#FAF7F2] p-1 rounded-2xl border border-[#E7E0D3] self-start sm:self-center">
          <button
            onClick={() => setDietFilter('ALL')}
            className={`text-xs px-3.5 py-1.5 rounded-xl font-semibold transition-all ${
              dietFilter === 'ALL'
                ? 'bg-[#1B4D3E] text-white shadow-xs'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            All Sources
          </button>
          <button
            onClick={() => setDietFilter('VEG')}
            className={`text-xs px-3.5 py-1.5 rounded-xl font-semibold flex items-center gap-1 transition-all ${
              dietFilter === 'VEG'
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Apple className="w-3.5 h-3.5 text-emerald-300" /> Veg
          </button>
          <button
            onClick={() => setDietFilter('NON_VEG')}
            className={`text-xs px-3.5 py-1.5 rounded-xl font-semibold flex items-center gap-1 transition-all ${
              dietFilter === 'NON_VEG'
                ? 'bg-amber-700 text-white shadow-xs'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Egg className="w-3.5 h-3.5 text-amber-300" /> Non-Veg
          </button>
        </div>
      </div>

      {/* NUTRIENT CARDS */}
      <div className="space-y-4">
        {nutrients.map((nutrient) => {
          const isExpanded = expandedNutrient === nutrient.id;

          return (
            <div
              key={nutrient.id}
              className={`rounded-3xl border transition-all overflow-hidden ${
                isExpanded
                  ? 'bg-white border-[#1B4D3E] shadow-sm ring-1 ring-[#1B4D3E]/10'
                  : 'bg-[#FAF7F2]/40 border-gray-200 hover:border-gray-300'
              }`}
            >
              {/* COMPACT CARD HEADER */}
              <button
                onClick={() => setExpandedNutrient(isExpanded ? null : nutrient.id)}
                className="w-full text-left p-5 sm:p-6 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 transition-all ${
                      isExpanded
                        ? 'bg-[#1B4D3E] text-white shadow-xs'
                        : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    }`}
                  >
                    <Flame className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-serif font-bold text-gray-900 text-base sm:text-lg">
                        {nutrient.name}
                      </h4>
                      <span className="text-xs font-bold bg-emerald-100 text-emerald-950 px-2.5 py-0.5 rounded-full border border-emerald-200">
                        Goal: {nutrient.targetIntake}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 line-clamp-1 mt-0.5">
                      {nutrient.conditionRelevance[conditionName] || nutrient.functionInBody}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs text-[#1B4D3E] font-semibold hidden sm:inline">
                    {isExpanded ? 'Collapse' : 'View Food Sources & Pairing'}
                  </span>
                  <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </div>
              </button>

              {/* EXPANDED CONTENT */}
              {isExpanded && (
                <div className="p-5 sm:p-7 border-t border-gray-100 bg-white space-y-5 text-xs text-gray-700">
                  {/* FOOD TILES */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-gray-800 block">
                        Top Indian Food Sources (Content per Serving)
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {/* VEGETARIAN FOOD SOURCES */}
                      {dietFilter !== 'NON_VEG' &&
                        nutrient.foodSources.vegetarian.map((src, i) => (
                          <div
                            key={i}
                            className="p-3.5 rounded-2xl border border-gray-200 hover:border-emerald-300 bg-[#FAF7F2]/50 hover:bg-emerald-50/30 transition-all flex items-center justify-between gap-2"
                          >
                            <div className="space-y-0.5 min-w-0">
                              <span className="font-bold text-gray-900 text-xs block truncate">
                                {src.food}
                              </span>
                              <span className="text-[11px] text-gray-500 block">
                                Serving: {src.serving}
                              </span>
                            </div>
                            <div className="text-right shrink-0">
                              <span className="font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md text-xs block">
                                {src.amount}
                              </span>
                              {src.ifctCode && (
                                <span className="text-[9px] text-gray-400 block mt-0.5 font-mono">
                                  #{src.ifctCode}
                                </span>
                              )}
                            </div>
                          </div>
                        ))}

                      {/* NON-VEGETARIAN FOOD SOURCES */}
                      {dietFilter !== 'VEG' &&
                        nutrient.foodSources.nonVegetarian.map((src, i) => (
                          <div
                            key={`nv-${i}`}
                            className="p-3.5 rounded-2xl border border-amber-200 hover:border-amber-300 bg-amber-50/30 transition-all flex items-center justify-between gap-2"
                          >
                            <div className="space-y-0.5 min-w-0">
                              <span className="font-bold text-gray-900 text-xs block truncate">
                                {src.food}
                              </span>
                              <span className="text-[11px] text-gray-500 block">
                                Serving: {src.serving}
                              </span>
                            </div>
                            <span className="font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded-md text-xs shrink-0">
                              {src.amount}
                            </span>
                          </div>
                        ))}
                    </div>
                  </div>

                  {/* SAFETY LIMIT */}
                  {nutrient.safetyPrecaution && (
                    <div className="flex items-center gap-2 text-rose-800 font-medium border-t border-gray-100 pt-3 text-xs">
                      <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
                      <span>{nutrient.safetyPrecaution}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
