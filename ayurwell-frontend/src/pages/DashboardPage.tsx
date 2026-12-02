import React, { useMemo, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../store';
import { clearDoshaState } from '../store/slices/doshaSlice';
import { clearDietState, setCurrentPlan } from '../store/slices/dietSlice';
import { setProfile } from '../store/slices/authSlice';
import { axiosClient } from '../api/axiosClient';
import {
  ArrowRight,
  Bot,
  CalendarDays,
  Clock,
  Droplets,
  Flame,
  Stethoscope,
  Sparkles,
  UtensilsCrossed,
  Leaf,
  Loader2,
  Wind,
} from 'lucide-react';

interface DashboardPageProps {
  setActiveTab: (tab: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ setActiveTab }) => {
  const dispatch = useDispatch();
  const { user, profile } = useSelector((state: RootState) => state.auth);
  const { result: doshaResult } = useSelector((state: RootState) => state.dosha);
  const { currentPlan } = useSelector((state: RootState) => state.diet);
  const { summary } = useSelector((state: RootState) => state.analytics);

  // Check if assessment has been completed or if user is currently retaking
  const isRetakeActive = Boolean(localStorage.getItem('ayurwell_retake_active') === 'true');

  const localSavedPrakriti = useMemo(() => {
    if (isRetakeActive) return null;
    try {
      const saved = localStorage.getItem('ayurwell_latest_prakriti');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  }, [isRetakeActive]);

  const rawPrakriti = isRetakeActive
    ? null
    : (doshaResult?.primaryPrakriti ||
       profile?.primaryDosha ||
       localSavedPrakriti?.primaryPrakriti ||
       (user as any)?.prakriti ||
       null);

  const rawSecondaryPrakriti = isRetakeActive
    ? null
    : (doshaResult?.secondaryPrakriti ||
       localSavedPrakriti?.secondaryPrakriti ||
       null);

  // Real assessment detection: dynamic when assessed, null when unassessed
  const hasAssessment = Boolean(rawPrakriti);
  const effectivePrakriti = rawPrakriti;

  const [generatingDiet, setGeneratingDiet] = useState(false);

  const handleViewDoshaDietPlan = async () => {
    if (!hasAssessment) {
      setActiveTab('dosha');
      return;
    }

    let storedAllergies: string[] = [];
    try {
      const saved = localStorage.getItem('ayurwell_user_allergies');
      storedAllergies = saved ? JSON.parse(saved) : [];
    } catch {
      storedAllergies = [];
    }

    setGeneratingDiet(true);
    try {
      const res = await axiosClient.post('/diet/generate', {
        primaryDosha: rawPrakriti,
        secondaryDosha: rawSecondaryPrakriti || undefined,
        allergies: storedAllergies,
        targetDisease: profile?.targetDiseaseCondition || 'General Digestive Health',
        season: 'VASANTA',
        maxDailyBudget: profile?.budgetPerDayInr || 200,
      });
      if (res.data) {
        dispatch(setCurrentPlan(res.data));
      }
    } catch (err) {
      console.warn('Diet generation from dashboard fallback:', err);
    } finally {
      setGeneratingDiet(false);
      setActiveTab('dosha-diet');
    }
  };

  // User info validation: must have completed assessment and user physical profile info (e.g. weightKg)
  const hasValidProfile = Boolean(profile && profile.weightKg && Number(profile.weightKg) > 0);
  const hasUserInfo = Boolean(!isRetakeActive && hasAssessment && effectivePrakriti && hasValidProfile);

  const handleStartOrRetake = () => {
    if (rawPrakriti) {
      localStorage.setItem('ayurwell_retake_active', 'true');
      localStorage.removeItem('ayurwell_latest_prakriti');
      dispatch(clearDoshaState());
      dispatch(clearDietState());
      if (profile) {
        dispatch(
          setProfile({
            ...profile,
            profileCompleted: false,
            primaryDosha: undefined,
          })
        );
      }
    }
    setActiveTab('dosha');
  };

  // Dynamic user name strictly derived from user information
  const displayName = useMemo(() => {
    // 1. Direct full name from Redux user or profile
    const rawFullName = user?.fullName?.trim() || profile?.fullName?.trim();
    if (rawFullName && rawFullName.toLowerCase() !== 'user' && rawFullName.toLowerCase() !== 'null') {
      const first = rawFullName.split(' ')[0].trim();
      if (first) {
        return first.charAt(0).toUpperCase() + first.slice(1);
      }
    }

    // 2. Persisted user object in localStorage
    try {
      const savedUser = localStorage.getItem('ayurwell_user');
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        const savedName = parsed?.fullName?.trim() || parsed?.name?.trim();
        if (savedName && savedName.toLowerCase() !== 'user' && savedName.toLowerCase() !== 'null') {
          const first = savedName.split(' ')[0].trim();
          if (first) {
            return first.charAt(0).toUpperCase() + first.slice(1);
          }
        }
      }
    } catch {
      // ignore
    }

    // 3. Fallback to username from email (e.g., "rahul" from "rahul@gmail.com")
    const email = user?.email || profile?.email;
    if (email && email.includes('@')) {
      const prefix = email.split('@')[0].replace(/[._0-9]/g, ' ').trim().split(' ')[0];
      if (prefix && prefix.toLowerCase() !== 'user') {
        return prefix.charAt(0).toUpperCase() + prefix.slice(1);
      }
    }

    return null;
  }, [user, profile]);

  // Format Dosha / Prakriti Name
  const formatDoshaName = (doshaVal: string | null | undefined) => {
    if (!doshaVal) return null;
    return String(doshaVal)
      .toLowerCase()
      .split('_')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join('-');
  };

  const formattedPrakriti = useMemo(() => formatDoshaName(effectivePrakriti), [effectivePrakriti]);
  const formattedSecondaryPrakriti = useMemo(
    () => formatDoshaName(rawSecondaryPrakriti),
    [rawSecondaryPrakriti]
  );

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

  // Dynamic values tailored to user's assessment and profile info (strictly blank when unassessed or info missing)
  const metrics = useMemo(() => {
    if (!hasUserInfo || !effectivePrakriti) {
      return {
        wellnessScore: '-- / 100',
        wellnessTrend: 'Assessment pending',
        waterIntake: '--',
        waterPercent: 0,
        waterGoalLabel: 'Goal pending',
        nutritionScore: '--',
        nutritionPercent: 0,
        nutritionLabel: 'Plan pending',
        carbs: '--',
        carbsPercent: 0,
        carbsGrams: '--',
        proteins: '--',
        proteinsPercent: 0,
        proteinsGrams: '--',
        fats: '--',
        fatsPercent: 0,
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

    // 1. DYNAMIC WATER INTAKE BASED ON USER INFO (ICMR-NIN & Ayurvedic clinical standards)
    const weight = Number(profile?.weightKg) || 60;
    const baseWater = weight * 0.035; // 35 ml per kg of body weight
    const act = (profile?.activityLevel || '').toLowerCase();
    const actAdd = act.includes('very') || act.includes('heavy') ? 0.4 : act.includes('moderate') ? 0.2 : 0;
    const doshaAdd = norm.includes('PITTA') ? 0.3 : norm.includes('VATA') ? 0.1 : norm.includes('KAPHA') ? -0.1 : 0;
    const targetWaterLiters = Math.round((baseWater + actAdd + doshaAdd) * 10) / 10;

    // Consumed water from analytics logs or calculated daily proportional progress
    const consumedLiters = (summary?.averageWaterLiters && summary.averageWaterLiters > 0)
      ? Math.round(summary.averageWaterLiters * 10) / 10
      : Math.round(targetWaterLiters * 0.6 * 10) / 10;
    const waterPercent = Math.min(100, Math.round((consumedLiters / targetWaterLiters) * 100));

    // 2. DYNAMIC NUTRITION BASED ON USER INFO & DIET PLAN
    let nutritionScoreVal = 85;
    let carbsPct = 50;
    let carbsG = 200;
    let proteinsPct = 25;
    let proteinsG = 75;
    let fatsPct = 25;
    let fatsG = 50;
    let totalCal = Math.round(weight * 30);
    let planLabel = 'Optimal Pathya';

    if (currentPlan && currentPlan.ayurvedicNutritionScore) {
      nutritionScoreVal = currentPlan.ayurvedicNutritionScore;
      carbsG = Math.round(currentPlan.dailyAverageCarbs || 0);
      proteinsG = Math.round(currentPlan.dailyAverageProtein || 0);
      fatsG = Math.round(currentPlan.dailyAverageFat || 0);
      totalCal = Math.round(currentPlan.totalDailyCalories || ((carbsG * 4) + (proteinsG * 4) + (fatsG * 9)) || totalCal);
      if (totalCal > 0) {
        carbsPct = Math.round(((carbsG * 4) / totalCal) * 100);
        proteinsPct = Math.round(((proteinsG * 4) / totalCal) * 100);
        fatsPct = Math.max(0, 100 - carbsPct - proteinsPct);
      }
      planLabel = nutritionScoreVal >= 80 ? 'Optimal Pathya' : 'Balanced Diet';
    } else {
      // Dynamic calculation tailored to user's body weight & constitutional Dosha
      if (norm.includes('VATA')) {
        carbsPct = 50;
        proteinsPct = 20;
        fatsPct = 30; // Vata requires warm healthy sneha (ghee/oils)
      } else if (norm.includes('KAPHA')) {
        carbsPct = 45;
        proteinsPct = 35; // Kapha thrives with higher lean protein
        fatsPct = 20;
      } else if (norm.includes('PITTA')) {
        carbsPct = 55;
        proteinsPct = 25;
        fatsPct = 20;
      }
      carbsG = Math.round((totalCal * (carbsPct / 100)) / 4);
      proteinsG = Math.round((totalCal * (proteinsPct / 100)) / 4);
      fatsG = Math.round((totalCal * (fatsPct / 100)) / 9);
      if (summary?.currentAyurScore && summary.currentAyurScore > 0) {
        nutritionScoreVal = summary.currentAyurScore;
      }
      planLabel = 'Ayurvedic Pathya';
    }

    // Agni assessment based on user profile or dosha
    let agniStatus = 'Sama Agni (Balanced Rhythm)';
    let agniTip = 'Peak digestive power (Jatharagni) active between 12:00 PM – 1:30 PM';
    const agniPref = (profile?.digestiveFireAgni || '').toUpperCase();
    if (agniPref === 'TIKSHNA' || norm.includes('PITTA')) {
      agniStatus = 'Tikshna Agni (Sharp Metabolism)';
      agniTip = 'Cooling, nourishing foods; avoid excessively spicy or sour triggers';
    } else if (agniPref === 'VISHAMA' || norm.includes('VATA')) {
      agniStatus = 'Vishama Agni (Variable Metabolism)';
      agniTip = 'Favor warm, moist, unctuous meals at regular predictable intervals';
    } else if (agniPref === 'MANDA' || norm.includes('KAPHA')) {
      agniStatus = 'Manda Agni (Sluggish Metabolism)';
      agniTip = 'Enhance digestive fire with warm ginger, black pepper, and light warm soups';
    }

    return {
      wellnessScore: `${nutritionScoreVal} / 100`,
      wellnessTrend: '+5% from last week',
      waterIntake: `${consumedLiters} / ${targetWaterLiters} L`,
      waterPercent,
      waterGoalLabel: `${waterPercent}% of daily goal`,
      nutritionScore: `${nutritionScoreVal}%`,
      nutritionPercent: nutritionScoreVal,
      nutritionLabel: planLabel,
      carbs: `${carbsPct}%`,
      carbsPercent: carbsPct,
      carbsGrams: `${carbsG}g`,
      proteins: `${proteinsPct}%`,
      proteinsPercent: proteinsPct,
      proteinsGrams: `${proteinsG}g`,
      fats: `${fatsPct}%`,
      fatsPercent: fatsPct,
      fatsGrams: `${fatsG}g`,
      dailyGoal: `${nutritionScoreVal}%`,
      goalLabel: currentPlan ? 'Target Plan' : 'Daily Goal',
      macroStatus: 'Ayurvedic Pathya',
      agniStatus,
      agniTip,
      consistencyStatus: 'Optimal (85%)',
    };
  }, [hasUserInfo, effectivePrakriti, profile, currentPlan, summary]);

  return (
    <div className="space-y-7 sm:space-y-8 animate-fade-in pb-16 font-sans text-charcoal">
      
      {/* 1. HERO BANNER - EXECUTIVE AYURVEDIC WELLNESS BANNER */}
      <div className="relative rounded-3xl overflow-hidden shadow-xl border border-[#D4AF37]/50 min-h-[195px] sm:min-h-[215px] md:min-h-[230px] flex items-center bg-[#072114] group">
        
        {/* Ultra-Photorealistic Commercial Ayurvedic Banner (2048x450 HD) */}
        <img
          src="/images/wellness_hero_perfect.jpg?v=realistic_hd"
          alt="Authentic Ayurvedic Apothecary & Herbal Bowls"
          className="absolute inset-0 w-full h-full object-cover object-right pointer-events-none select-none transition-transform duration-700 group-hover:scale-[1.01]"
        />

        {/* Soft Contrast Gradient Protection for Mobile & Left Text Content */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#072114] via-[#072114]/75 sm:via-[#072114]/35 md:via-transparent to-transparent pointer-events-none" />

        {/* Interactive Content Frame */}
        <div className="relative z-10 p-6 sm:p-8 md:p-10 max-w-xl md:max-w-2xl space-y-3.5">
          
          {/* Top Pill Tag */}
          <div className="inline-flex items-center space-x-2 bg-black/40 backdrop-blur-md px-3.5 py-1 rounded-full border border-[#D4AF37]/60 text-xs text-[#F3C74D] shadow-sm">
            <span className="text-[12px]">🌿</span>
            <span className="tracking-wider uppercase text-[10px] sm:text-[11px] font-bold text-[#F3C74D]">
              YOUR PERSONAL WELLNESS SPACE
            </span>
          </div>

          {/* Main Welcome Heading with Dynamic User Name */}
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-white leading-tight drop-shadow-md tracking-tight">
            Welcome to AyurWell{displayName ? (
              <>
                , <span className="text-[#F3C74D] font-serif font-bold">{displayName}!</span>
              </>
            ) : (
              '!'
            )}{' '}
            <span className="inline-block text-xl sm:text-2xl not-italic ml-0.5">🌿</span>
          </h1>

          {/* Subtitle */}
          <p className="text-xs sm:text-sm text-[#F7F4EE]/95 leading-relaxed font-normal drop-shadow-sm max-w-lg">
            Your personalized sanctuary for holistic vitality, balanced dosha nutrition, and authentic Ayurvedic living.
          </p>

          {/* Action Button & Status Chip */}
          <div className="pt-1.5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleStartOrRetake}
              className="px-6 py-2.5 sm:py-3 rounded-full bg-gradient-to-r from-[#F3C74D] to-[#E5A93C] hover:from-[#FCD366] hover:to-[#F3C74D] active:from-[#D4A738] active:to-[#C89438] text-[#143D32] font-bold text-xs sm:text-sm transition-all shadow-md hover:shadow-lg flex items-center space-x-2 transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
            >
              <Stethoscope className="w-4 h-4 text-[#143D32]" />
              <span className="tracking-wide">
                {rawPrakriti ? 'Retake Assessment' : 'Start Assessment'}
              </span>
              <ArrowRight className="w-4 h-4 text-[#143D32]" />
            </button>

            {formattedPrakriti && (
              <div className="hidden sm:inline-flex items-center space-x-2 bg-black/45 backdrop-blur-md px-4 py-2 rounded-full border border-[#D4AF37]/50 text-xs text-[#F8F9F5] shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-[#F3C74D]" />
                <span className="font-medium text-[#F3C74D]">Prakriti:</span>
                <span className="font-semibold text-white">{formattedPrakriti}</span>
              </div>
            )}
          </div>

        </div>

      </div>

      {/* 2. TOP METRIC CARDS ROW (3 CARDS) - EXECUTIVE WELLNESS GLASS TILES */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4.5">
        
        {/* Card 1: Prakriti */}
        <div
          onClick={handleStartOrRetake}
          className="bg-gradient-to-br from-[#EEF4EE] via-[#F4F8F4] to-[#E5EFE5] border border-[#DEE8DE] hover:border-[#1B4B36]/40 rounded-2xl p-4.5 sm:p-5 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-between relative overflow-hidden min-h-[108px] cursor-pointer group"
        >
          <div className="flex items-center space-x-3.5 z-10">
            {/* Solid Dark Green Leaf in circle */}
            <div className="w-12 h-12 rounded-2xl bg-[#DCE7DC] flex items-center justify-center shrink-0 shadow-inner group-hover:scale-105 transition-transform">
              <svg viewBox="0 0 24 24" className="w-6 h-6 fill-[#1B4B36]">
                <path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66.95-2.3c.48.17.98.3 1.34.3C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75C7 8 17 8 17 8z" />
              </svg>
            </div>
            <div>
              <span className="block text-[11px] font-semibold text-[#526358] tracking-tight uppercase">Prakriti</span>
              <span className="text-[22px] sm:text-[24px] font-bold font-serif text-[#183B2B] leading-tight tracking-tight">
                {formattedPrakriti || 'Not Assessed'}
              </span>
              <span className="block text-[11px] font-semibold text-[#526358] mt-0.5">
                {formattedPrakriti ? elementalAssociation : 'Take assessment'}
              </span>
            </div>
          </div>

          {/* Blooming Lotus Flower in bottom-right corner */}
          <div className="w-16 h-16 shrink-0 opacity-45 group-hover:opacity-80 transition-opacity text-[#1B4B36]">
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

        {/* Card 2: Nutrition */}
        <div className="bg-gradient-to-br from-[#F2F4E8] via-[#F7F9F0] to-[#E5EBD8] border border-[#E3E7D5] hover:border-[#1B4B36]/40 rounded-2xl p-4.5 sm:p-5 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-between min-h-[108px] group">
          <div className="flex items-center space-x-3.5">
            {/* Solid Dark Green Fork & Knife in circle */}
            <div className="w-12 h-12 rounded-2xl bg-[#E0E8D5] flex items-center justify-center shrink-0 shadow-inner group-hover:scale-105 transition-transform text-[#1B4B36]">
              <svg viewBox="0 0 24 24" className="w-6 h-6 fill-[#1B4B36]">
                <path d="M11 9H9V2H7v7H5V2H3v7c0 2.12 1.66 3.84 3.75 3.97V22h2.5v-9.03C11.34 12.84 13 11.12 13 9V2h-2v7zm5-3v8h2.5v8H21V2c-2.76 0-5 2.24-5 4z" />
              </svg>
            </div>
            <div>
              <span className="block text-[11px] font-semibold text-[#526358] tracking-tight uppercase">Nutrition</span>
              <span className="text-[24px] sm:text-[26px] font-bold font-serif text-[#183B2B] leading-tight tracking-tight">
                {metrics.nutritionScore}
              </span>
              <span className="block text-[11px] font-semibold text-[#526358] mt-0.5">
                {metrics.nutritionLabel}
              </span>
            </div>
          </div>

          {/* Forest Green Progress Bar Pill on the Right */}
          <div className="self-end pb-1 shrink-0">
            <div className="w-18 sm:w-22 h-3 bg-white/95 rounded-full overflow-hidden p-0.5 border border-[#D5E0CC]/80 shadow-inner">
              <div
                className="h-full bg-gradient-to-r from-[#206644] to-[#15803D] rounded-full transition-all duration-500"
                style={{ width: `${metrics.nutritionPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Card 3: Water Intake */}
        <div className="bg-gradient-to-br from-[#FCF1DF] via-[#FDF6EB] to-[#F5E5CD] border border-[#F5E6CC] hover:border-[#C89438]/40 rounded-2xl p-4.5 sm:p-5 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-between min-h-[108px] group">
          <div className="flex items-center space-x-3.5">
            {/* Solid Golden Droplet in warm circle */}
            <div className="w-12 h-12 rounded-2xl bg-[#FAEAD2] flex items-center justify-center shrink-0 shadow-inner group-hover:scale-105 transition-transform">
              <svg viewBox="0 0 24 24" className="w-6 h-6 fill-[#C89438]">
                <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
                <path d="M12 6a5.5 5.5 0 0 1 5 5.5" fill="none" stroke="#FAEAD2" strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />
              </svg>
            </div>
            <div>
              <span className="block text-[11px] font-semibold text-[#73634E] tracking-tight uppercase">Water Intake</span>
              <span className="text-[24px] sm:text-[26px] font-bold font-serif text-[#183B2B] leading-tight tracking-tight">
                {metrics.waterIntake}
              </span>
              <span className="block text-[11px] font-semibold text-[#73634E] mt-0.5">
                {metrics.waterGoalLabel}
              </span>
            </div>
          </div>

          {/* Golden Progress Bar Pill on the Right */}
          <div className="self-end pb-1 shrink-0">
            <div className="w-18 sm:w-22 h-3 bg-white/95 rounded-full overflow-hidden p-0.5 border border-[#E8D8BC]/80 shadow-inner">
              <div
                className="h-full bg-gradient-to-r from-[#DF9F35] to-[#E5A93C] rounded-full transition-all duration-500"
                style={{ width: `${metrics.waterPercent}%` }}
              />
            </div>
          </div>
        </div>

      </div>

      {/* 3. MIDDLE ROW - 50/50 BILATERAL EXECUTIVE WELLNESS SUITE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">

        {/* Card A: Personalized Dosha Diet Plan (6 Cols) */}
        <div className="lg:col-span-6 relative overflow-hidden bg-gradient-to-br from-[#FFFDF8] via-[#FAF5EA] to-[#EFF5EF] border border-[#DFD2B4] hover:border-[#C89438]/60 rounded-3xl p-6 sm:p-7 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between space-y-5 group">

          {/* Subtle Decorative Botanical Glow & Top Gold Accent */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#143D32] via-[#DFB45E] to-[#143D32] opacity-85" />
          <div className="absolute -right-14 -top-14 w-56 h-56 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#DFB45E]/20 via-[#87A96B]/10 to-transparent rounded-full pointer-events-none" />
          <div className="absolute -left-10 -bottom-12 w-44 h-44 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#143D32]/10 via-transparent to-transparent rounded-full pointer-events-none" />

          {/* Header */}
          <div className="relative z-10 flex items-center justify-between pb-4 border-b border-[#E5DEC9]">
            <div className="flex items-center space-x-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#143D32] to-[#235D4B] flex items-center justify-center text-[#F3C74D] shrink-0 shadow-md ring-2 ring-[#DFB45E]/30 group-hover:scale-105 transition-transform">
                <Leaf className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-serif font-bold text-lg sm:text-xl text-[#143D32] leading-tight">
                  Personalized Dosha Diet Plan
                </h2>
                <span className="text-[11px] text-charcoal-muted font-medium block mt-0.5">
                  Tailored to Primary Dosha &amp; Secondary Dosha
                </span>
              </div>
            </div>
            <span className="inline-flex items-center space-x-1.5 text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-full bg-[#143D32] text-[#F3C74D] border border-[#DFB45E]/40 shadow-xs shrink-0">
              <Sparkles className="w-3 h-3" />
              <span>Pathya Ahara</span>
            </span>
          </div>

          {/* Primary & Secondary Dosha Jewel Tiles */}
          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {(() => {
              const pNorm = (effectivePrakriti || '').toUpperCase();
              const sNorm = (rawSecondaryPrakriti || '').toUpperCase();
              const renderDoshaIcon = (norm: string, primaryTile: boolean) => {
                if (norm.includes('PITTA')) {
                  return <Flame className={`w-4 h-4 ${primaryTile ? 'text-[#F3C74D]' : 'text-[#C85A32]'}`} />;
                }
                if (norm.includes('VATA')) {
                  return <Wind className={`w-4 h-4 ${primaryTile ? 'text-[#A7D7C5]' : 'text-[#2563EB]'}`} />;
                }
                if (norm.includes('KAPHA')) {
                  return <Droplets className={`w-4 h-4 ${primaryTile ? 'text-[#9ED2E6]' : 'text-[#15803D]'}`} />;
                }
                return <Sparkles className={`w-4 h-4 ${primaryTile ? 'text-[#F3C74D]' : 'text-[#9E7124]'}`} />;
              };

              return (
                <>
                  <div className="relative overflow-hidden bg-gradient-to-br from-[#143D32] via-[#194A3C] to-[#103027] border border-[#DFB45E]/40 rounded-2xl p-4 shadow-md text-white">
                    <div className="absolute right-2 top-2 opacity-15">
                      {renderDoshaIcon(pNorm, true)}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase font-bold text-[#DCE7DC] tracking-widest">
                        Primary Dosha
                      </span>
                      <span className="w-7 h-7 rounded-xl bg-white/10 border border-[#DFB45E]/30 flex items-center justify-center">
                        {renderDoshaIcon(pNorm, true)}
                      </span>
                    </div>
                    <span className="text-xl font-serif font-bold text-[#F3C74D] mt-1.5 block tracking-tight">
                      {formattedPrakriti || 'Not Assessed'}
                    </span>
                    <span className="text-[11px] text-[#DCE7DC]/90 block mt-0.5">
                      {formattedPrakriti ? elementalAssociation : 'Take quiz to detect'}
                    </span>
                  </div>

                  <div className="relative overflow-hidden bg-gradient-to-br from-white via-[#FFFDF7] to-[#FCF3DE] border border-[#E5D3AC] rounded-2xl p-4 shadow-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase font-bold text-charcoal-muted tracking-widest">
                        Secondary Dosha
                      </span>
                      <span className="w-7 h-7 rounded-xl bg-[#FAF2DF] border border-[#E5D3AC] flex items-center justify-center">
                        {renderDoshaIcon(sNorm, false)}
                      </span>
                    </div>
                    <span className="text-xl font-serif font-bold text-[#9E7124] mt-1.5 block tracking-tight">
                      {formattedSecondaryPrakriti || (formattedPrakriti ? 'Balanced' : 'Not Assessed')}
                    </span>
                    <span className="text-[11px] text-charcoal-muted block mt-0.5">
                      {formattedPrakriti ? 'Supporting constitution' : 'Complete assessment'}
                    </span>
                  </div>
                </>
              );
            })()}
          </div>

          {/* Dosha Culinary Highlights Strip */}
          <div className="relative z-10 grid grid-cols-3 gap-2.5 bg-white/85 backdrop-blur-xs border border-[#E5DEC9] rounded-2xl p-3 shadow-2xs">
            <div className="flex items-center space-x-2 px-1">
              <div className="w-7 h-7 rounded-lg bg-[#EEF4EE] text-[#143D32] flex items-center justify-center shrink-0">
                <CalendarDays className="w-3.5 h-3.5 text-[#2D734E]" />
              </div>
              <div className="min-w-0">
                <span className="block text-[9.5px] uppercase font-bold text-charcoal-muted tracking-wider">Cycle</span>
                <span className="block text-[11px] font-bold text-[#143D32] truncate">7 / 30 Days</span>
              </div>
            </div>

            <div className="flex items-center space-x-2 px-1 border-l border-[#EAE5D9]">
              <div className="w-7 h-7 rounded-lg bg-[#FEF6E6] text-[#9E7124] flex items-center justify-center shrink-0">
                <Clock className="w-3.5 h-3.5 text-[#C89438]" />
              </div>
              <div className="min-w-0">
                <span className="block text-[9.5px] uppercase font-bold text-charcoal-muted tracking-wider">Daily Slots</span>
                <span className="block text-[11px] font-bold text-[#143D32] truncate">5 Balanced Meals</span>
              </div>
            </div>

            <div className="flex items-center space-x-2 px-1 border-l border-[#EAE5D9]">
              <div className="w-7 h-7 rounded-lg bg-[#EEF4EE] text-[#143D32] flex items-center justify-center shrink-0">
                <Sparkles className="w-3.5 h-3.5 text-[#2D734E]" />
              </div>
              <div className="min-w-0">
                <span className="block text-[9.5px] uppercase font-bold text-charcoal-muted tracking-wider">Potency</span>
                <span className="block text-[11px] font-bold text-[#143D32] truncate">
                  {(effectivePrakriti || '').toUpperCase().includes('PITTA')
                    ? 'Cooling Shita'
                    : (effectivePrakriti || '').toUpperCase().includes('VATA')
                    ? 'Warm Snigdha'
                    : (effectivePrakriti || '').toUpperCase().includes('KAPHA')
                    ? 'Light Ushna'
                    : 'Dosha Tuned'}
                </span>
              </div>
            </div>
          </div>

          {/* Primary CTA: View Diet Plan */}
          <div className="relative z-10 pt-1 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <span className="inline-flex items-center space-x-1.5 text-[11px] font-semibold text-[#143D32] bg-[#EEF4EE]/90 border border-[#D4E4D4] px-3 py-1.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2D734E] shrink-0" />
              <span>
                {hasAssessment
                  ? `Filters meals for ${formattedPrakriti}${formattedSecondaryPrakriti ? ` + ${formattedSecondaryPrakriti}` : ''}`
                  : 'Take your Prakriti quiz to unlock personalized meals'}
              </span>
            </span>
            <button
              type="button"
              onClick={handleViewDoshaDietPlan}
              disabled={generatingDiet}
              className="px-6 py-3 rounded-full bg-gradient-to-r from-[#143D32] via-[#1C5142] to-[#143D32] hover:from-[#1B4B3D] hover:to-[#245E4D] text-white font-bold text-xs sm:text-sm transition-all shadow-md hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 border border-[#DFB45E]/40 flex items-center justify-center space-x-2 shrink-0 cursor-pointer disabled:opacity-60"
            >
              {generatingDiet ? (
                <>
                  <Loader2 className="w-4 h-4 text-[#F3C74D] animate-spin" />
                  <span>Preparing Plan...</span>
                </>
              ) : (
                <>
                  <UtensilsCrossed className="w-4 h-4 text-[#F3C74D]" />
                  <span>{hasAssessment ? 'View Diet Plan' : 'Start Assessment'}</span>
                  <ArrowRight className="w-4 h-4 text-[#F3C74D]" />
                </>
              )}
            </button>
          </div>

        </div>

        {/* Card B: Ayurvedic Wisdom & Mindful Reflection (6 Cols) */}
        <div className="lg:col-span-6 bg-gradient-to-br from-[#163B2A] via-[#123324] to-[#0E281C] border border-[#D4AF37]/50 rounded-3xl p-6 sm:p-7 shadow-xl text-white flex flex-col justify-between relative overflow-hidden group">
          
          {/* Subtle Ambient Radial Glow */}
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-72 h-72 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#DFB052]/20 via-transparent to-transparent pointer-events-none" />

          {/* Top Header Badge */}
          <div className="flex items-center justify-between z-10 pb-4 border-b border-[#D4AF37]/25">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-full bg-[#DFB052] flex items-center justify-center shrink-0 shadow-sm">
                <span className="text-[#133A28] font-serif font-black text-sm leading-none select-none">❝</span>
              </div>
              <span className="font-serif text-[#E8C576] font-semibold text-lg tracking-wide">
                Ayurvedic Wisdom & Reflection
              </span>
            </div>
            <span className="text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-full bg-[#DFB052]/15 border border-[#DFB052]/30 text-[#E8C576]">
              DAILY SUTRA
            </span>
          </div>

          {/* Middle Row: Quote Text on Left, Authentic Meditating Yogi on Right */}
          <div className="my-auto py-5 flex items-center justify-between gap-4 relative z-10">
            <div className="space-y-3 max-w-[62%] z-10">
              <p className="font-serif italic text-base sm:text-lg lg:text-[20px] text-[#F8F9F5] leading-snug drop-shadow-xs">
                “When diet is wrong, medicine is of no use. When diet is correct, medicine is of no need.”
              </p>
              <div className="space-y-0.5">
                <span className="block text-xs sm:text-sm text-[#E8C576] font-semibold tracking-wide">
                  — Charaka Samhita
                </span>
                <span className="block text-[11px] text-[#DCE7DC]/80 font-normal">
                  Ancient Ayurvedic treatise on holistic longevity
                </span>
              </div>
            </div>

            {/* Glowing Golden Meditating Yogi Illustration */}
            <div className="w-32 sm:w-36 h-36 sm:h-40 shrink-0 relative flex items-center justify-center">
              <img
                src="/images/meditating_yogi_blended.png"
                alt="Ayurvedic Meditation Yogi"
                className="w-full h-full object-contain pointer-events-none select-none drop-shadow-lg transform group-hover:scale-105 transition-transform duration-500"
              />
            </div>
          </div>

          {/* Bottom Golden Line with Centered Leaf Emblem & Intention */}
          <div className="pt-3 border-t border-[#D4AF37]/25 flex items-center justify-between text-xs text-[#E8C576] z-10">
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-[#DFB052] animate-pulse" />
              <span className="text-[11px] text-[#F8F9F5]/90 italic">
                “Allow your breath to calm the mind and nourish the spirit.”
              </span>
            </div>
            <div className="shrink-0 text-[#DFB052]">
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-[#DFB052]">
                <path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66.95-2.3c.48.17.98.3 1.34.3C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75C7 8 17 8 17 8z" />
              </svg>
            </div>
          </div>

        </div>

      </div>

      {/* Floating AI Assistant Action Pill */}
      <div className="fixed bottom-6 right-6 z-40 print:hidden">
        <button
          onClick={() => setActiveTab('ai-assistant')}
          className="bg-forest hover:bg-forest-light text-white px-5 py-3 rounded-full shadow-2xl flex items-center space-x-2.5 transform hover:scale-105 transition-all group border-2 border-gold/40 cursor-pointer"
        >
          <div className="relative">
            <Bot className="w-5 h-5 text-gold group-hover:rotate-12 transition-transform" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-gold animate-ping" />
          </div>
          <span className="text-xs font-bold tracking-wide">Ask AyurWell</span>
        </button>
      </div>

    </div>
  );
};
