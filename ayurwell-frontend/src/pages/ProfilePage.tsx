import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../store';
import type { UserProfile } from '../types';
import { setProfile } from '../store/slices/authSlice';
import { setResult } from '../store/slices/doshaSlice';
import { setCurrentPlan } from '../store/slices/dietSlice';
import { setStage, setWomensProfileData } from '../store/slices/womensHealthSlice';
import { axiosClient } from '../api/axiosClient';
import { User, Save, Activity, Flame, HeartPulse, Sparkles } from 'lucide-react';

const GENERAL_CONDITIONS: Array<{ value: string; label: string }> = [
  { value: 'GERD', label: 'GERD / Acid Reflux' },
  { value: 'Diabetes', label: 'Diabetes (Madhumeha / Type 2)' },
  { value: 'Hypertension', label: 'Hypertension (Rakta Gata Vata)' },
  { value: 'IBS', label: 'IBS / General Digestive Health' },
  { value: 'Anemia', label: 'Anemia / Iron Deficiency' },
  { value: 'Obesity', label: 'Obesity / Weight Management' },
  { value: 'High Cholesterol', label: 'High Cholesterol & Lipids' },
  { value: 'Thyroid', label: 'Thyroid Imbalance' },
];

const WOMENS_CONDITIONS: Array<{ value: string; label: string }> = [
  { value: 'PCOS', label: 'PCOS / Hormonal Balance' },
  { value: 'MENSTRUATION', label: 'Menstruation Care (PMS / Dysmenorrhea)' },
  { value: 'PREGNANCY', label: 'Pregnancy Care' },
  { value: 'MENOPAUSE', label: 'Menopause Care' },
  { value: 'POSTPARTUM', label: 'Postpartum Recovery' },
];

const KNOWN_CONDITIONS: Array<{ value: string; label: string }> = [
  { value: 'None', label: 'None' },
  ...GENERAL_CONDITIONS,
  ...WOMENS_CONDITIONS,
];

const normalizeCondition = (cond?: string | null) => {
  if (!cond || !cond.trim()) return 'None';
  const c = cond.trim();
  const lower = c.toLowerCase();
  if (lower === 'none' || lower === 'general wellness' || lower === 'none reported') return 'None';
  if (lower.includes('gerd') || lower.includes('reflux') || lower.includes('acidity')) return 'GERD';
  if (lower.includes('diabet')) return 'Diabetes';
  if (lower.includes('hypertension') || lower.includes('blood pressure')) return 'Hypertension';
  if (lower.includes('ibs') || lower.includes('digestive')) return 'IBS';
  if (lower.includes('anemia') || lower.includes('iron')) return 'Anemia';
  if (lower.includes('obesity') || lower.includes('weight management')) return 'Obesity';
  if (lower.includes('cholesterol') || lower.includes('lipid')) return 'High Cholesterol';
  if (lower.includes('thyroid')) return 'Thyroid';
  if (lower.includes('pcos') || lower.includes('pcod')) return 'PCOS';
  if (lower.includes('menstru') || lower.includes('pms') || lower.includes('dysmen')) return 'MENSTRUATION';
  if (lower.includes('pregnan') || lower.includes('prenatal')) return 'PREGNANCY';
  if (lower.includes('menopaus')) return 'MENOPAUSE';
  if (lower.includes('postpartum') || lower.includes('post-partum') || lower.includes('lactation')) return 'POSTPARTUM';
  return c;
};

const getAgniForDosha = (dosha?: string | null) => {
  const norm = String(dosha || '').toUpperCase();
  if (norm.includes('PITTA')) return 'TIKSHNA';
  if (norm.includes('VATA')) return 'VISHAMA';
  if (norm.includes('KAPHA')) return 'MANDA';
  return 'SAMA';
};

export const ProfilePage: React.FC = () => {
  const dispatch = useDispatch();
  const { user, profile } = useSelector((state: RootState) => state.auth);
  const { result: doshaResult } = useSelector((state: RootState) => state.dosha);
  const { currentPlan } = useSelector((state: RootState) => state.diet);
  const { stage: womensStage, profileData: womensProfileData } = useSelector(
    (state: RootState) => state.womensHealth
  );

  const isRetakeActive = localStorage.getItem('ayurwell_retake_active') === 'true';
  const effectiveDosha = isRetakeActive
    ? undefined
    : (doshaResult?.primaryPrakriti || profile?.primaryDosha);
  const resolvedAgni = effectiveDosha ? getAgniForDosha(effectiveDosha) : 'SAMA';

  const resolvedCondition = (() => {
    const whStage =
      (profile?.gender || '').toUpperCase() !== 'MALE'
        ? womensProfileData?.stage || womensStage
        : undefined;
    if (whStage && whStage !== 'NONE') {
      return normalizeCondition(whStage);
    }
    const planDisease = currentPlan?.targetDisease;
    if (
      planDisease &&
      planDisease.trim() !== '' &&
      planDisease.toLowerCase() !== 'personalized dosha support' &&
      normalizeCondition(planDisease) !== 'None'
    ) {
      return normalizeCondition(planDisease);
    }
    if (profile?.targetDiseaseCondition && profile.targetDiseaseCondition.trim() !== '') {
      return normalizeCondition(profile.targetDiseaseCondition);
    }
    return 'None';
  })();

  const [formData, setFormData] = useState<Partial<UserProfile>>({
    fullName: profile?.fullName || user?.fullName || '',
    age: profile?.age ?? 25,
    gender: profile?.gender || '',
    weightKg: profile?.weightKg ?? 60.0,
    heightCm: profile?.heightCm ?? 165.0,
    activityLevel: profile?.activityLevel || 'Moderately Active',
    budgetPerDayInr: profile?.budgetPerDayInr ?? 200.0,
    primaryHealthGoal: profile?.primaryHealthGoal || 'General Wellness',
    targetDiseaseCondition: resolvedCondition,
    digestiveFireAgni: resolvedAgni,
  });

  useEffect(() => {
    axiosClient.get('/users/profile')
      .then((res) => {
        if (res.data) {
          dispatch(setProfile(res.data));
        }
      })
      .catch(() => {
        // Handled by global auth/offline state
      });

    if (localStorage.getItem('ayurwell_retake_active') !== 'true') {
      axiosClient.get('/dosha/latest')
        .then((res) => {
          if (res.data) dispatch(setResult(res.data));
        })
        .catch(() => {});
    }

    axiosClient.get('/diet/latest')
      .then((res) => {
        if (res.data) dispatch(setCurrentPlan(res.data));
      })
      .catch(() => {});

    if ((profile?.gender || '').toUpperCase() !== 'MALE') {
      axiosClient.get('/womens-health/profile')
        .then((res) => {
          if (res.data) {
            dispatch(setWomensProfileData(res.data));
            if (res.data.stage) dispatch(setStage(res.data.stage));
          }
        })
        .catch(() => {});
    }
  }, [dispatch]);

  useEffect(() => {
    setFormData({
      fullName: profile?.fullName || user?.fullName || '',
      age: profile?.age ?? 25,
      gender: profile?.gender || '',
      weightKg: profile?.weightKg ?? 60.0,
      heightCm: profile?.heightCm ?? 165.0,
      activityLevel: profile?.activityLevel || 'Moderately Active',
      budgetPerDayInr: profile?.budgetPerDayInr ?? 200.0,
      primaryHealthGoal: profile?.primaryHealthGoal || 'General Wellness',
      targetDiseaseCondition: resolvedCondition,
      digestiveFireAgni: resolvedAgni,
    });
  }, [profile, user, resolvedCondition, resolvedAgni]);

  const [savedSuccess, setSavedSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const heightM = (formData.heightCm || 165) / 100;
  const bmi = Math.round(((formData.weightKg || 60) / (heightM * heightM)) * 10) / 10;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
      fullName: formData.fullName || user?.fullName || '',
      age: formData.age || 25,
      gender: profile?.gender || formData.gender || '',
      weightKg: formData.weightKg || 60,
      heightCm: formData.heightCm || 165,
      activityLevel: formData.activityLevel || 'Moderately Active',
      budgetPerDayInr: formData.budgetPerDayInr || 200,
      primaryHealthGoal: formData.primaryHealthGoal || 'General Wellness',
      targetDiseaseCondition: resolvedCondition,
      digestiveFireAgni: resolvedAgni,
    };

    try {
      const response = await axiosClient.put('/users/profile', payload);
      dispatch(setProfile(response.data));
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to update profile:', err);
      // Fallback local update if network issue
      if (profile) {
        dispatch(setProfile({
          ...profile,
          ...payload,
          bmi,
        }));
      }
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } finally {
      setLoading(false);
    }
  };

  const agniFullLabel =
    resolvedAgni === 'TIKSHNA'
      ? 'Tikshna Agni (Hyperactive & Acidic Fire - Pitta)'
      : resolvedAgni === 'VISHAMA'
      ? 'Vishama Agni (Irregular & Bloated Fire - Vata)'
      : resolvedAgni === 'MANDA'
      ? 'Manda Agni (Sluggish & Heavy Fire - Kapha)'
      : 'Sama Agni (Balanced & Healthy Fire)';

  const agniShortLabel =
    resolvedAgni === 'TIKSHNA'
      ? 'Tikshna Agni'
      : resolvedAgni === 'VISHAMA'
      ? 'Vishama Agni'
      : resolvedAgni === 'MANDA'
      ? 'Manda Agni'
      : 'Sama Agni';

  const formatGenderLabel = (raw?: string | null) => {
    const g = String(raw || '').trim().toUpperCase();
    if (g === 'FEMALE' || g === 'F') return 'Female';
    if (g === 'MALE' || g === 'M') return 'Male';
    if (g === 'OTHER') return 'Other';
    if (g === 'PREFER_NOT_TO_SAY') return 'Prefer not to say';
    return raw && raw.trim() ? raw.trim() : 'Not specified';
  };

  const genderDisplay = formatGenderLabel(profile?.gender || formData.gender);

  const conditionDisplay =
    KNOWN_CONDITIONS.find((c) => c.value === resolvedCondition)?.label ||
    resolvedCondition ||
    'None';

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Luxurious Ayurvedic Profile & Health Settings Hero Banner */}
      <div className="relative overflow-hidden rounded-[22px] bg-[#0B291E] text-white shadow-[0_18px_42px_rgba(9,32,21,0.24)] border border-[#DFB45E]/25 min-h-[225px] sm:min-h-[250px] flex items-center">
        {/* Right-Side Editorial Health & Ayurvedic Profile Artwork */}
        <div className="absolute inset-0 bg-[#0B291E] flex justify-end">
          <img
            src="/images/profile_health_hero.jpg"
            alt="Ayurvedic Health Profile & Wellness Settings"
            className="h-full w-full object-cover sm:object-contain object-right pointer-events-none select-none"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B291E] via-[#0B291E]/75 md:via-[#0B291E]/35 to-transparent pointer-events-none" />
        </div>

        {/* Left Editorial Content */}
        <div className="relative z-10 w-full md:max-w-[60%] px-6 py-6 sm:px-9 sm:py-7 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#D4AF5E]/45 bg-[#0D3020]/80 backdrop-blur-xs shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-[#E5C267]" />
            <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.2em] text-[#E5C97B] uppercase">
              Sharira Tattva &bull; Personal Health Profile
            </span>
          </div>

          <h1 className="font-serif text-2xl sm:text-3xl lg:text-[36px] font-normal tracking-tight text-[#F6F5F0] leading-[1.15]">
            Profile &amp; Ayurvedic{' '}
            <span className="relative inline-block italic text-[#E7C66E] font-medium pr-1">
              Health Settings
              <svg
                viewBox="0 0 180 14"
                className="absolute -bottom-1.5 left-0 w-full h-2.5 overflow-visible pointer-events-none"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M 2 9 Q 90 1, 178 6"
                  stroke="#E3C167"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          {/* 3 Profile & Health Highlights */}
          <div className="flex flex-wrap items-center gap-4 sm:gap-5 pt-1">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-[#E3C167] shrink-0" />
              <div className="text-[11.5px] sm:text-xs leading-tight text-[#EDF3EE]">
                <span className="block text-[#CFE0D5]">Body BMI</span>
                <span className="block font-semibold text-white">{bmi} kg/m&sup2;</span>
              </div>
            </div>

            <div className="hidden sm:block h-8 w-[1px] bg-white/15" />

            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-[#E3C167] shrink-0" />
              <div className="text-[11.5px] sm:text-xs leading-tight text-[#EDF3EE]">
                <span className="block text-[#CFE0D5]">Digestive Agni</span>
                <span className="block font-semibold text-white">{agniShortLabel}</span>
              </div>
            </div>

            <div className="hidden sm:block h-8 w-[1px] bg-white/15" />

            <div className="flex items-center gap-2">
              <HeartPulse className="w-5 h-5 text-[#E3C167] shrink-0" />
              <div className="text-[11.5px] sm:text-xs leading-tight text-[#EDF3EE]">
                <span className="block text-[#CFE0D5]">Condition</span>
                <span className="block font-semibold text-white max-w-[160px] truncate">{conditionDisplay}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {savedSuccess && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center justify-between">
          <span>✓ Profile settings updated successfully!</span>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-ivory-dark shadow-ayur space-y-6">
        
        {/* Personal Details */}
        <div className="space-y-4">
          <h3 className="font-serif font-bold text-forest text-base border-b border-ivory-dark pb-2 flex items-center space-x-2">
            <User className="w-4 h-4 text-sage" />
            <span>Personal User Info</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">Full User Name</label>
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-ivory-dark bg-ivory text-xs font-medium focus:outline-none focus:border-forest"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">Signed-In Email</label>
              <input
                type="email"
                readOnly
                value={profile?.email || user?.email || ''}
                className="w-full px-3 py-2 rounded-xl border border-ivory-dark bg-ivory-dark/40 text-charcoal-muted text-xs font-medium cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">Age (Years)</label>
              <input
                type="number"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-ivory-dark bg-ivory text-xs font-medium focus:outline-none focus:border-forest"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">Body Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                value={formData.weightKg}
                onChange={(e) => setFormData({ ...formData, weightKg: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-ivory-dark bg-ivory text-xs font-medium focus:outline-none focus:border-forest"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">Height (cm)</label>
              <input
                type="number"
                value={formData.heightCm}
                onChange={(e) => setFormData({ ...formData, heightCm: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-ivory-dark bg-ivory text-xs font-medium focus:outline-none focus:border-forest"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">Gender</label>
              <input
                type="text"
                readOnly
                value={genderDisplay}
                className="w-full px-3 py-2 rounded-xl border border-ivory-dark bg-ivory-dark/40 text-charcoal text-xs font-semibold cursor-not-allowed focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Calculated BMI Banner */}
        <div className="p-4 rounded-xl bg-sage-light border border-sage/20 flex items-center justify-between text-xs">
          <div>
            <span className="text-charcoal-muted font-medium block">Calculated Body Mass Index (BMI)</span>
            <span className="font-bold text-forest text-lg">{bmi} kg/m²</span>
          </div>
          <span className="px-3 py-1 bg-forest text-white font-bold rounded-lg text-xs">
            {bmi < 18.5 ? 'Underweight (Vata Prone)' : bmi <= 24.9 ? 'Healthy Weight (Sama)' : 'Overweight (Kapha Prone)'}
          </span>
        </div>

        {/* Agni & Health Parameters */}
        <div className="space-y-4">
          <h3 className="font-bold text-forest text-base border-b border-ivory-dark pb-2">
            Ayurvedic & Digestive Parameters
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">Agni (Digestive Fire State)</label>
              <input
                type="text"
                readOnly
                value={agniFullLabel}
                className="w-full px-3 py-2 rounded-xl border border-ivory-dark bg-ivory-dark/40 text-charcoal text-xs font-semibold cursor-not-allowed focus:outline-none"
              />
              <p className="text-[11px] text-forest font-medium mt-1">
                {effectiveDosha ? (
                  <>Auto-aligned with your assessed <strong>{effectiveDosha}</strong> Dosha</>
                ) : (
                  <>Derived from your Dosha Assessment (complete assessment to update)</>
                )}
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">Target Clinical Condition</label>
              <input
                type="text"
                readOnly
                value={conditionDisplay}
                className="w-full px-3 py-2 rounded-xl border border-ivory-dark bg-ivory-dark/40 text-charcoal text-xs font-semibold cursor-not-allowed focus:outline-none"
              />
              <p className="text-[11px] text-charcoal-muted font-medium mt-1">
                Synced from your active Health Condition (Disease Planner / Women&apos;s Health)
              </p>
            </div>
          </div>
        </div>

        <div className="pt-2 text-right">
          <button
            type="submit"
            disabled={loading}
            className="bg-forest text-white font-bold px-8 py-3 rounded-xl text-xs shadow-md hover:bg-forest-light transition-all inline-flex items-center space-x-2 disabled:opacity-60"
          >
            <Save className="w-4 h-4 text-gold" />
            <span>{loading ? 'Saving Settings...' : 'Save Profile Settings'}</span>
          </button>
        </div>

      </form>

    </div>
  );
};
