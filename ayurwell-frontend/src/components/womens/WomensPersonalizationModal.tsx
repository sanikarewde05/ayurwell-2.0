import React, { useState } from 'react';
import type {
  WomensHealthStage,
  WomensHealthProfileData,
  WomensHealthProfileRequest,
} from '../../types';
import { WOMENS_HEALTH_JOURNEYS } from '../../data/womensHealthData';
import {
  Sparkles,
  Save,
  X,
  Calendar,
  RefreshCw,
} from 'lucide-react';

interface WomensPersonalizationModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentStage: WomensHealthStage;
  initialProfile?: WomensHealthProfileData | null;
  onSave: (data: WomensHealthProfileRequest) => Promise<void>;
  isSaving?: boolean;
}

const COMMON_ALLERGIES = [
  'Dairy / Lactose',
  'Peanuts',
  'Tree Nuts',
  'Gluten / Wheat',
  'Soy',
  'Eggs',
  'Shellfish',
  'Sesame',
];

const COMMON_CONDITIONS = [
  'PCOS / PCOD',
  'Hypothyroidism',
  'Iron Deficiency Anemia',
  'Gestational Diabetes',
  'Hypertension',
  'Digestive Sensitivity',
];

const getDefaultLastPeriodDate = () =>
  new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0];

export const WomensPersonalizationModal: React.FC<WomensPersonalizationModalProps> = (props) => {
  if (!props.isOpen) return null;
  return <WomensPersonalizationModalContent {...props} />;
};

const WomensPersonalizationModalContent: React.FC<WomensPersonalizationModalProps> = ({
  onClose,
  currentStage,
  initialProfile,
  onSave,
  isSaving = false,
}) => {
  // Form State initialized from initialProfile
  const [stage, setStage] = useState<WomensHealthStage>(currentStage);
  const journey = WOMENS_HEALTH_JOURNEYS[stage] || WOMENS_HEALTH_JOURNEYS.MENSTRUATION;
  const [ageInput, setAgeInput] = useState<string>(String((initialProfile as any)?.age || 26));
  const [heightInput, setHeightInput] = useState<string>(String((initialProfile as any)?.heightCm || 162));
  const [weightInput, setWeightInput] = useState<string>(String((initialProfile as any)?.weightKg || 56));
  const age = Math.max(13, Math.min(90, parseInt(ageInput, 10) || 26));
  const heightCm = Math.max(120, Math.min(220, parseFloat(heightInput) || 162));
  const weightKg = Math.max(30, Math.min(180, parseFloat(weightInput) || 56));
  const [activityLevel, setActivityLevel] = useState<string>((initialProfile as any)?.activityLevel || 'Moderately Active');
  const [prakriti, setPrakriti] = useState<string>((initialProfile as any)?.prakriti || 'PITTA-KAPHA');
  const [dietaryPreference, setDietaryPreference] = useState(
    initialProfile?.dietaryPreference || 'Vegetarian'
  );
  const [cycleLengthDays, setCycleLengthDays] = useState(
    initialProfile?.cycleLengthDays || 28
  );
  const [periodDurationDays, setPeriodDurationDays] = useState(
    initialProfile?.periodDurationDays || 5
  );
  const [lastPeriodDate, setLastPeriodDate] = useState(
    () => initialProfile?.lastPeriodDate || getDefaultLastPeriodDate()
  );
  const [flowLevel, setFlowLevel] = useState<string>(
    (initialProfile as any)?.flowLevel || 'Medium'
  );
  const [crampsSeverity, setCrampsSeverity] = useState<string>(
    (initialProfile as any)?.crampsSeverity || 'Mild'
  );
  const [trimester, setTrimester] = useState(initialProfile?.trimester || 1);
  const [isBreastfeeding, setIsBreastfeeding] = useState(
    initialProfile?.isBreastfeeding ?? true
  );
  const [deliveryType, setDeliveryType] = useState<string>(
    initialProfile?.deliveryType || 'Vaginal'
  );
  const [daysPostpartum, setDaysPostpartum] = useState(
    initialProfile?.daysPostpartum || 21
  );
  const [menopauseStage, setMenopauseStage] = useState<string>(
    initialProfile?.menopauseStage || 'Perimenopause'
  );
  const [hotFlashInput, setHotFlashInput] = useState<string>(
    String(initialProfile?.hotFlashFrequency ?? 0)
  );
  const [sleepQualityInput, setSleepQualityInput] = useState<string>(
    String(initialProfile?.sleepQualityScore ?? 8)
  );
  const hotFlashFreq = Math.max(0, Math.min(30, parseInt(hotFlashInput, 10) || 0));
  const sleepQuality = Math.max(1, Math.min(10, parseInt(sleepQualityInput, 10) || 8));
  const [boneHealthConcerns, setBoneHealthConcerns] = useState(
    initialProfile?.boneHealthConcerns ?? false
  );
  const [pcosDiagnosed, setPcosDiagnosed] = useState(
    initialProfile?.pcosDiagnosed ?? (currentStage === 'PCOS')
  );
  const [menstrualRegularity, setMenstrualRegularity] = useState<string>(
    (initialProfile as any)?.menstrualRegularity || 'Irregular'
  );
  const [gestationalWeeksInput, setGestationalWeeksInput] = useState<string>(
    String((initialProfile as any)?.gestationalWeeks ?? 16)
  );
  const [prePregnancyWeightInput, setPrePregnancyWeightInput] = useState<string>(
    String((initialProfile as any)?.prePregnancyWeightKg ?? ((initialProfile as any)?.weightKg || 55))
  );
  const [multiplePregnancy, setMultiplePregnancy] = useState<boolean>(
    (initialProfile as any)?.multiplePregnancy ?? false
  );
  const [bloodPressure, setBloodPressure] = useState<string>(
    (initialProfile as any)?.bloodPressure || ''
  );
  const [bloodSugarInput, setBloodSugarInput] = useState<string>(
    (initialProfile as any)?.bloodSugarMgDl != null ? String((initialProfile as any).bloodSugarMgDl) : ''
  );
  const [haemoglobinInput, setHaemoglobinInput] = useState<string>(
    (initialProfile as any)?.haemoglobinGdl != null ? String((initialProfile as any).haemoglobinGdl) : ''
  );
  const [doctorInstructions, setDoctorInstructions] = useState<string>(
    (initialProfile as any)?.doctorInstructions || ''
  );
  const [medicationsText, setMedicationsText] = useState<string>(
    ((initialProfile as any)?.currentMedications || []).join(', ')
  );
  const [dailyIronTarget] = useState(
    initialProfile?.dailyIronTargetMg || 29.0
  );

  // Live BMI calculation
  const liveBmi = (weightKg / Math.pow(heightCm / 100, 2)).toFixed(1);
  const liveBmiCat =
    parseFloat(liveBmi) < 18.5
      ? 'Underweight'
      : parseFloat(liveBmi) <= 22.9
        ? 'Normal (ICMR-NIN Asian Range)'
        : parseFloat(liveBmi) <= 24.9
          ? 'Overweight'
          : 'Obese';

  // Allergies (text box + quick chips) & Conditions multi-select
  const [allergyText, setAllergyText] = useState<string>(
    (initialProfile?.allergies || []).join(', ')
  );
  const selectedAllergies = allergyText
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const [selectedConditions, setSelectedConditions] = useState<string[]>(
    initialProfile?.medicalConditions || []
  );

  const toggleAllergy = (allergy: string) => {
    const exists = selectedAllergies.some((a) => a.toLowerCase() === allergy.toLowerCase());
    const next = exists
      ? selectedAllergies.filter((a) => a.toLowerCase() !== allergy.toLowerCase())
      : [...selectedAllergies, allergy];
    setAllergyText(next.join(', '));
  };

  const toggleCondition = (cond: string) => {
    setSelectedConditions((prev) =>
      prev.includes(cond) ? prev.filter((c) => c !== cond) : [...prev, cond]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const parsedBmi = parseFloat(liveBmi) || 21.3;

    const payload: WomensHealthProfileRequest & Record<string, any> = {
      stage,
      age,
      heightCm,
      weightKg,
      activityLevel,
      prakriti,
      bmi: parsedBmi,
      flowLevel: stage === 'MENSTRUATION' ? flowLevel : undefined,
      crampsSeverity: stage === 'MENSTRUATION' ? crampsSeverity : undefined,
      cycleLengthDays: stage === 'MENSTRUATION' || stage === 'PCOS' ? cycleLengthDays : undefined,
      periodDurationDays: stage === 'MENSTRUATION' ? periodDurationDays : undefined,
      lastPeriodDate: stage === 'MENSTRUATION' ? lastPeriodDate : undefined,
      trimester: stage === 'PREGNANCY' ? trimester : undefined,
      isBreastfeeding: stage === 'POSTPARTUM' ? isBreastfeeding : undefined,
      deliveryType: stage === 'POSTPARTUM' ? deliveryType : undefined,
      daysPostpartum: stage === 'POSTPARTUM' ? daysPostpartum : undefined,
      menopauseStage: stage === 'MENOPAUSE' ? menopauseStage : undefined,
      hotFlashFrequency: stage === 'MENOPAUSE' ? hotFlashFreq : undefined,
      sleepQualityScore: stage === 'MENOPAUSE' ? sleepQuality : undefined,
      boneHealthConcerns: stage === 'MENOPAUSE' ? boneHealthConcerns : undefined,
      pcosDiagnosed: stage === 'PCOS' ? pcosDiagnosed : undefined,
      menstrualRegularity: stage === 'PCOS' ? menstrualRegularity : undefined,
      gestationalWeeks: stage === 'PREGNANCY' ? (parseInt(gestationalWeeksInput, 10) || 16) : undefined,
      prePregnancyWeightKg: stage === 'PREGNANCY' ? (parseFloat(prePregnancyWeightInput) || weightKg) : undefined,
      multiplePregnancy: stage === 'PREGNANCY' ? multiplePregnancy : undefined,
      bloodPressure: bloodPressure.trim() || undefined,
      bloodSugarMgDl: bloodSugarInput.trim() ? parseFloat(bloodSugarInput) : undefined,
      haemoglobinGdl: haemoglobinInput.trim() ? parseFloat(haemoglobinInput) : undefined,
      doctorInstructions: doctorInstructions.trim() || undefined,
      currentMedications: medicationsText.split(',').map((s) => s.trim()).filter(Boolean),
      dietaryPreference,
      dailyIronTargetMg: dailyIronTarget,
      allergies: selectedAllergies,
      medicalConditions: selectedConditions,
    };

    await onSave(payload);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#FFF8F4] rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border-2 border-[#174B3A]/25 shadow-2xl text-[#263B32]">

        {/* MODAL HEADER — Deep Emerald with Gold & Berry Pink accents */}
        <div className="bg-gradient-to-r from-[#174B3A] via-[#1C5B46] to-[#174B3A] px-6 sm:px-8 py-5 flex items-center justify-between border-b-4 border-[#F3B94F] rounded-t-3xl">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-[#F3B94F] flex items-center justify-center shadow-sm">
              <Sparkles className="w-5 h-5 text-[#174B3A]" />
            </div>
            <div>
              <span className="text-[13px] font-extrabold text-[#F7C7D5] uppercase tracking-wider block">
                Personalized Care Configuration
              </span>
              <h3 className="text-2xl sm:text-2xl font-serif font-bold text-white">
                {journey.title} Personalization
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-[#D94F76] hover:bg-[#BE3E63] text-white transition-colors cursor-pointer shadow-xs"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">

          {/* HEALTH CONDITION SELECTOR (Editable inside Update Profile) */}
          <div className="bg-[#FFF8F4] p-4 rounded-2xl border-2 border-[#E6D9CE] space-y-2">
            <label className="block text-xs font-extrabold uppercase tracking-wider text-[#174B3A]">
              Primary Women&apos;s Health Condition
            </label>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'MENSTRUATION', label: 'Menstruation Care' },
                  { id: 'PCOS', label: 'PCOS Care' },
                  { id: 'MENOPAUSE', label: 'Menopause Care' },
                  { id: 'POSTPARTUM', label: 'Postpartum Care' },
                  { id: 'PREGNANCY', label: 'Pregnancy Care' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setStage(opt.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 transition-all cursor-pointer ${stage === opt.id
                    ? 'bg-[#174B3A] text-white border-[#174B3A] shadow-xs'
                    : 'bg-white text-[#263B32] border-[#E6D9CE] hover:border-[#D94F76]'
                    }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* USER BIOMETRIC & PHYSIOLOGY CONTEXT (ICMR-NIN 2024 REFERENCE) */}
          <div className="bg-[#E8F0E7]/70 p-5 rounded-2xl border-2 border-[#174B3A]/15 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center space-x-2 text-sm font-extrabold text-[#174B3A] uppercase tracking-wider">
                <Sparkles className="w-4 h-4 text-[#D94F76]" />
                <span>Biometric & Body Composition (ICMR-NIN 2024 Reference)</span>
              </div>
              <span className={`text-[13px] font-extrabold px-3 py-0.5 rounded-full border ${liveBmiCat.includes('Normal')
                ? 'bg-[#174B3A] text-white border-[#174B3A]'
                : liveBmiCat.includes('Underweight')
                  ? 'bg-[#F1E2C9] text-[#8F6214] border-[#F3B94F]'
                  : 'bg-[#FDEBF0] text-[#D94F76] border-[#D94F76]/40'
                }`}>
                BMI {liveBmi} • {liveBmiCat}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-sm font-bold text-[#174B3A] mb-1">
                  Age (Years)
                </label>
                <input
                  type="number"
                  min="13"
                  max="90"
                  value={ageInput}
                  onChange={(e) => setAgeInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#E6D9CE] bg-white text-sm font-semibold text-[#263B32] focus:outline-none focus:border-[#174B3A]"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-[#174B3A] mb-1">
                  Height (cm)
                </label>
                <input
                  type="number"
                  min="120"
                  max="220"
                  value={heightInput}
                  onChange={(e) => setHeightInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#E6D9CE] bg-white text-sm font-semibold text-[#263B32] focus:outline-none focus:border-[#174B3A]"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-[#174B3A] mb-1">
                  Weight (kg)
                </label>
                <input
                  type="number"
                  min="30"
                  max="180"
                  step="0.5"
                  value={weightInput}
                  onChange={(e) => setWeightInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#E6D9CE] bg-white text-sm font-semibold text-[#263B32] focus:outline-none focus:border-[#174B3A]"
                />
              </div>
            </div>

            {/* Activity Level Selector */}
            <div>
              <label className="block text-sm font-bold text-[#174B3A] mb-1.5">
                Physical Activity Level (PAL Factor)
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: 'Sedentary', desc: 'Desk job, minimal exercise (1.2x)' },
                  { label: 'Moderately Active', desc: 'Active commute, regular yoga (1.55x)' },
                  { label: 'Heavy Work', desc: 'Athletic, high-energy labor (1.75x)' }
                ].map((act) => (
                  <button
                    type="button"
                    key={act.label}
                    onClick={() => setActivityLevel(act.label)}
                    className={`p-2.5 rounded-xl text-left border-2 transition-all cursor-pointer ${activityLevel === act.label
                      ? 'bg-[#174B3A] text-white border-[#174B3A] shadow-sm'
                      : 'bg-[#FFF8F4] text-[#263B32] border-[#E6D9CE] hover:border-[#D94F76] hover:bg-[#FDEBF0]'
                      }`}
                  >
                    <div className="text-sm font-bold">{act.label}</div>
                    <div className={`text-xs ${activityLevel === act.label ? 'text-[#E8F0E7]' : 'text-[#56695F]'}`}>{act.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Prakriti Constitution */}
            <div>
              <label className="block text-sm font-bold text-[#174B3A] mb-1.5">
                Ayurvedic Prakriti Constitution
              </label>
              <div className="flex flex-wrap gap-1.5">
                {[
                  'VATA',
                  'PITTA',
                  'KAPHA',
                  'VATA-PITTA',
                  'PITTA-KAPHA',
                  'VATA-KAPHA',
                  'TRIDOSHA'
                ].map((dosha) => (
                  <button
                    type="button"
                    key={dosha}
                    onClick={() => setPrakriti(dosha)}
                    className={`text-sm px-3 py-1.5 rounded-xl font-bold border transition-all cursor-pointer ${prakriti.toUpperCase() === dosha
                      ? 'bg-[#174B3A] text-white border-[#174B3A] shadow-xs'
                      : 'bg-[#FFF8F4] text-[#263B32] border-[#E6D9CE] hover:border-[#D94F76] hover:bg-[#FDEBF0]'
                      }`}
                  >
                    {dosha}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* DIETARY PREFERENCE SELECTOR */}
          <div>
            <label className="block text-sm font-extrabold text-[#D94F76] uppercase tracking-wider mb-2">
              Dietary Preference
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {['Vegetarian', 'Vegan', 'Eggetarian', 'Non-Vegetarian', 'Lactose-Free'].map((pref) => (
                <button
                  type="button"
                  key={pref}
                  onClick={() => setDietaryPreference(pref)}
                  className={`py-2 px-3 rounded-xl text-sm font-bold border-2 transition-all text-center cursor-pointer ${dietaryPreference === pref
                    ? 'bg-[#174B3A] text-white border-[#174B3A] shadow-sm'
                    : 'bg-[#FFF8F4] text-[#263B32] border-[#E6D9CE] hover:border-[#D94F76] hover:bg-[#FDEBF0]'
                    }`}
                >
                  {pref}
                </button>
              ))}
            </div>
          </div>

          {/* JOURNEY-SPECIFIC FIELDS */}
          <div className="bg-[#F4EAF1]/70 p-5 rounded-2xl border-2 border-[#80516F]/20 space-y-4">
            <div className="flex items-center space-x-2 text-sm font-extrabold text-[#80516F] uppercase tracking-wider">
              <Calendar className="w-4 h-4 text-[#D94F76]" />
              <span>Journey-Specific Inputs ({journey.badge})</span>
            </div>

            {/* A. MENSTRUATION FIELDS */}
            {stage === 'MENSTRUATION' && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-bold text-[#263B32] mb-1">
                      Cycle Length (Days)
                    </label>
                    <input
                      type="number"
                      min="20"
                      max="45"
                      value={cycleLengthDays}
                      onChange={(e) => setCycleLengthDays(parseInt(e.target.value) || 28)}
                      className="w-full px-3 py-2 rounded-xl border border-[#E6D9CE] bg-white text-sm font-semibold text-[#263B32] focus:outline-none focus:border-[#174B3A]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-[#263B32] mb-1">
                      Period Duration (Days)
                    </label>
                    <input
                      type="number"
                      min="2"
                      max="10"
                      value={periodDurationDays}
                      onChange={(e) => setPeriodDurationDays(parseInt(e.target.value) || 5)}
                      className="w-full px-3 py-2 rounded-xl border border-[#E6D9CE] bg-white text-sm font-semibold text-[#263B32] focus:outline-none focus:border-[#174B3A]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-[#263B32] mb-1">
                    First Day of Last Period (LMP)
                  </label>
                  <input
                    type="date"
                    value={lastPeriodDate}
                    onChange={(e) => setLastPeriodDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E6D9CE] bg-white text-sm font-semibold text-[#263B32] focus:outline-none focus:border-[#174B3A]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block text-sm font-bold text-[#263B32] mb-1.5">
                      Menstrual Flow Level
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {['Light', 'Medium', 'Heavy'].map((fl) => (
                        <button
                          type="button"
                          key={fl}
                          onClick={() => setFlowLevel(fl)}
                          className={`py-1.5 px-2 rounded-xl text-sm font-bold border transition-all text-center cursor-pointer ${flowLevel === fl
                            ? 'bg-[#174B3A] text-white border-[#174B3A] shadow-xs'
                            : 'bg-[#FFF8F4] text-[#263B32] border-[#E6D9CE] hover:bg-[#FDEBF0]'
                            }`}
                        >
                          {fl}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-[#263B32] mb-1.5">
                      Cramps / Dysmenorrhea
                    </label>
                    <div className="grid grid-cols-4 gap-1">
                      {['None', 'Mild', 'Moderate', 'Severe'].map((cr) => (
                        <button
                          type="button"
                          key={cr}
                          onClick={() => setCrampsSeverity(cr)}
                          className={`py-1.5 px-1.5 rounded-xl text-[13px] font-bold border transition-all text-center cursor-pointer ${crampsSeverity === cr
                            ? 'bg-[#174B3A] text-white border-[#174B3A] shadow-xs'
                            : 'bg-[#FFF8F4] text-[#263B32] border-[#E6D9CE] hover:bg-[#FDEBF0]'
                            }`}
                        >
                          {cr}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* B. PCOS FIELDS */}
            {stage === 'PCOS' && (
              <div className="space-y-3">
                <div className="flex items-center space-x-3 bg-white p-3 rounded-xl border border-[#E6D9CE]">
                  <input
                    type="checkbox"
                    id="pcosCheck"
                    checked={pcosDiagnosed}
                    onChange={(e) => setPcosDiagnosed(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#174B3A]"
                  />
                  <label htmlFor="pcosCheck" className="text-sm font-bold text-[#263B32] cursor-pointer">
                    Clinically diagnosed with PCOS / PCOD by a gynecologist or endocrinologist
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-bold text-[#263B32] mb-1">
                      Average Cycle Length (Days)
                    </label>
                    <input
                      type="number"
                      min="21"
                      max="180"
                      value={cycleLengthDays}
                      onChange={(e) => setCycleLengthDays(parseInt(e.target.value) || 35)}
                      className="w-full px-3 py-2 rounded-xl border border-[#E6D9CE] bg-white text-sm font-semibold text-[#263B32] focus:outline-none focus:border-[#174B3A]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-[#263B32] mb-1">
                      Menstrual Regularity
                    </label>
                    <select
                      value={menstrualRegularity}
                      onChange={(e) => setMenstrualRegularity(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#E6D9CE] bg-white text-sm font-semibold text-[#263B32] focus:outline-none focus:border-[#174B3A]"
                    >
                      <option value="Regular">Regular (24–35 days)</option>
                      <option value="Irregular">Irregular</option>
                      <option value="Oligomenorrhea">Infrequent (&gt;35 days)</option>
                      <option value="Amenorrhea">Absent (&gt;90 days)</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-[#263B32] mb-1">
                    Current Medications (Optional, comma-separated)
                  </label>
                  <input
                    type="text"
                    value={medicationsText}
                    onChange={(e) => setMedicationsText(e.target.value)}
                    placeholder="e.g. Metformin, Levothyroxine"
                    className="w-full px-3 py-2 rounded-xl border border-[#E6D9CE] bg-white text-sm font-semibold text-[#263B32] focus:outline-none focus:border-[#174B3A]"
                  />
                </div>
              </div>
            )}

            {/* C. PREGNANCY FIELDS */}
            {stage === 'PREGNANCY' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-bold text-[#263B32] mb-1">
                    Current Active Trimester
                  </label>
                  <select
                    value={trimester}
                    onChange={(e) => setTrimester(parseInt(e.target.value) || 1)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E6D9CE] bg-white text-sm font-bold text-[#174B3A] focus:outline-none focus:border-[#174B3A]"
                  >
                    <option value={1}>Trimester 1 (Weeks 1 to 12) – Embryonic Development</option>
                    <option value={2}>Trimester 2 (Weeks 13 to 26) – Fetal Growth & Skeletal Formation</option>
                    <option value={3}>Trimester 3 (Weeks 27 to 40) – Rapid Maternal Blood & Brain Expansion</option>
                  </select>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-bold text-[#263B32] mb-1">
                      Pregnancy Week (1–42)
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={gestationalWeeksInput}
                      onChange={(e) => setGestationalWeeksInput(e.target.value.replace(/[^0-9]/g, ''))}
                      className="w-full px-3 py-2 rounded-xl border border-[#E6D9CE] bg-white text-sm font-semibold text-[#263B32] focus:outline-none focus:border-[#174B3A]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-[#263B32] mb-1">
                      Pre-Pregnancy Weight (kg)
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={prePregnancyWeightInput}
                      onChange={(e) => setPrePregnancyWeightInput(e.target.value.replace(/[^0-9.]/g, ''))}
                      className="w-full px-3 py-2 rounded-xl border border-[#E6D9CE] bg-white text-sm font-semibold text-[#263B32] focus:outline-none focus:border-[#174B3A]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#263B32] mb-1">
                      Blood Pressure (mmHg)
                    </label>
                    <input
                      type="text"
                      value={bloodPressure}
                      onChange={(e) => setBloodPressure(e.target.value)}
                      placeholder="e.g. 120/80"
                      className="w-full px-3 py-2 rounded-xl border border-[#E6D9CE] bg-white text-sm font-semibold text-[#263B32] focus:outline-none focus:border-[#174B3A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#263B32] mb-1">
                      Blood Sugar (mg/dL)
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={bloodSugarInput}
                      onChange={(e) => setBloodSugarInput(e.target.value.replace(/[^0-9.]/g, ''))}
                      placeholder="e.g. 95"
                      className="w-full px-3 py-2 rounded-xl border border-[#E6D9CE] bg-white text-sm font-semibold text-[#263B32] focus:outline-none focus:border-[#174B3A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#263B32] mb-1">
                      Haemoglobin (g/dL)
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={haemoglobinInput}
                      onChange={(e) => setHaemoglobinInput(e.target.value.replace(/[^0-9.]/g, ''))}
                      placeholder="e.g. 11.8"
                      className="w-full px-3 py-2 rounded-xl border border-[#E6D9CE] bg-white text-sm font-semibold text-[#263B32] focus:outline-none focus:border-[#174B3A]"
                    />
                  </div>
                </div>
                <div className="flex items-center space-x-3 bg-white p-3 rounded-xl border border-[#E6D9CE]">
                  <input
                    type="checkbox"
                    id="multiPregCheck"
                    checked={multiplePregnancy}
                    onChange={(e) => setMultiplePregnancy(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#174B3A]"
                  />
                  <label htmlFor="multiPregCheck" className="text-sm font-bold text-[#263B32] cursor-pointer">
                    Multiple pregnancy (twins or more)
                  </label>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#263B32] mb-1">
                    Doctor-Provided Instructions (Optional)
                  </label>
                  <input
                    type="text"
                    value={doctorInstructions}
                    onChange={(e) => setDoctorInstructions(e.target.value)}
                    placeholder="e.g. Low sodium, iron supplementation after lunch"
                    className="w-full px-3 py-2 rounded-xl border border-[#E6D9CE] bg-white text-sm font-semibold text-[#263B32] focus:outline-none focus:border-[#174B3A]"
                  />
                </div>
              </div>
            )}

            {/* D. POSTPARTUM FIELDS */}
            {stage === 'POSTPARTUM' && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-bold text-[#263B32] mb-1">
                      Delivery Method
                    </label>
                    <select
                      value={deliveryType}
                      onChange={(e) => setDeliveryType(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#E6D9CE] bg-white text-sm font-bold text-[#263B32] focus:outline-none focus:border-[#174B3A]"
                    >
                      <option value="Vaginal">Normal Vaginal Delivery</option>
                      <option value="Cesarean">Cesarean Section (C-Section)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-[#263B32] mb-1">
                      Days Postpartum (Recovery Timeline)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="365"
                      value={daysPostpartum}
                      onChange={(e) => setDaysPostpartum(parseInt(e.target.value) || 14)}
                      className="w-full px-3 py-2 rounded-xl border border-[#E6D9CE] bg-white text-sm font-semibold text-[#263B32] focus:outline-none focus:border-[#174B3A]"
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-3 bg-white p-3 rounded-xl border border-[#E6D9CE]">
                  <input
                    type="checkbox"
                    id="bfCheck"
                    checked={isBreastfeeding}
                    onChange={(e) => setIsBreastfeeding(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#174B3A]"
                  />
                  <label htmlFor="bfCheck" className="text-sm font-bold text-[#263B32] cursor-pointer">
                    Currently Breastfeeding / Chestfeeding (requires ~500 kcal & 15g extra protein)
                  </label>
                </div>
              </div>
            )}

            {/* E. MENOPAUSE FIELDS */}
            {stage === 'MENOPAUSE' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-bold text-[#263B32] mb-1">
                    Menopause Life Stage
                  </label>
                  <select
                    value={menopauseStage}
                    onChange={(e) => setMenopauseStage(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E6D9CE] bg-white text-sm font-bold text-[#263B32] focus:outline-none focus:border-[#174B3A]"
                  >
                    <option value="Perimenopause">Perimenopause (Irregular cycles & vasomotor shifts)</option>
                    <option value="Menopause">Menopause (12 consecutive months without a period)</option>
                    <option value="Postmenopause">Postmenopause (Long-term bone & heart vitality)</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-bold text-[#263B32] mb-1">
                      Hot Flashes / Day
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="30"
                      value={hotFlashInput}
                      onChange={(e) => setHotFlashInput(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#E6D9CE] bg-white text-sm font-semibold text-[#263B32] focus:outline-none focus:border-[#174B3A]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-[#263B32] mb-1">
                      Sleep Quality (1 to 10)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={sleepQualityInput}
                      onChange={(e) => setSleepQualityInput(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#E6D9CE] bg-white text-sm font-semibold text-[#263B32] focus:outline-none focus:border-[#174B3A]"
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-3 bg-white p-3 rounded-xl border border-[#E6D9CE]">
                  <input
                    type="checkbox"
                    id="boneCheck"
                    checked={boneHealthConcerns}
                    onChange={(e) => setBoneHealthConcerns(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#174B3A]"
                  />
                  <label htmlFor="boneCheck" className="text-sm font-bold text-[#263B32] cursor-pointer">
                    Diagnosed Osteopenia / Osteoporosis or family history of bone loss
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* ALLERGIES TEXT BOX + QUICK SUGGESTIONS */}
          <div className="space-y-2.5">
            <label htmlFor="womens-allergies-input" className="block text-sm font-extrabold text-[#D94F76] uppercase tracking-wider">
              Food Allergies &amp; Intolerances
            </label>
            <input
              id="womens-allergies-input"
              type="text"
              value={allergyText}
              onChange={(e) => setAllergyText(e.target.value)}
              placeholder="Type allergies separated by commas (e.g. Dairy, Peanuts, Gluten, Sesame, Shellfish)"
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#E6D9CE] bg-white text-sm font-semibold text-[#263B32] placeholder:text-[#8C7A70] focus:outline-none focus:border-[#174B3A]"
            />
            <div className="flex flex-wrap gap-1.5">
              {COMMON_ALLERGIES.map((allergy) => {
                const isSelected = selectedAllergies.includes(allergy);
                return (
                  <button
                    type="button"
                    key={allergy}
                    onClick={() => toggleAllergy(allergy)}
                    className={`text-sm px-3 py-1.5 rounded-xl font-bold border transition-all cursor-pointer ${isSelected
                      ? 'bg-[#174B3A] text-white border-[#174B3A] shadow-xs'
                      : 'bg-[#FFF8F4] text-[#263B32] border-[#E6D9CE] hover:border-[#D94F76] hover:bg-[#FDEBF0]'
                      }`}
                  >
                    {isSelected ? `✓ ${allergy}` : `+ ${allergy}`}
                  </button>
                );
              })}
            </div>
          </div>

          {/* MEDICAL CONDITIONS SELECTION */}
          <div>
            <label className="block text-sm font-extrabold text-[#D94F76] uppercase tracking-wider mb-2">
              Diagnosed Medical Conditions
            </label>
            <div className="flex flex-wrap gap-1.5">
              {COMMON_CONDITIONS.map((cond) => {
                const isSelected = selectedConditions.includes(cond);
                return (
                  <button
                    type="button"
                    key={cond}
                    onClick={() => toggleCondition(cond)}
                    className={`text-sm px-3 py-1.5 rounded-xl font-bold border transition-all cursor-pointer ${isSelected
                      ? 'bg-[#174B3A] text-white border-[#174B3A] shadow-xs'
                      : 'bg-[#FFF8F4] text-[#263B32] border-[#E6D9CE] hover:border-[#D94F76] hover:bg-[#FDEBF0]'
                      }`}
                  >
                    {isSelected ? `✓ ${cond}` : `+ ${cond}`}
                  </button>
                );
              })}
            </div>
          </div>

          {/* MODAL ACTION BUTTONS */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-[#E6D9CE]">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-2xl bg-[#D94F76] hover:bg-[#BE3E63] text-sm font-bold text-white shadow-sm hover:shadow-md transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2.5 rounded-2xl bg-[#174B3A] hover:bg-[#11392C] text-white text-sm font-bold flex items-center space-x-2 shadow-md hover:shadow-lg transition-all cursor-pointer"
            >
              {isSaving ? (
                <RefreshCw className="w-4 h-4 animate-spin text-[#F3B94F]" />
              ) : (
                <Save className="w-4 h-4 text-[#F3B94F]" />
              )}
              <span>Save Profile & Recalibrate</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
