import React from 'react';
import type { SafetyAlertItem } from '../../utils/diseaseSafetyEngine';
import {
  ShieldAlert,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  FileText,
  XCircle,
} from 'lucide-react';

interface DiseaseSafetyAlertsProps {
  alerts: SafetyAlertItem[];
  foodsToAvoid: string[];
  safeAlternatives: string[];
  onOpenReferences?: () => void;
}

export const DiseaseSafetyAlerts: React.FC<DiseaseSafetyAlertsProps> = ({
  alerts,
  foodsToAvoid,
  safeAlternatives,
  onOpenReferences,
}) => {
  const criticalAlerts = alerts.filter((a) => a.severity === 'CRITICAL_ESCALATION');
  const warningAlerts = alerts.filter(
    (a) => a.severity === 'ALLERGY_ALERT' || a.severity === 'RESTRICTION'
  );

  return (
    <div className="space-y-6">
      {/* 1. CRITICAL MEDICAL RED-FLAG ALERTS */}
      {criticalAlerts.length > 0 && (
        <div className="bg-rose-50 border-2 border-rose-500 rounded-3xl p-6 sm:p-7 shadow-md space-y-4">
          <div className="flex items-center space-x-3 text-rose-800 border-b border-rose-200 pb-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-600 text-white flex items-center justify-center shadow">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600 block">
                Urgent Clinical Attention Required
              </span>
              <h3 className="text-xl font-serif font-bold text-rose-950">
                Medical & Renal Safety Escalation
              </h3>
            </div>
          </div>

          <div className="space-y-3">
            {criticalAlerts.map((alert) => (
              <div
                key={alert.id}
                className="bg-white p-4 sm:p-5 rounded-2xl border border-rose-300 space-y-2 text-xs sm:text-sm text-gray-800 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 font-bold text-rose-900">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>{alert.title}</span>
                  </div>
                  <span className="text-[10px] px-2.5 py-0.5 rounded-full font-semibold uppercase bg-rose-100 text-rose-800">
                    {alert.category}
                  </span>
                </div>
                <p className="text-gray-700 leading-relaxed">{alert.message}</p>
                <div className="p-3 bg-rose-50/80 rounded-xl border border-rose-200 text-rose-950 font-medium text-xs">
                  <strong className="text-rose-700 block mb-0.5">Mandatory Action:</strong>
                  {alert.actionRequired}
                </div>
                <div className="flex items-center justify-between text-[11px] text-gray-500 pt-1">
                  <span>Source: {alert.supportingSource}</span>
                  {onOpenReferences && (
                    <button
                      onClick={onOpenReferences}
                      className="text-emerald-700 hover:underline flex items-center gap-1 font-medium"
                    >
                      <FileText className="w-3 h-3" /> View Clinical Guidelines
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. MEDICATION & ALLERGY RESTRICTION WARNINGS */}
      {warningAlerts.length > 0 && (
        <div className="bg-amber-50/80 border border-amber-300 rounded-3xl p-6 sm:p-7 shadow-sm space-y-4">
          <div className="flex items-center space-x-3 text-amber-900 border-b border-amber-200 pb-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 block">
                Drug-Nutrient & Allergy Precautions
              </span>
              <h3 className="text-lg font-serif font-bold text-amber-950">
                Safety Screening Active
              </h3>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {warningAlerts.map((alert) => (
              <div
                key={alert.id}
                className="bg-white p-4 rounded-2xl border border-amber-200 space-y-2 text-xs text-gray-800 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="font-bold text-amber-950 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                    {alert.title}
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase bg-amber-100 text-amber-800">
                    {alert.severity.replace('_', ' ')}
                  </span>
                </div>
                <p className="text-gray-600 leading-relaxed">{alert.message}</p>
                <div className="p-2.5 bg-amber-50 rounded-xl text-amber-950 text-[11px] font-medium border border-amber-200">
                  <strong>Recommendation:</strong> {alert.actionRequired}
                </div>
                <p className="text-[10px] text-gray-400">Ref: {alert.supportingSource}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. FILTERED FOODS & SAFE ALTERNATIVES (IF PRESENT) */}
      {(foodsToAvoid.length > 0 || safeAlternatives.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {foodsToAvoid.length > 0 && (
            <div className="bg-red-50/60 border border-red-200 rounded-2xl p-5 space-y-3">
              <div className="flex items-center space-x-2 text-red-900 font-bold text-sm">
                <XCircle className="w-4 h-4 text-red-600" />
                <span>Restricted Foods Filtered from Meal Plan</span>
              </div>
              <ul className="space-y-1.5 text-xs text-red-900">
                {foodsToAvoid.map((food, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-red-500 font-bold">•</span>
                    <span>{food}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {safeAlternatives.length > 0 && (
            <div className="bg-emerald-50/60 border border-emerald-200 rounded-2xl p-5 space-y-3">
              <div className="flex items-center space-x-2 text-emerald-900 font-bold text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Evidence-Based Safe Culinary Alternatives</span>
              </div>
              <ul className="space-y-1.5 text-xs text-emerald-950">
                {safeAlternatives.map((alt, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-emerald-500 font-bold">✓</span>
                    <span>{alt}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
