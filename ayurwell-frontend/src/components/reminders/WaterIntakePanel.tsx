import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../../store';
import {
  deleteWaterLogAction,
  logWaterIntakeAction,
  updateWaterGoalAction,
} from '../../api/reminderApi';
import {
  formatIndianTime,
  formatIndianTimestamp,
  getEffectiveDisplayTime,
  getNextTriggerLabel,
} from '../../utils/reminderScheduler';
import { IndianTimeInput } from './IndianTimeInput';
import { Droplets, Plus, Settings2, Trash2, CheckCircle2, Clock } from 'lucide-react';

export const WaterIntakePanel: React.FC = () => {
  const dispatch = useDispatch();
  const { reminders, waterGoal, todayWaterLogs, totalWaterConsumedMl } = useSelector(
    (state: RootState) => state.reminders
  );

  const waterBreakReminder = reminders.find(
    (r) => r.category === 'HYDRATION' && r.frequency === 'INTERVAL'
  );
  const nextBreakTime = waterBreakReminder
    ? getEffectiveDisplayTime(waterBreakReminder)
    : null;
  const nextBreakCountdown = waterBreakReminder
    ? getNextTriggerLabel(waterBreakReminder)
    : `Every ${waterGoal.intervalMinutes} min`;

  const [showSettings, setShowSettings] = useState(false);
  const [dailyGoalMl, setDailyGoalMl] = useState(waterGoal.dailyGoalMl);
  const [cupSizeMl, setCupSizeMl] = useState(waterGoal.cupSizeMl);
  const [intervalMinutes, setIntervalMinutes] = useState(waterGoal.intervalMinutes);
  const [windowStart, setWindowStart] = useState(waterGoal.windowStart);
  const [windowEnd, setWindowEnd] = useState(waterGoal.windowEnd);
  const [autoRemindersEnabled, setAutoRemindersEnabled] = useState(waterGoal.autoRemindersEnabled);
  const [customAmount, setCustomAmount] = useState('300');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setDailyGoalMl(waterGoal.dailyGoalMl);
    setCupSizeMl(waterGoal.cupSizeMl);
    setIntervalMinutes(waterGoal.intervalMinutes);
    setWindowStart(waterGoal.windowStart);
    setWindowEnd(waterGoal.windowEnd);
    setAutoRemindersEnabled(waterGoal.autoRemindersEnabled);
  }, [waterGoal]);

  const goalMl = Math.max(500, waterGoal.dailyGoalMl || 2500);
  const consumedMl = Math.max(0, totalWaterConsumedMl || 0);
  const remainingMl = Math.max(0, goalMl - consumedMl);
  const pct = Math.min(100, Math.round((consumedMl / goalMl) * 100));
  const glassesCompleted = Math.round((consumedMl / Math.max(100, waterGoal.cupSizeMl || 250)) * 10) / 10;
  const glassesGoal = Math.ceil(goalMl / Math.max(100, waterGoal.cupSizeMl || 250));

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateWaterGoalAction(dispatch, {
      dailyGoalMl: Number(dailyGoalMl) || 2500,
      cupSizeMl: Number(cupSizeMl) || 250,
      intervalMinutes: Number(intervalMinutes) || 60,
      windowStart,
      windowEnd,
      autoRemindersEnabled,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="bg-white rounded-2xl border border-sky-200/80 shadow-ayur p-5 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-center">
            <Droplets className="w-5 h-5 text-sky-600" />
          </div>
          <div>
            <h3 className="font-serif text-lg font-bold text-forest">Water Intake &amp; 1-Hour Water Break</h3>
            <p className="text-xs text-charcoal-muted">
              Water break reminder every{' '}
              {waterGoal.intervalMinutes === 60 ? '1 hour' : `${waterGoal.intervalMinutes} min`} (
              {formatIndianTime(waterGoal.windowStart)} – {formatIndianTime(waterGoal.windowEnd, true)})
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {nextBreakTime ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold">
              <Clock className="w-3.5 h-3.5 text-amber-700" />
              <span>
                Next Water Break: {formatIndianTime(nextBreakTime, true)} ({nextBreakCountdown})
              </span>
            </span>
          ) : (
            <button
              type="button"
              onClick={() =>
                updateWaterGoalAction(dispatch, {
                  ...waterGoal,
                  intervalMinutes: 60,
                  autoRemindersEnabled: true,
                })
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-forest hover:bg-forest-light text-white text-xs font-bold cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5 text-gold" />
              <span>Enable 1-Hour Water Break</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowSettings((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-900 border border-sky-200 text-xs font-bold cursor-pointer transition-colors"
          >
            <Settings2 className="w-3.5 h-3.5" />
            <span>{showSettings ? 'Hide Goal & Interval' : 'Customize Goal & Interval'}</span>
          </button>
        </div>
      </div>

      {/* Progress Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-3.5 rounded-xl bg-sky-50/70 border border-sky-200/70">
          <span className="text-[10px] font-bold uppercase tracking-wider text-sky-800 block">Completed Today</span>
          <span className="text-xl font-bold text-forest mt-0.5 block">
            {consumedMl} ml <span className="text-xs font-semibold text-charcoal-muted">({glassesCompleted} glasses)</span>
          </span>
        </div>
        <div className="p-3.5 rounded-xl bg-ivory border border-ivory-dark">
          <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-muted block">Remaining Goal</span>
          <span className="text-xl font-bold text-forest mt-0.5 block">
            {remainingMl} ml{' '}
            <span className="text-xs font-semibold text-charcoal-muted">
              {remainingMl === 0 ? '• Goal Reached!' : `of ${goalMl} ml`}
            </span>
          </span>
        </div>
        <div className="p-3.5 rounded-xl bg-sage-light border border-sage/30 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-bold text-forest">
            <span>Hydration Progress ({glassesGoal} cups goal)</span>
            <span>{pct}%</span>
          </div>
          <div className="w-full h-2.5 bg-white rounded-full overflow-hidden border border-sage/30 mt-2">
            <div
              className="h-full bg-gradient-to-r from-sky-500 to-emerald-600 transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Quick Add Hydration Controls */}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <span className="text-xs font-bold text-charcoal mr-1">Quick Add:</span>
        {[200, 250, 350, 500].map((ml) => (
          <button
            key={ml}
            type="button"
            onClick={() => logWaterIntakeAction(dispatch, ml, `Drank ${ml} ml water`)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{ml} ml</span>
          </button>
        ))}

        <div className="flex items-center gap-1.5 ml-auto">
          <input
            type="number"
            min={50}
            max={2000}
            step={50}
            value={customAmount}
            onChange={(e) => setCustomAmount(e.target.value)}
            className="w-20 px-2.5 py-1.5 rounded-xl border border-ivory-dark bg-ivory text-xs font-bold text-center focus:outline-none focus:border-forest"
            aria-label="Custom water ml"
          />
          <button
            type="button"
            onClick={() => {
              const val = Math.max(50, Math.min(2000, Number(customAmount) || 250));
              logWaterIntakeAction(dispatch, val, `Custom ${val} ml water`);
            }}
            className="px-3 py-1.5 rounded-xl bg-forest hover:bg-forest-light text-white text-xs font-bold cursor-pointer"
          >
            + Custom ml
          </button>
        </div>
      </div>

      {/* Settings Drawer */}
      {showSettings && (
        <form
          onSubmit={handleSaveSettings}
          className="p-4 rounded-xl bg-sky-50/50 border border-sky-200 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3"
        >
          <div>
            <label className="block text-[11px] font-bold text-charcoal mb-1">Daily Water Goal (ml)</label>
            <input
              type="number"
              min={1000}
              max={6000}
              step={100}
              value={dailyGoalMl}
              onChange={(e) => setDailyGoalMl(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-ivory-dark bg-white text-xs font-bold"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-charcoal mb-1">Glass / Cup Size (ml)</label>
            <input
              type="number"
              min={100}
              max={1000}
              step={50}
              value={cupSizeMl}
              onChange={(e) => setCupSizeMl(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-ivory-dark bg-white text-xs font-bold"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-charcoal mb-1">Reminder Interval</label>
            <select
              value={intervalMinutes}
              onChange={(e) => setIntervalMinutes(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-ivory-dark bg-white text-xs font-bold"
            >
              <option value={30}>Every 30 minutes</option>
              <option value={45}>Every 45 minutes</option>
              <option value={60}>Every 1 hour</option>
              <option value={90}>Every 1.5 hours</option>
              <option value={120}>Every 2 hours</option>
              <option value={180}>Every 3 hours</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-charcoal mb-1">Start Window (IST)</label>
            <IndianTimeInput value={windowStart} onChange={setWindowStart} className="bg-white" />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-charcoal mb-1">End Window (IST)</label>
            <IndianTimeInput value={windowEnd} onChange={setWindowEnd} className="bg-white" />
          </div>
          <div className="flex flex-col justify-end gap-2">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-forest cursor-pointer">
              <input
                type="checkbox"
                checked={autoRemindersEnabled}
                onChange={(e) => setAutoRemindersEnabled(e.target.checked)}
                className="rounded border-forest text-forest"
              />
              <span>Enable Interval Alerts</span>
            </label>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-forest hover:bg-forest-light text-white text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
            >
              {savedNotice && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />}
              <span>{savedNotice ? 'Saved!' : 'Save Water Goal'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Today's Water Logs */}
      {todayWaterLogs.length > 0 && (
        <div className="border-t border-ivory-dark pt-3">
          <span className="text-[11px] font-bold uppercase tracking-wider text-charcoal-muted block mb-2">
            Today&apos;s Hydration Log ({todayWaterLogs.length})
          </span>
          <div className="flex flex-wrap gap-2">
            {todayWaterLogs.slice(0, 8).map((entry) => (
              <div
                key={entry.id}
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 border border-sky-200 text-xs"
              >
                <span className="font-bold text-sky-900">+{entry.amountMl} ml</span>
                <span className="text-[10px] text-charcoal-muted">
                  {formatIndianTimestamp(entry.loggedAtIso, true)}
                </span>
                <button
                  type="button"
                  onClick={() => deleteWaterLogAction(dispatch, entry.id)}
                  className="text-rose-500 hover:text-rose-700 cursor-pointer"
                  title="Remove water entry"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
