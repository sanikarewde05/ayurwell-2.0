import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { addMinutesToHHmm, computeWakeTimeSchedule } from '../../utils/reminderScheduler';
import type {
  ActiveAlertNotification,
  Reminder,
  ReminderCompletionLog,
  SleepScheduleConfig,
  SmartReminderState,
  WaterGoalPreference,
  WaterIntakeLog,
  WeeklyWellnessReport,
  WellnessCheckIn,
} from '../../types';

const CACHE_KEY = 'ayurwell_smart_reminders_v2';

const DEFAULT_WATER_GOAL: WaterGoalPreference = {
  dailyGoalMl: 2500,
  cupSizeMl: 250,
  intervalMinutes: 60,
  windowStart: '07:00',
  windowEnd: '21:00',
  autoRemindersEnabled: true,
};

const DEFAULT_SLEEP_CONFIG: SleepScheduleConfig = {
  targetBedtime: '22:30',
  targetWakeTime: '06:30',
  screenOffMinutesBefore: 45,
  relaxationMinutesBefore: 20,
  consistentScheduleEnabled: true,
};

const DEFAULT_WELLNESS_REPORT: WeeklyWellnessReport = {
  totalCheckInsLast7Days: 0,
  averageEnergyLevel: 0,
  averageSleepHours: 0,
  dominantMood: 'No check-ins yet',
  dominantSkinCondition: 'No skin logs yet',
  currentStreakDays: 0,
  moodCounts: {},
  entries: [],
};

const DEFAULT_REMINDERS: Reminder[] = [
  {
    id: 1001,
    title: 'Water Break Reminder (Every 1 Hour)',
    reminderTime: '08:00',
    category: 'HYDRATION',
    subType: 'WATER_INTERVAL',
    description: 'Take a water break after every 1 hour and drink 250 ml water to stay hydrated.',
    frequency: 'INTERVAL',
    intervalMinutes: 60,
    activeStartTime: '07:00',
    activeEndTime: '21:00',
    daysOfWeekCsv: 'MON,TUE,WED,THU,FRI,SAT,SUN',
    waterAmountMl: 250,
    soundEnabled: true,
    enabled: true,
  },
  {
    id: 1002,
    title: 'Ushapan (Morning Warm Copper Water)',
    reminderTime: '06:45',
    category: 'HYDRATION',
    subType: 'MORNING_WATER',
    description: 'Sip 250 ml warm water stored overnight in a copper vessel to awaken Agni.',
    frequency: 'DAILY',
    daysOfWeekCsv: 'MON,TUE,WED,THU,FRI,SAT,SUN',
    waterAmountMl: 250,
    soundEnabled: true,
    enabled: true,
  },
  {
    id: 1003,
    title: 'Morning Yoga & Surya Namaskar',
    reminderTime: '06:30',
    category: 'YOGA_EXERCISE',
    subType: 'MORNING_YOGA',
    description: '20 minutes of gentle Surya Namaskar and joint mobility before breakfast.',
    frequency: 'DAILY',
    daysOfWeekCsv: 'MON,TUE,WED,THU,FRI,SAT,SUN',
    soundEnabled: true,
    enabled: true,
  },
  {
    id: 1004,
    title: 'Pranayama & Breathwork (Anulom Vilom)',
    reminderTime: '07:15',
    category: 'YOGA_EXERCISE',
    subType: 'PRANAYAMA',
    description: '10 minutes of Nadi Shodhana and Bhramari Pranayama for nervous balance.',
    frequency: 'DAILY',
    daysOfWeekCsv: 'MON,TUE,WED,THU,FRI,SAT,SUN',
    soundEnabled: true,
    enabled: true,
  },
  {
    id: 1005,
    title: 'Shatapavali & Brisk Walk',
    reminderTime: '17:45',
    category: 'YOGA_EXERCISE',
    subType: 'WALKING',
    description: '25-minute brisk walk or light outdoor workout to support circulation.',
    frequency: 'DAILY',
    daysOfWeekCsv: 'MON,TUE,WED,THU,FRI,SAT,SUN',
    soundEnabled: true,
    enabled: true,
  },
  {
    id: 1006,
    title: 'Evening Stretching & Spinal Release',
    reminderTime: '19:00',
    category: 'YOGA_EXERCISE',
    subType: 'EVENING_STRETCH',
    description: '10 minutes of gentle cat-cow, child’s pose, and hamstring release.',
    frequency: 'DAILY',
    daysOfWeekCsv: 'MON,TUE,WED,THU,FRI,SAT,SUN',
    soundEnabled: true,
    enabled: true,
  },
  {
    id: 1007,
    title: 'Breakfast Timing (Nourishing Start)',
    reminderTime: '08:30',
    category: 'MEAL',
    subType: 'BREAKFAST',
    description: 'Warm, freshly prepared breakfast suited to your morning Agni.',
    frequency: 'DAILY',
    daysOfWeekCsv: 'MON,TUE,WED,THU,FRI,SAT,SUN',
    soundEnabled: true,
    enabled: true,
  },
  {
    id: 1008,
    title: 'Lunch Timing (Peak Pitta Agni)',
    reminderTime: '12:45',
    category: 'MEAL',
    subType: 'LUNCH',
    description: 'Eat your main balanced meal while midday digestive fire is strongest.',
    frequency: 'DAILY',
    daysOfWeekCsv: 'MON,TUE,WED,THU,FRI,SAT,SUN',
    soundEnabled: true,
    enabled: true,
  },
  {
    id: 1009,
    title: 'Evening Snack Timing',
    reminderTime: '16:45',
    category: 'MEAL',
    subType: 'SNACK',
    description: 'Light snack such as roasted makhana, soaked nuts, or seasonal fruit.',
    frequency: 'DAILY',
    daysOfWeekCsv: 'MON,TUE,WED,THU,FRI,SAT,SUN',
    soundEnabled: true,
    enabled: true,
  },
  {
    id: 1010,
    title: 'Dinner Timing (Light & Early)',
    reminderTime: '19:45',
    category: 'MEAL',
    subType: 'DINNER',
    description: 'Finish a warm, easy-to-digest dinner 2–3 hours before sleep.',
    frequency: 'DAILY',
    daysOfWeekCsv: 'MON,TUE,WED,THU,FRI,SAT,SUN',
    soundEnabled: true,
    enabled: true,
  },
  {
    id: 1012,
    title: 'Night Relaxation & Meditation',
    reminderTime: '22:10',
    category: 'SLEEP',
    subType: 'RELAXATION',
    description: '10 minutes of Yoga Nidra, guided breathing, or gratitude reflection.',
    frequency: 'DAILY',
    daysOfWeekCsv: 'MON,TUE,WED,THU,FRI,SAT,SUN',
    soundEnabled: true,
    enabled: true,
  },
  {
    id: 1013,
    title: 'Consistent Bedtime (Lights Out)',
    reminderTime: '22:30',
    category: 'SLEEP',
    subType: 'BEDTIME',
    description: 'Sleep on schedule to align circadian rhythm and Kapha restorative rest.',
    frequency: 'DAILY',
    daysOfWeekCsv: 'MON,TUE,WED,THU,FRI,SAT,SUN',
    soundEnabled: true,
    enabled: true,
  },
];

export interface ReminderState {
  reminders: Reminder[];
  completionHistory: ReminderCompletionLog[];
  waterGoal: WaterGoalPreference;
  todayWaterLogs: WaterIntakeLog[];
  totalWaterConsumedMl: number;
  sleepConfig: SleepScheduleConfig;
  wellnessCheckIns: WellnessCheckIn[];
  weeklyWellnessReport: WeeklyWellnessReport;
  dueAlerts: ActiveAlertNotification[];
  loading: boolean;
  hydrated: boolean;
}

function loadCachedState(): Partial<ReminderState> | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function persistState(state: ReminderState) {
  try {
    const todayStr = new Date().toISOString().slice(0, 10);
    localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({
        reminders: state.reminders,
        completionHistory: state.completionHistory.slice(0, 100),
        waterGoal: state.waterGoal,
        todayWaterLogs: state.todayWaterLogs.filter((w) => w.logDate === todayStr),
        totalWaterConsumedMl: state.totalWaterConsumedMl,
        sleepConfig: state.sleepConfig,
        wellnessCheckIns: state.wellnessCheckIns.slice(0, 30),
        weeklyWellnessReport: state.weeklyWellnessReport,
      })
    );
  } catch {
    // ignore storage errors
  }
}

const cached = loadCachedState();

const ALLOWED_CATEGORIES = new Set(['HYDRATION', 'YOGA_EXERCISE', 'MEAL', 'SLEEP']);

const initialState: ReminderState = {
  reminders:
    cached?.reminders && cached.reminders.length > 0
      ? cached.reminders.filter((r) => ALLOWED_CATEGORIES.has(r.category) && r.subType !== 'SCREEN_FREE')
      : DEFAULT_REMINDERS,
  completionHistory: cached?.completionHistory || [],
  waterGoal: cached?.waterGoal || DEFAULT_WATER_GOAL,
  todayWaterLogs: cached?.todayWaterLogs || [],
  totalWaterConsumedMl: cached?.totalWaterConsumedMl || 0,
  sleepConfig: cached?.sleepConfig || DEFAULT_SLEEP_CONFIG,
  wellnessCheckIns: cached?.wellnessCheckIns || [],
  weeklyWellnessReport: cached?.weeklyWellnessReport || DEFAULT_WELLNESS_REPORT,
  dueAlerts: [],
  loading: false,
  hydrated: false,
};

function recomputeWeeklyReport(checkIns: WellnessCheckIn[]): WeeklyWellnessReport {
  const today = new Date();
  const cutoff = new Date(today);
  cutoff.setDate(today.getDate() - 6);
  const cutoffStr = cutoff.toISOString().slice(0, 10);
  const weekly = checkIns.filter((c) => c.checkInDate >= cutoffStr);

  if (weekly.length === 0) return DEFAULT_WELLNESS_REPORT;

  const avgEnergy =
    Math.round((weekly.reduce((s, w) => s + (w.energyLevel || 0), 0) / weekly.length) * 10) / 10;
  const sleepItems = weekly.filter((w) => typeof w.sleepHours === 'number');
  const avgSleep =
    sleepItems.length > 0
      ? Math.round((sleepItems.reduce((s, w) => s + (w.sleepHours || 0), 0) / sleepItems.length) * 10) / 10
      : 0;

  const moodCounts: Record<string, number> = {};
  const skinCounts: Record<string, number> = {};
  for (const w of weekly) {
    if (w.mood) moodCounts[w.mood] = (moodCounts[w.mood] || 0) + 1;
    if (w.skinCondition) skinCounts[w.skinCondition] = (skinCounts[w.skinCondition] || 0) + 1;
  }

  const dominantMood =
    Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Balanced';
  const dominantSkinCondition =
    Object.entries(skinCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Normal';

  return {
    totalCheckInsLast7Days: weekly.length,
    averageEnergyLevel: avgEnergy,
    averageSleepHours: avgSleep,
    dominantMood,
    dominantSkinCondition,
    currentStreakDays: weekly.length,
    moodCounts,
    entries: [...weekly].sort((a, b) => a.checkInDate.localeCompare(b.checkInDate)),
  };
}

const reminderSlice = createSlice({
  name: 'reminders',
  initialState,
  reducers: {
    setSmartReminderState: (state, action: PayloadAction<SmartReminderState>) => {
      state.reminders = (action.payload.reminders || []).filter(
        (r) => ALLOWED_CATEGORIES.has(r.category) && r.subType !== 'SCREEN_FREE'
      );
      state.completionHistory = action.payload.completionHistory || [];
      state.waterGoal = action.payload.waterGoal || DEFAULT_WATER_GOAL;
      state.todayWaterLogs = action.payload.todayWaterLogs || [];
      state.totalWaterConsumedMl = action.payload.totalWaterConsumedMl || 0;
      state.sleepConfig = action.payload.sleepConfig || DEFAULT_SLEEP_CONFIG;
      state.wellnessCheckIns = action.payload.wellnessCheckIns || [];
      state.weeklyWellnessReport = action.payload.weeklyWellnessReport || DEFAULT_WELLNESS_REPORT;
      state.hydrated = true;
      state.loading = false;
      persistState(state);
    },
    setRemindersLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setReminders: (state, action: PayloadAction<Reminder[]>) => {
      state.reminders = action.payload;
      persistState(state);
    },
    addReminder: (state, action: PayloadAction<Reminder>) => {
      state.reminders.push(action.payload);
      persistState(state);
    },
    updateReminderInStore: (state, action: PayloadAction<Reminder>) => {
      const idx = state.reminders.findIndex((r) => r.id === action.payload.id);
      if (idx >= 0) {
        state.reminders[idx] = action.payload;
      } else {
        state.reminders.push(action.payload);
      }
      persistState(state);
    },
    toggleReminder: (state, action: PayloadAction<number>) => {
      const item = state.reminders.find((r) => r.id === action.payload);
      if (item) item.enabled = !item.enabled;
      persistState(state);
    },
    deleteReminder: (state, action: PayloadAction<number>) => {
      state.reminders = state.reminders.filter((r) => r.id !== action.payload);
      state.dueAlerts = state.dueAlerts.filter((a) => a.reminderId !== action.payload);
      persistState(state);
    },
    recordCompletion: (
      state,
      action: PayloadAction<{ log: ReminderCompletionLog; waterLog?: WaterIntakeLog | null }>
    ) => {
      const { log, waterLog } = action.payload;
      state.completionHistory.unshift(log);
      const rem = state.reminders.find((r) => r.id === log.reminderId);
      if (rem) {
        rem.lastCompletedAtIso = log.loggedAtIso;
        rem.lastTriggeredDate = log.logDate;
        rem.snoozedUntilIso = null;
      }
      state.dueAlerts = state.dueAlerts.filter((a) => a.reminderId !== log.reminderId);
      if (waterLog) {
        state.todayWaterLogs.unshift(waterLog);
        state.totalWaterConsumedMl += waterLog.amountMl;
      } else if (log.waterMlLogged && log.waterMlLogged > 0) {
        state.todayWaterLogs.unshift({
          id: Date.now(),
          logDate: log.logDate,
          amountMl: log.waterMlLogged,
          loggedAtIso: log.loggedAtIso,
          note: `Completed: ${log.reminderTitle}`,
        });
        state.totalWaterConsumedMl += log.waterMlLogged;
      }
      persistState(state);
    },
    applySnooze: (
      state,
      action: PayloadAction<{ reminderId: number; snoozedUntilIso: string; minutes: number }>
    ) => {
      const { reminderId, snoozedUntilIso, minutes } = action.payload;
      const rem = state.reminders.find((r) => r.id === reminderId);
      if (rem) {
        rem.snoozedUntilIso = snoozedUntilIso;
        state.completionHistory.unshift({
          id: Date.now(),
          reminderId: rem.id,
          reminderTitle: rem.title,
          category: rem.category,
          subType: rem.subType,
          actionStatus: 'SNOOZED',
          logDate: new Date().toISOString().slice(0, 10),
          loggedAtIso: new Date().toISOString(),
          notes: `Snoozed for ${minutes} mins`,
        });
      }
      state.dueAlerts = state.dueAlerts.filter((a) => a.reminderId !== reminderId);
      persistState(state);
    },
    setWaterGoalInStore: (state, action: PayloadAction<WaterGoalPreference>) => {
      state.waterGoal = action.payload;
      const waterIntervalRem = state.reminders.find(
        (r) => r.category === 'HYDRATION' && r.subType === 'WATER_INTERVAL'
      );
      if (waterIntervalRem) {
        waterIntervalRem.intervalMinutes = action.payload.intervalMinutes;
        waterIntervalRem.waterAmountMl = action.payload.cupSizeMl;
        waterIntervalRem.activeStartTime = action.payload.windowStart;
        waterIntervalRem.activeEndTime = action.payload.windowEnd;
        waterIntervalRem.enabled = action.payload.autoRemindersEnabled;
      } else if (action.payload.autoRemindersEnabled) {
        state.reminders.unshift({
          id: Date.now(),
          title: `Water Break Reminder (Every ${action.payload.intervalMinutes === 60 ? '1 Hour' : `${action.payload.intervalMinutes} Min`})`,
          reminderTime: '08:00',
          category: 'HYDRATION',
          subType: 'WATER_INTERVAL',
          description: `Take a water break after every 1 hour and drink ${action.payload.cupSizeMl} ml water to stay hydrated.`,
          frequency: 'INTERVAL',
          intervalMinutes: action.payload.intervalMinutes,
          activeStartTime: action.payload.windowStart,
          activeEndTime: action.payload.windowEnd,
          daysOfWeekCsv: 'MON,TUE,WED,THU,FRI,SAT,SUN',
          waterAmountMl: action.payload.cupSizeMl,
          soundEnabled: true,
          enabled: true,
        });
      }
      persistState(state);
    },
    addWaterLogInStore: (state, action: PayloadAction<WaterIntakeLog>) => {
      state.todayWaterLogs.unshift(action.payload);
      state.totalWaterConsumedMl += action.payload.amountMl;
      const waterBreak = state.reminders.find(
        (r) => r.category === 'HYDRATION' && r.frequency === 'INTERVAL'
      );
      if (waterBreak) {
        waterBreak.lastCompletedAtIso = action.payload.loggedAtIso;
        waterBreak.lastTriggeredDate = action.payload.logDate;
        waterBreak.snoozedUntilIso = null;
      }
      persistState(state);
    },
    removeWaterLogInStore: (state, action: PayloadAction<number>) => {
      const target = state.todayWaterLogs.find((w) => w.id === action.payload);
      if (target) {
        state.totalWaterConsumedMl = Math.max(0, state.totalWaterConsumedMl - target.amountMl);
        state.todayWaterLogs = state.todayWaterLogs.filter((w) => w.id !== action.payload);
      }
      persistState(state);
    },
    setSleepConfigInStore: (state, action: PayloadAction<SleepScheduleConfig>) => {
      state.sleepConfig = action.payload;
      const schedule = computeWakeTimeSchedule(
        action.payload.targetWakeTime,
        state.waterGoal.intervalMinutes || 60
      );
      state.waterGoal.windowStart = schedule.waterWindowStart;
      state.waterGoal.windowEnd = schedule.waterWindowEnd;

      const relaxTime = addMinutesToHHmm(
        action.payload.targetBedtime,
        -(action.payload.relaxationMinutesBefore || 20)
      );
      const screenFreeTime = addMinutesToHHmm(
        action.payload.targetBedtime,
        -(action.payload.screenOffMinutesBefore || 45)
      );

      for (const r of state.reminders) {
        if (r.subType && schedule.subTypeTimes[r.subType]) {
          r.reminderTime = schedule.subTypeTimes[r.subType];
        } else if (r.category === 'HYDRATION' && (r.subType === 'WATER_INTERVAL' || r.frequency === 'INTERVAL')) {
          r.activeStartTime = schedule.waterWindowStart;
          r.activeEndTime = schedule.waterWindowEnd;
          r.reminderTime = schedule.waterIntervalFirstTime;
        } else if (r.category === 'SLEEP') {
          if (r.subType === 'BEDTIME') {
            r.reminderTime = action.payload.targetBedtime;
            r.enabled = action.payload.consistentScheduleEnabled;
          } else if (r.subType === 'SCREEN_FREE') {
            r.reminderTime = screenFreeTime;
            r.enabled = action.payload.consistentScheduleEnabled;
          } else if (r.subType === 'RELAXATION') {
            r.reminderTime = relaxTime;
            r.enabled = action.payload.consistentScheduleEnabled;
          }
        }
      }
      persistState(state);
    },
    saveWellnessCheckInInStore: (state, action: PayloadAction<WellnessCheckIn>) => {
      const existingIdx = state.wellnessCheckIns.findIndex(
        (c) => c.checkInDate === action.payload.checkInDate
      );
      if (existingIdx >= 0) {
        state.wellnessCheckIns[existingIdx] = action.payload;
      } else {
        state.wellnessCheckIns.unshift(action.payload);
      }
      state.weeklyWellnessReport = recomputeWeeklyReport(state.wellnessCheckIns);
      persistState(state);
    },
    setWeeklyReportInStore: (state, action: PayloadAction<WeeklyWellnessReport>) => {
      state.weeklyWellnessReport = action.payload;
      persistState(state);
    },
    enqueueDueAlerts: (state, action: PayloadAction<ActiveAlertNotification[]>) => {
      for (const alert of action.payload) {
        if (!state.dueAlerts.some((a) => a.reminderId === alert.reminderId)) {
          state.dueAlerts.push(alert);
        }
      }
    },
    dismissDueAlert: (state, action: PayloadAction<number>) => {
      state.dueAlerts = state.dueAlerts.filter((a) => a.reminderId !== action.payload);
    },
    clearReminderState: (state) => {
      state.reminders = DEFAULT_REMINDERS;
      state.completionHistory = [];
      state.waterGoal = DEFAULT_WATER_GOAL;
      state.todayWaterLogs = [];
      state.totalWaterConsumedMl = 0;
      state.sleepConfig = DEFAULT_SLEEP_CONFIG;
      state.dueAlerts = [];
      state.hydrated = false;
      try {
        localStorage.removeItem(CACHE_KEY);
      } catch {
        // ignore storage errors
      }
    },
  },
});

export const {
  setSmartReminderState,
  setRemindersLoading,
  setReminders,
  addReminder,
  updateReminderInStore,
  toggleReminder,
  deleteReminder,
  recordCompletion,
  applySnooze,
  setWaterGoalInStore,
  addWaterLogInStore,
  removeWaterLogInStore,
  setSleepConfigInStore,
  saveWellnessCheckInInStore,
  setWeeklyReportInStore,
  enqueueDueAlerts,
  dismissDueAlert,
  clearReminderState,
} = reminderSlice.actions;

export default reminderSlice.reducer;
