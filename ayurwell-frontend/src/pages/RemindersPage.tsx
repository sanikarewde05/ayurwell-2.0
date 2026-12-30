import React, { useEffect, useMemo, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../store';
import type { Reminder, ReminderCategory } from '../types';
import {
  completeReminderAction,
  createReminderAction,
  deleteReminderAction,
  seedDefaultRemindersAction,
  snoozeReminderAction,
  toggleReminderAction,
  updateReminderAction,
  updateSleepConfigAction,
} from '../api/reminderApi';
import { enqueueDueAlerts } from '../store/slices/reminderSlice';
import {
  addMinutesToHHmm,
  formatIndianTime,
  formatIndianTimestamp,
  getCurrentIstClock,
  getEffectiveDisplayTime,
  getNextTriggerLabel,
  getNotificationPermissionState,
  isCompletedToday,
  playGentleReminderChime,
  requestDesktopNotificationPermission,
  triggerBrowserNotification,
} from '../utils/reminderScheduler';
import ayurvedicHerbsBg from '../assets/ayurvedic_herbs_bg.jpg';
import { WaterIntakePanel } from '../components/reminders/WaterIntakePanel';
import { YogaExercisePanel, MealTimingPanel } from '../components/reminders/YogaAndMealQuickPanels';
import { SleepSchedulePanel } from '../components/reminders/SleepSchedulePanel';
import { ReminderModalForm } from '../components/reminders/ReminderModalForm';
import { IndianTimeInput } from '../components/reminders/IndianTimeInput';
import {
  Bell,
  BellRing,
  CheckCircle2,
  Clock,
  Droplets,
  Edit3,
  Flower2,
  History,
  Moon,
  Plus,
  RotateCcw,
  Sun,
  Sunrise,
  Trash2,
  Utensils,
  Volume2,
} from 'lucide-react';

type TabFilter = 'ALL' | ReminderCategory | 'HISTORY';

const CATEGORY_TABS: Array<{
  id: TabFilter;
  label: string;
  badgeClass: string;
  icon: React.ReactNode;
}> = [
  { id: 'ALL', label: 'All Timetable', badgeClass: 'bg-forest text-white', icon: <Bell className="w-3.5 h-3.5" /> },
  { id: 'HYDRATION', label: 'Water Intake', badgeClass: 'bg-sky-600 text-white', icon: <Droplets className="w-3.5 h-3.5" /> },
  { id: 'YOGA_EXERCISE', label: 'Yoga & Exercise', badgeClass: 'bg-emerald-600 text-white', icon: <Flower2 className="w-3.5 h-3.5" /> },
  { id: 'MEAL', label: 'Meal Timing', badgeClass: 'bg-amber-600 text-white', icon: <Utensils className="w-3.5 h-3.5" /> },
  { id: 'SLEEP', label: 'Sleep Schedule', badgeClass: 'bg-indigo-600 text-white', icon: <Moon className="w-3.5 h-3.5" /> },
  { id: 'HISTORY', label: 'Completion History', badgeClass: 'bg-charcoal text-white', icon: <History className="w-3.5 h-3.5" /> },
];

const CATEGORY_META: Record<
  string,
  { label: string; pill: string; iconBg: string; ring: string; icon: React.ReactNode }
> = {
  HYDRATION: {
    label: 'Water Intake',
    pill: 'bg-sky-50 text-sky-900 border-sky-200',
    iconBg: 'bg-sky-100 text-sky-700',
    ring: 'border-sky-300',
    icon: <Droplets className="w-4 h-4" />,
  },
  YOGA_EXERCISE: {
    label: 'Yoga & Exercise',
    pill: 'bg-emerald-50 text-emerald-900 border-emerald-200',
    iconBg: 'bg-emerald-100 text-emerald-700',
    ring: 'border-emerald-300',
    icon: <Flower2 className="w-4 h-4" />,
  },
  MEAL: {
    label: 'Meal Timing',
    pill: 'bg-amber-50 text-amber-900 border-amber-200',
    iconBg: 'bg-amber-100 text-amber-700',
    ring: 'border-amber-300',
    icon: <Utensils className="w-4 h-4" />,
  },
  SLEEP: {
    label: 'Sleep Schedule',
    pill: 'bg-indigo-50 text-indigo-900 border-indigo-200',
    iconBg: 'bg-indigo-100 text-indigo-700',
    ring: 'border-indigo-300',
    icon: <Moon className="w-4 h-4" />,
  },
};

function getHourFromTime(hhmm: string): number {
  const h = Number((hhmm || '08:00').split(':')[0]);
  return Number.isNaN(h) ? 8 : h;
}

export const RemindersPage: React.FC = () => {
  const dispatch = useDispatch();
  const {
    reminders,
    completionHistory,
    sleepConfig,
  } = useSelector((state: RootState) => state.reminders);

  const [activeCategory, setActiveCategory] = useState<TabFilter>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(null);
  const [snoozePickerId, setSnoozePickerId] = useState<number | null>(null);
  const [notifPerm, setNotifPerm] = useState(getNotificationPermissionState());
  const [nowTick, setNowTick] = useState(() => new Date());
  const [testNoticeSent, setTestNoticeSent] = useState(false);
  const [wakeSyncedNotice, setWakeSyncedNotice] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setNowTick(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const visibleReminders = useMemo(() => {
    const allowed = new Set(['HYDRATION', 'YOGA_EXERCISE', 'MEAL', 'SLEEP']);
    return reminders.filter((r) => allowed.has(r.category) && r.subType !== 'SCREEN_FREE');
  }, [reminders]);

  const sortedReminders = useMemo(() => {
    const sortKey = (r: Reminder) => {
      const hhmm = getEffectiveDisplayTime(r, nowTick);
      const h = getHourFromTime(hhmm);
      if (r.category === 'SLEEP' && h < 4) {
        return `24:${hhmm}`;
      }
      return hhmm;
    };
    return [...visibleReminders].sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
  }, [visibleReminders, nowTick]);

  const filteredReminders = useMemo(() => {
    if (activeCategory === 'ALL' || activeCategory === 'HISTORY') return sortedReminders;
    return sortedReminders.filter((r) => r.category === activeCategory);
  }, [sortedReminders, activeCategory]);

  const timeSegments = useMemo(() => {
    const isMidnightSleep = (r: Reminder, h: number) => r.category === 'SLEEP' && h < 4;
    const morning = filteredReminders.filter((r) => {
      const h = getHourFromTime(getEffectiveDisplayTime(r, nowTick));
      return h < 12 && !isMidnightSleep(r, h);
    });
    const afternoon = filteredReminders.filter((r) => {
      const h = getHourFromTime(getEffectiveDisplayTime(r, nowTick));
      return h >= 12 && h < 17;
    });
    const evening = filteredReminders.filter((r) => {
      const h = getHourFromTime(getEffectiveDisplayTime(r, nowTick));
      return h >= 17 || isMidnightSleep(r, h);
    });

    return [
      {
        id: 'morning',
        title: 'Morning Routine',
        windowLabel: `${formatIndianTime(sleepConfig.targetWakeTime)} – 11:59 AM`,
        accent: 'from-amber-50/90 to-emerald-50/60 border-amber-200/70 text-amber-900',
        icon: <Sunrise className="w-4 h-4 text-amber-600" />,
        items: morning,
      },
      {
        id: 'afternoon',
        title: 'Mid-Day & Afternoon',
        windowLabel: '12:00 PM – 4:59 PM',
        accent: 'from-sky-50/80 to-ivory border-sky-200/70 text-sky-900',
        icon: <Sun className="w-4 h-4 text-sky-600" />,
        items: afternoon,
      },
      {
        id: 'evening',
        title: 'Evening & Bedtime',
        windowLabel: `5:00 PM – ${formatIndianTime(sleepConfig.targetBedtime)}`,
        accent: 'from-indigo-50/80 to-purple-50/40 border-indigo-200/70 text-indigo-900',
        icon: <Moon className="w-4 h-4 text-indigo-600" />,
        items: evening,
      },
    ].filter((seg) => seg.items.length > 0);
  }, [filteredReminders, nowTick, sleepConfig.targetWakeTime, sleepConfig.targetBedtime]);

  const handleWakeTimeChange = async (newWakeTime: string) => {
    const [oldH, oldM] = (sleepConfig.targetWakeTime || '06:30').split(':').map(Number);
    const [newH, newM] = (newWakeTime || '06:30').split(':').map(Number);
    const delta = ((newH || 0) * 60 + (newM || 0)) - ((oldH || 6) * 60 + (oldM || 30));
    const nextBedtime = delta !== 0
      ? addMinutesToHHmm(sleepConfig.targetBedtime || '22:30', delta)
      : sleepConfig.targetBedtime;

    await updateSleepConfigAction(dispatch, {
      ...sleepConfig,
      targetWakeTime: newWakeTime,
      targetBedtime: nextBedtime,
    });
    setWakeSyncedNotice(true);
    window.setTimeout(() => setWakeSyncedNotice(false), 2500);
  };

  const handleEnableNotifications = async () => {
    const res = await requestDesktopNotificationPermission();
    setNotifPerm(res);
  };

  const handleTestNotification = async () => {
    const perm = notifPerm === 'default' ? await requestDesktopNotificationPermission() : notifPerm;
    setNotifPerm(perm);
    playGentleReminderChime();
    const sample = sortedReminders[0] || {
      id: Date.now(),
      title: 'Smart Hydration Check (250 ml)',
      category: 'HYDRATION' as ReminderCategory,
      description: 'Scheduled desktop & in-app alert test from AyurWell Smart Reminders.',
      reminderTime: new Date().toTimeString().slice(0, 5),
      enabled: true,
    };
    dispatch(
      enqueueDueAlerts([
        {
          uid: `test:${Date.now()}`,
          reminderId: sample.id,
          title: sample.title,
          category: sample.category,
          description: sample.description,
          scheduledTime: sample.reminderTime,
          waterAmountMl: (sample as Reminder).waterAmountMl,
          triggeredAtIso: new Date().toISOString(),
        },
      ])
    );
    await triggerBrowserNotification(sample, false);
    setTestNoticeSent(true);
    setTimeout(() => setTestNoticeSent(false), 3000);
  };

  const handleSeedDefaults = async () => {
    await seedDefaultRemindersAction(dispatch);
  };

  const openCreateModal = () => {
    setEditingReminder(null);
    setModalOpen(true);
  };

  const openEditModal = (r: Reminder) => {
    setEditingReminder(r);
    setModalOpen(true);
  };

  const defaultModalCategory: ReminderCategory =
    activeCategory !== 'ALL' && activeCategory !== 'HISTORY' ? activeCategory : 'HYDRATION';

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Botanical Forest-Green Hero Banner */}
      <div className="relative overflow-hidden rounded-[28px] border border-[#1E5643]/60 shadow-lg text-white">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-35"
          style={{ backgroundImage: `url(${ayurvedicHerbsBg})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#0B291E]/95 via-[#164232]/92 to-[#1E5643]/88" />
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-400/70 via-amber-300/70 to-emerald-400/20" />

        <div className="relative z-10 p-6 sm:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur-md border border-white/20 text-emerald-100 px-3 py-1 rounded-full text-xs font-bold">
                  <BellRing className="w-3.5 h-3.5 text-amber-300" />
                  <span>Dinacharya Smart Timetable</span>
                </span>
                <span className="inline-flex items-center gap-1.5 bg-amber-400/20 backdrop-blur-md border border-amber-300/40 text-amber-100 px-3 py-1 rounded-full text-xs font-bold">
                  <Clock className="w-3.5 h-3.5 text-amber-300" />
                  <span>Time: {getCurrentIstClock(nowTick)}</span>
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-serif font-bold tracking-tight text-white">
                Timetable &amp; Smart Reminders
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {notifPerm !== 'granted' && notifPerm !== 'unsupported' && (
                <button
                  type="button"
                  onClick={handleEnableNotifications}
                  className="px-3.5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0B291E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-sm transition-all"
                >
                  <Bell className="w-3.5 h-3.5" />
                  <span>Enable Desktop Alerts</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleTestNotification}
                className="px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all"
              >
                <Volume2 className="w-3.5 h-3.5 text-amber-300" />
                <span>{testNoticeSent ? 'Alert Fired!' : 'Test Notification'}</span>
              </button>
              <button
                type="button"
                onClick={openCreateModal}
                className="px-4 py-2.5 rounded-xl bg-white hover:bg-ivory text-forest text-xs font-bold shadow-md inline-flex items-center gap-1.5 cursor-pointer transition-all"
              >
                <Plus className="w-4 h-4 text-emerald-700" />
                <span>Add Reminder</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Category Filter Bar */}
      <div className="bg-white p-2.5 rounded-2xl border border-ivory-dark shadow-ayur flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {CATEGORY_TABS.map((tab) => {
            const isActive = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCategory(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap border transition-all cursor-pointer ${
                  isActive
                    ? `${tab.badgeClass} border-transparent shadow-sm`
                    : 'bg-ivory/70 border-ivory-dark text-charcoal hover:bg-sage-light'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-[11px] text-charcoal-muted px-2">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <span
              className={`w-2 h-2 rounded-full ${
                notifPerm === 'granted' ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
            {notifPerm === 'granted' ? 'Desktop + Toast Alerts ON' : 'In-App Toast & Chime ON'}
          </span>
          {visibleReminders.length === 0 && (
            <button
              type="button"
              onClick={handleSeedDefaults}
              className="inline-flex items-center gap-1 font-bold text-forest underline cursor-pointer ml-2"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Restore Timetable</span>
            </button>
          )}
        </div>
      </div>

      {/* Wake Time Auto-Sync Timetable Bar */}
      {activeCategory !== 'HISTORY' && (
        <div className="bg-white rounded-2xl border border-amber-200/80 shadow-ayur px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
              <Sunrise className="w-4 h-4 text-amber-600" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-serif text-sm font-bold text-forest">Daily Wake Time</span>
                {wakeSyncedNotice && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[10px] font-bold">
                    <CheckCircle2 className="w-3 h-3" />
                    Timetable updated!
                  </span>
                )}
              </div>
              <p className="text-[11px] text-charcoal-muted">
                All yoga, meal timings, water breaks &amp; sleep alerts automatically shift with your wake time
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="text-[11px] font-bold text-charcoal-muted uppercase tracking-wide">Wake Up:</span>
            <IndianTimeInput
              value={sleepConfig.targetWakeTime || '06:30'}
              onChange={handleWakeTimeChange}
              className="border-amber-200 bg-amber-50/40"
            />
          </div>
        </div>
      )}

      {/* Category-Specific Interactive Dashboards (Only inside respective category tab) */}
      {activeCategory === 'HYDRATION' && <WaterIntakePanel />}
      {activeCategory === 'YOGA_EXERCISE' && <YogaExercisePanel />}
      {activeCategory === 'MEAL' && <MealTimingPanel />}
      {activeCategory === 'SLEEP' && <SleepSchedulePanel />}

      {/* Completion History View */}
      {activeCategory === 'HISTORY' ? (
        <div className="bg-white rounded-3xl border border-ivory-dark shadow-ayur p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif text-xl font-bold text-forest">
                Completion &amp; Snooze History ({completionHistory.length})
              </h3>
              <p className="text-xs text-charcoal-muted">
                Saved record of completed routines, hydration logs, and snoozed reminders (IST)
              </p>
            </div>
          </div>

          {completionHistory.length === 0 ? (
            <p className="text-xs text-charcoal-muted py-8 text-center bg-ivory rounded-2xl border border-ivory-dark">
              No completions or snoozes recorded yet. Mark any reminder completed to log it here.
            </p>
          ) : (
            <div className="space-y-2.5">
              {completionHistory.map((item) => {
                const meta = CATEGORY_META[item.category] || {
                  label: item.category,
                  pill: 'bg-sage-light text-forest border-sage/30',
                  iconBg: 'bg-sage-light text-forest',
                  ring: 'border-sage/30',
                  icon: <Bell className="w-4 h-4" />,
                };
                return (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-2xl bg-ivory border border-ivory-dark flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${meta.iconBg}`}>
                        {meta.icon}
                      </div>
                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              item.actionStatus === 'COMPLETED'
                                ? 'bg-emerald-100 text-emerald-900'
                                : 'bg-amber-100 text-amber-900'
                            }`}
                          >
                            {item.actionStatus}
                          </span>
                          <span className="font-bold text-forest text-sm">{item.reminderTitle}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${meta.pill}`}>
                            {meta.label}
                          </span>
                        </div>
                        {item.notes && <p className="text-charcoal-muted">{item.notes}</p>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] font-mono text-charcoal-muted shrink-0">
                      {item.waterMlLogged && (
                        <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-900 font-bold">
                          +{item.waterMlLogged} ml
                        </span>
                      )}
                      <span>{item.logDate}</span>
                      <span className="font-bold text-forest">{formatIndianTimestamp(item.loggedAtIso, true)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* Structured Time-Blocked Daily Dinacharya Timetable */
        <div className="space-y-5">
          {filteredReminders.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-3xl border border-ivory-dark shadow-ayur space-y-3">
              <p className="text-sm font-medium text-charcoal-muted">No reminders scheduled in this category yet.</p>
              <button
                type="button"
                onClick={openCreateModal}
                className="px-5 py-2.5 rounded-xl bg-forest hover:bg-forest-light text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4 text-gold" />
                <span>Add Reminder</span>
              </button>
            </div>
          ) : (
            timeSegments.map((segment) => {
              const segDone = segment.items.filter((item) => isCompletedToday(item, nowTick)).length;
              return (
                <section
                  key={segment.id}
                  className="bg-white rounded-3xl border border-ivory-dark shadow-ayur overflow-hidden"
                >
                  {/* Segment Header Bar */}
                  <div
                    className={`px-5 py-3.5 bg-gradient-to-r ${segment.accent} border-b border-ivory-dark flex flex-wrap items-center justify-between gap-2`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-white/90 border border-white shadow-2xs flex items-center justify-center">
                        {segment.icon}
                      </div>
                      <div>
                        <h3 className="font-serif text-base font-bold text-forest leading-tight">
                          {segment.title}
                        </h3>
                        <span className="text-[11px] font-semibold opacity-80">{segment.windowLabel}</span>
                      </div>
                    </div>

                    <span className="px-3 py-1 rounded-full bg-white/90 border border-sage/30 text-[11px] font-bold text-forest shadow-2xs">
                      {segDone} / {segment.items.length} completed
                    </span>
                  </div>

                  {/* Vertical Timeline Rows */}
                  <div className="p-4 sm:p-5 relative">
                    <div className="hidden sm:block absolute left-[138px] top-6 bottom-6 w-px bg-sage/25 pointer-events-none" />

                    <div className="space-y-3">
                      {segment.items.map((r) => {
                        const meta = CATEGORY_META[r.category] || {
                          label: r.category,
                          pill: 'bg-sage-light text-forest border-sage/30',
                          iconBg: 'bg-sage-light text-forest',
                          ring: 'border-sage/30',
                          icon: <Bell className="w-4 h-4" />,
                        };
                        const doneToday =
                          r.frequency === 'INTERVAL' ? false : isCompletedToday(r, nowTick);
                        const displayTime = getEffectiveDisplayTime(r, nowTick);
                        const countdown = getNextTriggerLabel(r, nowTick);
                        const snoozeOpen = snoozePickerId === r.id;

                        return (
                          <div
                            key={r.id}
                            className={`relative rounded-2xl border p-3.5 sm:p-4 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 ${
                              r.enabled
                                ? doneToday
                                  ? 'bg-emerald-50/45 border-emerald-200/90'
                                  : 'bg-ivory/75 hover:bg-white border-ivory-dark hover:border-sage/45 hover:shadow-sm'
                                : 'bg-gray-50/80 border-gray-200 opacity-60'
                            }`}
                          >
                            {/* Left Time + Timeline Medallion + Routine Details */}
                            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 min-w-0">
                              {/* Time Column */}
                              <div className="flex items-center gap-2.5 sm:w-[106px] shrink-0">
                                <span
                                  className={`font-mono text-xs font-extrabold px-2.5 py-1.5 rounded-xl border text-center w-full ${
                                    doneToday
                                      ? 'bg-emerald-100/80 border-emerald-300 text-emerald-950'
                                      : 'bg-white border-sage/30 text-forest shadow-2xs'
                                  }`}
                                >
                                  {formatIndianTime(displayTime)}
                                </span>
                              </div>

                              {/* Category Node on Vertical Rail */}
                              <div
                                className={`hidden sm:flex w-9 h-9 rounded-xl border ${meta.ring} ${meta.iconBg} items-center justify-center shrink-0 relative z-10 shadow-2xs`}
                              >
                                {meta.icon}
                              </div>

                              {/* Title, Badges, Description */}
                              <div className="min-w-0 space-y-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <h4 className="font-bold text-forest text-sm leading-snug">{r.title}</h4>
                                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${meta.pill}`}>
                                    {meta.label}
                                  </span>
                                  <span className="px-2 py-0.5 rounded-full bg-white border border-ivory-dark text-[10px] font-semibold text-charcoal-muted">
                                    {r.frequency === 'INTERVAL' && r.intervalMinutes
                                      ? `Water Break Every ${r.intervalMinutes === 60 ? '1 Hour' : `${r.intervalMinutes}m`} (${formatIndianTime(r.activeStartTime || '07:00')} – ${formatIndianTime(r.activeEndTime || '21:00')})`
                                      : r.frequency || 'DAILY'}
                                  </span>
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                      doneToday
                                        ? 'bg-emerald-100 text-emerald-900'
                                        : r.snoozedUntilIso
                                          ? 'bg-amber-100 text-amber-900'
                                          : 'bg-white text-forest border border-sage/30'
                                    }`}
                                  >
                                    {countdown}
                                  </span>
                                </div>
                                <p className="text-xs text-charcoal-muted leading-relaxed">{r.description}</p>
                              </div>
                            </div>

                            {/* Right Action Cluster */}
                            <div className="flex flex-wrap items-center gap-2 shrink-0 justify-end">
                              <button
                                type="button"
                                role="switch"
                                aria-checked={r.enabled}
                                onClick={() => toggleReminderAction(dispatch, r.id)}
                                title={r.enabled ? 'Disable reminder' : 'Enable reminder'}
                                className={`w-9 h-5 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 flex items-center ${
                                  r.enabled ? 'bg-forest justify-end' : 'bg-gray-300 justify-start'
                                }`}
                              >
                                <span className="w-4 h-4 rounded-full bg-white shadow-xs block" />
                              </button>

                              <button
                                type="button"
                                onClick={() => completeReminderAction(dispatch, r)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-all ${
                                  doneToday
                                    ? 'bg-emerald-600 text-white shadow-2xs'
                                    : 'bg-forest hover:bg-forest-light text-white shadow-2xs'
                                }`}
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>{doneToday ? 'Done' : 'Complete'}</span>
                              </button>

                              <div className="relative">
                                <button
                                  type="button"
                                  onClick={() => setSnoozePickerId(snoozeOpen ? null : r.id)}
                                  className="px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <Clock className="w-3.5 h-3.5" />
                                  <span>Snooze</span>
                                </button>
                                {snoozeOpen && (
                                  <div className="absolute right-0 mt-1 w-32 bg-white rounded-xl border border-ivory-dark shadow-lg z-20 p-1 space-y-0.5">
                                    {[5, 10, 15, 30].map((mins) => (
                                      <button
                                        key={mins}
                                        type="button"
                                        onClick={() => {
                                          snoozeReminderAction(dispatch, r.id, mins);
                                          setSnoozePickerId(null);
                                        }}
                                        className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-amber-50 text-xs font-semibold text-charcoal cursor-pointer"
                                      >
                                        Snooze {mins} min
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>

                              <button
                                type="button"
                                onClick={() => openEditModal(r)}
                                className="p-2 rounded-xl bg-white border border-ivory-dark hover:border-forest text-forest cursor-pointer transition-colors"
                                title="Edit reminder"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>

                              <button
                                type="button"
                                onClick={() => deleteReminderAction(dispatch, r.id)}
                                className="p-2 rounded-xl bg-white border border-ivory-dark text-terracotta hover:text-rose-700 hover:bg-rose-50 cursor-pointer transition-colors"
                                title="Delete reminder"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </section>
              );
            })
          )}
        </div>
      )}

      {modalOpen && (
        <ReminderModalForm
          initialReminder={editingReminder}
          defaultCategory={defaultModalCategory}
          onClose={() => setModalOpen(false)}
          onSubmit={async (payload) => {
            if (editingReminder) {
              await updateReminderAction(dispatch, editingReminder.id, payload, editingReminder);
            } else {
              await createReminderAction(dispatch, payload);
            }
          }}
        />
      )}
    </div>
  );
};
