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
        <div className="bg-rose-50 border-2 border-rose-500 rounded-3xl p-6 sm:p-7 shadow-lg space-y-4 animate-pulse">
          <div className="flex items-center space-x-3 text-rose-800 border-b border-rose-200 pb-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-600 text-white flex items-center justify-center">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600 block">
                Urgent Clinical Attention Required
              </span>
              <h3 className="text-xl font-serif font-bold text-rose-950">
                Medical Red-Flag Safety Alert
              </h3>
            </div>
          </div>

          <div className="space-y-3">
            {criticalAlerts.map((esc, i) => (
              <div key={i} className="bg-white p-4 rounded-2xl border border-rose-300 space-y-2 text-xs">
                <div className="flex items-center space-x-2 text-rose-800 font-bold">
                  <AlertCircle className="w-4 h-4 text-rose-600" />
                  <span className="text-sm font-serif">{esc.title}</span>
                </div>
                <p className="text-rose-950 font-medium leading-relaxed font-sans">
                  {esc.message}
                </p>
                <div className="bg-rose-100 p-2.5 rounded-xl font-bold text-rose-900 flex items-center space-x-2">
                  <PhoneCall className="w-4 h-4 text-rose-700" />
                  <span>Immediate Action: {esc.actionRequired}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. PREGNANCY STRICT SAFETY PROTOCOL (WHEN PREGNANT) */}
      {isPregnancy && (
        <div className="bg-amber-50/80 border border-amber-300 rounded-3xl p-6 sm:p-7 shadow-sm space-y-4">
          <div className="flex items-center space-x-3 text-amber-900 border-b border-amber-200 pb-3">
            <div className="w-9 h-9 rounded-2xl bg-amber-600 text-white flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 block">
                Garbhini Paricharya Safety Standard
              </span>
              <h3 className="text-lg font-serif font-bold text-amber-950">
                Essential Pregnancy Food Safety & Restriction Protocol
              </h3>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-amber-950/80 leading-relaxed font-sans">
            During pregnancy, your immune system is naturally modified. Strict avoidance of specific foods is required to protect the developing fetus against bacterial and parasitic infections (Listeria, Salmonella, Toxoplasma).
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
            {PREGNANCY_STRICT_RESTRICTIONS.map((item, idx) => (
              <div
                key={idx}
                className="bg-white p-3.5 rounded-2xl border border-amber-200 space-y-1.5 text-xs shadow-2xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-rose-800 flex items-center gap-1.5">
                    <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>{item.food}</span>
                  </span>
                  <span className="text-[10px] uppercase font-bold bg-rose-100 text-rose-800 px-2 py-0.5 rounded-md">
                    Strict Avoid
                  </span>
                </div>
                <p className="text-charcoal/80 text-[11px] leading-relaxed">
                  <strong>Risk:</strong> {item.risk}
                </p>
                <p className="text-emerald-800 text-[11px] font-medium leading-relaxed">
                  <strong>Safe Swap:</strong> {item.safeAlternative}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. ALLERGY & MEDICAL RESTRICTION NOTICES */}
      {warningAlerts.length > 0 && (
        <div className="bg-white border border-ivory-dark rounded-3xl p-6 sm:p-7 shadow-sm space-y-4">
          <div className="flex items-center space-x-2.5 text-forest border-b border-ivory-dark pb-3">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            <h3 className="text-lg font-serif font-bold text-forest-dark">
              Personalized Dietary Precautions & Allergy Checks
            </h3>
          </div>

          <div className="space-y-2.5">
            {warningAlerts.map((warn, index) => (
              <div
                key={index}
                className="bg-amber-50/60 p-3.5 rounded-2xl border border-amber-200/80 text-xs flex items-start space-x-3 text-amber-950"
              >
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="leading-relaxed font-sans">
                  <strong className="font-bold text-amber-900 block mb-0.5">
                    {warn.title}
                  </strong>
                  <span>{warn.message}</span>
                  {warn.actionRequired && (
                    <div className="text-[11px] font-semibold text-amber-800 mt-1">
                      Action: {warn.actionRequired}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. DRUG-NUTRIENT TIMING & INTERACTION RULES (HIGHLIGHTED & ESSENTIAL) */}
      <div className="bg-gradient-to-br from-amber-50/90 via-white to-amber-50/40 border-2 border-amber-300 rounded-3xl p-6 sm:p-7 shadow-md space-y-4 relative overflow-hidden">
        {/* Luminous Glow Effect */}
        <div className="absolute top-0 right-0 w-40 h-40 bg-amber-200/25 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-amber-200/80 pb-3 relative z-10">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center text-amber-800 shadow-2xs">
              <Clock className="w-5 h-5 text-amber-700" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-serif font-bold text-forest-dark tracking-tight">
                Drug-Nutrient Timing & Bioavailability Guidelines
              </h3>
              <span className="text-[11px] text-charcoal-muted block">
                Crucial timing separation rules to avoid medicine blocking and maximize nutrient uptake
              </span>
            </div>
          </div>
          <span className="self-start sm:self-auto text-[10px] font-extrabold uppercase px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 shadow-2xs">
            ★ Crucial Timing Rules
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs relative z-10">
          {/* Rule 1: Iron & Calcium */}
          <div className="bg-white/95 p-4 rounded-2xl border-2 border-amber-200/90 shadow-2xs space-y-2.5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold text-forest text-sm font-serif">Iron & Calcium</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-800 border border-rose-200">
                  2-Hour Gap
                </span>
              </div>
              <p className="text-charcoal leading-relaxed font-sans">
                <strong>Never take iron and calcium together.</strong> Calcium, milk, tea, and coffee block iron absorption in the gut. Keep at least a <strong>2-hour gap</strong> between them.
              </p>
            </div>
            <div className="pt-2 border-t border-ivory-dark text-[11px] text-forest font-semibold bg-ivory/60 p-2 rounded-xl">
              💡 Take iron with lemon water or amla (Vitamin C boosts absorption).
            </div>
          </div>

          {/* Rule 2: Thyroid / Levothyroxine */}
          <div className="bg-white/95 p-4 rounded-2xl border-2 border-amber-200/90 shadow-2xs space-y-2.5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold text-forest text-sm font-serif">Thyroid (Levothyroxine)</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                  4-Hour Window
                </span>
              </div>
              <p className="text-charcoal leading-relaxed font-sans">
                <strong>Take first thing in the morning</strong> on an empty stomach with plain water. Maintain a strict <strong>4-hour window</strong> before taking iron, calcium, or soy foods.
              </p>
            </div>
            <div className="pt-2 border-t border-ivory-dark text-[11px] text-forest font-semibold bg-ivory/60 p-2 rounded-xl">
              💡 Minerals bind to thyroid hormone and stop the medicine from working.
            </div>
          </div>

          {/* Rule 3: Vitamin A in Pregnancy */}
          <div className="bg-white/95 p-4 rounded-2xl border-2 border-amber-200/90 shadow-2xs space-y-2.5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold text-forest text-sm font-serif">Vitamin A in Pregnancy</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                  Food Source Safe
                </span>
              </div>
              <p className="text-charcoal leading-relaxed font-sans">
                <strong>Avoid high-dose Retinol supplements</strong> during pregnancy. Natural beta-carotene from food (carrots, sweet potatoes, greens) is <strong>100% safe</strong>.
              </p>
            </div>
            <div className="pt-2 border-t border-ivory-dark text-[11px] text-forest font-semibold bg-ivory/60 p-2 rounded-xl">
              💡 The body limits conversion naturally so baby remains protected.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
