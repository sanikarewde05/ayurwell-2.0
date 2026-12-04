import React, { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import { axiosClient } from '../api/axiosClient';
import {
  YOGA_DISEASE_OPTIONS,
  matchYogaDiseaseId,
  getSevenDayYogaPlan,
  getPersonalizedWarmUp,
  getYogaVideoEmbedUrl,
  getYogaVideoWatchUrl,
  type DoshaKey,
  type PranayamaTechnique,
  type YogaDayPlan,
  type YogaPose,
} from '../data/yogaTherapeuticData';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Droplets,
  Flame,
  Play,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  Wind,
  X,
} from 'lucide-react';

interface ActiveYogaVideo {
  id: string;
  title: string;
  subtitle: string;
  steps: string[];
  breathCue?: string;
  caution?: string;
}

interface ActiveYogaBenefit {
  title: string;
  subtitle: string;
  category: string;
  imageUrl: string;
  benefits: string[];
  doshas?: DoshaKey[];
}

const BenefitButton: React.FC<{ onClick: () => void; title: string }> = ({
  onClick,
  title,
}) => (
  <button
    type="button"
    onClick={onClick}
    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#D8CBAF] bg-[#FAF6EC] hover:bg-[#F3EBD8] text-[#143D32] text-[11px] font-semibold transition-colors cursor-pointer"
    title={`View benefits of ${title}`}
  >
    <Sparkles className="w-3 h-3 text-[#C89438]" />
    <span>Benefit</span>
  </button>
);

const PracticeCallouts: React.FC<{ breathCue?: string; caution?: string }> = ({
  breathCue,
  caution,
}) => {
  if (!breathCue && !caution) return null;
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
      {breathCue && (
        <div className="flex items-start gap-2.5 rounded-xl bg-[#EAF4EE] border border-[#C6DFCF] px-3.5 py-2.5">
          <span className="w-6 h-6 rounded-lg bg-[#143D32] text-[#F3C74D] flex items-center justify-center shrink-0 mt-0.5">
            <Wind className="w-3.5 h-3.5" />
          </span>
          <div className="min-w-0">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[#143D32]">
              Breath Cue
            </span>
            <p className="text-[11px] sm:text-xs text-[#1D473A] leading-snug mt-0.5">
              {breathCue}
            </p>
          </div>
        </div>
      )}
      {caution && (
        <div className="flex items-start gap-2.5 rounded-xl bg-[#FDF4EB] border border-[#EDD3BC] px-3.5 py-2.5">
          <span className="w-6 h-6 rounded-lg bg-[#9E3E22] text-white flex items-center justify-center shrink-0 mt-0.5">
            <ShieldAlert className="w-3.5 h-3.5" />
          </span>
          <div className="min-w-0">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8E3219]">
              Mindful Note
            </span>
            <p className="text-[11px] sm:text-xs text-[#7D2E18] leading-snug mt-0.5">
              {caution}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

const ViewVideoButton: React.FC<{ onClick: () => void; title: string }> = ({
  onClick,
  title,
}) => (
  <button
    type="button"
    onClick={onClick}
    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#143D32] hover:bg-[#1B4B3D] text-[#F3C74D] text-[11px] font-semibold transition-colors cursor-pointer"
    title={`Play ${title} guided video`}
  >
    <Play className="w-3 h-3 fill-current" />
    <span>View Video</span>
  </button>
);

export const YogaModulePage: React.FC = () => {
  const { result: doshaResult } = useSelector((state: RootState) => state.dosha);
  const { profile } = useSelector((state: RootState) => state.auth);

  const [activeVideo, setActiveVideo] = useState<ActiveYogaVideo | null>(null);
  const [activeBenefit, setActiveBenefit] = useState<ActiveYogaBenefit | null>(null);
  const [previewPhoto, setPreviewPhoto] = useState<{
    title: string;
    subtitle: string;
    imageUrl: string;
    fallbackImageUrl?: string;
  } | null>(null);

  const isRetakeActive = Boolean(localStorage.getItem('ayurwell_retake_active') === 'true');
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

  const [assessedPrakriti, setAssessedPrakriti] = useState<{
    primaryPrakriti?: string;
    secondaryPrakriti?: string;
  } | null>(null);

  // Take user Dosha automatically from Prakriti Assessment (/dosha/latest)
  useEffect(() => {
    if (shouldHideAssessment) return;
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
            // ignore storage errors
          }
        }
      })
      .catch(() => {
        // fallback cleanly to Redux/localStorage state
      });
  }, [shouldHideAssessment]);

  const rawPrimaryDosha = shouldHideAssessment
    ? null
    : doshaResult?.primaryPrakriti ||
    assessedPrakriti?.primaryPrakriti ||
    localSavedPrakriti?.primaryPrakriti ||
    profile?.primaryDosha ||
    null;

  const hasAssessment = Boolean(rawPrimaryDosha);

  const primaryDosha: DoshaKey = useMemo(() => {
    const raw = String(rawPrimaryDosha || 'TRIDOSHA').toUpperCase();
    if (raw.includes('PITTA')) return 'PITTA';
    if (raw.includes('VATA')) return 'VATA';
    if (raw.includes('KAPHA')) return 'KAPHA';
    return 'TRIDOSHA';
  }, [rawPrimaryDosha]);

  const secondaryDosha: string | null = useMemo(() => {
    if (shouldHideAssessment) return null;
    const raw =
      doshaResult?.secondaryPrakriti ||
      assessedPrakriti?.secondaryPrakriti ||
      localSavedPrakriti?.secondaryPrakriti ||
      null;
    if (!raw) return null;
    const upper = String(raw).toUpperCase();
    if (upper === primaryDosha || upper === 'TRIDOSHA' || upper === 'NONE') return null;
    return upper;
  }, [shouldHideAssessment, doshaResult, assessedPrakriti, localSavedPrakriti, primaryDosha]);

  // Disease selection (all system diseases included) & Warm Up + 7-day plan selector
  const [selectedDiseaseId, setSelectedDiseaseId] = useState<string>(() =>
    matchYogaDiseaseId(profile?.targetDiseaseCondition)
  );
  // 0 = Warm Up (before Monday), 1..7 = Day 1..Day 7
  const [selectedDayNumber, setSelectedDayNumber] = useState<number>(0);

  const selectedDisease = useMemo(
    () =>
      YOGA_DISEASE_OPTIONS.find((d) => d.id === selectedDiseaseId) || YOGA_DISEASE_OPTIONS[0],
    [selectedDiseaseId]
  );

  const warmUpPlan = useMemo(
    () => getPersonalizedWarmUp(primaryDosha, selectedDisease.id),
    [primaryDosha, selectedDisease.id]
  );

  const sevenDayPlan = useMemo(
    () => getSevenDayYogaPlan(primaryDosha, secondaryDosha, selectedDisease.id),
    [primaryDosha, secondaryDosha, selectedDisease.id]
  );

  const activeDayPlan = useMemo(
    () => sevenDayPlan.find((d) => d.dayNumber === selectedDayNumber) || sevenDayPlan[0],
    [sevenDayPlan, selectedDayNumber]
  );
  const activeDayPranayamas = activeDayPlan.pranayamas ?? [activeDayPlan.pranayama];
  const activeDayClosingPoses = activeDayPlan.closingPoses ?? [];

  const getDayItemIds = (day: YogaDayPlan) =>
    day.sequence
      ? day.sequence.map((step) => (step.kind === 'pose' ? step.pose.id : step.pranayama.id))
      : [
          ...day.poses.map((p) => p.id),
          ...(day.pranayamas ?? [day.pranayama]).map((b) => b.id),
          ...(day.closingPoses ?? []).map((p) => p.id),
        ];

  const renderAsanaRow = (pose: YogaPose, displayIndex: number) => {
    const rowKey = `${activeDayPlan.dayNumber}_${pose.id}`;
    const isDone = isLineCompleted(activeDayPlan.dayNumber, pose.id);
    const matchesDosha =
      pose.doshas.includes(primaryDosha) ||
      (secondaryDosha ? pose.doshas.includes(secondaryDosha as DoshaKey) : false);

    return (
      <div
        key={rowKey}
        className={`px-5 py-4.5 min-h-[116px] flex flex-col justify-center transition-colors ${
          isDone ? 'bg-[#F4FAF5]' : 'hover:bg-[#FCFBF8]'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <span
              className={`w-8 h-8 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                isDone ? 'bg-emerald-600 text-white' : 'bg-[#143D32] text-[#F3C74D]'
              }`}
            >
              {String(displayIndex + 1).padStart(2, '0')}
            </span>

            <button
              type="button"
              onClick={() =>
                setPreviewPhoto({
                  title: pose.sanskritName,
                  subtitle: pose.englishName,
                  imageUrl: pose.imageUrl,
                  fallbackImageUrl: pose.fallbackImageUrl,
                })
              }
              className="relative w-28 h-20 sm:w-32 sm:h-24 rounded-xl overflow-hidden border border-[#E6DCC6] shadow-2xs shrink-0 cursor-pointer group focus:outline-none"
              title={`View ${pose.sanskritName} photo`}
            >
              <img
                src={pose.imageUrl}
                alt={`${pose.sanskritName} (${pose.englishName})`}
                onError={(e) => {
                  if (
                    pose.fallbackImageUrl &&
                    !e.currentTarget.src.endsWith(pose.fallbackImageUrl)
                  ) {
                    e.currentTarget.src = pose.fallbackImageUrl;
                  }
                }}
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
              />
            </button>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-serif font-bold text-base text-[#143D32]">
                  {pose.sanskritName}
                </span>
                <span className="text-xs sm:text-sm text-charcoal-muted">
                  — {pose.englishName}
                </span>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#EEF4EE] text-[#143D32]">
                  {pose.category}
                </span>
                {matchesDosha && (
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#FEF6E6] text-[#9E7124] border border-[#EBDDBB]">
                    {primaryDosha} Match
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-[13px] text-charcoal mt-1 leading-relaxed">
                {pose.targetBenefits[0]}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 pl-10 sm:pl-0 shrink-0">
            <BenefitButton
              title={pose.sanskritName}
              onClick={() =>
                setActiveBenefit({
                  title: pose.sanskritName,
                  subtitle: pose.englishName,
                  category: pose.category,
                  imageUrl: pose.imageUrl,
                  benefits: pose.targetBenefits,
                  doshas: pose.doshas,
                })
              }
            />
            <ViewVideoButton
              title={pose.sanskritName}
              onClick={() =>
                setActiveVideo({
                  id: pose.id,
                  title: pose.sanskritName,
                  subtitle: pose.englishName,
                  steps: pose.steps,
                  breathCue: pose.breathCue,
                  caution: pose.caution,
                })
              }
            />
            <button
              type="button"
              onClick={() => toggleLineCompleted(activeDayPlan.dayNumber, pose.id)}
              className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                isDone
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white text-charcoal-muted border-[#EAE5D9] hover:border-emerald-500 hover:text-emerald-700'
              }`}
              title={isDone ? 'Completed' : 'Mark as completed'}
            >
              <CheckCircle2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderPranayamaRow = (pranayama: PranayamaTechnique, displayIndex: number) => {
    const rowKey = `${activeDayPlan.dayNumber}_${pranayama.id}`;
    const isDone = isLineCompleted(activeDayPlan.dayNumber, pranayama.id);
    return (
      <div
        key={rowKey}
        className={`px-5 py-4.5 min-h-[116px] flex flex-col justify-center transition-colors ${
          isDone ? 'bg-[#F4FAF5]' : 'bg-[#F7FBF8]/70 hover:bg-[#F2F8F4]'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <span
              className={`w-8 h-8 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                isDone ? 'bg-emerald-600 text-white' : 'bg-[#2D734E] text-white'
              }`}
            >
              {String(displayIndex + 1).padStart(2, '0')}
            </span>

            <button
              type="button"
              onClick={() =>
                setPreviewPhoto({
                  title: pranayama.sanskritName,
                  subtitle: pranayama.englishName,
                  imageUrl: pranayama.imageUrl,
                })
              }
              className="relative w-28 h-20 sm:w-32 sm:h-24 rounded-xl overflow-hidden border border-[#CFE0D0] shadow-2xs shrink-0 cursor-pointer group focus:outline-none"
              title={`View ${pranayama.sanskritName} photo`}
            >
              <img
                src={pranayama.imageUrl}
                alt={`${pranayama.sanskritName} (${pranayama.englishName})`}
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
              />
            </button>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-serif font-bold text-base text-[#143D32]">
                  {pranayama.sanskritName}
                </span>
                <span className="text-xs sm:text-sm text-charcoal-muted">
                  — {pranayama.englishName}
                </span>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#143D32] text-[#F3C74D]">
                  Pranayama
                </span>
              </div>
              <p className="text-xs sm:text-[13px] text-charcoal mt-1 leading-relaxed">
                {pranayama.bestFor[0]}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 pl-10 sm:pl-0 shrink-0">
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#EEF4EE] text-[#143D32] border border-[#CFE0D0]">
              {pranayama.recommendedCycles} Cycles ({pranayama.inhaleSec}-{pranayama.holdSec}-
              {pranayama.exhaleSec}s)
            </span>
            <BenefitButton
              title={pranayama.sanskritName}
              onClick={() =>
                setActiveBenefit({
                  title: pranayama.sanskritName,
                  subtitle: pranayama.englishName,
                  category: pranayama.doshaTag,
                  imageUrl: pranayama.imageUrl,
                  benefits: pranayama.bestFor,
                })
              }
            />
            <ViewVideoButton
              title={pranayama.sanskritName}
              onClick={() =>
                setActiveVideo({
                  id: pranayama.id,
                  title: pranayama.sanskritName,
                  subtitle: pranayama.englishName,
                  steps: [pranayama.instructions],
                  breathCue: `${pranayama.recommendedCycles} Cycles (${pranayama.inhaleSec}-${pranayama.holdSec}-${pranayama.exhaleSec}s)`,
                  caution: pranayama.bestFor[0],
                })
              }
            />
            <button
              type="button"
              onClick={() => toggleLineCompleted(activeDayPlan.dayNumber, pranayama.id)}
              className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                isDone
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white text-charcoal-muted border-[#EAE5D9] hover:border-emerald-500 hover:text-emerald-700'
              }`}
              title={isDone ? 'Completed' : 'Mark as completed'}
            >
              <CheckCircle2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  const todayKey = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const storageKey = `ayurwell_yoga_7day_completed_${todayKey}`;
  const [completedLineIds, setCompletedLineIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(completedLineIds));
    } catch {
      // ignore storage errors
    }
  }, [completedLineIds, storageKey]);

  const toggleLineCompleted = (dayNumber: number, itemId: string) => {
    const compositeKey = `${selectedDisease.id}_d${dayNumber}_${itemId}`;
    setCompletedLineIds((prev) =>
      prev.includes(compositeKey)
        ? prev.filter((item) => item !== compositeKey)
        : [...prev, compositeKey]
    );
  };

  const isLineCompleted = (dayNumber: number, itemId: string) =>
    completedLineIds.includes(`${selectedDisease.id}_d${dayNumber}_${itemId}`);

  const renderDoshaIcon = (dosha: DoshaKey) => {
    if (dosha === 'PITTA') return <Flame className="w-4 h-4 text-[#C85A32]" />;
    if (dosha === 'VATA') return <Wind className="w-4 h-4 text-[#2563EB]" />;
    if (dosha === 'KAPHA') return <Droplets className="w-4 h-4 text-[#15803D]" />;
    return <Sparkles className="w-4 h-4 text-[#C89438]" />;
  };

  return (
    <div className="max-w-6xl mx-auto py-2 sm:py-4 pb-16 space-y-6">
      {/* 1. HERO BANNER — COMPACT & EXACT ARTWORK MATCH */}
      <div className="relative overflow-hidden rounded-[22px] bg-[#112919] text-white shadow-[0_18px_42px_rgba(9,32,21,0.24)] border border-[#DFB45E]/25 min-h-[255px] sm:min-h-[280px] lg:min-h-[300px] flex items-center">
        {/* Background Blended Sunlit Forest & Meditating Yogi Illustration */}
        <div className="absolute inset-0 bg-[#112919] flex justify-end">
          <img
            src="/images/ayurvedic_yoga_banner.jpg"
            alt="Serene yogi meditating with glowing golden lotus aura"
            className="h-full w-full object-cover sm:object-contain object-right pointer-events-none select-none"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#112919]/90 via-[#112919]/45 md:from-transparent md:via-transparent to-transparent pointer-events-none" />
        </div>

        {/* Left Editorial Content */}
        <div className="relative z-10 w-full md:max-w-[58%] px-6 py-5 sm:px-9 sm:py-6 lg:px-10 space-y-3.5">
          {/* Pill Badge */}
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-[#D4AF5E]/45 bg-[#0D3020]/75 backdrop-blur-xs shadow-xs">
            <svg
              viewBox="0 0 36 22"
              className="w-4 h-3 text-[#E5C267] fill-current shrink-0"
              aria-hidden="true"
            >
              <path d="M18 2 C16 8 15 13 18 18 C21 13 20 8 18 2 Z" />
              <path d="M18 18 C13 14 9 10 10 5 C14 9 16 14 18 18 Z" />
              <path d="M18 18 C23 14 27 10 26 5 C22 9 20 14 18 18 Z" />
              <path d="M18 18 C10 16 4 13 4 9 C9 11 14 15 18 18 Z" />
              <path d="M18 18 C26 16 32 13 32 9 C27 11 22 15 18 18 Z" />
            </svg>
            <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.22em] text-[#E5C97B] uppercase">
              Your Wellness Journey
            </span>
          </div>

          {/* Display Title with Gold Italic "Yoga" & Tapered Underline */}
          <div className="space-y-2">
            <h1 className="font-serif text-2xl sm:text-3xl lg:text-[40px] font-normal tracking-tight text-[#F6F5F0] leading-[1.12]">
              Discover the Power of{' '}
              <span className="relative inline-block italic text-[#E7C66E] font-medium pr-1">
                Yoga
                <svg
                  viewBox="0 0 140 14"
                  className="absolute -bottom-1.5 left-0 w-full h-2.5 overflow-visible pointer-events-none"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M 2 9 Q 68 1, 138 6"
                    stroke="#E3C167"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p className="text-xs sm:text-sm text-[#DCE6DF]/90 leading-relaxed max-w-md pt-0.5">
              Find balance, reduce stress and embrace a healthier, happier you with the ancient wisdom of Yoga.
            </p>
          </div>

          {/* 3 Feature Pillars with Gold Line Icons */}
          <div className="flex flex-wrap items-center gap-3.5 sm:gap-5 pt-0.5">
            <div className="flex items-center gap-2.5">
              <svg
                viewBox="0 0 32 32"
                className="w-7 h-7 text-[#E3C167] shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="16" cy="7.5" r="2.5" />
                <path d="M11 15c1.5-2 3.2-2.8 5-2.8s3.5.8 5 2.8" />
                <path d="M9.5 22.5c2-1.8 4.2-2.5 6.5-2.5s4.5.7 6.5 2.5" />
                <path d="M6.5 21.5c2.2-2.6 5.5-4.5 9.5-4.5s7.3 1.9 9.5 4.5" />
                <path d="M16 12.2v5.8" />
              </svg>
              <div className="text-[11.5px] sm:text-xs leading-tight text-[#EDF3EE]">
                <span className="block">Improve</span>
                <span className="block font-medium">Flexibility</span>
              </div>
            </div>

            <div className="hidden sm:block h-8 w-[1px] bg-white/15" />

            <div className="flex items-center gap-2.5">
              <svg
                viewBox="0 0 32 32"
                className="w-7 h-7 text-[#E3C167] shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M16 26.5s-9.5-5.8-9.5-13.2A5.3 5.3 0 0 1 16 10a5.3 5.3 0 0 1 9.5 3.3c0 7.4-9.5 13.2-9.5 13.2z" />
                <path d="M9 15.5h3.5l1.6-3.2 2.4 6.2 1.8-3H23" />
              </svg>
              <div className="text-[11.5px] sm:text-xs leading-tight text-[#EDF3EE]">
                <span className="block">Enhance</span>
                <span className="block font-medium">Mental Health</span>
              </div>
            </div>

            <div className="hidden sm:block h-8 w-[1px] bg-white/15" />

            <div className="flex items-center gap-2.5">
              <svg
                viewBox="0 0 32 32"
                className="w-7 h-7 text-[#E3C167] shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M24.5 7.5C15 7.5 8.5 13 8.5 21.5c0 1 .1 2 .3 2.8.8.2 1.8.3 2.8.3 8.5 0 14-6.5 14-17.1z" />
                <path d="M8.8 24.3 19 14" />
                <path d="M13.5 19.5h4.5" />
                <path d="M16.2 16.8v-4" />
              </svg>
              <div className="text-[11.5px] sm:text-xs leading-tight text-[#EDF3EE]">
                <span className="block">Boost</span>
                <span className="block font-medium">Energy</span>
              </div>
            </div>
          </div>

          {/* 2 CTA Pill Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-0.5">
            <button
              type="button"
              onClick={() =>
                document.getElementById('yoga-personalize-section')?.scrollIntoView({ behavior: 'smooth' })
              }
              className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#E6C56B] to-[#D4A74B] hover:from-[#F0D37E] hover:to-[#DFB45E] text-[#112B1E] font-bold text-xs sm:text-sm inline-flex items-center gap-2 shadow-[0_8px_24px_rgba(212,167,75,0.28)] transition-all cursor-pointer hover:-translate-y-0.5 active:translate-y-0"
            >
              <span>Start Your Practice</span>
              <ArrowRight className="w-4 h-4 stroke-[2.2]" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. COMPACT ASSESSED DOSHA + DISEASE SELECTOR RIBBON */}
      <div
        id="yoga-personalize-section"
        className="bg-gradient-to-r from-[#FAF6EC] via-white to-[#FAF6EC] rounded-2xl border border-[#E6DCC6] px-5 py-4 shadow-2xs space-y-3"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Assessed Dosha Summary */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EEF4EE] border border-[#CFE0D0] flex items-center justify-center shrink-0">
              {renderDoshaIcon(hasAssessment ? primaryDosha : 'TRIDOSHA')}
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#9E7124] block">
                From Your Prakriti Assessment
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-serif font-bold text-[#143D32]">
                  {hasAssessment
                    ? `${primaryDosha}${secondaryDosha ? ` + ${secondaryDosha}` : ''}`
                    : '--'}
                </h2>
                {!hasAssessment && (
                  <button
                    type="button"
                    onClick={() =>
                      window.dispatchEvent(new CustomEvent('navigate-tab', { detail: 'dosha' }))
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#143D32] underline hover:text-[#9E7124] cursor-pointer"
                  >
                    <span>Take Assessment</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Sleek Grouped Disease Dropdown (All 14 System Conditions) */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 shrink-0">
            <label
              htmlFor="yoga-disease-select"
              className="text-[11px] font-bold uppercase tracking-wider text-[#143D32] flex items-center gap-1.5"
            >
              <Stethoscope className="w-3.5 h-3.5 text-[#2D734E]" />
              <span>Health Condition:</span>
            </label>

            <div className="relative min-w-[260px] sm:min-w-[290px]">
              <select
                id="yoga-disease-select"
                value={selectedDisease.id}
                onChange={(e) => setSelectedDiseaseId(e.target.value)}
                className="w-full appearance-none bg-white border border-[#DFD2B4] hover:border-[#143D32] focus:border-[#143D32] focus:outline-none rounded-xl pl-3.5 pr-9 py-2.5 text-xs font-bold text-[#143D32] shadow-2xs cursor-pointer"
              >
                <optgroup label="Constitutional Wellness">
                  {YOGA_DISEASE_OPTIONS.filter((d) => d.category === 'Constitutional').map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.label}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Metabolic, Endocrine & Hematology">
                  {YOGA_DISEASE_OPTIONS.filter((d) =>
                    ['Metabolic', 'Endocrine', 'Hematology'].includes(d.category)
                  ).map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.label}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Cardiovascular & Digestive">
                  {YOGA_DISEASE_OPTIONS.filter((d) =>
                    ['Cardiovascular', 'Gastrointestinal'].includes(d.category)
                  ).map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.label}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Women's Health">
                  {YOGA_DISEASE_OPTIONS.filter((d) => d.category === "Women's Health").map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.label}
                    </option>
                  ))}
                </optgroup>
              </select>
              <ChevronDown className="w-4 h-4 text-[#143D32] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>
        </div>
      </div>

      {/* 3. WARM UP (BEFORE MONDAY) + 7-DAY LINEWISE PERSONALIZED YOGA PLAN */}
      <div className="bg-white rounded-2xl border border-[#E6DCC6] shadow-2xs overflow-hidden">
        {/* Warm Up + 7-Day Switcher Strip */}
        <div className="px-4 py-3 bg-[#FAF8F5] border-b border-[#EAE5D9] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-serif font-bold text-base text-[#143D32]">
                {selectedDayNumber === 0
                  ? `Pre-Session Joint & Body Warm Up • ${hasAssessment ? primaryDosha : 'Tridosha'}${secondaryDosha ? ` + ${secondaryDosha}` : ''} • ${selectedDisease.label}`
                  : `7-Day Linewise Yoga Plan • ${hasAssessment ? primaryDosha : 'Tridosha'}${secondaryDosha ? ` + ${secondaryDosha}` : ''} • ${selectedDisease.label}`}
              </h3>
            </div>
            <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-[#143D32] text-[#F3C74D] shrink-0">
              {selectedDayNumber === 0 ? (
                <>
                  {warmUpPlan.length} Warm Ups •{' '}
                  {warmUpPlan.filter((item) => isLineCompleted(0, item.id)).length}/
                  {warmUpPlan.length} Done
                </>
              ) : (
                (() => {
                  const dayIds = getDayItemIds(activeDayPlan);
                  const doneCount = dayIds.filter((id) =>
                    isLineCompleted(activeDayPlan.dayNumber, id)
                  ).length;
                  return (
                    <>
                      {dayIds.length} Steps • {doneCount}/{dayIds.length} Done
                    </>
                  );
                })()
              )}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-1.5">
            {/* Warm Up Tab Before Monday */}
            {(() => {
              const isWarmUpActive = selectedDayNumber === 0;
              const warmDone = warmUpPlan.filter((w) => isLineCompleted(0, w.id)).length;
              const allWarmDone = warmDone === warmUpPlan.length;
              return (
                <button
                  type="button"
                  onClick={() => setSelectedDayNumber(0)}
                  className={`px-2 py-2 rounded-xl border text-center transition-all cursor-pointer ${isWarmUpActive
                    ? 'bg-[#143D32] border-[#143D32] text-[#F3C74D] shadow-xs'
                    : 'bg-[#FFFDF7] border-[#DFD2B4] text-[#9E7124] hover:bg-[#FEF6E6]'
                    }`}
                >
                  <span className="block text-[11px] font-bold leading-tight">
                    Warm Up
                  </span>
                  <span
                    className={`block text-[10px] leading-tight mt-0.5 ${isWarmUpActive ? 'text-[#DCE6DF]' : 'text-[#9E7124]/80'
                      }`}
                  >
                    Prep{allWarmDone ? ' ✓' : ''}
                  </span>
                </button>
              );
            })()}

            {sevenDayPlan.map((day) => {
              const isSelected = selectedDayNumber === day.dayNumber;
              const allIds = getDayItemIds(day);
              const doneCount = allIds.filter((id) => isLineCompleted(day.dayNumber, id)).length;
              const allDone = doneCount === allIds.length;
              return (
                <button
                  key={day.dayNumber}
                  type="button"
                  onClick={() => setSelectedDayNumber(day.dayNumber)}
                  className={`px-2 py-2 rounded-xl border text-center transition-all cursor-pointer ${isSelected
                    ? 'bg-[#143D32] border-[#143D32] text-[#F3C74D] shadow-xs'
                    : 'bg-white border-[#EAE5D9] text-[#143D32] hover:bg-[#EEF4EE]/60'
                    }`}
                >
                  <span className="block text-[11px] font-bold leading-tight">
                    {day.shortLabel}
                  </span>
                  <span
                    className={`block text-[10px] leading-tight mt-0.5 ${isSelected ? 'text-[#DCE6DF]' : 'text-charcoal-muted'
                      }`}
                  >
                    {day.dayName.slice(0, 3)}
                    {allDone ? ' ✓' : ''}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sequential Line-by-Line List: Warm Up OR Selected Day */}
        {selectedDayNumber === 0 ? (
          <>
            <div className="divide-y divide-[#F0EAE0]">
              {warmUpPlan.map((item, index) => {
                const rowKey = `0_${item.id}`;
                const isDone = isLineCompleted(0, item.id);

                return (
                  <div
                    key={rowKey}
                    className={`px-5 py-4.5 min-h-[116px] flex flex-col justify-center transition-colors ${isDone ? 'bg-[#F4FAF5]' : 'hover:bg-[#FCFBF8]'
                      }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                      <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                        <span
                          className={`w-8 h-8 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${isDone
                            ? 'bg-emerald-600 text-white'
                            : 'bg-[#143D32] text-[#F3C74D]'
                            }`}
                        >
                          {String(index + 1).padStart(2, '0')}
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            setPreviewPhoto({
                              title: item.sanskritName,
                              subtitle: `${item.area} — ${item.englishName}`,
                              imageUrl: item.imageUrl,
                            })
                          }
                          className="relative w-28 h-20 sm:w-32 sm:h-24 rounded-xl overflow-hidden border border-[#E6DCC6] shadow-2xs shrink-0 cursor-pointer group focus:outline-none"
                          title={`View ${item.sanskritName} photo`}
                        >
                          <img
                            src={item.imageUrl}
                            alt={`${item.sanskritName} (${item.englishName})`}
                            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                          />
                        </button>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#FEF6E6] text-[#9E7124] border border-[#EBDDBB]">
                              {item.area}
                            </span>
                            <span className="font-serif font-bold text-base text-[#143D32]">
                              {item.sanskritName}
                            </span>
                            <span className="text-xs sm:text-sm text-charcoal-muted">
                              — {item.englishName}
                            </span>
                          </div>
                          <p className="text-xs sm:text-[13px] text-charcoal mt-1 leading-relaxed">
                            {item.benefit}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pl-10 sm:pl-0 shrink-0">
                        <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#FAF6EC] text-[#9E7124] border border-[#EBDDBB]">
                          {item.durationLabel}
                        </span>
                        <BenefitButton
                          title={item.sanskritName}
                          onClick={() =>
                            setActiveBenefit({
                              title: item.sanskritName,
                              subtitle: item.englishName,
                              category: item.area,
                              imageUrl: item.imageUrl,
                              benefits: item.benefits,
                            })
                          }
                        />
                        <ViewVideoButton
                          title={item.sanskritName}
                          onClick={() =>
                            setActiveVideo({
                              id: item.id,
                              title: item.sanskritName,
                              subtitle: `${item.area} — ${item.englishName}`,
                              steps: item.steps,
                              breathCue: item.breathCue,
                              caution: item.caution,
                            })
                          }
                        />
                        <button
                          type="button"
                          onClick={() => toggleLineCompleted(0, item.id)}
                          className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${isDone
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-white text-charcoal-muted border-[#EAE5D9] hover:border-emerald-500 hover:text-emerald-700'
                            }`}
                          title={isDone ? 'Completed' : 'Mark as completed'}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="px-5 py-2.5 bg-[#FAF8F5] border-t border-[#EAE5D9] text-[11px] text-charcoal flex flex-wrap items-center justify-between gap-2">
              <span>
                <strong className="text-[#143D32]">Warm-Up Complete?</strong> Always finish Neck, Shoulder &amp; Arm, Waist &amp; Spine, Hip &amp; Leg, and Full Body prep before starting Monday.
              </span>
              <button
                type="button"
                onClick={() => setSelectedDayNumber(1)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#143D32] hover:bg-[#1B4B3D] text-[#F3C74D] font-bold text-[11px] cursor-pointer"
              >
                <span>Start Day 1 (Mon)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="divide-y divide-[#F0EAE0]">
              {activeDayPlan.sequence ? (
                activeDayPlan.sequence.map((step, index) =>
                  step.kind === 'pose'
                    ? renderAsanaRow(step.pose, index)
                    : renderPranayamaRow(step.pranayama, index)
                )
              ) : (
                <>
                  {activeDayPlan.poses.map((pose, index) => renderAsanaRow(pose, index))}
                  {activeDayPranayamas.map((pranayama, pIndex) =>
                    renderPranayamaRow(pranayama, activeDayPlan.poses.length + pIndex)
                  )}
                  {activeDayClosingPoses.map((pose, cIndex) =>
                    renderAsanaRow(
                      pose,
                      activeDayPlan.poses.length + activeDayPranayamas.length + cIndex
                    )
                  )}
                </>
              )}
            </div>

            {/* Compact Daily Surya & Condition Pacing Footer */}
            <div className="px-5 py-2.5 bg-[#FAF8F5] border-t border-[#EAE5D9] text-[11px] text-charcoal flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
              <span>
                <strong className="text-[#143D32]">{activeDayPlan.shortLabel} Surya Pacing:</strong>{' '}
                {activeDayPlan.suryaGuidance}
              </span>
              <span className="text-charcoal-muted shrink-0">
                <strong className="text-[#143D32]">{selectedDisease.label}:</strong>{' '}
                {selectedDisease.suryaNote}
              </span>
            </div>
          </>
        )}
      </div>

      {/* PHOTO LIGHTBOX MODAL */}
      {
        previewPhoto && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4"
            onClick={() => setPreviewPhoto(null)}
          >
            <div
              className="bg-white rounded-3xl max-w-lg w-full overflow-hidden border border-[#E5DEC9] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 py-3.5 bg-[#FAF8F5] border-b border-[#EAE5D9] flex items-center justify-between">
                <div>
                  <h3 className="font-serif font-bold text-base text-[#143D32]">
                    {previewPhoto.title}
                  </h3>
                  <p className="text-xs text-charcoal-muted">{previewPhoto.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewPhoto(null)}
                  className="w-8 h-8 rounded-full bg-white hover:bg-[#EFE9DA] border border-[#EAE5D9] flex items-center justify-center text-[#143D32] cursor-pointer"
                  aria-label="Close photo preview"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <img
                src={previewPhoto.imageUrl}
                alt={`${previewPhoto.title} (${previewPhoto.subtitle})`}
                onError={(e) => {
                  if (
                    previewPhoto.fallbackImageUrl &&
                    !e.currentTarget.src.endsWith(previewPhoto.fallbackImageUrl)
                  ) {
                    e.currentTarget.src = previewPhoto.fallbackImageUrl;
                  }
                }}
                className="w-full max-h-[65vh] object-contain bg-[#FAF8F5]"
              />
            </div>
          </div>
        )
      }

      {/* GUIDED VIDEO TUTORIAL MODAL */}
      {
        activeVideo && (() => {
          const embedUrl = getYogaVideoEmbedUrl(activeVideo.id);
          const watchUrl = getYogaVideoWatchUrl(
            activeVideo.id,
            `${activeVideo.title} ${activeVideo.subtitle} yoga tutorial`
          );
          return (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4"
              onClick={() => setActiveVideo(null)}
            >
              <div
                className="bg-white rounded-3xl max-w-3xl w-full overflow-hidden border border-[#E5DEC9] shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="px-5 py-4 bg-gradient-to-r from-[#143D32] to-[#1A4B3E] text-white flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F3C74D]/20 border border-[#F3C74D]/40 text-[#F3C74D] text-[10px] font-bold uppercase tracking-wider">
                        <Play className="w-2.5 h-2.5 fill-current" />
                        Guided Practice
                      </span>
                    </div>
                    <h3 className="font-serif font-bold text-base sm:text-lg text-white truncate mt-1">
                      {activeVideo.title}
                    </h3>
                    <p className="text-xs text-[#D7E4DC] truncate">
                      {activeVideo.subtitle}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={watchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F3C74D] hover:bg-[#F7D56E] text-[#143D32] text-[11px] font-bold shadow-xs transition-colors"
                    >
                      <span>Watch on YouTube</span>
                      <ArrowRight className="w-3 h-3" />
                    </a>
                    <button
                      type="button"
                      onClick={() => setActiveVideo(null)}
                      className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 flex items-center justify-center text-white cursor-pointer transition-colors"
                      aria-label="Close video player"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {embedUrl && (
                  <div className="relative w-full aspect-video bg-black">
                    <iframe
                      key={activeVideo.id}
                      src={embedUrl}
                      title={`${activeVideo.title} guided yoga video`}
                      className="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                    />
                  </div>
                )}

                <div className="p-4 sm:p-5 bg-gradient-to-b from-[#FAF7EF] to-[#F4EFE2] border-t border-[#E6DCC6] space-y-3.5 max-h-[34vh] overflow-y-auto">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-bold text-[#143D32] uppercase tracking-wider text-[11px]">
                      <Sparkles className="w-3.5 h-3.5 text-[#C89438]" />
                      Follow Step-by-Step
                    </span>
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#143D32]/10 text-[#143D32] border border-[#143D32]/15">
                      {activeVideo.steps.length} {activeVideo.steps.length === 1 ? 'Step' : 'Steps'}
                    </span>
                  </div>

                  <ol className="space-y-2">
                    {activeVideo.steps.map((step, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-3 bg-white/95 rounded-xl border border-[#E6DCC6] px-3.5 py-2.5 shadow-2xs"
                      >
                        <span className="w-6 h-6 rounded-full bg-[#143D32] text-[#F3C74D] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="text-xs sm:text-[13px] text-charcoal leading-relaxed">
                          {step}
                        </span>
                      </li>
                    ))}
                  </ol>

                  <PracticeCallouts
                    breathCue={activeVideo.breathCue}
                    caution={activeVideo.caution}
                  />
                </div>
              </div>
            </div>
          );
        })()
      }

      {/* THERAPEUTIC BENEFIT MODAL */}
      {activeBenefit && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4"
          onClick={() => setActiveBenefit(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden border border-[#DFD2B8] shadow-[0_24px_60px_rgba(12,38,28,0.45)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Unified Luxury Emerald Header with Framed Photo */}
            <div className="relative overflow-hidden px-6 py-5 bg-gradient-to-br from-[#0F2A1E] via-[#143D32] to-[#1D5241] text-white">
              <div className="pointer-events-none absolute -top-10 -right-10 w-44 h-44 rounded-full bg-[#F3C74D]/15 blur-2xl" />
              <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-4">
                <img
                  src={activeBenefit.imageUrl}
                  alt={activeBenefit.title}
                  className="w-full sm:w-36 h-36 sm:h-28 rounded-2xl object-cover ring-2 ring-[#F3C74D]/55 shadow-lg shrink-0"
                />
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5 pr-9">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F3C74D]/20 border border-[#F3C74D]/45 text-[#F3C74D] text-[10px] font-bold uppercase tracking-wider">
                      <Sparkles className="w-2.5 h-2.5" />
                      Therapeutic Benefits
                    </span>
                    <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-white/15 text-[#E8F1EC]">
                      {activeBenefit.category}
                    </span>
                  </div>
                  <h3 className="font-serif font-bold text-lg sm:text-xl text-white leading-snug truncate">
                    {activeBenefit.title}
                  </h3>
                  <p className="text-xs sm:text-[13px] text-[#DCE8E1] truncate">
                    {activeBenefit.subtitle}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {activeBenefit.doshas && activeBenefit.doshas.length > 0 ? (
                      activeBenefit.doshas.map((d) => (
                        <span
                          key={d}
                          className="text-[9.5px] font-bold uppercase px-2 py-0.5 rounded-full bg-white/12 text-[#F3C74D] border border-white/15"
                        >
                          {d}
                        </span>
                      ))
                    ) : (
                      <span className="text-[9.5px] font-bold uppercase px-2 py-0.5 rounded-full bg-white/12 text-[#F3C74D] border border-white/15">
                        {primaryDosha} Prakriti Safe
                      </span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveBenefit(null)}
                  className="absolute top-0 right-0 w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 flex items-center justify-center text-white cursor-pointer transition-colors"
                  aria-label="Close benefit details"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Clean Structured Benefits Body */}
            <div className="p-5 sm:p-6 bg-gradient-to-b from-[#FCF9F2] to-[#F3ECDD] space-y-3.5 max-h-[65vh] overflow-y-auto">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#143D32]">
                  <Sparkles className="w-3.5 h-3.5 text-[#C89438]" />
                  Key Healing Benefits
                </span>
                <span className="text-[10.5px] font-bold px-2.5 py-0.5 rounded-full bg-[#143D32] text-[#F3C74D]">
                  {activeBenefit.benefits.length}{' '}
                  {activeBenefit.benefits.length === 1 ? 'Benefit' : 'Benefits'}
                </span>
              </div>

              <ul
                className={`grid gap-3 ${
                  activeBenefit.benefits.length % 2 === 0 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
                }`}
              >
                {activeBenefit.benefits.map((benefit, idx) => (
                  <li
                    key={idx}
                    className="group flex items-start gap-3.5 bg-white rounded-2xl border border-[#E5DAC2] p-4 shadow-[0_2px_10px_rgba(20,61,50,0.04)] hover:border-[#C8A866] hover:shadow-[0_6px_18px_rgba(20,61,50,0.08)] transition-all"
                  >
                    <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[#143D32] to-[#1D5241] text-[#F3C74D] ring-2 ring-[#F3C74D]/35 text-[10.5px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-xs sm:text-[13px] text-[#2A332E] leading-relaxed">
                      {benefit}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Clean Footer Bar */}
            <div className="px-6 py-3 bg-[#EFE7D6]/75 border-t border-[#E5DAC2] flex items-center justify-between gap-3">
              <span className="text-[11px] font-medium text-[#5A665F]">
                Calibrated for <strong className="text-[#143D32]">{selectedDisease.label}</strong>
              </span>
              <button
                type="button"
                onClick={() => setActiveBenefit(null)}
                className="px-5 py-1.5 rounded-full bg-[#143D32] hover:bg-[#1B4B3D] text-[#F3C74D] font-bold text-xs cursor-pointer transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
