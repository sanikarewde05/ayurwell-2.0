import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FlaskConical,
  Leaf,
  Lightbulb,
  ShieldAlert,
} from 'lucide-react';
import type { TwoFoodCompatibilityReport } from '../../types';
import { CompatibilityRatioCircle } from './CompatibilityRatioCircle';

interface TwoFoodResultsViewProps {
  report: TwoFoodCompatibilityReport;
}

/**
 * Duolingo-styled 3D card layout for Food Compatibility results.
 */
export const TwoFoodResultsView: React.FC<TwoFoodResultsViewProps> = ({ report }) => {
  const {
    food1Item,
    food2Item,
    resultCategories,
    dishIngredientAnalysisNotes,
    compatibilityRatio,
    ratioDisplayLabel,
    ayurvedicComponentScore,
    modernComponentScore,
    ayurvedicAssessment,
    modernScientificAssessment,
    whyCompatible,
    whyIncompatible,
    suggestedModifications,
    noModificationJustification,
  } = report;

  const categoryBadgeStyle = (category: string) => {
    switch (category) {
      case 'Established compatibility information':
        return 'bg-[#F2F6F0] border-[#87A96B] text-[#1B4D3E]';
      case 'Traditional Ayurvedic incompatibility':
        return 'bg-[#FFF5D6] border-[#FFC800] text-[#D97706]';
      case 'Established modern safety concern':
        return 'bg-[#FFDFE0] border-[#FF4B4B] text-[#D33131]';
      case 'No established harmful interaction found':
        return 'bg-[#DDF4FF] border-[#84D8FF] text-[#1899D6]';
      default:
        return 'bg-[#F7F7F7] border-[#E5E5E5] text-[#777777]';
    }
  };

  const ayurvedicBannerStyle =
    ayurvedicAssessment.status === 'INCOMPATIBLE'
      ? 'bg-[#FFF5D6] border-[#FFC800] text-[#B45309]'
      : ayurvedicAssessment.status === 'BENEFICIAL'
      ? 'bg-[#F2F6F0] border-[#87A96B] text-[#1B4D3E]'
      : 'bg-[#F7F7F7] border-[#E5E5E5] text-[#3C3C3C]';

  const modernBannerStyle =
    modernScientificAssessment.classification === 'ESTABLISHED_CONCERN'
      ? 'bg-[#FFDFE0] border-[#FF4B4B] text-[#D33131]'
      : modernScientificAssessment.classification === 'COMPLEMENTARY_BENEFIT'
      ? 'bg-[#DDF4FF] border-[#84D8FF] text-[#1899D6]'
      : 'bg-[#F7F7F7] border-[#E5E5E5] text-[#3C3C3C]';

  const hasAnyIncompatibilities =
    whyIncompatible.ayurvedicConcerns.length > 0 ||
    whyIncompatible.scientificAndSafetyConcerns.length > 0;

  return (
    <div className="space-y-5">
      {/* Selected Food Combination Card */}
      <section className="rounded-3xl bg-white/95 backdrop-blur-xs border-2 border-[#E5E5E5] border-b-[5px] p-5 sm:p-6 shadow-[0_10px_28px_-14px_rgba(27,77,62,0.12)] space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#AFAFAF]">
              Comparison Matchup
            </p>
            <h2 className="text-2xl font-extrabold text-[#3C3C3C] mt-0.5">
              {food1Item.name}{' '}
              <span className="text-[#1B4D3E] font-black mx-1">+</span>{' '}
              {food2Item.name}
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="px-3.5 py-1.5 rounded-2xl text-xs font-extrabold bg-[#DDF4FF] border-2 border-[#84D8FF] text-[#1899D6]">
              {food1Item.name} • {food1Item.isDish ? 'Dish' : 'Food'}
            </span>
            <span className="px-3.5 py-1.5 rounded-2xl text-xs font-extrabold bg-[#FFF5D6] border-2 border-[#FFC800] text-[#D97706]">
              {food2Item.name} • {food2Item.isDish ? 'Dish' : 'Food'}
            </span>
          </div>
        </div>

        {resultCategories.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {resultCategories.map((cat) => (
              <span
                key={cat}
                className={`px-3 py-1 rounded-xl text-xs font-extrabold border-2 ${categoryBadgeStyle(
                  cat
                )}`}
              >
                {cat}
              </span>
            ))}
          </div>
        )}

        {dishIngredientAnalysisNotes.length > 0 && (
          <div className="p-4 rounded-2xl bg-[#F7F7F7] border-2 border-[#E5E5E5] space-y-1.5">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#1899D6]">
              Dish Ingredients Broken Down
            </p>
            <ul className="space-y-1 text-xs font-semibold text-[#3C3C3C] list-disc pl-4">
              {dishIngredientAnalysisNotes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Gamified Score Card */}
      <CompatibilityRatioCircle
        ratio={compatibilityRatio}
        ayurvedicComponentScore={ayurvedicComponentScore}
        modernComponentScore={modernComponentScore}
        ratioDisplayLabel={ratioDisplayLabel}
      />

      {/* Side-by-Side Assessments: Ayurvedic (Green) & Modern Scientific (Blue) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Ayurvedic Assessment */}
        <article className="rounded-3xl bg-white/95 backdrop-blur-xs border-2 border-[#87A96B] border-b-[5px] p-5 sm:p-6 shadow-[0_10px_28px_-14px_rgba(27,77,62,0.12)] space-y-3.5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#1B4D3E] border-b-4 border-[#12352B] text-white flex items-center justify-center shrink-0">
              <Leaf className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#1B4D3E]">
                Ayurvedic Assessment
              </p>
              <h3 className="text-base sm:text-lg font-extrabold text-[#3C3C3C] leading-snug">
                {ayurvedicAssessment.classification}
              </h3>
            </div>
          </div>

          <div className={`px-3.5 py-2.5 rounded-2xl border-2 text-xs font-extrabold ${ayurvedicBannerStyle}`}>
            {ayurvedicAssessment.traditionalCompatibilityLabel}
          </div>

          <div className="space-y-2 text-xs sm:text-sm text-[#3C3C3C] leading-relaxed">
            <p>
              <strong className="font-extrabold text-[#1B4D3E]">Reasoning:</strong>{' '}
              {ayurvedicAssessment.reason}
            </p>
            <p className="text-[#555555]">
              <strong className="font-bold text-[#3C3C3C]">Classical Principles:</strong>{' '}
              {ayurvedicAssessment.relevantPrinciples}
            </p>
            <p className="text-[#555555]">
              <strong className="font-bold text-[#3C3C3C]">Dosha & Agni:</strong>{' '}
              {ayurvedicAssessment.doshaAndAgniNote}
            </p>
          </div>
        </article>

        {/* Modern Scientific Assessment */}
        <article className="rounded-3xl bg-white/95 backdrop-blur-xs border-2 border-[#84D8FF] border-b-[5px] p-5 sm:p-6 shadow-[0_10px_28px_-14px_rgba(27,77,62,0.12)] space-y-3.5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#1CB0F6] border-b-4 border-[#1899D6] text-white flex items-center justify-center shrink-0">
              <FlaskConical className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#1899D6]">
                Modern Scientific Assessment
              </p>
              <h3 className="text-base sm:text-lg font-extrabold text-[#3C3C3C] leading-snug">
                Nutritional & Clinical Evidence
              </h3>
            </div>
          </div>

          <div className={`px-3.5 py-2.5 rounded-2xl border-2 text-xs font-extrabold ${modernBannerStyle}`}>
            Harmful Interaction Established? {modernScientificAssessment.harmfulInteractionEstablished}
          </div>

          <div className="space-y-2 text-xs sm:text-sm text-[#3C3C3C] leading-relaxed">
            <p>
              <strong className="font-extrabold text-[#1899D6]">Scientific Explanation:</strong>{' '}
              {modernScientificAssessment.scientificExplanation}
            </p>
            <p className="text-[#555555]">
              <strong className="font-bold text-[#3C3C3C]">Evidence Level:</strong>{' '}
              {modernScientificAssessment.evidenceLevel}
            </p>
          </div>
        </article>
      </div>

      {/* Why Compatible & Potential Incompatibilities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="rounded-3xl bg-white/95 backdrop-blur-xs border-2 border-[#E5E5E5] border-b-[5px] p-5 sm:p-6 shadow-[0_10px_28px_-14px_rgba(27,77,62,0.12)] space-y-3.5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#F2F6F0] border-2 border-[#87A96B] text-[#1B4D3E] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#1B4D3E]">
                Positives & Synergy
              </p>
              <h3 className="text-base sm:text-lg font-extrabold text-[#3C3C3C]">
                Why This Combination Is Compatible
              </h3>
            </div>
          </div>

          {whyCompatible.length > 0 ? (
            <ul className="space-y-2 text-xs sm:text-sm font-medium text-[#3C3C3C] list-disc pl-5 leading-relaxed">
              {whyCompatible.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          ) : (
            <p className="text-xs sm:text-sm font-semibold text-[#777777] p-3.5 rounded-2xl bg-[#F7F7F7] border-2 border-[#E5E5E5]">
              No verified nutritional synergy or positive pairing data is currently available.
            </p>
          )}
        </section>

        <section className="rounded-3xl bg-white/95 backdrop-blur-xs border-2 border-[#E5E5E5] border-b-[5px] p-5 sm:p-6 shadow-[0_10px_28px_-14px_rgba(27,77,62,0.12)] space-y-3.5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#FFF5D6] border-2 border-[#FFC800] text-[#D97706] flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#D97706]">
                Watch Out
              </p>
              <h3 className="text-base sm:text-lg font-extrabold text-[#3C3C3C]">
                Potential Incompatibilities
              </h3>
            </div>
          </div>

          {hasAnyIncompatibilities ? (
            <div className="space-y-2.5">
              {whyIncompatible.ayurvedicConcerns.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-[#FFF5D6] border-2 border-[#FFC800] space-y-1">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#B45309]">
                    Ayurvedic Considerations
                  </p>
                  <ul className="space-y-1 text-xs font-semibold text-[#78350F] list-disc pl-4">
                    {whyIncompatible.ayurvedicConcerns.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {whyIncompatible.scientificAndSafetyConcerns.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-[#FFDFE0] border-2 border-[#FF4B4B] space-y-1">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#D33131] flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    Allergies, Absorption & Food Safety
                  </p>
                  <ul className="space-y-1 text-xs font-semibold text-[#991B1B] list-disc pl-4">
                    {whyIncompatible.scientificAndSafetyConcerns.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs sm:text-sm font-bold text-[#1B4D3E] p-3.5 rounded-2xl bg-[#F2F6F0] border-2 border-[#87A96B]">
              No established traditional incompatibility or clinical hazard found.
            </p>
          )}
        </section>
      </div>

      {/* Suggested Alternatives or Modifications */}
      <section className="rounded-3xl bg-white/95 backdrop-blur-xs border-2 border-[#FFC800] border-b-[5px] p-5 sm:p-6 shadow-[0_10px_28px_-14px_rgba(27,77,62,0.12)] space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#FFC800] border-b-4 border-[#E5A400] text-white flex items-center justify-center shrink-0">
            <Lightbulb className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#D97706]">
              Pro Tips
            </p>
            <h3 className="text-base sm:text-lg font-extrabold text-[#3C3C3C]">
              Suggested Alternatives or Modifications
            </h3>
          </div>
        </div>

        {suggestedModifications.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {suggestedModifications.map((mod) => (
              <div
                key={mod.title}
                className="p-4 rounded-2xl bg-[#FFFDF2] border-2 border-[#FFE89C] border-b-4 space-y-1.5"
              >
                <h4 className="text-sm font-extrabold text-[#1B4D3E]">{mod.title}</h4>
                <p className="text-xs sm:text-sm font-semibold text-[#3C3C3C] leading-relaxed">
                  {mod.recommendation}
                </p>
                <p className="text-xs font-medium text-[#777777] leading-relaxed pt-0.5">
                  <strong className="font-bold text-[#3C3C3C]">Why this helps:</strong>{' '}
                  {mod.reasonWhyItHelps}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs sm:text-sm font-semibold text-[#777777] p-3.5 rounded-2xl bg-[#F7F7F7] border-2 border-[#E5E5E5]">
            {noModificationJustification ||
              'No specific modification is scientifically or traditionally justified for this combination.'}
          </p>
        )}
      </section>
    </div>
  );
};
