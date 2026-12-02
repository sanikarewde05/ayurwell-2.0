import React, { useState } from 'react';
import type { WomensHealthStage } from '../../types';
import { WOMENS_HEALTH_JOURNEYS } from '../../data/womensHealthData';
import {
  Sparkles,
  CheckCircle2,
  CookingPot,
  AlertTriangle,
  Sun,
  CloudRain,
  Leaf,
  Snowflake,
} from 'lucide-react';

interface WomensAyurvedicLayerProps {
  currentStage: WomensHealthStage;
  userPrakriti?: string;
  onOpenQuiz?: () => void;
}

export const WomensAyurvedicLayer: React.FC<WomensAyurvedicLayerProps> = ({
  currentStage,
  userPrakriti = 'Vata-Pitta',
  onOpenQuiz,
}) => {
  const journey = WOMENS_HEALTH_JOURNEYS[currentStage] || WOMENS_HEALTH_JOURNEYS.MENSTRUATION;
  const { ayurvedicPrinciples } = journey;

  const [selectedSeason, setSelectedSeason] = useState<'Grishma' | 'Varsha' | 'Sharad' | 'Hemant'>('Sharad');

  const SEASONAL_GUIDELINES: Record<
    string,
    {
      name: string;
      shortSeason: string;
      english: string;
      dosha: string;
      advice: string;
      diet: string;
      emoji: string;
      headerGradient: string;
      badgeBg: string;
      cardTint: string;
      accentText: string;
      icon: React.ReactNode;
    }
  > = {
    Grishma: {
      name: 'Grishma Ritu',
      shortSeason: 'Summer',
      english: 'Summer (May – June)',
      dosha: 'Pitta accumulates, Kapha pacifies',
      advice: 'Minimize pungent, salty, and sour foods. Prioritize cooling fluids, sweet fruits, tender coconut water, and mint.',
      diet: 'Sattu coolers, sweet lime, sabja seeds, watermelon, and light moong dal.',
      emoji: '☀️',
      headerGradient: 'from-[#174B3A] via-[#8F6214] to-[#D94F76]',
      badgeBg: 'bg-[#F3B94F] text-[#174B3A]',
      cardTint: 'bg-gradient-to-br from-[#F1E2C9]/85 via-[#FFF8F4] to-[#FDEBF0]/70 border-[#F3B94F]',
      accentText: 'text-[#8F6214]',
      icon: <Sun className="w-5 h-5" />,
    },
    Varsha: {
      name: 'Varsha Ritu',
      shortSeason: 'Monsoon',
      english: 'Monsoon (July – August)',
      dosha: 'Vata aggravates, Pitta accumulates, Agni weakens',
      advice: 'Agni is vulnerable due to damp humidity. Consume freshly cooked, hot meals. Use mild digestive spices (ginger, hing, cumin). Boil all drinking water.',
      diet: 'Warm roasted corn, moong khichdi with ghee, garlic rasam, and cooked squashes.',
      emoji: '🌧️',
      headerGradient: 'from-[#174B3A] via-[#1F6B54] to-[#174B3A]',
      badgeBg: 'bg-[#E8F0E7] text-[#174B3A]',
      cardTint: 'bg-gradient-to-br from-[#E8F0E7]/90 via-[#FFF8F4] to-[#F1E2C9]/55 border-[#174B3A]/35',
      accentText: 'text-[#174B3A]',
      icon: <CloudRain className="w-5 h-5" />,
    },
    Sharad: {
      name: 'Sharad Ritu',
      shortSeason: 'Autumn',
      english: 'Autumn (September – October)',
      dosha: 'Pitta aggravates naturally',
      advice: 'Body releases accumulated heat. Avoid heavy oily foods and excess red chilies. Favor ghee, sweet, bitter, and astringent tastes.',
      diet: 'Amla juice, cow ghee, pomegranates, green leafy vegetables, and soaked raisins.',
      emoji: '🍂',
      headerGradient: 'from-[#80516F] via-[#D94F76] to-[#174B3A]',
      badgeBg: 'bg-[#F7C7D5] text-[#80516F]',
      cardTint: 'bg-gradient-to-br from-[#F4EAF1]/90 via-[#FFF8F4] to-[#FDEBF0]/75 border-[#D94F76]/40',
      accentText: 'text-[#D94F76]',
      icon: <Leaf className="w-5 h-5" />,
    },
    Hemant: {
      name: 'Hemant & Shishir Ritu',
      shortSeason: 'Winter',
      english: 'Winter (November – February)',
      dosha: 'Agni is strongest; Vata pacified by nourishment',
      advice: 'Digestive capacity is naturally robust. Wholesome, energy-dense foods, sesame seeds, ragi, and nuts provide steady warmth and vitality.',
      diet: 'Bajra rotis with ghee, sesame-jaggery laddoos, warm milk with nutmeg, and hearty vegetable stews.',
      emoji: '❄️',
      headerGradient: 'from-[#174B3A] via-[#80516F] to-[#174B3A]',
      badgeBg: 'bg-[#F3B94F] text-[#174B3A]',
      cardTint: 'bg-gradient-to-br from-[#E8F0E7]/85 via-[#FFF8F4] to-[#F4EAF1]/75 border-[#80516F]/35',
      accentText: 'text-[#80516F]',
      icon: <Snowflake className="w-5 h-5" />,
    },
  };

  const activeSeasonMeta = SEASONAL_GUIDELINES[selectedSeason];

  return (
    <div className="space-y-6">
      {/* 1. RITUCHARYA (SEASONAL NUTRITION GUIDE) — SHIFTED TO FIRST & ANIMATED */}
      <div className="bg-[#FFF8F4]/98 backdrop-blur-md rounded-3xl border-2 border-[#80516F]/30 shadow-xl overflow-hidden transition-all duration-300 hover:shadow-2xl">
        {/* Vibrant Animated Gradient Banner Header */}
        <div className={`bg-gradient-to-r ${activeSeasonMeta.headerGradient} px-6 sm:px-8 py-6 text-white relative overflow-hidden border-b-4 border-[#F3B94F] transition-all duration-500`}>
          {/* Animated ambient floating orbs & gentle shimmer */}
          <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-[#F3B94F]/25 blur-2xl animate-float-slow pointer-events-none" />
          <div className="absolute left-1/4 -bottom-16 w-44 h-44 rounded-full bg-[#F7C7D5]/20 blur-2xl animate-float-gentle pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 animate-shimmer-sweep pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex items-start sm:items-center space-x-4">
              {/* Animated Seasonal Emblem */}
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white/15 backdrop-blur-md border-2 border-[#F3B94F]/80 flex items-center justify-center shrink-0 shadow-lg animate-float-slow">
                <span className="text-3xl sm:text-4xl drop-shadow">{activeSeasonMeta.emoji}</span>
              </div>

              <div>
                <h3 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">
                  Harmonizing Your Nutrition with the Seasons
                </h3>
              </div>
            </div>

            {/* Animated Season Selector Tabs */}
            <div className="flex flex-wrap gap-2 bg-black/20 backdrop-blur-md p-2 rounded-2xl border border-white/20">
              {Object.keys(SEASONAL_GUIDELINES).map((seasonKey) => {
                const s = SEASONAL_GUIDELINES[seasonKey];
                const isActive = selectedSeason === seasonKey;
                return (
                  <button
                    key={seasonKey}
                    type="button"
                    onClick={() => setSelectedSeason(seasonKey as any)}
                    className={`text-sm px-3.5 py-2 rounded-xl font-bold transition-all duration-300 cursor-pointer flex items-center space-x-2 ${
                      isActive
                        ? 'bg-[#FFF8F4] text-[#174B3A] shadow-lg scale-[1.04] ring-2 ring-[#F3B94F]'
                        : 'bg-white/10 text-white hover:bg-white/25 hover:-translate-y-0.5 border border-white/15'
                    }`}
                  >
                    <span className={`${isActive ? 'text-[#D94F76] animate-pulse-subtle' : 'text-[#F3B94F]'}`}>
                      {s.icon}
                    </span>
                    <span>{s.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Selected Season Animated Content Body */}
        <div className="p-6 sm:p-8">
          <div
            key={selectedSeason}
            className={`${activeSeasonMeta.cardTint} p-6 rounded-3xl border-2 space-y-5 shadow-md animate-in fade-in duration-300 transition-all`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#174B3A]/15 pb-4">
              <div className="flex items-center space-x-3.5">
                <div className="w-12 h-12 rounded-2xl bg-white border-2 border-[#F3B94F] shadow-sm flex items-center justify-center text-2xl animate-pulse-subtle">
                  {activeSeasonMeta.emoji}
                </div>
                <div>
                  <h4 className="text-xl sm:text-2xl font-serif font-bold text-[#174B3A]">
                    {activeSeasonMeta.name} – {activeSeasonMeta.english}
                  </h4>
                  <p className={`text-sm font-extrabold mt-0.5 flex items-center space-x-1.5 ${activeSeasonMeta.accentText}`}>
                    <Sparkles className="w-4 h-4 text-[#F3B94F] animate-pulse" />
                    <span>Dosha State: {activeSeasonMeta.dosha}</span>
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center space-x-2 text-sm font-extrabold px-4 py-1.5 rounded-full bg-[#174B3A] text-white shadow-sm">
                <span className="w-2 h-2 rounded-full bg-[#F3B94F] animate-pulse" />
                <span>Indian Seasonal Rhythm</span>
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-1">
              <div className="group bg-[#FFF8F4] p-5 rounded-2xl border-2 border-[#174B3A]/20 border-l-4 border-l-[#174B3A] text-sm space-y-2 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                <div className="flex items-center justify-between">
                  <strong className="text-[#174B3A] font-extrabold text-base">
                    Seasonal Living Advice
                  </strong>
                  <span className="w-8 h-8 rounded-xl bg-[#E8F0E7] text-[#174B3A] flex items-center justify-center group-hover:rotate-6 transition-transform duration-300">
                    {activeSeasonMeta.icon}
                  </span>
                </div>
                <p className="text-[#263B32] leading-relaxed font-sans">
                  {activeSeasonMeta.advice}
                </p>
              </div>

              <div className="group bg-[#FFF8F4] p-5 rounded-2xl border-2 border-[#D94F76]/25 border-l-4 border-l-[#D94F76] text-sm space-y-2 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                <div className="flex items-center justify-between">
                  <strong className="text-[#D94F76] font-extrabold text-base">
                    Recommended Seasonal Ahara
                  </strong>
                  <span className="w-8 h-8 rounded-xl bg-[#FDEBF0] text-[#D94F76] flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <Sparkles className="w-4 h-4" />
                  </span>
                </div>
                <p className="text-[#263B32] leading-relaxed font-sans">
                  {activeSeasonMeta.diet}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. HEADER CARD — Deep Emerald with Gold & Berry Pink accents */}
      <div className="bg-gradient-to-br from-[#174B3A] via-[#1B5844] to-[#11392C] text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden border-2 border-[#174B3A]">
        {/* Subtle decorative circles */}
        <div className="absolute -right-20 -top-20 w-64 h-64 rounded-full bg-[#F3B94F]/20 blur-2xl pointer-events-none" />
        <div className="absolute -left-20 -bottom-20 w-64 h-64 rounded-full bg-[#D94F76]/20 blur-2xl pointer-events-none" />

        <div className="relative z-10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-white/15 backdrop-blur-md border border-[#F3B94F]/60 text-[#F1E2C9] text-sm font-bold">
              <Sparkles className="w-3.5 h-3.5 text-[#F3B94F]" />
              <span>Personalized Ayurvedic Integration Layer</span>
            </div>

            {userPrakriti && (
              <div className="flex items-center space-x-2 bg-white/15 px-3.5 py-1.5 rounded-full text-sm font-bold text-white border border-white/25">
                <span>Active Prakriti:</span>
                <span className="text-[#F3B94F] underline">{userPrakriti}</span>
                {onOpenQuiz && (
                  <button
                    onClick={onOpenQuiz}
                    className="ml-2 text-xs bg-[#D94F76] hover:bg-[#BE3E63] text-white px-2.5 py-0.5 rounded-full transition-colors cursor-pointer font-bold shadow-xs"
                  >
                    Retake Quiz
                  </button>
                )}
              </div>
            )}
          </div>

          <h2 className="text-2xl sm:text-3xl font-serif font-bold tracking-wide text-white">
            {journey.title} – Ayurvedic Dietary Principles
          </h2>
        </div>
      </div>

      {/* 3. PREPARATION GUIDELINES & CAUTIONS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* RECOMMENDED PREPARATIONS */}
        <div className="bg-[#FFF8F4]/98 backdrop-blur-md rounded-3xl p-6 sm:p-7 border-2 border-[#174B3A]/20 border-t-4 border-t-[#174B3A] shadow-lg space-y-4">
          <div className="flex items-center space-x-2.5 border-b border-[#E6D9CE] pb-3">
            <CookingPot className="w-5 h-5 text-[#F3B94F]" />
            <h3 className="text-xl font-serif font-bold text-[#174B3A]">
              Traditional Indian Meal Preparation Guidelines
            </h3>
          </div>

          <ul className="space-y-3">
            {ayurvedicPrinciples.preparationGuidelines.map((guideline, i) => (
              <li key={i} className="flex items-start space-x-3 text-sm sm:text-base text-[#263B32]">
                <CheckCircle2 className="w-4 h-4 text-[#174B3A] shrink-0 mt-0.5" />
                <span className="leading-relaxed">{guideline}</span>
              </li>
            ))}
            <li className="flex items-start space-x-3 text-sm sm:text-base text-[#263B32]">
              <CheckCircle2 className="w-4 h-4 text-[#174B3A] shrink-0 mt-0.5" />
              <span className="leading-relaxed">
                <strong>Cast-Iron Cooking:</strong> Cooking vegetable curries in seasoned cast-iron pans increases available non-heme iron content significantly.
              </span>
            </li>
            <li className="flex items-start space-x-3 text-sm sm:text-base text-[#263B32]">
              <CheckCircle2 className="w-4 h-4 text-[#174B3A] shrink-0 mt-0.5" />
              <span className="leading-relaxed">
                <strong>Soaking & Sprouting:</strong> Overnight soaking of lentils and millets neutralizes anti-nutrients (phytic acid), substantially improving mineral bioavailability.
              </span>
            </li>
          </ul>
        </div>

        {/* TRADITIONAL CAUTIONS */}
        <div className="bg-[#FFF8F4]/98 backdrop-blur-md rounded-3xl p-6 sm:p-7 border-2 border-[#D94F76]/30 border-t-4 border-t-[#D94F76] shadow-lg space-y-4">
          <div className="flex items-center space-x-2.5 border-b border-[#E6D9CE] pb-3">
            <AlertTriangle className="w-5 h-5 text-[#D94F76]" />
            <h3 className="text-xl font-serif font-bold text-[#B0305B]">
              Traditional Cautions & Practice Limitations
            </h3>
          </div>

          <ul className="space-y-3">
            {ayurvedicPrinciples.traditionalCautions.map((caution, i) => (
              <li key={i} className="flex items-start space-x-3 text-sm sm:text-base text-[#263B32]">
                <span className="w-2 h-2 rounded-full bg-[#D94F76] shrink-0 mt-1.5" />
                <span className="leading-relaxed">{caution}</span>
              </li>
            ))}
            <li className="flex items-start space-x-3 text-sm sm:text-base text-[#263B32]">
              <span className="w-2 h-2 rounded-full bg-[#D94F76] shrink-0 mt-1.5" />
              <span className="leading-relaxed">
                <strong>No Unverified Herb Ingestion:</strong> Never self-prescribe Ashwagandha, Shatavari, or herbal churna concoctions during pregnancy or alongside endocrine medication without qualified supervision.
              </span>
            </li>
          </ul>
        </div>

      </div>
    </div>
  );
};
