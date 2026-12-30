import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { updateSleepConfigAction } from '../../api/reminderApi';
import { addMinutesToHHmm, formatIndianTime } from '../../utils/reminderScheduler';
import { IndianTimeInput } from './IndianTimeInput';
import { CheckCircle2, Moon, Sparkles } from 'lucide-react';

export const SleepSchedulePanel: React.FC = () => {
  const dispatch = useDispatch();
  const { sleepConfig } = useSelector((state: RootState) => state.reminders);

  const [targetBedtime, setTargetBedtime] = useState(sleepConfig.targetBedtime);
  const [targetWakeTime, setTargetWakeTime] = useState(sleepConfig.targetWakeTime);
  const [relaxationMinutesBefore, setRelaxationMinutesBefore] = useState(sleepConfig.relaxationMinutesBefore);
  const [consistentScheduleEnabled, setConsistentScheduleEnabled] = useState(
    sleepConfig.consistentScheduleEnabled
  );
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setTargetBedtime(sleepConfig.targetBedtime);
    setTargetWakeTime(sleepConfig.targetWakeTime);
    setRelaxationMinutesBefore(sleepConfig.relaxationMinutesBefore);
    setConsistentScheduleEnabled(sleepConfig.consistentScheduleEnabled);
  }, [sleepConfig]);

  const computeSleepDurationLabel = () => {
    const [bh, bm] = targetBedtime.split(':').map(Number);
    const [wh, wm] = targetWakeTime.split(':').map(Number);
    const bM = (bh || 22) * 60 + (bm || 30);
    const wM = (wh || 6) * 60 + (wm || 30);
    const diff = wM >= bM ? wM - bM : 1440 - bM + wM;
    return `${Math.floor(diff / 60)}h ${diff % 60}m`;
  };

  const subtractMinutes = (hhmm: string, mins: number) => {
    const [h, m] = hhmm.split(':').map(Number);
    const total = (((h || 22) * 60 + (m || 30) - mins) % 1440 + 1440) % 1440;
    return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
  };

  const handleWakeTimeChange = (newWake: string) => {
    const [oldH, oldM] = (targetWakeTime || '06:30').split(':').map(Number);
    const [newH, newM] = (newWake || '06:30').split(':').map(Number);
    const delta = ((newH || 0) * 60 + (newM || 0)) - ((oldH || 6) * 60 + (oldM || 30));
    setTargetWakeTime(newWake);
    if (delta !== 0) {
      setTargetBedtime((prevBed) => addMinutesToHHmm(prevBed, delta));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateSleepConfigAction(dispatch, {
      targetBedtime,
      targetWakeTime,
      screenOffMinutesBefore: sleepConfig.screenOffMinutesBefore || 0,
      relaxationMinutesBefore: Number(relaxationMinutesBefore) || 20,
      consistentScheduleEnabled,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="bg-white rounded-2xl border border-indigo-200/80 shadow-ayur p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center">
            <Moon className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h3 className="font-serif text-lg font-bold text-forest">Consistent Sleep & Wind-Down Schedule</h3>
            <p className="text-xs text-charcoal-muted">
              Target {computeSleepDurationLabel()} rest • Syncs daily timetable, wake schedule &amp; sleep alerts
            </p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-900 text-xs font-bold">
          Sleep Duration: {computeSleepDurationLabel()}
        </span>
      </div>

      {/* Auto-computed Wind-down Timeline */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="p-3 rounded-xl bg-purple-50/60 border border-purple-200/70 flex items-center gap-3">
          <Sparkles className="w-4 h-4 text-purple-600 shrink-0" />
          <div>
            <span className="text-[10px] font-bold uppercase text-purple-800 block">Relaxation &amp; Meditation</span>
            <span className="text-sm font-mono font-bold text-forest">
              {formatIndianTime(subtractMinutes(targetBedtime, relaxationMinutesBefore), true)}
            </span>
          </div>
        </div>
        <div className="p-3 rounded-xl bg-sage-light border border-sage/30 flex items-center gap-3">
          <Moon className="w-4 h-4 text-forest shrink-0" />
          <div>
            <span className="text-[10px] font-bold uppercase text-forest block">Bedtime / Wake Target</span>
            <span className="text-sm font-mono font-bold text-forest">
              {formatIndianTime(targetBedtime)} – {formatIndianTime(targetWakeTime, true)}
            </span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 items-end pt-1">
        <div>
          <label className="block text-[11px] font-bold text-charcoal mb-1">Bedtime (IST)</label>
          <IndianTimeInput value={targetBedtime} onChange={setTargetBedtime} />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-charcoal mb-1">Wake Time (IST)</label>
          <IndianTimeInput value={targetWakeTime} onChange={handleWakeTimeChange} />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-charcoal mb-1">Meditation (mins before)</label>
          <input
            type="number"
            min={5}
            max={90}
            step={5}
            value={relaxationMinutesBefore}
            onChange={(e) => setRelaxationMinutesBefore(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-xl border border-ivory-dark bg-ivory text-xs font-bold"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest cursor-pointer">
            <input
              type="checkbox"
              checked={consistentScheduleEnabled}
              onChange={(e) => setConsistentScheduleEnabled(e.target.checked)}
              className="rounded border-forest text-forest"
            />
            <span>Active Daily</span>
          </label>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-forest hover:bg-forest-light text-white text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
          >
            {saved && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />}
            <span>{saved ? 'Schedule Updated!' : 'Sync Sleep Alerts'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
