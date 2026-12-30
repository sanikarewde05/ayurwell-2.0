import React, { useState, useEffect, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../store';
import { setCurrentPlan } from '../store/slices/dietSlice';
import { setProfile } from '../store/slices/authSlice';
import { axiosClient } from '../api/axiosClient';
import type { DietPlan } from '../types';
import {
  Utensils,
  AlertCircle,
  Activity,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  HeartPulse,
  Flame,
  Scale,
  Heart,
  Zap,
  Leaf,
  Bot,
  Droplet,
  User,
  FileText,
  ChevronDown,
  Check,
  CalendarDays,
  AlertTriangle,
} from 'lucide-react';

import {
  HEALTH_CONDITIONS_DATA,
  type DiseaseConditionProfile,
} from '../data/diseaseDietData';
import {
  validateDiseaseDietSafety,
} from '../utils/diseaseSafetyEngine';

import { DiseaseSafetyAlerts } from '../components/disease/DiseaseSafetyAlerts';
import { DiseaseAyurvedicLayer } from '../components/disease/DiseaseAyurvedicLayer';
import { DiseaseMealPlanner } from '../components/disease/DiseaseMealPlanner';
import { DiseaseReferencesModal } from '../components/disease/DiseaseReferencesModal';
import { DiseaseAiAssistantModal } from '../components/disease/DiseaseAiAssistantModal';
import mortarPestleHerbs from '../assets/mortar_pestle_herbs.jpg';
import personalizedPlanBanner from '../assets/personalized_plan_banner.jpg';
import diabetesGlucometerBanner from '../assets/diabetes_glucometer_banner.jpg';

type ActiveDashboardTab = 'MEALS' | 'AYURVEDA';

function matchConditionKey(disease?: string): string {
  if (!disease) return '';
  if (HEALTH_CONDITIONS_DATA[disease]) return disease;
  const lower = disease.toLowerCase();
  if (lower.includes('diabet')) return 'Diabetes';
  if (lower.includes('hypertens')) return 'Hypertension';
  if (lower.includes('gerd') || lower.includes('reflux')) return 'GERD / Acid Reflux';
  if (lower.includes('pcos')) return 'PCOS';
  if (lower.includes('thyroid')) return 'Thyroid Disorders';
  if (lower.includes('obesity') || lower.includes('weight')) return 'Obesity / Weight Management';
  if (lower.includes('cholesterol') || lower.includes('lipid')) return 'High Cholesterol / Dyslipidemia';
  if (lower.includes('anemia') || lower.includes('iron')) return 'Anemia / Iron Deficiency';
  return '';
}

interface ConditionCardMetadata {
  id: string;
  title: string;
  category: string;
  filterCategory: 'metabolic' | 'cardiovascular' | 'digestive' | 'endocrine';
  clinicalTarget: string;
  icon: React.ComponentType<{ className?: string }>;
  targetIcon: React.ComponentType<{ className?: string }>;
  colorScheme: {
    cardBg: string;
    cardBorder: string;
    badgeBg: string;
    badgeText: string;
    iconBoxBg: string;
    iconBoxBorder: string;
    iconColor: string;
    watermarkColor: string;
  };
}

const CONDITION_CARDS: ConditionCardMetadata[] = [
  {
    id: 'Diabetes',
    title: 'Diabetes Management',
    category: 'METABOLIC CARE',
    filterCategory: 'metabolic',
    clinicalTarget: 'HbA1c & Glycemic Load',
    icon: Droplet,
    targetIcon: Droplet,
    colorScheme: {
      cardBg: 'bg-gradient-to-b from-white via-[#F7FCF9] to-[#F0FDF4]',
      cardBorder: 'border-[#DCFCE7] hover:border-[#86EFAC]',
      badgeBg: 'bg-[#DCFCE7]',
      badgeText: 'text-[#065F46]',
      iconBoxBg: 'bg-[#ECFDF5]',
      iconBoxBorder: 'border-[#A7F3D0]',
      iconColor: 'text-[#059669]',
      watermarkColor: 'text-emerald-500',
    },
  },
  {
    id: 'Hypertension',
    title: 'Hypertension & Heart',
    category: 'CARDIOVASCULAR',
    filterCategory: 'cardiovascular',
    clinicalTarget: 'Sodium & Blood Pressure',
    icon: HeartPulse,
    targetIcon: Heart,
    colorScheme: {
      cardBg: 'bg-gradient-to-b from-white via-[#FFF8F9] to-[#FFF1F2]',
      cardBorder: 'border-[#FFE4E6] hover:border-[#FDA4AF]',
      badgeBg: 'bg-[#FFE4E6]',
      badgeText: 'text-[#9F1239]',
      iconBoxBg: 'bg-[#FFF1F2]',
      iconBoxBorder: 'border-[#FECDD3]',
      iconColor: 'text-[#E11D48]',
      watermarkColor: 'text-rose-500',
    },
  },
  {
    id: 'GERD / Acid Reflux',
    title: 'GERD & Acid Reflux',
    category: 'GASTROINTESTINAL',
    filterCategory: 'digestive',
    clinicalTarget: 'Agni & Acid-Alkaline Balance',
    icon: Flame,
    targetIcon: Leaf,
    colorScheme: {
      cardBg: 'bg-gradient-to-b from-white via-[#F6FCFA] to-[#F0FDFA]',
      cardBorder: 'border-[#CCFBF1] hover:border-[#99F6E4]',
      badgeBg: 'bg-[#CCFBF1]',
      badgeText: 'text-[#115E59]',
      iconBoxBg: 'bg-[#F0FDFA]',
      iconBoxBorder: 'border-[#99F6E4]',
      iconColor: 'text-[#0D9488]',
      watermarkColor: 'text-teal-500',
    },
  },
  {
    id: 'Anemia / Iron Deficiency',
    title: 'Anemia & Iron Rejuvenation',
    category: 'HEMATOLOGY',
    filterCategory: 'metabolic',
    clinicalTarget: 'Bioavailable Iron & Ferritin',
    icon: Droplet,
    targetIcon: Droplet,
    colorScheme: {
      cardBg: 'bg-gradient-to-b from-white via-[#FFFDF5] to-[#FFFBEB]',
      cardBorder: 'border-[#FEF3C7] hover:border-[#FDE68A]',
      badgeBg: 'bg-[#FEF3C7]',
      badgeText: 'text-[#92400E]',
      iconBoxBg: 'bg-[#FFFBEB]',
      iconBoxBorder: 'border-[#FDE68A]',
      iconColor: 'text-[#D97706]',
      watermarkColor: 'text-amber-500',
    },
  },
  {
    id: 'Obesity / Weight Management',
    title: 'Obesity & Weight Wellness',
    category: 'WEIGHT & METABOLISM',
    filterCategory: 'metabolic',
    clinicalTarget: 'Metabolic Rate & Satiety',
    icon: Scale,
    targetIcon: Scale,
    colorScheme: {
      cardBg: 'bg-gradient-to-b from-white via-[#F7FAFF] to-[#EFF6FF]',
      cardBorder: 'border-[#DBEAFE] hover:border-[#BFDBFE]',
      badgeBg: 'bg-[#DBEAFE]',
      badgeText: 'text-[#1E40AF]',
      iconBoxBg: 'bg-[#EFF6FF]',
      iconBoxBorder: 'border-[#BFDBFE]',
      iconColor: 'text-[#2563EB]',
      watermarkColor: 'text-blue-500',
    },
  },
  {
    id: 'High Cholesterol',
    title: 'High Cholesterol & Lipids',
    category: 'LIPID CARE',
    filterCategory: 'cardiovascular',
    clinicalTarget: 'Lipid Profile & Soluble Fiber',
    icon: Heart,
    targetIcon: Heart,
    colorScheme: {
      cardBg: 'bg-gradient-to-b from-white via-[#FAF5FF] to-[#F3E8FF]',
      cardBorder: 'border-[#E9D5FF] hover:border-[#D8B4FE]',
      badgeBg: 'bg-[#EDE9FE]',
      badgeText: 'text-[#5B21B6]',
      iconBoxBg: 'bg-[#F5F3FF]',
      iconBoxBorder: 'border-[#DDD6FE]',
      iconColor: 'text-[#7C3AED]',
      watermarkColor: 'text-purple-500',
    },
  },
  {
    id: 'Thyroid-related Nutrition Support',
    title: 'Thyroid Nutrition Support',
    category: 'ENDOCRINE CARE',
    filterCategory: 'endocrine',
    clinicalTarget: 'TSH & Micronutrient Support',
    icon: Zap,
    targetIcon: Zap,
    colorScheme: {
      cardBg: 'bg-gradient-to-b from-white via-[#FDF4FF] to-[#FAE8FF]',
      cardBorder: 'border-[#F5D0FE] hover:border-[#F0ABFC]',
      badgeBg: 'bg-[#FAE8FF]',
      badgeText: 'text-[#86198F]',
      iconBoxBg: 'bg-[#FDF4FF]',
      iconBoxBorder: 'border-[#F5D0FE]',
      iconColor: 'text-[#C026D3]',
      watermarkColor: 'text-fuchsia-500',
    },
  },
  {
    id: 'General Digestive Health',
    title: 'Digestive & Gut Health',
    category: 'GUT & AGNI',
    filterCategory: 'digestive',
    clinicalTarget: 'Microbiome & Agni Deepana',
    icon: Leaf,
    targetIcon: Leaf,
    colorScheme: {
      cardBg: 'bg-gradient-to-b from-white via-[#F7FCF9] to-[#ECFDF5]',
      cardBorder: 'border-[#A7F3D0] hover:border-[#6EE7B7]',
      badgeBg: 'bg-[#ECFDF5]',
      badgeText: 'text-[#065F46]',
      iconBoxBg: 'bg-[#ECFDF5]',
      iconBoxBorder: 'border-[#A7F3D0]',
      iconColor: 'text-[#059669]',
      watermarkColor: 'text-emerald-500',
    },
  },
];

const getConditionGuidancePills = (conditionId: string) => {
  switch (conditionId) {
    case 'Diabetes':
      return [
        { label: 'Stabilize Blood Sugar', icon: Droplet },
        { label: 'Support Metabolism', icon: Leaf },
        { label: 'Improve Overall Wellness', icon: Heart },
      ];
    case 'Hypertension':
      return [
        { label: 'Regulate Sodium & BP', icon: HeartPulse },
        { label: 'Support Vascular Tone', icon: Activity },
        { label: 'Calm Vata Circulation', icon: Leaf },
      ];
    case 'GERD / Acid Reflux':
      return [
        { label: 'Soothe Pitta Agni', icon: Flame },
        { label: 'Acid-Alkaline Balance', icon: Leaf },
        { label: 'Mucosal Protection', icon: ShieldCheck },
      ];
    case 'Anemia / Iron Deficiency':
      return [
        { label: 'Bioavailable Iron', icon: Droplet },
        { label: 'Rakta Dhatu Rejuvenation', icon: Sparkles },
        { label: 'Enhance Ojas Energy', icon: Heart },
      ];
    case 'Obesity / Weight Management':
      return [
        { label: 'Medohara Agni Boost', icon: Scale },
        { label: 'Caloric Satiety Balance', icon: Leaf },
        { label: 'Kapha Reduction', icon: Activity },
      ];
    case 'High Cholesterol':
    case 'High Cholesterol / Dyslipidemia':
      return [
        { label: 'Lipid Metabolism', icon: HeartPulse },
        { label: 'Meda Dhatu Clearance', icon: Activity },
        { label: 'Arterial Cleanse', icon: ShieldCheck },
      ];
    case 'Thyroid-related Nutrition Support':
    case 'Thyroid / Hypothyroidism':
      return [
        { label: 'Thyroid Agni Balance', icon: Zap },
        { label: 'Trace Mineral Nourishment', icon: Sparkles },
        { label: 'Endocrine Harmony', icon: Heart },
      ];
    default:
      return [
        { label: 'Clinical Nutrition', icon: Leaf },
        { label: 'Dosha Harmony', icon: Scale },
        { label: 'Dhatu Vitality', icon: Heart },
      ];
  }
};

const getConditionPlanHighlights = (conditionId: string) => {
  switch (conditionId) {
    case 'Diabetes':
      return [
        'Blood Sugar Control',
        'Nutritious & Balanced Meals',
        'Ayurvedic Food Suggestions',
      ];
    case 'Hypertension':
      return [
        'Low Sodium & Mineral Balance',
        'Heart-Strengthening Herbs',
        'Calming Ayurvedic Meals',
      ];
    case 'GERD / Acid Reflux':
      return [
        'Cooling Pitta Food Pairings',
        'Digestive Agni Protection',
        'Anti-Reflux Dietary Protocols',
      ];
    case 'Anemia / Iron Deficiency':
      return [
        'High Bioavailability Iron Meals',
        'Rakta Vardhaka Herbal Support',
        'Nutrient Absorption Optimization',
      ];
    case 'Obesity / Weight Management':
      return [
        'Calorie-Controlled Satiating Meals',
        'Kapha-Reducing Whole Foods',
        'Metabolism-Boosting Spices',
      ];
    case 'High Cholesterol':
    case 'High Cholesterol / Dyslipidemia':
      return [
        'Lipid-Clearing Fiber Rich Meals',
        'Lekhana Ayurvedic Seasonings',
        'Metabolic Circulation Support',
      ];
    case 'Thyroid-related Nutrition Support':
    case 'Thyroid / Hypothyroidism':
      return [
        'Iodine & Selenium Balanced Diet',
        'Kapha-Vata Metabolism Support',
        'Optimal Absorption Meal Timing',
      ];
    default:
      return [
        'Condition-Targeted Nutrition',
        'Nutritious & Balanced Meals',
        'Ayurvedic Food Suggestions',
      ];
  }
};

export const DiseaseDietPlannerPage: React.FC = () => {
  const dispatch = useDispatch();
  const { profile } = useSelector((state: RootState) => state.auth);
  const { result: doshaResult } = useSelector((state: RootState) => state.dosha);
  const { currentPlan } = useSelector((state: RootState) => state.diet);
  const [activePlan, setActivePlan] = useState<DietPlan | null>(currentPlan || null);

  // 1. Condition & Subcondition State - Starts unselected by default
  const [selectedDisease, setSelectedDisease] = useState<string>('');
  const [subCondition, setSubCondition] = useState<string>('');
  const [hasKidneyDisease] = useState<boolean>(false);
  const [currentMedications] = useState<string[]>([]);
  const [labValues] = useState<Record<string, string | number>>({});

  // 2. Active Dashboard Tab (Default: Meal Schedule)
  const [activeTab, setActiveTab] = useState<ActiveDashboardTab>('MEALS');

  // 3. Plan Settings State
  const [durationDays, setDurationDays] = useState<number>(7);
  const [dietaryPreference, setDietaryPreference] = useState<string>('');
  const [cuisinePreference] = useState<string>('Indian');
  const [targetCalories] = useState<number>(1850);
  const [selectedAllergies, setSelectedAllergies] = useState<string[]>([]);
  const [showCustomAllergyInput, setShowCustomAllergyInput] = useState<boolean>(false);
  const [customAllergyText, setCustomAllergyText] = useState<string>('');
  const [pendingDurationSwitch, setPendingDurationSwitch] = useState<number | null>(null);

  const handleAddAllergy = (allergyName: string) => {
    const trimmed = allergyName.trim();
    if (!trimmed) return;
    if (trimmed.toLowerCase() === 'none') {
      setSelectedAllergies(['None']);
      return;
    }
    setSelectedAllergies((prev) => {
      const withoutNone = prev.filter((a) => a.toLowerCase() !== 'none');
      if (withoutNone.some((a) => a.toLowerCase() === trimmed.toLowerCase())) {
        return withoutNone;
      }
      return [...withoutNone, trimmed];
    });
  };

  // 4. UI State
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  // Active Condition Dashboard UI State
  const [showDetailedPlan, setShowDetailedPlan] = useState<boolean>(false);

  // Modals
  const [isReferencesModalOpen, setIsReferencesModalOpen] = useState<boolean>(false);
  const [isAiModalOpen, setIsAiModalOpen] = useState<boolean>(false);

  // Current condition definition from comprehensive dataset
  const currentConditionConfig: DiseaseConditionProfile | null =
    selectedDisease && HEALTH_CONDITIONS_DATA[selectedDisease]
      ? HEALTH_CONDITIONS_DATA[selectedDisease]
      : null;

  const [assessedPrakriti, setAssessedPrakriti] = useState<{
    primaryPrakriti?: string;
    secondaryPrakriti?: string;
  } | null>(null);

  // Initialize profile and latest dosha assessment on mount
  useEffect(() => {
    if (!profile) {
      axiosClient
        .get('/users/profile')
        .then((res) => {
          if (res.data) {
            dispatch(setProfile(res.data));
          }
        })
        .catch(() => { });
    }
    if (localStorage.getItem('ayurwell_retake_active') !== 'true') {
      axiosClient
        .get('/dosha/latest')
        .then((res) => {
          if (res.data?.primaryPrakriti) {
            setAssessedPrakriti({
              primaryPrakriti: res.data.primaryPrakriti,
              secondaryPrakriti: res.data.secondaryPrakriti,
            });
            try {
              localStorage.setItem('ayurwell_latest_prakriti', JSON.stringify(res.data));
            } catch {
              // ignore storage failure
            }
          }
        })
        .catch(() => { });
    }
  }, [profile, dispatch]);

  // Sync profile allergies (leave dietaryPreference unselected by default as requested)
  useEffect(() => {
    if (profile) {
      if (profile.allergies && profile.allergies.length > 0) {
        const clean = profile.allergies.filter(
          (a) => a && a.trim().toLowerCase() !== 'none reported'
        );
        setSelectedAllergies(clean);
      }
    }
  }, [profile]);

  // Hydrate helper when loading or restoring a persisted plan
  const hydrateFromPlan = (planData: DietPlan, autoOpenPlanner: boolean) => {
    dispatch(setCurrentPlan(planData));
    setActivePlan(planData);
    if (planData.durationDays && planData.durationDays >= 1 && planData.durationDays <= 30) {
      setDurationDays(planData.durationDays);
    }
    if (planData.dietaryPreference) {
      setDietaryPreference(planData.dietaryPreference);
    }
    if (planData.allergies && planData.allergies.length > 0) {
      setSelectedAllergies(planData.allergies);
    }
    const matchedKey = matchConditionKey(planData.targetDisease);
    if (autoOpenPlanner && matchedKey) {
      setSelectedDisease(matchedKey);
      const cond = HEALTH_CONDITIONS_DATA[matchedKey];
      if (planData.subCondition) {
        setSubCondition(planData.subCondition);
      } else if (cond?.subConditions && cond.subConditions.length > 0) {
        setSubCondition(cond.subConditions[0].id);
      }
      // Keep showDetailedPlan false on initial restore so Detailed Diet Plan opens only when the user clicks "View Detailed Diet Plan"
      setShowDetailedPlan(false);
    }
  };

  // Restore active plan on mount (survives refresh and logout/login)
  useEffect(() => {
    axiosClient
      .get('/diet/latest')
      .then((res) => {
        if (res.data) {
          const p: DietPlan = res.data;
          const isUserGenerated =
            (p.planName && p.planName.includes('-Day Personalized Diet')) ||
            (p.planProgress && (p.planProgress.mealsConsumed > 0 || p.planProgress.mealsSkipped > 0)) ||
            (p.cycleNumber && p.cycleNumber > 1);
          hydrateFromPlan(p, !!isUserGenerated);
        }
      })
      .catch(() => { });
  }, []);

  // Run Safety Validation Engine
  const safetyReport = useMemo(() => {
    return validateDiseaseDietSafety({
      targetDisease: selectedDisease,
      subCondition: subCondition,
      hasKidneyDisease: hasKidneyDisease,
      currentMedications: currentMedications,
      allergies: selectedAllergies,
      labValues: labValues,
    });
  }, [selectedDisease, subCondition, hasKidneyDisease, currentMedications, selectedAllergies, labValues]);

  // Generate Personalized Multi-Day Plan (1–7 Days)
  const handleGeneratePlan = async (requestedDuration?: number, replaceCurrent = false) => {
    if (!selectedDisease || loading) return;
    const daysToGenerate = requestedDuration ?? durationDays;
    setLoading(true);
    setError(null);
    try {
      const payload = {
        targetDisease: selectedDisease,
        subCondition: subCondition || undefined,
        currentMedications: currentMedications,
        hasKidneyDisease: hasKidneyDisease,
        labValues: labValues,
        durationDays: daysToGenerate,
        dietaryPreference: dietaryPreference || 'Vegetarian',
        cuisinePreference: cuisinePreference,
        targetCalories: targetCalories,
        allergies: selectedAllergies,
        primaryDosha: userPrakriti,
        secondaryDosha: userSecondaryPrakriti || 'NONE',
        replaceCurrentPlan: replaceCurrent,
        generationSeed: Date.now(),
      };

      const res = await axiosClient.post('/diet/generate', payload);
      if (res.data) {
        dispatch(setCurrentPlan(res.data));
        setActivePlan(res.data);
        setDurationDays(res.data.durationDays || daysToGenerate);
        setShowDetailedPlan(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (replaceCurrent) {
          setSaveSuccessMsg(`Generated a fresh ${res.data.durationDays || daysToGenerate}-day personalized diet plan!`);
          setTimeout(() => setSaveSuccessMsg(null), 4000);
        }
      }
    } catch (err: any) {
      console.warn('Backend diet generation failed, using local clinical fallback:', err);
      if (currentConditionConfig) {
        const fallbackMeals = [];
        for (let d = 1; d <= daysToGenerate; d++) {
          fallbackMeals.push(
            {
              id: d * 10 + 1,
              dayIndex: d,
              mealType: 'EARLY_MORNING',
              recipeTitle: currentConditionConfig.sampleMealPlan.midMorning.title,
              recipeDescription: currentConditionConfig.sampleMealPlan.midMorning.description,
              plannedPortion: currentConditionConfig.sampleMealPlan.midMorning.portion,
              dayOfWeek: `Day ${d}`,
              calories: currentConditionConfig.sampleMealPlan.midMorning.calories,
              protein: currentConditionConfig.sampleMealPlan.midMorning.protein,
              carbs: currentConditionConfig.sampleMealPlan.midMorning.carbs,
              fat: currentConditionConfig.sampleMealPlan.midMorning.fat,
              fiber: currentConditionConfig.sampleMealPlan.midMorning.fiber,
              costInr: 20.0,
              whyRecommended: currentConditionConfig.sampleMealPlan.midMorning.ayurvedicRationale,
              consumptionStatus: 'NOT_TRACKED',
            },
            {
              id: d * 10 + 2,
              dayIndex: d,
              mealType: 'BREAKFAST',
              recipeTitle: currentConditionConfig.sampleMealPlan.breakfast.title,
              recipeDescription: currentConditionConfig.sampleMealPlan.breakfast.description,
              plannedPortion: currentConditionConfig.sampleMealPlan.breakfast.portion,
              dayOfWeek: `Day ${d}`,
              calories: currentConditionConfig.sampleMealPlan.breakfast.calories,
              protein: currentConditionConfig.sampleMealPlan.breakfast.protein,
              carbs: currentConditionConfig.sampleMealPlan.breakfast.carbs,
              fat: currentConditionConfig.sampleMealPlan.breakfast.fat,
              fiber: currentConditionConfig.sampleMealPlan.breakfast.fiber,
              costInr: 35.0,
              whyRecommended: currentConditionConfig.sampleMealPlan.breakfast.ayurvedicRationale,
              consumptionStatus: 'NOT_TRACKED',
            },
            {
              id: d * 10 + 3,
              dayIndex: d,
              mealType: 'LUNCH',
              recipeTitle: currentConditionConfig.sampleMealPlan.lunch.title,
              recipeDescription: currentConditionConfig.sampleMealPlan.lunch.description,
              plannedPortion: currentConditionConfig.sampleMealPlan.lunch.portion,
              dayOfWeek: `Day ${d}`,
              calories: currentConditionConfig.sampleMealPlan.lunch.calories,
              protein: currentConditionConfig.sampleMealPlan.lunch.protein,
              carbs: currentConditionConfig.sampleMealPlan.lunch.carbs,
              fat: currentConditionConfig.sampleMealPlan.lunch.fat,
              fiber: currentConditionConfig.sampleMealPlan.lunch.fiber,
              costInr: 50.0,
              whyRecommended: currentConditionConfig.sampleMealPlan.lunch.ayurvedicRationale,
              consumptionStatus: 'NOT_TRACKED',
            },
            {
              id: d * 10 + 4,
              dayIndex: d,
              mealType: 'EVENING_SNACK',
              recipeTitle: currentConditionConfig.sampleMealPlan.eveningSnack.title,
              recipeDescription: currentConditionConfig.sampleMealPlan.eveningSnack.description,
              plannedPortion: currentConditionConfig.sampleMealPlan.eveningSnack.portion,
              dayOfWeek: `Day ${d}`,
              calories: currentConditionConfig.sampleMealPlan.eveningSnack.calories,
              protein: currentConditionConfig.sampleMealPlan.eveningSnack.protein,
              carbs: currentConditionConfig.sampleMealPlan.eveningSnack.carbs,
              fat: currentConditionConfig.sampleMealPlan.eveningSnack.fat,
              fiber: currentConditionConfig.sampleMealPlan.eveningSnack.fiber,
              costInr: 20.0,
              whyRecommended: currentConditionConfig.sampleMealPlan.eveningSnack.ayurvedicRationale,
              consumptionStatus: 'NOT_TRACKED',
            },
            {
              id: d * 10 + 5,
              dayIndex: d,
              mealType: 'DINNER',
              recipeTitle: currentConditionConfig.sampleMealPlan.dinner.title,
              recipeDescription: currentConditionConfig.sampleMealPlan.dinner.description,
              plannedPortion: currentConditionConfig.sampleMealPlan.dinner.portion,
              dayOfWeek: `Day ${d}`,
              calories: currentConditionConfig.sampleMealPlan.dinner.calories,
              protein: currentConditionConfig.sampleMealPlan.dinner.protein,
              carbs: currentConditionConfig.sampleMealPlan.dinner.carbs,
              fat: currentConditionConfig.sampleMealPlan.dinner.fat,
              fiber: currentConditionConfig.sampleMealPlan.dinner.fiber,
              costInr: 40.0,
              whyRecommended: currentConditionConfig.sampleMealPlan.dinner.ayurvedicRationale,
              consumptionStatus: 'NOT_TRACKED',
            }
          );
        }
        const fallbackPlan: DietPlan = {
          id: Date.now(),
          planName: `${currentConditionConfig.label} ${daysToGenerate}-Day Personalized Diet Plan`,
          targetDisease: selectedDisease,
          season: 'VASANTA',
          womensHealthStage: 'NONE',
          durationDays: daysToGenerate,
          dietaryPreference: dietaryPreference || 'Vegetarian',
          cuisinePreference: cuisinePreference,
          totalDailyBudgetInr: 165.0,
          totalDailyCalories: 1650,
          ayurvedicNutritionScore: 94,
          status: 'ACTIVE',
          cycleNumber: 1,
          meals: fallbackMeals,
          dietaryTips: currentConditionConfig.pathyaRecommendations.slice(0, 3),
          foodsToLimit: currentConditionConfig.apathyaRestrictions.slice(0, 3),
        };
        dispatch(setCurrentPlan(fallbackPlan));
        setActivePlan(fallbackPlan);
        setShowDetailedPlan(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle Duration Change (1–7 Days) safely without overwriting an incomplete plan with tracked meals
  const handleDurationSelection = (newDays: number) => {
    setDurationDays(newDays);
    if (!showDetailedPlan || !activePlan) {
      return;
    }
    const hasProgress =
      (activePlan.planProgress?.mealsConsumed || 0) > 0 ||
      (activePlan.planProgress?.mealsSkipped || 0) > 0;
    const isIncomplete = !activePlan.planProgress?.planCompleted;

    if (hasProgress && isIncomplete) {
      setPendingDurationSwitch(newDays);
    } else {
      handleGeneratePlan(newDays, true);
    }
  };

  // Renew Completed Plan into New Cycle
  const handleRenewPlan = async (newDuration: number) => {
    if (!activePlan || loading) return;
    setLoading(true);
    try {
      const res = await axiosClient.post<DietPlan>(`/diet/plans/${activePlan.id}/renew`, {
        durationDays: newDuration,
        targetDisease: selectedDisease || activePlan.targetDisease,
        subCondition: subCondition || activePlan.subCondition,
        dietaryPreference: dietaryPreference || activePlan.dietaryPreference || 'Vegetarian',
        allergies: selectedAllergies,
      });
      if (res.data) {
        dispatch(setCurrentPlan(res.data));
        setActivePlan(res.data);
        setDurationDays(res.data.durationDays || newDuration);
        setSaveSuccessMsg(`Started new ${newDuration}-Day Diet Plan!`);
        setTimeout(() => setSaveSuccessMsg(null), 4000);
      }
    } catch {
      await handleGeneratePlan(newDuration, true);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectCondition = (conditionId: string) => {
    setSelectedDisease(conditionId);
    const cond = HEALTH_CONDITIONS_DATA[conditionId];
    if (cond?.subConditions && cond.subConditions.length > 0) {
      setSubCondition(cond.subConditions[0].id);
    } else {
      setSubCondition('');
    }
    setShowDetailedPlan(false);
    setActiveTab('MEALS');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (conditionId) {
      axiosClient
        .put('/users/profile', { targetDiseaseCondition: conditionId })
        .then((res) => {
          if (res.data) dispatch(setProfile(res.data));
        })
        .catch(() => {
          if (profile) {
            dispatch(setProfile({ ...profile, targetDiseaseCondition: conditionId }));
          }
        });
    }
  };

  const isRetakeActive = localStorage.getItem('ayurwell_retake_active') === 'true';
  const shouldHideAssessment = isRetakeActive || profile?.profileCompleted === false;

  const localSavedPrakriti = useMemo(() => {
    if (shouldHideAssessment) return null;
    try {
      const saved = localStorage.getItem('ayurwell_latest_prakriti');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  }, [shouldHideAssessment]);

  const rawAssessedPrakriti = shouldHideAssessment
    ? null
    : (doshaResult?.primaryPrakriti ||
       assessedPrakriti?.primaryPrakriti ||
       localSavedPrakriti?.primaryPrakriti ||
       profile?.primaryDosha ||
       null);

  const hasPrakritiAssessment = Boolean(rawAssessedPrakriti);
  const userPrakriti = rawAssessedPrakriti || 'Tridosha';
  const userSecondaryPrakriti = shouldHideAssessment
    ? null
    : (doshaResult?.secondaryPrakriti ||
       assessedPrakriti?.secondaryPrakriti ||
       localSavedPrakriti?.secondaryPrakriti ||
       null);
  const effectiveBmi =
    profile?.weightKg && profile?.heightCm
      ? (profile.weightKg / Math.pow(profile.heightCm / 100, 2)).toFixed(1)
      : '22.8';

  return (
    <div className="space-y-7 pb-16 print:p-0 print:space-y-4 max-w-7xl mx-auto">
      {/* ERROR NOTICE */}
      {error && (
        <div className="bg-rose-50 border border-rose-300 rounded-2xl p-4 flex items-center justify-between text-xs text-rose-900">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError(null)} className="text-rose-500 font-bold hover:text-rose-800">
            ✕
          </button>
        </div>
      )}

      {/* SUCCESS NOTICE */}
      {saveSuccessMsg && (
        <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-4 flex items-center gap-2 text-xs text-emerald-950 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{saveSuccessMsg}</span>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 1. SELECTION SCREEN (SHOWN WHEN NO CONDITION IS SELECTED) */}
      {/* ========================================================================= */}
      {!selectedDisease || !currentConditionConfig ? (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-3 duration-400">
          {/* ========================================================================= */}
          {/* HERO BANNER MATCHED EXACTLY TO USER'S UPLOADED MOCKUP WITH FLUID ANIMATIONS */}
          {/* ========================================================================= */}
          <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-r from-[#0C3023] via-[#144434] to-[#1C5340] shadow-xl border border-emerald-900/30 animate-in fade-in slide-in-from-top-4 duration-700 group">
            {/* Ambient Animated Glows */}
            <div className="absolute -top-16 -left-16 w-72 h-72 bg-emerald-400/20 rounded-full blur-3xl animate-pulse pointer-events-none" />
            <div className="absolute inset-0 bg-[radial-gradient(#C5A059_1px,transparent_1px)] [background-size:24px_24px] opacity-10 pointer-events-none" />

            {/* Right side visual: Mortar & pestle + salad bowl + Eat Right script */}
            <div className="absolute right-0 top-0 bottom-0 w-full lg:w-[42%] pointer-events-none select-none overflow-hidden">
              <div
                className="absolute inset-0 bg-cover bg-center opacity-85 scale-105 group-hover:scale-110 transition-transform duration-1000 ease-out"
                style={{
                  backgroundImage: `url(${mortarPestleHerbs})`,
                  maskImage: 'linear-gradient(to right, transparent 0%, black 35%)',
                  WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 35%)',
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-l from-transparent via-[#144434]/40 to-[#0C3023]" />

              {/* "Eat Right... Heal Naturally" with hand-drawn rays & animated sparkle */}
              <div className="absolute top-6 right-8 z-20 text-right drop-shadow-md animate-in fade-in zoom-in-95 duration-1000">
                <p className="font-serif italic text-2xl md:text-3xl font-extrabold text-[#F3E5AB]">
                  Eat Right...
                </p>
                <p className="font-serif italic text-2xl md:text-3xl font-extrabold text-[#F3E5AB] flex items-center justify-end gap-1.5 mt-0.5">
                  <span>Heal Naturally</span>
                  <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
                </p>
              </div>
            </div>

            {/* Left Content Column */}
            <div className="relative z-10 p-7 sm:p-9 md:p-11 max-w-3xl space-y-3">
              {/* Main Heading in exactly 2 elegant lines */}
              <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-[40px] font-serif font-bold text-white tracking-tight leading-[1.18]">
                <span className="inline-flex items-center gap-2">
                  <span>Disease-Based</span>
                  <Leaf className="w-6 h-6 sm:w-7 sm:h-7 text-emerald-400 stroke-[1.75] hover:rotate-12 hover:scale-115 transition-transform duration-300 cursor-pointer" />
                </span>
                <span className="block mt-1 sm:whitespace-nowrap">
                  Personalized Diet Planner
                </span>
              </h1>

              {/* Subtitle */}
              <p className="text-sm md:text-base text-emerald-100/90 font-medium pt-1">
                Get the right diet for your condition, based on Ayurvedic wisdom. 🌿
              </p>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* 4 CLINICAL PILLARS OF THERAPEUTIC NUTRITION (MATCHING USER MOCKUP EXACTLY) */}
          {/* ========================================================================= */}
          <div className="bg-[#EBF3DF] rounded-full border border-[#D8E6CC] px-4 sm:px-8 py-2.5 sm:py-3 shadow-[0_2px_8px_rgba(40,80,45,0.04)] animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="flex flex-wrap md:flex-nowrap items-center justify-between gap-3 md:gap-0">
              {/* Feature 1: Ayurvedic Guidance (Circle with Leaf inside) */}
              <div className="flex-1 flex items-center justify-center gap-2.5 sm:gap-3 px-2 sm:px-4 group cursor-default select-none">
                <svg
                  className="w-5 h-5 text-[#358B35] shrink-0 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="9.5" />
                  <path d="M8 16 C9.5 13.5 12 11 16 8 C16 12 13.5 14.5 10 16 Z" />
                  <path d="M8 16 L12 12" />
                </svg>
                <span className="text-xs sm:text-[13px] font-medium text-[#2C5234] tracking-tight whitespace-nowrap">
                  Ayurvedic Guidance
                </span>
              </div>

              {/* Divider 1 */}
              <div className="hidden md:block w-px h-6 bg-[#CDE0C4] shrink-0" />

              {/* Feature 2: Personalized Nutrition (Blooming Lotus Flower) */}
              <div className="flex-1 flex items-center justify-center gap-2.5 sm:gap-3 px-2 sm:px-4 group cursor-default select-none">
                <svg
                  className="w-5 h-5 text-[#358B35] shrink-0 group-hover:scale-110 transition-transform duration-300"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {/* Center Petal */}
                  <path d="M12 4.5 C10 8.5 10 14.5 12 18.5 C14 14.5 14 8.5 12 4.5 Z" />
                  {/* Left Petal */}
                  <path d="M12 18.5 C8.5 17 6.5 12.5 8 8.5 C10 11.5 11 15.5 12 18.5 Z" />
                  {/* Right Petal */}
                  <path d="M12 18.5 C15.5 17 17.5 12.5 16 8.5 C14 11.5 13 15.5 12 18.5 Z" />
                  {/* Outer Base Cups */}
                  <path d="M5.5 13.5 C7 16.5 9.5 18 12 18.5 C14.5 18 17 16.5 18.5 13.5" />
                </svg>
                <span className="text-xs sm:text-[13px] font-medium text-[#2C5234] tracking-tight whitespace-nowrap">
                  Personalized Nutrition
                </span>
              </div>

              {/* Divider 2 */}
              <div className="hidden md:block w-px h-6 bg-[#CDE0C4] shrink-0" />

              {/* Feature 3: Dosha Balance (Balance Scales) */}
              <div className="flex-1 flex items-center justify-center gap-2.5 sm:gap-3 px-2 sm:px-4 group cursor-default select-none">
                <Scale className="w-5 h-5 text-[#358B35] stroke-[1.8] shrink-0 group-hover:scale-110 group-hover:-rotate-6 transition-transform duration-300" />
                <span className="text-xs sm:text-[13px] font-medium text-[#2C5234] tracking-tight whitespace-nowrap">
                  Dosha Balance
                </span>
              </div>

              {/* Divider 3 */}
              <div className="hidden md:block w-px h-6 bg-[#CDE0C4] shrink-0" />

              {/* Feature 4: Wellness Focus (Heart Outline) */}
              <div className="flex-1 flex items-center justify-center gap-2.5 sm:gap-3 px-2 sm:px-4 group cursor-default select-none">
                <svg
                  className="w-5 h-5 text-[#358B35] shrink-0 group-hover:scale-110 transition-transform duration-300"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M19.5 12.572L12 20l-7.5-7.428A5 5 0 1 1 12 6.006a5 5 0 1 1 7.5 6.572" />
                  <path d="M12 9 C11 11 11 13 12 15" strokeWidth="1.4" opacity="0.6" />
                </svg>
                <span className="text-xs sm:text-[13px] font-medium text-[#2C5234] tracking-tight whitespace-nowrap">
                  Wellness Focus
                </span>
              </div>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* RESUME ACTIVE PLAN BANNER (IF USER ALREADY HAS AN ACTIVE MULTI-DAY PLAN) */}
          {/* ========================================================================= */}
          {activePlan && activePlan.meals && activePlan.meals.length > 0 && (
            <div className="bg-[#FAF7F2] rounded-3xl border border-[#DCE7D3] p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-2xs">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#1B4D3E] text-white">
                    {activePlan.status === 'COMPLETED' ? 'Completed Plan' : 'Active Diet Plan'}
                  </span>
                  <span className="text-xs font-semibold text-emerald-800">
                    {activePlan.durationDays || 7}-Day Schedule
                  </span>
                </div>
                <h3 className="text-lg font-serif font-bold text-gray-900">
                  {activePlan.planName}
                </h3>
                {activePlan.planProgress && (
                  <p className="text-xs text-gray-600">
                    Progress: <strong>{activePlan.planProgress.overallProgressPct}%</strong> ({activePlan.planProgress.mealsConsumed}/{activePlan.planProgress.totalMeals} meals consumed • {activePlan.planProgress.completedDays}/{activePlan.planProgress.totalDays} days completed)
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => hydrateFromPlan(activePlan, true)}
                  className="px-5 py-2.5 rounded-xl bg-[#1B4D3E] hover:bg-emerald-900 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <span>Resume Active Plan</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 8 CONDITION CARDS GRID WITH STAGGERED ANIMATIONS */}
          {/* ========================================================================= */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {CONDITION_CARDS.map((card, idx) => {
              const IconComp = card.icon;
              const TargetIcon = card.targetIcon;
              return (
                <div
                  key={card.id}
                  onClick={() => handleSelectCondition(card.id)}
                  style={{ animationDelay: `${idx * 60}ms` }}
                  className={`rounded-3xl border shadow-xs p-6 flex flex-col justify-between min-h-[220px] transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl group cursor-pointer relative overflow-hidden animate-in fade-in slide-in-from-bottom-3 duration-500 fill-mode-both ${card.colorScheme.cardBg} ${card.colorScheme.cardBorder}`}
                >
                  {/* Subtle Background Watermark Motif in bottom right */}
                  <div
                    className={`absolute -bottom-2 -right-2 w-24 h-24 opacity-[0.06] pointer-events-none group-hover:scale-125 group-hover:opacity-15 transition-all duration-500 ease-out ${card.colorScheme.watermarkColor}`}
                  >
                    <IconComp className="w-full h-full" />
                  </div>

                  <div className="space-y-4 relative z-10">
                    {/* Top Row: Icon in rounded-2xl box & Category Badge */}
                    <div className="flex items-center justify-between">
                      <div
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center border shadow-2xs group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300 ${card.colorScheme.iconBoxBg} ${card.colorScheme.iconBoxBorder} ${card.colorScheme.iconColor}`}
                      >
                        <IconComp className="w-5 h-5" />
                      </div>
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full ${card.colorScheme.badgeBg} ${card.colorScheme.badgeText}`}
                      >
                        {card.category}
                      </span>
                    </div>

                    {/* Title */}
                    <div>
                      <h3 className="text-lg font-serif font-bold text-gray-900 group-hover:text-[#1B4D3E] transition-colors leading-snug">
                        {card.title}
                      </h3>
                    </div>

                    {/* Clinical Target Focal Line */}
                    <div className="flex items-center space-x-2 text-xs text-gray-700 font-medium">
                      <TargetIcon className={`w-3.5 h-3.5 ${card.colorScheme.iconColor} shrink-0`} />
                      <span className="truncate">{card.clinicalTarget}</span>
                    </div>
                  </div>

                  {/* Button */}
                  <div className="pt-5 relative z-10">
                    <button
                      type="button"
                      className="w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-all bg-[#1B4D3E] text-white group-hover:bg-[#12382D] flex items-center justify-center space-x-1.5 shadow-xs group-hover:shadow-md"
                    >
                      <span>View Diet Plan</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1.5 transition-transform duration-200" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* ========================================================================= */
        /* 2. ACTIVE CONDITION DASHBOARD OR ISOLATED DETAILED DIET PLAN VIEW */
        /* ========================================================================= */
        <div className="space-y-6 animate-in fade-in duration-300">
          {!showDetailedPlan ? (
            <>
              {/* ========================================================================= */}
              {/* HERO BANNER: CONDITION TITLE, 3 PILLARS, & ARTWORK */}
              {/* ========================================================================= */}
              <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-r from-[#EBF4E9] via-[#E2EFE0] to-[#E8F3E5] border border-[#D5E5D2] shadow-sm p-6 sm:p-8 md:p-9">
                {/* Right Side Visual with Glucometer/Bowl Artwork + "Eat Healthy... Live Healthy..." */}
                <div className="absolute right-0 top-0 bottom-0 w-full lg:w-[48%] pointer-events-none select-none overflow-hidden">
                  <div
                    className="absolute inset-0 bg-cover bg-center opacity-90"
                    style={{
                      backgroundImage: `url(${diabetesGlucometerBanner})`,
                      maskImage: 'linear-gradient(to right, transparent 0%, black 25%)',
                      WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 25%)',
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-l from-transparent via-[#E2EFE0]/25 to-[#EBF4E9]" />

                  {/* "Eat Healthy... Live Healthy..." Script in top right */}
                  <div className="absolute top-6 right-8 z-20 text-right drop-shadow-xs">
                    <p className="font-serif italic text-2xl md:text-3xl font-bold text-[#2D5A3A]">
                      Eat Healthy...
                    </p>
                    <p className="font-serif italic text-2xl md:text-3xl font-bold text-[#2D5A3A] flex items-center justify-end gap-1.5 mt-0.5">
                      <span>Live Healthy...</span>
                      <Sparkles className="w-4 h-4 text-emerald-600 animate-pulse" />
                    </p>
                  </div>
                </div>

                {/* Left Content Column */}
                <div className="relative z-10 max-w-2xl space-y-4">
                  {/* Top Badges Row */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setShowDetailedPlan(false);
                        setSelectedDisease('');
                      }}
                      className="inline-flex items-center gap-1.5 bg-white/95 hover:bg-white text-[#1B4D3E] text-xs font-semibold px-4 py-1.5 rounded-full border border-emerald-200/80 shadow-2xs transition-all hover:shadow-xs cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Back to Diseases</span>
                    </button>

                    <span className="text-xs font-semibold px-3.5 py-1.5 rounded-full bg-[#FDF4EA] text-[#8C5A2B] border border-[#F3E3D0]">
                      {currentConditionConfig.category} Care
                    </span>
                  </div>

                  {/* Condition Title */}
                  <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-serif font-bold text-gray-900 tracking-tight leading-snug">
                    {currentConditionConfig.label}
                  </h1>

                  {/* Subtitle */}
                  <p className="text-sm sm:text-base text-emerald-950/85 font-medium">
                    {selectedDisease === 'Diabetes'
                      ? 'Balance your blood sugar naturally with Ayurvedic nutrition'
                      : `Balance your ${currentConditionConfig.category.toLowerCase()} health naturally with Ayurvedic nutrition.`}
                  </p>

                  {/* 3 Guidance Target Pills */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {getConditionGuidancePills(selectedDisease).map((pill, pIdx) => {
                      const PillIcon = pill.icon;
                      return (
                        <div
                          key={pIdx}
                          className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 border border-emerald-200/70 shadow-2xs text-xs font-semibold text-emerald-950"
                        >
                          <PillIcon className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>{pill.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* ========================================================================= */}
              {/* YOUR HEALTH PROFILE SUMMARY CARD (WITH DIET PREFERENCE & ALLERGIES) */}
              {/* ========================================================================= */}
              <div className="bg-[#FAF6EE] rounded-[24px] border border-[#EBE3D3] p-5 sm:p-6 space-y-4 shadow-2xs">
                {/* Top Row: Avatar, Dosha Pill, Title, Stats, and Edit Button */}
                <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
                  {/* Left Column: Avatar, Dosha Pill, Title, Subtitle */}
                  <div className="flex items-center gap-4">
                    <div className="relative w-12 h-12 rounded-full bg-emerald-100/90 border border-emerald-300/80 flex items-center justify-center text-[#1B4D3E] shrink-0">
                      <User className="w-6 h-6" />
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 bg-white rounded-full absolute -bottom-0.5 -right-0.5" />
                    </div>

                    <div>
                      <span className="inline-block text-[10px] font-bold tracking-wider text-amber-800 bg-amber-100/80 border border-amber-200/60 rounded-full px-2.5 py-0.5 mb-0.5 uppercase">
                        PRAKRITI: {hasPrakritiAssessment ? userPrakriti : '--'}
                      </span>
                      <h3 className="text-lg font-serif font-bold text-gray-900 leading-snug">
                        Your Health Profile
                      </h3>
                      <p className="text-xs text-gray-500">
                        Personalized insights for your well-being
                      </p>
                    </div>
                  </div>

                  {/* Middle Stats Columns */}
                  <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs text-gray-700">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center text-emerald-700">
                        <User className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="block text-[10px] text-gray-400 font-medium">Age</span>
                        <span className="font-bold text-gray-900">{profile?.age ?? 28} yrs</span>
                      </div>
                    </div>

                    <div className="hidden sm:block w-px h-7 bg-gray-200" />

                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center text-teal-700">
                        <Scale className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="block text-[10px] text-gray-400 font-medium">BMI</span>
                        <span className="font-bold text-gray-900">{effectiveBmi} kg/m²</span>
                      </div>
                    </div>

                    <div className="hidden sm:block w-px h-7 bg-gray-200" />

                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center text-rose-700">
                        <Activity className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="block text-[10px] text-gray-400 font-medium">Activity</span>
                        <span className="font-bold text-gray-900">{profile?.activityLevel ?? 'Moderately Active'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Row inside Card: Diet Preference & Allergies Bar */}
                <div className="pt-3 border-t border-[#E8DEC9] flex flex-wrap items-center justify-between gap-3 text-xs">
                  {/* Diet Preference Selectable Pill Dropdown */}
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-gray-600 uppercase tracking-wider flex items-center gap-1 shrink-0">
                      <Utensils className="w-3.5 h-3.5 text-emerald-700" /> Diet Preference:
                    </span>
                    <div className="relative inline-flex items-center">
                      <select
                        value={dietaryPreference}
                        onChange={(e) => setDietaryPreference(e.target.value)}
                        className={`appearance-none bg-white hover:bg-emerald-50/60 border border-emerald-300 hover:border-emerald-500 text-xs py-1.5 pl-3.5 pr-8 rounded-full shadow-2xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 cursor-pointer transition-all ${dietaryPreference ? 'text-emerald-950 font-bold' : 'text-gray-500 font-medium'
                          }`}
                        title="Select Diet Preference"
                      >
                        <option value="" disabled>
                          Your preference
                        </option>
                        <option value="Vegetarian">🌱 Vegetarian</option>
                        <option value="Vegan">🥑 Vegan</option>
                        <option value="Eggetarian">🍳 Eggetarian</option>
                        <option value="Non-Vegetarian">🍗 Non-Vegetarian</option>
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-emerald-700 absolute right-2.5 pointer-events-none" />
                    </div>
                  </div>

                  {/* Allergies Pill / Badges with Inline Quick-Add */}
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-gray-600 uppercase tracking-wider flex items-center gap-1 shrink-0">
                      <ShieldCheck className="w-3.5 h-3.5 text-rose-600" /> Allergies:
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {selectedAllergies.map((allergy, aIdx) => (
                        <span
                          key={aIdx}
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold flex items-center gap-1 shadow-2xs ${allergy.toLowerCase() === 'none'
                              ? 'bg-emerald-50 border border-emerald-300 text-emerald-800'
                              : 'bg-rose-50 border border-rose-200 text-rose-800'
                            }`}
                        >
                          <span>{allergy}</span>
                          <button
                            type="button"
                            onClick={() => setSelectedAllergies(selectedAllergies.filter((a) => a !== allergy))}
                            className="hover:opacity-75 font-bold ml-0.5 text-xs cursor-pointer"
                            title={`Remove ${allergy}`}
                          >
                            ✕
                          </button>
                        </span>
                      ))}

                      {/* Inline Custom Allergy Text Input when typing */}
                      {showCustomAllergyInput ? (
                        <div className="inline-flex items-center gap-1 bg-white border border-rose-300 rounded-full pl-2.5 pr-1 py-0.5 shadow-2xs">
                          <input
                            type="text"
                            value={customAllergyText}
                            onChange={(e) => setCustomAllergyText(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                if (customAllergyText.trim()) {
                                  handleAddAllergy(customAllergyText);
                                  setCustomAllergyText('');
                                  setShowCustomAllergyInput(false);
                                }
                              } else if (e.key === 'Escape') {
                                setShowCustomAllergyInput(false);
                                setCustomAllergyText('');
                              }
                            }}
                            placeholder="Type allergy..."
                            className="text-[11px] outline-none text-gray-800 w-24 sm:w-28 bg-transparent"
                            autoFocus
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (customAllergyText.trim()) {
                                handleAddAllergy(customAllergyText);
                                setCustomAllergyText('');
                                setShowCustomAllergyInput(false);
                              }
                            }}
                            className="bg-rose-600 hover:bg-rose-700 text-white rounded-full px-2 py-0.5 text-[10px] font-bold cursor-pointer transition-colors"
                          >
                            Add
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setShowCustomAllergyInput(false);
                              setCustomAllergyText('');
                            }}
                            className="text-gray-400 hover:text-gray-600 p-0.5 text-xs cursor-pointer"
                            title="Cancel"
                          >
                            ✕
                          </button>
                        </div>
                      ) : (
                        <div className="relative inline-flex items-center">
                          <select
                            value=""
                            onChange={(e) => {
                              const val = e.target.value;
                              if (val === '__WRITE_OTHER__') {
                                setShowCustomAllergyInput(true);
                              } else if (val) {
                                handleAddAllergy(val);
                              }
                            }}
                            className="appearance-none bg-white hover:bg-gray-50 border border-gray-300 hover:border-gray-400 text-gray-700 font-semibold text-[11px] py-1 pl-2.5 pr-6 rounded-full shadow-2xs focus:outline-none cursor-pointer transition-all"
                            title="Add an Allergy"
                          >
                            <option value="">+ Add Allergy</option>
                            {!selectedAllergies.some((a) => a.toLowerCase() === 'none') && (
                              <option value="None">None</option>
                            )}
                            <option value="__WRITE_OTHER__">✍ Write other...</option>
                            {['Dairy', 'Gluten', 'Peanuts', 'Tree Nuts', 'Soy', 'Shellfish', 'Eggs', 'Nightshades']
                              .filter((a) => !selectedAllergies.includes(a))
                              .map((a) => (
                                <option key={a} value={a}>
                                  + {a}
                                </option>
                              ))}
                          </select>
                          <ChevronDown className="w-3 h-3 text-gray-500 absolute right-2 pointer-events-none" />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* ========================================================================= */}
              {/* YOUR PERSONALIZED PLAN CARD WITH AESTHETIC PANORAMIC ARTWORK & ANIMATIONS */}
              {/* ========================================================================= */}
              <div className="relative rounded-[28px] border border-[#DCE7D3] shadow-sm hover:shadow-xl hover:border-emerald-300 overflow-hidden group transition-all duration-500 ease-out">
                {/* Ambient Animated Panoramic Background Image */}
                <div
                  className="absolute inset-0 bg-cover bg-center sm:bg-right transition-transform duration-1000 ease-out group-hover:scale-[1.04] animate-ambient-zoom"
                  style={{ backgroundImage: `url(${personalizedPlanBanner})` }}
                />

                {/* Subtle Gradient Scrim ensuring 100% Text Readability */}
                <div className="absolute inset-0 bg-gradient-to-r from-[#FAF8F5]/96 via-[#FAF8F5]/85 to-[#FAF8F5]/25 sm:from-[#FAF8F5]/95 sm:via-[#FAF8F5]/75 sm:to-transparent pointer-events-none" />

                {/* Ambient Soft Radial Light Glow */}
                <div className="absolute -left-16 -top-16 w-72 h-72 bg-emerald-200/30 rounded-full blur-3xl pointer-events-none animate-soft-pulse" />

                {/* Foreground Content */}
                <div className="relative z-10 p-6 sm:p-8 lg:p-9 max-w-xl lg:max-w-2xl flex flex-col justify-between space-y-4">
                  {/* Header with Icon, Tag, and Subtitle */}
                  <div className="space-y-2.5">
                    {/* Shimmering Badge */}
                    <div className="relative inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-100/90 border border-emerald-300/80 shadow-2xs backdrop-blur-xs text-[11px] font-bold uppercase tracking-wider text-emerald-950 overflow-hidden group/badge">
                      <span className="absolute inset-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/70 to-transparent pointer-events-none animate-shimmer-sweep" />
                      <Sparkles className="w-3.5 h-3.5 text-emerald-700 animate-gentle-float" />
                      <span className="relative z-10">Clinical Ayurvedic Nutrition Protocol</span>
                    </div>

                    <div className="flex items-center gap-3.5">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#1B4D3E] to-[#256753] text-white flex items-center justify-center shadow-md shrink-0 group-hover:rotate-3 transition-transform duration-300">
                        <FileText className="w-6 h-6 text-emerald-200" />
                      </div>
                      <div>
                        <h3 className="text-xl sm:text-2xl font-serif font-bold text-gray-900 tracking-tight group-hover:text-emerald-950 transition-colors">
                          Your Personalized Plan
                        </h3>
                        <p className="text-xs sm:text-sm text-gray-700 font-medium mt-0.5">
                          Tailored for {currentConditionConfig.label} management based on your Ayurvedic Prakriti and health profile.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Highlights with Interactive Frosted Glass Checkmark Badges */}
                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    {getConditionPlanHighlights(selectedDisease).map((highlight, hIdx) => (
                      <div
                        key={hIdx}
                        className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 border border-emerald-200/90 shadow-2xs backdrop-blur-xs text-xs font-semibold text-gray-800 hover:-translate-y-1 hover:shadow-sm hover:border-emerald-400 hover:bg-emerald-50/90 transition-all duration-300 cursor-default group/pill"
                      >
                        <div className="w-4 h-4 rounded-full bg-emerald-600 group-hover/pill:bg-emerald-700 group-hover/pill:scale-110 flex items-center justify-center text-white shrink-0 transition-transform duration-300">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                        <span>{highlight}</span>
                      </div>
                    ))}
                  </div>

                  {/* TOP SECTION: WEEKLY / MONTHLY DURATION SELECTOR */}
                  <div className="bg-white/95 backdrop-blur-xs rounded-2xl border border-emerald-200/80 p-3.5 sm:p-4 space-y-2.5 shadow-2xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#1B4D3E] flex items-center gap-1.5">
                        <CalendarDays className="w-4 h-4 text-emerald-700" />
                        Choose Plan Schedule (Weekly / Monthly):
                      </span>
                      <span className="text-[11px] font-bold text-emerald-900 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                        {durationDays === 30
                          ? 'Monthly (30 Days)'
                          : durationDays === 7
                            ? 'Weekly (7 Days)'
                            : `${durationDays} ${durationDays === 1 ? 'Day' : 'Days'}`}{' '}
                        Selected
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {[
                        { days: 7, label: 'Weekly (7 Days)' },
                        { days: 30, label: 'Monthly (30 Days)' },
                        { days: 3, label: '3 Days' },
                        { days: 1, label: '1 Day' },
                      ].map((opt) => (
                        <button
                          key={opt.days}
                          type="button"
                          disabled={loading}
                          onClick={() => handleDurationSelection(opt.days)}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer disabled:opacity-50 ${durationDays === opt.days
                              ? 'bg-[#1B4D3E] text-white shadow-xs'
                              : 'bg-[#FAF7F2] text-gray-700 border border-[#E0D9CB] hover:border-emerald-500'
                            }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* CTA Action Button with Animated Light Beam & Interactive Arrow */}
                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => {
                        const planPrimaryDosha = String(
                          (activePlan?.ayurvedicConsiderations as Record<string, any> | undefined)?.primaryPrakriti || ''
                        ).toUpperCase();
                        const matchedActive =
                          activePlan &&
                          activePlan.meals &&
                          activePlan.meals.length > 0 &&
                          matchConditionKey(activePlan.targetDisease) === selectedDisease &&
                          (activePlan.durationDays || 7) === durationDays &&
                          (!planPrimaryDosha || planPrimaryDosha === userPrakriti.toUpperCase());

                        if (matchedActive) {
                          setShowDetailedPlan(true);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                          return;
                        }

                        const hasIncompleteTracked =
                          activePlan &&
                          ((activePlan.planProgress?.mealsConsumed || 0) > 0 ||
                            (activePlan.planProgress?.mealsSkipped || 0) > 0) &&
                          !activePlan.planProgress?.planCompleted;
                        if (hasIncompleteTracked && matchConditionKey(activePlan?.targetDisease) !== selectedDisease) {
                          setPendingDurationSwitch(durationDays);
                        } else {
                          handleGeneratePlan(durationDays, true);
                        }
                      }}
                      className="relative group/btn overflow-hidden inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-gradient-to-r from-[#1B4D3E] via-[#215E4C] to-[#1B4D3E] hover:from-[#143E32] hover:to-[#1B4D3E] text-white text-xs sm:text-sm font-bold shadow-md hover:shadow-xl hover:shadow-emerald-950/20 transition-all duration-300 transform hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer disabled:opacity-60"
                    >
                      {/* Subtle continuous light beam across the button */}
                      <span className="absolute inset-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none animate-shimmer-sweep" />

                      <Sparkles className="w-4 h-4 text-amber-300 group-hover/btn:rotate-45 group-hover/btn:scale-110 transition-transform duration-500 relative z-10" />
                      <span className="relative z-10">{loading ? 'Preparing Plan...' : 'View Detailed Diet Plan'}</span>
                      <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1.5 transition-transform duration-300 relative z-10" />
                    </button>
                  </div>
                </div>
              </div>

              {/* ========================================================================= */}
              {/* CLINICAL SAFETY ALERT BANNER (IF CRITICAL/WARNING ALERTS ACTIVE) */}
              {/* ========================================================================= */}
              {safetyReport.alerts.filter((a) => a.id !== 'med-disclaimer').length > 0 && (
                <DiseaseSafetyAlerts
                  alerts={safetyReport.alerts.filter((a) => a.id !== 'med-disclaimer')}
                  foodsToAvoid={safetyReport.filteredFoodsToAvoid}
                  safeAlternatives={safetyReport.safeAlternativeRecommendations}
                  onOpenReferences={() => setIsReferencesModalOpen(true)}
                />
              )}

            </>
          ) : (
            /* ========================================================================= */
            /* DETAILED DIET PLAN VIEW ONLY (HIDES OVERVIEW BANNERS UNTIL GOING BACK) */
            /* ========================================================================= */
            <div id="detailed-diet-plan-section" className="space-y-6 animate-in fade-in duration-400">
              {/* Top Bar: Back to Overview, Condition Pill, & Tab Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-4 print:hidden">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setShowDetailedPlan(false);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-1.5 bg-white hover:bg-emerald-50/70 text-[#1B4D3E] text-xs font-bold px-4 py-2 rounded-xl border border-[#D5E5D2] shadow-2xs transition-all cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to Plan Overview</span>
                  </button>

                  <span className="text-xs font-bold px-3.5 py-2 rounded-xl bg-[#FAF7F2] text-[#1B4D3E] border border-[#E7E0D3]">
                    {currentConditionConfig.label}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('MEALS')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${activeTab === 'MEALS'
                        ? 'bg-[#1B4D3E] text-white shadow-2xs'
                        : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                      }`}
                  >
                    <Utensils className="w-3.5 h-3.5" />
                    <span>Daily Meal Schedule</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('AYURVEDA')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${activeTab === 'AYURVEDA'
                        ? 'bg-[#1B4D3E] text-white shadow-2xs'
                        : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                      }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Foods to Eat & Avoid</span>
                  </button>
                </div>
              </div>

              {/* TAB 1: MEAL SCHEDULE */}
              {activeTab === 'MEALS' && (
                <DiseaseMealPlanner
                  plan={activePlan}
                  conditionName={currentConditionConfig.label}
                  subConditionLabel={
                    currentConditionConfig.subConditions?.find((s) => s.id === subCondition)?.label
                  }
                  durationDays={durationDays}
                  onDurationChange={handleDurationSelection}
                  dietaryPreference={dietaryPreference || 'Vegetarian'}
                  allergies={selectedAllergies}
                  userPrakriti={userPrakriti}
                  onPlanUpdated={(updated) => {
                    dispatch(setCurrentPlan(updated));
                    setActivePlan(updated);
                  }}
                  onRequestNewPlan={(chosenDuration) => handleGeneratePlan(chosenDuration, true)}
                  onRenewPlan={(chosenDuration) => handleRenewPlan(chosenDuration)}
                  loading={loading}
                  initialMeals={currentConditionConfig.sampleMealPlan}
                />
              )}

              {/* TAB 2: FOODS TO EAT & AVOID */}
              {activeTab === 'AYURVEDA' && (
                <DiseaseAyurvedicLayer
                  condition={currentConditionConfig}
                  userPrakriti={userPrakriti}
                />
              )}
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* CONFIRMATION BEFORE OVERWRITING AN INCOMPLETE ACTIVE PLAN */}
      {/* ========================================================================= */}
      {pendingDurationSwitch !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-md w-full shadow-2xl border border-[#E7E0D3] space-y-5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-lg font-serif font-bold text-gray-900">
                  Incomplete Diet Plan in Progress
                </h4>
                <p className="text-xs text-gray-600 leading-relaxed">
                  You currently have an incomplete active plan ({activePlan?.planProgress?.mealsConsumed || 0} meals tracked). Would you like to replace it and generate a new {pendingDurationSwitch}-day plan for {currentConditionConfig?.label}?
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setDurationDays(activePlan?.durationDays || 7);
                  setPendingDurationSwitch(null);
                }}
                className="px-4 py-2 rounded-xl border border-gray-300 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                Keep Current Plan
              </button>
              <button
                type="button"
                onClick={() => {
                  const targetDays = pendingDurationSwitch;
                  setPendingDurationSwitch(null);
                  handleGeneratePlan(targetDays, true);
                }}
                className="px-5 py-2 rounded-xl bg-[#1B4D3E] hover:bg-emerald-900 text-white text-xs font-bold cursor-pointer"
              >
                Archive &amp; Generate {pendingDurationSwitch}-Day Plan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 7. SCIENTIFIC EVIDENCE REFERENCES MODAL */}
      {/* ========================================================================= */}
      <DiseaseReferencesModal
        isOpen={isReferencesModalOpen}
        onClose={() => setIsReferencesModalOpen(false)}
        highlightKey={null}
      />

      {/* ========================================================================= */}
      {/* 8. INTERACTIVE AI NUTRITION ASSISTANT MODAL */}
      {/* ========================================================================= */}
      {currentConditionConfig && (
        <DiseaseAiAssistantModal
          isOpen={isAiModalOpen}
          onClose={() => setIsAiModalOpen(false)}
          condition={currentConditionConfig}
          subConditionLabel={
            currentConditionConfig.subConditions?.find((s) => s.id === subCondition)?.label
          }
          userPrakriti={userPrakriti}
        />
      )}

      {/* Floating Ask AyurWell Assistant Widget */}
      <div className="fixed bottom-6 right-6 z-40 flex items-center space-x-2.5 animate-in fade-in duration-500 group">
        <div
          className="relative bg-white text-gray-800 text-xs font-semibold py-1.5 px-3.5 rounded-2xl shadow-md border border-emerald-900/10 flex items-center select-none cursor-pointer hover:shadow-lg transition-shadow"
          onClick={() => {
            if (!selectedDisease) handleSelectCondition('Diabetes');
            setIsAiModalOpen(true);
          }}
        >
          <span>Ask AyurWell</span>

          {/* 3 Green Radiant Sparkle Rays in top right */}
          <div className="absolute -top-3 -right-2 flex items-end space-x-0.5 pointer-events-none">
            <span className="w-0.5 h-2 bg-[#1B4D3E] rounded-full rotate-[-30deg] inline-block opacity-80" />
            <span className="w-0.5 h-3 bg-[#1B4D3E] rounded-full inline-block opacity-90" />
            <span className="w-0.5 h-2 bg-[#1B4D3E] rounded-full rotate-[30deg] inline-block opacity-80" />
          </div>

          {/* Speech bubble pointer arrow */}
          <div className="absolute -bottom-1.5 right-4 w-2.5 h-2.5 bg-white rotate-45 border-r border-b border-emerald-900/10" />
        </div>

        <button
          type="button"
          onClick={() => {
            if (!selectedDisease) {
              handleSelectCondition('Diabetes');
            }
            setIsAiModalOpen(true);
          }}
          className="w-13 h-13 rounded-full bg-[#1B4D3E] text-white flex items-center justify-center shadow-lg hover:scale-110 hover:bg-[#143E32] transition-all cursor-pointer ring-4 ring-emerald-500/20"
          title="Open AI Assistant"
        >
          <Bot className="w-6 h-6 text-emerald-200" />
        </button>
      </div>
    </div>
  );
};
