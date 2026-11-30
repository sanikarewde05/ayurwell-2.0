import React from 'react';
import {
  Home,
  ArrowRight,
  Target,
  Heart,
  Sprout,
  ShieldCheck,
  Utensils,
  Sun,
  Sparkles,
  Quote
} from 'lucide-react';

interface AboutUsPageProps {
  setActiveTab?: (tab: string) => void;
}

export const AboutUsPage: React.FC<AboutUsPageProps> = ({ setActiveTab }) => {
  return (
    <div className="relative isolate min-h-screen -m-4 sm:-m-6 md:-m-8 p-4 sm:p-6 md:p-8 overflow-hidden font-sans text-charcoal bg-[linear-gradient(120deg,#FBF4DC_0%,#FFF9E8_22%,#F8E9C2_45%,#FFFDF4_60%,#F5E4B5_80%,#FAF2D6_100%)]">
      
      {/* SHINY LUMINOUS AYURVEDIC GOLDEN BACKGROUND */}
      <div className="absolute inset-0 -z-10 pointer-events-none select-none overflow-hidden">
        {/* Soft, blurred organic Ayurvedic backdrop */}
        <img
          src="/images/about_ayurveda_bg.jpg"
          alt=""
          className="w-full h-full object-cover object-center filter blur-md sm:blur-lg scale-105 opacity-15 mix-blend-multiply brightness-115"
        />
        
        {/* Specular Golden Sheen Layer (Shiny Metallic Light Reflection) */}
        <div className="absolute inset-0 bg-[linear-gradient(125deg,rgba(255,255,255,0.45)_0%,rgba(253,248,232,0.2)_20%,rgba(255,253,245,0.7)_40%,rgba(245,226,179,0.3)_60%,rgba(255,255,255,0.55)_75%,rgba(250,240,212,0.2)_100%)]" />
        
        {/* Top-Down Sunburst Golden Glow */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_90%_70%_at_50%_-15%,rgba(255,245,200,0.85)_0%,rgba(250,237,195,0.5)_45%,transparent_80%)]" />

        {/* Shiny Golden Prismatic Highlights & Light Beam Accents */}
        <div className="absolute -top-24 right-1/4 w-[500px] h-[500px] bg-gradient-to-br from-[#FFF5C7]/70 via-[#F3D78A]/30 to-transparent rounded-full blur-3xl pointer-events-none transform rotate-12" />
        <div className="absolute top-1/3 -left-20 w-[450px] h-[450px] bg-gradient-to-tr from-[#FFEAA7]/60 via-[#F9E2A0]/25 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-[400px] h-[400px] bg-gradient-to-tl from-[#FFF4C2]/60 via-[#EFD287]/25 to-transparent rounded-full blur-2xl pointer-events-none" />
        
        {/* Subtle Diagonal Shimmer Streak */}
        <div className="absolute inset-0 bg-[linear-gradient(65deg,transparent_20%,rgba(255,255,255,0.25)_48%,rgba(255,252,235,0.4)_50%,rgba(255,255,255,0.25)_52%,transparent_75%)] pointer-events-none" />
      </div>

      <div className="max-w-7xl mx-auto space-y-10 sm:space-y-12 animate-fade-in pb-16">
        
        {/* 1. BREADCRUMB */}
        <div className="flex items-center space-x-2 text-xs sm:text-sm text-[#3E4F46]">
          <Home className="w-4 h-4 text-[#143D32]" />
          <span className="font-semibold text-[#143D32]">About Us</span>
        </div>

        {/* 2. HERO SECTION - EXACT REPLICA OF REFERENCE DESIGN */}
        <div className="flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-10 relative">
          
          {/* Left Hero Content */}
          <div className="w-full lg:max-w-lg xl:max-w-xl space-y-4 sm:space-y-5 z-10">
            
            <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-serif font-bold text-[#143D32] tracking-tight leading-[1.1]">
              About Us
            </h1>

            <h2 className="text-lg sm:text-xl md:text-[22px] font-serif italic text-[#143D32] font-semibold leading-snug">
              Rooted in Ayurveda. Designed for You.
            </h2>

            <p className="text-xs sm:text-sm md:text-[15px] text-[#3D4B42] leading-relaxed max-w-lg font-normal">
              At AyurWell, we believe in the timeless wisdom of Ayurveda to help you achieve a balanced, healthy and harmonious life. Our platform brings together ancient knowledge and modern technology to guide you towards better nutrition, wellness and well-being.
            </p>

            <div className="pt-2">
              <button
                onClick={() => setActiveTab?.('dosha')}
                className="group px-7 sm:px-8 py-3.5 rounded-2xl bg-gradient-to-r from-[#E5C378] via-[#DFB45E] to-[#D4A548] hover:from-[#E8C882] hover:via-[#E2BA65] hover:to-[#DBAA4E] active:from-[#C89438] active:to-[#B88428] text-[#143D32] font-bold text-xs sm:text-sm tracking-wider uppercase transition-all duration-300 shadow-[0_4px_16px_rgba(202,152,61,0.32)] hover:shadow-[0_6px_22px_rgba(202,152,61,0.45)] flex items-center space-x-2.5 cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <span className="font-bold">TAKE ASSESSMENT</span>
                <ArrowRight className="w-4 h-4 text-[#143D32] group-hover:translate-x-1 transition-transform duration-200" />
              </button>
            </div>

          </div>

          {/* Right Artwork with Golden Lotus Arch & Feathered Lighting (Prominent & Larger) */}
          <div className="w-full lg:flex-1 flex justify-center lg:justify-end z-10">
            <div className="relative w-full max-w-lg sm:max-w-xl lg:max-w-2xl flex items-center justify-center">
              {/* Soft Ambient Radial Sunbeam Glow */}
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#F6E6CA]/80 via-[#FAF2E4]/35 to-transparent blur-3xl pointer-events-none scale-110" />
              <img
                src="/images/about_hero_art.png"
                alt="Ayurvedic Mortar and Pestle with Fresh Herbs, Fenugreek and Golden Lotus Arch"
                className="w-full h-auto max-h-[460px] sm:max-h-[500px] lg:max-h-[540px] xl:max-h-[560px] object-contain drop-shadow-lg pointer-events-none select-none relative z-10 transition-transform duration-500 hover:scale-[1.01]"
              />
            </div>
          </div>

        </div>

        {/* 3. THREE PURPOSE CARDS (OUR VISION, OUR MISSION, OUR VALUES) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 pt-2">
          
          {/* Card 1: Our Vision */}
          <div className="bg-white/90 backdrop-blur-md border border-[#E8D9B6] hover:border-[#DFB45E] rounded-2xl sm:rounded-3xl p-6 sm:p-7 shadow-[0_4px_16px_rgba(180,130,50,0.06)] hover:shadow-[0_8px_24px_rgba(180,130,50,0.12)] hover:-translate-y-1 transition-all duration-300 flex items-start space-x-4 sm:space-x-5 group">
            <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#E2EDE2] flex items-center justify-center shrink-0 text-[#143D32] group-hover:scale-105 transition-transform duration-300 shadow-2xs border border-[#CDE1CB]">
              <Sprout className="w-6 h-6 sm:w-7 sm:h-7 text-[#143D32] stroke-[1.8]" />
            </div>
            <div className="space-y-1.5 flex-1">
              <h3 className="font-serif font-bold text-lg sm:text-xl text-[#143D32] leading-tight">
                Our Vision
              </h3>
              <p className="text-xs sm:text-[13px] text-[#4A5568] leading-relaxed">
                To be a trusted wellness partner, combining Ayurveda and technology for a healthier tomorrow.
              </p>
            </div>
          </div>

          {/* Card 2: Our Mission */}
          <div className="bg-white/90 backdrop-blur-md border border-[#E8D9B6] hover:border-[#DFB45E] rounded-2xl sm:rounded-3xl p-6 sm:p-7 shadow-[0_4px_16px_rgba(180,130,50,0.06)] hover:shadow-[0_8px_24px_rgba(180,130,50,0.12)] hover:-translate-y-1 transition-all duration-300 flex items-start space-x-4 sm:space-x-5 group">
            <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#E2EDE2] flex items-center justify-center shrink-0 text-[#143D32] group-hover:scale-105 transition-transform duration-300 shadow-2xs border border-[#CDE1CB]">
              <Target className="w-6 h-6 sm:w-7 sm:h-7 text-[#143D32] stroke-[1.8]" />
            </div>
            <div className="space-y-1.5 flex-1">
              <h3 className="font-serif font-bold text-lg sm:text-xl text-[#143D32] leading-tight">
                Our Mission
              </h3>
              <p className="text-xs sm:text-[13px] text-[#4A5568] leading-relaxed">
                To empower individuals with personalized Ayurvedic insights for balanced living.
              </p>
            </div>
          </div>

          {/* Card 3: Our Values */}
          <div className="bg-white/90 backdrop-blur-md border border-[#E8D9B6] hover:border-[#DFB45E] rounded-2xl sm:rounded-3xl p-6 sm:p-7 shadow-[0_4px_16px_rgba(180,130,50,0.06)] hover:shadow-[0_8px_24px_rgba(180,130,50,0.12)] hover:-translate-y-1 transition-all duration-300 flex items-start space-x-4 sm:space-x-5 group">
            <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#E2EDE2] flex items-center justify-center shrink-0 text-[#143D32] group-hover:scale-105 transition-transform duration-300 shadow-2xs border border-[#CDE1CB]">
              <Heart className="w-6 h-6 sm:w-7 sm:h-7 fill-[#143D32] text-[#143D32]" />
            </div>
            <div className="space-y-1.5 flex-1">
              <h3 className="font-serif font-bold text-lg sm:text-xl text-[#143D32] leading-tight">
                Our Values
              </h3>
              <p className="text-xs sm:text-[13px] text-[#4A5568] leading-relaxed pt-0.5">
                Authenticity <span className="text-[#C89438] font-bold mx-1.5">•</span> Holistic Care <span className="text-[#C89438] font-bold mx-1.5">•</span> Innovation
              </p>
            </div>
          </div>

        </div>

        {/* 4. "WHY AYURWELL?" DIVIDER */}
        <div className="pt-6 sm:pt-10 flex items-center justify-center space-x-6">
          <div className="h-[1px] bg-gradient-to-r from-transparent via-[#DFB45E]/70 to-[#DFB45E]/70 flex-1" />
          <h3 className="font-serif italic text-2xl sm:text-3xl md:text-4xl text-[#143D32] px-3 select-none">
            Why AyurWell?
          </h3>
          <div className="h-[1px] bg-gradient-to-l from-transparent via-[#DFB45E]/70 to-[#DFB45E]/70 flex-1" />
        </div>

        {/* 5. FOUR AYURVEDIC PILLARS - ELEGANT EXECUTIVE CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 pt-1">
          
          {/* Pillar 1 */}
          <div className="bg-white/90 backdrop-blur-md border border-[#E8D9B6] hover:border-[#DFB45E] rounded-2xl p-5 sm:p-6 space-y-3 hover:shadow-[0_8px_24px_rgba(180,130,50,0.1)] hover:-translate-y-1 transition-all duration-300 group">
            <div className="w-11 h-11 rounded-xl bg-[#E2EDE2] flex items-center justify-center text-[#143D32] group-hover:scale-105 transition-transform shadow-2xs border border-[#CDE1CB]">
              <Sparkles className="w-5 h-5 text-[#143D32]" />
            </div>
            <div className="space-y-1">
              <h4 className="font-serif font-bold text-base text-[#143D32]">Dosha Personalization</h4>
              <div className="text-[11px] font-semibold text-[#B38328] tracking-wider uppercase">Vata • Pitta • Kapha</div>
            </div>
            <p className="text-xs text-[#526358] leading-relaxed">
              Nutritional and lifestyle recommendations uniquely tailored to your inborn Prakriti constitution and dynamic daily Vikriti balance.
            </p>
          </div>

          {/* Pillar 2 */}
          <div className="bg-white/90 backdrop-blur-md border border-[#E8D9B6] hover:border-[#DFB45E] rounded-2xl p-5 sm:p-6 space-y-3 hover:shadow-[0_8px_24px_rgba(180,130,50,0.1)] hover:-translate-y-1 transition-all duration-300 group">
            <div className="w-11 h-11 rounded-xl bg-[#E2EDE2] flex items-center justify-center text-[#143D32] group-hover:scale-105 transition-transform shadow-2xs border border-[#CDE1CB]">
              <Utensils className="w-5 h-5 text-[#143D32]" />
            </div>
            <div className="space-y-1">
              <h4 className="font-serif font-bold text-base text-[#143D32]">Pathya-Apathya Guidance</h4>
              <div className="text-[11px] font-semibold text-[#B38328] tracking-wider uppercase">Nourishment as Medicine</div>
            </div>
            <p className="text-xs text-[#526358] leading-relaxed">
              Harmonizing classical Ayurvedic dietary wisdom from the Charaka Samhita with modern clinical macro and micronutrient benchmarks.
            </p>
          </div>

          {/* Pillar 3 */}
          <div className="bg-white/90 backdrop-blur-md border border-[#E8D9B6] hover:border-[#DFB45E] rounded-2xl p-5 sm:p-6 space-y-3 hover:shadow-[0_8px_24px_rgba(180,130,50,0.1)] hover:-translate-y-1 transition-all duration-300 group">
            <div className="w-11 h-11 rounded-xl bg-[#E2EDE2] flex items-center justify-center text-[#143D32] group-hover:scale-105 transition-transform shadow-2xs border border-[#CDE1CB]">
              <ShieldCheck className="w-5 h-5 text-[#143D32]" />
            </div>
            <div className="space-y-1">
              <h4 className="font-serif font-bold text-base text-[#143D32]">Smart Food Incompatibility</h4>
              <div className="text-[11px] font-semibold text-[#B38328] tracking-wider uppercase">Viruddha Ahara Engine</div>
            </div>
            <p className="text-xs text-[#526358] leading-relaxed">
              Instant algorithmic safety checks that prevent toxic food pairings, such as milk with sour citrus, heated honey, or fish with dairy.
            </p>
          </div>

          {/* Pillar 4 */}
          <div className="bg-white/90 backdrop-blur-md border border-[#E8D9B6] hover:border-[#DFB45E] rounded-2xl p-5 sm:p-6 space-y-3 hover:shadow-[0_8px_24px_rgba(180,130,50,0.1)] hover:-translate-y-1 transition-all duration-300 group">
            <div className="w-11 h-11 rounded-xl bg-[#E2EDE2] flex items-center justify-center text-[#143D32] group-hover:scale-105 transition-transform shadow-2xs border border-[#CDE1CB]">
              <Sun className="w-5 h-5 text-[#143D32]" />
            </div>
            <div className="space-y-1">
              <h4 className="font-serif font-bold text-base text-[#143D32]">Circadian Rhythms</h4>
              <div className="text-[11px] font-semibold text-[#B38328] tracking-wider uppercase">Dinacharya & Ritucharya</div>
            </div>
            <p className="text-xs text-[#526358] leading-relaxed">
              Aligning your waking, peak digestive fire (Agni), and restorative sleep cycles with the sun and biological circadian rhythms.
            </p>
          </div>

        </div>

        {/* 6. AUTHENTIC VEDIC WISDOM BANNER */}
        <div className="relative rounded-2xl sm:rounded-3xl bg-gradient-to-r from-[#143D32] via-[#18483B] to-[#143D32] p-6 sm:p-8 text-white shadow-lg shadow-amber-950/20 border border-[#DFB45E]/30 overflow-hidden">
          {/* Subtle decorative background watermarks */}
          <div className="absolute top-0 right-0 transform translate-x-10 -translate-y-10 w-48 h-48 bg-[#DFB45E]/15 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 transform -translate-x-10 translate-y-10 w-48 h-48 bg-[#DFB45E]/15 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-start space-x-4 max-w-2xl">
              <Quote className="w-8 h-8 text-[#DFB45E] shrink-0 mt-1 opacity-85" />
              <div className="space-y-1.5">
                <p className="font-serif italic text-sm sm:text-base md:text-lg text-[#F2F6F0] leading-relaxed">
                  "Hitāhitam sukham duhkham āyus tasya hitāhitam / Mānam ca tacca yatroktam āyurvedah sa ucyate."
                </p>
                <p className="text-xs text-[#C5DCBF] font-sans">
                  — <span className="font-medium text-[#DFB45E]">Charaka Samhita</span>, Sutrasthana 1.41 (The Science of Wholesome Living)
                </p>
              </div>
            </div>

            <div className="shrink-0 w-full md:w-auto text-center md:text-right">
              <button
                onClick={() => setActiveTab?.('recipes')}
                className="px-5 py-2.5 rounded-full border border-[#DFB45E] text-[#DFB45E] hover:bg-[#DFB45E] hover:text-[#143D32] font-semibold text-xs tracking-wider uppercase transition-all duration-300 shadow-2xs hover:shadow-md cursor-pointer"
              >
                Explore Recipes Hub →
              </button>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
