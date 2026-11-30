import React from 'react';
import {
  ArrowRight,
  Target,
  Heart,
  Sprout,
  TrendingUp,
  ShieldCheck,
  Sparkles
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

        {/* 6. LUXURIOUS AYURVEDIC FOOTER */}
        <footer className="mt-14 pt-12 pb-8 border-t border-[#DFB45E]/40 relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#143D32] via-[#1B4B3D] to-[#0D261F] text-white shadow-2xl">
          {/* Subtle Ambient Gold & Emerald Radial Accents */}
          <div className="absolute -top-24 -right-24 w-80 h-80 bg-[#DFB45E]/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-[#2D734E]/25 rounded-full blur-3xl pointer-events-none" />

          {/* Watermark Lotus Ornament */}
          <div className="absolute right-6 -bottom-10 w-72 h-72 text-white/5 pointer-events-none select-none">
            <svg viewBox="0 0 100 80" className="w-full h-full fill-none stroke-current" strokeWidth="1.2">
              <path d="M50 15 C45 35 30 50 20 55 C35 55 45 45 50 65 C55 45 65 55 80 55 C70 50 55 35 50 15 Z" />
              <path d="M50 30 C40 45 25 55 10 58 C25 62 40 58 50 70 C60 58 75 62 90 58 C75 55 60 45 50 30 Z" />
            </svg>
          </div>

          <div className="relative z-10 px-6 sm:px-10 lg:px-12 space-y-10">
            {/* Main Footer Columns */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
              
              {/* Col 1: Brand & Philosophy */}
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-white/10 p-1.5 flex items-center justify-center border border-white/20 shadow-md">
                    <img src="/logo.png" alt="AyurWell" className="w-full h-full object-contain" />
                  </div>
                  <div>
                    <h4 className="font-serif font-bold text-xl tracking-tight text-white">AyurWell</h4>
                    <span className="text-[10px] text-[#DFB45E] font-medium uppercase tracking-widest block">Holistic Wellness</span>
                  </div>
                </div>

                <p className="text-xs text-[#CFDDD4] leading-relaxed">
                  Harmonizing timeless Charaka &amp; Sushruta Ayurvedic wisdom with precision modern nutrition intelligence to empower holistic living.
                </p>

                <div className="pt-1 flex items-center space-x-2 text-[11px] text-[#DFB45E] font-medium">
                  <Sparkles className="w-3.5 h-3.5 text-[#DFB45E]" />
                  <span>Rooted in Classical Ayurveda</span>
                </div>
              </div>

              {/* Col 2: Core Platform Modules */}
              <div className="space-y-3.5">
                <h5 className="font-serif font-bold text-sm tracking-wide text-[#DFB45E] uppercase">
                  Core Modules
                </h5>
                <ul className="space-y-2 text-xs text-[#D8E6DC]">
                  <li>
                    <button
                      onClick={() => setActiveTab?.('dosha')}
                      className="hover:text-[#DFB45E] transition-colors flex items-center space-x-2 text-left cursor-pointer group"
                    >
                      <span className="text-[#DFB45E]/60 group-hover:text-[#DFB45E] transition-colors">›</span>
                      <span>Dosha Assessment (Prakriti)</span>
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => setActiveTab?.('diet')}
                      className="hover:text-[#DFB45E] transition-colors flex items-center space-x-2 text-left cursor-pointer group"
                    >
                      <span className="text-[#DFB45E]/60 group-hover:text-[#DFB45E] transition-colors">›</span>
                      <span>Disease Diet Planner</span>
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => setActiveTab?.('compatibility')}
                      className="hover:text-[#DFB45E] transition-colors flex items-center space-x-2 text-left cursor-pointer group"
                    >
                      <span className="text-[#DFB45E]/60 group-hover:text-[#DFB45E] transition-colors">›</span>
                      <span>Food Compatibility Checker</span>
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => setActiveTab?.('recipes')}
                      className="hover:text-[#DFB45E] transition-colors flex items-center space-x-2 text-left cursor-pointer group"
                    >
                      <span className="text-[#DFB45E]/60 group-hover:text-[#DFB45E] transition-colors">›</span>
                      <span>Ayurvedic Recipe Hub</span>
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => setActiveTab?.('womens')}
                      className="hover:text-[#DFB45E] transition-colors flex items-center space-x-2 text-left cursor-pointer group"
                    >
                      <span className="text-[#DFB45E]/60 group-hover:text-[#DFB45E] transition-colors">›</span>
                      <span>Women's Health Module</span>
                    </button>
                  </li>
                </ul>
              </div>

              {/* Col 3: Classical Wellness Principles */}
              <div className="space-y-3.5">
                <h5 className="font-serif font-bold text-sm tracking-wide text-[#DFB45E] uppercase">
                  Ayurvedic Science
                </h5>
                <ul className="space-y-2 text-xs text-[#D8E6DC]">
                  <li className="flex items-center space-x-2">
                    <span className="text-[#DFB45E]/60">›</span>
                    <span>Tridosha Equilibrium (Vata, Pitta, Kapha)</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <span className="text-[#DFB45E]/60">›</span>
                    <span>Pathya-Apathya Dietary Protocols</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <span className="text-[#DFB45E]/60">›</span>
                    <span>Dinacharya &amp; Ritucharya Cycles</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <span className="text-[#DFB45E]/60">›</span>
                    <span>Viruddha Ahara (Food Incompatibility)</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <span className="text-[#DFB45E]/60">›</span>
                    <span>Ahara Rasa &amp; Agni Metabolism</span>
                  </li>
                </ul>
              </div>

              {/* Col 4: Trust & Scientific Heritage */}
              <div className="space-y-3.5">
                <h5 className="font-serif font-bold text-sm tracking-wide text-[#DFB45E] uppercase">
                  Authenticity &amp; Care
                </h5>
                <p className="text-xs text-[#CFDDD4] leading-relaxed">
                  Aligned with classical Ayurvedic texts and standardized CCRAS-AyuSoft clinical principles for safe, restorative, and tailored lifestyle nutrition.
                </p>

                <div className="pt-2 space-y-2">
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center space-x-2.5">
                    <ShieldCheck className="w-5 h-5 text-[#DFB45E] shrink-0" />
                    <span className="text-[11px] text-[#E2ECE5] font-medium leading-tight">
                      Evidence-Informed Clinical Knowledge
                    </span>
                  </div>
                </div>
              </div>

            </div>

            {/* Bottom Copyright & Legal Line */}
            <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#A6C0B0]">
              <p>
                &copy; {new Date().getFullYear()} AyurWell. All rights reserved. Crafted with authentic Ayurvedic wisdom.
              </p>
              <div className="flex items-center space-x-4">
                <span>Terms of Service</span>
                <span>•</span>
                <span>Privacy Policy</span>
                <span>•</span>
                <span className="text-[#DFB45E]">Ministry of AYUSH Standards</span>
              </div>
            </div>
          </div>
        </footer>

      </div>

    </div>
  );
};
