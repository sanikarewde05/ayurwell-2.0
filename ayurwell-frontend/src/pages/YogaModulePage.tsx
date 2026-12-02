import React, { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import {
  Activity,
  CheckCircle2,
  Clock,
  Droplets,
  Flame,
  Flower2,
  HeartPulse,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Sun,
  Timer,
  Wind,
} from 'lucide-react';

type DoshaKey = 'PITTA' | 'VATA' | 'KAPHA' | 'TRIDOSHA';
type GoalFilter =
  | 'RECOMMENDED'
  | 'ALL'
  | 'VATA'
  | 'PITTA'
  | 'KAPHA'
  | 'WOMENS'
  | 'DIGESTION';
type ActiveModuleTab = 'ASANAS' | 'PRANAYAMA' | 'SURYA';

interface YogaPose {
  id: string;
  sanskritName: string;
  englishName: string;
  category: 'Grounding' | 'Cooling' | 'Energizing' | 'Restorative' | 'Digestive';
  doshas: DoshaKey[];
  womensFriendly?: boolean;
  digestionFocus?: boolean;
  durationSeconds: number;
  level: 'Beginner' | 'All Levels' | 'Gentle';
  targetBenefits: string[];
  steps: string[];
  breathCue: string;
  caution: string;
}

interface PranayamaTechnique {
  id: string;
  sanskritName: string;
  englishName: string;
  doshaTag: string;
  bestFor: string[];
  inhaleSec: number;
  holdSec: number;
  exhaleSec: number;
  recommendedCycles: number;
  instructions: string;
}

interface SuryaStep {
  step: number;
  name: string;
  english: string;
  breath: 'Inhale' | 'Exhale' | 'Hold';
  focus: string;
}

const YOGA_POSES: YogaPose[] = [
  {
    id: 'balasana',
    sanskritName: 'Balasana',
    englishName: "Child's Pose",
    category: 'Restorative',
    doshas: ['VATA', 'PITTA', 'TRIDOSHA'],
    womensFriendly: true,
    digestionFocus: true,
    durationSeconds: 60,
    level: 'Gentle',
    targetBenefits: ['Calms nervous system & Vata anxiety', 'Cools Pitta heat in mind & eyes', 'Eases lower-back and menstrual cramps'],
    steps: [
      'Kneel on your mat with big toes touching and knees slightly wider than hip-width.',
      'Exhale and fold your torso softly between your thighs, resting forehead on the mat.',
      'Extend arms forward gently or rest them beside your hips with palms facing up.',
    ],
    breathCue: 'Slow, deep diaphragmatic breaths expanding the back ribcage.',
    caution: 'Place a folded blanket under ankles or knees if joints feel tender.',
  },
  {
    id: 'baddha-konasana',
    sanskritName: 'Baddha Konasana',
    englishName: 'Bound Angle (Butterfly) Pose',
    category: 'Cooling',
    doshas: ['PITTA', 'VATA', 'TRIDOSHA'],
    womensFriendly: true,
    durationSeconds: 60,
    level: 'Beginner',
    targetBenefits: ['Boosts pelvic circulation for PCOS & hormonal balance', 'Releases hip tension and groin stiffness', 'Soothes PMS fatigue and mild pelvic discomfort'],
    steps: [
      'Sit tall on a folded cushion with legs extended forward.',
      'Bend knees and bring the soles of your feet together, drawing heels toward your pelvis.',
      'Keep spine lengthened, shoulders relaxed down, and let knees drop softly toward the floor.',
    ],
    breathCue: 'Inhale to lengthen spine; exhale to soften inner thighs.',
    caution: 'Support outer thighs with yoga blocks or cushions if knees feel strained.',
  },
  {
    id: 'marjaryasana',
    sanskritName: 'Marjaryasana – Bitilasana',
    englishName: 'Cat–Cow Spinal Flow',
    category: 'Grounding',
    doshas: ['VATA', 'KAPHA', 'TRIDOSHA'],
    womensFriendly: true,
    digestionFocus: true,
    durationSeconds: 60,
    level: 'All Levels',
    targetBenefits: ['Lubricates spinal discs and relieves desk stiffness', 'Gently massages digestive organs (Samana Vayu)', 'Synchronizes breath with slow mindful movement'],
    steps: [
      'Come onto hands and knees in tabletop with wrists under shoulders and knees under hips.',
      'Inhale, drop belly gently, broaden chest, and lift gaze softly (Cow Pose).',
      'Exhale, round spine smoothly toward ceiling and tuck chin slightly toward chest (Cat Pose).',
    ],
    breathCue: 'Inhale into gentle arch; exhale completely into spinal round.',
    caution: 'Keep neck neutral if experiencing acute cervical pain.',
  },
  {
    id: 'pawanmuktasana',
    sanskritName: 'Pawanmuktasana',
    englishName: 'Wind-Relieving Pose',
    category: 'Digestive',
    doshas: ['VATA', 'KAPHA', 'TRIDOSHA'],
    digestionFocus: true,
    durationSeconds: 45,
    level: 'Beginner',
    targetBenefits: ['Relieves trapped Vata gas, bloating, and sluggish bowels', 'Stimulates Jatharagni (digestive fire)', 'Releases tension across lumbar spine'],
    steps: [
      'Lie flat on your back with legs extended and shoulders relaxed.',
      'Exhale and draw right knee (or both knees gently) toward your chest.',
      'Clasp hands softly below the knee without lifting shoulders off the mat.',
    ],
    breathCue: 'Deep belly inhales pressing gently against thighs; long relaxed exhales.',
    caution: 'Practice before meals or at least 3 hours after eating; avoid knee compression post-surgery.',
  },
  {
    id: 'bhujangasana',
    sanskritName: 'Bhujangasana',
    englishName: 'Gentle Cobra Pose',
    category: 'Energizing',
    doshas: ['KAPHA', 'VATA'],
    womensFriendly: true,
    digestionFocus: true,
    durationSeconds: 45,
    level: 'Beginner',
    targetBenefits: ['Clears Kapha chest congestion & opens lungs', 'Tones abdominal viscera and endocrine glands', 'Counteracts slouching and builds core resilience'],
    steps: [
      'Lie prone with tops of feet pressing lightly into the mat and palms beside lower ribs.',
      'Draw elbows close to ribs and roll shoulders back away from ears.',
      'Inhale and lift chest lightly using back muscles rather than pushing hard with arms.',
    ],
    breathCue: 'Steady chest expansion on inhales; soften shoulders on exhales.',
    caution: 'Keep lift low if lower back is sensitive; avoid during pregnancy.',
  },
  {
    id: 'setu-bandhasana',
    sanskritName: 'Setu Bandhasana',
    englishName: 'Supported Bridge Pose',
    category: 'Cooling',
    doshas: ['PITTA', 'VATA', 'KAPHA', 'TRIDOSHA'],
    womensFriendly: true,
    durationSeconds: 45,
    level: 'Beginner',
    targetBenefits: ['Regulates thyroid function and hormonal axis', 'Opens chest while calming mental heat', 'Strengthens glutes, hamstrings, and pelvic floor'],
    steps: [
      'Lie supine with knees bent and feet flat on floor hip-width apart near sitting bones.',
      'Press evenly through heels on an inhale to lift hips smoothly upward.',
      'Keep knees tracking forward and chin slightly lifted away from sternum.',
    ],
    breathCue: 'Slow nasal breathing into ribcage; lower vertebra by vertebra on exhale.',
    caution: 'Do not turn head sideways while neck bears weight in Bridge.',
  },
  {
    id: 'ardha-matsyendrasana',
    sanskritName: 'Ardha Matsyendrasana',
    englishName: 'Seated Half Spinal Twist',
    category: 'Digestive',
    doshas: ['PITTA', 'KAPHA', 'TRIDOSHA'],
    digestionFocus: true,
    durationSeconds: 45,
    level: 'All Levels',
    targetBenefits: ['Detoxifies liver, spleen, and sluggish Ama buildup', 'Balances pancreatic insulin response', 'Restores rotational mobility along thoracic spine'],
    steps: [
      'Sit tall with left leg extended (or folded) and place right foot flat outside left knee.',
      'Inhale to lift crown of head high; place right hand softly behind sacrum.',
      'Exhale and twist gently from the navel toward your right knee without forcing.',
    ],
    breathCue: 'Lengthen upward on every inhale; deepen twist mildly on exhale.',
    caution: 'Repeat equally on both sides; keep twists open and gentle during pregnancy.',
  },
  {
    id: 'vajrasana',
    sanskritName: 'Vajrasana',
    englishName: 'Thunderbolt Digestive Seat',
    category: 'Digestive',
    doshas: ['VATA', 'PITTA', 'KAPHA', 'TRIDOSHA'],
    digestionFocus: true,
    durationSeconds: 90,
    level: 'Gentle',
    targetBenefits: ['The only classical Asana safe immediately after meals', 'Improves blood flow toward stomach & intestines', 'Calms Pitta acidity and heavy post-lunch sluggishness'],
    steps: [
      'Kneel with knees together and rest hips evenly onto your heels (big toes touching behind).',
      'Rest palms softly on thighs, lengthen spine effortlessly, and relax jaw.',
      'Hold comfortably for 1–5 minutes right after lunch or dinner.',
    ],
    breathCue: 'Effortless calm nasal breaths; feel abdominal warmth settle.',
    caution: 'Place a rolled towel between calves and thighs if knees or ankles feel stiff.',
  },
  {
    id: 'trikonasana',
    sanskritName: 'Trikonasana',
    englishName: 'Extended Triangle Pose',
    category: 'Energizing',
    doshas: ['KAPHA', 'VATA'],
    digestionFocus: true,
    durationSeconds: 45,
    level: 'All Levels',
    targetBenefits: ['Stimulates sluggish Kapha metabolism and lateral waist', 'Builds steady leg grounding and balance for Vata', 'Opens hips, chest, and deep side ribs'],
    steps: [
      'Step feet wide apart with front toes pointing forward and back foot angled slightly inward.',
      'Reach forward through front waist and hinge sideways onto shin or block.',
      'Extend top arm toward sky keeping both sides of torso long and open.',
    ],
    breathCue: 'Expand heart across collarbones on inhale; anchor feet firmly on exhale.',
    caution: 'Avoid collapsing into lower hip; look forward or down if neck feels strained.',
  },
  {
    id: 'viparita-karani',
    sanskritName: 'Viparita Karani',
    englishName: 'Legs-Up-the-Wall Restorative Pose',
    category: 'Cooling',
    doshas: ['PITTA', 'VATA', 'TRIDOSHA'],
    womensFriendly: true,
    durationSeconds: 90,
    level: 'Gentle',
    targetBenefits: ['Rapidly lowers Pitta cortisol & afternoon burnout', 'Drains tired legs, varicose heaviness, and ankle swelling', 'Prepares nervous system for deep restorative sleep'],
    steps: [
      'Sit sideways close to a wall, then swing both legs gently upward onto the wall as you recline.',
      'Keep knees softly relaxed (not locked) and rest arms wide with palms facing up.',
      'Close eyes and allow belly and jaw to completely soften.',
    ],
    breathCue: 'Extended 4-second inhale and 6-second calming exhale.',
    caution: 'Keep hips slightly back from the wall if hamstrings are tight; skip full inversion during heavy menstruation.',
  },
];

const PRANAYAMA_LIST: PranayamaTechnique[] = [
  {
    id: 'nadi-shodhana',
    sanskritName: 'Nadi Shodhana',
    englishName: 'Alternate Nostril Balancing Breath',
    doshaTag: 'VATA & TRIDOSHA',
    bestFor: ['Calms racing thoughts', 'Balances left/right brain hemispheres', 'Pre-sleep & morning grounding'],
    inhaleSec: 4,
    holdSec: 2,
    exhaleSec: 6,
    recommendedCycles: 6,
    instructions:
      'Use right thumb to close right nostril and inhale smoothly via left nostril (4s), pause gently (2s), close left nostril with ring finger and exhale smoothly via right nostril (6s). Alternate sides.',
  },
  {
    id: 'shitali',
    sanskritName: 'Shitali Pranayama',
    englishName: 'Cooling Rolled-Tongue Breath',
    doshaTag: 'PITTA COOLING',
    bestFor: ['Cools excess body heat & acidity', 'Soothes irritability & hot flashes', 'Ideal after warm weather'],
    inhaleSec: 4,
    holdSec: 2,
    exhaleSec: 6,
    recommendedCycles: 6,
    instructions:
      'Curl tongue lengthwise like a straw (or lightly purse teeth for Sitkari), sip cool air smoothly inward (4s), close mouth and retain gently (2s), then exhale slowly through nose (6s).',
  },
  {
    id: 'bhramari',
    sanskritName: 'Bhramari Pranayama',
    englishName: 'Humming Bee Resonance Breath',
    doshaTag: 'PITTA & VATA',
    bestFor: ['Lowers blood pressure & stress', 'Eases tension headaches & PMS mood shifts', 'Activates vagus nerve'],
    inhaleSec: 4,
    holdSec: 1,
    exhaleSec: 6,
    recommendedCycles: 6,
    instructions:
      'Close eyes and cover ears lightly with thumbs (or rest hands gently in lap). Inhale smoothly through nose (4s), pause (1s), and exhale making a soft steady humming sound (6s).',
  },
  {
    id: 'ujjayi',
    sanskritName: 'Ujjayi Pranayama',
    englishName: 'Victorious Ocean Breath',
    doshaTag: 'KAPHA & VATA',
    bestFor: ['Builds gentle internal digestive warmth', 'Deepens yoga pose endurance', 'Clears lethargy & fog'],
    inhaleSec: 4,
    holdSec: 2,
    exhaleSec: 4,
    recommendedCycles: 8,
    instructions:
      'Constrict the back of your throat slightly as if misting a mirror with lips closed. Breathe smoothly through nose creating a soft oceanic sound on both inhale and exhale.',
  },
];

const SURYA_STEPS: SuryaStep[] = [
  { step: 1, name: 'Pranamasana', english: 'Prayer Pose', breath: 'Exhale', focus: 'Center heart & intention' },
  { step: 2, name: 'Hasta Uttanasana', english: 'Raised Arms Pose', breath: 'Inhale', focus: 'Lengthen front spine & chest' },
  { step: 3, name: 'Padahastasana', english: 'Standing Forward Fold', breath: 'Exhale', focus: 'Soften hamstrings & abdomen' },
  { step: 4, name: 'Ashwa Sanchalanasana', english: 'Equestrian Lunge', breath: 'Inhale', focus: 'Open right hip flexor & throat' },
  { step: 5, name: 'Dandasana', english: 'Plank Pose', breath: 'Hold', focus: 'Engage core & align shoulders' },
  { step: 6, name: 'Ashtanga Namaskara', english: 'Eight-Limbed Salute', breath: 'Exhale', focus: 'Humility & spinal compression relief' },
  { step: 7, name: 'Bhujangasana', english: 'Cobra Pose', breath: 'Inhale', focus: 'Expand lungs & stimulate Agni' },
  { step: 8, name: 'Adho Mukha Svanasana', english: 'Downward Dog', breath: 'Exhale', focus: 'Decompress spine & stretch calves' },
  { step: 9, name: 'Ashwa Sanchalanasana', english: 'Equestrian Lunge', breath: 'Inhale', focus: 'Balance opposite hip flexor' },
  { step: 10, name: 'Padahastasana', english: 'Standing Forward Fold', breath: 'Exhale', focus: 'Relax neck & crown downward' },
  { step: 11, name: 'Hasta Uttanasana', english: 'Raised Arms Pose', breath: 'Inhale', focus: 'Rise strong through feet & core' },
  { step: 12, name: 'Pranamasana', english: 'Prayer Pose', breath: 'Exhale', focus: 'Seal vital Prana calmly' },
];

const DOSHA_PRACTICE_PROFILES: Record<
  DoshaKey,
  {
    label: string;
    paceTitle: string;
    sessionWindow: string;
    durationLabel: string;
    guidance: string;
    suryaRounds: string;
  }
> = {
  PITTA: {
    label: 'Pitta Pacifying',
    paceTitle: 'Cooling, Unhurried & Non-Competitive',
    sessionWindow: 'Early Morning • 6:00 – 7:15 AM',
    durationLabel: '25 – 30 Mins',
    guidance: 'Avoid overheating or pushing to strain; emphasize hip openers, soft chest lifts, twists, and cooling Shitali breathwork.',
    suryaRounds: '4–6 smooth, moderate rounds with cooling exhale emphasis (never race or overheat).',
  },
  VATA: {
    label: 'Vata Grounding',
    paceTitle: 'Slow, Earthy, Warm & Steady',
    sessionWindow: 'Sunrise or Dusk • Warm Room',
    durationLabel: '20 – 25 Mins',
    guidance: 'Move slowly with long pauses in restorative poses; avoid rapid jumping transitions and nurture pelvic & spinal stability.',
    suryaRounds: '3–5 slow, rhythmic rounds keeping joints supported and breath deeply anchored.',
  },
  KAPHA: {
    label: 'Kapha Energizing',
    paceTitle: 'Dynamic, Warming & Invigorating',
    sessionWindow: 'Brahma Muhurta • 5:45 – 7:00 AM',
    durationLabel: '30 – 40 Mins',
    guidance: 'Build brisk internal warmth, stimulate chest expansion, and flow smoothly without long sedentary gaps.',
    suryaRounds: '8–12 brisk, energizing rounds paired with Ujjayi breath to clear morning sluggishness.',
  },
  TRIDOSHA: {
    label: 'Tridosha Harmonizing',
    paceTitle: 'Balanced Strength, Mobility & Calm',
    sessionWindow: 'Morning • 6:30 – 7:30 AM',
    durationLabel: '25 – 35 Mins',
    guidance: 'Combine warming Sun Salutations cleanly with grounding spinal mobility and mindful alternate-nostril breathwork.',
    suryaRounds: '6 balanced rounds synced cleanly with steady nasal breathing.',
  },
};

export const YogaModulePage: React.FC = () => {
  const { result: doshaResult } = useSelector((state: RootState) => state.dosha);
  const { profile } = useSelector((state: RootState) => state.auth);

  const localSavedPrakriti = useMemo(() => {
    try {
      const saved = localStorage.getItem('ayurwell_latest_prakriti');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  }, []);

  const primaryDosha: DoshaKey = useMemo(() => {
    const raw = String(
      doshaResult?.primaryPrakriti ||
        profile?.primaryDosha ||
        localSavedPrakriti?.primaryPrakriti ||
        'TRIDOSHA'
    ).toUpperCase();
    if (raw.includes('PITTA')) return 'PITTA';
    if (raw.includes('VATA')) return 'VATA';
    if (raw.includes('KAPHA')) return 'KAPHA';
    return 'TRIDOSHA';
  }, [doshaResult, profile, localSavedPrakriti]);

  const secondaryDosha: string | null = useMemo(() => {
    const raw =
      doshaResult?.secondaryPrakriti ||
      localSavedPrakriti?.secondaryPrakriti ||
      null;
    if (!raw) return null;
    const upper = String(raw).toUpperCase();
    if (upper === primaryDosha || upper === 'TRIDOSHA') return null;
    return upper;
  }, [doshaResult, localSavedPrakriti, primaryDosha]);

  const doshaMeta = DOSHA_PRACTICE_PROFILES[primaryDosha];

  const [activeTab, setActiveTab] = useState<ActiveModuleTab>('ASANAS');
  const [goalFilter, setGoalFilter] = useState<GoalFilter>('RECOMMENDED');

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
      // ignore storage failure
    }
  }, [completedPoseIds, storageKey]);

  // Pose hold timer state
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

  // Pranayama interactive coach state
  const [selectedPranayama, setSelectedPranayama] = useState<PranayamaTechnique>(() => {
    if (primaryDosha === 'PITTA') return PRANAYAMA_LIST[1]; // Shitali
    if (primaryDosha === 'KAPHA') return PRANAYAMA_LIST[3]; // Ujjayi
    return PRANAYAMA_LIST[0]; // Nadi Shodhana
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

  const filteredPoses = useMemo(() => {
    if (goalFilter === 'ALL') return YOGA_POSES;
    if (goalFilter === 'RECOMMENDED') {
      return YOGA_POSES.filter(
        (p) =>
          p.doshas.includes(primaryDosha) ||
          (secondaryDosha ? p.doshas.includes(secondaryDosha as DoshaKey) : false)
      );
    }
    if (goalFilter === 'WOMENS') return YOGA_POSES.filter((p) => p.womensFriendly);
    if (goalFilter === 'DIGESTION') return YOGA_POSES.filter((p) => p.digestionFocus);
    return YOGA_POSES.filter((p) => p.doshas.includes(goalFilter));
  }, [goalFilter, primaryDosha, secondaryDosha]);

  const toggleCompleted = (poseId: string) => {
    setCompletedPoseIds((prev) =>
      prev.includes(poseId) ? prev.filter((id) => id !== poseId) : [...prev, poseId]
    );
  };

  const renderDoshaBadgeIcon = (dosha: DoshaKey) => {
    if (dosha === 'PITTA') return <Flame className="w-3.5 h-3.5 text-[#F3C74D]" />;
    if (dosha === 'VATA') return <Wind className="w-3.5 h-3.5 text-[#A7D7C5]" />;
    if (dosha === 'KAPHA') return <Droplets className="w-3.5 h-3.5 text-[#9ED2E6]" />;
    return <Sparkles className="w-3.5 h-3.5 text-[#F3C74D]" />;
  };

  return (
    <div className="space-y-7 pb-16 max-w-6xl mx-auto">
      {/* 1. LUXURY SANCTUARY HERO BANNER */}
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
              <span className="font-semibold tracking-wide">AyurWell Asana &amp; Prana Studio</span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-white leading-tight">
              Therapeutic Yoga &amp;{' '}
              <span className="text-[#E8C576]">Pranayama</span>
            </h1>

            <p className="text-xs sm:text-sm text-[#DCE7DC] leading-relaxed">
              {doshaMeta.guidance}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <span className="inline-flex items-center gap-1.5 bg-[#0E281C]/90 border border-white/15 px-3 py-1.5 rounded-xl text-xs font-bold text-white">
                {renderDoshaBadgeIcon(primaryDosha)}
                <span>
                  {primaryDosha}
                  {secondaryDosha ? ` + ${secondaryDosha}` : ''} • {doshaMeta.label}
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
            </div>
          </div>

          {/* Right Daily Practice Progress Card */}
          <div className="bg-[#0F2C20]/85 backdrop-blur-md border border-[#DFB45E]/35 rounded-2xl p-5 min-w-[230px] shadow-xl space-y-3 shrink-0">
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
                / {YOGA_POSES.length} Asanas Practiced
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#DFB45E] to-[#87A96B] transition-all duration-500"
                style={{ width: `${Math.round((completedPoseIds.length / YOGA_POSES.length) * 100)}%` }}
              />
            </div>
            <span className="block text-[11px] text-[#DCE7DC]/90">
              Pace: <strong className="text-[#F3D78A]">{doshaMeta.paceTitle}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* 2. MODULE NAVIGATION TABS */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl p-2 border border-[#EAE5D9] shadow-2xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'ASANAS' as ActiveModuleTab, label: 'Asana Sequence', icon: Flower2 },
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
          <span className="text-[11px] font-semibold text-charcoal-muted px-3">
            Showing {filteredPoses.length} curated poses
          </span>
        )}
      </div>

      {/* 3A. TAB 1 — ASANA LIBRARY & POSE HOLD TIMER */}
      {activeTab === 'ASANAS' && (
        <div className="space-y-6">
          {/* Active Guided Pose Timer Bar */}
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

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'RECOMMENDED' as GoalFilter, label: `Recommended (${primaryDosha})` },
              { id: 'ALL' as GoalFilter, label: 'All Poses' },
              { id: 'VATA' as GoalFilter, label: 'Vata Grounding' },
              { id: 'PITTA' as GoalFilter, label: 'Pitta Cooling' },
              { id: 'KAPHA' as GoalFilter, label: 'Kapha Energizing' },
              { id: 'WOMENS' as GoalFilter, label: "Women's & Hormonal" },
              { id: 'DIGESTION' as GoalFilter, label: 'Digestive Fire (Agni)' },
            ].map((pill) => {
              const active = goalFilter === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setGoalFilter(pill.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#143D32] text-[#F3C74D] border-[#143D32] shadow-xs'
                      : 'bg-white text-charcoal border-[#EAE5D9] hover:border-[#143D32]/40'
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>

          {/* Asana Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredPoses.map((pose) => {
              const isDone = completedPoseIds.includes(pose.id);
              const isCurrentTimer = activePose?.id === pose.id;
              return (
                <div
                  key={pose.id}
                  className={`bg-white rounded-3xl border p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 ${
                    isDone
                      ? 'border-emerald-400 bg-gradient-to-br from-white to-[#F2F9F4]'
                      : 'border-[#EAE5D9] hover:border-[#DFB45E]/70'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#EEF4EE] text-[#143D32] border border-[#D4E4D4]">
                            {pose.category}
                          </span>
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#FEF6E6] text-[#9E7124] border border-[#ECD6AA]">
                            {pose.durationSeconds}s Hold • {pose.level}
                          </span>
                          {pose.womensFriendly && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-800 border border-rose-200 inline-flex items-center gap-1">
                              <HeartPulse className="w-2.5 h-2.5" />
                              Women&apos;s Wellness
                            </span>
                          )}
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

                    {/* Target Benefits */}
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

                    {/* Alignment Steps */}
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
                            className="text-[10px] font-bold px-2 py-0.5 rounded bg-white border border-[#E6DFCE] text-[#143D32]"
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
                          window.scrollTo({ top: 260, behavior: 'smooth' });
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

      {/* 3B. TAB 2 — INTERACTIVE GUIDED PRANAYAMA COACH */}
      {activeTab === 'PRANAYAMA' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Technique Selector */}
          <div className="lg:col-span-5 space-y-3">
            {PRANAYAMA_LIST.map((tech) => {
              const selected = selectedPranayama.id === tech.id;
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
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                        selected
                          ? 'bg-[#DFB45E]/20 text-[#F3C74D] border border-[#DFB45E]/40'
                          : 'bg-[#EEF4EE] text-[#143D32]'
                      }`}
                    >
                      {tech.doshaTag}
                    </span>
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

          {/* Live Guided Breath Circle */}
          <div className="lg:col-span-7 bg-gradient-to-br from-[#FAF8F5] via-white to-[#EEF4EE]/60 border border-[#E0D9C5] rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAE5D9] pb-4">
              <div>
                <span className="text-[10px] uppercase tracking-widest font-bold text-[#9E7124]">
                  Guided Breath Cadence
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

      {/* 3C. TAB 3 — SURYA NAMASKAR (12 STEPS) */}
      {activeTab === 'SURYA' && (
        <div className="space-y-5">
          <div className="bg-[#FAF8F5] border border-[#E5DEC9] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#9E7124]">
                Classical 12-Pose Sun Salutation
              </span>
              <h2 className="text-xl font-serif font-bold text-[#143D32] mt-0.5">
                Dosha-Calibrated Pacing ({primaryDosha})
              </h2>
              <p className="text-xs text-charcoal-muted mt-1">{doshaMeta.suryaRounds}</p>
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
