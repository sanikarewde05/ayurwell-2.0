import React, { useState } from 'react';
import type { WomensHealthStage } from '../../types';
import { WOMENS_HEALTH_JOURNEYS } from '../../data/womensHealthData';
import {
  Sparkles,
  Flame,
  Wind,
  Droplets,
  Mountain,
  Sun,
  ShieldAlert,
  Info,
  CheckCircle2,
  CookingPot,
  Calendar,
  AlertTriangle,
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
    { name: string; english: string; dosha: string; advice: string; diet: string }
  > = {
    Grishma: {
      name: 'Grishma Ritu',
      english: 'Summer (May – June)',
      dosha: 'Pitta accumulates, Kapha pacifies',
      advice: 'Minimize pungent, salty, and sour foods. Prioritize cooling fluids, sweet fruits, tender coconut water, and mint.',
      diet: 'Sattu coolers, sweet lime, sabja seeds, watermelon, and light moong dal.',
    },
    Varsha: {
      name: 'Varsha Ritu',
      english: 'Monsoon (July – August)',
      dosha: 'Vata aggravates, Pitta accumulates, Agni weakens',
      advice: 'Agni is vulnerable due to damp humidity. Consume freshly cooked, hot meals. Use mild digestive spices (ginger, hing, cumin). Boil all drinking water.',
      diet: 'Warm roasted corn, moong khichdi with ghee, garlic rasam, and cooked squashes.',
    },
    Sharad: {
      name: 'Sharad Ritu',
      english: 'Autumn (September – October)',
      dosha: 'Pitta aggravates naturally',
      advice: 'Body releases accumulated heat. Avoid heavy oily foods and excess red chilies. Favor ghee, sweet, bitter, and astringent tastes.',
      diet: 'Amla juice, cow ghee, pomegranates, green leafy vegetables, and soaked raisins.',
    },
    Hemant: {
      name: 'Hemant & Shishir Ritu',
      english: 'Winter (November – February)',
      dosha: 'Agni is strongest; Vata pacified by nourishment',
      advice: 'Digestive capacity is naturally robust. Wholesome, energy-dense foods, sesame seeds, ragi, and nuts provide steady warmth and vitality.',
      diet: 'Bajra rotis with ghee, sesame-jaggery laddoos, warm milk with nutmeg, and hearty vegetable stews.',
    },
  };

  return (
    <div className="space-y-6">
      {/* HEADER CARD */}
      <div className="bg-gradient-to-br from-[#1b382c] to-[#25493a] text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        {/* Subtle decorative circles */}
        <div className="absolute -right-20 -top-20 w-64 h-64 rounded-full bg-gold/10 blur-2xl pointer-events-none" />
        <div className="absolute -left-20 -bottom-20 w-64 h-64 rounded-full bg-emerald-400/10 blur-2xl pointer-events-none" />

        <div className="relative z-10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-white/10 backdrop-blur-md border border-gold/40 text-gold text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Personalized Ayurvedic Integration Layer</span>
            </div>

            {userPrakriti && (
              <div className="flex items-center space-x-2 bg-white/10 px-3 py-1 rounded-full text-xs font-bold text-white border border-white/20">
                <span>Active Prakriti:</span>
                <span className="text-gold underline">{userPrakriti}</span>
                {onOpenQuiz && (
                  <button
                    onClick={onOpenQuiz}
                    className="ml-2 text-[10px] bg-gold/20 hover:bg-gold/40 text-gold px-2 py-0.5 rounded-full transition-colors"
                  >
                    Retake Quiz
                  </button>
                )}
              </div>
            )}
          </div>

          <h2 className="text-2xl sm:text-3xl font-serif font-bold tracking-wide">
            {journey.sanskritSubtitle} – Ayurvedic Dietary Principles
          </h2>

          <p className="text-xs sm:text-sm text-white/80 max-w-3xl leading-relaxed">
            Integrating classical concepts of <strong>Tridosha</strong>, <strong>Agni (Digestive Fire)</strong>, and <strong>Ritucharya (Seasonal Living)</strong> with modern nutritional needs. Traditional guidance is curated for gentle home cooking and lifestyle alignment.
          </p>

          {/* CRITICAL EVIDENCE SEPARATION BADGE */}
          <div className="bg-amber-950/40 border border-amber-400/40 rounded-2xl p-4 text-xs text-amber-200 flex items-start space-x-3">
            <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <strong className="text-amber-300 font-bold">Scientific & Cultural Boundary Notice:</strong> Traditional Ayurvedic concepts (Doshas, Dhatus, Agni) provide personalized cultural dietary guidance and mindful eating routines. They are <em>not</em> clinical medical treatments or pharmaceutical cures. AyurWell strictly avoids automated prescribing of herbal medicines, Bhasmas, or extreme fasting.
            </div>
          </div>
        </div>
      </div>

      {/* THREE AYURVEDIC PILLARS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* DOSHA FOCUS */}
        <div className="bg-white rounded-3xl p-6 border border-ivory-dark shadow-sm space-y-4">
          <div className="flex items-center space-x-3 text-forest border-b border-ivory-dark pb-3">
            <div className="w-10 h-10 rounded-2xl bg-forest/10 flex items-center justify-center text-forest">
              <Wind className="w-5 h-5 text-forest" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-charcoal/60 uppercase tracking-wider block">
                Pillar 1
              </span>
              <h3 className="font-serif font-bold text-forest-dark text-lg">Dosha Alignment</h3>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-charcoal/80 leading-relaxed font-sans">
            {ayurvedicPrinciples.doshaFocus}
          </p>

          <div className="bg-ivory p-3 rounded-2xl border border-ivory-dark text-xs space-y-1.5">
            <span className="font-bold text-forest block">Key Dosha Targets:</span>
            <div className="flex flex-wrap gap-1.5">
              <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 font-bold text-[11px]">
                Vata: Ground & Lubricate
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 font-bold text-[11px]">
                Pitta: Cool & Calm
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[11px]">
                Kapha: Kindle & Lighten
              </span>
            </div>
          </div>
        </div>

        {/* AGNI (DIGESTIVE FIRE) */}
        <div className="bg-white rounded-3xl p-6 border border-ivory-dark shadow-sm space-y-4">
          <div className="flex items-center space-x-3 text-forest border-b border-ivory-dark pb-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-700">
              <Flame className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-charcoal/60 uppercase tracking-wider block">
                Pillar 2
              </span>
              <h3 className="font-serif font-bold text-forest-dark text-lg">Agni (Metabolic Fire)</h3>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-charcoal/80 leading-relaxed font-sans">
            {ayurvedicPrinciples.agniApproach}
          </p>

          <div className="bg-amber-50/60 p-3 rounded-2xl border border-amber-200/60 text-xs space-y-1.5 text-amber-950">
            <span className="font-bold text-amber-900 block">Deepana & Pachana Spices:</span>
            <p className="text-[11px] text-amber-900/80 leading-relaxed">
              Ginger (Adrak), Cumin (Jeera), Ajwain, Black Pepper, and Fennel (Saunf) gently awaken gastric enzymes without irritating mucous linings.
            </p>
          </div>
        </div>

        {/* TRADITIONAL AHARA CONCEPT */}
        <div className="bg-white rounded-3xl p-6 border border-ivory-dark shadow-sm space-y-4">
          <div className="flex items-center space-x-3 text-forest border-b border-ivory-dark pb-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-700">
              <CookingPot className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-charcoal/60 uppercase tracking-wider block">
                Pillar 3
              </span>
              <h3 className="font-serif font-bold text-forest-dark text-lg">Classical Ahara Concept</h3>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-charcoal/80 leading-relaxed font-sans">
            {ayurvedicPrinciples.traditionalConcept}
          </p>

          <div className="bg-emerald-50/60 p-3 rounded-2xl border border-emerald-200/60 text-xs space-y-1 text-emerald-950">
            <span className="font-bold text-emerald-900 block">Classical Reference:</span>
            <span className="text-[11px] text-emerald-800">
              Charaka Samhita (Sutra Sthana & Sharira Sthana) & Sushruta Samhita
            </span>
          </div>
        </div>

      </div>

      {/* PREPARATION GUIDELINES & CAUTIONS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* RECOMMENDED PREPARATIONS */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-ivory-dark shadow-sm space-y-4">
          <div className="flex items-center space-x-2.5 text-forest border-b border-ivory-dark pb-3">
            <CookingPot className="w-5 h-5 text-gold" />
            <h3 className="text-lg font-serif font-bold text-forest-dark">
              Traditional Indian Meal Preparation Guidelines
            </h3>
          </div>

          <ul className="space-y-3">
            {ayurvedicPrinciples.preparationGuidelines.map((guideline, i) => (
              <li key={i} className="flex items-start space-x-3 text-xs sm:text-sm text-charcoal/80">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{guideline}</span>
              </li>
            ))}
            <li className="flex items-start space-x-3 text-xs sm:text-sm text-charcoal/80">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span className="leading-relaxed">
                <strong>Cast-Iron Cooking:</strong> Cooking vegetable curries in seasoned cast-iron pans increases available non-heme iron content significantly.
              </span>
            </li>
            <li className="flex items-start space-x-3 text-xs sm:text-sm text-charcoal/80">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span className="leading-relaxed">
                <strong>Soaking & Sprouting:</strong> Overnight soaking of lentils and millets neutralizes anti-nutrients (phytic acid), substantially improving mineral bioavailability.
              </span>
            </li>
          </ul>
        </div>

        {/* TRADITIONAL CAUTIONS */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-ivory-dark shadow-sm space-y-4">
          <div className="flex items-center space-x-2.5 text-rose-800 border-b border-ivory-dark pb-3">
            <AlertTriangle className="w-5 h-5 text-rose-600" />
            <h3 className="text-lg font-serif font-bold text-rose-950">
              Traditional Cautions & Practice Limitations
            </h3>
          </div>

          <ul className="space-y-3">
            {ayurvedicPrinciples.traditionalCautions.map((caution, i) => (
              <li key={i} className="flex items-start space-x-3 text-xs sm:text-sm text-charcoal/80">
                <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0 mt-1.5" />
                <span className="leading-relaxed">{caution}</span>
              </li>
            ))}
            <li className="flex items-start space-x-3 text-xs sm:text-sm text-charcoal/80">
              <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0 mt-1.5" />
              <span className="leading-relaxed">
                <strong>No Unverified Herb Ingestion:</strong> Never self-prescribe Ashwagandha, Shatavari, or herbal churna concoctions during pregnancy or alongside endocrine medication without qualified supervision.
              </span>
            </li>
          </ul>
        </div>

      </div>

      {/* RITUCHARYA (SEASONAL NUTRITION GUIDE) */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-ivory-dark shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-ivory-dark pb-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-bold text-forest uppercase tracking-wider mb-1">
              <Calendar className="w-4 h-4 text-gold" />
              <span>Ritucharya (Seasonal Living)</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-serif font-bold text-forest-dark">
              Harmonizing Your Nutrition with the Seasons
            </h3>
          </div>

          {/* Season Selector Tabs */}
          <div className="flex flex-wrap gap-1.5 bg-ivory p-1.5 rounded-2xl border border-ivory-dark">
            {Object.keys(SEASONAL_GUIDELINES).map((seasonKey) => (
              <button
                key={seasonKey}
                onClick={() => setSelectedSeason(seasonKey as any)}
                className={`text-xs px-3.5 py-1.5 rounded-xl font-bold transition-all ${
                  selectedSeason === seasonKey
                    ? 'bg-forest text-white shadow-sm'
                    : 'text-charcoal/70 hover:text-forest hover:bg-white'
                }`}
              >
                {SEASONAL_GUIDELINES[seasonKey].name}
              </button>
            ))}
          </div>
        </div>

        {/* Selected Season Details */}
        <div className="bg-ivory/40 p-6 rounded-2xl border border-ivory-dark space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-lg font-serif font-bold text-forest-dark">
                {SEASONAL_GUIDELINES[selectedSeason].name} – {SEASONAL_GUIDELINES[selectedSeason].english}
              </h4>
              <p className="text-xs text-amber-800 font-semibold mt-0.5">
                Dosha State: {SEASONAL_GUIDELINES[selectedSeason].dosha}
              </p>
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-gold/20 text-forest border border-gold/40">
              Indian Seasonal Rhythm
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="bg-white p-4 rounded-xl border border-ivory-dark text-xs space-y-1">
              <strong className="text-forest font-bold block mb-1">Seasonal Living Advice:</strong>
              <p className="text-charcoal/80 leading-relaxed font-sans">
                {SEASONAL_GUIDELINES[selectedSeason].advice}
              </p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-ivory-dark text-xs space-y-1">
              <strong className="text-forest font-bold block mb-1">Recommended Seasonal Ahara:</strong>
              <p className="text-charcoal/80 leading-relaxed font-sans">
                {SEASONAL_GUIDELINES[selectedSeason].diet}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
