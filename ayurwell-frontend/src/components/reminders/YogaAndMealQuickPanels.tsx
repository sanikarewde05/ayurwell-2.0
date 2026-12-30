import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../../store';
import {
  completeReminderAction,
  createReminderAction,
  updateReminderAction,
} from '../../api/reminderApi';
import { computeWakeTimeSchedule, formatIndianTime, isCompletedToday } from '../../utils/reminderScheduler';
import { IndianTimeInput } from './IndianTimeInput';
import { CheckCircle2, Clock, Flower2, Plus, Utensils } from 'lucide-react';

const YOGA_PRESETS = [
  {
    subType: 'MORNING_YOGA',
    title: 'Morning Yoga & Surya Namaskar',
    time: '06:30',
    desc: '20 minutes of gentle Surya Namaskar and morning mobility.',
  },
  {
    subType: 'PRANAYAMA',
    title: 'Pranayama & Breathwork (Anulom Vilom)',
    time: '07:15',
    desc: '10 minutes of Nadi Shodhana and Bhramari Pranayama.',
  },
  {
    subType: 'WALKING',
    title: 'Shatapavali & Brisk Walk',
    time: '17:45',
    desc: '25-minute brisk walk or light outdoor workout.',
  },
  {
    subType: 'EVENING_STRETCH',
    title: 'Evening Stretching & Spinal Release',
    time: '19:00',
    desc: '10 minutes of gentle stretching to unwind muscles.',
  },
];

const MEAL_SLOTS = [
  { subType: 'BREAKFAST', label: 'Breakfast', defaultTime: '08:30', tip: 'Light, warm morning Agni fuel' },
  { subType: 'LUNCH', label: 'Lunch', defaultTime: '12:45', tip: 'Peak midday digestive fire' },
  { subType: 'SNACK', label: 'Evening Snack', defaultTime: '16:45', tip: 'Fresh fruit or roasted makhana' },
  { subType: 'DINNER', label: 'Dinner', defaultTime: '19:45', tip: 'Warm & early, 2–3 hrs pre-sleep' },
];

export const YogaExercisePanel: React.FC = () => {
  const dispatch = useDispatch();
  const { reminders, sleepConfig } = useSelector((state: RootState) => state.reminders);
  const wakeSchedule = computeWakeTimeSchedule(sleepConfig.targetWakeTime);
  const yogaReminders = reminders.filter((r) => r.category === 'YOGA_EXERCISE');
  const completedCount = yogaReminders.filter((r) => isCompletedToday(r)).length;

  const handleQuickAddPreset = async (preset: (typeof YOGA_PRESETS)[number]) => {
    const scheduledTime = wakeSchedule.subTypeTimes[preset.subType] || preset.time;
    await createReminderAction(dispatch, {
      title: preset.title,
      reminderTime: scheduledTime,
      category: 'YOGA_EXERCISE',
      subType: preset.subType,
      description: preset.desc,
      frequency: 'DAILY',
      enabled: true,
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-emerald-200/80 shadow-ayur p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center">
            <Flower2 className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <h3 className="font-serif text-lg font-bold text-forest">Yoga, Pranayama &amp; Exercise Tracker</h3>
            <p className="text-xs text-charcoal-muted">
              Track Morning Yoga, Pranayama, Walking/Workouts &amp; Evening Stretching
            </p>
          </div>
        </div>
        <span className="px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold">
          Completed Today: {completedCount} / {yogaReminders.length}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {YOGA_PRESETS.map((preset) => {
          const existing = yogaReminders.find(
            (r) => r.subType === preset.subType || r.title.toLowerCase().includes(preset.subType.toLowerCase().replace('_', ' '))
          );
          const done = existing ? isCompletedToday(existing) : false;

          return (
            <div
              key={preset.subType}
              className={`p-3.5 rounded-xl border flex flex-col justify-between gap-3 ${
                done ? 'bg-emerald-50/70 border-emerald-300' : 'bg-ivory border-ivory-dark'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase text-emerald-800">
                    {preset.subType.replace('_', ' ')}
                  </span>
                  <span className="text-[11px] font-mono font-bold text-forest">
                    {formatIndianTime(existing ? existing.reminderTime : (wakeSchedule.subTypeTimes[preset.subType] || preset.time))}
                  </span>
                </div>
                <h4 className="font-bold text-forest text-xs mt-1">
                  {existing ? existing.title : preset.title}
                </h4>
              </div>

              {existing ? (
                <button
                  type="button"
                  onClick={() => completeReminderAction(dispatch, existing)}
                  className={`w-full py-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-all ${
                    done
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white border border-emerald-300 text-forest hover:bg-forest hover:text-white'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{done ? 'Completed Today' : 'Mark Completed'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleQuickAddPreset(preset)}
                  className="w-full py-1.5 rounded-lg text-[11px] font-bold bg-white border border-sage/40 text-forest hover:bg-forest hover:text-white flex items-center justify-center gap-1 cursor-pointer transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Reminder</span>
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const MealTimingPanel: React.FC = () => {
  const dispatch = useDispatch();
  const { reminders, sleepConfig } = useSelector((state: RootState) => state.reminders);
  const wakeSchedule = computeWakeTimeSchedule(sleepConfig.targetWakeTime);
  const mealReminders = reminders.filter((r) => r.category === 'MEAL');

  const [editingSlot, setEditingSlot] = useState<string | null>(null);
  const [slotTime, setSlotTime] = useState('08:30');

  const findMealForSlot = (subType: string, label: string) =>
    mealReminders.find(
      (r) => r.subType === subType || r.title.toLowerCase().includes(label.toLowerCase())
    );

  const handleSaveSlotTime = async (subType: string, label: string, defaultTip: string) => {
    const existing = findMealForSlot(subType, label);
    if (existing) {
      await updateReminderAction(dispatch, existing.id, { reminderTime: slotTime }, existing);
    } else {
      await createReminderAction(dispatch, {
        title: `${label} Timing`,
        reminderTime: slotTime,
        category: 'MEAL',
        subType,
        description: defaultTip,
        frequency: 'DAILY',
        enabled: true,
      });
    }
    setEditingSlot(null);
  };

  return (
    <div className="bg-white rounded-2xl border border-amber-200/80 shadow-ayur p-5 space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center">
          <Utensils className="w-5 h-5 text-amber-600" />
        </div>
        <div>
          <h3 className="font-serif text-lg font-bold text-forest">Daily Meal Timing Schedule</h3>
          <p className="text-xs text-charcoal-muted">
            Customize Breakfast, Lunch, Evening Snack &amp; Dinner times aligned with Agni rhythm
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {MEAL_SLOTS.map((slot) => {
          const existing = findMealForSlot(slot.subType, slot.label);
          const done = existing ? isCompletedToday(existing) : false;
          const isEditing = editingSlot === slot.subType;
          const activeTime = existing?.reminderTime || wakeSchedule.subTypeTimes[slot.subType] || slot.defaultTime;

          return (
            <div
              key={slot.subType}
              className={`p-3.5 rounded-xl border flex flex-col justify-between gap-2.5 ${
                done ? 'bg-amber-50/70 border-amber-300' : 'bg-ivory border-ivory-dark'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-forest text-sm">{slot.label}</span>
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-white border border-amber-200 text-amber-900">
                    {formatIndianTime(activeTime, true)}
                  </span>
                </div>
                <p className="text-[11px] text-charcoal-muted mt-1">{slot.tip}</p>
              </div>

              {isEditing ? (
                <div className="flex items-center gap-1.5">
                  <IndianTimeInput
                    value={slotTime}
                    onChange={setSlotTime}
                    compact
                    className="flex-1 bg-white border-amber-300"
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveSlotTime(slot.subType, slot.label, slot.tip)}
                    className="px-2.5 py-1 rounded-lg bg-forest text-white text-[11px] font-bold cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSlot(slot.subType);
                      setSlotTime(activeTime);
                    }}
                    className="flex-1 py-1.5 rounded-lg bg-white border border-ivory-dark hover:border-forest text-forest text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Clock className="w-3 h-3" />
                    <span>Set Time</span>
                  </button>
                  {existing && (
                    <button
                      type="button"
                      onClick={() => completeReminderAction(dispatch, existing)}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                        done
                          ? 'bg-emerald-600 text-white'
                          : 'bg-amber-100 hover:bg-amber-200 text-amber-950'
                      }`}
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      <span>{done ? 'Done' : 'Eat'}</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
