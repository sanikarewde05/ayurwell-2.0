import React from 'react';
import {
  ArrowRight,
  Target,
  Heart,
  Sprout,
  TrendingUp,
  ShieldCheck,
  ChevronUp,
  MessageCircle,
  Mail
} from 'lucide-react';

interface AboutUsPageProps {
  setActiveTab?: (tab: string) => void;
}

export const AboutUsPage: React.FC<AboutUsPageProps> = ({ setActiveTab }) => {
  return (
    <div className="relative isolate min-h-screen w-full overflow-hidden font-sans text-charcoal bg-[linear-gradient(120deg,#FBF4DC_0%,#FFF9E8_22%,#F8E9C2_45%,#FFFDF4_60%,#F5E4B5_80%,#FAF2D6_100%)] flex flex-col justify-between">
      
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 pt-6 sm:pt-8 md:pt-10 space-y-10 sm:space-y-12 animate-fade-in w-full pb-8">
        
        {/* HERO SECTION - EXACT REPLICA OF REFERENCE DESIGN */}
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

          {/* Right Artwork with Golden Lotus Arch & Feathered Lighting */}
          <div className="w-full lg:flex-1 flex justify-center lg:justify-end z-10">
            <div className="relative w-full max-w-lg sm:max-w-xl lg:max-w-2xl flex items-center justify-center">
              {/* Soft Ambient Radial Sunbeam Glow */}
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#F6E6CA]/80 via-[#FAF2E4]/35 to-transparent blur-3xl pointer-events-none scale-110" />
              <img
                src="/images/about_hero_art.png?v=luxury_ayurveda"
                alt="Photorealistic Ayurvedic White Marble Mortar, Dewy Tulsi Herbs, Brass Oil Vessel, Churna Bowls and Golden Lotus Mandala"
                className="w-full h-auto max-h-[460px] sm:max-h-[500px] lg:max-h-[540px] xl:max-h-[560px] object-contain drop-shadow-2xl pointer-events-none select-none relative z-10 transition-transform duration-500 hover:scale-[1.01]"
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

        {/* 4. "WHY AYURWELL?" SECTION HEADER WITH CENTERED LEAF DIVIDER & GOLD LINES */}
        <div className="pt-8 sm:pt-12 text-center space-y-3">
          <h3 className="font-serif italic text-3xl sm:text-4xl md:text-[42px] font-semibold text-[#143D32] tracking-tight select-none">
            Why AyurWell?
          </h3>
          
          {/* Centered Decorative Divider with Left & Right Gold Lines and Center Leaf */}
          <div className="flex items-center justify-center space-x-3.5 max-w-xl sm:max-w-2xl md:max-w-3xl mx-auto px-4">
            <div className="h-[1.5px] bg-gradient-to-r from-transparent via-[#DFB45E] to-[#C89438] flex-1 rounded-full shadow-[0_1px_3px_rgba(202,152,61,0.25)]" />
            
            <div className="flex items-center justify-center shrink-0 px-1">
              <svg viewBox="0 0 28 15" className="w-6.5 h-3.5 text-[#3D734E]" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Organic Leaf Blade */}
                <path
                  d="M1.5 8 C4.5 8 7.5 5.5 12.5 4 C17.5 2.5 23 3.5 26 6.5 C26 7.5 22.5 11 17 12 C11.5 13 7 10.5 4 9 L1.5 8 Z"
                  fill="#417852"
                  stroke="#2F5C3E"
                  strokeWidth="0.6"
                />
                {/* Central Leaf Vein */}
                <path
                  d="M3 8.3 C8.5 8 14.5 6.5 23 6"
                  stroke="#A2D1AC"
                  strokeWidth="0.8"
                  strokeLinecap="round"
                  opacity="0.8"
                />
              </svg>
            </div>
            
            <div className="h-[1.5px] bg-gradient-to-l from-transparent via-[#DFB45E] to-[#C89438] flex-1 rounded-full shadow-[0_1px_3px_rgba(202,152,61,0.25)]" />
          </div>
        </div>

        {/* 5. "WHY AYURWELL?" FOUR BENEFIT CARDS (EXACT REPLICA OF REFERENCE) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 pt-1">
          
          {/* Card 1: Ancient Wisdom, Modern Science */}
          <div className="bg-white/90 backdrop-blur-md border border-[#E8D9B6] hover:border-[#DFB45E] rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-[0_4px_16px_rgba(180,130,50,0.06)] hover:shadow-[0_8px_24px_rgba(180,130,50,0.12)] hover:-translate-y-1 transition-all duration-300 flex items-start space-x-3.5 sm:space-x-4 group">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#E2EDE2] flex items-center justify-center shrink-0 text-[#143D32] group-hover:scale-105 transition-transform duration-300 shadow-2xs border border-[#CDE1CB]">
              <Sprout className="w-5 h-5 sm:w-6 sm:h-6 text-[#143D32] stroke-[1.8]" />
            </div>
            <div className="space-y-1 flex-1">
              <h4 className="font-serif font-bold text-sm sm:text-[15px] text-[#143D32] leading-snug">
                Ancient Wisdom, Modern Science
              </h4>
              <p className="text-xs sm:text-[12.5px] text-[#4A5568] leading-relaxed">
                Experience the perfect blend of Ayurveda and technology.
              </p>
            </div>
          </div>

          {/* Card 2: Personalized Wellness */}
          <div className="bg-white/90 backdrop-blur-md border border-[#E8D9B6] hover:border-[#DFB45E] rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-[0_4px_16px_rgba(180,130,50,0.06)] hover:shadow-[0_8px_24px_rgba(180,130,50,0.12)] hover:-translate-y-1 transition-all duration-300 flex items-start space-x-3.5 sm:space-x-4 group">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#E2EDE2] flex items-center justify-center shrink-0 text-[#143D32] group-hover:scale-105 transition-transform duration-300 shadow-2xs border border-[#CDE1CB]">
              <Heart className="w-5 h-5 sm:w-6 sm:h-6 fill-[#143D32] text-[#143D32]" />
            </div>
            <div className="space-y-1 flex-1">
              <h4 className="font-serif font-bold text-sm sm:text-[15px] text-[#143D32] leading-snug">
                Personalized Wellness
              </h4>
              <p className="text-xs sm:text-[12.5px] text-[#4A5568] leading-relaxed">
                Get insights tailored to your unique Prakriti.
              </p>
            </div>
          </div>

          {/* Card 3: Holistic Health Approach */}
          <div className="bg-white/90 backdrop-blur-md border border-[#E8D9B6] hover:border-[#DFB45E] rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-[0_4px_16px_rgba(180,130,50,0.06)] hover:shadow-[0_8px_24px_rgba(180,130,50,0.12)] hover:-translate-y-1 transition-all duration-300 flex items-start space-x-3.5 sm:space-x-4 group">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#E2EDE2] flex items-center justify-center shrink-0 text-[#143D32] group-hover:scale-105 transition-transform duration-300 shadow-2xs border border-[#CDE1CB]">
              <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-[#143D32] stroke-[1.8]" />
            </div>
            <div className="space-y-1 flex-1">
              <h4 className="font-serif font-bold text-sm sm:text-[15px] text-[#143D32] leading-snug">
                Holistic Health Approach
              </h4>
              <p className="text-xs sm:text-[12.5px] text-[#4A5568] leading-relaxed">
                Nourish your body, balance your mind and uplift your life.
              </p>
            </div>
          </div>

          {/* Card 4: Trusted & Reliable */}
          <div className="bg-white/90 backdrop-blur-md border border-[#E8D9B6] hover:border-[#DFB45E] rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-[0_4px_16px_rgba(180,130,50,0.06)] hover:shadow-[0_8px_24px_rgba(180,130,50,0.12)] hover:-translate-y-1 transition-all duration-300 flex items-start space-x-3.5 sm:space-x-4 group">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#E2EDE2] flex items-center justify-center shrink-0 text-[#143D32] group-hover:scale-105 transition-transform duration-300 shadow-2xs border border-[#CDE1CB]">
              <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-[#143D32] stroke-[1.8]" />
            </div>
            <div className="space-y-1 flex-1">
              <h4 className="font-serif font-bold text-sm sm:text-[15px] text-[#143D32] leading-snug">
                Trusted & Reliable
              </h4>
              <p className="text-xs sm:text-[12.5px] text-[#4A5568] leading-relaxed">
                Your well-being is our highest priority.
              </p>
            </div>
          </div>

        </div>

      </div>

      {/* 6. LUXURIOUS AYURVEDIC FOOTER - MATCHING CONCAVE REALTY ARCHITECTURE */}
      <footer className="w-full mt-20 pt-16 pb-10 px-6 sm:px-12 md:px-16 lg:px-20 bg-[#0B211A] text-white border-t border-[#DFB45E]/30 relative overflow-hidden">
          
          {/* Subtle Ambient Radial Glow */}
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#DFB45E]/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-10 w-96 h-96 bg-[#1B4B3D]/30 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-7xl mx-auto space-y-12 relative z-10">
            
            {/* Top 4-Column Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
              
              {/* Column 1: ABOUT & GOVERNANCE */}
              <div className="space-y-4">
                <h4 className="font-serif text-xs font-bold text-[#DFB45E] tracking-[0.2em] uppercase">
                  About &amp; Governance
                </h4>
                <ul className="space-y-2.5 text-xs text-[#B8CCC1]">
                  <li>
                    <button
                      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                      className="hover:text-[#DFB45E] transition-colors cursor-pointer text-left"
                    >
                      About Us
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => window.scrollTo({ top: 350, behavior: 'smooth' })}
                      className="hover:text-[#DFB45E] transition-colors cursor-pointer text-left"
                    >
                      Our Vision
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => window.scrollTo({ top: 350, behavior: 'smooth' })}
                      className="hover:text-[#DFB45E] transition-colors cursor-pointer text-left"
                    >
                      Our Mission
                    </button>
                  </li>
                  <li className="hover:text-[#DFB45E] transition-colors cursor-pointer">
                    Terms &amp; Conditions
                  </li>
                  <li className="hover:text-[#DFB45E] transition-colors cursor-pointer">
                    Disclaimer
                  </li>
                  <li className="hover:text-[#DFB45E] transition-colors cursor-pointer">
                    Privacy Policy
                  </li>
                  <li className="hover:text-[#DFB45E] transition-colors cursor-pointer">
                    Cookie Policy
                  </li>
                  <li className="hover:text-[#DFB45E] transition-colors cursor-pointer">
                    Career &amp; Research
                  </li>
                  <li className="hover:text-[#DFB45E] transition-colors cursor-pointer">
                    Contact Us
                  </li>
                </ul>
              </div>

              {/* Column 2: PRIME MODULES */}
              <div className="space-y-4">
                <h4 className="font-serif text-xs font-bold text-[#DFB45E] tracking-[0.2em] uppercase">
                  Prime Modules
                </h4>
                <ul className="space-y-2.5 text-xs text-[#B8CCC1]">
                  <li>
                    <button
                      onClick={() => setActiveTab?.('dosha')}
                      className="hover:text-[#DFB45E] transition-colors flex items-center space-x-1.5 cursor-pointer text-left"
                    >
                      <span>•</span>
                      <span>Dosha Assessment</span>
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => setActiveTab?.('diet')}
                      className="hover:text-[#DFB45E] transition-colors flex items-center space-x-1.5 cursor-pointer text-left"
                    >
                      <span>•</span>
                      <span>Disease Diet Planner</span>
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => setActiveTab?.('compatibility')}
                      className="hover:text-[#DFB45E] transition-colors flex items-center space-x-1.5 cursor-pointer text-left"
                    >
                      <span>•</span>
                      <span>Food Compatibility</span>
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => setActiveTab?.('recipes')}
                      className="hover:text-[#DFB45E] transition-colors flex items-center space-x-1.5 cursor-pointer text-left"
                    >
                      <span>•</span>
                      <span>Ayurvedic Recipe Hub</span>
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => setActiveTab?.('womens')}
                      className="hover:text-[#DFB45E] transition-colors flex items-center space-x-1.5 cursor-pointer text-left"
                    >
                      <span>•</span>
                      <span>Women's Health Module</span>
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => setActiveTab?.('ritucharya')}
                      className="hover:text-[#DFB45E] transition-colors flex items-center space-x-1.5 cursor-pointer text-left"
                    >
                      <span>•</span>
                      <span>Seasonal Ritucharya</span>
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => setActiveTab?.('risk')}
                      className="hover:text-[#DFB45E] transition-colors flex items-center space-x-1.5 cursor-pointer text-left"
                    >
                      <span>•</span>
                      <span>ML Nutrient Risk</span>
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => setActiveTab?.('assistant')}
                      className="hover:text-[#DFB45E] transition-colors flex items-center space-x-1.5 cursor-pointer text-left"
                    >
                      <span>•</span>
                      <span>AI Health Assistant</span>
                    </button>
                  </li>
                </ul>
              </div>

              {/* Column 3: CLASSICAL FOUNDATIONS */}
              <div className="space-y-4">
                <h4 className="font-serif text-xs font-bold text-[#DFB45E] tracking-[0.2em] uppercase">
                  Classical Foundations
                </h4>
                <ul className="space-y-2.5 text-xs text-[#B8CCC1]">
                  <li className="hover:text-[#DFB45E] transition-colors cursor-pointer">
                    Charaka Samhita (Sutra Sthana)
                  </li>
                  <li className="hover:text-[#DFB45E] transition-colors cursor-pointer">
                    Sushruta Samhita (Sharira Sthana)
                  </li>
                  <li className="hover:text-[#DFB45E] transition-colors cursor-pointer">
                    Astanga Hridaya (Dinacharya)
                  </li>
                  <li className="hover:text-[#DFB45E] transition-colors cursor-pointer">
                    CCRAS AyuSoft Diagnostic Scale
                  </li>
                  <li className="hover:text-[#DFB45E] transition-colors cursor-pointer">
                    Pathya-Apathya Food Protocols
                  </li>
                  <li className="hover:text-[#DFB45E] transition-colors cursor-pointer">
                    Ahara Rasa &amp; Agni Equilibrium
                  </li>
                  <li className="pt-2">
                    <button
                      onClick={() => setActiveTab?.('dosha')}
                      className="text-xs font-bold text-[#DFB45E] hover:text-[#F3D78A] transition-colors flex items-center space-x-1 cursor-pointer group"
                    >
                      <span>Explore All 30+ Clinical Assessments</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </button>
                  </li>
                </ul>
              </div>

              {/* Column 4: BRAND & CONTACT CARD */}
              <div className="space-y-4">
                <div className="space-y-1">
                  <h3 className="font-serif text-xl sm:text-2xl font-bold tracking-wider text-white">
                    AYURWELL
                  </h3>
                  <p className="text-[10px] font-bold text-[#DFB45E] tracking-[0.22em] uppercase">
                    Where Legacy Meets Luxury
                  </p>
                </div>

                {/* AYUSH Registration Badge */}
                <div>
                  <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-[10px] font-bold bg-[#143D32]/90 text-[#DFB45E] border border-[#DFB45E]/40">
                    <ShieldCheck className="w-3 h-3 text-[#DFB45E]" />
                    <span>MahaAYUSH: AYUSH-CCRAS/2026/01</span>
                  </span>
                </div>

                {/* Direct Contact Card (Matching Concave Realty Card) */}
                <div className="bg-[#071912] border border-[#1A4233] p-4 rounded-2xl space-y-3 shadow-inner">
                  <div>
                    <span className="text-[9px] font-bold uppercase tracking-widest text-[#7C9E8E] block">
                      Direct Desk / WhatsApp
                    </span>
                    <span className="text-sm font-bold text-white tracking-wide mt-0.5 block">
                      +91 98200 12345
                    </span>
                  </div>

                  <div className="pt-1.5 border-t border-[#163629]">
                    <span className="text-[9px] font-bold uppercase tracking-widest text-[#7C9E8E] block">
                      Official Correspondence
                    </span>
                    <span className="text-xs font-medium text-[#DFB45E] mt-0.5 block">
                      contact@ayurwell.org
                    </span>
                  </div>
                </div>

                {/* Social Icons Row */}
                <div className="flex items-center space-x-2.5 pt-1">
                  <a
                    href="https://instagram.com"
                    target="_blank"
                    rel="noreferrer"
                    className="w-9 h-9 rounded-xl bg-[#0F2B20] border border-[#234F3D] hover:border-[#DFB45E] hover:text-[#DFB45E] text-[#B8CCC1] flex items-center justify-center transition-all cursor-pointer shadow-xs"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                    </svg>
                  </a>
                  <a
                    href="https://wa.me/919820012345"
                    target="_blank"
                    rel="noreferrer"
                    className="w-9 h-9 rounded-xl bg-[#0F2B20] border border-[#234F3D] hover:border-[#DFB45E] hover:text-[#DFB45E] text-[#B8CCC1] flex items-center justify-center transition-all cursor-pointer shadow-xs"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </a>
                  <a
                    href="mailto:contact@ayurwell.org"
                    className="w-9 h-9 rounded-xl bg-[#0F2B20] border border-[#234F3D] hover:border-[#DFB45E] hover:text-[#DFB45E] text-[#B8CCC1] flex items-center justify-center transition-all cursor-pointer shadow-xs"
                  >
                    <Mail className="w-4 h-4" />
                  </a>
                </div>
              </div>

            </div>

            {/* Statutory Notice Banner (Exact Replica of MahaRERA Notice) */}
            <div className="p-4 rounded-xl bg-[#071912] border border-[#193F30] flex items-start space-x-3 text-xs text-[#8FAFA0] leading-relaxed">
              <ShieldCheck className="w-4 h-4 text-[#DFB45E] shrink-0 mt-0.5" />
              <p>
                <span className="text-[#DFB45E] font-bold">MahaAYUSH Statutory Notice:</span>{' '}
                All holistic health frameworks, Prakriti assessments, and dietary guidelines displayed on this platform are curated in compliance with classical Ayurvedic Samhitas and standardized CCRAS-AyuSoft clinical guidelines. AyurWell operates as an authorized wellness advisory platform under AYUSH Registration No. AYUR2026CCRAS781.
              </p>
            </div>

            {/* Back to Top Button */}
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                title="Back to Top"
                className="w-9 h-9 rounded-full bg-[#13382B] border border-[#DFB45E]/40 text-[#DFB45E] hover:bg-[#DFB45E] hover:text-[#0B211A] transition-all flex items-center justify-center cursor-pointer shadow-md hover:-translate-y-0.5"
              >
                <ChevronUp className="w-4 h-4" />
              </button>
            </div>

            {/* Bottom Centered Copyright & Registration */}
            <div className="text-center space-y-1 text-[11px] text-[#7C9E8E] border-t border-[#13382B] pt-6">
              <p>
                &copy; AyurWell 2026 All Rights Reserved. • MahaAYUSH Reg. No. <span className="font-mono text-[#DFB45E]">AYUR2026CCRAS781</span>
              </p>
              <p className="italic text-[#A2BEB0]">
                "Where Legacy Meets Luxury" • Mumbai, India
              </p>
            </div>

          </div>
        </footer>

    </div>
  );
};
