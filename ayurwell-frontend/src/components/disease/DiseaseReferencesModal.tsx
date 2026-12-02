import React from 'react';
import {
  BookOpen,
  ExternalLink,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  SCIENTIFIC_REFERENCES,
  type ScientificReference,
} from '../../data/diseaseDietData';

interface DiseaseReferencesModalProps {
  isOpen: boolean;
  onClose: () => void;
  highlightKey?: string | null;
}

export const DiseaseReferencesModal: React.FC<DiseaseReferencesModalProps> = ({
  isOpen,
  onClose,
  highlightKey,
}) => {
  if (!isOpen) return null;

  const referencesList: ScientificReference[] = Object.values(SCIENTIFIC_REFERENCES);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-in fade-in overflow-y-auto">
      <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-3xl w-full shadow-2xl border border-[#E7E0D3] space-y-6 my-8 max-h-[90vh] flex flex-col">
        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#1B4D3E] text-white flex items-center justify-center shadow-xs">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 block">
                Evidence-Based Scientific Library
              </span>
              <h3 className="text-xl font-serif font-bold text-gray-900">
                Authoritative Clinical Citations & Guidelines
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 transition-all font-bold"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* SUMMARY BADGE */}
        <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D3] text-xs text-gray-700 flex items-start gap-3 shrink-0">
          <ShieldCheck className="w-5 h-5 text-[#1B4D3E] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-medium text-gray-900">
              Rigorous Dual-Evidence Architecture (Modern Medical Guidelines + Authentic Ayurveda)
            </p>
            <p className="text-[11px] text-gray-600 leading-relaxed">
              Every nutrient requirement, portion recommendation, and drug-nutrient interaction rule in AyurWell is
              verified against Level I clinical trials, ICMR-NIN 2024 nutrient targets, IFCT 2017 lab compositions, and
              international guideline consensus.
            </p>
          </div>
        </div>

        {/* REFERENCES LIST (SCROLLABLE) */}
        <div className="space-y-4 overflow-y-auto pr-1">
          {referencesList.map((ref) => {
            const isHighlighted = highlightKey === ref.key;
            return (
              <div
                key={ref.key}
                className={`p-5 rounded-2xl border transition-all text-xs space-y-2.5 ${
                  isHighlighted
                    ? 'bg-emerald-50/70 border-emerald-500 shadow-sm ring-1 ring-emerald-500'
                    : 'bg-white border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-900 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                      {ref.jurisdiction}
                    </span>
                    <span className="text-[10px] font-semibold text-gray-500">
                      Pub: {ref.year}
                    </span>
                  </div>
                  <span className="text-[10px] font-semibold bg-gray-100 text-gray-700 px-2 py-0.5 rounded-md self-start sm:self-auto">
                    {ref.evidenceLevel}
                  </span>
                </div>

                <div>
                  <h4 className="font-serif font-bold text-gray-900 text-sm">{ref.title}</h4>
                  <p className="text-[11px] text-gray-600 mt-0.5">{ref.publisher}</p>
                </div>

                <div className="p-3 bg-gray-50 rounded-xl text-[11px] text-gray-700 leading-relaxed">
                  <strong className="text-gray-900">Clinical Scope:</strong> {ref.scope}
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[10px] text-gray-400">
                    Last reviewed: {ref.lastReviewedDate}
                  </span>
                  <a
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#1B4D3E] hover:underline text-[11px]"
                  >
                    <span>Read Official Document</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {/* FOOTER */}
        <div className="border-t border-gray-100 pt-3 flex items-center justify-between text-xs text-gray-500 shrink-0">
          <span>AyurWell Clinical Nutrition Evidence Base</span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#1B4D3E] text-white rounded-xl hover:bg-emerald-900 font-medium transition-all"
          >
            Close Library
          </button>
        </div>
      </div>
    </div>
  );
};
