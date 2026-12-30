import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../store';
import { setResult, clearDoshaState } from '../store/slices/doshaSlice';
import { setProfile } from '../store/slices/authSlice';
import { setCurrentPlan, clearDietState } from '../store/slices/dietSlice';
import { axiosClient } from '../api/axiosClient';
import type { DoshaAssessmentResult, DoshaType } from '../types';
import {
  AYUSH_30_PRAKRITI_QUESTIONS,
} from '../data/ayushPrakritiQuestions';
import {
  Sparkles,
  RotateCcw,
  Leaf,
  Shield,
  ArrowRight,
  AlertCircle,
  Loader2,
  ListFilter,
  Check,
  Flame,
  Wind,
  Droplets,
  UtensilsCrossed,
} from 'lucide-react';

interface PrakritiQuizPageProps {
  onComplete?: () => void;
  setActiveTab?: (tab: string) => void;
}

export const PrakritiQuizPage: React.FC<PrakritiQuizPageProps> = ({ onComplete, setActiveTab }) => {
  const dispatch = useDispatch();
  const { result } = useSelector((state: RootState) => state.dosha);
  const { profile } = useSelector((state: RootState) => state.auth);

  // Stored answers: questionId -> { value: string, dosha?: string }
  // For checkboxes, value is a comma-separated or array
  const [answers, setAnswers] = useState<Record<string, { value: string; dosha?: string }>>({});
  const [activeSection, setActiveSection] = useState<string>('All');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submitted, setSubmitted] = useState<boolean>(Boolean(result));
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [attemptedSubmit, setAttemptedSubmit] = useState<boolean>(false);
  const isRetakingRef = useRef<boolean>(false);

  // Extract distinct sections
  const sections = useMemo(() => {
    const list = Array.from(new Set(AYUSH_30_PRAKRITI_QUESTIONS.map((q) => q.section)));
    return ['All', ...list];
  }, []);

  // Filtered questions
  const displayedQuestions = useMemo(() => {
    if (activeSection === 'All') return AYUSH_30_PRAKRITI_QUESTIONS;
    return AYUSH_30_PRAKRITI_QUESTIONS.filter((q) => q.section === activeSection);
  }, [activeSection]);

  // Live count of Doshas
  const doshaCounts = useMemo(() => {
    let vata = 0;
    let pitta = 0;
    let kapha = 0;

    Object.values(answers).forEach((ans) => {
      if (ans.dosha === 'VATA') vata++;
      else if (ans.dosha === 'PITTA') pitta++;
      else if (ans.dosha === 'KAPHA') kapha++;
    });

    return { vata, pitta, kapha };
  }, [answers]);

  const totalQuestions = AYUSH_30_PRAKRITI_QUESTIONS.length;

  const unansweredQuestions = useMemo(() => {
    return AYUSH_30_PRAKRITI_QUESTIONS.filter((q) => !answers[q.id]?.value?.trim());
  }, [answers]);

  const totalAnswered = totalQuestions - unansweredQuestions.length;

  useEffect(() => {
    const isRetake = localStorage.getItem('ayurwell_retake_active') === 'true';
    if (!isRetake && !isRetakingRef.current && result) {
      setSubmitted(true);
    }
  }, [result]);

  useEffect(() => {
    const isRetake = localStorage.getItem('ayurwell_retake_active') === 'true';
    if (isRetake) {
      setSubmitted(false);
      setAnswers({});
      return;
    }

    if (result && !isRetakingRef.current) {
      setSubmitted(true);
    } else if (!isRetakingRef.current) {
      axiosClient.get('/dosha/latest')
        .then((res) => {
          if (res.data && !isRetakingRef.current && localStorage.getItem('ayurwell_retake_active') !== 'true') {
            dispatch(setResult(res.data));
            localStorage.setItem('ayurwell_latest_prakriti', JSON.stringify(res.data));
            setSubmitted(true);
          }
        })
        .catch(() => {});
    }
  }, []);

  const handleRadioSelect = (qId: string, value: string, dosha?: string) => {
    setErrorMsg('');
    setAnswers((prev) => ({
      ...prev,
      [qId]: { value, dosha: dosha || 'NONE' },
    }));
  };

  const handleCheckboxToggle = (qId: string, optValue: string, optDosha?: string) => {
    setErrorMsg('');
    setAnswers((prev) => {
      const current = prev[qId]?.value ? prev[qId].value.split(',').filter(Boolean) : [];
      let updated: string[];
      if (current.includes(optValue)) {
        updated = current.filter((v) => v !== optValue);
      } else {
        if (optValue === 'none') {
          updated = ['none'];
        } else {
          updated = [...current.filter((v) => v !== 'none'), optValue];
        }
      }

      if (updated.length === 0) {
        const next = { ...prev };
        delete next[qId];
        return next;
      }

      return {
        ...prev,
        [qId]: { value: updated.join(','), dosha: optDosha || 'NONE' },
      };
    });
  };

  const handleSelectChange = (qId: string, value: string, dosha?: string) => {
    setErrorMsg('');
    if (!value) {
      setAnswers((prev) => {
        const next = { ...prev };
        delete next[qId];
        return next;
      });
      return;
    }
    setAnswers((prev) => ({
      ...prev,
      [qId]: { value, dosha: dosha || 'NONE' },
    }));
  };

  const handleTextChange = (qId: string, value: string) => {
    setErrorMsg('');
    if (!value.trim()) {
      setAnswers((prev) => {
        const next = { ...prev };
        delete next[qId];
        return next;
      });
      return;
    }
    setAnswers((prev) => ({
      ...prev,
      [qId]: { value, dosha: 'NONE' },
    }));
  };

  const calculateResult = async () => {
    setErrorMsg('');

    // User must attend all 30 questions for the Dosha assessment
    if (unansweredQuestions.length > 0) {
      setAttemptedSubmit(true);
      const firstMissing = unansweredQuestions[0];
      setActiveSection('All');
      setErrorMsg(
        `Please attend all ${totalQuestions} questions for your Dosha assessment (${totalAnswered}/${totalQuestions} completed — ${unansweredQuestions.length} remaining, starting at Q${firstMissing.num}).`
      );
      window.setTimeout(() => {
        document.getElementById(`quiz-question-${firstMissing.id}`)?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }, 60);
      return;
    }

    setAttemptedSubmit(false);
    setSubmitting(true);

    // 1. Calculate classical CCRAS AyuSoft diagnosis directly from current responses
    const v = doshaCounts.vata;
    const p = doshaCounts.pitta;
    const k = doshaCounts.kapha;
    const primary: DoshaType = (v >= p && v >= k) ? 'VATA' : (p >= v && p >= k) ? 'PITTA' : 'KAPHA';
    const secondary: DoshaType = primary === 'VATA' ? (p >= k ? 'PITTA' : 'KAPHA') : primary === 'PITTA' ? (v >= k ? 'VATA' : 'KAPHA') : (p >= v ? 'PITTA' : 'VATA');
    const total = v + p + k || 1;
    const pPct = Math.round((p / total) * 100);
    const vPct = Math.round((v / total) * 100);
    const kPct = Math.max(0, 100 - pPct - vPct);

    const localResult: DoshaAssessmentResult = {
      vataScore: v,
      pittaScore: p,
      kaphaScore: k,
      primaryPrakriti: primary,
      secondaryPrakriti: secondary,
      description: `Your constitutional assessment according to CCRAS-AyuSoft standards indicates a dominant ${primary} Prakriti with secondary ${secondary} tendencies (${pPct}% Pitta, ${vPct}% Vata, ${kPct}% Kapha).`,
      dietaryRecommendations: primary === 'PITTA'
        ? ['Favor cooling, soothing, and moderately heavy foods (sweet, bitter, astringent tastes).', 'Incorporate fresh A2 Ghee, coconut water, cucumber, soaked almonds, and green leafy vegetables.']
        : primary === 'VATA'
        ? ['Favor warm, cooked, grounding, and unctuous foods (sweet, sour, salty tastes).', 'Consume warm soups, kitchari, sesame oil, root vegetables, and cooked grains.']
        : ['Favor light, warm, dry, and stimulating foods (bitter, pungent, astringent tastes).', 'Incorporate steamed greens, moong dal, ginger, black pepper, honey, and millets.'],
      lifestyleTips: primary === 'PITTA'
        ? ['Avoid eating during intense heat or anger.', 'Practice cooling Pranayama like Shitali or Sitkari.']
        : primary === 'VATA'
        ? ['Maintain strict regular meal timings without skipping meals.', 'Perform daily self-massage (Abhyanga) with warm sesame oil.']
        : ['Engage in vigorous morning exercise and avoid daytime sleeping.', 'Sip warm ginger tea throughout the day.'],
      herbsRecommended: primary === 'PITTA'
        ? ['Shatavari (Asparagus racemosus)', 'Amalaki / Amla (Emblica officinalis)']
        : primary === 'VATA'
        ? ['Ashwagandha (Withania somnifera)', 'Bala (Sida cordifolia)']
        : ['Trikatu (Ginger, Black Pepper, Long Pepper)', 'Guggulu (Commiphora mukul)'],
    };

    // Map to answers payload: qId -> dosha string
    const payloadAnswers: Record<string, string> = {};
    Object.entries(answers).forEach(([key, val]) => {
      if (val.dosha && val.dosha !== 'NONE') {
        payloadAnswers[key] = val.dosha;
      }
    });

    let assessmentData = localResult;

    try {
      const assessRes = await axiosClient.post('/dosha/assess', { answers: payloadAnswers });
      if (assessRes.data) {
        assessmentData = assessRes.data;
      }
    } catch (apiErr: any) {
      console.warn('Backend assess API fallback to local calculation:', apiErr);
      // Fallback is already initialized to localResult, never block the user
    }

    dispatch(setResult(assessmentData));
    localStorage.removeItem('ayurwell_retake_active');
    localStorage.setItem('ayurwell_latest_prakriti', JSON.stringify(assessmentData));

    if (profile) {
      const derivedAgni =
        assessmentData.primaryPrakriti === 'PITTA'
          ? 'TIKSHNA'
          : assessmentData.primaryPrakriti === 'VATA'
          ? 'VISHAMA'
          : assessmentData.primaryPrakriti === 'KAPHA'
          ? 'MANDA'
          : 'SAMA';
      dispatch(
        setProfile({
          ...profile,
          profileCompleted: true,
          primaryDosha: assessmentData.primaryPrakriti,
          digestiveFireAgni: derivedAgni,
        })
      );
    }

    // Automatically generate a personalized diet plan based on assessment
    try {
      const dietRes = await axiosClient.post('/diet/generate', {
        targetDisease: profile?.targetDiseaseCondition || 'None',
        season: 'VASANTA',
        maxDailyBudget: profile?.budgetPerDayInr || 200,
      });
      if (dietRes.data) {
        dispatch(setCurrentPlan(dietRes.data));
      }
    } catch (dietErr) {
      console.warn('Initial diet generation note:', dietErr);
    }

    setSubmitted(true);
    isRetakingRef.current = false;
    setErrorMsg('');
    setSubmitting(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRetake = () => {
    isRetakingRef.current = true;
    localStorage.setItem('ayurwell_retake_active', 'true');
    localStorage.removeItem('ayurwell_latest_prakriti');
    setSubmitted(false);
    setAnswers({});
    setAttemptedSubmit(false);
    setErrorMsg('');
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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16">
      
      {/* 1. LUXURIOUS AYURVEDIC HERO HEADER */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#143D32] via-[#1B4B3D] to-[#0D2A22] text-white p-6 sm:p-8 md:p-10 shadow-2xl border border-white/10">
        
        {/* Soft Ambient Radial Gold & Emerald Glows */}
        <div className="absolute -top-24 -right-24 w-80 h-80 bg-[#DFB45E]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-[#2D734E]/30 rounded-full blur-3xl pointer-events-none" />

        {/* Subtle Ayurvedic Lotus Mandala in Background */}
        <div className="absolute right-4 -bottom-10 w-64 h-64 text-white/5 pointer-events-none select-none">
          <svg viewBox="0 0 100 80" className="w-full h-full fill-none stroke-current" strokeWidth="1.5">
            <path d="M50 15 C45 35 30 50 20 55 C35 55 45 45 50 65 C55 45 65 55 80 55 C70 50 55 35 50 15 Z" />
            <path d="M50 30 C40 45 25 55 10 58 C25 62 40 58 50 70 C60 58 75 62 90 58 C75 55 60 45 50 30 Z" />
          </svg>
        </div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center space-x-2 bg-[#DFB45E]/20 text-[#DFB45E] px-3.5 py-1 rounded-full text-xs font-bold tracking-wider uppercase border border-[#DFB45E]/30">
              <Sparkles className="w-3.5 h-3.5 text-[#DFB45E]" />
              <span>Ayurvedic Prakriti Analysis</span>
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-white tracking-tight leading-tight">
              Discover Your Inborn Prakriti Blueprint
            </h1>
          </div>

          {/* Right Side: Ayurvedic Tridosha Artwork */}
          <div className="shrink-0 flex flex-col items-center justify-center relative self-center md:self-auto">
            <div className="relative w-44 h-44 sm:w-52 sm:h-52 md:w-56 md:h-56 flex items-center justify-center">
              {/* Soft Golden Ambient Glow behind image */}
              <div className="absolute inset-0 bg-gradient-to-tr from-[#DFB45E]/30 to-[#2E7D52]/40 rounded-full blur-xl scale-95 pointer-events-none" />

              {/* Glassmorphic Frame with Gold Trim */}
              <div className="relative w-full h-full rounded-3xl p-1.5 bg-gradient-to-b from-[#DFB45E]/40 via-white/10 to-transparent border border-white/20 shadow-2xl backdrop-blur-xs overflow-hidden flex items-center justify-center group">
                <img
                  src="/images/tridosha_hero_art.jpg"
                  alt="Tridosha Vata Pitta Kapha Balance"
                  className="w-full h-full object-cover rounded-2xl group-hover:scale-105 transition-transform duration-500"
                />

                {/* Floating Tridosha Micro-Badge */}
                <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 bg-[#143D32]/90 backdrop-blur-md border border-[#DFB45E]/50 px-3 py-1 rounded-full text-[10px] font-bold text-[#DFB45E] shadow-lg flex items-center space-x-1.5 whitespace-nowrap">
                  <span>💨 Vata</span>
                  <span className="text-white/40">•</span>
                  <span>🔥 Pitta</span>
                  <span className="text-white/40">•</span>
                  <span>💧 Kapha</span>
                </div>
              </div>
            </div>

            {submitted && (
              <button
                type="button"
                onClick={handleRetake}
                className="mt-3 px-5 py-2 rounded-xl bg-white/15 hover:bg-white/25 active:bg-white/30 backdrop-blur-md border border-white/25 text-xs font-bold text-white transition-all flex items-center space-x-2 shadow-md cursor-pointer hover:-translate-y-0.5"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#DFB45E]" />
                <span>Retake Assessment</span>
              </button>
            )}
          </div>
        </div>

        {/* Progress Bar Inside Hero */}
        <div className="relative z-10 mt-6 pt-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center space-x-2 text-[#DFB45E] font-semibold w-full sm:w-auto">
            <span>Overall Progress:</span>
            <span className="font-mono font-bold text-white text-sm">{totalAnswered} / 30</span>
            <span className="text-white/70 text-[11px]">({Math.round((totalAnswered / 30) * 100)}% Complete)</span>
          </div>

          <div className="w-full sm:flex-1 sm:max-w-md h-2.5 rounded-full bg-white/15 overflow-hidden p-0.5 border border-white/10">
            <div
              className="h-full bg-gradient-to-r from-[#DFB45E] via-[#F3C74D] to-[#E5A93C] rounded-full transition-all duration-500 shadow-sm"
              style={{ width: `${Math.round((totalAnswered / 30) * 100)}%` }}
            />
          </div>
        </div>

      </div>

      {/* 2. LIVE TRIDOSHA BALANCING PILLARS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        
        {/* Card 1: Total Completed */}
        <div className="bg-white/95 rounded-2xl p-4 sm:p-5 border border-[#E8E2D5] shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider">Answered</span>
            <div className="w-8 h-8 rounded-full bg-[#EBF3ED] text-[#143D32] flex items-center justify-center font-bold text-xs border border-[#CFDFD3]">
              ✓
            </div>
          </div>
          <div className="mt-2">
            <span className="text-2xl sm:text-3xl font-serif font-bold text-[#143D32]">
              {totalAnswered}
            </span>
            <span className="text-xs text-[#6B7280] font-medium ml-1">/ 30</span>
            <p className="text-[11px] text-[#6B7280] mt-0.5">
              {30 - totalAnswered === 0 ? 'All answered!' : `${30 - totalAnswered} questions left`}
            </p>
          </div>
        </div>

        {/* Card 2: Vata Tracker */}
        <div className="bg-gradient-to-br from-[#EFF6FF] via-[#F5F9FF] to-[#E2EFFF] rounded-2xl p-4 sm:p-5 border border-[#BFDBFE]/70 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold text-[#1E40AF] uppercase tracking-wider block">💨 Vata</span>
              <span className="text-[10px] text-[#3B82F6] font-medium">Vāyu &amp; Ākāsha</span>
            </div>
            <div className="w-8 h-8 rounded-full bg-[#DBEAFE] text-[#1E40AF] flex items-center justify-center font-bold group-hover:scale-110 transition-transform">
              <Wind className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-serif font-bold text-[#1E3A8A]">
              {doshaCounts.vata}
            </span>
            <span className="text-[11px] font-bold text-[#1E40AF] bg-[#DBEAFE]/80 px-2.5 py-0.5 rounded-full">
              Points
            </span>
          </div>
        </div>

        {/* Card 3: Pitta Tracker */}
        <div className="bg-gradient-to-br from-[#FFF7ED] via-[#FFFBF5] to-[#FFEDD5] rounded-2xl p-4 sm:p-5 border border-[#FED7AA]/70 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold text-[#9A3412] uppercase tracking-wider block">🔥 Pitta</span>
              <span className="text-[10px] text-[#EA580C] font-medium">Tejas &amp; Jala</span>
            </div>
            <div className="w-8 h-8 rounded-full bg-[#FFEDD5] text-[#9A3412] flex items-center justify-center font-bold group-hover:scale-110 transition-transform">
              <Flame className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-serif font-bold text-[#7C2D12]">
              {doshaCounts.pitta}
            </span>
            <span className="text-[11px] font-bold text-[#9A3412] bg-[#FFEDD5]/80 px-2.5 py-0.5 rounded-full">
              Points
            </span>
          </div>
        </div>

        {/* Card 4: Kapha Tracker */}
        <div className="bg-gradient-to-br from-[#F0FDF4] via-[#F7FCF9] to-[#DCFCE7] rounded-2xl p-4 sm:p-5 border border-[#BBF7D0]/70 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold text-[#166534] uppercase tracking-wider block">💧 Kapha</span>
              <span className="text-[10px] text-[#16A34A] font-medium">Prithvi &amp; Jala</span>
            </div>
            <div className="w-8 h-8 rounded-full bg-[#DCFCE7] text-[#166534] flex items-center justify-center font-bold group-hover:scale-110 transition-transform">
              <Droplets className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-serif font-bold text-[#14532D]">
              {doshaCounts.kapha}
            </span>
            <span className="text-[11px] font-bold text-[#166534] bg-[#DCFCE7]/80 px-2.5 py-0.5 rounded-full">
              Points
            </span>
          </div>
        </div>

      </div>

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold flex items-center space-x-2.5 shadow-sm">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* 3. RESULTS DISPLAY CARD (AFTER SUBMIT) */}
      {submitted && result && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 md:p-10 border border-[#E8D9B6] shadow-xl space-y-8 relative overflow-hidden">
          
          {/* Subtle Top Golden Gradient Glow Accent */}
          <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-[#143D32] via-[#DFB45E] to-[#143D32]" />

          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 pb-6 border-b border-[#EAE5D9]">
            <div className="space-y-2.5 max-w-2xl">
              <div className="inline-flex items-center space-x-2 bg-[#FAF7F0] text-[#143D32] px-3.5 py-1 rounded-full text-xs font-bold border border-[#E8D9B6]">
                <Sparkles className="w-3.5 h-3.5 text-[#DFB45E]" />
                <span>Prakriti Constitutional Archetype</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#143D32]">
                Primary Prakriti: <span className="text-[#C89438]">{result.primaryPrakriti}</span>
                {result.secondaryPrakriti && result.secondaryPrakriti !== result.primaryPrakriti && (
                  <span className="text-charcoal-muted text-lg sm:text-xl font-normal ml-2"> (Secondary: {result.secondaryPrakriti})</span>
                )}
              </h2>
            </div>

            {/* Constitutional Proportion Gauges */}
            <div className="w-full lg:w-88 space-y-3.5 bg-[#FAF8F5] p-5 rounded-2xl border border-[#EAE5D9] shadow-inner">
              <span className="text-[11px] font-bold text-[#143D32] uppercase tracking-wider block border-b border-[#EAE5D9] pb-1.5">
                Tridosha Ratio Breakdown
              </span>

              {/* Pitta Gauge */}
              <div>
                <div className="flex justify-between text-xs font-bold text-[#7C2D12] mb-1">
                  <span>🔥 Pitta (Fire &amp; Water)</span>
                  <span>{Math.round(((result.pittaScore || doshaCounts.pitta || 1) / Math.max(1, (result.vataScore + result.pittaScore + result.kaphaScore) || (doshaCounts.vata + doshaCounts.pitta + doshaCounts.kapha) || 1)) * 100)}%</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-white border border-[#FED7AA] overflow-hidden p-0.5">
                  <div
                    className="h-full bg-gradient-to-r from-[#F97316] to-[#EA580C] rounded-full transition-all duration-700"
                    style={{
                      width: `${Math.round(((result.pittaScore || doshaCounts.pitta || 1) / Math.max(1, (result.vataScore + result.pittaScore + result.kaphaScore) || (doshaCounts.vata + doshaCounts.pitta + doshaCounts.kapha) || 1)) * 100)}%`,
                    }}
                  />
                </div>
              </div>

              {/* Vata Gauge */}
              <div>
                <div className="flex justify-between text-xs font-bold text-[#1E3A8A] mb-1">
                  <span>💨 Vata (Air &amp; Ether)</span>
                  <span>{Math.round(((result.vataScore || doshaCounts.vata || 1) / Math.max(1, (result.vataScore + result.pittaScore + result.kaphaScore) || (doshaCounts.vata + doshaCounts.pitta + doshaCounts.kapha) || 1)) * 100)}%</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-white border border-[#BFDBFE] overflow-hidden p-0.5">
                  <div
                    className="h-full bg-gradient-to-r from-[#3B82F6] to-[#1D4ED8] rounded-full transition-all duration-700"
                    style={{
                      width: `${Math.round(((result.vataScore || doshaCounts.vata || 1) / Math.max(1, (result.vataScore + result.pittaScore + result.kaphaScore) || (doshaCounts.vata + doshaCounts.pitta + doshaCounts.kapha) || 1)) * 100)}%`,
                    }}
                  />
                </div>
              </div>

              {/* Kapha Gauge */}
              <div>
                <div className="flex justify-between text-xs font-bold text-[#14532D] mb-1">
                  <span>💧 Kapha (Earth &amp; Water)</span>
                  <span>{Math.round(((result.kaphaScore || doshaCounts.kapha || 1) / Math.max(1, (result.vataScore + result.pittaScore + result.kaphaScore) || (doshaCounts.vata + doshaCounts.pitta + doshaCounts.kapha) || 1)) * 100)}%</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-white border border-[#BBF7D0] overflow-hidden p-0.5">
                  <div
                    className="h-full bg-gradient-to-r from-[#10B981] to-[#047857] rounded-full transition-all duration-700"
                    style={{
                      width: `${Math.round(((result.kaphaScore || doshaCounts.kapha || 1) / Math.max(1, (result.vataScore + result.pittaScore + result.kaphaScore) || (doshaCounts.vata + doshaCounts.pitta + doshaCounts.kapha) || 1)) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Recommendations Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="p-5 rounded-2xl bg-gradient-to-br from-[#F4F9F5] to-white border border-[#D5E5D8] space-y-3 shadow-2xs">
              <h3 className="font-serif font-bold text-[#143D32] text-sm sm:text-base flex items-center space-x-2">
                <Leaf className="w-4 h-4 text-[#2E7D52]" />
                <span>Dietary Pathya-Apathya</span>
              </h3>
              <ul className="text-xs text-[#3E4F46] space-y-2 list-disc list-inside leading-relaxed">
                {result.dietaryRecommendations.map((rec, i) => (
                  <li key={i}>{rec}</li>
                ))}
              </ul>
            </div>

            <div className="p-5 rounded-2xl bg-gradient-to-br from-[#FFFBF2] to-white border border-[#F3E5C8] space-y-3 shadow-2xs">
              <h3 className="font-serif font-bold text-[#7C2D12] text-sm sm:text-base flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-[#D97706]" />
                <span>Dinacharya Daily Habits</span>
              </h3>
              <ul className="text-xs text-[#523B2A] space-y-2 list-disc list-inside leading-relaxed">
                {result.lifestyleTips.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>

            <div className="p-5 rounded-2xl bg-gradient-to-br from-[#F2FBF6] to-white border border-[#CDEBD8] space-y-3 shadow-2xs">
              <h3 className="font-serif font-bold text-[#14532D] text-sm sm:text-base flex items-center space-x-2">
                <Shield className="w-4 h-4 text-[#16A34A]" />
                <span>Herbal Rasayanas</span>
              </h3>
              <ul className="text-xs text-[#2A4C36] space-y-2 list-disc list-inside leading-relaxed">
                {result.herbsRecommended.map((herb, i) => (
                  <li key={i}>{herb}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <button
              type="button"
              onClick={handleRetake}
              className="w-full sm:w-auto px-6 py-3.5 rounded-2xl border border-[#EAE5D9] bg-[#FAF8F5] text-xs font-bold text-[#143D32] hover:bg-[#F3EFE6] transition-all flex items-center justify-center space-x-2 cursor-pointer shadow-xs"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#C89438]" />
              <span>Retake Assessment</span>
            </button>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => {
                  if (setActiveTab) {
                    setActiveTab('dosha-diet');
                  } else {
                    window.dispatchEvent(new CustomEvent('navigate-tab', { detail: 'dosha-diet' }));
                  }
                }}
                className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-gradient-to-r from-[#143D32] to-[#1B4B3D] hover:from-[#1B4B3D] hover:to-[#245E4D] text-white font-bold text-xs sm:text-sm tracking-wide uppercase transition-all flex items-center justify-center space-x-2 shadow-md hover:shadow-lg cursor-pointer"
              >
                <UtensilsCrossed className="w-4 h-4 text-[#F3C74D]" />
                <span>View Diet Plan</span>
              </button>

              <button
                type="button"
                onClick={() => (setActiveTab ? setActiveTab('dashboard') : onComplete?.())}
                className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-[#DFB45E] via-[#D4A548] to-[#C89438] hover:from-[#E8C882] hover:via-[#DFB45E] hover:to-[#CF9E3E] text-[#143D32] font-bold text-xs sm:text-sm tracking-wide uppercase transition-all flex items-center justify-center space-x-2 shadow-[0_4px_16px_rgba(202,152,61,0.3)] cursor-pointer"
              >
                <span>Explore My Dashboard</span>
                <ArrowRight className="w-4 h-4 text-[#143D32]" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SECTION TABS FILTER */}
      {!submitted && (
        <div className="bg-white/95 backdrop-blur-md p-2.5 rounded-2xl border border-[#EAE5D9] shadow-sm overflow-x-auto scrollbar-none flex items-center space-x-2">
          <div className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-bold text-[#143D32] shrink-0">
            <ListFilter className="w-3.5 h-3.5 text-[#C89438]" />
            <span className="uppercase tracking-wider text-[11px]">Filter Sections:</span>
          </div>
          {sections.map((sec) => {
            const isCurrent = activeSection === sec;
            const countInSection = sec === 'All'
              ? AYUSH_30_PRAKRITI_QUESTIONS.length
              : AYUSH_30_PRAKRITI_QUESTIONS.filter((q) => q.section === sec).length;
            
            const answeredInSection = sec === 'All'
              ? totalAnswered
              : AYUSH_30_PRAKRITI_QUESTIONS.filter((q) => q.section === sec && answers[q.id]?.value).length;

            return (
              <button
                key={sec}
                type="button"
                onClick={() => setActiveSection(sec)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center space-x-2 cursor-pointer ${
                  isCurrent
                    ? 'bg-gradient-to-r from-[#143D32] to-[#1E4D3F] text-white shadow-md shadow-[#143D32]/20'
                    : 'bg-[#FAF8F5] text-[#4A5568] hover:bg-[#F3EFE6] hover:text-[#143D32] border border-[#EAE5D9]'
                }`}
              >
                <span>{sec}</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${
                  isCurrent 
                    ? 'bg-[#DFB45E] text-[#143D32]' 
                    : answeredInSection === countInSection && countInSection > 0
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-white text-[#718096] border border-[#EAE5D9]'
                }`}>
                  {answeredInSection > 0 ? `${answeredInSection}/${countInSection}` : countInSection}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* 30 QUESTIONS FORM */}
      {!submitted && (
        <div className="space-y-6">
          {displayedQuestions.map((q) => {
            const currentAns = answers[q.id];
            const isAnswered = Boolean(currentAns?.value);

            return (
              <div
                id={`quiz-question-${q.id}`}
                key={q.id}
                className={`bg-white rounded-3xl p-6 md:p-7 border transition-all duration-300 relative overflow-hidden ${
                  isAnswered
                    ? 'border-[#C8E6C9] bg-gradient-to-b from-[#FBFDFB] to-white shadow-[0_4px_24px_rgba(46,125,82,0.06)]'
                    : attemptedSubmit
                    ? 'border-amber-400 ring-2 ring-amber-200/80 bg-amber-50/20 shadow-sm'
                    : 'border-[#EAE5D9] shadow-[0_2px_16px_rgba(20,61,50,0.03)] hover:border-[#D5CFBF]'
                }`}
              >
                {/* Left Accent Bar for Answered Status */}
                <div
                  className={`absolute left-0 top-0 bottom-0 w-1.5 transition-all duration-300 ${
                    isAnswered
                      ? 'bg-gradient-to-b from-[#143D32] via-[#2E7D52] to-[#DFB45E]'
                      : attemptedSubmit
                      ? 'bg-amber-400'
                      : 'bg-transparent'
                  }`}
                />

                {/* Question Header */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-[#F0EBE0]">
                  <div className="space-y-1.5">
                    <div className="flex items-center space-x-2.5">
                      <span className={`w-8 h-8 rounded-xl flex items-center justify-center font-mono font-bold text-xs transition-colors ${
                        isAnswered
                          ? 'bg-[#143D32] text-[#DFB45E] shadow-sm'
                          : 'bg-[#FAF8F5] text-[#143D32] border border-[#EAE5D9]'
                      }`}>
                        {q.num < 10 ? `0${q.num}` : q.num}
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#7C6843] bg-[#FAF7F0] px-2.5 py-0.5 rounded-full border border-[#E8D9B6]/60">
                        {q.section}
                      </span>
                    </div>
                    <h3 className="text-base md:text-lg font-serif font-bold text-[#143D32] leading-snug pt-1">
                      {q.title}
                    </h3>
                  </div>

                  <div className="shrink-0 flex items-center self-start sm:self-auto">
                    {isAnswered ? (
                      <span className="text-[#166534] bg-[#E8F5E9] border border-[#A5D6A7]/60 px-3 py-1 rounded-full text-xs font-bold flex items-center space-x-1.5 shadow-2xs">
                        <Check className="w-3.5 h-3.5 text-[#16A34A] stroke-[3]" />
                        <span>Completed</span>
                      </span>
                    ) : attemptedSubmit ? (
                      <span className="text-[11px] font-bold text-amber-900 bg-amber-100 border border-amber-300 px-2.5 py-0.5 rounded-full">
                        Required
                      </span>
                    ) : (
                      <span className="text-[11px] font-medium text-[#8C7E6A] bg-[#FAF8F5] border border-[#EAE5D9] px-2.5 py-0.5 rounded-full">
                        Pending
                      </span>
                    )}
                  </div>
                </div>

                {/* Input Controls */}
                {/* 1. RADIO CONTROLS */}
                {q.type === 'radio' && q.options && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = currentAns?.value === opt.value;
                      return (
                        <div
                          key={optIdx}
                          onClick={() => handleRadioSelect(q.id, opt.value, opt.dosha)}
                          className={`p-4 rounded-2xl border text-xs cursor-pointer transition-all duration-200 flex items-start space-x-3 group relative ${
                            isSelected
                              ? 'border-[#143D32] bg-[#F4F9F5] text-[#143D32] ring-2 ring-[#143D32]/15 shadow-sm -translate-y-0.5'
                              : 'border-[#EAE5D9] bg-[#FAF8F5]/60 text-[#3E4F46] hover:border-[#DFB45E] hover:bg-white hover:shadow-xs'
                          }`}
                        >
                          <div className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                            isSelected
                              ? 'border-[#143D32] bg-[#143D32]'
                              : 'border-[#C5BFB0] bg-white group-hover:border-[#DFB45E]'
                          }`}>
                            {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                          </div>
                          <span className={`leading-relaxed ${isSelected ? 'font-bold text-[#143D32]' : 'font-medium'}`}>
                            {opt.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* 2. CHECKBOX CONTROLS */}
                {q.type === 'checkbox' && q.options && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                    {q.options.map((opt, optIdx) => {
                      const selectedList = currentAns?.value ? currentAns.value.split(',') : [];
                      const isChecked = selectedList.includes(opt.value);

                      return (
                        <div
                          key={optIdx}
                          onClick={() => handleCheckboxToggle(q.id, opt.value, opt.dosha)}
                          className={`p-4 rounded-2xl border text-xs cursor-pointer transition-all duration-200 flex items-start space-x-3 group relative ${
                            isChecked
                              ? 'border-[#143D32] bg-[#F4F9F5] text-[#143D32] ring-2 ring-[#143D32]/15 shadow-sm -translate-y-0.5'
                              : 'border-[#EAE5D9] bg-[#FAF8F5]/60 text-[#3E4F46] hover:border-[#DFB45E] hover:bg-white hover:shadow-xs'
                          }`}
                        >
                          <div className={`mt-0.5 w-5 h-5 rounded-lg border-2 flex items-center justify-center shrink-0 transition-all ${
                            isChecked
                              ? 'border-[#143D32] bg-[#143D32] text-white'
                              : 'border-[#C5BFB0] bg-white group-hover:border-[#DFB45E]'
                          }`}>
                            {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </div>
                          <span className={`leading-relaxed ${isChecked ? 'font-bold text-[#143D32]' : 'font-medium'}`}>
                            {opt.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* 3. SELECT CONTROLS */}
                {q.type === 'select' && q.options && (
                  <div className="max-w-md pt-2">
                    <select
                      value={currentAns?.value || ''}
                      onChange={(e) => {
                        const opt = q.options?.find((o) => o.value === e.target.value);
                        handleSelectChange(q.id, e.target.value, opt?.dosha);
                      }}
                      className="w-full text-xs md:text-sm px-4 py-3.5 rounded-2xl border border-[#EAE5D9] bg-[#FAF8F5] focus:bg-white focus:outline-none focus:border-[#143D32] focus:ring-2 focus:ring-[#143D32]/10 text-[#143D32] font-semibold transition-all shadow-xs"
                    >
                      <option value="">-- Please Select Your Preference --</option>
                      {q.options.map((opt, optIdx) => (
                        <option key={optIdx} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* 4. NUMBER CONTROLS */}
                {q.type === 'number' && (
                  <div className="max-w-xs pt-2">
                    <input
                      type="number"
                      min="1"
                      value={currentAns?.value || ''}
                      onChange={(e) => handleTextChange(q.id, e.target.value)}
                      placeholder={q.placeholder || 'Enter value'}
                      className="w-full text-xs md:text-sm px-4 py-3.5 rounded-2xl border border-[#EAE5D9] bg-[#FAF8F5] focus:bg-white focus:outline-none focus:border-[#143D32] focus:ring-2 focus:ring-[#143D32]/10 text-[#143D32] font-semibold transition-all shadow-xs"
                    />
                  </div>
                )}

                {/* SubQuestion (e.g. for Q9) */}
                {q.subQuestion && currentAns?.value === 'yes' && (
                  <div className="mt-4 p-5 bg-[#FAF8F5] border border-[#E8D9B6] rounded-2xl space-y-3 shadow-inner">
                    <div className="flex items-center space-x-2 text-[#7C2D12]">
                      <Sparkles className="w-4 h-4 text-[#DFB45E]" />
                      <h4 className="text-xs font-bold text-[#143D32]">
                        {q.subQuestion.title}
                      </h4>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {q.subQuestion.options.map((subOpt, subIdx) => {
                        const subKey = `${q.id}_sub`;
                        const subAns = answers[subKey]?.value ? answers[subKey].value.split(',') : [];
                        const isSubChecked = subAns.includes(subOpt.value);

                        return (
                          <div
                            key={subIdx}
                            onClick={() => handleCheckboxToggle(subKey, subOpt.value, subOpt.dosha)}
                            className={`p-3 rounded-xl border text-xs font-medium cursor-pointer transition-all flex items-center space-x-2.5 ${
                              isSubChecked
                                ? 'border-[#143D32] bg-white text-[#143D32] font-bold ring-1 ring-[#143D32]/20 shadow-xs'
                                : 'border-[#EAE5D9] bg-white/70 text-[#4A5568] hover:border-[#DFB45E]'
                            }`}
                          >
                            <div className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 ${
                              isSubChecked ? 'border-[#143D32] bg-[#143D32] text-white' : 'border-[#C5BFB0] bg-white'
                            }`}>
                              {isSubChecked && <Check className="w-3 h-3 stroke-[3]" />}
                            </div>
                            <span>{subOpt.label}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {/* Submission Bar */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#143D32] via-[#1B4B3D] to-[#0D2A22] text-white p-6 sm:p-8 md:p-10 shadow-2xl border border-white/10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <div className="inline-flex items-center space-x-2 bg-[#DFB45E]/20 text-[#DFB45E] px-3.5 py-1 rounded-full text-xs font-bold border border-[#DFB45E]/30 uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-[#DFB45E]" />
                <span>Diagnostic Assessment Complete</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-serif font-bold text-white">
                Ready to Unveil Your Constitutional Blueprint?
              </h3>
              <p className="text-xs sm:text-sm text-[#E2ECE5] leading-relaxed">
                {unansweredQuestions.length === 0 ? (
                  <span className="text-[#98E2B2] font-semibold">✨ Excellent! All {totalQuestions} mind-body indicators answered for maximum diagnostic precision.</span>
                ) : (
                  <span>
                    Please answer all <span className="text-[#FFB86C] font-bold">{totalQuestions} questions</span> to generate your assessment ({totalAnswered}/{totalQuestions} answered, {unansweredQuestions.length} remaining).
                  </span>
                )}
              </p>
              {errorMsg && (
                <p className="text-xs font-semibold text-amber-200 flex items-center gap-1.5 pt-1">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span>{errorMsg}</span>
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={calculateResult}
              disabled={submitting}
              className="w-full md:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-[#DFB45E] via-[#D4A548] to-[#C89438] hover:from-[#E8C882] hover:via-[#DFB45E] hover:to-[#CF9E3E] text-[#143D32] font-bold text-sm sm:text-base tracking-wide uppercase transition-all flex items-center justify-center space-x-2.5 shadow-[0_6px_24px_rgba(202,152,61,0.35)] cursor-pointer hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed shrink-0"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin text-[#143D32]" />
                  <span>Synthesizing Archetype...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 text-[#143D32]" />
                  <span>Calculate &amp; View Prakriti Report</span>
                  <ArrowRight className="w-4 h-4 text-[#143D32]" />
                </>
              )}
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
