import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import {
  ArrowRight,
  Bot,
  Stethoscope,
  Sun,
  Flame,
  Moon,
  Sparkles,
  Clock,
  Compass
} from 'lucide-react';

interface DashboardPageProps {
  setActiveTab: (tab: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ setActiveTab }) => {
  const { user, profile } = useSelector((state: RootState) => state.auth);
  const { result: doshaResult } = useSelector((state: RootState) => state.dosha);

  // Check if assessment has been completed in Redux or localStorage
  const localSavedPrakriti = useMemo(() => {
    try {
      const saved = localStorage.getItem('ayurwell_latest_prakriti');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  }, []);

  const rawPrakriti =
    doshaResult?.primaryPrakriti ||
    profile?.primaryDosha ||
    localSavedPrakriti?.primaryPrakriti ||
    (user as any)?.prakriti ||
    null;

  // Real assessment detection: dynamic when assessed, null when unassessed
  const hasAssessment = Boolean(rawPrakriti);
  const effectivePrakriti = rawPrakriti;

  // Dynamic user name from authenticated account, default to Sanika
  const rawName = user?.fullName?.trim();
  const displayName = rawName && !rawName.toLowerCase().includes('practitioner') && !rawName.toLowerCase().includes('user')
    ? rawName.split(' ')[0]
    : 'Sanika';

  // Format Dosha / Prakriti Name
  const formattedPrakriti = useMemo(() => {
    if (!effectivePrakriti) return null;
    return String(effectivePrakriti)
      .toLowerCase()
      .split('_')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join('-');
  }, [effectivePrakriti]);

  // Associated Ayurvedic Mahabhutas (Elements)
  const elementalAssociation = useMemo(() => {
    if (!formattedPrakriti) return 'Take assessment';
    const norm = formattedPrakriti.toUpperCase();
    if (norm.includes('PITTA') && norm.includes('VATA')) return 'Fire, Water & Air';
    if (norm.includes('PITTA') && norm.includes('KAPHA')) return 'Fire, Water & Earth';
    if (norm.includes('VATA') && norm.includes('KAPHA')) return 'Air, Ether & Earth';
    if (norm.includes('PITTA')) return 'Fire & Water';
    if (norm.includes('VATA')) return 'Air & Ether';
    if (norm.includes('KAPHA')) return 'Earth & Water';
    return 'Universal Panchamahabhutas';
  }, [formattedPrakriti]);

  // Dynamic values tailored to user's assessment (null when unassessed)
  const metrics = useMemo(() => {
    if (!hasAssessment || !effectivePrakriti) {
      return {
        wellnessScore: '-- / 100',
        wellnessTrend: 'Assessment pending',
        waterIntake: '-- / 2.5 L',
        waterPercent: 0,
        waterGoalLabel: 'Goal pending',
        nutritionScore: '--%',
        nutritionPercent: 0,
        nutritionLabel: 'Plan pending',
        carbs: '--%',
        carbsGrams: '--',
        proteins: '--%',
        proteinsGrams: '--',
        fats: '--%',
        fatsGrams: '--',
        dailyGoal: '--',
        goalLabel: 'No Data',
        macroStatus: 'Pending',
        agniStatus: 'Awaiting Assessment',
        agniTip: 'Complete assessment for personalized Agni insights',
        consistencyStatus: 'Awaiting Quiz',
      };
    }

    const norm = String(effectivePrakriti).toUpperCase();
    let carbs = 55;
    let carbsG = 220;
    let proteins = 25;
    let proteinsG = 75;
    let fats = 20;
    let fatsG = 45;
    let waterLiters = 2.5;
    let agniStatus = 'Sama Agni (Balanced Rhythm)';
    let agniTip = 'Peak digestive power (Jatharagni) active between 12:00 PM – 1:30 PM';

    if (norm.includes('VATA')) {
      carbs = 50;
      carbsG = 200;
      proteins = 20;
      proteinsG = 65;
      fats = 30; // Vata needs warm healthy fats/ghee
      fatsG = 60;
      waterLiters = 2.2;
      agniStatus = 'Vishama Agni (Variable Metabolism)';
      agniTip = 'Favor warm, moist, unctuous meals at regular predictable intervals';
    } else if (norm.includes('KAPHA')) {
      carbs = 45;
      carbsG = 180;
      proteins = 35; // Kapha benefits from lighter, higher protein
      proteinsG = 95;
      fats = 20;
      fatsG = 40;
      waterLiters = 2.0;
      agniStatus = 'Manda Agni (Sluggish Metabolism)';
      agniTip = 'Enhance digestive fire with warm ginger, black pepper, and light warm soups';
    } else if (norm.includes('PITTA')) {
      carbs = 55;
      carbsG = 230;
      proteins = 25;
      proteinsG = 80;
      fats = 20;
      fatsG = 45;
      waterLiters = 2.8;
      agniStatus = 'Tikshna Agni (Sharp Metabolism)';
      agniTip = 'Cooling, nourishing foods; avoid excessively spicy or sour triggers';
    }

    return {
      wellnessScore: '85 / 100',
      wellnessTrend: '+5% from last week',
      waterIntake: `1.5 / ${waterLiters} L`,
      waterPercent: Math.round((1.5 / waterLiters) * 100),
      waterGoalLabel: '60% of goal',
      nutritionScore: '70%',
      nutritionPercent: 70,
      nutritionLabel: 'Balanced Diet',
      carbs: `${carbs}%`,
      carbsGrams: `${carbsG}g`,
      proteins: `${proteins}%`,
      proteinsGrams: `${proteinsG}g`,
      fats: `${fats}%`,
      fatsGrams: `${fatsG}g`,
      dailyGoal: '70%',
      goalLabel: 'Daily Goal',
      macroStatus: 'Ayurvedic Pathya',
      agniStatus,
      agniTip,
      consistencyStatus: 'Optimal (85%)',
    };
  }, [hasAssessment, effectivePrakriti]);

  return (
    <div className="space-y-6 animate-fade-in pb-16 font-sans text-charcoal">
      
      {/* 1. HERO BANNER - EXECUTIVE AYURVEDIC APOTHECARY BANNER */}
      <div className="relative rounded-3xl overflow-hidden shadow-xl border border-[#D4AF37]/40 min-h-[185px] sm:min-h-[205px] md:min-h-[220px] flex items-center bg-[#183E2D]">
        
        {/* Exact Original Asset (2048x356 Ultra-HD) - Crystal Clear & Bright Natural Light */}
        <img
          src="/images/wellness_hero_perfect.jpg?v=final_clear"
          alt="Authentic Ayurvedic Apothecary & Herbal Bowls"
          className="absolute inset-0 w-full h-full object-cover object-right pointer-events-none select-none"
        />

        {/* Soft Contrast Gradient Protection for Mobile & Left Vector Content */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#183E2D] via-[#183E2D]/60 sm:via-[#183E2D]/25 md:via-transparent to-transparent pointer-events-none" />

        {/* Interactive Content Frame */}
        <div className="relative z-10 p-5 sm:p-7 md:p-9 max-w-xl md:max-w-2xl space-y-3">
          
          {/* Top Pill Tag */}
          <div className="inline-flex items-center space-x-2 bg-black/35 backdrop-blur-sm px-3.5 py-1 rounded-full border border-[#D4AF37]/60 text-xs text-[#F3C74D] shadow-sm">
            <span className="text-[12px]">🌿</span>
            <span className="tracking-wider uppercase text-[10px] sm:text-[11px] font-bold text-[#F3C74D]">
              YOUR PERSONAL WELLNESS SPACE
            </span>
          </div>

          {/* Main Welcome Heading with Dynamic User Name */}
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-white leading-tight drop-shadow-md tracking-tight">
            Welcome to AyurWell, <span className="text-[#F3C74D] font-serif font-bold">{displayName}!</span> <span className="inline-block text-xl sm:text-2xl not-italic ml-0.5">🌿</span>
          </h1>

          {/* Subtitle */}
          <p className="text-xs sm:text-sm text-[#F7F4EE]/95 leading-relaxed font-normal drop-shadow-sm max-w-lg">
            Your journey towards balanced nutrition, circadian harmony, and holistic wellness starts here.
          </p>

          {/* Action Button & Status Chip */}
          <div className="pt-1 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('dosha')}
              className="px-6 py-2.5 sm:py-3 rounded-full bg-[#F3C74D] hover:bg-[#FCD366] active:bg-[#D4A738] text-[#143D32] font-bold text-xs sm:text-sm transition-all shadow-md hover:shadow-lg flex items-center space-x-2 transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
            >
              <Stethoscope className="w-4 h-4 text-[#143D32]" />
              <span className="tracking-wide">
                {rawPrakriti ? 'Retake Assessment' : 'Start Assessment'}
              </span>
              <ArrowRight className="w-4 h-4 text-[#143D32]" />
            </button>

            {formattedPrakriti && (
              <div className="hidden sm:inline-flex items-center space-x-2 bg-black/40 backdrop-blur-md px-3.5 py-2 rounded-full border border-[#D4AF37]/40 text-xs text-[#F8F9F5]">
                <Sparkles className="w-3.5 h-3.5 text-[#F3C74D]" />
                <span className="font-medium text-[#F3C74D]">Prakriti:</span>
                <span className="font-semibold">{formattedPrakriti}</span>
              </div>
            )}
          </div>

        </div>

      </div>

      {/* 2. TOP METRIC CARDS ROW (4 CARDS) - LUXURY AYURVEDIC METRIC TILES */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Wellness Score */}
        <div className="bg-[#EEF4EE] border border-[#DEE8DE] hover:border-[#2D734E]/30 rounded-2xl p-4 sm:p-4.5 shadow-2xs hover:shadow-md transition-all flex items-center justify-between min-h-[102px]">
          <div className="flex items-center space-x-3.5">
            {/* Solid Dark Green Heart with ECG in circle */}
            <div className="w-11 h-11 rounded-full bg-[#DCE7DC] flex items-center justify-center shrink-0">
              <svg viewBox="0 0 24 24" className="w-6 h-6 fill-[#1B4B36]">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                <path d="M7 11h2l1-3 2 6 1.5-4 1 2h2.5" fill="none" stroke="#DCE7DC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div>
              <span className="block text-[11px] font-semibold text-[#526358] tracking-tight">Wellness Score</span>
              <span className="text-[22px] sm:text-2xl font-bold font-serif text-[#183B2B] leading-tight tracking-tight">
                {metrics.wellnessScore}
              </span>
              <span className="inline-block text-[11px] font-semibold text-[#2D734E] mt-0.5">
                {hasAssessment ? `↑ ${metrics.wellnessTrend}` : metrics.wellnessTrend}
              </span>
            </div>
          </div>

          {/* Smooth Flowing Green Wave when Assessed, Calm Dashed Line when Pending */}
          <div className="w-20 sm:w-24 h-11 shrink-0 flex items-center justify-center">
            {hasAssessment ? (
              <svg viewBox="0 0 100 45" className="w-full h-full" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="wave-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2E7D52" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#2E7D52" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <path d="M 0 32 Q 25 10, 50 24 T 98 10 L 98 45 L 0 45 Z" fill="url(#wave-grad)" />
                <path d="M 0 32 Q 25 10, 50 24 T 98 10" fill="none" stroke="#2E7D52" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            ) : (
              <svg viewBox="0 0 100 45" className="w-full h-full stroke-[#526358]/40 fill-none" strokeWidth="2" strokeDasharray="4 4">
                <line x1="5" y1="24" x2="95" y2="24" />
              </svg>
            )}
          </div>
        </div>

        {/* Card 2: Water Intake */}
        <div className="bg-[#FCF1DF] border border-[#F5E6CC] hover:border-[#C89438]/30 rounded-2xl p-4 sm:p-4.5 shadow-2xs hover:shadow-md transition-all flex items-center justify-between min-h-[102px]">
          <div className="flex items-center space-x-3.5">
            {/* Solid Golden Droplet in warm circle */}
            <div className="w-11 h-11 rounded-full bg-[#FAEAD2] flex items-center justify-center shrink-0">
              <svg viewBox="0 0 24 24" className="w-6 h-6 fill-[#C89438]">
                <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
                <path d="M12 6a5.5 5.5 0 0 1 5 5.5" fill="none" stroke="#FAEAD2" strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />
              </svg>
            </div>
            <div>
              <span className="block text-[11px] font-semibold text-[#73634E] tracking-tight">Water Intake</span>
              <span className="text-[22px] sm:text-2xl font-bold font-serif text-[#183B2B] leading-tight tracking-tight">
                {metrics.waterIntake}
              </span>
              <span className="block text-[11px] font-semibold text-[#73634E] mt-0.5">
                {metrics.waterGoalLabel}
              </span>
            </div>
          </div>

          {/* Golden Progress Bar Pill on the Right */}
          <div className="self-end pb-1 shrink-0">
            <div className="w-16 sm:w-20 h-2.5 bg-white/95 rounded-full overflow-hidden p-0.5 border border-[#E8D8BC]/60 shadow-2xs">
              <div
                className="h-full bg-gradient-to-r from-[#DF9F35] to-[#E5A93C] rounded-full transition-all duration-500"
                style={{ width: `${metrics.waterPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Card 3: Nutrition */}
        <div className="bg-[#F2F4E8] border border-[#E3E7D5] hover:border-[#206644]/30 rounded-2xl p-4 sm:p-4.5 shadow-2xs hover:shadow-md transition-all flex items-center justify-between min-h-[102px]">
          <div className="flex items-center space-x-3.5">
            {/* Solid Dark Green Fork & Knife in circle */}
            <div className="w-11 h-11 rounded-full bg-[#E0E8D5] flex items-center justify-center shrink-0 text-[#1B4B36]">
              <svg viewBox="0 0 24 24" className="w-6 h-6 fill-[#1B4B36]">
                <path d="M11 9H9V2H7v7H5V2H3v7c0 2.12 1.66 3.84 3.75 3.97V22h2.5v-9.03C11.34 12.84 13 11.12 13 9V2h-2v7zm5-3v8h2.5v8H21V2c-2.76 0-5 2.24-5 4z" />
              </svg>
            </div>
            <div>
              <span className="block text-[11px] font-semibold text-[#526358] tracking-tight">Nutrition</span>
              <span className="text-[22px] sm:text-2xl font-bold font-serif text-[#183B2B] leading-tight tracking-tight">
                {metrics.nutritionScore}
              </span>
              <span className="block text-[11px] font-semibold text-[#526358] mt-0.5">
                {metrics.nutritionLabel}
              </span>
            </div>
          </div>

          {/* Forest Green Progress Bar Pill on the Right */}
          <div className="self-end pb-1 shrink-0">
            <div className="w-16 sm:w-20 h-2.5 bg-white/95 rounded-full overflow-hidden p-0.5 border border-[#D5E0CC]/60 shadow-2xs">
              <div
                className="h-full bg-gradient-to-r from-[#206644] to-[#15803D] rounded-full transition-all duration-500"
                style={{ width: `${metrics.nutritionPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Card 4: Prakriti */}
        <div
          onClick={() => setActiveTab('dosha')}
          className="bg-[#EEF4EE] border border-[#DEE8DE] hover:border-[#1B4B36]/30 rounded-2xl p-4 sm:p-4.5 shadow-2xs hover:shadow-md transition-all flex items-center justify-between relative overflow-hidden min-h-[102px] cursor-pointer group"
        >
          <div className="flex items-center space-x-3.5 z-10">
            {/* Solid Dark Green Leaf in circle */}
            <div className="w-11 h-11 rounded-full bg-[#DCE7DC] flex items-center justify-center shrink-0">
              <svg viewBox="0 0 24 24" className="w-6 h-6 fill-[#1B4B36]">
                <path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66.95-2.3c.48.17.98.3 1.34.3C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75C7 8 17 8 17 8z" />
              </svg>
            </div>
            <div>
              <span className="block text-[11px] font-semibold text-[#526358] tracking-tight">Prakriti</span>
              <span className="text-[22px] sm:text-2xl font-bold font-serif text-[#183B2B] leading-tight tracking-tight">
                {formattedPrakriti || 'Not Assessed'}
              </span>
              <span className="block text-[11px] font-semibold text-[#526358] mt-0.5">
                {formattedPrakriti ? elementalAssociation : 'Take assessment'}
              </span>
            </div>
          </div>

          {/* Blooming Lotus Flower in bottom-right corner */}
          <div className="w-14 sm:w-16 h-14 sm:h-16 shrink-0 opacity-45 group-hover:opacity-75 transition-opacity text-[#1B4B36]">
            <svg viewBox="0 0 100 80" className="w-full h-full fill-none stroke-[#1B4B36]" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M50 10 C46 32 40 48 50 62 C60 48 54 32 50 10 Z" />
              <path d="M50 62 C40 48 28 32 32 20 C40 32 46 48 50 62 Z" />
              <path d="M50 62 C60 48 72 32 68 20 C60 32 54 48 50 62 Z" />
              <path d="M50 62 C32 52 14 38 18 28 C30 40 42 54 50 62 Z" />
              <path d="M50 62 C68 52 86 38 82 28 C70 40 58 54 50 62 Z" />
              <path d="M22 62 C34 66 66 66 78 62" strokeWidth="1.8" />
              <path d="M12 65 C32 72 68 72 88 65" strokeWidth="1.6" />
            </svg>
          </div>
        </div>

      </div>

      {/* 3. MIDDLE ROW - NUTRITION & DOSHA HARMONY & AYURVEDIC WISDOM */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Card A: Your Nutrition & Dosha Harmony (7 Cols) */}
        <div className="lg:col-span-7 bg-[#FAF8F5] border border-[#EAE5D9] hover:border-[#DFB052]/40 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between relative overflow-hidden transition-all">
          
          {/* Header */}
          <div className="flex items-center justify-between pb-3.5 border-b border-[#EAE5D9]">
            <div className="flex items-center space-x-2.5">
              <span className="text-base">🌿</span>
              <div>
                <h2 className="font-serif font-bold text-base sm:text-lg text-forest leading-tight">
                  Your Nutrition & Dosha Harmony
                </h2>
                <span className="text-[11px] text-charcoal-muted font-normal">
                  Ayurvedic Shad Rasa & Macro Target Distribution
                </span>
              </div>
            </div>
            <button
              onClick={() => setActiveTab('disease-diet')}
              className="text-xs font-bold text-forest hover:text-forest-light flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-[#EEF4EE] hover:bg-[#E2ECE2] transition-colors cursor-pointer"
            >
              <span>View Diet Plan</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Donut Chart & Elevated Macro Pills */}
          <div className="py-5 flex flex-col sm:flex-row items-center justify-between gap-6">
            
            {/* SVG Donut */}
            <div className="relative w-36 h-36 flex items-center justify-center shrink-0">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                {/* Background Ring */}
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  stroke="#EAE5D9"
                  strokeWidth="11"
                  fill="none"
                />

                {hasAssessment ? (
                  <>
                    {/* Carbs 55% */}
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      stroke="#15803D"
                      strokeWidth="11"
                      fill="none"
                      strokeDasharray="138.2 251.3"
                      strokeDashoffset="0"
                      strokeLinecap="round"
                    />
                    {/* Proteins 25% */}
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      stroke="#DFB052"
                      strokeWidth="11"
                      fill="none"
                      strokeDasharray="62.8 251.3"
                      strokeDashoffset="-138.2"
                      strokeLinecap="round"
                    />
                    {/* Fats 20% */}
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      stroke="#86B49C"
                      strokeWidth="11"
                      fill="none"
                      strokeDasharray="50.3 251.3"
                      strokeDashoffset="-201"
                      strokeLinecap="round"
                    />
                  </>
                ) : (
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="#D6D1C4"
                    strokeWidth="11"
                    fill="none"
                    strokeDasharray="4 4"
                  />
                )}
              </svg>

              {/* Donut Center Label */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-bold font-serif text-charcoal leading-none">
                  {metrics.dailyGoal}
                </span>
                <span className="text-[10px] uppercase font-bold text-charcoal-muted tracking-wider mt-1">
                  {metrics.goalLabel}
                </span>
              </div>
            </div>

            {/* Macro Cards Stack */}
            <div className="space-y-2.5 w-full flex-1 max-w-xs">
              
              {/* Carbs */}
              <div className="bg-white/80 border border-[#EAE5D9] rounded-xl px-3.5 py-2 flex items-center justify-between shadow-2xs hover:border-[#15803D]/40 transition-colors">
                <div className="flex items-center space-x-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#15803D] shrink-0" />
                  <div>
                    <span className="text-xs font-semibold text-charcoal block leading-tight">Complex Carbs</span>
                    <span className="text-[10px] text-charcoal-muted">Energy & Digestive Agni</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-[#15803D] block">{metrics.carbs}</span>
                  <span className="text-[10px] text-charcoal-muted font-medium">{metrics.carbsGrams}</span>
                </div>
              </div>

              {/* Proteins */}
              <div className="bg-white/80 border border-[#EAE5D9] rounded-xl px-3.5 py-2 flex items-center justify-between shadow-2xs hover:border-[#DFB052]/40 transition-colors">
                <div className="flex items-center space-x-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#DFB052] shrink-0" />
                  <div>
                    <span className="text-xs font-semibold text-charcoal block leading-tight">Ahara Proteins</span>
                    <span className="text-[10px] text-charcoal-muted">Dhatu Tissue Nourishment</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-[#C89438] block">{metrics.proteins}</span>
                  <span className="text-[10px] text-charcoal-muted font-medium">{metrics.proteinsGrams}</span>
                </div>
              </div>

              {/* Healthy Fats */}
              <div className="bg-white/80 border border-[#EAE5D9] rounded-xl px-3.5 py-2 flex items-center justify-between shadow-2xs hover:border-[#86B49C]/40 transition-colors">
                <div className="flex items-center space-x-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#86B49C] shrink-0" />
                  <div>
                    <span className="text-xs font-semibold text-charcoal block leading-tight">Beneficial Fats (Sneha)</span>
                    <span className="text-[10px] text-charcoal-muted">Ojas & Nerve Protection</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-[#2D734E] block">{metrics.fats}</span>
                  <span className="text-[10px] text-charcoal-muted font-medium">{metrics.fatsGrams}</span>
                </div>
              </div>

            </div>

          </div>

          {/* Agni (Digestive Fire) Rhythm Harmony Bar */}
          <div className="pt-3 border-t border-[#EAE5D9]/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-center space-x-2 text-forest">
              <Flame className="w-3.5 h-3.5 text-[#DFB052] shrink-0" />
              <span className="font-semibold">{metrics.agniStatus}</span>
            </div>
            <span className="text-[11px] text-charcoal-muted italic">
              {metrics.agniTip}
            </span>
          </div>

        </div>

        {/* Card C: Ayurvedic Wisdom (5 Cols) - EXACT MATCH WITH REFERENCE IMAGE */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#163B2A] to-[#102C1F] border border-[#D4AF37]/50 rounded-3xl p-5 sm:p-6 shadow-lg text-white flex flex-col justify-between relative overflow-hidden group min-h-[220px]">
          
          {/* Top Header Badge */}
          <div className="flex items-center space-x-2.5 z-10">
            <div className="w-7 h-7 rounded-full bg-[#DFB052] flex items-center justify-center shrink-0 shadow-sm">
              <span className="text-[#133A28] font-serif font-black text-sm leading-none select-none">❝</span>
            </div>
            <span className="font-serif text-[#E8C576] font-semibold text-base tracking-wide">
              Ayurvedic Wisdom
            </span>
          </div>

          {/* Middle Row: Quote Text on Left, Authentic Meditating Yogi on Right */}
          <div className="my-auto py-3 flex items-center justify-between relative z-10">
            <div className="space-y-2.5 max-w-[58%] z-10">
              <p className="font-serif italic text-base sm:text-lg lg:text-[19px] text-[#F8F9F5] leading-snug drop-shadow-xs">
                “Balance is the key to true health.”
              </p>
              <span className="block text-xs sm:text-sm text-[#E8C576] font-medium tracking-wide">
                — Ayurveda
              </span>
            </div>

            {/* Glowing Golden Meditating Yogi Illustration from Reference */}
            <div className="w-28 sm:w-32 h-32 sm:h-36 shrink-0 relative flex items-center justify-center -mr-2">
              <img
                src="/images/meditating_yogi_blended.png"
                alt="Ayurvedic Meditation Yogi"
                className="w-full h-full object-contain pointer-events-none select-none drop-shadow-md"
              />
            </div>
          </div>

          {/* Bottom Golden Line with Centered Leaf Emblem */}
          <div className="pt-2 flex items-center justify-center space-x-2.5 z-10">
            <div className="h-[1.5px] bg-[#DFB052]/70 flex-1" />
            <div className="shrink-0 text-[#DFB052]">
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-[#DFB052]">
                <path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66.95-2.3c.48.17.98.3 1.34.3C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75C7 8 17 8 17 8z" />
              </svg>
            </div>
            <div className="h-[1.5px] bg-[#DFB052]/70 flex-1" />
          </div>

        </div>

      </div>

      {/* 4. TODAY'S AYURVEDIC DINACHARYA & MINDFUL ROUTINE (EXECUTIVE 3-COLUMN GUIDANCE) */}
      <div className="space-y-4 pt-1">
        
        {/* Section Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <Compass className="w-5 h-5 text-forest" />
            <div>
              <h2 className="font-serif font-bold text-lg text-forest leading-tight">
                Today's Ayurvedic Dinacharya & Mindful Routine
              </h2>
              <p className="text-xs text-charcoal-muted">
                Harmonizing your daily lifestyle with biological circadian rhythms
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveTab('seasonal')}
            className="text-xs font-bold text-forest hover:text-forest-light flex items-center space-x-1 cursor-pointer"
          >
            <span>Seasonal Ritucharya</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 3 Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4.5">
          
          {/* Card 1: Pratah Kala (Morning Awakening) */}
          <div className="bg-[#FAF8F5] border border-[#EAE5D9] hover:border-[#DFB052]/40 rounded-2xl p-4.5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-3 group">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 rounded-full bg-[#FCF1DF] flex items-center justify-center text-[#C89438]">
                  <Sun className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#FCF1DF] text-[#73634E] border border-[#F5E6CC]">
                  Kapha Time • 6AM - 10AM
                </span>
              </div>
              <div>
                <h3 className="font-serif font-bold text-sm text-forest">Pratah Kala (Morning Awakening)</h3>
                <p className="text-xs text-charcoal-muted mt-0.5">Cleansing & grounding for peak vitality</p>
              </div>
              <ul className="text-xs text-charcoal space-y-1.5 pt-1">
                <li className="flex items-start space-x-2">
                  <span className="text-forest text-[11px] font-bold">✓</span>
                  <span><strong>Ushapan:</strong> 500ml warm water to kickstart digestion</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-forest text-[11px] font-bold">✓</span>
                  <span><strong>Oral Detox:</strong> Jihwa Nirlekhana (copper tongue scraper)</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-forest text-[11px] font-bold">✓</span>
                  <span><strong>Pranayama:</strong> 10 mins gentle Nadi Shodhana breathing</span>
                </li>
              </ul>
            </div>
            <div className="pt-2 border-t border-[#EAE5D9] flex items-center justify-between">
              <span className="text-[11px] text-[#2D734E] font-semibold">Awakening Energy</span>
              <button
                onClick={() => setActiveTab('reminders')}
                className="text-[11px] font-bold text-forest hover:text-forest-light flex items-center space-x-1 cursor-pointer"
              >
                <span>Set Alarm</span>
                <Clock className="w-3 h-3 ml-0.5" />
              </button>
            </div>
          </div>

          {/* Card 2: Madhyanha Kala (Midday Agni Peak) */}
          <div className="bg-[#FAF8F5] border border-[#EAE5D9] hover:border-[#DFB052]/40 rounded-2xl p-4.5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-3 group">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 rounded-full bg-[#F2F4E8] flex items-center justify-center text-[#1B4B36]">
                  <Flame className="w-5 h-5 text-[#DFB052]" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#F2F4E8] text-[#526358] border border-[#E3E7D5]">
                  Pitta Time • 10AM - 2PM
                </span>
              </div>
              <div>
                <h3 className="font-serif font-bold text-sm text-forest">Madhyanha Kala (Peak Agni)</h3>
                <p className="text-xs text-charcoal-muted mt-0.5">Optimal metabolic transformation</p>
              </div>
              <ul className="text-xs text-charcoal space-y-1.5 pt-1">
                <li className="flex items-start space-x-2">
                  <span className="text-forest text-[11px] font-bold">✓</span>
                  <span><strong>Pradhana Ahara:</strong> Largest nourishing warm lunch</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-forest text-[11px] font-bold">✓</span>
                  <span><strong>Mindful Eating:</strong> Savor meal without screen distractions</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-forest text-[11px] font-bold">✓</span>
                  <span><strong>Digestive Tea:</strong> Cumin-coriander-fennel (CCF) post-meal</span>
                </li>
              </ul>
            </div>
            <div className="pt-2 border-t border-[#EAE5D9] flex items-center justify-between">
              <span className="text-[11px] text-[#C89438] font-semibold">Peak Digestive Power</span>
              <button
                onClick={() => setActiveTab('recipes')}
                className="text-[11px] font-bold text-forest hover:text-forest-light flex items-center space-x-1 cursor-pointer"
              >
                <span>View Recipes</span>
                <ArrowRight className="w-3 h-3 ml-0.5" />
              </button>
            </div>
          </div>

          {/* Card 3: Sandhya Kala (Evening Wind-Down) */}
          <div className="bg-[#FAF8F5] border border-[#EAE5D9] hover:border-[#DFB052]/40 rounded-2xl p-4.5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-3 group">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 rounded-full bg-[#EEF4EE] flex items-center justify-center text-[#1B4B36]">
                  <Moon className="w-5 h-5 text-[#1B4B36]" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#EEF4EE] text-[#526358] border border-[#DEE8DE]">
                  Kapha Time • 6PM - 10PM
                </span>
              </div>
              <div>
                <h3 className="font-serif font-bold text-sm text-forest">Sandhya Kala (Evening Harmony)</h3>
                <p className="text-xs text-charcoal-muted mt-0.5">Restorative wind-down for deep sleep</p>
              </div>
              <ul className="text-xs text-charcoal space-y-1.5 pt-1">
                <li className="flex items-start space-x-2">
                  <span className="text-forest text-[11px] font-bold">✓</span>
                  <span><strong>Laghva Ahara:</strong> Light dinner ≥ 2.5 hours before sleep</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-forest text-[11px] font-bold">✓</span>
                  <span><strong>Padabhyanga:</strong> Warm sesame oil foot massage to calm Vata</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-forest text-[11px] font-bold">✓</span>
                  <span><strong>Restorative Nidra:</strong> Lights dim by 9:30 PM, sleep by 10 PM</span>
                </li>
              </ul>
            </div>
            <div className="pt-2 border-t border-[#EAE5D9] flex items-center justify-between">
              <span className="text-[11px] text-[#2D734E] font-semibold">Deep Cellular Rejuvenation</span>
              <button
                onClick={() => setActiveTab('ai-assistant')}
                className="text-[11px] font-bold text-forest hover:text-forest-light flex items-center space-x-1 cursor-pointer"
              >
                <span>Ask Advice</span>
                <Bot className="w-3 h-3 ml-0.5 text-forest" />
              </button>
            </div>
          </div>

        </div>

      </div>

      {/* Floating AI Assistant Action Pill */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={() => setActiveTab('ai-assistant')}
          className="bg-forest hover:bg-forest-light text-white px-5 py-3 rounded-full shadow-2xl flex items-center space-x-2.5 transform hover:scale-105 transition-all group border-2 border-gold/40 cursor-pointer"
        >
          <div className="relative">
            <Bot className="w-5 h-5 text-gold group-hover:rotate-12 transition-transform" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-gold animate-ping" />
          </div>
          <span className="text-xs font-bold tracking-wide">Ask AI Assistant</span>
        </button>
      </div>

    </div>
  );
};
