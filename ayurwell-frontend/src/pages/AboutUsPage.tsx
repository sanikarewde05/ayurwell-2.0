import React from 'react';
import {
  Home,
  ArrowRight,
  Target,
  Heart,
  Sprout
} from 'lucide-react';

interface AboutUsPageProps {
  setActiveTab?: (tab: string) => void;
}

export const AboutUsPage: React.FC<AboutUsPageProps> = ({ setActiveTab }) => {
  return (
    <div className="space-y-8 sm:space-y-10 animate-fade-in pb-16 font-sans text-charcoal">
      
      {/* 1. BREADCRUMB */}
      <div className="flex items-center space-x-2 text-xs sm:text-sm text-charcoal/70">
        <Home className="w-4 h-4 text-forest" />
        <span className="font-medium text-forest">About Us</span>
      </div>

      {/* 2. HERO SECTION - EXACT MATCH WITH REFERENCE IMAGE */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-8 sm:gap-12 relative overflow-hidden">
        
        {/* Left Text Content */}
        <div className="w-full lg:max-w-xl space-y-4 sm:space-y-5 z-10">
          
          <div className="space-y-2">
            <h1 className="text-4xl sm:text-5xl font-serif font-bold text-[#143D32] tracking-tight leading-tight">
              About Us
            </h1>
            {/* Subtle Horizontal Accent Line */}
            <div className="w-16 h-[2.5px] bg-[#C5DCBF] rounded-full" />
          </div>

          <h2 className="text-lg sm:text-xl font-serif italic text-[#143D32] font-semibold leading-snug">
            Rooted in Ayurveda. Designed for You.
          </h2>

          <p className="text-xs sm:text-sm md:text-[15px] text-[#4A5568] leading-relaxed max-w-lg">
            At AyurWell, we believe in the timeless wisdom of Ayurveda to help you achieve a balanced, healthy and harmonious life. Our platform brings together ancient knowledge and modern technology to guide you towards better nutrition, wellness and well-being.
          </p>

          <div className="pt-2">
            <button
              onClick={() => setActiveTab?.('dosha')}
              className="px-7 py-3 rounded-full bg-gradient-to-r from-[#E5C378] via-[#DFB45E] to-[#D4A548] hover:from-[#E8C882] hover:to-[#DFB45E] active:from-[#C89438] active:to-[#B88428] text-[#143D32] font-bold text-xs sm:text-sm tracking-wider uppercase transition-all shadow-md hover:shadow-lg flex items-center space-x-2 cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
            >
              <span>TAKE ASSESSMENT</span>
              <ArrowRight className="w-4 h-4 text-[#143D32]" />
            </button>
          </div>

        </div>

        {/* Right Artwork (Exact Reference Image: Marble Mortar & Pestle, Churna, Spice Jar, Lotus Arch) */}
        <div className="w-full lg:w-auto flex justify-center lg:justify-end z-10">
          <div className="relative max-w-md sm:max-w-lg w-full flex items-center justify-center">
            {/* Soft Ambient Radial Halo */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#F6EAD4]/70 via-transparent to-transparent blur-xl pointer-events-none" />
            <img
              src="/images/about_hero_art.png"
              alt="Ayurvedic Marble Mortar and Pestle with Fresh Herbs"
              className="w-full h-auto max-h-[340px] object-contain drop-shadow-sm pointer-events-none select-none relative z-10"
            />
          </div>
        </div>

      </div>

      {/* 3. THREE CARDS ROW (OUR VISION, OUR MISSION, OUR VALUES) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 pt-2">
        
        {/* Card 1: Our Vision */}
        <div className="bg-[#FAF7F2] border border-[#EAE5D9] hover:border-[#DFB052]/50 rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-2xs hover:shadow-sm transition-all flex items-start space-x-4 group">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#E2EDE2] flex items-center justify-center shrink-0 text-[#1B4B36] group-hover:scale-105 transition-transform shadow-2xs">
            <Sprout className="w-6 h-6 sm:w-7 sm:h-7 text-[#1B4B36]" />
          </div>
          <div className="space-y-1.5 flex-1">
            <h3 className="font-serif font-bold text-base sm:text-lg text-[#143D32] leading-tight">
              Our Vision
            </h3>
            <p className="text-xs sm:text-[13px] text-[#4A5568] leading-relaxed">
              To be a trusted wellness partner, combining Ayurveda and technology for a healthier tomorrow.
            </p>
          </div>
        </div>

        {/* Card 2: Our Mission */}
        <div className="bg-[#FAF7F2] border border-[#EAE5D9] hover:border-[#DFB052]/50 rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-2xs hover:shadow-sm transition-all flex items-start space-x-4 group">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#E2EDE2] flex items-center justify-center shrink-0 text-[#1B4B36] group-hover:scale-105 transition-transform shadow-2xs">
            <Target className="w-6 h-6 sm:w-7 sm:h-7 text-[#1B4B36]" />
          </div>
          <div className="space-y-1.5 flex-1">
            <h3 className="font-serif font-bold text-base sm:text-lg text-[#143D32] leading-tight">
              Our Mission
            </h3>
            <p className="text-xs sm:text-[13px] text-[#4A5568] leading-relaxed">
              To empower individuals with personalized Ayurvedic insights for balanced living.
            </p>
          </div>
        </div>

        {/* Card 3: Our Values */}
        <div className="bg-[#FAF7F2] border border-[#EAE5D9] hover:border-[#DFB052]/50 rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-2xs hover:shadow-sm transition-all flex items-start space-x-4 group">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#E2EDE2] flex items-center justify-center shrink-0 text-[#1B4B36] group-hover:scale-105 transition-transform shadow-2xs">
            <Heart className="w-6 h-6 sm:w-7 sm:h-7 fill-[#1B4B36] text-[#1B4B36]" />
          </div>
          <div className="space-y-1.5 flex-1">
            <h3 className="font-serif font-bold text-base sm:text-lg text-[#143D32] leading-tight">
              Our Values
            </h3>
            <p className="text-xs sm:text-[13px] text-[#4A5568] leading-relaxed pt-0.5">
              Authenticity <span className="text-[#C89438] font-bold mx-1">•</span> Holistic Care <span className="text-[#C89438] font-bold mx-1">•</span> Innovation
            </p>
          </div>
        </div>

      </div>

      {/* 4. "WHY AYURWELL?" DIVIDER */}
      <div className="pt-6 sm:pt-8 flex items-center justify-center space-x-4">
        <div className="h-[1px] bg-[#E2DCCE] flex-1" />
        <h3 className="font-serif italic text-2xl sm:text-3xl text-[#143D32] px-4 select-none">
          Why AyurWell?
        </h3>
        <div className="h-[1px] bg-[#E2DCCE] flex-1" />
      </div>

      {/* 5. WHY AYURWELL KEY VALUE PROPOSITIONS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 pt-1">
        
        <div className="bg-[#FAF7F2] border border-[#EAE5D9] rounded-2xl p-4.5 space-y-2 text-center hover:border-[#DFB052]/40 transition-all shadow-2xs">
          <span className="text-2xl">🌿</span>
          <h4 className="font-serif font-bold text-sm text-[#143D32]">Dosha Personalization</h4>
          <p className="text-xs text-[#526358] leading-relaxed">
            Nutritional suggestions uniquely calibrated to your Vata, Pitta, or Kapha constitution.
          </p>
        </div>

        <div className="bg-[#FAF7F2] border border-[#EAE5D9] rounded-2xl p-4.5 space-y-2 text-center hover:border-[#DFB052]/40 transition-all shadow-2xs">
          <span className="text-2xl">🍲</span>
          <h4 className="font-serif font-bold text-sm text-[#143D32]">Pathya-Apathya Guidance</h4>
          <p className="text-xs text-[#526358] leading-relaxed">
            Traditional wholesome food pairings combined with modern macro and micronutrient benchmarks.
          </p>
        </div>

        <div className="bg-[#FAF7F2] border border-[#EAE5D9] rounded-2xl p-4.5 space-y-2 text-center hover:border-[#DFB052]/40 transition-all shadow-2xs">
          <span className="text-2xl">✨</span>
          <h4 className="font-serif font-bold text-sm text-[#143D32]">Smart Food Compatibility</h4>
          <p className="text-xs text-[#526358] leading-relaxed">
            Instant algorithmic detection of incompatible food combinations (Viruddha Ahara).
          </p>
        </div>

        <div className="bg-[#FAF7F2] border border-[#EAE5D9] rounded-2xl p-4.5 space-y-2 text-center hover:border-[#DFB052]/40 transition-all shadow-2xs">
          <span className="text-2xl">🌸</span>
          <h4 className="font-serif font-bold text-sm text-[#143D32]">Circadian Rhythms</h4>
          <p className="text-xs text-[#526358] leading-relaxed">
            Daily Dinacharya and seasonal Ritucharya syncing internal metabolism with nature.
          </p>
        </div>

      </div>

    </div>
  );
};
