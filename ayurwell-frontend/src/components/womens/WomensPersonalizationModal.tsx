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

export const WomensPersonalizationModal: React.FC<WomensPersonalizationModalProps> = ({
  isOpen,
  onClose,
  currentStage,
  initialProfile,
  onSave,
  isSaving = false,
}) => {
  if (!isOpen) return null;

  const journey = WOMENS_HEALTH_JOURNEYS[currentStage] || WOMENS_HEALTH_JOURNEYS.MENSTRUATION;

  // Form State initialized from initialProfile
  const [stage] = useState<WomensHealthStage>(currentStage);
  const [age, setAge] = useState<number>((initialProfile as any)?.age || 26);
  const [heightCm, setHeightCm] = useState<number>((initialProfile as any)?.heightCm || 162);
  const [weightKg, setWeightKg] = useState<number>((initialProfile as any)?.weightKg || 56);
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
    initialProfile?.lastPeriodDate || new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0]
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
  const [hotFlashFreq, setHotFlashFreq] = useState(
    initialProfile?.hotFlashFrequency || 0
  );
  const [sleepQuality, setSleepQuality] = useState(
    initialProfile?.sleepQualityScore || 8
  );
  const [boneHealthConcerns, setBoneHealthConcerns] = useState(
    initialProfile?.boneHealthConcerns ?? false
  );
  const [pcosDiagnosed, setPcosDiagnosed] = useState(
    initialProfile?.pcosDiagnosed ?? (currentStage === 'PCOS')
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

  // Allergies & Conditions multi-select
  const [selectedAllergies, setSelectedAllergies] = useState<string[]>(
    initialProfile?.allergies || []
  );
  const [selectedConditions, setSelectedConditions] = useState<string[]>(
    initialProfile?.medicalConditions || []
  );

  const toggleAllergy = (allergy: string) => {
    setSelectedAllergies((prev) =>
      prev.includes(allergy) ? prev.filter((a) => a !== allergy) : [...prev, allergy]
    );
  };

  const toggleCondition = (cond: string) => {
    setSelectedConditions((prev) =>
      prev.includes(cond) ? prev.filter((c) => c !== cond) : [...prev, cond]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const parsedBmi = parseFloat(liveBmi) || 21.3;

    const payload: WomensHealthProfileRequest = {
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
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto border border-ivory-dark shadow-2xl">
        
        {/* MODAL HEADER */}
        <div className="flex items-center justify-between border-b border-ivory-dark pb-4 mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-forest/10 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-gold" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-forest uppercase tracking-wider block">
                Personalized Care Configuration
              </span>
              <h3 className="text-xl sm:text-2xl font-serif font-bold text-forest-dark">
                {journey.title} Personalization
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-ivory text-charcoal/60 hover:text-charcoal transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* USER BIOMETRIC & PHYSIOLOGY CONTEXT (ICMR-NIN 2024 REFERENCE) */}
          <div className="bg-ivory/60 p-5 rounded-2xl border border-ivory-dark space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-xs font-bold text-forest uppercase tracking-wider">
                <Sparkles className="w-4 h-4 text-gold" />
                <span>Biometric & Body Composition (ICMR-NIN 2024 Reference)</span>
              </div>
              <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                liveBmiCat.includes('Normal') 
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : liveBmiCat.includes('Underweight')
                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                  : 'bg-rose-50 text-rose-800 border-rose-200'
              }`}>
                BMI {liveBmi} • {liveBmiCat}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">
                  Age (Years)
                </label>
                <input
                  type="number"
                  min="13"
                  max="90"
                  value={age}
                  onChange={(e) => setAge(parseInt(e.target.value) || 26)}
                  className="w-full px-3 py-2 rounded-xl border border-ivory-dark bg-white text-xs font-semibold focus:ring-1 focus:ring-forest"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">
                  Height (cm)
                </label>
                <input
                  type="number"
                  min="120"
                  max="220"
                  value={heightCm}
                  onChange={(e) => setHeightCm(parseInt(e.target.value) || 162)}
                  className="w-full px-3 py-2 rounded-xl border border-ivory-dark bg-white text-xs font-semibold focus:ring-1 focus:ring-forest"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">
                  Weight (kg)
                </label>
                <input
                  type="number"
                  min="30"
                  max="180"
                  step="0.5"
                  value={weightKg}
                  onChange={(e) => setWeightKg(parseFloat(e.target.value) || 56)}
                  className="w-full px-3 py-2 rounded-xl border border-ivory-dark bg-white text-xs font-semibold focus:ring-1 focus:ring-forest"
                />
              </div>
            </div>

            {/* Activity Level Selector */}
            <div>
              <label className="block text-xs font-bold text-charcoal mb-1.5">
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
                    className={`p-2 rounded-xl text-left border transition-all ${
                      activityLevel === act.label
                        ? 'bg-forest text-white border-forest shadow-sm'
                        : 'bg-white text-charcoal border-ivory-dark hover:border-forest/40'
                    }`}
                  >
                    <div className="text-xs font-bold">{act.label}</div>
                    <div className={`text-[10px] ${activityLevel === act.label ? 'text-white/80' : 'text-charcoal/60'}`}>{act.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Prakriti Constitution */}
            <div>
              <label className="block text-xs font-bold text-charcoal mb-1.5">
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
                    className={`text-xs px-3 py-1.5 rounded-xl font-bold border transition-all ${
                      prakriti.toUpperCase() === dosha
                        ? 'bg-forest text-white border-forest shadow-2xs'
                        : 'bg-white text-charcoal/80 border-ivory-dark hover:border-forest/40'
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
            <label className="block text-xs font-bold text-charcoal uppercase tracking-wider mb-2">
              Dietary Preference
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {['Vegetarian', 'Vegan', 'Eggetarian', 'Non-Vegetarian', 'Lactose-Free'].map((pref) => (
                <button
                  type="button"
                  key={pref}
                  onClick={() => setDietaryPreference(pref)}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all text-center ${
                    dietaryPreference === pref
                      ? 'bg-forest text-white border-forest shadow-sm'
                      : 'bg-ivory text-charcoal border-ivory-dark hover:border-forest/40'
                  }`}
                >
                  {pref}
                </button>
              ))}
            </div>
          </div>

          {/* JOURNEY-SPECIFIC FIELDS */}
          <div className="bg-ivory/60 p-5 rounded-2xl border border-ivory-dark space-y-4">
            <div className="flex items-center space-x-2 text-xs font-bold text-forest uppercase tracking-wider">
              <Calendar className="w-4 h-4 text-gold" />
              <span>Journey-Specific Inputs ({journey.badge})</span>
            </div>

            {/* A. MENSTRUATION FIELDS */}
            {stage === 'MENSTRUATION' && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-charcoal mb-1">
                      Cycle Length (Days)
                    </label>
                    <input
                      type="number"
                      min="20"
                      max="45"
                      value={cycleLengthDays}
                      onChange={(e) => setCycleLengthDays(parseInt(e.target.value) || 28)}
                      className="w-full px-3 py-2 rounded-xl border border-ivory-dark bg-white text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-charcoal mb-1">
                      Period Duration (Days)
                    </label>
                    <input
                      type="number"
                      min="2"
                      max="10"
                      value={periodDurationDays}
                      onChange={(e) => setPeriodDurationDays(parseInt(e.target.value) || 5)}
                      className="w-full px-3 py-2 rounded-xl border border-ivory-dark bg-white text-xs font-semibold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">
                    First Day of Last Period (LMP)
                  </label>
                  <input
                    type="date"
                    value={lastPeriodDate}
                    onChange={(e) => setLastPeriodDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-ivory-dark bg-white text-xs font-semibold"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block text-xs font-bold text-charcoal mb-1.5">
                      Menstrual Flow Level
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {['Light', 'Medium', 'Heavy'].map((fl) => (
                        <button
                          type="button"
                          key={fl}
                          onClick={() => setFlowLevel(fl)}
                          className={`py-1.5 px-2 rounded-xl text-xs font-bold border transition-all text-center ${
                            flowLevel === fl
                              ? 'bg-rose-700 text-white border-rose-700 shadow-2xs'
                              : 'bg-white text-charcoal border-ivory-dark hover:border-rose-300'
                          }`}
                        >
                          {fl}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-charcoal mb-1.5">
                      Cramps / Dysmenorrhea
                    </label>
                    <div className="grid grid-cols-4 gap-1">
                      {['None', 'Mild', 'Moderate', 'Severe'].map((cr) => (
                        <button
                          type="button"
                          key={cr}
                          onClick={() => setCrampsSeverity(cr)}
                          className={`py-1.5 px-1.5 rounded-xl text-[11px] font-bold border transition-all text-center ${
                            crampsSeverity === cr
                              ? 'bg-amber-700 text-white border-amber-700 shadow-2xs'
                              : 'bg-white text-charcoal border-ivory-dark hover:border-amber-300'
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
                <div className="flex items-center space-x-3 bg-white p-3 rounded-xl border border-ivory-dark">
                  <input
                    type="checkbox"
                    id="pcosCheck"
                    checked={pcosDiagnosed}
                    onChange={(e) => setPcosDiagnosed(e.target.checked)}
                    className="w-4 h-4 rounded text-forest focus:ring-forest"
                  />
                  <label htmlFor="pcosCheck" className="text-xs font-bold text-charcoal cursor-pointer">
                    Clinically diagnosed with PCOS / PCOD by a gynecologist or endocrinologist
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">
                    Average Cycle Length (Days)
                  </label>
                  <input
                    type="number"
                    min="21"
                    max="180"
                    value={cycleLengthDays}
                    onChange={(e) => setCycleLengthDays(parseInt(e.target.value) || 35)}
                    className="w-full px-3 py-2 rounded-xl border border-ivory-dark bg-white text-xs font-semibold"
                  />
                </div>
              </div>
            )}

            {/* C. PREGNANCY FIELDS */}
            {stage === 'PREGNANCY' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">
                    Current Active Trimester
                  </label>
                  <select
                    value={trimester}
                    onChange={(e) => setTrimester(parseInt(e.target.value) || 1)}
                    className="w-full px-3 py-2 rounded-xl border border-ivory-dark bg-white text-xs font-bold text-forest"
                  >
                    <option value={1}>Trimester 1 (Weeks 1 to 12) – Embryonic Development</option>
                    <option value={2}>Trimester 2 (Weeks 13 to 26) – Fetal Growth & Skeletal Formation</option>
                    <option value={3}>Trimester 3 (Weeks 27 to 40) – Rapid Maternal Blood & Brain Expansion</option>
                  </select>
                </div>
              </div>
            )}

            {/* D. POSTPARTUM FIELDS */}
            {stage === 'POSTPARTUM' && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-charcoal mb-1">
                      Delivery Method
                    </label>
                    <select
                      value={deliveryType}
                      onChange={(e) => setDeliveryType(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-ivory-dark bg-white text-xs font-bold text-charcoal"
                    >
                      <option value="Vaginal">Normal Vaginal Delivery</option>
                      <option value="Cesarean">Cesarean Section (C-Section)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-charcoal mb-1">
                      Days Postpartum (Recovery Timeline)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="365"
                      value={daysPostpartum}
                      onChange={(e) => setDaysPostpartum(parseInt(e.target.value) || 14)}
                      className="w-full px-3 py-2 rounded-xl border border-ivory-dark bg-white text-xs font-semibold"
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-3 bg-white p-3 rounded-xl border border-ivory-dark">
                  <input
                    type="checkbox"
                    id="bfCheck"
                    checked={isBreastfeeding}
                    onChange={(e) => setIsBreastfeeding(e.target.checked)}
                    className="w-4 h-4 rounded text-forest focus:ring-forest"
                  />
                  <label htmlFor="bfCheck" className="text-xs font-bold text-charcoal cursor-pointer">
                    Currently Breastfeeding / Chestfeeding (requires ~500 kcal & 15g extra protein)
                  </label>
                </div>
              </div>
            )}

            {/* E. MENOPAUSE FIELDS */}
            {stage === 'MENOPAUSE' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">
                    Menopause Life Stage
                  </label>
                  <select
                    value={menopauseStage}
                    onChange={(e) => setMenopauseStage(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-ivory-dark bg-white text-xs font-bold text-charcoal"
                  >
                    <option value="Perimenopause">Perimenopause (Irregular cycles & vasomotor shifts)</option>
                    <option value="Menopause">Menopause (12 consecutive months without a period)</option>
                    <option value="Postmenopause">Postmenopause (Long-term bone & heart vitality)</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-charcoal mb-1">
                      Hot Flashes / Day
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="30"
                      value={hotFlashFreq}
                      onChange={(e) => setHotFlashFreq(parseInt(e.target.value) || 0)}
                      className="w-full px-3 py-2 rounded-xl border border-ivory-dark bg-white text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-charcoal mb-1">
                      Sleep Quality (1 to 10)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={sleepQuality}
                      onChange={(e) => setSleepQuality(parseInt(e.target.value) || 8)}
                      className="w-full px-3 py-2 rounded-xl border border-ivory-dark bg-white text-xs font-semibold"
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-3 bg-white p-3 rounded-xl border border-ivory-dark">
                  <input
                    type="checkbox"
                    id="boneCheck"
                    checked={boneHealthConcerns}
                    onChange={(e) => setBoneHealthConcerns(e.target.checked)}
                    className="w-4 h-4 rounded text-forest focus:ring-forest"
                  />
                  <label htmlFor="boneCheck" className="text-xs font-bold text-charcoal cursor-pointer">
                    Diagnosed Osteopenia / Osteoporosis or family history of bone loss
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* ALLERGIES SELECTION */}
          <div>
            <label className="block text-xs font-bold text-charcoal uppercase tracking-wider mb-2">
              Food Allergies & Intolerances
            </label>
            <div className="flex flex-wrap gap-1.5">
              {COMMON_ALLERGIES.map((allergy) => {
                const isSelected = selectedAllergies.includes(allergy);
                return (
                  <button
                    type="button"
                    key={allergy}
                    onClick={() => toggleAllergy(allergy)}
                    className={`text-xs px-3 py-1.5 rounded-xl font-bold border transition-all ${
                      isSelected
                        ? 'bg-rose-600 text-white border-rose-600 shadow-2xs'
                        : 'bg-white text-charcoal/70 border-ivory-dark hover:border-rose-400'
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
            <label className="block text-xs font-bold text-charcoal uppercase tracking-wider mb-2">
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
                    className={`text-xs px-3 py-1.5 rounded-xl font-bold border transition-all ${
                      isSelected
                        ? 'bg-amber-700 text-white border-amber-700 shadow-2xs'
                        : 'bg-white text-charcoal/70 border-ivory-dark hover:border-amber-500'
                    }`}
                  >
                    {isSelected ? `✓ ${cond}` : `+ ${cond}`}
                  </button>
                );
              })}
            </div>
          </div>

          {/* MODAL ACTION BUTTONS */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-ivory-dark">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-2xl border border-ivory-dark text-xs font-bold text-charcoal hover:bg-ivory"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2.5 rounded-2xl bg-forest hover:bg-forest-light text-white text-xs font-bold flex items-center space-x-2 shadow-md transition-all"
            >
              {isSaving ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4 text-gold" />
              )}
              <span>Save Profile & Recalibrate</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
