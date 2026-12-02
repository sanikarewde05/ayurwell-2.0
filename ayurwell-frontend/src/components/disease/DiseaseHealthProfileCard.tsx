import React, { useState } from 'react';
import {
  User,
  HeartPulse,
  Pill,
  Activity,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type { DiseaseConditionProfile } from '../../data/diseaseDietData';

interface DiseaseHealthProfileCardProps {
  userProfile: {
    age?: number;
    gender?: string;
    heightCm?: number;
    weightKg?: number;
    primaryDosha?: string;
    activityLevel?: string;
    dietaryPreference?: string;
    allergies?: string[];
  } | null;
  currentCondition: DiseaseConditionProfile;
  subCondition: string;
  onSubConditionChange: (sub: string) => void;
  hasKidneyDisease: boolean;
  onKidneyDiseaseChange: (val: boolean) => void;
  currentMedications: string[];
  onMedicationsChange: (meds: string[]) => void;
  labValues: Record<string, string | number>;
  onLabValuesChange: (labs: Record<string, string | number>) => void;
  onRegenerate: () => void;
  loading?: boolean;
}

const COMMON_MEDICATION_OPTIONS = [
  'Levothyroxine / Thyronorm',
  'Insulin',
  'Glimepiride / Sulfonylurea',
  'Metformin',
  'ACE Inhibitor (Ramipril / Enalapril)',
  'ARB (Telmisartan / Losartan)',
  'Spironolactone (Diuretic)',
  'Statin (Atorvastatin)',
  'Warfarin / Acenocoumarol',
];

export const DiseaseHealthProfileCard: React.FC<DiseaseHealthProfileCardProps> = ({
  userProfile,
  currentCondition,
  subCondition,
  onSubConditionChange,
  hasKidneyDisease,
  onKidneyDiseaseChange,
  currentMedications,
  onMedicationsChange,
  labValues,
  onLabValuesChange,
  onRegenerate,
  loading = false,
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [customMed, setCustomMed] = useState('');

  // Calculate BMI if height and weight available
  const bmi =
    userProfile?.weightKg && userProfile?.heightCm
      ? (
          userProfile.weightKg /
          Math.pow(userProfile.heightCm / 100, 2)
        ).toFixed(1)
      : '22.4';

  const toggleMedication = (med: string) => {
    if (currentMedications.includes(med)) {
      onMedicationsChange(currentMedications.filter((m) => m !== med));
    } else {
      onMedicationsChange([...currentMedications, med]);
    }
  };

  const addCustomMedication = () => {
    if (customMed.trim() && !currentMedications.includes(customMed.trim())) {
      onMedicationsChange([...currentMedications, customMed.trim()]);
      setCustomMed('');
    }
  };

  const handleLabChange = (key: string, value: string) => {
    onLabValuesChange({
      ...labValues,
      [key]: value,
    });
  };

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-[#E7E0D3] space-y-6">
      {/* HEADER WITH USER INFO */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-5">
        <div className="flex items-center gap-4">
          <div className="w-13 h-13 rounded-2xl bg-[#1B4D3E]/10 text-[#1B4D3E] flex items-center justify-center font-serif font-bold text-xl">
            <User className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                Prakriti: {userProfile?.primaryDosha || 'Tridosha'}
              </span>
              <span className="text-[11px] font-medium text-gray-500">
                {userProfile?.dietaryPreference || 'Vegetarian'}
              </span>
            </div>
            <h3 className="text-xl font-serif font-bold text-gray-900 mt-0.5">
              Your Health Profile
            </h3>
          </div>
        </div>

        {/* PROFILE CHIPS */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="bg-[#FAF7F2] border border-[#E7E0D3] px-3 py-1.5 rounded-xl font-medium text-gray-700">
            Age: {userProfile?.age || 32} yrs
          </span>
          <span className="bg-[#FAF7F2] border border-[#E7E0D3] px-3 py-1.5 rounded-xl font-medium text-gray-700">
            BMI: {bmi} kg/m²
          </span>
          <span className="bg-[#FAF7F2] border border-[#E7E0D3] px-3 py-1.5 rounded-xl font-medium text-gray-700">
            Activity: {userProfile?.activityLevel || 'Moderate'}
          </span>
          {userProfile?.allergies && userProfile.allergies.length > 0 && (
            <span className="bg-rose-50 border border-rose-200 text-rose-800 px-3 py-1.5 rounded-xl font-medium">
              Allergies: {userProfile.allergies.join(', ')}
            </span>
          )}
        </div>
      </div>

      {/* SUB-CONDITION SELECTOR (IF APPLICABLE) */}
      {currentCondition.subConditions && currentCondition.subConditions.length > 0 && (
        <div className="bg-[#FAF7F2] p-4 sm:p-5 rounded-2xl border border-[#E7E0D3] space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold uppercase tracking-wider text-[#1B4D3E] flex items-center gap-1.5">
              <Activity className="w-4 h-4" /> Select Type / Pathway
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            {currentCondition.subConditions.map((sub) => {
              const isSelected =
                subCondition === sub.id ||
                (!subCondition && sub.id === currentCondition.subConditions![0].id);
              return (
                <button
                  key={sub.id}
                  onClick={() => onSubConditionChange(sub.id)}
                  className={`px-4 py-2 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-[#1B4D3E] text-white border-[#1B4D3E] shadow-2xs'
                      : 'bg-white hover:bg-emerald-50 text-gray-700 border-gray-200'
                  }`}
                >
                  <span>{sub.label}</span>
                  {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* QUICK CLINICAL CONTROLS (KIDNEY DISEASE TOGGLE & MEDICATIONS) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Kidney Disease Toggle */}
        <div
          onClick={() => onKidneyDiseaseChange(!hasKidneyDisease)}
          className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center gap-3 text-xs ${
            hasKidneyDisease
              ? 'bg-rose-50 border-rose-400 text-rose-950 shadow-sm'
              : 'bg-[#FAF7F2] border-[#E7E0D3] text-gray-700 hover:border-gray-300'
          }`}
        >
          <input
            type="checkbox"
            checked={hasKidneyDisease}
            onChange={() => {}} // handled by parent div
            className="rounded text-rose-600 focus:ring-rose-500 h-4 w-4 shrink-0"
          />
          <div>
            <div className="font-bold flex items-center gap-1.5">
              <span>Diagnosed Renal / Kidney Condition</span>
              {hasKidneyDisease && (
                <span className="text-[10px] bg-rose-200 text-rose-800 font-bold px-2 py-0.2 rounded-full">
                  Low-Potassium Filter Active
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Current Medications Quick Chips */}
        <div className="p-4 rounded-2xl border border-[#E7E0D3] bg-[#FAF7F2] space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-gray-900 flex items-center gap-1.5">
              <Pill className="w-3.5 h-3.5 text-[#1B4D3E]" /> Active Medications ({currentMedications.length})
            </span>
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="text-emerald-700 hover:underline text-[11px] font-semibold flex items-center gap-0.5"
            >
              {showAdvanced ? 'Hide Clinical Inputs' : 'Edit Medications & Labs'}
              {showAdvanced ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {currentMedications.length === 0 ? (
              <span className="text-[11px] text-gray-400 italic">No prescription medications selected</span>
            ) : (
              currentMedications.map((m) => (
                <span
                  key={m}
                  onClick={() => toggleMedication(m)}
                  className="inline-flex items-center gap-1 text-[11px] bg-emerald-100/80 text-emerald-900 px-2.5 py-0.5 rounded-full font-medium cursor-pointer hover:bg-emerald-200"
                >
                  {m} ×
                </span>
              ))
            )}
          </div>
        </div>
      </div>

      {/* EXPANDABLE ADVANCED CLINICAL INPUTS (LABS & FULL MEDICATION LIST) */}
      {showAdvanced && (
        <div className="p-5 rounded-2xl bg-white border border-[#E7E0D3] space-y-5 animate-in fade-in duration-200">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-700 mb-2 flex items-center gap-1.5">
              <Pill className="w-3.5 h-3.5 text-emerald-700" /> Select Common Prescription Medications
            </h4>
            <div className="flex flex-wrap gap-2">
              {COMMON_MEDICATION_OPTIONS.map((med) => {
                const isSelected = currentMedications.includes(med);
                return (
                  <button
                    key={med}
                    onClick={() => toggleMedication(med)}
                    className={`text-xs px-3 py-1.5 rounded-xl border transition-all ${
                      isSelected
                        ? 'bg-[#1B4D3E] text-white border-[#1B4D3E]'
                        : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    {isSelected ? '✓ ' : '+ '} {med}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2 mt-3 max-w-md">
              <input
                type="text"
                placeholder="Or type other medication..."
                value={customMed}
                onChange={(e) => setCustomMed(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addCustomMedication()}
                className="text-xs px-3 py-1.5 rounded-xl border border-gray-300 w-full focus:outline-emerald-600"
              />
              <button
                onClick={addCustomMedication}
                className="text-xs bg-[#1B4D3E] text-white px-3 py-1.5 rounded-xl hover:bg-emerald-900 shrink-0 font-medium"
              >
                Add
              </button>
            </div>
          </div>

          {/* Optional Laboratory Biomarkers */}
          <div className="border-t border-gray-100 pt-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-700 mb-3 flex items-center gap-1.5">
              <HeartPulse className="w-3.5 h-3.5 text-rose-600" /> Optional Clinical Lab Results (For Auto-Tuning)
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="text-[11px] text-gray-600 block mb-1">HbA1c (%)</label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="e.g. 6.8"
                  value={labValues['hba1c'] || ''}
                  onChange={(e) => handleLabChange('hba1c', e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-xl focus:outline-emerald-600"
                />
              </div>
              <div>
                <label className="text-[11px] text-gray-600 block mb-1">Systolic BP (mmHg)</label>
                <input
                  type="number"
                  placeholder="e.g. 130"
                  value={labValues['systolic'] || ''}
                  onChange={(e) => handleLabChange('systolic', e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-xl focus:outline-emerald-600"
                />
              </div>
              <div>
                <label className="text-[11px] text-gray-600 block mb-1">Serum Ferritin (ng/mL)</label>
                <input
                  type="number"
                  placeholder="e.g. 24"
                  value={labValues['ferritin'] || ''}
                  onChange={(e) => handleLabChange('ferritin', e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-xl focus:outline-emerald-600"
                />
              </div>
              <div>
                <label className="text-[11px] text-gray-600 block mb-1">TSH (µIU/mL)</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="e.g. 4.5"
                  value={labValues['tsh'] || ''}
                  onChange={(e) => handleLabChange('tsh', e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-xl focus:outline-emerald-600"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* REGENERATE ACTION BUTTON */}
      <div className="flex items-center justify-between pt-2">
        <span className="text-xs text-gray-500">
          Plan auto-tunes to your Prakriti, health condition, and medication safety window.
        </span>
        <button
          onClick={onRegenerate}
          disabled={loading}
          className="bg-[#1B4D3E] hover:bg-emerald-900 text-white font-medium text-xs sm:text-sm px-6 py-2.5 rounded-2xl flex items-center gap-2 shadow-sm transition-all disabled:opacity-50"
        >
          <Sparkles className="w-4 h-4 text-emerald-300" />
          {loading ? 'Personalizing Diet...' : 'Apply & Regenerate Plan'}
        </button>
      </div>
    </div>
  );
};
