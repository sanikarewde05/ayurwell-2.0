import React from 'react';
import {
  CheckCircle2,
  XCircle,
  ChefHat,
  Feather,
} from 'lucide-react';
import type { DiseaseConditionProfile } from '../../data/diseaseDietData';

interface DiseaseAyurvedicLayerProps {
  condition: DiseaseConditionProfile;
  userPrakriti?: string;
}

export const DiseaseAyurvedicLayer: React.FC<DiseaseAyurvedicLayerProps> = ({
  condition,
  userPrakriti = 'Tridosha',
}) => {
  const ayur = condition.ayurvedicLayer;

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-[#E7E0D3] space-y-7">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-5">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#1B4D3E] bg-[#FAF7F2] px-3 py-1 rounded-full border border-[#E7E0D3]">
            Ayurvedic Food Guide (Pathya & Apathya)
          </span>
          <h3 className="text-xl sm:text-2xl font-serif font-bold text-gray-900 mt-1">
            Foods to Eat & Foods to Avoid
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs bg-emerald-50 text-emerald-900 border border-emerald-200 px-3 py-1.5 rounded-xl font-semibold flex items-center gap-1.5">
            <Feather className="w-3.5 h-3.5 text-emerald-700" />
            Your Prakriti: {userPrakriti}
          </span>
        </div>
      </div>

      {/* PATHYA (DOs) & APATHYA (DON'Ts) QUICK BOARD */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* PATHYA */}
        <div className="bg-emerald-50/70 border-2 border-emerald-300 rounded-3xl p-5 sm:p-6 space-y-3 shadow-xs">
          <div className="flex items-center justify-between border-b border-emerald-200 pb-2.5">
            <span className="font-serif font-bold text-emerald-950 text-base flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-700" /> Foods to Eat (Pathya)
            </span>
            <span className="text-[10px] bg-emerald-200/80 text-emerald-950 px-2 py-0.5 rounded-full font-bold uppercase">
              Recommended
            </span>
          </div>
          <div className="space-y-2">
            {condition.pathyaRecommendations.map((food, i) => (
              <div key={i} className="flex items-start gap-2.5 text-xs text-emerald-950 bg-white/70 p-2.5 rounded-xl border border-emerald-100">
                <span className="w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                  ✓
                </span>
                <span className="leading-snug font-medium">{food}</span>
              </div>
            ))}
          </div>
        </div>

        {/* APATHYA */}
        <div className="bg-rose-50/70 border-2 border-rose-300 rounded-3xl p-5 sm:p-6 space-y-3 shadow-xs">
          <div className="flex items-center justify-between border-b border-rose-200 pb-2.5">
            <span className="font-serif font-bold text-rose-950 text-base flex items-center gap-2">
              <XCircle className="w-5 h-5 text-rose-700" /> Foods to Avoid (Apathya)
            </span>
            <span className="text-[10px] bg-rose-200/80 text-rose-950 px-2 py-0.5 rounded-full font-bold uppercase">
              Avoid / Limit
            </span>
          </div>
          <div className="space-y-2">
            {condition.apathyaRestrictions.map((food, i) => (
              <div key={i} className="flex items-start gap-2.5 text-xs text-rose-950 bg-white/70 p-2.5 rounded-xl border border-rose-100">
                <span className="w-4 h-4 rounded-full bg-rose-600 text-white flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                  ✕
                </span>
                <span className="leading-snug font-medium">{food}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3 GOLDEN AYURVEDIC KITCHEN HABITS */}
      <div className="p-5 sm:p-6 rounded-3xl bg-[#FAF7F2] border border-[#E7E0D3] space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#1B4D3E] flex items-center gap-2">
            <ChefHat className="w-4 h-4 text-[#1B4D3E]" /> 3 Kitchen & Cooking Tips
          </h4>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          {ayur.traditionalPreparationTips.map((tip, idx) => (
            <div key={idx} className="p-4 bg-white rounded-2xl border border-gray-200 shadow-2xs space-y-1.5 flex flex-col justify-between">
              <div className="flex items-center gap-1.5 text-emerald-800 font-bold text-xs">
                <span className="w-5 h-5 rounded-lg bg-emerald-100 text-emerald-900 flex items-center justify-center text-[11px]">
                  {idx + 1}
                </span>
                <span>Tip #{idx + 1}</span>
              </div>
              <p className="text-gray-700 leading-relaxed text-xs">{tip}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
