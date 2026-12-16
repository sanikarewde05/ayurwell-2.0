import React, { useMemo } from 'react';
import type { WomensHealthStage, WomensHealthProfileData } from '../../types';
import {
  validateWomensHealthSafety,
  PREGNANCY_STRICT_RESTRICTIONS,
} from '../../utils/womensHealthSafety';
import {
  ShieldAlert,
  AlertTriangle,
  AlertCircle,
  PhoneCall,
  Clock,
  XCircle,
} from 'lucide-react';

interface WomensSafetyAlertsProps {
  currentStage: WomensHealthStage;
  profileData?: WomensHealthProfileData | null;
  reportedSymptoms?: string[];
  medicalPlan?: any;
}

export const WomensSafetyAlerts: React.FC<WomensSafetyAlertsProps> = ({
  currentStage,
  profileData,
  reportedSymptoms = [],
}) => {
  // Safe computation of safety alerts
  const safetyReport = useMemo(() => {
    try {
      return validateWomensHealthSafety({
        journey: currentStage,
        declaredAllergies: profileData?.allergies || [],
        diagnosedConditions: profileData?.medicalConditions || [],
        userSymptoms: reportedSymptoms,
        pregnancyTrimester: profileData?.trimester || profileData?.pregnancyTrimester || undefined,
        isBreastfeeding: profileData?.isBreastfeeding || undefined,
      });
    } catch (err) {
      console.error('Error running safety validation:', err);
      return {
        hasCriticalAlerts: false,
        alerts: [],
        filteredFoodsToAvoid: [],
        safeAlternativeRecommendations: [],
      };
    }
  }, [profileData, currentStage, reportedSymptoms]);

  const alerts = safetyReport?.alerts || [];
  const criticalAlerts = alerts.filter((a) => a.severity === 'CRITICAL_ESCALATION');
  const warningAlerts = alerts.filter(
    (a) => a.severity === 'ALLERGY_ALERT' || a.severity === 'RESTRICTION' || a.severity === 'CLINICAL_NOTICE'
  );

  const isPregnancy = currentStage === 'PREGNANCY';

  return (
    <div className="space-y-6">
      {/* 1. CRITICAL MEDICAL RED-FLAG ALERTS (IF ANY) */}
      {criticalAlerts.length > 0 && (
        <div className="bg-[#FDEBF0]/95 border-2 border-[#D94F76] rounded-3xl p-6 sm:p-7 shadow-xl space-y-4">
          <div className="flex items-center space-x-3 text-[#263B32] border-b border-[#D94F76]/30 pb-3">
            <div className="w-10 h-10 rounded-2xl bg-[#D94F76] text-white flex items-center justify-center shadow-sm">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[13px] font-extrabold uppercase tracking-wider text-[#B0305B] block">
                Urgent Clinical Attention Required
              </span>
              <h3 className="text-2xl font-serif font-bold text-[#174B3A]">
                Medical Red-Flag Safety Alert
              </h3>
            </div>
          </div>

          <div className="space-y-3">
            {criticalAlerts.map((esc, i) => (
              <div key={i} className="bg-[#FFF8F4] p-4 rounded-2xl border-2 border-[#D94F76]/45 space-y-2 text-sm shadow-xs">
                <div className="flex items-center space-x-2 text-[#174B3A] font-bold">
                  <AlertCircle className="w-4 h-4 text-[#D94F76]" />
                  <span className="text-base font-serif">{esc.title}</span>
                </div>
                <p className="text-[#263B32] font-medium leading-relaxed font-sans">
                  {esc.message}
                </p>
                <div className="bg-[#FDEBF0] p-2.5 rounded-xl font-bold text-[#B0305B] flex items-center space-x-2 border border-[#D94F76]/25">
                  <PhoneCall className="w-4 h-4 text-[#D94F76]" />
                  <span>Immediate Action: {esc.actionRequired}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. PREGNANCY STRICT SAFETY PROTOCOL (WHEN PREGNANT) */}
      {isPregnancy && (
        <div className="bg-[#FFF8F4]/98 backdrop-blur-md border-2 border-[#174B3A]/25 rounded-3xl overflow-hidden shadow-xl">
          <div className="bg-[#174B3A] px-6 sm:px-7 py-4 flex items-center space-x-3 border-b-4 border-[#F3B94F]">
            <div className="w-9 h-9 rounded-2xl bg-[#E8F0E7] text-[#174B3A] flex items-center justify-center shadow-xs">
              <ShieldAlert className="w-5 h-5 text-[#174B3A]" />
            </div>
            <div>
              <span className="text-[13px] font-extrabold uppercase tracking-wider text-[#F3B94F] block">
                Garbhini Paricharya Safety Standard
              </span>
              <h3 className="text-xl font-serif font-bold text-white">
                Essential Pregnancy Food Safety & Restriction Protocol
              </h3>
            </div>
          </div>

          <div className="p-6 sm:p-7 space-y-4">
            <p className="text-sm sm:text-base text-[#263B32] leading-relaxed font-sans">
              During pregnancy, your immune system is naturally modified. Strict avoidance of specific foods is required to protect the developing fetus against bacterial and parasitic infections (Listeria, Salmonella, Toxoplasma).
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
              {PREGNANCY_STRICT_RESTRICTIONS.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-[#E8F0E7]/65 p-4 rounded-2xl border-2 border-[#174B3A]/20 space-y-1.5 text-sm shadow-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#174B3A] flex items-center gap-1.5">
                      <XCircle className="w-4 h-4 text-[#D94F76] shrink-0" />
                      <span>{item.food}</span>
                    </span>
                    <span className="text-xs uppercase font-extrabold bg-[#D94F76] text-white px-2.5 py-0.5 rounded-full shrink-0">
                      Strict Avoid
                    </span>
                  </div>
                  <p className="text-[#56695F] text-[13px] leading-relaxed">
                    <strong className="text-[#263B32]">Risk:</strong> {item.risk}
                  </p>
                  <p className="text-[#174B3A] text-[13px] font-semibold leading-relaxed">
                    <strong>Safe Swap:</strong> {item.safeAlternative}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 3. ALLERGY & MEDICAL RESTRICTION NOTICES */}
      {warningAlerts.length > 0 && (
        <div className="bg-[#FFF8F4]/98 backdrop-blur-md border-2 border-[#80516F]/25 border-t-4 border-t-[#80516F] rounded-3xl p-6 sm:p-7 shadow-lg space-y-4">
          <div className="flex items-center space-x-2.5 border-b border-[#E6D9CE] pb-3">
            <AlertTriangle className="w-5 h-5 text-[#F3B94F]" />
            <h3 className="text-xl font-serif font-bold text-[#80516F]">
              Personalized Dietary Precautions & Allergy Checks
            </h3>
          </div>

          <div className="space-y-2.5">
            {warningAlerts.map((warn, index) => (
              <div
                key={index}
                className="bg-[#F4EAF1]/75 p-4 rounded-2xl border border-[#80516F]/25 text-sm flex items-start space-x-3 text-[#263B32]"
              >
                <AlertCircle className="w-4 h-4 text-[#D94F76] shrink-0 mt-0.5" />
                <div className="leading-relaxed font-sans">
                  <strong className="font-extrabold text-[#174B3A] block mb-0.5">
                    {warn.title}
                  </strong>
                  <span>{warn.message}</span>
                  {warn.actionRequired && (
                    <div className="text-[13px] font-bold text-[#80516F] mt-1">
                      Action: {warn.actionRequired}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. DRUG-NUTRIENT TIMING & INTERACTION RULES */}
      <div className="bg-[#FFF8F4]/98 backdrop-blur-md border-2 border-[#174B3A]/20 rounded-3xl shadow-xl overflow-hidden relative">
        {/* Top Accent Strip */}
        <div className="bg-gradient-to-r from-[#174B3A] to-[#236B53] px-6 sm:px-7 py-4 flex items-center space-x-3 border-b-4 border-[#F3B94F]">
          <div className="w-9 h-9 rounded-xl bg-[#F3B94F] flex items-center justify-center shadow-sm">
            <Clock className="w-5 h-5 text-[#174B3A]" />
          </div>
          <div>
            <h3 className="text-lg sm:text-xl font-serif font-bold text-white tracking-tight">
              Drug-Nutrient Timing & Bioavailability Guidelines
            </h3>
          </div>
        </div>

        <div className="p-6 sm:p-7 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm relative z-10">
          {/* Rule 1: Iron & Calcium — Berry Pink */}
          <div className="bg-[#FDEBF0]/85 p-4 rounded-2xl border-2 border-[#D94F76]/30 border-t-4 border-t-[#D94F76] shadow-sm hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 space-y-2">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="font-bold text-[#174B3A] text-base font-serif">1. Iron & Calcium</span>
              <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-[#D94F76] text-white shrink-0">
                2-Hour Gap
              </span>
            </div>
            <p className="text-[#263B32] leading-relaxed font-sans">
              Avoid taking iron with milk, calcium supplements, tea or coffee. Keep a 2-hour gap to help your body absorb iron better.
            </p>
          </div>

          {/* Rule 2: Thyroid / Levothyroxine — Warm Gold */}
          <div className="bg-[#F1E2C9]/70 p-4 rounded-2xl border-2 border-[#F3B94F]/55 border-t-4 border-t-[#F3B94F] shadow-sm hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 space-y-2">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="font-bold text-[#174B3A] text-base font-serif">2. Thyroid Medicine (Levothyroxine)</span>
              <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-[#F3B94F] text-[#174B3A] shrink-0">
                4-Hour Window
              </span>
            </div>
            <p className="text-[#263B32] leading-relaxed font-sans">
              Take it in the morning on an empty stomach with plain water. Keep iron and calcium supplements at least 4 hours apart from your medicine.
            </p>
          </div>

          {/* Rule 3: Vitamin A in Pregnancy — Emerald Green */}
          <div className="bg-[#E8F0E7]/85 p-4 rounded-2xl border-2 border-[#174B3A]/25 border-t-4 border-t-[#174B3A] shadow-sm hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 space-y-2">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="font-bold text-[#174B3A] text-base font-serif">3. Vitamin A During Pregnancy</span>
              <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-[#174B3A] text-white shrink-0">
                Food Source Safe
              </span>
            </div>
            <p className="text-[#263B32] leading-relaxed font-sans">
              Avoid high-dose Vitamin A (retinol) supplements unless prescribed. Get Vitamin A from foods like carrots, sweet potatoes and green vegetables.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
