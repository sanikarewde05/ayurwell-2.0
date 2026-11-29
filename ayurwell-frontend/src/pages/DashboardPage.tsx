import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import {
  ArrowRight,
  Bot,
  Stethoscope,
  Bell,
  Download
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
        proteins: '--%',
        fats: '--%',
        dailyGoal: '--',
        goalLabel: 'No Data',
        macroStatus: 'Pending',
        consistencyStatus: 'Awaiting Quiz',
      };
    }

    const norm = String(effectivePrakriti).toUpperCase();
    let carbs = 55;
    let proteins = 25;
    let fats = 20;
    let waterLiters = 2.5;

    if (norm.includes('VATA')) {
      carbs = 50;
      proteins = 20;
      fats = 30; // Vata needs warm healthy fats/ghee
      waterLiters = 2.2;
    } else if (norm.includes('KAPHA')) {
      carbs = 45;
      proteins = 35; // Kapha benefits from lighter, higher protein
      fats = 20;
      waterLiters = 2.0;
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
      proteins: `${proteins}%`,
      fats: `${fats}%`,
      dailyGoal: '70%',
      goalLabel: 'Daily Goal',
      macroStatus: 'Ayurvedic Pathya',
      consistencyStatus: 'Optimal (85%)',
    };
  }, [hasAssessment, effectivePrakriti]);

  return (
    <div className="space-y-6 animate-fade-in pb-12 font-sans text-charcoal">
      
      {/* 1. HERO BANNER - EXACT LUXURY MATCH WITH ARTWORK & VECTOR TYPOGRAPHY */}
      <div className="relative rounded-3xl overflow-hidden shadow-xl border border-[#D4AF37]/40 min-h-[175px] sm:min-h-[195px] md:min-h-[210px] flex items-center bg-[#183E2D]">
        
        {/* Exact Original Asset (2048x356 Ultra-HD) - Crystal Clear & Bright Natural Light */}
        <img
          src="/images/wellness_hero_perfect.jpg?v=final_clear"
          alt="Authentic Ayurvedic Apothecary & Herbal Bowls"
          className="absolute inset-0 w-full h-full object-cover object-right pointer-events-none select-none"
        />

        {/* Soft Contrast Gradient Protection for Mobile & Left Vector Content */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#183E2D] via-[#183E2D]/60 sm:via-[#183E2D]/20 md:via-transparent to-transparent pointer-events-none" />

        {/* Interactive Content Frame */}
        <div className="relative z-10 p-5 sm:p-7 md:p-9 max-w-xl md:max-w-2xl space-y-2.5">
          
          {/* Top Pill Tag */}
          <div className="inline-flex items-center space-x-1.5 bg-black/35 backdrop-blur-sm px-3 py-1 rounded-full border border-[#D4AF37]/60 text-xs text-[#F3C74D] shadow-sm">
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
            Your journey towards balanced nutrition and holistic wellness starts here.
          </p>

          {/* Action Button */}
          <div className="pt-1.5">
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
          </div>

        </div>

      </div>

      {/* 2. TOP METRIC CARDS ROW (4 CARDS) - EXACT 1:1 REFERENCE MATCH */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Wellness Score */}
        <div className="bg-[#EEF4EE] border border-[#DEE8DE] rounded-2xl p-4 sm:p-4.5 shadow-2xs hover:shadow-md transition-all flex items-center justify-between min-h-[96px]">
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
              <span className="block text-[11px] font-semibold text-[#2D734E] mt-0.5">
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
        <div className="bg-[#FCF1DF] border border-[#F5E6CC] rounded-2xl p-4 sm:p-4.5 shadow-2xs hover:shadow-md transition-all flex items-center justify-between min-h-[96px]">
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
                className="h-full bg-[#DF9F35] rounded-full transition-all duration-500"
                style={{ width: `${metrics.waterPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Card 3: Nutrition */}
        <div className="bg-[#F2F4E8] border border-[#E3E7D5] rounded-2xl p-4 sm:p-4.5 shadow-2xs hover:shadow-md transition-all flex items-center justify-between min-h-[96px]">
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
                className="h-full bg-[#206644] rounded-full transition-all duration-500"
                style={{ width: `${metrics.nutritionPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Card 4: Prakriti */}
        <div
          onClick={() => setActiveTab('dosha')}
          className="bg-[#EEF4EE] border border-[#DEE8DE] rounded-2xl p-4 sm:p-4.5 shadow-2xs hover:shadow-md transition-all flex items-center justify-between relative overflow-hidden min-h-[96px] cursor-pointer group"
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
          <div className="w-14 sm:w-16 h-14 sm:h-16 shrink-0 opacity-45 group-hover:opacity-70 transition-opacity text-[#1B4B36]">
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

      {/* 3. MIDDLE ROW - NUTRITION OVERVIEW, WEEKLY PROGRESS & AYURVEDIC WISDOM */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Card A: Your Nutrition Overview (4 Cols) */}
        <div className="lg:col-span-4 bg-[#FAF8F5] border border-[#EAE5D9] rounded-3xl p-5 shadow-sm flex flex-col justify-between relative overflow-hidden">
          
          <div className="flex items-center justify-between pb-3 border-b border-[#EAE5D9]">
            <div className="flex items-center space-x-2">
              <span className="text-sm">🌿</span>
              <h2 className="font-serif font-bold text-base text-forest">Your Nutrition Overview</h2>
            </div>
            <button
              onClick={() => setActiveTab('disease-diet')}
              className="text-xs font-bold text-forest hover:text-forest-light flex items-center space-x-1 cursor-pointer"
            >
              <span>View Details</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Donut Chart & Breakdown */}
          <div className="py-4 flex items-center justify-around gap-4">
            
            {/* SVG Donut */}
            <div className="relative w-32 h-32 flex items-center justify-center shrink-0">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                {/* Background Ring */}
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  stroke="#EAE5D9"
                  strokeWidth="12"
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
                      strokeWidth="12"
                      fill="none"
                      strokeDasharray="138.2 251.3"
                      strokeDashoffset="0"
                    />
                    {/* Proteins 25% */}
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      stroke="#E5A93C"
                      strokeWidth="12"
                      fill="none"
                      strokeDasharray="62.8 251.3"
                      strokeDashoffset="-138.2"
                    />
                    {/* Fats 20% */}
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      stroke="#86B49C"
                      strokeWidth="12"
                      fill="none"
                      strokeDasharray="50.3 251.3"
                      strokeDashoffset="-201"
                    />
                  </>
                ) : (
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="#D6D1C4"
                    strokeWidth="12"
                    fill="none"
                    strokeDasharray="4 4"
                  />
                )}
              </svg>

              {/* Donut Center Label */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-xl font-bold font-serif text-charcoal">
                  {metrics.dailyGoal}
                </span>
                <span className="text-[10px] uppercase font-bold text-charcoal-muted tracking-wide">
                  {metrics.goalLabel}
                </span>
              </div>
            </div>

            {/* Legend Breakdown */}
            <div className="space-y-2 text-xs w-32">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#15803D]" />
                  <span className="text-charcoal font-medium">Carbs</span>
                </div>
                <span className="font-bold text-charcoal">{metrics.carbs}</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#E5A93C]" />
                  <span className="text-charcoal font-medium">Proteins</span>
                </div>
                <span className="font-bold text-charcoal">{metrics.proteins}</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#86B49C]" />
                  <span className="text-charcoal font-medium">Fats</span>
                </div>
                <span className="font-bold text-charcoal">{metrics.fats}</span>
              </div>
            </div>

          </div>

          {/* Bottom faint leaf decoration */}
          <div className="text-[11px] text-charcoal-muted pt-2 border-t border-[#EAE5D9]/70 flex items-center justify-between">
            <span>Macro Target Balance</span>
            <span className="text-forest font-semibold">{metrics.macroStatus}</span>
          </div>
        </div>

        {/* Card B: Weekly Progress (5 Cols) */}
        <div className="lg:col-span-5 bg-[#FAF8F5] border border-[#EAE5D9] rounded-3xl p-5 shadow-sm flex flex-col justify-between">
          
          <div className="flex items-center justify-between pb-3 border-b border-[#EAE5D9]">
            <div className="flex items-center space-x-2">
              <span className="text-sm">📊</span>
              <h2 className="font-serif font-bold text-base text-forest">Weekly Progress</h2>
            </div>
            <div className="inline-flex items-center space-x-1 bg-white border border-[#EAE5D9] px-2.5 py-1 rounded-full text-xs text-charcoal font-medium shadow-2xs">
              <span>This Week</span>
              <span className="text-charcoal-muted text-[10px]">▼</span>
            </div>
          </div>

          {/* Responsive Line Chart SVG */}
          <div className="py-2">
            <svg viewBox="0 0 380 180" className="w-full h-44 overflow-visible">
              <defs>
                <linearGradient id="progressGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#15803D" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#15803D" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Y-Axis Grid Lines & Numbers */}
              {[
                { label: '100', y: 30 },
                { label: '75', y: 60 },
                { label: '50', y: 90 },
                { label: '25', y: 120 },
                { label: '0', y: 150 },
              ].map((grid, idx) => (
                <g key={idx}>
                  <text x="5" y={grid.y + 4} className="text-[10px] fill-gray-400 font-sans">
                    {grid.label}
                  </text>
                  <line
                    x1="32"
                    y1={grid.y}
                    x2="370"
                    y2={grid.y}
                    stroke="#EAE5D9"
                    strokeWidth="1"
                  />
                </g>
              ))}

              {/* Chart Line & Fill */}
              {hasAssessment ? (
                <>
                  {/* Gradient Area */}
                  <path
                    d="M 45 84 Q 85 78, 100 78 T 155 68 T 210 64 T 265 58 T 320 54 T 365 48 L 365 150 L 45 150 Z"
                    fill="url(#progressGrad)"
                  />
                  {/* Active Line */}
                  <path
                    d="M 45 84 Q 85 78, 100 78 T 155 68 T 210 64 T 265 58 T 320 54 T 365 48"
                    fill="none"
                    stroke="#15803D"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />

                  {/* Nodes on days */}
                  {[
                    { cx: 45, cy: 84 },
                    { cx: 100, cy: 78 },
                    { cx: 155, cy: 68 },
                    { cx: 210, cy: 64 },
                    { cx: 265, cy: 58 },
                    { cx: 320, cy: 54 },
                    { cx: 365, cy: 48 },
                  ].map((pt, pIdx) => (
                    <circle
                      key={pIdx}
                      cx={pt.cx}
                      cy={pt.cy}
                      r={pIdx === 6 ? '4.5' : '3.5'}
                      className={pIdx === 6 ? 'fill-white stroke-[#15803D]' : 'fill-[#15803D]'}
                      strokeWidth={pIdx === 6 ? '2.5' : '0'}
                    />
                  ))}

                  {/* Sunday High Score Badge (85) */}
                  <g transform="translate(345, 20)">
                    <rect width="28" height="18" rx="6" fill="#143D32" />
                    <text x="14" y="12" textAnchor="middle" fill="#FFFFFF" className="text-[10px] font-bold">
                      85
                    </text>
                  </g>
                </>
              ) : (
                /* Empty / Pending Assessment Placeholder */
                <g>
                  <line x1="45" y1="150" x2="365" y2="150" stroke="#D6D1C4" strokeWidth="2" strokeDasharray="4 4" />
                  <rect x="75" y="65" width="260" height="40" rx="8" fill="#FFFFFF" stroke="#EAE5D9" />
                  <text x="205" y="89" textAnchor="middle" fill="#718096" className="text-[11px] font-medium font-sans">
                    Complete assessment to track daily progress
                  </text>
                </g>
              )}

              {/* X-Axis Days */}
              {[
                { label: 'Mon', x: 45 },
                { label: 'Tue', x: 100 },
                { label: 'Wed', x: 155 },
                { label: 'Thu', x: 210 },
                { label: 'Fri', x: 265 },
                { label: 'Sat', x: 320 },
                { label: 'Sun', x: 365 },
              ].map((day, dIdx) => (
                <text
                  key={dIdx}
                  x={day.x}
                  y="168"
                  textAnchor="middle"
                  className="text-[10px] fill-gray-500 font-sans font-medium"
                >
                  {day.label}
                </text>
              ))}
            </svg>
          </div>

          <div className="text-[11px] text-charcoal-muted pt-2 border-t border-[#EAE5D9]/70 flex items-center justify-between">
            <span>Overall Balance Consistency</span>
            <span className="text-forest font-semibold">{metrics.consistencyStatus}</span>
          </div>
        </div>

        {/* Card C: Ayurvedic Wisdom (3 Cols) - EXACT MATCH WITH REFERENCE IMAGE */}
        <div className="lg:col-span-3 bg-gradient-to-br from-[#163B2A] to-[#102C1F] border border-[#D4AF37]/50 rounded-3xl p-5 shadow-lg text-white flex flex-col justify-between relative overflow-hidden group min-h-[220px]">
          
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

      {/* 4. BOTTOM ROW - EXPLORE YOUR WELLNESS (LEFT) & QUICK ACTIONS (RIGHT) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Left Section: Explore Your Wellness (8 Cols) */}
        <div className="lg:col-span-8 space-y-3">
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-sm">🌿</span>
              <h2 className="font-serif font-bold text-base text-forest">Explore Your Wellness</h2>
            </div>
            <button
              onClick={() => setActiveTab('recipes')}
              className="text-xs font-bold text-forest hover:text-forest-light flex items-center space-x-1 cursor-pointer"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 4 Clean Action Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3.5">
            
            {/* Card 1: Personalized Diet Plan */}
            <div
              onClick={() => setActiveTab('disease-diet')}
              className="bg-[#FAF8F5] border border-[#EAE5D9] rounded-2xl p-3 shadow-sm hover:shadow-md transition-all cursor-pointer group flex items-center justify-between"
            >
              <div className="flex items-center space-x-2.5">
                <img
                  src="/images/moong_dal_cheela.jpg"
                  alt="Personalized Diet Plan"
                  className="w-11 h-11 rounded-xl object-cover border border-[#EAE5D9] shrink-0"
                />
                <span className="text-xs font-bold text-charcoal group-hover:text-forest leading-snug">
                  Personalized Diet Plan
                </span>
              </div>
              <div className="w-7 h-7 rounded-full bg-emerald-100/70 group-hover:bg-emerald-200 text-forest flex items-center justify-center shrink-0 transition-colors">
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Card 2: Ayurvedic Wellness */}
            <div
              onClick={() => setActiveTab('dosha')}
              className="bg-[#FAF8F5] border border-[#EAE5D9] rounded-2xl p-3 shadow-sm hover:shadow-md transition-all cursor-pointer group flex items-center justify-between"
            >
              <div className="flex items-center space-x-2.5">
                <img
                  src="/images/ccf_digestive_tea.jpg"
                  alt="Ayurvedic Wellness"
                  className="w-11 h-11 rounded-xl object-cover border border-[#EAE5D9] shrink-0"
                />
                <span className="text-xs font-bold text-charcoal group-hover:text-forest leading-snug">
                  Ayurvedic Wellness
                </span>
              </div>
              <div className="w-7 h-7 rounded-full bg-emerald-100/70 group-hover:bg-emerald-200 text-forest flex items-center justify-center shrink-0 transition-colors">
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Card 3: Recipe Hub */}
            <div
              onClick={() => setActiveTab('recipes')}
              className="bg-[#FAF8F5] border border-[#EAE5D9] rounded-2xl p-3 shadow-sm hover:shadow-md transition-all cursor-pointer group flex items-center justify-between"
            >
              <div className="flex items-center space-x-2.5">
                <img
                  src="/images/lauki_moong_soup.jpg"
                  alt="Recipe Hub"
                  className="w-11 h-11 rounded-xl object-cover border border-[#EAE5D9] shrink-0"
                />
                <span className="text-xs font-bold text-charcoal group-hover:text-forest leading-snug">
                  Recipe Hub
                </span>
              </div>
              <div className="w-7 h-7 rounded-full bg-emerald-100/70 group-hover:bg-emerald-200 text-forest flex items-center justify-center shrink-0 transition-colors">
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Card 4: Seasonal Ritucharya */}
            <div
              onClick={() => setActiveTab('seasonal')}
              className="bg-[#FAF8F5] border border-[#EAE5D9] rounded-2xl p-3 shadow-sm hover:shadow-md transition-all cursor-pointer group flex items-center justify-between"
            >
              <div className="flex items-center space-x-2.5">
                <img
                  src="/images/amla_mint_detox.jpg"
                  alt="Seasonal Ritucharya"
                  className="w-11 h-11 rounded-xl object-cover border border-[#EAE5D9] shrink-0"
                />
                <span className="text-xs font-bold text-charcoal group-hover:text-forest leading-snug">
                  Seasonal Ritucharya
                </span>
              </div>
              <div className="w-7 h-7 rounded-full bg-emerald-100/70 group-hover:bg-emerald-200 text-forest flex items-center justify-center shrink-0 transition-colors">
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>

          </div>

        </div>

        {/* Right Section: Quick Actions (4 Cols, 2x2 Grid) */}
        <div className="lg:col-span-4 space-y-3">
          
          <div className="flex items-center space-x-1.5">
            <span className="text-[#E5A93C] text-sm">⚡</span>
            <h2 className="font-serif font-bold text-base text-forest">Quick Actions</h2>
          </div>

          <div className="grid grid-cols-2 gap-3">
            
            {/* Action 1: Take Assessment */}
            <button
              type="button"
              onClick={() => setActiveTab('dosha')}
              className="bg-[#FAF8F5] hover:bg-[#F2EFE8] active:bg-[#EAE5D9] border border-[#EAE5D9] rounded-2xl p-3.5 flex items-center space-x-2 text-left transition-all shadow-2xs group cursor-pointer"
            >
              <Stethoscope className="w-4 h-4 text-forest shrink-0 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-bold text-charcoal group-hover:text-forest leading-tight">
                {rawPrakriti ? 'Take Assessment' : 'Start Assessment'}
              </span>
            </button>

            {/* Action 2: Ask AI Assistant */}
            <button
              type="button"
              onClick={() => setActiveTab('ai-assistant')}
              className="bg-[#FAF8F5] hover:bg-[#F2EFE8] active:bg-[#EAE5D9] border border-[#EAE5D9] rounded-2xl p-3.5 flex items-center space-x-2 text-left transition-all shadow-2xs group cursor-pointer"
            >
              <Bot className="w-4 h-4 text-emerald-700 shrink-0 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-bold text-charcoal group-hover:text-forest leading-tight">
                Ask AI Assistant
              </span>
            </button>

            {/* Action 3: Set Reminders */}
            <button
              type="button"
              onClick={() => setActiveTab('reminders')}
              className="bg-[#FAF8F5] hover:bg-[#F2EFE8] active:bg-[#EAE5D9] border border-[#EAE5D9] rounded-2xl p-3.5 flex items-center space-x-2 text-left transition-all shadow-2xs group cursor-pointer"
            >
              <Bell className="w-4 h-4 text-amber-600 shrink-0 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-bold text-charcoal group-hover:text-forest leading-tight">
                Set Reminders
              </span>
            </button>

            {/* Action 4: View Reports */}
            <button
              type="button"
              onClick={() => setActiveTab('analytics')}
              className="bg-[#FAF8F5] hover:bg-[#F2EFE8] active:bg-[#EAE5D9] border border-[#EAE5D9] rounded-2xl p-3.5 flex items-center space-x-2 text-left transition-all shadow-2xs group cursor-pointer"
            >
              <Download className="w-4 h-4 text-forest shrink-0 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-bold text-charcoal group-hover:text-forest leading-tight">
                View Reports
              </span>
            </button>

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
