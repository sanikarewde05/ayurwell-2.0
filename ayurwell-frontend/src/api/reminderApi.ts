import { axiosClient } from './axiosClient';
import type { AppDispatch } from '../store';
import {
  addReminder,
  addWaterLogInStore,
  applySnooze,
  deleteReminder,
  recordCompletion,
  removeWaterLogInStore,
  saveWellnessCheckInInStore,
  setRemindersLoading,
  setSleepConfigInStore,
  setSmartReminderState,
  setWaterGoalInStore,
  setWeeklyReportInStore,
  toggleReminder,
  updateReminderInStore,
} from '../store/slices/reminderSlice';
import type {
  Reminder,
  ReminderCompletionLog,
  SleepScheduleConfig,
  SmartReminderState,
  WaterGoalPreference,
  WaterIntakeLog,
  WeeklyWellnessReport,
  WellnessCheckIn,
} from '../types';

export interface ReminderPayload {
  title: string;
  reminderTime: string;
  category: Reminder['category'];
  subType?: string;
  description: string;
  frequency?: Reminder['frequency'];
  intervalMinutes?: number | null;
  activeStartTime?: string | null;
  activeEndTime?: string | null;
  daysOfWeekCsv?: string;
  waterAmountMl?: number | null;
  soundEnabled?: boolean;
  enabled?: boolean;
}

export async function seedDefaultRemindersAction(dispatch: AppDispatch) {
  try {
    await axiosClient.post('/reminders/seed-defaults');
    await fetchSmartReminderState(dispatch);
  } catch (err) {
    console.warn('Could not seed default reminders:', err);
  }
}

export async function fetchSmartReminderState(dispatch: AppDispatch) {
  dispatch(setRemindersLoading(true));
  try {
    const res = await axiosClient.get<SmartReminderState>('/reminders/smart-state');
    if (res.data) {
      dispatch(setSmartReminderState(res.data));
    }
  } catch (err) {
    console.warn('Smart reminders loaded from local cache:', err);
  } finally {
    dispatch(setRemindersLoading(false));
  }
}

export async function createReminderAction(dispatch: AppDispatch, payload: ReminderPayload) {
  try {
    const res = await axiosClient.post<Reminder>('/reminders', payload);
    if (res.data) {
      dispatch(addReminder(res.data));
      return res.data;
    }
  } catch {
    // Fallback to local store
  }
  const localItem: Reminder = {
    id: Date.now(),
    title: payload.title,
    reminderTime: payload.reminderTime,
    category: payload.category,
    subType: payload.subType,
    description: payload.description,
    frequency: payload.frequency || 'DAILY',
    intervalMinutes: payload.intervalMinutes ?? null,
    activeStartTime: payload.activeStartTime ?? null,
    activeEndTime: payload.activeEndTime ?? null,
    daysOfWeekCsv: payload.daysOfWeekCsv || 'MON,TUE,WED,THU,FRI,SAT,SUN',
    waterAmountMl: payload.waterAmountMl ?? null,
    soundEnabled: payload.soundEnabled ?? true,
    enabled: payload.enabled ?? true,
  };
  dispatch(addReminder(localItem));
  return localItem;
}

export async function updateReminderAction(
  dispatch: AppDispatch,
  id: number,
  payload: Partial<ReminderPayload>,
  existing?: Reminder
) {
  try {
    const res = await axiosClient.put<Reminder>(`/reminders/${id}`, payload);
    if (res.data) {
      dispatch(updateReminderInStore(res.data));
      return res.data;
    }
  } catch {
    // Fallback to local store
  }
  if (existing) {
    const updated: Reminder = { ...existing, ...payload };
    dispatch(updateReminderInStore(updated));
    return updated;
  }
  return null;
}

export async function toggleReminderAction(dispatch: AppDispatch, id: number) {
  dispatch(toggleReminder(id));
  try {
    const res = await axiosClient.patch<Reminder>(`/reminders/${id}/toggle`);
    if (res.data) {
      dispatch(updateReminderInStore(res.data));
    }
  } catch {
    // Local optimistic toggle already persisted
  }
}

export async function deleteReminderAction(dispatch: AppDispatch, id: number) {
  dispatch(deleteReminder(id));
  try {
    await axiosClient.delete(`/reminders/${id}`);
  } catch {
    // Local delete already persisted
  }
}

export async function completeReminderAction(
  dispatch: AppDispatch,
  reminder: Reminder,
  notes?: string,
  waterMlOverride?: number
) {
  const nowIso = new Date().toISOString();
  const todayStr = nowIso.slice(0, 10);
  try {
    const res = await axiosClient.post<ReminderCompletionLog>(`/reminders/${reminder.id}/complete`, {
      notes,
      waterMlOverride,
    });
    if (res.data) {
      dispatch(recordCompletion({ log: res.data }));
      return res.data;
    }
  } catch {
    // Fallback to local completion
  }
  const waterMlLogged =
    reminder.category === 'HYDRATION'
      ? waterMlOverride || reminder.waterAmountMl || 250
      : null;
  const fallbackLog: ReminderCompletionLog = {
    id: Date.now(),
    reminderId: reminder.id,
    reminderTitle: reminder.title,
    category: reminder.category,
    subType: reminder.subType,
    actionStatus: 'COMPLETED',
    logDate: todayStr,
    loggedAtIso: nowIso,
    waterMlLogged,
    notes: notes || null,
  };
  dispatch(recordCompletion({ log: fallbackLog }));
  return fallbackLog;
}

export async function snoozeReminderAction(
  dispatch: AppDispatch,
  reminderId: number,
  minutes = 10
) {
  const snoozedUntilIso = new Date(Date.now() + minutes * 60_000).toISOString();
  dispatch(applySnooze({ reminderId, snoozedUntilIso, minutes }));
  try {
    const res = await axiosClient.post<Reminder>(`/reminders/${reminderId}/snooze`, { minutes });
    if (res.data) {
      dispatch(updateReminderInStore(res.data));
    }
  } catch {
    // Local snooze already persisted
  }
}

export async function updateWaterGoalAction(dispatch: AppDispatch, goal: WaterGoalPreference) {
  dispatch(setWaterGoalInStore(goal));
  try {
    const res = await axiosClient.put<WaterGoalPreference>('/reminders/water/goal', goal);
    if (res.data) {
      dispatch(setWaterGoalInStore(res.data));
    }
  } catch {
    // Local goal already persisted
  }
}

export async function logWaterIntakeAction(
  dispatch: AppDispatch,
  amountMl: number,
  note = 'Quick water log'
) {
  try {
    const res = await axiosClient.post<WaterIntakeLog>('/reminders/water/log', { amountMl, note });
    if (res.data) {
      dispatch(addWaterLogInStore(res.data));
      return res.data;
    }
  } catch {
    // Fallback
  }
  const fallback: WaterIntakeLog = {
    id: Date.now(),
    logDate: new Date().toISOString().slice(0, 10),
    amountMl,
    loggedAtIso: new Date().toISOString(),
    note,
  };
  dispatch(addWaterLogInStore(fallback));
  return fallback;
}

export async function deleteWaterLogAction(dispatch: AppDispatch, logId: number) {
  dispatch(removeWaterLogInStore(logId));
  try {
    await axiosClient.delete(`/reminders/water/log/${logId}`);
  } catch {
    // Local removal persisted
  }
}

export async function updateSleepConfigAction(dispatch: AppDispatch, cfg: SleepScheduleConfig) {
  dispatch(setSleepConfigInStore(cfg));
  try {
    const res = await axiosClient.put<SleepScheduleConfig>('/reminders/sleep/config', cfg);
    if (res.data) {
      dispatch(setSleepConfigInStore(res.data));
    }
  } catch {
    // Local config persisted
  }
}

export async function saveWellnessCheckInAction(
  dispatch: AppDispatch,
  payload: Omit<WellnessCheckIn, 'id' | 'createdAtIso'>
) {
  try {
    const res = await axiosClient.post<WellnessCheckIn>('/reminders/wellness/check-in', payload);
    if (res.data) {
      dispatch(saveWellnessCheckInInStore(res.data));
      try {
        const repRes = await axiosClient.get<WeeklyWellnessReport>('/reminders/wellness/report');
        if (repRes.data) dispatch(setWeeklyReportInStore(repRes.data));
      } catch {
        // Ignore report refetch error
      }
      return res.data;
    }
  } catch {
    // Fallback
  }
  const fallback: WellnessCheckIn = {
    id: Date.now(),
    ...payload,
    createdAtIso: new Date().toISOString(),
  };
  dispatch(saveWellnessCheckInInStore(fallback));
  return fallback;
}
