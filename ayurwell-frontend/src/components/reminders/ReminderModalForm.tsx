import React, { useState } from 'react';
import type { Reminder, ReminderCategory, ReminderFrequency } from '../../types';
import type { ReminderPayload } from '../../api/reminderApi';
import { X, Save } from 'lucide-react';
import { IndianTimeInput } from './IndianTimeInput';

interface ReminderModalFormProps {
  initialReminder?: Reminder | null;
  defaultCategory?: ReminderCategory;
  onClose: () => void;
  onSubmit: (payload: ReminderPayload) => Promise<void>;
}

const SUBTYPES_BY_CATEGORY: Record<ReminderCategory, Array<{ id: string; label: string }>> = {
  HYDRATION: [
    { id: 'WATER_INTERVAL', label: 'Recurring Water Interval' },
    { id: 'MORNING_WATER', label: 'Morning Warm Copper Water (Ushapan)' },
    { id: 'HYDRATION_CUSTOM', label: 'Custom Hydration Alert' },
  ],
  YOGA_EXERCISE: [
    { id: 'MORNING_YOGA', label: 'Morning Yoga' },
    { id: 'PRANAYAMA', label: 'Pranayama & Breathing Exercise' },
    { id: 'WALKING', label: 'Walking & Workout' },
    { id: 'EVENING_STRETCH', label: 'Evening Stretching' },
  ],
  MEAL: [
    { id: 'BREAKFAST', label: 'Breakfast' },
    { id: 'LUNCH', label: 'Lunch' },
    { id: 'SNACK', label: 'Evening Snack' },
    { id: 'DINNER', label: 'Dinner' },
  ],
  SLEEP: [
    { id: 'BEDTIME', label: 'Bedtime' },
    { id: 'RELAXATION', label: 'Relaxation & Meditation' },
  ],
  WELLNESS_CHECKIN: [
    { id: 'MOOD_CHECKIN', label: 'Daily Mood, Energy & Skin Check-in' },
    { id: 'JOURNAL', label: 'Daily Wellness Journal' },
  ],
  HERBAL_TEA: [
    { id: 'HERBAL_TEA', label: 'Herbal Tea / Kadha / Dinacharya' },
  ],
  MEDITATION: [
    { id: 'MEDITATION', label: 'Mindfulness / Dhyana' },
  ],
};

const ALL_DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

export const ReminderModalForm: React.FC<ReminderModalFormProps> = ({
  initialReminder,
  defaultCategory = 'HYDRATION',
  onClose,
  onSubmit,
}) => {
  const [title, setTitle] = useState(initialReminder?.title || '');
  const [category, setCategory] = useState<ReminderCategory>(
    initialReminder?.category || defaultCategory
  );
  const [subType, setSubType] = useState(
    initialReminder?.subType || SUBTYPES_BY_CATEGORY[initialReminder?.category || defaultCategory][0]?.id || ''
  );
  const [reminderTime, setReminderTime] = useState(initialReminder?.reminderTime || '08:00');
  const [frequency, setFrequency] = useState<ReminderFrequency>(
    initialReminder?.frequency || 'DAILY'
  );
  const [intervalMinutes, setIntervalMinutes] = useState<number>(
    initialReminder?.intervalMinutes || 60
  );
  const [activeStartTime, setActiveStartTime] = useState(
    initialReminder?.activeStartTime || '07:00'
  );
  const [activeEndTime, setActiveEndTime] = useState(initialReminder?.activeEndTime || '21:00');
  const [selectedDays, setSelectedDays] = useState<string[]>(() =>
    (initialReminder?.daysOfWeekCsv || 'MON,TUE,WED,THU,FRI,SAT,SUN')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  );
  const [waterAmountMl, setWaterAmountMl] = useState<number>(
    initialReminder?.waterAmountMl || 250
  );
  const [description, setDescription] = useState(initialReminder?.description || '');
  const [soundEnabled, setSoundEnabled] = useState(initialReminder?.soundEnabled ?? true);
  const [enabled, setEnabled] = useState(initialReminder?.enabled ?? true);
  const [submitting, setSubmitting] = useState(false);

  const handleCategoryChange = (nextCat: ReminderCategory) => {
    setCategory(nextCat);
    const firstSub = SUBTYPES_BY_CATEGORY[nextCat]?.[0]?.id || '';
    setSubType(firstSub);
  };

  const toggleDay = (d: string) => {
    setSelectedDays((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        category,
        subType,
        reminderTime,
        frequency,
        intervalMinutes: frequency === 'INTERVAL' ? intervalMinutes : null,
        activeStartTime: frequency === 'INTERVAL' ? activeStartTime : null,
        activeEndTime: frequency === 'INTERVAL' ? activeEndTime : null,
        daysOfWeekCsv:
          selectedDays.length > 0 ? selectedDays.join(',') : 'MON,TUE,WED,THU,FRI,SAT,SUN',
        waterAmountMl: category === 'HYDRATION' ? waterAmountMl : null,
        description: description.trim() || 'Daily AyurWell routine reminder',
        soundEnabled,
        enabled,
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4">
      <div className="bg-white rounded-3xl border border-ivory-dark max-w-lg w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 bg-forest text-white flex items-center justify-between">
          <div>
            <h3 className="font-serif text-lg font-bold">
              {initialReminder ? 'Edit Smart Reminder' : 'Add Smart Reminder'}
            </h3>
            <p className="text-[11px] text-emerald-100">
              Customize category, schedule time, repeat frequency &amp; alerts
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/15 hover:bg-white/25 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-4 text-xs">
          <div>
            <label className="block font-bold text-charcoal mb-1">Reminder Title *</label>
            <input
              type="text"
              required
              placeholder="e.g., Drink Warm Water, Morning Pranayama, Lunch..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-ivory-dark bg-ivory font-semibold focus:outline-none focus:border-forest"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-charcoal mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value as ReminderCategory)}
                className="w-full px-3 py-2.5 rounded-xl border border-ivory-dark bg-ivory font-semibold"
              >
                <option value="HYDRATION">1. Water Intake</option>
                <option value="YOGA_EXERCISE">2. Yoga &amp; Exercise</option>
                <option value="MEAL">3. Meal Timing</option>
                <option value="SLEEP">4. Sleep Schedule</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-charcoal mb-1">Routine Type</label>
              <select
                value={subType}
                onChange={(e) => setSubType(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-ivory-dark bg-ivory font-semibold"
              >
                {(SUBTYPES_BY_CATEGORY[category] || []).map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-charcoal mb-1">Scheduled Time (IST)</label>
              <IndianTimeInput value={reminderTime} onChange={setReminderTime} className="py-2" />
            </div>
            <div>
              <label className="block font-bold text-charcoal mb-1">Repeat Frequency</label>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as ReminderFrequency)}
                className="w-full px-3 py-2.5 rounded-xl border border-ivory-dark bg-ivory font-semibold"
              >
                <option value="DAILY">Every Day</option>
                <option value="INTERVAL">Repeating Interval (Every X mins)</option>
                <option value="WEEKDAYS">Weekdays (Mon–Fri)</option>
                <option value="WEEKENDS">Weekends (Sat–Sun)</option>
                <option value="CUSTOM_DAYS">Custom Days</option>
                <option value="ONCE">One-Time</option>
              </select>
            </div>
          </div>

          {frequency === 'INTERVAL' && (
            <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-sky-900 mb-1">Interval (mins)</label>
                <input
                  type="number"
                  min={15}
                  max={360}
                  step={15}
                  value={intervalMinutes}
                  onChange={(e) => setIntervalMinutes(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-sky-200 bg-white font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-sky-900 mb-1">Window Start (IST)</label>
                <IndianTimeInput
                  value={activeStartTime}
                  onChange={setActiveStartTime}
                  compact
                  className="bg-white border-sky-200"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-sky-900 mb-1">Window End (IST)</label>
                <IndianTimeInput
                  value={activeEndTime}
                  onChange={setActiveEndTime}
                  compact
                  className="bg-white border-sky-200"
                />
              </div>
            </div>
          )}

          {frequency === 'CUSTOM_DAYS' && (
            <div>
              <label className="block font-bold text-charcoal mb-1.5">Select Active Days</label>
              <div className="flex flex-wrap gap-1.5">
                {ALL_DAYS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => toggleDay(d)}
                    className={`px-2.5 py-1 rounded-lg font-bold border cursor-pointer ${
                      selectedDays.includes(d)
                        ? 'bg-forest text-white border-forest'
                        : 'bg-ivory text-charcoal border-ivory-dark'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
          )}

          {category === 'HYDRATION' && (
            <div>
              <label className="block font-bold text-charcoal mb-1">Water Cup Size Logged on Completion (ml)</label>
              <input
                type="number"
                min={50}
                max={1000}
                step={50}
                value={waterAmountMl}
                onChange={(e) => setWaterAmountMl(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-ivory-dark bg-ivory font-bold"
              />
            </div>
          )}

          <div>
            <label className="block font-bold text-charcoal mb-1">Instruction / Note</label>
            <textarea
              rows={2}
              placeholder="Helpful Ayurvedic guidance or reminder note..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-ivory-dark bg-ivory font-medium"
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <label className="inline-flex items-center gap-2 font-semibold text-charcoal cursor-pointer">
              <input
                type="checkbox"
                checked={soundEnabled}
                onChange={(e) => setSoundEnabled(e.target.checked)}
                className="rounded border-forest text-forest"
              />
              <span>Play gentle chime sound</span>
            </label>
            <label className="inline-flex items-center gap-2 font-semibold text-forest cursor-pointer">
              <input
                type="checkbox"
                checked={enabled}
                onChange={(e) => setEnabled(e.target.checked)}
                className="rounded border-forest text-forest"
              />
              <span>Enabled</span>
            </label>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-ivory-dark">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-ivory border border-ivory-dark font-bold text-charcoal cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-forest hover:bg-forest-light text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5 text-gold" />
              <span>{submitting ? 'Saving...' : initialReminder ? 'Save Changes' : 'Create Reminder'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
