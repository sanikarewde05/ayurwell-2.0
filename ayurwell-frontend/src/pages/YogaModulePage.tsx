import React, { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import { axiosClient } from '../api/axiosClient';
import {
  YOGA_DISEASE_OPTIONS,
  PRANAYAMA_LIST,
  SURYA_STEPS,
  DOSHA_PRACTICE_PROFILES,
  matchYogaDiseaseId,
  getCuratedPosesForDoshaAndDisease,
  type DoshaKey,
  type YogaPose,
  type PranayamaTechnique,
} from '../data/yogaTherapeuticData';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Clock,
  Droplets,
  Flame,
  Flower2,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  Sun,
  Timer,
  Wind,
} from 'lucide-react';

type ActiveModuleTab = 'ASANAS' | 'PRANAYAMA' | 'SURYA';
type ConditionGroupFilter = 'ALL' | 'METABOLIC_ENDOCRINE' | 'HEART_GUT' | 'WOMENS';

export const YogaModulePage: React.FC = () => {
  const { result: doshaResult } = useSelector((state: RootState) => state.dosha);
  const { profile } = useSelector((state: RootState) => state.auth);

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

  const [assessedPrakriti, setAssessedPrakriti] = useState<{
    primaryPrakriti?: string;
    secondaryPrakriti?: string;
  } | null>(null);

  useEffect(() => {
    if (isRetakeActive) return;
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
  }, [isRetakeActive]);

  const rawPrimaryDosha = isRetakeActive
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
    if (isRetakeActive) return null;
    const raw =
      doshaResult?.secondaryPrakriti ||
      assessedPrakriti?.secondaryPrakriti ||
      localSavedPrakriti?.secondaryPrakriti ||
      null;
    if (!raw) return null;
    const upper = String(raw).toUpperCase();
    if (upper === primaryDosha || upper === 'TRIDOSHA' || upper === 'NONE') return null;
    return upper;
  }, [isRetakeActive, doshaResult, assessedPrakriti, localSavedPrakriti, primaryDosha]);

  const doshaMeta = DOSHA_PRACTICE_PROFILES[primaryDosha];

  // Step 2: Disease / Condition Selection (pre-seeded from user profile if present)
  const [selectedDiseaseId, setSelectedDiseaseId] = useState<string>(() =>
    matchYogaDiseaseId(profile?.targetDiseaseCondition)
  );
  const [conditionGroup, setConditionGroup] = useState<ConditionGroupFilter>('ALL');
  const [showAllSafePoses, setShowAllSafePoses] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<ActiveModuleTab>('ASANAS');

  const selectedDisease = useMemo(
    () =>
      YOGA_DISEASE_OPTIONS.find((d) => d.id === selectedDiseaseId) || YOGA_DISEASE_OPTIONS[0],
    [selectedDiseaseId]
  );

  const visibleDiseaseOptions = useMemo(() => {
    if (conditionGroup === 'ALL') return YOGA_DISEASE_OPTIONS;
    if (conditionGroup === 'METABOLIC_ENDOCRINE') {
      return YOGA_DISEASE_OPTIONS.filter((d) =>
        ['Constitutional', 'Metabolic', 'Endocrine', 'Hematology'].includes(d.category)
      );
    }
    if (conditionGroup === 'HEART_GUT') {
      return YOGA_DISEASE_OPTIONS.filter((d) =>
        ['Cardiovascular', 'Gastrointestinal'].includes(d.category)
      );
    }
    return YOGA_DISEASE_OPTIONS.filter((d) => d.category === "Women's Health");
  }, [conditionGroup]);

  const curatedPoses = useMemo(() => {
    const ordered = getCuratedPosesForDoshaAndDisease(
      primaryDosha,
      secondaryDosha,
      selectedDisease.id
    );
    if (showAllSafePoses) return ordered;
    const matched = ordered.filter((p) => p.conditions.includes(selectedDisease.id));
    return matched.length > 0 ? matched : ordered;
  }, [primaryDosha, secondaryDosha, selectedDisease.id, showAllSafePoses]);

  // Daily Asana Completion Tracker
  const todayKey = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const storageKey = `ayurwell_yoga_completed_${todayKey}`;

  const [completedPoseIds, setCompletedPoseIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(completedPoseIds));
    } catch {
      // ignore storage errors
    }
  }, [completedPoseIds, storageKey]);

  const toggleCompleted = (poseId: string) => {
    setCompletedPoseIds((prev) =>
      prev.includes(poseId) ? prev.filter((id) => id !== poseId) : [...prev, poseId]
    );
  };

  // Pose Hold Countdown Timer
  const [activePose, setActivePose] = useState<YogaPose | null>(null);
  const [poseSecondsLeft, setPoseSecondsLeft] = useState<number>(60);
  const [poseTimerRunning, setPoseTimerRunning] = useState<boolean>(false);

  useEffect(() => {
    if (!poseTimerRunning || !activePose) return;
    const timer = window.setInterval(() => {
      setPoseSecondsLeft((prev) => {
        if (prev <= 1) {
          setPoseTimerRunning(false);
          setCompletedPoseIds((done) =>
            done.includes(activePose.id) ? done : [...done, activePose.id]
          );
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [poseTimerRunning, activePose]);

  // Interactive Pranayama Coach (auto-syncs to disease + dosha when disease changes)
  const [selectedPranayama, setSelectedPranayama] = useState<PranayamaTechnique>(() => {
    const rec = PRANAYAMA_LIST.find((p) => p.id === selectedDisease.recommendedPranayamaId);
    if (rec) return rec;
    if (primaryDosha === 'PITTA') return PRANAYAMA_LIST[1];
    if (primaryDosha === 'KAPHA') return PRANAYAMA_LIST[3];
    return PRANAYAMA_LIST[0];
  });
  const [breathRunning, setBreathRunning] = useState<boolean>(false);
  const [breathPhase, setBreathPhase] = useState<'INHALE' | 'HOLD' | 'EXHALE'>('INHALE');
  const [phaseSecondsLeft, setPhaseSecondsLeft] = useState<number>(selectedPranayama.inhaleSec);
  const [cyclesCompleted, setCyclesCompleted] = useState<number>(0);

  const selectTechnique = (tech: PranayamaTechnique) => {
    setSelectedPranayama(tech);
    setBreathRunning(false);
    setBreathPhase('INHALE');
    setPhaseSecondsLeft(tech.inhaleSec);
    setCyclesCompleted(0);
  };

  const handleSelectDisease = (diseaseId: string) => {
    setSelectedDiseaseId(diseaseId);
    setActivePose(null);
    setPoseTimerRunning(false);
  };

  useEffect(() => {
    const meta = YOGA_DISEASE_OPTIONS.find((d) => d.id === selectedDiseaseId);
    if (!meta) return;
    const preferredBreathId =
      selectedDiseaseId === 'General Dosha Balance' && primaryDosha === 'PITTA'
        ? 'shitali'
        : selectedDiseaseId === 'General Dosha Balance' && primaryDosha === 'KAPHA'
        ? 'ujjayi'
        : meta.recommendedPranayamaId;
    const tech = PRANAYAMA_LIST.find((p) => p.id === preferredBreathId);
    if (tech) {
      selectTechnique(tech);
    }
  }, [selectedDiseaseId, primaryDosha]);

  useEffect(() => {
    if (!breathRunning) return;
    const timer = window.setInterval(() => {
      setPhaseSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;

        if (breathPhase === 'INHALE') {
          if (selectedPranayama.holdSec > 0) {
            setBreathPhase('HOLD');
            return selectedPranayama.holdSec;
          }
          setBreathPhase('EXHALE');
          return selectedPranayama.exhaleSec;
        }
        if (breathPhase === 'HOLD') {
          setBreathPhase('EXHALE');
          return selectedPranayama.exhaleSec;
        }
        setBreathPhase('INHALE');
        setCyclesCompleted((c) => c + 1);
        return selectedPranayama.inhaleSec;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [breathRunning, breathPhase, selectedPranayama]);

  const renderDoshaBadgeIcon = (dosha: DoshaKey) => {
    if (dosha === 'PITTA') return <Flame className="w-3.5 h-3.5 text-[#F3C74D]" />;
    if (dosha === 'VATA') return <Wind className="w-3.5 h-3.5 text-[#A7D7C5]" />;
    if (dosha === 'KAPHA') return <Droplets className="w-3.5 h-3.5 text-[#9ED2E6]" />;
    return <Sparkles className="w-3.5 h-3.5 text-[#F3C74D]" />;
  };

  return (
    <div className="space-y-7 pb-16 max-w-6xl mx-auto">
      {/* 1. LUXURY SANCTUARY HERO BANNER (STEP 1: ASSESSED USER DOSHA) */}
      <div className="relative overflow-hidden rounded-[2rem] bg-[#123426] text-white shadow-2xl border border-[#DFB45E]/40">
        <div className="absolute inset-0">
          <img
            src="/images/yoga_sanctuary_banner.jpg"
            alt="Ayurvedic Yoga Sanctuary"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = '/images/meditating_yogi_hd.png';
            }}
            className="w-full h-full object-cover opacity-35 pointer-events-none select-none"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0F2C20]/95 via-[#143D32]/90 to-[#143D32]/65" />
        </div>

        <div className="relative z-10 p-6 sm:p-8 lg:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-[#DFB45E]/50 text-xs text-[#F3D78A]">
              <Flower2 className="w-3.5 h-3.5 text-[#F3C74D]" />
              <span className="font-semibold tracking-wide">
                Step 1: Prakriti Detected • Step 2: Select Health Condition
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-white leading-tight">
              Therapeutic Yoga for{' '}
              <span className="text-[#E8C576]">
                {hasAssessment
                  ? `${primaryDosha}${secondaryDosha ? ` & ${secondaryDosha}` : ''}`
                  : 'Your Constitution'}
              </span>
            </h1>

            <p className="text-xs sm:text-sm text-[#DCE7DC] leading-relaxed">
              {doshaMeta.guidance}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <span className="inline-flex items-center gap-1.5 bg-[#0E281C]/90 border border-[#DFB45E]/40 px-3 py-1.5 rounded-xl text-xs font-bold text-white">
                {renderDoshaBadgeIcon(primaryDosha)}
                <span>
                  {hasAssessment ? `Assessment Dosha: ${primaryDosha}` : 'Default: Tridosha'}
                  {secondaryDosha ? ` + ${secondaryDosha}` : ''}
                </span>
              </span>

              <span className="inline-flex items-center gap-1.5 bg-[#0E281C]/90 border border-white/15 px-3 py-1.5 rounded-xl text-xs font-medium text-[#E8F0EC]">
                <Clock className="w-3.5 h-3.5 text-[#F3C74D]" />
                <span>{doshaMeta.durationLabel}</span>
              </span>

              <span className="inline-flex items-center gap-1.5 bg-[#0E281C]/90 border border-white/15 px-3 py-1.5 rounded-xl text-xs font-medium text-[#E8F0EC]">
                <Sun className="w-3.5 h-3.5 text-[#F3C74D]" />
                <span>{doshaMeta.sessionWindow}</span>
              </span>

              {!hasAssessment && (
                <button
                  type="button"
                  onClick={() =>
                    window.dispatchEvent(new CustomEvent('navigate-tab', { detail: 'dosha' }))
                  }
                  className="inline-flex items-center gap-1.5 bg-[#DFB45E] hover:bg-[#E9C476] text-[#143D32] px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm"
                >
                  <span>Take Prakriti Assessment</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Right Daily Practice Progress Card */}
          <div className="bg-[#0F2C20]/85 backdrop-blur-md border border-[#DFB45E]/35 rounded-2xl p-5 min-w-[240px] shadow-xl space-y-3 shrink-0">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-widest font-bold text-[#F3C74D]">
                Today&apos;s Sadhana
              </span>
              <Activity className="w-4 h-4 text-[#A7D7C5]" />
            </div>
            <div>
              <span className="text-3xl font-serif font-bold text-white">
                {completedPoseIds.length}
              </span>
              <span className="text-xs text-[#B8CCC1] ml-1.5">
                / {curatedPoses.length} Matched Poses
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#DFB45E] to-[#87A96B] transition-all duration-500"
                style={{
                  width: `${Math.min(
                    100,
                    Math.round((completedPoseIds.length / Math.max(1, curatedPoses.length)) * 100)
                  )}%`,
                }}
              />
            </div>
            <span className="block text-[11px] text-[#DCE7DC]/90">
              Active Focus: <strong className="text-[#F3D78A]">{selectedDisease.label}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* 2. STEP 2: SELECT DISEASE / HEALTH CONDITION (ALL SYSTEM DISEASES INCLUDED) */}
      <div className="bg-white rounded-3xl border border-[#EAE5D9] p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[#EAE5D9] pb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-[#EEF4EE] text-[#143D32] flex items-center justify-center shrink-0">
              <Stethoscope className="w-5 h-5 text-[#2D734E]" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#9E7124] block">
                Step 2 • Clinical Personalization
              </span>
              <h2 className="text-lg sm:text-xl font-serif font-bold text-[#143D32]">
                Select Health Condition or Wellness Focus
              </h2>
            </div>
          </div>

          {/* Condition Group Filter */}
          <div className="flex flex-wrap gap-1.5 bg-[#FAF8F5] p-1 rounded-2xl border border-[#E6DFCE]">
            {[
              { id: 'ALL' as ConditionGroupFilter, label: `All (${YOGA_DISEASE_OPTIONS.length})` },
              { id: 'METABOLIC_ENDOCRINE' as ConditionGroupFilter, label: 'Metabolic & Endocrine' },
              { id: 'HEART_GUT' as ConditionGroupFilter, label: 'Heart & Digestive' },
              { id: 'WOMENS' as ConditionGroupFilter, label: "Women's Health" },
            ].map((grp) => {
              const active = conditionGroup === grp.id;
              return (
                <button
                  key={grp.id}
                  type="button"
                  onClick={() => setConditionGroup(grp.id)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#143D32] text-[#F3C74D] shadow-2xs'
                      : 'text-charcoal hover:bg-white'
                  }`}
                >
                  {grp.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* All System Diseases Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {visibleDiseaseOptions.map((disease) => {
            const isSelected = selectedDisease.id === disease.id;
            return (
              <button
                key={disease.id}
                type="button"
                onClick={() => handleSelectDisease(disease.id)}
                className={`text-left p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                  isSelected
                    ? 'bg-gradient-to-br from-[#143D32] to-[#1D4E40] text-white border-[#DFB45E]/60 shadow-md ring-2 ring-[#DFB45E]/25'
                    : 'bg-[#FAF8F5] text-charcoal border-[#EAE5D9] hover:border-[#143D32]/40 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[9.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                      isSelected
                        ? 'bg-[#DFB45E]/20 text-[#F3C74D]'
                        : 'bg-[#EEF4EE] text-[#143D32]'
                    }`}
                  >
                    {disease.category}
                  </span>
                  {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-[#F3C74D] shrink-0" />}
                </div>
                <span
                  className={`text-xs sm:text-sm font-serif font-bold leading-snug ${
                    isSelected ? 'text-white' : 'text-[#143D32]'
                  }`}
                >
                  {disease.label}
                </span>
                <span
                  className={`text-[10.5px] line-clamp-1 ${
                    isSelected ? 'text-[#DCE7DC]' : 'text-charcoal-muted'
                  }`}
                >
                  {disease.clinicalFocus}
                </span>
              </button>
            );
          })}
        </div>

        {/* Combined Dosha × Disease Clinical Protocol Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-1">
          <div className="bg-[#EEF4EE]/75 border border-[#CFE0D0] rounded-2xl p-4 space-y-1">
            <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#143D32] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#C89438]" />
              <span>
                {primaryDosha}
                {secondaryDosha ? ` + ${secondaryDosha}` : ''} × {selectedDisease.label} Protocol
              </span>
            </span>
            <p className="text-xs text-charcoal leading-relaxed">
              {selectedDisease.doshaSynergyNote}
            </p>
          </div>

          <div className="bg-[#FFF8F5] border border-[#F3DFD6] rounded-2xl p-4 space-y-1">
            <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#9E3A1E] flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-[#C85A32]" />
              <span>Safety &amp; Contraindication Filter Active</span>
            </span>
            <p className="text-xs text-[#6B2E1E] leading-relaxed">{selectedDisease.avoidNote}</p>
          </div>
        </div>
      </div>

      {/* 3. MODULE NAVIGATION TABS */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl p-2 border border-[#EAE5D9] shadow-2xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'ASANAS' as ActiveModuleTab, label: 'Dosha & Disease Asanas', icon: Flower2 },
            { id: 'PRANAYAMA' as ActiveModuleTab, label: 'Guided Pranayama Timer', icon: Wind },
            { id: 'SURYA' as ActiveModuleTab, label: 'Surya Namaskar (12 Steps)', icon: Sun },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center space-x-2 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#143D32] text-[#F3C74D] shadow-sm'
                    : 'text-charcoal hover:bg-[#FAF8F5] hover:text-[#143D32]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {activeTab === 'ASANAS' && (
          <div className="flex items-center gap-2 px-2">
            <span className="text-[11px] font-semibold text-charcoal-muted">
              Showing {curatedPoses.length} safe poses for {selectedDisease.label}
            </span>
            <button
              type="button"
              onClick={() => setShowAllSafePoses((v) => !v)}
              className="px-3 py-1 rounded-full text-[11px] font-bold border border-[#DFD5BC] bg-[#FAF8F5] hover:bg-[#EEF4EE] text-[#143D32] transition-colors cursor-pointer"
            >
              {showAllSafePoses ? 'Show Matched Only' : 'Show All Safe Poses'}
            </button>
          </div>
        )}
      </div>

      {/* 4A. TAB 1 — CURATED ASANA LIBRARY & POSE TIMER */}
      {activeTab === 'ASANAS' && (
        <div className="space-y-6">
          {activePose && (
            <div className="bg-gradient-to-r from-[#143D32] via-[#1B4B3D] to-[#143D32] text-white rounded-2xl p-5 border border-[#DFB45E]/40 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#F3C74D]">
                  Active Pose Timer
                </span>
                <h3 className="text-lg font-serif font-bold">
                  {activePose.sanskritName} ({activePose.englishName})
                </h3>
                <p className="text-xs text-[#DCE7DC]">{activePose.breathCue}</p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="px-4 py-2 rounded-xl bg-black/30 border border-[#DFB45E]/40 font-mono text-2xl font-bold text-[#F3C74D]">
                  {Math.floor(poseSecondsLeft / 60)}:{String(poseSecondsLeft % 60).padStart(2, '0')}
                </div>
                <button
                  type="button"
                  onClick={() => setPoseTimerRunning((r) => !r)}
                  className="px-4 py-2.5 rounded-xl bg-[#DFB45E] hover:bg-[#E9C476] text-[#143D32] font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  {poseTimerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{poseTimerRunning ? 'Pause' : 'Start'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPoseTimerRunning(false);
                    setPoseSecondsLeft(activePose.durationSeconds);
                  }}
                  className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                  title="Reset pose timer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {curatedPoses.map((pose) => {
              const isDone = completedPoseIds.includes(pose.id);
              const isCurrentTimer = activePose?.id === pose.id;
              const matchesCondition = pose.conditions.includes(selectedDisease.id);
              const matchesDosha =
                pose.doshas.includes(primaryDosha) ||
                (secondaryDosha ? pose.doshas.includes(secondaryDosha as DoshaKey) : false);

              return (
                <div
                  key={pose.id}
                  className={`bg-white rounded-3xl border p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 ${
                    isDone
                      ? 'border-emerald-400 bg-gradient-to-br from-white to-[#F2F9F4]'
                      : matchesCondition && matchesDosha
                      ? 'border-[#DFB45E]/70 hover:border-[#C89438]'
                      : 'border-[#EAE5D9] hover:border-[#DFB45E]/70'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                          {matchesCondition && (
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#143D32] text-[#F3C74D]">
                              {matchesDosha ? `Ideal • ${primaryDosha}` : selectedDisease.label}
                            </span>
                          )}
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#EEF4EE] text-[#143D32] border border-[#D4E4D4]">
                            {pose.category}
                          </span>
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#FEF6E6] text-[#9E7124] border border-[#ECD6AA]">
                            {pose.durationSeconds}s Hold • {pose.level}
                          </span>
                        </div>
                        <h3 className="text-lg font-serif font-bold text-[#143D32]">
                          {pose.sanskritName}
                        </h3>
                        <span className="text-xs font-medium text-charcoal-muted">
                          {pose.englishName}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleCompleted(pose.id)}
                        className={`p-2 rounded-xl border transition-all cursor-pointer shrink-0 ${
                          isDone
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-[#FAF8F5] text-charcoal-muted border-[#EAE5D9] hover:border-emerald-500 hover:text-emerald-700'
                        }`}
                        title={isDone ? 'Completed today' : 'Mark pose as practiced'}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="bg-[#FAF8F5] rounded-2xl p-3.5 border border-[#EAE5D9] space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#143D32] block">
                        Therapeutic Benefits
                      </span>
                      <ul className="text-xs text-charcoal space-y-1">
                        {pose.targetBenefits.map((b, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <Sparkles className="w-3 h-3 text-[#C89438] shrink-0 mt-0.5" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <ol className="text-xs text-charcoal-muted space-y-1 list-decimal list-inside">
                      {pose.steps.map((s, idx) => (
                        <li key={idx} className="leading-relaxed">
                          {s}
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="pt-3 border-t border-[#EAE5D9] space-y-3">
                    <div className="flex items-start gap-1.5 text-[11px] text-[#8E3219] bg-[#FFF8F5] border border-[#F3DFD6] rounded-xl px-3 py-2">
                      <ShieldAlert className="w-3.5 h-3.5 text-[#C85A32] shrink-0 mt-0.5" />
                      <span>{pose.caution}</span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1">
                        {pose.doshas.map((d) => (
                          <span
                            key={d}
                            className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                              d === primaryDosha || d === secondaryDosha
                                ? 'bg-[#EEF4EE] border-[#2D734E]/40 text-[#143D32]'
                                : 'bg-white border-[#E6DFCE] text-charcoal-muted'
                            }`}
                          >
                            {d}
                          </span>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setActivePose(pose);
                          setPoseSecondsLeft(pose.durationSeconds);
                          setPoseTimerRunning(true);
                        }}
                        className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                          isCurrentTimer
                            ? 'bg-[#C89438] text-[#143D32]'
                            : 'bg-[#143D32] hover:bg-[#1B4B3D] text-[#F3C74D]'
                        }`}
                      >
                        <Timer className="w-3.5 h-3.5" />
                        <span>{isCurrentTimer ? 'Timer Active' : 'Start Pose Timer'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4B. TAB 2 — INTERACTIVE GUIDED PRANAYAMA COACH */}
      {activeTab === 'PRANAYAMA' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-3">
            {PRANAYAMA_LIST.map((tech) => {
              const selected = selectedPranayama.id === tech.id;
              const isRecommended = selectedDisease.recommendedPranayamaId === tech.id;
              return (
                <button
                  key={tech.id}
                  type="button"
                  onClick={() => selectTechnique(tech)}
                  className={`w-full text-left p-5 rounded-2xl border transition-all cursor-pointer ${
                    selected
                      ? 'bg-[#143D32] text-white border-[#DFB45E]/60 shadow-lg'
                      : 'bg-white text-charcoal border-[#EAE5D9] hover:border-[#143D32]/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                          selected
                            ? 'bg-[#DFB45E]/20 text-[#F3C74D] border border-[#DFB45E]/40'
                            : 'bg-[#EEF4EE] text-[#143D32]'
                        }`}
                      >
                        {tech.doshaTag}
                      </span>
                      {isRecommended && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                          Recommended
                        </span>
                      )}
                    </div>
                    <span className={`text-[11px] font-mono ${selected ? 'text-[#DCE7DC]' : 'text-charcoal-muted'}`}>
                      {tech.inhaleSec}-{tech.holdSec}-{tech.exhaleSec}s
                    </span>
                  </div>
                  <h3 className={`text-base font-serif font-bold ${selected ? 'text-[#F3C74D]' : 'text-[#143D32]'}`}>
                    {tech.sanskritName}
                  </h3>
                  <p className={`text-xs mt-0.5 ${selected ? 'text-[#E8F0EC]' : 'text-charcoal-muted'}`}>
                    {tech.englishName}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7 bg-gradient-to-br from-[#FAF8F5] via-white to-[#EEF4EE]/60 border border-[#E0D9C5] rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAE5D9] pb-4">
              <div>
                <span className="text-[10px] uppercase tracking-widest font-bold text-[#9E7124]">
                  Guided Breath for {selectedDisease.label}
                </span>
                <h2 className="text-2xl font-serif font-bold text-[#143D32]">
                  {selectedPranayama.sanskritName} — {selectedPranayama.englishName}
                </h2>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#143D32] text-[#F3C74D] text-xs font-bold">
                Cycles: {cyclesCompleted} / {selectedPranayama.recommendedCycles}
              </span>
            </div>

            <div className="flex flex-col items-center justify-center py-4 space-y-5">
              <div
                className={`w-44 h-44 rounded-full flex flex-col items-center justify-center border-4 transition-all duration-700 shadow-lg ${
                  breathPhase === 'INHALE'
                    ? 'bg-[#EEF4EE] border-[#2D734E] scale-105'
                    : breathPhase === 'HOLD'
                    ? 'bg-[#FEF6E6] border-[#C89438] scale-105'
                    : 'bg-white border-[#143D32] scale-95'
                }`}
              >
                <span className="text-xs font-bold uppercase tracking-widest text-[#143D32]">
                  {breathPhase === 'INHALE' ? 'Inhale Smoothly' : breathPhase === 'HOLD' ? 'Gentle Hold' : 'Exhale Slowly'}
                </span>
                <span className="text-5xl font-serif font-bold text-[#143D32] mt-1">
                  {phaseSecondsLeft}s
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setBreathRunning((r) => !r)}
                  className="px-6 py-3 rounded-full bg-[#143D32] hover:bg-[#1B4B3D] text-[#F3C74D] font-bold text-xs sm:text-sm flex items-center gap-2 shadow-md cursor-pointer"
                >
                  {breathRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{breathRunning ? 'Pause Session' : 'Start Guided Breath'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => selectTechnique(selectedPranayama)}
                  className="px-4 py-3 rounded-full bg-white border border-[#EAE5D9] hover:bg-[#FAF8F5] text-[#143D32] font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-[#EAE5D9] space-y-2.5">
              <p className="text-xs text-charcoal leading-relaxed">
                <strong>Method:</strong> {selectedPranayama.instructions}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {selectedPranayama.bestFor.map((benefit, idx) => (
                  <span
                    key={idx}
                    className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#EEF4EE] text-[#143D32]"
                  >
                    ✓ {benefit}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4C. TAB 3 — SURYA NAMASKAR (12 STEPS) */}
      {activeTab === 'SURYA' && (
        <div className="space-y-5">
          <div className="bg-[#FAF8F5] border border-[#E5DEC9] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#9E7124]">
                Classical 12-Pose Sun Salutation
              </span>
              <h2 className="text-xl font-serif font-bold text-[#143D32]">
                {primaryDosha} × {selectedDisease.label} Pacing
              </h2>
              <p className="text-xs text-charcoal-muted">{doshaMeta.suryaRounds}</p>
              <p className="text-xs font-medium text-[#143D32]">{selectedDisease.suryaNote}</p>
            </div>
            <span className="px-4 py-2 rounded-xl bg-[#143D32] text-[#F3C74D] text-xs font-bold shrink-0">
              12 Synchronized Breaths / Round
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {SURYA_STEPS.map((item) => (
              <div
                key={item.step}
                className="bg-white rounded-2xl border border-[#EAE5D9] p-4 shadow-2xs hover:border-[#DFB45E] transition-all space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="w-7 h-7 rounded-full bg-[#143D32] text-[#F3C74D] text-xs font-bold flex items-center justify-center">
                    {item.step}
                  </span>
                  <span
                    className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                      item.breath === 'Inhale'
                        ? 'bg-[#EEF4EE] text-[#15803D]'
                        : item.breath === 'Hold'
                        ? 'bg-[#FEF6E6] text-[#9E7124]'
                        : 'bg-[#F3EFE6] text-[#143D32]'
                    }`}
                  >
                    {item.breath}
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-serif font-bold text-[#143D32]">{item.name}</h3>
                  <span className="text-xs text-charcoal-muted block">{item.english}</span>
                </div>
                <p className="text-[11px] text-charcoal pt-1 border-t border-[#F2ECE0]">
                  {item.focus}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
