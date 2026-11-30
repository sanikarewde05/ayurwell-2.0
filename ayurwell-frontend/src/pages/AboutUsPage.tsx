import React from 'react';
import {
  Sparkles,
  Leaf,
  ShieldCheck,
  Compass,
  ArrowRight,
  Flame,
  Stethoscope,
  UtensilsCrossed,
  HeartHandshake,
  ShieldAlert,
  Bot
} from 'lucide-react';
import { AyurWellLogo } from '../components/AyurWellLogo';

interface AboutUsPageProps {
  setActiveTab: (tab: string) => void;
}

export const AboutUsPage: React.FC<AboutUsPageProps> = ({ setActiveTab }) => {
  return (
    <div className="space-y-8 animate-fade-in pb-16 font-sans text-charcoal">
      
      {/* 1. HERO BANNER - EXECUTIVE AYURVEDIC APOTHECARY BANNER */}
      <div className="relative rounded-3xl overflow-hidden shadow-xl border border-[#D4AF37]/50 min-h-[220px] sm:min-h-[250px] flex items-center bg-gradient-to-br from-[#163B2A] via-[#123324] to-[#0E281C] text-white p-6 sm:p-10 md:p-12">
        {/* Subtle Ambient Radial Glow */}
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-96 h-96 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#DFB052]/20 via-transparent to-transparent pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center space-x-2 bg-black/40 backdrop-blur-md px-3.5 py-1 rounded-full border border-[#D4AF37]/60 text-xs text-[#F3C74D] shadow-sm">
            <AyurWellLogo size="sm" />
            <span className="tracking-wider uppercase text-[10px] sm:text-[11px] font-bold text-[#F3C74D]">
              ABOUT AYURWELL • VEDIC WISDOM & MODERN SCIENCE
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl md:text-5xl font-serif font-bold text-white leading-tight drop-shadow-md">
            Harmonizing Ancient Ayurveda with Predictive Nutrition
          </h1>

          <p className="text-xs sm:text-sm md:text-base text-[#F7F4EE]/90 leading-relaxed max-w-2xl font-normal">
            AyurWell is an intelligent clinical nutrition and holistic lifestyle platform designed to decode your unique biological constitution (Prakriti), balance your digestive fire (Agni), and provide evidence-based dietary recommendations synchronized with nature’s rhythms.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={() => setActiveTab('dashboard')}
              className="px-6 py-2.5 sm:py-3 rounded-full bg-gradient-to-r from-[#F3C74D] to-[#E5A93C] hover:from-[#FCD366] hover:to-[#F3C74D] active:from-[#D4A738] active:to-[#C89438] text-[#143D32] font-bold text-xs sm:text-sm transition-all shadow-md hover:shadow-lg flex items-center space-x-2 cursor-pointer transform hover:-translate-y-0.5"
            >
              <span>Explore Dashboard</span>
              <ArrowRight className="w-4 h-4 text-[#143D32]" />
            </button>

            <button
              onClick={() => setActiveTab('dosha')}
              className="px-6 py-2.5 sm:py-3 rounded-full bg-white/10 hover:bg-white/20 active:bg-white/5 text-[#F8F9F5] border border-[#D4AF37]/40 font-bold text-xs sm:text-sm transition-all flex items-center space-x-2 cursor-pointer backdrop-blur-sm"
            >
              <Sparkles className="w-4 h-4 text-[#F3C74D]" />
              <span>Take Dosha Assessment</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. OUR CORE PHILOSOPHY & THREE PILLARS */}
      <div className="space-y-4">
        <div>
          <h2 className="font-serif font-bold text-xl sm:text-2xl text-forest">
            Our Foundational Pillars
          </h2>
          <p className="text-xs sm:text-sm text-charcoal-muted">
            The confluence of timeless classical knowledge and data-driven clinical nutrition
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          
          {/* Pillar 1 */}
          <div className="bg-[#FAF8F5] border border-[#EAE5D9] hover:border-[#DFB052]/50 rounded-2xl p-6 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 group">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#EEF4EE] flex items-center justify-center text-forest shadow-inner group-hover:scale-105 transition-transform">
                <Leaf className="w-6 h-6 text-[#1B4B36]" />
              </div>
              <h3 className="font-serif font-bold text-base sm:text-lg text-forest">
                1. Tridosha Bio-Typing (Prakriti)
              </h3>
              <p className="text-xs text-charcoal/85 leading-relaxed">
                Every human being is born with a unique proportion of the three biological energies: <strong>Vata</strong> (Air & Ether), <strong>Pitta</strong> (Fire & Water), and <strong>Kapha</strong> (Water & Earth). Identifying your Prakriti allows us to tailor diet and lifestyle precisely to your genetic blueprint.
              </p>
            </div>
            <div className="pt-2 border-t border-[#EAE5D9] text-[11px] text-[#2D734E] font-semibold flex items-center space-x-1.5">
              <span>Dynamic Constitutional Analysis</span>
            </div>
          </div>

          {/* Pillar 2 */}
          <div className="bg-[#FAF8F5] border border-[#EAE5D9] hover:border-[#DFB052]/50 rounded-2xl p-6 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 group">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#FCF1DF] flex items-center justify-center text-[#C89438] shadow-inner group-hover:scale-105 transition-transform">
                <Flame className="w-6 h-6 text-[#C89438]" />
              </div>
              <h3 className="font-serif font-bold text-base sm:text-lg text-forest">
                2. Ahara as Aushadha & Agni
              </h3>
              <p className="text-xs text-charcoal/85 leading-relaxed">
                In classical Ayurveda, <em>“Food is the supreme medicine.”</em> We focus on nurturing your <strong>Jatharagni</strong> (digestive fire), balancing the <strong>Shad Rasa</strong> (6 tastes: Sweet, Sour, Salty, Pungent, Bitter, Astringent), and avoiding toxic cellular accumulation (Ama).
              </p>
            </div>
            <div className="pt-2 border-t border-[#EAE5D9] text-[11px] text-[#C89438] font-semibold flex items-center space-x-1.5">
              <span>Digestive Metabolism Optimization</span>
            </div>
          </div>

          {/* Pillar 3 */}
          <div className="bg-[#FAF8F5] border border-[#EAE5D9] hover:border-[#DFB052]/50 rounded-2xl p-6 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 group">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#F2F4E8] flex items-center justify-center text-[#1B4B36] shadow-inner group-hover:scale-105 transition-transform">
                <ShieldCheck className="w-6 h-6 text-[#1B4B36]" />
              </div>
              <h3 className="font-serif font-bold text-base sm:text-lg text-forest">
                3. Predictive Nutrient Analytics
              </h3>
              <p className="text-xs text-charcoal/85 leading-relaxed">
                AyurWell maps traditional culinary formulations against modern ICMR & USDA nutrient datasets. Machine learning models identify micronutrient deficiency risks, calculate macro target balances, and detect food incompatibilities (Viruddha Ahara).
              </p>
            </div>
            <div className="pt-2 border-t border-[#EAE5D9] text-[11px] text-[#2D734E] font-semibold flex items-center space-x-1.5">
              <span>Scientific Biochemical Rigor</span>
            </div>
          </div>

        </div>
      </div>

      {/* 3. CORE MODULES OVERVIEW */}
      <div className="space-y-4">
        <div>
          <h2 className="font-serif font-bold text-xl sm:text-2xl text-forest">
            What You Can Do in AyurWell
          </h2>
          <p className="text-xs sm:text-sm text-charcoal-muted">
            Explore our specialized clinical suites crafted for comprehensive holistic wellbeing
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4.5">
          
          {/* Card 1: Dosha Assessment */}
          <div
            onClick={() => setActiveTab('dosha')}
            className="bg-white border border-[#EAE5D9] hover:border-[#1B4B36]/40 rounded-2xl p-4.5 shadow-2xs hover:shadow-md transition-all cursor-pointer group flex items-start space-x-3.5"
          >
            <div className="w-10 h-10 rounded-xl bg-[#EEF4EE] flex items-center justify-center text-[#1B4B36] shrink-0 group-hover:scale-110 transition-transform">
              <Stethoscope className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="font-serif font-bold text-sm text-forest group-hover:text-forest-light flex items-center space-x-1">
                <span>Dosha Assessment</span>
                <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
              </h4>
              <p className="text-xs text-charcoal-muted leading-snug">
                Comprehensive 36-question validated diagnostic questionnaire to determine your primary & secondary Prakriti.
              </p>
            </div>
          </div>

          {/* Card 2: Disease Diet Planner */}
          <div
            onClick={() => setActiveTab('disease-diet')}
            className="bg-white border border-[#EAE5D9] hover:border-[#1B4B36]/40 rounded-2xl p-4.5 shadow-2xs hover:shadow-md transition-all cursor-pointer group flex items-start space-x-3.5"
          >
            <div className="w-10 h-10 rounded-xl bg-[#FCF1DF] flex items-center justify-center text-[#C89438] shrink-0 group-hover:scale-110 transition-transform">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="font-serif font-bold text-sm text-forest group-hover:text-forest-light flex items-center space-x-1">
                <span>Disease Diet Planner</span>
                <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
              </h4>
              <p className="text-xs text-charcoal-muted leading-snug">
                Therapeutic dietary plans aligned with condition-specific Pathya-Apathya rules and clinical caloric targets.
              </p>
            </div>
          </div>

          {/* Card 3: Women's Health Module */}
          <div
            onClick={() => setActiveTab('womens-health')}
            className="bg-white border border-[#EAE5D9] hover:border-[#1B4B36]/40 rounded-2xl p-4.5 shadow-2xs hover:shadow-md transition-all cursor-pointer group flex items-start space-x-3.5"
          >
            <div className="w-10 h-10 rounded-xl bg-[#FDEAE8] flex items-center justify-center text-[#C25E5E] shrink-0 group-hover:scale-110 transition-transform">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="font-serif font-bold text-sm text-forest group-hover:text-forest-light flex items-center space-x-1">
                <span>Women's Health Module</span>
                <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
              </h4>
              <p className="text-xs text-charcoal-muted leading-snug">
                Dedicated lifecycle nutrition for PCOS, Pregnancy, Postpartum, Menstruation, Menopause, and Anemia.
              </p>
            </div>
          </div>

          {/* Card 4: Food Compatibility */}
          <div
            onClick={() => setActiveTab('viruddha')}
            className="bg-white border border-[#EAE5D9] hover:border-[#1B4B36]/40 rounded-2xl p-4.5 shadow-2xs hover:shadow-md transition-all cursor-pointer group flex items-start space-x-3.5"
          >
            <div className="w-10 h-10 rounded-xl bg-[#F5EFE0] flex items-center justify-center text-[#96743A] shrink-0 group-hover:scale-110 transition-transform">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="font-serif font-bold text-sm text-forest group-hover:text-forest-light flex items-center space-x-1">
                <span>Food Compatibility (Viruddha)</span>
                <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
              </h4>
              <p className="text-xs text-charcoal-muted leading-snug">
                Instant checker for incompatible culinary combinations that disrupt digestion and provoke toxic Ama.
              </p>
            </div>
          </div>

          {/* Card 5: AI Health Assistant */}
          <div
            onClick={() => setActiveTab('ai-assistant')}
            className="bg-white border border-[#EAE5D9] hover:border-[#1B4B36]/40 rounded-2xl p-4.5 shadow-2xs hover:shadow-md transition-all cursor-pointer group flex items-start space-x-3.5"
          >
            <div className="w-10 h-10 rounded-xl bg-[#EEF4EE] flex items-center justify-center text-forest shrink-0 group-hover:scale-110 transition-transform">
              <Bot className="w-5 h-5 text-forest" />
            </div>
            <div className="space-y-1">
              <h4 className="font-serif font-bold text-sm text-forest group-hover:text-forest-light flex items-center space-x-1">
                <span>AI Health Assistant</span>
                <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
              </h4>
              <p className="text-xs text-charcoal-muted leading-snug">
                24/7 intelligent Ayurvedic consultation powered by classical texts to answer questions and adjust meals.
              </p>
            </div>
          </div>

          {/* Card 6: Seasonal Ritucharya */}
          <div
            onClick={() => setActiveTab('seasonal')}
            className="bg-white border border-[#EAE5D9] hover:border-[#1B4B36]/40 rounded-2xl p-4.5 shadow-2xs hover:shadow-md transition-all cursor-pointer group flex items-start space-x-3.5"
          >
            <div className="w-10 h-10 rounded-xl bg-[#FCF1DF] flex items-center justify-center text-[#C89438] shrink-0 group-hover:scale-110 transition-transform">
              <Compass className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="font-serif font-bold text-sm text-forest group-hover:text-forest-light flex items-center space-x-1">
                <span>Seasonal Ritucharya</span>
                <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
              </h4>
              <p className="text-xs text-charcoal-muted leading-snug">
                Circadian and seasonal lifestyle guidance harmonized across the 6 Indian climate transitions.
              </p>
            </div>
          </div>

        </div>
      </div>

      {/* 4. CLASSICAL ROOTS SUTRA QUOTE */}
      <div className="bg-gradient-to-r from-[#FAF8F5] via-[#F4EFE6] to-[#FAF8F5] border border-[#EAE5D9] rounded-3xl p-6 sm:p-8 text-center space-y-3 shadow-sm">
        <div className="w-8 h-8 mx-auto rounded-full bg-[#DFB052] flex items-center justify-center text-[#133A28] font-serif font-bold text-base shadow-sm">
          ❝
        </div>
        <p className="font-serif italic text-base sm:text-xl text-forest max-w-2xl mx-auto leading-relaxed">
          “Swasthasya swasthya rakshanam, aturasya vikara prashamanam cha.”
        </p>
        <p className="text-xs text-charcoal-muted max-w-xl mx-auto">
          — <em>Charaka Samhita, Sutrasthana 30.26</em>: “The objective of Ayurveda is to protect the health of the healthy and relieve the suffering of the ailing.”
        </p>
      </div>

    </div>
  );
};
