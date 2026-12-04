import React from 'react';
import { Award } from 'lucide-react';

interface CompatibilityRatioCircleProps {
  ratio: number | null;
  ayurvedicComponentScore: number | null;
  modernComponentScore: number | null;
  ratioDisplayLabel: string;
}

/** Playful neutral balance illustration when validated pair data is insufficient. */
const NeutralDuoIllustration: React.FC = () => (
  <svg
    viewBox="0 0 120 120"
    className="w-28 h-28 shrink-0"
    fill="none"
    aria-hidden="true"
  >
    <circle cx="60" cy="60" r="54" fill="#F0F4F8" stroke="#E5E5E5" strokeWidth="4" />
    <rect x="34" y="48" width="52" height="8" rx="4" fill="#1CB0F6" />
    <path d="M60 32V82" stroke="#AFAFAF" strokeWidth="5" strokeLinecap="round" />
    <path d="M44 82H76" stroke="#AFAFAF" strokeWidth="5" strokeLinecap="round" />
    <circle cx="38" cy="64" r="10" fill="#87A96B" stroke="#1B4D3E" strokeWidth="3" />
    <circle cx="82" cy="64" r="10" fill="#FFC800" stroke="#E5A400" strokeWidth="3" />
    <circle cx="60" cy="28" r="6" fill="#CE82FF" />
  </svg>
);

/**
 * Duolingo-style gamified progress ring & dual horizontal XP bars
 * for Compatibility Score visualization.
 */
export const CompatibilityRatioCircle: React.FC<CompatibilityRatioCircleProps> = ({
  ratio,
  ayurvedicComponentScore,
  modernComponentScore,
  ratioDisplayLabel,
}) => {
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const clamped = ratio !== null ? Math.max(0, Math.min(100, ratio)) : 0;
  const dashOffset = circumference - (clamped / 100) * circumference;

  if (ratio === null) {
    return (
      <section className="rounded-3xl bg-white/95 backdrop-blur-xs border-2 border-[#E5E5E5] border-b-[5px] p-5 sm:p-6 shadow-[0_10px_28px_-14px_rgba(27,77,62,0.14)]">
        <div className="flex flex-col md:flex-row items-center gap-5">
          <NeutralDuoIllustration />
          <div className="flex-1 space-y-2 text-center md:text-left">
            <span className="inline-block px-3 py-1 rounded-xl bg-[#F7F7F7] border-2 border-[#E5E5E5] text-[11px] font-extrabold uppercase tracking-wider text-[#777777]">
              Score Not Calculated
            </span>
            <h3 className="text-xl font-extrabold text-[#3C3C3C]">
              Insufficient Validated Pair Evidence
            </h3>
          </div>
        </div>
      </section>
    );
  }

  const ringColor =
    ratio >= 80
      ? '#1B4D3E' // Website Forest Green
      : ratio >= 55
      ? '#FF9600' // Duo Fox Orange
      : '#FF4B4B'; // Duo Cardinal Red

  const tierLabel =
    ratio >= 85
      ? 'Great Match!'
      : ratio >= 70
      ? 'Mostly Compatible'
      : ratio >= 50
      ? 'Mixed Balance'
      : 'Use Caution';

  const tierBg =
    ratio >= 80
      ? 'bg-[#F2F6F0] text-[#1B4D3E] border-[#87A96B]'
      : ratio >= 55
      ? 'bg-[#FFF5D6] text-[#D97706] border-[#FFC800]'
      : 'bg-[#FFDFE0] text-[#D33131] border-[#FF4B4B]';

  return (
    <section className="rounded-3xl bg-white/95 backdrop-blur-xs border-2 border-[#E5E5E5] border-b-[5px] p-5 sm:p-7 shadow-[0_10px_28px_-14px_rgba(27,77,62,0.14)]">
      <div className="flex flex-col md:flex-row items-center gap-6 sm:gap-8">
        {/* Gamified Ring Meter */}
        <div className="relative w-40 h-40 flex items-center justify-center shrink-0">
          <svg className="w-40 h-40 -rotate-90" viewBox="0 0 140 140" aria-hidden="true">
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="#F7F7F7"
              stroke="#E5E5E5"
              strokeWidth="12"
            />
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke={ringColor}
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-all duration-700 ease-out"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#AFAFAF]">
              SCORE
            </span>
            <div className="mt-0.5 flex items-baseline gap-0.5">
              <span className="text-3xl font-black text-[#3C3C3C]">{ratio}</span>
              <span className="text-xs font-extrabold text-[#AFAFAF]">/100</span>
            </div>
          </div>
        </div>

        {/* XP-style Sub-bars */}
        <div className="flex-1 w-full space-y-4 text-center md:text-left">
          <div className="flex flex-wrap items-center justify-center md:justify-between gap-2">
            <h3 className="text-xl sm:text-2xl font-extrabold text-[#3C3C3C]">
              Compatibility Score: {ratioDisplayLabel}
            </h3>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl border-2 text-xs font-extrabold uppercase ${tierBg}`}
            >
              <Award className="w-3.5 h-3.5" />
              {tierLabel}
            </span>
          </div>

          {ayurvedicComponentScore !== null && modernComponentScore !== null && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="p-3.5 rounded-2xl bg-[#DDF4FF]/65 border-2 border-[#84D8FF] text-left">
                <div className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-[#1899D6]">
                  <span>Modern Nutrition</span>
                  <span>{modernComponentScore} / 60</span>
                </div>
                <div className="mt-2 h-3.5 rounded-full bg-white border border-[#84D8FF] overflow-hidden p-0.5">
                  <div
                    className="h-full rounded-full bg-[#1CB0F6] transition-all duration-500"
                    style={{ width: `${Math.round((modernComponentScore / 60) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#F2F6F0] border-2 border-[#87A96B] text-left">
                <div className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-[#1B4D3E]">
                  <span>Ayurvedic Harmony</span>
                  <span>{ayurvedicComponentScore} / 40</span>
                </div>
                <div className="mt-2 h-3.5 rounded-full bg-white border border-[#87A96B] overflow-hidden p-0.5">
                  <div
                    className="h-full rounded-full bg-[#1B4D3E] transition-all duration-500"
                    style={{ width: `${Math.round((ayurvedicComponentScore / 40) * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
