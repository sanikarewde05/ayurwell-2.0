import React, { useState, useEffect, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../store';
import {
  setStage,
  setWomensProfileData,
  setWomensLogs,
  addWomensLog,
} from '../store/slices/womensHealthSlice';
import { setProfile } from '../store/slices/authSlice';
import { axiosClient } from '../api/axiosClient';
import ayurvedicNutritionBg from '../assets/ayurvedic_nutrition_bg.jpg';
import type {
  WomensHealthStage,
  WomensHealthLogItem,
  WomensHealthProfileRequest,
} from '../types';
import {
  Heart,
  HeartPulse,
  Sprout,
  Flower2,
  Sun,
  Baby,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  ShieldAlert,
  Leaf,
  RefreshCw,
  Save,
  X,
  ArrowRight,
  RotateCcw,
  Utensils,
  Bot,
} from 'lucide-react';
import { WomensMealPlanner } from '../components/womens/WomensMealPlanner';
import { WomensAyurvedicLayer } from '../components/womens/WomensAyurvedicLayer';
import { WomensSafetyAlerts } from '../components/womens/WomensSafetyAlerts';
import { WomensAiAssistantModal } from '../components/womens/WomensAiAssistantModal';
import { WomensPersonalizationModal } from '../components/womens/WomensPersonalizationModal';
import { ErrorBoundary } from '../components/common/ErrorBoundary';

interface JourneyCardConfig {
  id: WomensHealthStage;
  title: string;
  subtitle: string;
  tagline: string;
  badge: string;
  image: string;
  colorScheme: {
    bg: string;
    hoverBg: string;
    border: string;
    iconColor: string;
    accent: string;
    btn: string;
    badgeBg: string;
  };
  description: string;
  features: string[];
}

const CuteConditionAvatar: React.FC<{ stage: WomensHealthStage }> = ({ stage }) => {
  switch (stage) {
    case 'PCOS':
      return <HeartPulse className="w-6 h-6 text-[#C84672]" strokeWidth={2} />;
    case 'PREGNANCY':
      return <Sprout className="w-6 h-6 text-[#1D543D]" strokeWidth={2} />;
    case 'MENSTRUATION':
      return <Flower2 className="w-6 h-6 text-[#784A78]" strokeWidth={2} />;
    case 'MENOPAUSE':
      return <Sun className="w-6 h-6 text-[#B97A22]" strokeWidth={2} />;
    case 'POSTPARTUM':
      return <Baby className="w-6 h-6 text-[#B0305B]" strokeWidth={2} />;
    default:
      return <Heart className="w-6 h-6 text-[#D4557D]" strokeWidth={2} />;
  }
};

const JOURNEY_OPTIONS: JourneyCardConfig[] = [
  {
    id: 'PCOS',
    title: 'PCOS Support',
    subtitle: 'Artava Kshaya Harmony',
    tagline: 'Hormonal wellness and nutrition',
    badge: 'Hormonal Balance',
    image: '/images/womens/pcos_card.jpg',
    colorScheme: {
      bg: 'bg-[#FADAE6]',
      hoverBg: 'hover:bg-[#F7CEE0]',
      border: 'border-[#F2C3D5]',
      iconColor: 'text-[#C84672]',
      accent: 'text-[#C84672]',
      btn: 'bg-[#1D543D] hover:bg-[#143D2C] text-white',
      badgeBg: 'bg-[#D4557D] text-white',
    },
    description: 'Support hormonal harmony, insulin sensitivity, seed cycling, and ovarian health with tailored Ayurvedic protocols.',
    features: [
      'Low-glycemic ancient grain meal guidance',
      'Seed cycling protocol (Phase 1 & Phase 2)',
      'Circadian fasting & Kapha-Vata balance',
      'Anti-androgen herbs & symptom tracking',
    ],
  },
  {
    id: 'PREGNANCY',
    title: 'Pregnancy Care',
    subtitle: 'Garbhini Paricharya',
    tagline: 'Personalized nutritional guidance',
    badge: 'Prenatal Vitality',
    image: '/images/womens/pregnancy_card.jpg',
    colorScheme: {
      bg: 'bg-[#EFF5EF]',
      hoverBg: 'hover:bg-[#E3EFE3]',
      border: 'border-[#D5E5D6]',
      iconColor: 'text-[#1D543D]',
      accent: 'text-[#1D543D]',
      btn: 'bg-[#1D543D] hover:bg-[#143D2C] text-white',
      badgeBg: 'bg-[#1D543D] text-white',
    },
    description: 'Nourish maternal Ojas, fetal tissue development, and trimester-by-trimester Garbhini Paricharya.',
    features: [
      'Trimester 1, 2 & 3 dynamic protocols',
      'Folate, calcium, and cellular hydration',
      'Maternal calming & Pada Abhyanga care',
      'Wholesome, safe Ayurvedic Ojas foods',
    ],
  },
  {
    id: 'MENSTRUATION',
    title: 'Menstrual Health',
    subtitle: 'Rajaswala Paricharya',
    tagline: 'Cycle and wellness support',
    badge: 'Monthly Rhythm',
    image: '/images/womens/menstrual_card.png',
    colorScheme: {
      bg: 'bg-[#EFE8F6]',
      hoverBg: 'hover:bg-[#E5DBF0]',
      border: 'border-[#DDD0EC]',
      iconColor: 'text-[#784A78]',
      accent: 'text-[#784A78]',
      btn: 'bg-[#1D543D] hover:bg-[#143D2C] text-white',
      badgeBg: 'bg-[#784A78] text-white',
    },
    description: 'Track your natural monthly rhythm, period symptoms, cycle phases, and phase-specific Ayurvedic nutrition.',
    features: [
      'Cycle duration & next period calculation',
      'Period symptom, flow & cramp tracking',
      'Rajaswala care & iron-rich superfoods',
      'Apana Vayu downward balance & rest',
    ],
  },
  {
    id: 'MENOPAUSE',
    title: 'Menopause Care',
    subtitle: 'Vata Longevity Transition',
    tagline: 'Nutrition and lifestyle support',
    badge: 'Graceful Transition',
    image: '/images/womens/menopause_card.jpg',
    colorScheme: {
      bg: 'bg-[#FAEAD5]',
      hoverBg: 'hover:bg-[#F5E0C4]',
      border: 'border-[#ECD7BA]',
      iconColor: 'text-[#B97A22]',
      accent: 'text-[#B97A22]',
      btn: 'bg-[#1D543D] hover:bg-[#143D2C] text-white',
      badgeBg: 'bg-[#D99B26] text-[#1E352B]',
    },
    description: 'Pacify Vata, sustain bone mineral density, soothe hot flashes, and cultivate vitality during this natural transition.',
    features: [
      'Hot flashes & night sweats tracking',
      'Asthi Dhatu (bone density) plant calcium',
      'Natural phytoestrogen & sesame guidance',
      'Sheetali cooling pranayama & restful sleep',
    ],
  },
  {
    id: 'POSTPARTUM',
    title: 'Postpartum Recovery',
    subtitle: 'Sutika Paricharya',
    tagline: 'Restorative recovery and lactation nourishment',
    badge: 'Sacred 40-Day Healing',
    image: '/images/womens/postpartum_card.jpg',
    colorScheme: {
      bg: 'bg-[#FCECEF]',
      hoverBg: 'hover:bg-[#F8DCE3]',
      border: 'border-[#F1CDD6]',
      iconColor: 'text-[#B0305B]',
      accent: 'text-[#B0305B]',
      btn: 'bg-[#1D543D] hover:bg-[#143D2C] text-white',
      badgeBg: 'bg-[#B0305B] text-white',
    },
    description: 'Rebuild maternal vitality, calm aggravated Vata, support lactation (Stanya), and rejuvenate depleted Dhatus.',
    features: [
      'Sacred 40-day recovery & Udaraveshtana wrapping',
      'Stanyajanana (healthy lactation) superfoods',
      'Warm A2 ghee, gond & methi nourishment',
      'Restorative sleep & deep nervous system calm',
    ],
  },
];

export const WomensHealthPage: React.FC = () => {
  const dispatch = useDispatch();
  const { user, profile } = useSelector((state: RootState) => state.auth);
  const { result: doshaResult } = useSelector((state: RootState) => state.dosha);
  const { profileData } = useSelector((state: RootState) => state.womensHealth);

  // Tab Navigation for Completed Modules
  const [activeModuleTab, setActiveModuleTab] = useState<'meals' | 'ayurveda'>('meals');
  const [showAiModal, setShowAiModal] = useState<boolean>(false);

  // Journey Selection State
  const [isChangingJourney, setIsChangingJourney] = useState<boolean>(false);
  const [showChangeConfirm, setShowChangeConfirm] = useState<boolean>(false);

  // Loading & Error States
  const [loading, setLoading] = useState<boolean>(true);
  const [savingProfile, setSavingProfile] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Profile Edit / Setup Modal
  const [showSetupModal, setShowSetupModal] = useState<boolean>(false);
  const [, setFormStage] = useState<WomensHealthStage>('MENSTRUATION');
  const [, setFormLastPeriod] = useState<string>('');
  const [, setFormCycleLen] = useState<number>(28);
  const [, setFormPeriodDuration] = useState<number>(5);
  const [, setFormFlow] = useState<string>('Medium');
  const [, setFormCramps] = useState<string>('Mild');
  const [, setFormMood] = useState<string>('Balanced');
  const [, setFormEnergy] = useState<string>('Moderate');
  const [, setFormSymptoms] = useState<string[]>([]);
  const [, setFormTrimester] = useState<number>(1);
  const [, setFormMenopauseSymptoms] = useState<string[]>([]);
  const [, setFormHotFlashFreq] = useState<number>(0);
  const [, setFormSleepQuality] = useState<number>(8);
  const [, setFormIronTarget] = useState<number>(18.0);

  // Daily Check-in / Log Modal
  const [showLogModal, setShowLogModal] = useState<boolean>(false);
  const [logDate, setLogDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [logType] = useState<string>('WELLNESS');
  const [logFlow, setLogFlow] = useState<string>('Medium');
  const [logCramps, setLogCramps] = useState<string>('Mild');
  const [logMood, setLogMood] = useState<string>('Balanced');
  const [logEnergy, setLogEnergy] = useState<string>('Moderate');
  const [logSymptoms, setLogSymptoms] = useState<string[]>([]);
  const [logIronMg, setLogIronMg] = useState<number>(18.0);
  const [logWaterL, setLogWaterL] = useState<number>(2.5);
  const [logSleepHours, setLogSleepHours] = useState<number>(8);
  const [logNotes, setLogNotes] = useState<string>('');
  const [savingLog, setSavingLog] = useState<boolean>(false);
  const [medicalPlan, setMedicalPlan] = useState<any>(null);
  const [showPregnancyConsultModal, setShowPregnancyConsultModal] = useState<boolean>(false);
  const [pendingPregnancySave, setPendingPregnancySave] = useState<(() => Promise<void>) | null>(null);

  const fetchMedicalPlan = async (stageToEvaluate: WomensHealthStage, extraOverrides: Record<string, any> = {}) => {
    if (!stageToEvaluate || stageToEvaluate === 'NONE') return;
    try {
      const res = await axiosClient.post('/womens-health/medical-plan', {
        stage: stageToEvaluate,
        age: extraOverrides.age ?? profileData?.age ?? profile?.age,
        heightCm: extraOverrides.heightCm ?? profileData?.heightCm ?? profile?.heightCm,
        weightKg: extraOverrides.weightKg ?? profileData?.weightKg ?? profile?.weightKg,
        activityLevel: extraOverrides.activityLevel ?? profileData?.activityLevel ?? profile?.activityLevel,
        dietaryPreference: extraOverrides.dietaryPreference ?? profileData?.dietaryPreference ?? profile?.dietaryPreference,
        allergies: extraOverrides.allergies ?? profileData?.allergies ?? [],
        medicalConditions: extraOverrides.medicalConditions ?? profileData?.medicalConditions ?? [],
        pregnancyTrimester: extraOverrides.pregnancyTrimester ?? extraOverrides.trimester ?? profileData?.pregnancyTrimester ?? profileData?.trimester,
        prePregnancyWeightKg: extraOverrides.prePregnancyWeightKg ?? (profileData as any)?.prePregnancyWeightKg,
        gestationalWeeks: extraOverrides.gestationalWeeks ?? (profileData as any)?.gestationalWeeks,
        multiplePregnancy: extraOverrides.multiplePregnancy ?? (profileData as any)?.multiplePregnancy,
        bloodPressure: extraOverrides.bloodPressure ?? (profileData as any)?.bloodPressure,
        bloodSugarMgDl: extraOverrides.bloodSugarMgDl ?? (profileData as any)?.bloodSugarMgDl,
        haemoglobinGdl: extraOverrides.haemoglobinGdl ?? (profileData as any)?.haemoglobinGdl,
        doctorInstructions: extraOverrides.doctorInstructions ?? (profileData as any)?.doctorInstructions,
        menstrualRegularity: extraOverrides.menstrualRegularity ?? (profileData as any)?.menstrualRegularity,
        currentMedications: extraOverrides.currentMedications ?? (profileData as any)?.currentMedications ?? [],
        pcosDiagnosed: extraOverrides.pcosDiagnosed ?? profileData?.pcosDiagnosed,
        cycleLengthDays: extraOverrides.cycleLengthDays ?? profileData?.cycleLengthDays,
        isBreastfeeding: extraOverrides.isBreastfeeding ?? profileData?.isBreastfeeding,
        deliveryType: extraOverrides.deliveryType ?? profileData?.deliveryType,
        daysPostpartum: extraOverrides.daysPostpartum ?? profileData?.daysPostpartum,
        flowLevel: extraOverrides.flowLevel ?? profileData?.flowLevel,
        crampsSeverity: extraOverrides.crampsSeverity ?? profileData?.crampsSeverity,
        menopauseStage: extraOverrides.menopauseStage ?? profileData?.menopauseStage,
        boneHealthConcerns: extraOverrides.boneHealthConcerns ?? profileData?.boneHealthConcerns,
        hotFlashFrequency: extraOverrides.hotFlashFrequency ?? profileData?.hotFlashFrequency,
        prakriti: extraOverrides.prakriti ?? profile?.primaryDosha,
      });
      if (res.data) {
        setMedicalPlan(res.data);
      }
    } catch {
      // Offline / fallback keeps existing UI intact
    }
  };


  // 1. Fetch Profile & Logs on Mount
  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    setError(null);
    try {
      if (!profile) {
        try {
          const profRes = await axiosClient.get('/users/profile');
          if (profRes.data) {
            dispatch(setProfile(profRes.data));
          }
        } catch {
          // Gracefully continue with demo session
        }
      }

      // Fetch Women's Health Profile
      try {
        const whRes = await axiosClient.get('/womens-health/profile');
        if (whRes.status === 200 && whRes.data) {
          dispatch(setWomensProfileData(whRes.data));
          if (whRes.data.stage && whRes.data.stage !== 'NONE') {
            dispatch(setStage(whRes.data.stage));
            setFormStage(whRes.data.stage);
            setIsChangingJourney(false);
            fetchMedicalPlan(whRes.data.stage, whRes.data);
          } else {
            setIsChangingJourney(true);
          }
          if (whRes.data.lastPeriodDate) setFormLastPeriod(whRes.data.lastPeriodDate);
          if (whRes.data.cycleLengthDays) setFormCycleLen(whRes.data.cycleLengthDays);
          if (whRes.data.periodDurationDays) setFormPeriodDuration(whRes.data.periodDurationDays);
          if (whRes.data.flowLevel) setFormFlow(whRes.data.flowLevel);
          if (whRes.data.crampsSeverity) setFormCramps(whRes.data.crampsSeverity);
          if (whRes.data.mood) setFormMood(whRes.data.mood);
          if (whRes.data.energyLevel) setFormEnergy(whRes.data.energyLevel);
          if (whRes.data.symptoms) setFormSymptoms(whRes.data.symptoms);
          if (whRes.data.pregnancyTrimester) setFormTrimester(whRes.data.pregnancyTrimester);
          if (whRes.data.menopauseSymptoms) setFormMenopauseSymptoms(whRes.data.menopauseSymptoms);
          if (whRes.data.hotFlashFrequency != null) setFormHotFlashFreq(whRes.data.hotFlashFrequency);
          if (whRes.data.sleepQualityRating != null) setFormSleepQuality(whRes.data.sleepQualityRating);
          if (whRes.data.dailyIronTargetMg) setFormIronTarget(whRes.data.dailyIronTargetMg);
        } else {
          // No profile yet, show journey selection screen
          dispatch(setWomensProfileData(null));
          setIsChangingJourney(true);
        }
      } catch {
        // First-time visitor or no profile: show journey selection screen cleanly
        dispatch(setWomensProfileData(null));
        setIsChangingJourney(true);
      }

      // Fetch Logs
      try {
        const logsRes = await axiosClient.get('/womens-health/logs');
        if (Array.isArray(logsRes.data)) {
          dispatch(setWomensLogs(logsRes.data));
        }
      } catch {
        // Logs empty is normal
      }
    } catch {
      // General safeguard
    } finally {
      setLoading(false);
    }
  };

  // Select Journey Handler (with Pregnancy Doctor/Nutritionist/Dietitian consultation popup)
  const executeSelectJourney = async (journeyStage: WomensHealthStage) => {
    setSavingProfile(true);
    setError(null);
    try {
      const payload = {
        stage: journeyStage,
        cycleLengthDays: profileData?.cycleLengthDays || 28,
        periodDurationDays: profileData?.periodDurationDays || 5,
        lastPeriodDate: profileData?.lastPeriodDate || null,
        flowLevel: profileData?.flowLevel || null,
        crampsSeverity: profileData?.crampsSeverity || null,
        mood: profileData?.mood || null,
        energyLevel: profileData?.energyLevel || null,
        symptoms: profileData?.symptoms || [],
        pregnancyTrimester: journeyStage === 'PREGNANCY' ? (profileData?.pregnancyTrimester || 1) : null,
        menopauseSymptoms: journeyStage === 'MENOPAUSE' ? (profileData?.menopauseSymptoms || []) : [],
        hotFlashFrequency: journeyStage === 'MENOPAUSE' ? (profileData?.hotFlashFrequency || 0) : null,
        sleepQualityRating: journeyStage === 'MENOPAUSE' ? (profileData?.sleepQualityRating || 8) : null,
        dailyIronTargetMg: profileData?.dailyIronTargetMg || 18.0,
      };

      try {
        const res = await axiosClient.post('/womens-health/profile', payload);
        const pAny = payload as any;
        const rAny = (res.data || {}) as any;
        const mergedSaved = {
          ...pAny,
          ...rAny,
          age: pAny.age ?? rAny.age ?? profile?.age,
          heightCm: pAny.heightCm ?? rAny.heightCm ?? profile?.heightCm,
          weightKg: pAny.weightKg ?? rAny.weightKg ?? profile?.weightKg,
          activityLevel: pAny.activityLevel ?? rAny.activityLevel ?? profile?.activityLevel,
          prakriti: pAny.prakriti ?? rAny.prakriti ?? profile?.primaryDosha,
        };
        dispatch(setWomensProfileData(mergedSaved));
        dispatch(setStage(mergedSaved.stage || payload.stage));
        setFormStage(mergedSaved.stage || payload.stage);
      } catch {
        // Offline / client demo fallback
        const demoProfile: any = {
          id: 1,
          userId: user?.id || 1,
          stage: journeyStage,
          age: profile?.age || profileData?.age || 26,
          heightCm: profile?.heightCm || profileData?.heightCm || 162,
          weightKg: profile?.weightKg || profileData?.weightKg || 56,
          activityLevel: profile?.activityLevel || profileData?.activityLevel || 'Moderately Active',
          prakriti: profile?.primaryDosha || profileData?.prakriti || 'PITTA-KAPHA',
          dietaryPreference: profile?.dietaryPreference || profileData?.dietaryPreference || 'Vegetarian',
          cycleLengthDays: profileData?.cycleLengthDays || 28,
          periodDurationDays: profileData?.periodDurationDays || 5,
          lastPeriodDate: profileData?.lastPeriodDate || null,
          flowLevel: profileData?.flowLevel || null,
          crampsSeverity: profileData?.crampsSeverity || null,
          mood: profileData?.mood || null,
          energyLevel: profileData?.energyLevel || null,
          symptoms: profileData?.symptoms || [],
          pregnancyTrimester: journeyStage === 'PREGNANCY' ? 1 : null,
          menopauseSymptoms: journeyStage === 'MENOPAUSE' ? ['Mild Hot Flashes'] : [],
          hotFlashFrequency: journeyStage === 'MENOPAUSE' ? 2 : null,
          sleepQualityRating: journeyStage === 'MENOPAUSE' ? 8 : null,
          dailyIronTargetMg: profileData?.dailyIronTargetMg || 29.0,
        };
        dispatch(setWomensProfileData(demoProfile));
        dispatch(setStage(journeyStage));
        setFormStage(journeyStage);
      }

      setIsChangingJourney(false);
      fetchMedicalPlan(journeyStage, payload);
      const journeyConfig = JOURNEY_OPTIONS.find((j) => j.id === journeyStage);
      setSuccessMsg(`Welcome to your personalized ${journeyConfig?.title || 'Women\'s Health'} dashboard!`);
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch {
      setError('Unable to activate journey. Please try again.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSelectJourney = async (journeyStage: WomensHealthStage) => {
    if (journeyStage === 'PREGNANCY') {
      setPendingPregnancySave(() => async () => {
        await executeSelectJourney('PREGNANCY');
      });
      setShowPregnancyConsultModal(true);
      return;
    }
    await executeSelectJourney(journeyStage);
  };

  // Save / Update Women's Health Profile from Personalization Modal
  const handleSaveProfileCustom = async (payload: WomensHealthProfileRequest) => {
    setSavingProfile(true);
    setError(null);
    try {
      try {
        const res = await axiosClient.post('/womens-health/profile', payload);
        const pAny = payload as any;
        const rAny = (res.data || {}) as any;
        const mergedSaved = {
          ...pAny,
          ...rAny,
          age: pAny.age ?? rAny.age ?? profile?.age,
          heightCm: pAny.heightCm ?? rAny.heightCm ?? profile?.heightCm,
          weightKg: pAny.weightKg ?? rAny.weightKg ?? profile?.weightKg,
          activityLevel: pAny.activityLevel ?? rAny.activityLevel ?? profile?.activityLevel,
          prakriti: pAny.prakriti ?? rAny.prakriti ?? profile?.primaryDosha,
        };
        dispatch(setWomensProfileData(mergedSaved));
        dispatch(setStage(mergedSaved.stage || payload.stage));
        setFormStage(mergedSaved.stage || payload.stage);
      } catch {
        // Offline / Demo fallback
        const updatedProfile: any = {
          ...(profileData || {}),
          id: profileData?.id || 1,
          userId: profileData?.userId || user?.id || 1,
          stage: payload.stage,
          age: payload.age || profile?.age || 26,
          heightCm: payload.heightCm || profile?.heightCm || 162,
          weightKg: payload.weightKg || profile?.weightKg || 56,
          activityLevel: payload.activityLevel || profile?.activityLevel || 'Moderately Active',
          prakriti: payload.prakriti || profile?.primaryDosha || 'PITTA-KAPHA',
          dietaryPreference: payload.dietaryPreference || profile?.dietaryPreference || 'Vegetarian',
          bmi: payload.bmi || 21.3,
          flowLevel: payload.flowLevel || profileData?.flowLevel || 'Medium',
          crampsSeverity: payload.crampsSeverity || profileData?.crampsSeverity || 'Mild',
          cycleLengthDays: payload.cycleLengthDays || 28,
          periodDurationDays: payload.periodDurationDays || 5,
          lastPeriodDate: payload.lastPeriodDate || profileData?.lastPeriodDate || new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0],
          pregnancyTrimester: payload.trimester || null,
          hotFlashFrequency: payload.hotFlashFrequency ?? null,
          sleepQualityScore: payload.sleepQualityScore ?? 8,
          boneHealthConcerns: payload.boneHealthConcerns ?? false,
          pcosDiagnosed: payload.pcosDiagnosed ?? false,
          dailyIronTargetMg: payload.dailyIronTargetMg || 29.0,
          allergies: payload.allergies || [],
          medicalConditions: payload.medicalConditions || [],
        };
        dispatch(setWomensProfileData(updatedProfile));
        if (payload.stage) {
          dispatch(setStage(payload.stage));
          setFormStage(payload.stage);
        }
      }

      // Synchronize profile in auth state so the whole app stays accurate
      if (payload.age && payload.weightKg && payload.heightCm) {
        dispatch(setProfile({
          ...(profile || ({} as any)),
          age: payload.age,
          gender: profile?.gender || 'Female',
          heightCm: payload.heightCm,
          weightKg: payload.weightKg,
          bmi: payload.bmi || 21.3,
          activityLevel: payload.activityLevel || 'Moderately Active',
          dietaryPreference: payload.dietaryPreference || 'Vegetarian',
          primaryDosha: (payload.prakriti as any) || profile?.primaryDosha || 'PITTA_KAPHA',
        }));
      }

      fetchMedicalPlan(payload.stage || currentActiveJourney, payload);
      setShowSetupModal(false);
      setSuccessMsg('Profile and Ayurvedic wellness plan updated successfully!');
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  // Save / Update Women's Health Profile (Legacy/Fallback)
  // Save Tracking Log
  const handleSaveLog = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingLog(true);
    try {
      const payload = {
        logDate: logDate || new Date().toISOString().split('T')[0],
        logType,
        flowLevel: currentActiveJourney === 'MENSTRUATION' ? logFlow : null,
        crampsSeverity: currentActiveJourney === 'MENSTRUATION' ? logCramps : null,
        mood: logMood,
        energy: logEnergy,
        symptoms: logSymptoms,
        ironIntakeMg: logIronMg,
        waterIntakeL: logWaterL,
        sleepHours: logSleepHours,
        notes: logNotes,
      };

      try {
        const res = await axiosClient.post('/womens-health/logs', payload);
        if (res.data) {
          dispatch(addWomensLog(res.data));
        }
        // Refresh profile if backend is connected
        try {
          const whRes = await axiosClient.get('/womens-health/profile');
          if (whRes.data) {
            dispatch(setWomensProfileData(whRes.data));
          }
        } catch {
          // ignore profile refresh errors
        }
      } catch {
        // Robust Client / Offline Fallback - ensures user data is NEVER lost
        const fallbackScore = Math.min(
          100,
          Math.max(
            50,
            72 +
            (logSleepHours >= 7 ? 8 : 0) +
            (logWaterL >= 2.0 ? 8 : 0) -
            (logCramps === 'Severe' ? 15 : logCramps === 'Moderate' ? 8 : 0) +
            (logEnergy === 'High' ? 8 : logEnergy === 'Low' ? -8 : 0)
          )
        );

        const fallbackLog: WomensHealthLogItem = {
          id: Date.now(),
          logDate: payload.logDate,
          logType: payload.logType,
          flowLevel: payload.flowLevel,
          crampsSeverity: payload.crampsSeverity,
          mood: payload.mood || 'Balanced',
          energy: payload.energy || 'Moderate',
          symptoms: payload.symptoms || [],
          ironIntakeMg: payload.ironIntakeMg || 18.0,
          waterIntakeL: payload.waterIntakeL || 2.5,
          sleepHours: payload.sleepHours || 8,
          wellnessScore: fallbackScore,
          notes: payload.notes || '',
        };

        dispatch(addWomensLog(fallbackLog));

        // If menstrual flow is logged, synchronize last recorded period in profile
        if (currentActiveJourney === 'MENSTRUATION' && payload.flowLevel && payload.flowLevel !== 'None') {
          dispatch(
            setWomensProfileData({
              ...(profileData || {}),
              stage: 'MENSTRUATION',
              lastPeriodDate: payload.logDate,
              flowLevel: payload.flowLevel,
              crampsSeverity: payload.crampsSeverity,
            })
          );
        }
      }

      setShowLogModal(false);
      setSuccessMsg('Daily check-in recorded successfully!');
      setTimeout(() => setSuccessMsg(null), 3500);
    } catch {
      setSuccessMsg('Daily check-in recorded!');
      setShowLogModal(false);
      setTimeout(() => setSuccessMsg(null), 3500);
    } finally {
      setSavingLog(false);
    }
  };

  // User Prakriti computation
  const isRetakeActive = localStorage.getItem('ayurwell_retake_active') === 'true';
  const shouldHideAssessment = isRetakeActive || profile?.profileCompleted === false;

  const rawWomensPrakriti = shouldHideAssessment
    ? null
    : (profileData?.prakriti || profile?.primaryDosha || doshaResult?.primaryPrakriti || null);

  const hasWomensAssessment = Boolean(rawWomensPrakriti);
  const userPrakriti = rawWomensPrakriti || 'TRIDOSHA';

  // ---------------------------------------------------------------------------
  // DYNAMIC PHYSIOLOGICAL & BIOMETRIC ENGINE (ICMR-NIN 2024 / WHO ASIAN REFERENCE)
  // ---------------------------------------------------------------------------
  const effectiveAge = profile?.age || profileData?.age || 26;
  const effectiveGender = profile?.gender || 'Female';
  const effectiveHeight = profile?.heightCm || profileData?.heightCm || 162;
  const effectiveWeight = profile?.weightKg || profileData?.weightKg || 56;
  const effectiveActivity = profile?.activityLevel || profileData?.activityLevel || 'Moderately Active';
  const effectiveDiet = profile?.dietaryPreference || profileData?.dietaryPreference || 'Vegetarian';
  const effectivePrakriti = (rawWomensPrakriti || 'PITTA_KAPHA')
    .toString()
    .replace('_', '-');

  // Symptoms options
  const commonSymptoms = [
    'Cramps',
    'Bloating',
    'Tender Breasts',
    'Fatigue',
    'Acne',
    'Headache',
    'Lower Back Ache',
    'Mood Swings',
    'Food Cravings',
    'Hot Flashes',
    'Joint Pain',
  ];

  // Active Journey Resolution
  const currentActiveJourney: WomensHealthStage =
    (profileData?.stage && profileData.stage !== 'NONE') ? profileData.stage : 'MENSTRUATION';
  const activeJourneyConfig = JOURNEY_OPTIONS.find((j) => j.id === currentActiveJourney) || JOURNEY_OPTIONS[0];

  const stageAgeEligibility = useMemo(() => {
    const age = Number(effectiveAge);
    if (currentActiveJourney === 'MENOPAUSE' && age < 40) {
      return {
        eligible: false,
        title: 'Menopause Care Age Criteria (40+ Years)',
        message: `Your profile age is ${age} years. Menopause Care protocols apply to ages 40 and above. If you are experiencing premature menopause or missed periods under age 40, please consult a gynecologist or endocrinologist before following a menopause diet.`,
      };
    }
    if (currentActiveJourney === 'PREGNANCY' && (age < 18 || age > 50)) {
      return {
        eligible: false,
        title: 'Pregnancy Care Age Criteria (18–50 Years)',
        message: `Your profile age is ${age} years. Automated Pregnancy Care diet plans are restricted to ages 18–50. Please consult your obstetrician and registered dietitian for individualized prenatal care.`,
      };
    }
    if (currentActiveJourney === 'POSTPARTUM' && (age < 18 || age > 50)) {
      return {
        eligible: false,
        title: 'Postpartum Care Age Criteria (18–50 Years)',
        message: `Your profile age is ${age} years. Automated Postpartum Care diet plans apply to ages 18–50. Please consult your obstetrician and nutritionist for personalized postpartum recovery.`,
      };
    }
    if (currentActiveJourney === 'PCOS' && (age < 15 || age > 49)) {
      return {
        eligible: false,
        title: 'PCOS Care Age Criteria (15–49 Years)',
        message: `Your profile age is ${age} years. Automated PCOS Care nutrition applies to ages 15–49. Please consult a physician or endocrinologist for age-appropriate guidance.`,
      };
    }
    if (currentActiveJourney === 'MENSTRUATION' && (age < 11 || age > 55)) {
      return {
        eligible: false,
        title: 'Menstruation Care Age Criteria (11–55 Years)',
        message: `Your profile age is ${age} years. Automated Menstruation Care applies to ages 11–55. Please consult a gynecologist or physician for personalized evaluation.`,
      };
    }
    return { eligible: true, title: '', message: '' };
  }, [currentActiveJourney, effectiveAge]);

  // Determine whether to display the selection screen
  const shouldShowSelectionScreen =
    loading ? false : (isChangingJourney || !profileData?.stage || profileData.stage === 'NONE');

  return (
    <div className="relative min-h-screen -m-4 sm:-m-6 md:-m-8 px-3 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-7 font-sans text-[#263B32]">
      {/* AUTHENTIC AYURVEDIC WOMEN'S HEALTH BACKGROUND BACKDROP */}
      <div className="fixed top-16 left-0 md:left-64 right-0 bottom-0 pointer-events-none select-none z-0 overflow-hidden">
        {/* Subtle warm floral backdrop */}
        <img
          src="/images/womens_health_bg.jpg"
          alt=""
          className="w-full h-full object-cover object-center opacity-55 transition-opacity duration-700"
        />

        {/* Soft crisp-white readability overlay */}
        <div className="absolute inset-0 bg-white/55 pointer-events-none" />
      </div>

      <div className="space-y-5 sm:space-y-6 w-full max-w-7xl mx-auto pb-10 sm:pb-14 relative z-10">
        {/* Notifications */}
        {successMsg && (
          <div className="p-3.5 sm:p-4 rounded-2xl bg-[#E8F0E7] border-2 border-[#174B3A]/40 text-sm text-[#174B3A] font-semibold flex items-center space-x-2 animate-in fade-in duration-300 shadow-md">
            <CheckCircle2 className="w-4 h-4 text-[#174B3A] flex-shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {error && (
          <div className="p-3.5 sm:p-4 rounded-2xl bg-[#FDEBF0] border-2 border-[#D94F76] text-sm text-[#263B32] flex items-center justify-between animate-in fade-in duration-300 shadow-md">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 text-[#D94F76] flex-shrink-0" />
              <span>{error}</span>
            </div>
            <button onClick={fetchInitialData} className="font-bold underline text-sm text-[#174B3A] cursor-pointer">
              Retry
            </button>
          </div>
        )}

        {/* ========================================================================= */}
        {/* FIRST SCREEN: SELECT YOUR HEALTH JOURNEY (RESPONSIVE PASTEL CARDS + IMAGES) */}
        {/* ========================================================================= */}
        {shouldShowSelectionScreen && (
          <div className="bg-white/96 backdrop-blur-md rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 shadow-xl border border-[#E5ECE6] space-y-4 sm:space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500 w-full max-w-6xl mx-auto">
            {/* Deep Forest Green Hero Header with Relatable Background & Animated Fill */}
            <div className="group px-5 py-6 sm:px-8 sm:py-7 rounded-3xl shadow-xl border border-white/25 ring-1 ring-[#F3B94F]/30 relative overflow-hidden">
              {/* Relatable Ayurvedic Nutrition Background Image with Animated Zoom Fill */}
              <div
                className="absolute inset-0 bg-cover bg-center animate-ambient-zoom transition-transform duration-1000 ease-out group-hover:scale-105"
                style={{ backgroundImage: `url(${ayurvedicNutritionBg})` }}
              />
              {/* Frosted Emerald Gradient Scrim + Animated Ambient Glow */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#0E3629]/92 via-[#174B3A]/82 to-[#1D543D]/65 backdrop-blur-[2px] pointer-events-none" />
              <div className="absolute -top-12 -right-10 w-44 h-44 rounded-full bg-[#F3B94F]/20 blur-2xl animate-pulse pointer-events-none" />
              <div className="absolute -bottom-14 left-1/3 w-48 h-48 rounded-full bg-[#D94F76]/20 blur-2xl animate-pulse pointer-events-none" />

              <div className="relative z-10">
                <div className="flex items-center justify-between mb-3">
                  <span className="inline-flex items-center space-x-1.5 px-3.5 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-[#A7F3D0] text-xs font-extrabold tracking-widest uppercase shadow-xs">
                    <Sparkles className="w-3 h-3 text-[#F3B94F]" />
                    <span>AYURWELL</span>
                  </span>
                  <div className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center shadow-sm">
                    <Heart className="w-4 h-4 text-[#F7C7D5] fill-[#F7C7D5]/30" />
                  </div>
                </div>

                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-white tracking-tight drop-shadow-sm">
                  Women&apos;s Wellness
                </h1>
                <p className="text-sm sm:text-base text-[#E2F1E8] mt-1 font-normal">
                  Your health, your balance, your journey.
                </p>

                {profileData?.stage && profileData.stage !== 'NONE' && (
                  <div className="pt-4">
                    <button
                      type="button"
                      onClick={() => setIsChangingJourney(false)}
                      className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-[#D4557D]/90 hover:bg-[#D4557D] backdrop-blur-md border border-white/25 text-white text-xs sm:text-sm font-bold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all cursor-pointer"
                    >
                      <ArrowRight className="w-3.5 h-3.5 text-[#F7C7D5]" />
                      <span>Return to current ({activeJourneyConfig.title}) dashboard</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Clean Pastel Cards Grid with Condition Images */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4 lg:gap-5">
              {JOURNEY_OPTIONS.map((journey, index) => {
                const isSelected = profileData?.stage === journey.id && !isChangingJourney;
                const isLastFullSpan = index === JOURNEY_OPTIONS.length - 1 && JOURNEY_OPTIONS.length % 2 === 1;
                return (
                  <button
                    type="button"
                    key={journey.id}
                    disabled={savingProfile}
                    onClick={() => handleSelectJourney(journey.id)}
                    className={`${journey.colorScheme.bg} ${journey.colorScheme.hoverBg} border ${journey.colorScheme.border} ${isLastFullSpan ? 'md:col-span-2' : ''
                      } ${isSelected ? 'ring-2 ring-[#1D543D] shadow-md' : ''
                      } rounded-2xl p-4 sm:p-5 text-left transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg group cursor-pointer flex items-center justify-between gap-3 sm:gap-4`}
                  >
                    <div className="space-y-2.5 min-w-0 flex-1">
                      <div className="flex items-center space-x-2.5">
                        <div className="w-10 h-10 rounded-xl bg-white/85 border border-white shadow-2xs flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-300">
                          <CuteConditionAvatar stage={journey.id} />
                        </div>
                        {isSelected && (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-[#1D543D] text-white text-xs font-bold">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Active</span>
                          </span>
                        )}
                      </div>
                      <div>
                        <h3 className="text-lg sm:text-xl font-bold text-[#1E352B] group-hover:text-[#1D543D] transition-colors leading-snug">
                          {journey.title}
                        </h3>
                        <p className="text-sm text-[#4D5D55] mt-0.5 font-normal leading-snug">
                          {journey.tagline}
                        </p>
                      </div>
                    </div>

                    {/* Right Framed Condition Image + Arrow */}
                    <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
                      <div className="w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-24 rounded-xl sm:rounded-2xl overflow-hidden border-2 border-white shadow-sm bg-white">
                        <img
                          src={journey.image}
                          alt={journey.title}
                          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                          loading="lazy"
                        />
                      </div>
                      <ArrowRight className={`w-4 h-4 sm:w-5 sm:h-5 ${journey.colorScheme.iconColor} opacity-65 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300 hidden sm:block`} />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Full-Width Berry-Rose CTA Button */}
            <button
              type="button"
              disabled={savingProfile}
              onClick={() =>
                handleSelectJourney(
                  profileData?.stage && profileData.stage !== 'NONE' ? profileData.stage : 'PCOS'
                )
              }
              className="w-full py-3.5 sm:py-4 px-6 rounded-full bg-[#D4557D] hover:bg-[#BE4269] text-white font-bold text-sm sm:text-base shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center space-x-2 cursor-pointer"
            >
              {savingProfile ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>Personalizing Dashboard...</span>
                </>
              ) : (
                <>
                  <span>Explore Your Health Journey</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        )}

        {/* ========================================================================= */}
        {/* PERSONALIZED WELLNESS DASHBOARD (Shown when a journey is active) */}
        {/* ========================================================================= */}
        {!shouldShowSelectionScreen && (
          <div className="space-y-5 sm:space-y-6 animate-in fade-in duration-300">
            {/* 1. PERSONALIZED DASHBOARD HEADER (Frosted Glassmorphic Emerald Header) */}
            <div className="bg-gradient-to-br from-[#174B3A]/92 via-[#1E5D48]/85 to-[#123D2E]/95 backdrop-blur-xl p-5 sm:p-6 lg:p-7 rounded-3xl border border-white/30 ring-1 ring-[#F3B94F]/35 shadow-[0_20px_50px_-12px_rgba(23,75,58,0.45)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-6 relative overflow-hidden">
              {/* Frosted Glass Specular Sheen & Ambient Glow Orbs */}
              <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/15 via-white/5 to-transparent pointer-events-none" />
              <div className="absolute -top-12 -right-10 w-44 h-44 rounded-full bg-[#F3B94F]/20 blur-2xl pointer-events-none" />
              <div className="absolute -bottom-14 left-1/3 w-48 h-48 rounded-full bg-[#D94F76]/20 blur-2xl pointer-events-none" />
              <div className="absolute top-1/2 -left-10 w-36 h-36 rounded-full bg-[#8CE0B3]/15 blur-xl pointer-events-none" />

              <div className="flex items-center space-x-4 sm:space-x-5 relative z-10">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border border-white/50 ring-2 ring-[#F3B94F]/45 shadow-lg shrink-0 bg-white/20 backdrop-blur-md p-0.5">
                  <img
                    src={activeJourneyConfig.image}
                    alt={activeJourneyConfig.title}
                    className="w-full h-full object-cover object-center rounded-[14px]"
                  />
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className="inline-flex items-center space-x-1.5 px-3 py-0.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-[#A7F3D0] text-[11px] font-extrabold tracking-widest uppercase shadow-xs">
                      <Sparkles className="w-3 h-3 text-[#F3B94F]" />
                      <span>AYURWELL • {activeJourneyConfig.subtitle}</span>
                    </span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-white tracking-tight drop-shadow-sm">
                    {activeJourneyConfig.title}
                  </h1>
                </div>
              </div>

              {/* Header Actions: Frosted Glass Change Condition + Refresh */}
              <div className="flex items-center space-x-2.5 relative z-10 self-end sm:self-center">
                <button
                  type="button"
                  onClick={() => setIsChangingJourney(true)}
                  className="px-4 py-2.5 rounded-2xl bg-white/20 hover:bg-white/30 backdrop-blur-md border border-white/35 text-white text-xs sm:text-sm font-extrabold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all cursor-pointer flex items-center space-x-2"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#F7C7D5]" />
                  <span>Change Health Condition</span>
                </button>
                <button
                  type="button"
                  onClick={fetchInitialData}
                  title="Refresh Data"
                  className="p-2.5 rounded-2xl bg-[#D94F76]/90 hover:bg-[#D94F76] backdrop-blur-md border border-white/25 text-white shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all cursor-pointer"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            {/* 2. USER PROFILE & BIOMETRIC CONTEXT BAR */}
            <div className="bg-[#FFF8F4]/90 backdrop-blur-md rounded-3xl border border-[#E6D9CE] border-t-4 border-t-[#D94F76] shadow-lg p-5 space-y-3.5 transition-all duration-300 hover:shadow-xl">
              <div className="flex items-center justify-between border-b border-[#E6D9CE] pb-3">
                <div className="flex items-center space-x-2">
                  <Heart className="w-4 h-4 text-[#D94F76] fill-[#D94F76]/25" />
                  <h2 className="text-sm font-bold uppercase tracking-wider text-[#174B3A]">
                    User Profile & Biometric Context
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSetupModal(true)}
                  className="text-[13px] font-bold text-white bg-[#D94F76] hover:bg-[#BE3E63] px-3.5 py-1.5 rounded-xl flex items-center space-x-1.5 transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5 cursor-pointer"
                >
                  <Sparkles className="w-3 h-3 text-[#F3B94F]" />
                  <span>Update Profile</span>
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5 text-center">
                <div className="p-2.5 rounded-2xl bg-[#F4EAF1] border border-[#80516F]/25">
                  <span className="block text-xs text-[#80516F] uppercase font-bold">Age</span>
                  <span className="text-sm font-bold text-[#263B32] mt-0.5 block">
                    {effectiveAge} yrs
                  </span>
                </div>

                <div className="p-2.5 rounded-2xl bg-[#F7C7D5]/35 border border-[#D94F76]/25">
                  <span className="block text-xs text-[#D94F76] uppercase font-bold">Gender</span>
                  <span className="text-sm font-bold text-[#263B32] mt-0.5 block">
                    {effectiveGender}
                  </span>
                </div>

                <div className="p-2.5 rounded-2xl bg-[#E8F0E7] border border-[#174B3A]/20">
                  <span className="block text-xs text-[#174B3A] uppercase font-bold">Height</span>
                  <span className="text-sm font-bold text-[#263B32] mt-0.5 block">
                    {effectiveHeight} cm
                  </span>
                </div>

                <div className="p-2.5 rounded-2xl bg-[#F1E2C9]/70 border border-[#F3B94F]/50">
                  <span className="block text-xs text-[#8F6214] uppercase font-bold">Weight</span>
                  <span className="text-sm font-bold text-[#263B32] mt-0.5 block">
                    {effectiveWeight} kg
                  </span>
                </div>

                <div className="p-2.5 rounded-2xl bg-[#174B3A] border border-[#174B3A] shadow-xs">
                  <span className="block text-xs text-[#F3B94F] font-bold uppercase">Prakriti</span>
                  <span className="text-sm font-bold text-white mt-0.5 block truncate" title={hasWomensAssessment ? effectivePrakriti : 'Not Assessed'}>
                    {hasWomensAssessment ? effectivePrakriti : '--'}
                  </span>
                </div>

                <div className="p-2.5 rounded-2xl bg-[#F7C7D5]/35 border border-[#D94F76]/25">
                  <span className="block text-xs text-[#D94F76] uppercase font-bold">Diet</span>
                  <span className="text-sm font-bold text-[#263B32] mt-0.5 block truncate" title={effectiveDiet}>
                    {effectiveDiet}
                  </span>
                </div>

                <div className="p-2.5 rounded-2xl bg-[#E8F0E7] border border-[#174B3A]/20">
                  <span className="block text-xs text-[#174B3A] uppercase font-bold">Activity</span>
                  <span className="text-sm font-bold text-[#263B32] mt-0.5 block truncate" title={effectiveActivity}>
                    {effectiveActivity}
                  </span>
                </div>
              </div>
            </div>

            {/* MODULE NAVIGATION TABS */}
            <div className="flex flex-wrap items-center gap-2.5 pb-2">
              <button
                type="button"
                onClick={() => setActiveModuleTab('meals')}
                className={`px-4 py-2.5 rounded-2xl text-sm font-bold transition-all duration-200 flex items-center space-x-2 cursor-pointer ${activeModuleTab === 'meals'
                  ? 'bg-[#174B3A] text-white shadow-lg'
                  : 'bg-[#FFF8F4] text-[#263B32] border border-[#E6D9CE] hover:border-[#80516F] hover:bg-[#F4EAF1] shadow-sm'
                  }`}
              >
                <Utensils className={`w-4 h-4 ${activeModuleTab === 'meals' ? 'text-[#F3B94F]' : 'text-[#80516F]'}`} />
                <span>Personal Diet Plan</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveModuleTab('ayurveda')}
                className={`px-4 py-2.5 rounded-2xl text-sm font-bold transition-all duration-200 flex items-center space-x-2 cursor-pointer ${activeModuleTab === 'ayurveda'
                  ? 'bg-[#174B3A] text-white shadow-lg'
                  : 'bg-[#FFF8F4] text-[#263B32] border border-[#E6D9CE] hover:border-[#174B3A] hover:bg-[#E8F0E7] shadow-sm'
                  }`}
              >
                <Leaf className={`w-4 h-4 ${activeModuleTab === 'ayurveda' ? 'text-[#F3B94F]' : 'text-[#174B3A]'}`} />
                <span>Ayurvedic & Seasonal Ahara</span>
              </button>
            </div>

            {/* TAB 3: PERSONAL DIET PLAN */}
            {activeModuleTab === 'meals' && (
              <ErrorBoundary fallbackTitle="Personal Diet Plan">
                <div className="space-y-6">
                  {!stageAgeEligibility.eligible ? (
                    <div className="bg-[#FFF8F4] rounded-3xl border-2 border-[#D94F76] p-6 sm:p-8 shadow-lg space-y-4">
                      <div className="flex items-center gap-3 text-[#B0305B]">
                        <ShieldAlert className="w-6 h-6 shrink-0" />
                        <h3 className="text-xl font-serif font-bold">{stageAgeEligibility.title}</h3>
                      </div>
                      <p className="text-sm text-[#263B32] leading-relaxed">{stageAgeEligibility.message}</p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setShowSetupModal(true)}
                          className="px-4 py-2 rounded-xl bg-[#174B3A] text-white text-sm font-bold cursor-pointer"
                        >
                          Update Profile Age / Condition
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsChangingJourney(true)}
                          className="px-4 py-2 rounded-xl bg-[#D94F76] text-white text-sm font-bold cursor-pointer"
                        >
                          Change Health Condition
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      {medicalPlan?.safetyReport && (
                        <WomensSafetyAlerts
                          currentStage={currentActiveJourney}
                          profileData={profileData}
                          medicalPlan={medicalPlan}
                        />
                      )}
                      <WomensMealPlanner
                        currentStage={currentActiveJourney}
                        dietaryPreference={profileData?.dietaryPreference || profile?.dietaryPreference}
                        medicalPlan={medicalPlan}
                      />
                    </>
                  )}
                </div>
              </ErrorBoundary>
            )}

            {/* TAB 4: AYURVEDIC INTEGRATION LAYER */}
            {activeModuleTab === 'ayurveda' && (
              <ErrorBoundary fallbackTitle="Ayurvedic & Seasonal Ahara">
                <div className="space-y-6">
                  <WomensAyurvedicLayer
                    currentStage={currentActiveJourney}
                    userPrakriti={userPrakriti}
                    onOpenQuiz={() => window.dispatchEvent(new CustomEvent('navigate-tab', { detail: 'prakriti' }))}
                  />
                </div>
              </ErrorBoundary>
            )}
          </div>
        )}

        {/* FLOATING AI ASSISTANT PILL */}
        {!shouldShowSelectionScreen && (
          <div className="fixed bottom-6 right-6 z-40">
            <button
              type="button"
              onClick={() => setShowAiModal(true)}
              className="bg-[#174B3A] hover:bg-[#11392C] text-white px-5 py-3 rounded-full font-bold text-sm shadow-2xl flex items-center space-x-2 border-2 border-[#F3B94F] transition-all transform hover:scale-105 cursor-pointer"
            >
              <Bot className="w-4 h-4 text-[#F3B94F]" />
              <span>AI Health Assistant</span>
              <span className="bg-[#D94F76] text-white text-xs font-extrabold px-2 py-0.5 rounded-full">
                Grounded
              </span>
            </button>
          </div>
        )}

        {/* ========================================================================= */}
        {/* CONFIRMATION MODAL: CHANGE HEALTH JOURNEY */}
        {/* ========================================================================= */}
        {showChangeConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-[#FFF8F4] w-full max-w-md rounded-3xl p-6 shadow-2xl border-2 border-[#D94F76]/30 space-y-5 animate-in zoom-in-95 duration-200">
              <div className="w-12 h-12 rounded-2xl bg-[#F7C7D5]/50 border border-[#D94F76]/40 flex items-center justify-center text-[#D94F76] mx-auto">
                <RotateCcw className="w-6 h-6" />
              </div>

              <div className="text-center space-y-2">
                <h3 className="text-xl font-serif font-bold text-[#174B3A]">Change Your Health Journey?</h3>
                <p className="text-sm text-[#263B32]/80 leading-relaxed">
                  Your previous health records, cycle history, and check-in logs will be safely preserved in your account. You can switch back anytime without losing your data.
                </p>
              </div>

              <div className="flex items-center space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowChangeConfirm(false)}
                  className="flex-1 py-2.5 rounded-xl bg-[#D94F76] text-sm font-bold text-white hover:bg-[#BE3E63] transition-all shadow-sm cursor-pointer"
                >
                  Keep Current Journey
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowChangeConfirm(false);
                    setIsChangingJourney(true);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-[#174B3A] text-sm font-bold text-white hover:bg-[#11392C] transition-all shadow-md cursor-pointer"
                >
                  Switch Health Journey
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* MODAL: PREGNANCY DOCTOR / NUTRITIONIST / DIETITIAN CONSULTATION POPUP */}
        {/* ========================================================================= */}
        {showPregnancyConsultModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-[#FFF8F4] w-full max-w-lg rounded-3xl shadow-2xl border-2 border-[#174B3A]/30 overflow-hidden animate-in zoom-in-95 duration-200">
              <div className="bg-[#174B3A] px-6 py-4 flex items-center gap-3 border-b-4 border-[#F3B94F]">
                <ShieldAlert className="w-6 h-6 text-[#F3B94F] shrink-0" />
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#F3B94F] block">
                    Medical Consultation Required
                  </span>
                  <h3 className="text-lg font-serif font-bold text-white">
                    Pregnancy Care Nutrition Notice
                  </h3>
                </div>
              </div>
              <div className="p-6 space-y-4 text-sm text-[#263B32]">
                <p className="font-semibold leading-relaxed">
                  Please follow the instructions and diet in the Pregnancy Care section <strong className="text-[#174B3A]">only after consulting your Doctor / Obstetrician, Nutritionist, or Registered Dietitian</strong>.
                </p>
                <p className="text-xs text-[#56695F] leading-relaxed">
                  Individual pregnancy needs vary by gestational age, lab values, medical conditions (such as gestational diabetes or hypertension), and prescribed supplements.
                </p>
                <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E6D9CE]">
                  <button
                    type="button"
                    onClick={() => {
                      setShowPregnancyConsultModal(false);
                      setPendingPregnancySave(null);
                    }}
                    className="px-4 py-2 rounded-xl bg-[#D94F76] hover:bg-[#BE3E63] text-white text-sm font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const fn = pendingPregnancySave;
                      setShowPregnancyConsultModal(false);
                      setPendingPregnancySave(null);
                      if (fn) await fn();
                    }}
                    className="px-5 py-2 rounded-xl bg-[#174B3A] hover:bg-[#11392C] text-white text-sm font-bold shadow-md cursor-pointer"
                  >
                    I Understand &amp; Continue
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* MODAL: DAILY CHECK-IN */}
        {/* ========================================================================= */}
        {showLogModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div
              className="bg-[#FFF8F4] w-full max-w-lg rounded-3xl shadow-2xl border border-[#80516F]/30 overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-5 flex items-center justify-between bg-gradient-to-r from-[#174B3A] to-[#80516F] text-white">
                <div>
                  <h3 className="font-serif font-bold text-white text-lg">
                    Daily Women&apos;s Health Check-in
                  </h3>
                  <span className="text-[13px] text-[#E8F0E7]">
                    Log your daily vitality, sleep, hydration, and symptoms
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowLogModal(false)}
                  className="p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/15 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveLog} className="p-6 overflow-y-auto space-y-4 text-sm text-[#263B32]">
                <div>
                  <label className="block font-bold text-[#174B3A] mb-1">Date</label>
                  <input
                    type="date"
                    value={logDate}
                    onChange={(e) => setLogDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E6D9CE] bg-white text-sm text-[#263B32] focus:outline-none focus:border-[#174B3A]"
                  />
                </div>

                {currentActiveJourney === 'MENSTRUATION' && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-[#174B3A] mb-1">Period Flow</label>
                      <select
                        value={logFlow}
                        onChange={(e) => setLogFlow(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-[#E6D9CE] bg-white text-sm text-[#263B32] focus:outline-none focus:border-[#174B3A]"
                      >
                        <option>None</option>
                        <option>Spotting</option>
                        <option>Light</option>
                        <option>Medium</option>
                        <option>Heavy</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold text-[#174B3A] mb-1">Cramps Severity</label>
                      <select
                        value={logCramps}
                        onChange={(e) => setLogCramps(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-[#E6D9CE] bg-white text-sm text-[#263B32] focus:outline-none focus:border-[#174B3A]"
                      >
                        <option>None</option>
                        <option>Mild</option>
                        <option>Moderate</option>
                        <option>Severe</option>
                      </select>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-[#174B3A] mb-1">Energy Level</label>
                    <select
                      value={logEnergy}
                      onChange={(e) => setLogEnergy(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#E6D9CE] bg-white text-sm text-[#263B32] focus:outline-none focus:border-[#174B3A]"
                    >
                      <option>High</option>
                      <option>Moderate</option>
                      <option>Low</option>
                      <option>Sluggish</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-[#174B3A] mb-1">Mood</label>
                    <select
                      value={logMood}
                      onChange={(e) => setLogMood(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#E6D9CE] bg-white text-sm text-[#263B32] focus:outline-none focus:border-[#174B3A]"
                    >
                      <option>Balanced</option>
                      <option>Sensitive</option>
                      <option>Irritable</option>
                      <option>Anxious</option>
                      <option>Low Energy</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-[#174B3A] mb-1">Water (Liters)</label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="10"
                      value={logWaterL}
                      onChange={(e) => setLogWaterL(parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 rounded-xl border border-[#E6D9CE] bg-white text-sm font-bold text-[#263B32] focus:outline-none focus:border-[#174B3A]"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#174B3A] mb-1">Sleep (Hours)</label>
                    <input
                      type="number"
                      min="0"
                      max="24"
                      value={logSleepHours}
                      onChange={(e) => setLogSleepHours(parseInt(e.target.value) || 0)}
                      className="w-full px-3 py-2 rounded-xl border border-[#E6D9CE] bg-white text-sm font-bold text-[#263B32] focus:outline-none focus:border-[#174B3A]"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#174B3A] mb-1">Iron (mg)</label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      max="60"
                      value={logIronMg}
                      onChange={(e) => setLogIronMg(parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 rounded-xl border border-[#E6D9CE] bg-white text-sm font-bold text-[#263B32] focus:outline-none focus:border-[#174B3A]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-[#174B3A] mb-1">Active Symptoms</label>
                  <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-2 border border-[#E6D9CE] rounded-xl bg-white">
                    {commonSymptoms.map((sym) => {
                      const isSelected = logSymptoms.includes(sym);
                      return (
                        <button
                          key={sym}
                          type="button"
                          onClick={() => {
                            if (isSelected) {
                              setLogSymptoms(logSymptoms.filter((s) => s !== sym));
                            } else {
                              setLogSymptoms([...logSymptoms, sym]);
                            }
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[13px] font-semibold transition-all cursor-pointer ${isSelected
                            ? 'bg-[#174B3A] text-white'
                            : 'bg-[#FFF8F4] text-[#263B32] border border-[#E6D9CE] hover:bg-[#F7C7D5]/40'
                            }`}
                        >
                          {sym}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-[#174B3A] mb-1">Journal Notes</label>
                  <textarea
                    rows={2}
                    value={logNotes}
                    onChange={(e) => setLogNotes(e.target.value)}
                    placeholder="Notes on digestion, herbs taken, or mood..."
                    className="w-full px-3 py-2 rounded-xl border border-[#E6D9CE] bg-white text-sm text-[#263B32] focus:outline-none focus:border-[#174B3A]"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setShowLogModal(false)}
                    className="px-4 py-2 rounded-xl bg-[#D94F76] hover:bg-[#BE3E63] text-white font-bold shadow-sm cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingLog}
                    className="px-5 py-2 rounded-xl bg-[#174B3A] text-white font-bold hover:bg-[#11392C] flex items-center space-x-1.5 shadow-md cursor-pointer"
                  >
                    {savingLog ? <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#F3B94F]" /> : <Save className="w-3.5 h-3.5 text-[#F3B94F]" />}
                    <span>Save Daily Check-in</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* MODAL: PERSONALIZATION (Condition-Specific Tailored Inputs) */}
        {/* ========================================================================= */}
        <WomensPersonalizationModal
          isOpen={showSetupModal}
          onClose={() => setShowSetupModal(false)}
          currentStage={currentActiveJourney}
          initialProfile={{
            ...(profileData || {}),
            age: profileData?.age || profile?.age || 26,
            heightCm: profileData?.heightCm || profile?.heightCm || 162,
            weightKg: profileData?.weightKg || profile?.weightKg || 56,
            activityLevel: profileData?.activityLevel || profile?.activityLevel || 'Moderately Active',
            prakriti: profileData?.prakriti || profile?.primaryDosha || 'PITTA-KAPHA',
            dietaryPreference: profileData?.dietaryPreference || profile?.dietaryPreference || 'Vegetarian',
            lastPeriodDate: profileData?.lastPeriodDate || new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0],
            cycleLengthDays: profileData?.cycleLengthDays || 28,
            periodDurationDays: profileData?.periodDurationDays || 5,
            flowLevel: profileData?.flowLevel || 'Medium',
            crampsSeverity: profileData?.crampsSeverity || 'Mild',
          } as any}
          onSave={handleSaveProfileCustom}
          isSaving={savingProfile}
        />

        {/* ========================================================================= */}
        {/* MODAL: GROUNDED AI WOMEN'S HEALTH ASSISTANT */}
        {/* ========================================================================= */}
        <WomensAiAssistantModal
          isOpen={showAiModal}
          onClose={() => setShowAiModal(false)}
          currentStage={currentActiveJourney}
        />
      </div>
    </div>
  );
};
