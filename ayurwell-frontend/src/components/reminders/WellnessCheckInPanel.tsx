import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { saveWellnessCheckInAction } from '../../api/reminderApi';
import { BookOpen, CheckCircle2, Flame, Heart, Sparkles, TrendingUp } from 'lucide-react';

const MOOD_OPTIONS = [
  { id: 'Calm', emoji: '😌', label: 'Calm' },
  { id: 'Joyful', emoji: '😊', label: 'Joyful' },
  { id: 'Balanced', emoji: '🌿', label: 'Balanced' },
  { id: 'Tired', emoji: '😴', label: 'Tired' },
  { id: 'Stressed', emoji: '😣', label: 'Stressed' },
  { id: 'Anxious', emoji: '😟', label: 'Anxious' },
];

const SKIN_OPTIONS = [
  'Clear & Hydrated',
  'Normal',
  'Dry / Flaky',
  'Oily / Congested',
  'Sensitive / Irritated',
];

export const WellnessCheckInPanel: React.FC = () => {
  const dispatch = useDispatch();
  const { wellnessCheckIns, weeklyWellnessReport } = useSelector(
    (state: RootState) => state.reminders
  );

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayEntry = wellnessCheckIns.find((c) => c.checkInDate === todayStr);

  const [mood, setMood] = useState(todayEntry?.mood || 'Balanced');
  const [energyLevel, setEnergyLevel] = useState(todayEntry?.energyLevel || 7);
  const [skinCondition, setSkinCondition] = useState(todayEntry?.skinCondition || 'Clear & Hydrated');
  const [sleepHours, setSleepHours] = useState(String(todayEntry?.sleepHours ?? 7.5));
  const [journalEntry, setJournalEntry] = useState(todayEntry?.journalEntry || '');
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveWellnessCheckInAction(dispatch, {
      checkInDate: todayStr,
      mood,
      energyLevel,
      skinCondition,
      sleepHours: Number(sleepHours) || 7.5,
      journalEntry,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Daily Wellness Check-in & Journal Form */}
      <div className="lg:col-span-6 bg-white rounded-2xl border border-rose-200/80 shadow-ayur p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center">
              <Heart className="w-5 h-5 text-rose-600" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-bold text-forest">Daily Wellness Check-in</h3>
              <p className="text-xs text-charcoal-muted">Track mood, Prana energy, skin health &amp; daily journal</p>
            </div>
          </div>
          {todayEntry && (
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-bold">
              Logged Today
            </span>
          )}
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          {/* Mood Selector */}
          <div>
            <label className="block text-xs font-bold text-charcoal mb-2">How is your mood today?</label>
            <div className="grid grid-cols-3 gap-2">
              {MOOD_OPTIONS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMood(m.id)}
                  className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                    mood === m.id
                      ? 'bg-rose-50 border-rose-400 text-rose-900 shadow-2xs'
                      : 'bg-ivory border-ivory-dark text-charcoal hover:bg-rose-50/40'
                  }`}
                >
                  <span>{m.emoji}</span>
                  <span>{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Energy Level Slider */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-charcoal">Energy Level (Prana / Ojas)</label>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold">
                {energyLevel} / 10
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              value={energyLevel}
              onChange={(e) => setEnergyLevel(Number(e.target.value))}
              className="w-full accent-forest cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-charcoal-muted">
              <span>Low (1)</span>
              <span>Balanced (5)</span>
              <span>Vibrant (10)</span>
            </div>
          </div>

          {/* Skin Condition & Sleep Hours */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-charcoal mb-1">Skin Condition (Twak)</label>
              <select
                value={skinCondition}
                onChange={(e) => setSkinCondition(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-ivory-dark bg-ivory text-xs font-semibold"
              >
                {SKIN_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-charcoal mb-1">Sleep Last Night (hrs)</label>
              <input
                type="number"
                min={2}
                max={14}
                step={0.5}
                value={sleepHours}
                onChange={(e) => setSleepHours(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-ivory-dark bg-ivory text-xs font-bold"
              />
            </div>
          </div>

          {/* Daily Wellness Journal */}
          <div>
            <label className="block text-xs font-bold text-charcoal mb-1">Daily Wellness Journal</label>
            <textarea
              rows={3}
              placeholder="Reflect on digestion, mental clarity, cravings, yoga practice, or gratitude today..."
              value={journalEntry}
              onChange={(e) => setJournalEntry(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-ivory-dark bg-ivory text-xs font-medium focus:outline-none focus:border-forest"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-forest hover:bg-forest-light text-white text-xs font-bold shadow-sm transition-all cursor-pointer inline-flex items-center justify-center gap-2"
          >
            {savedNotice ? <CheckCircle2 className="w-4 h-4 text-emerald-300" /> : <Sparkles className="w-4 h-4 text-gold" />}
            <span>{savedNotice ? 'Check-in Saved & Synced!' : 'Save Today’s Check-in & Journal'}</span>
          </button>
        </form>
      </div>

      {/* Weekly Wellness Progress Report */}
      <div className="lg:col-span-6 bg-white rounded-2xl border border-ivory-dark shadow-ayur p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-sage-light border border-sage/30 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-forest" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-bold text-forest">Weekly Wellness Progress Report</h3>
              <p className="text-xs text-charcoal-muted">7-day holistic summary of mood, energy, skin &amp; journal</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold">
            <Flame className="w-3.5 h-3.5 text-amber-600" />
            <span>{weeklyWellnessReport.currentStreakDays}d streak</span>
          </span>
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="p-3 rounded-xl bg-ivory border border-ivory-dark text-center">
            <span className="text-[10px] font-bold uppercase text-charcoal-muted block">7d Check-ins</span>
            <span className="text-lg font-bold text-forest">{weeklyWellnessReport.totalCheckInsLast7Days} / 7</span>
          </div>
          <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/70 text-center">
            <span className="text-[10px] font-bold uppercase text-amber-800 block">Avg Energy</span>
            <span className="text-lg font-bold text-forest">
              {weeklyWellnessReport.averageEnergyLevel || '--'} <span className="text-xs">/10</span>
            </span>
          </div>
          <div className="p-3 rounded-xl bg-rose-50/70 border border-rose-200/70 text-center">
            <span className="text-[10px] font-bold uppercase text-rose-800 block">Top Mood</span>
            <span className="text-xs font-bold text-forest mt-1 block truncate">
              {weeklyWellnessReport.dominantMood}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-sage-light border border-sage/30 text-center">
            <span className="text-[10px] font-bold uppercase text-forest block">Skin Trend</span>
            <span className="text-xs font-bold text-forest mt-1 block truncate">
              {weeklyWellnessReport.dominantSkinCondition}
            </span>
          </div>
        </div>

        {/* 7-Day Energy Chart */}
        <div className="p-3.5 rounded-xl bg-ivory border border-ivory-dark space-y-2">
          <span className="text-[11px] font-bold text-forest block">7-Day Energy &amp; Mood Trend</span>
          {weeklyWellnessReport.entries.length === 0 ? (
            <p className="text-xs text-charcoal-muted py-4 text-center">
              Save today&apos;s wellness check-in to start building your weekly progress report.
            </p>
          ) : (
            <div className="flex items-end gap-2 h-28 pt-3">
              {weeklyWellnessReport.entries.map((item) => {
                const heightPct = Math.max(15, Math.min(100, (item.energyLevel || 5) * 10));
                return (
                  <div key={item.checkInDate} className="flex-1 flex flex-col items-center gap-1">
                    <span className="text-[10px] font-bold text-forest">{item.energyLevel}</span>
                    <div className="w-full bg-white rounded-t-lg border border-sage/30 h-16 flex items-end overflow-hidden">
                      <div
                        className="w-full bg-gradient-to-t from-forest to-emerald-500 rounded-t-md transition-all"
                        style={{ height: `${heightPct}%` }}
                        title={`${item.checkInDate}: ${item.mood}, Energy ${item.energyLevel}/10, Skin ${item.skinCondition}`}
                      />
                    </div>
                    <span className="text-[9px] font-semibold text-charcoal-muted">
                      {item.checkInDate.slice(5)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Journal Entries */}
        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-charcoal-muted flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-forest" />
            <span>Recent Journal &amp; Check-in Logs</span>
          </span>
          {wellnessCheckIns.length === 0 ? (
            <p className="text-xs text-charcoal-muted italic">No journal entries yet.</p>
          ) : (
            wellnessCheckIns.slice(0, 5).map((entry) => (
              <div
                key={entry.id}
                className="p-2.5 rounded-xl bg-ivory/70 border border-ivory-dark text-xs space-y-1"
              >
                <div className="flex items-center justify-between font-bold text-forest">
                  <span>
                    {entry.checkInDate} • {entry.mood}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white border border-sage/30">
                    Energy {entry.energyLevel}/10 • {entry.skinCondition}
                  </span>
                </div>
                {entry.journalEntry && (
                  <p className="text-charcoal-muted text-[11px] leading-relaxed">{entry.journalEntry}</p>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
