import type { Reminder, ActiveAlertNotification } from '../types';

const FIRED_STORAGE_KEY = 'ayurwell_fired_slots_v1';
const DAY_NAMES = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

function getTodayDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseMinutes(hhmm?: string | null, fallback = 480): number {
  if (!hhmm) return fallback;
  const parts = hhmm.split(':').map(Number);
  if (parts.length < 2 || Number.isNaN(parts[0]) || Number.isNaN(parts[1])) return fallback;
  return parts[0] * 60 + parts[1];
}

function loadFiredSlots(): Record<string, number> {
  try {
    const raw = localStorage.getItem(FIRED_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    // Prune older than 36 hours
    const cutoff = Date.now() - 36 * 60 * 60 * 1000;
    const cleaned: Record<string, number> = {};
    for (const [k, ts] of Object.entries(parsed)) {
      if (typeof ts === 'number' && ts >= cutoff) cleaned[k] = ts;
    }
    return cleaned;
  } catch {
    return {};
  }
}

function saveFiredSlots(map: Record<string, number>) {
  try {
    localStorage.setItem(FIRED_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function markSlotFired(slotKey: string) {
  const map = loadFiredSlots();
  map[slotKey] = Date.now();
  saveFiredSlots(map);
}

export function isDayMatchingReminder(r: Reminder, date: Date): boolean {
  const dayName = DAY_NAMES[date.getDay()];
  if (r.frequency === 'WEEKDAYS') {
    return ['MON', 'TUE', 'WED', 'THU', 'FRI'].includes(dayName);
  }
  if (r.frequency === 'WEEKENDS') {
    return ['SAT', 'SUN'].includes(dayName);
  }
  if (r.frequency === 'CUSTOM_DAYS' && r.daysOfWeekCsv) {
    return r.daysOfWeekCsv.toUpperCase().includes(dayName);
  }
  return true;
}

export function isCompletedToday(r: Reminder, now = new Date()): boolean {
  if (!r.lastCompletedAtIso) return false;
  const completedDate = new Date(r.lastCompletedAtIso);
  if (Number.isNaN(completedDate.getTime())) return false;
  return getTodayDateStr(completedDate) === getTodayDateStr(now);
}

export function evaluateDueReminders(
  reminders: Reminder[],
  now = new Date(),
  includeStartupCatchUp = false
): { alerts: ActiveAlertNotification[]; firedKeys: string[] } {
  const firedMap = loadFiredSlots();
  const todayStr = getTodayDateStr(now);
  const nowMs = now.getTime();
  const nowMins = now.getHours() * 60 + now.getMinutes();

  const alerts: ActiveAlertNotification[] = [];
  const firedKeys: string[] = [];

  for (const r of reminders) {
    if (!r.enabled) continue;

    // 1. Snoozed reminder check (always honor across restarts!)
    if (r.snoozedUntilIso) {
      const snoozeMs = Date.parse(r.snoozedUntilIso);
      if (!Number.isNaN(snoozeMs) && nowMs >= snoozeMs) {
        const key = `snooze:${r.id}:${r.snoozedUntilIso}`;
        if (!firedMap[key]) {
          firedKeys.push(key);
          alerts.push({
            uid: key,
            reminderId: r.id,
            title: r.title,
            category: r.category,
            subType: r.subType,
            description: r.description,
            scheduledTime: r.reminderTime,
            waterAmountMl: r.waterAmountMl,
            triggeredAtIso: now.toISOString(),
            isCatchUp: nowMs - snoozeMs > 120_000,
          });
        }
        continue;
      }
    }

    if (!isDayMatchingReminder(r, now)) continue;

    // 2. Interval reminders (e.g., Water break every 1 hour within active window)
    if (r.frequency === 'INTERVAL' && r.intervalMinutes && r.intervalMinutes > 0) {
      const startM = parseMinutes(r.activeStartTime, 7 * 60);
      const endM = parseMinutes(r.activeEndTime, 21 * 60);
      if (nowMins >= startM && nowMins <= endM) {
        // If user drank water / completed an interval today, trigger 1 interval (e.g. 1 hour) after last completion
        if (r.lastCompletedAtIso && isCompletedToday(r, now)) {
          const lastMs = Date.parse(r.lastCompletedAtIso);
          if (!Number.isNaN(lastMs)) {
            const nextDueMs = lastMs + r.intervalMinutes * 60_000;
            if (nowMs >= nextDueMs) {
              const nextDate = new Date(nextDueMs);
              const nh = String(nextDate.getHours()).padStart(2, '0');
              const nm = String(nextDate.getMinutes()).padStart(2, '0');
              const slotKey = `interval-roll:${r.id}:${todayStr}:${nh}:${nm}`;
              if (!firedMap[slotKey]) {
                firedKeys.push(slotKey);
                alerts.push({
                  uid: slotKey,
                  reminderId: r.id,
                  title: r.title,
                  category: r.category,
                  subType: r.subType,
                  description: r.description,
                  scheduledTime: `${nh}:${nm}`,
                  waterAmountMl: r.waterAmountMl,
                  triggeredAtIso: now.toISOString(),
                  isCatchUp: nowMs - nextDueMs > 120_000,
                });
              }
            }
          }
          continue;
        }

        const elapsed = nowMins - startM;
        const currentSlotIndex = Math.floor(elapsed / r.intervalMinutes);
        const slotMins = startM + currentSlotIndex * r.intervalMinutes;
        const diffFromSlot = nowMins - slotMins;

        if (diffFromSlot >= 0 && diffFromSlot <= (includeStartupCatchUp ? 15 : 2)) {
          const sh = String(Math.floor(slotMins / 60)).padStart(2, '0');
          const sm = String(slotMins % 60).padStart(2, '0');
          const slotKey = `interval:${r.id}:${todayStr}:${sh}:${sm}`;
          if (!firedMap[slotKey]) {
            firedKeys.push(slotKey);
            alerts.push({
              uid: slotKey,
              reminderId: r.id,
              title: r.title,
              category: r.category,
              subType: r.subType,
              description: r.description,
              scheduledTime: `${sh}:${sm}`,
              waterAmountMl: r.waterAmountMl,
              triggeredAtIso: now.toISOString(),
              isCatchUp: diffFromSlot > 2,
            });
          }
        }
      }
      continue;
    }

    // 3. Scheduled daily / once / weekday / weekend / custom-day reminder
    if (r.frequency === 'ONCE' && r.lastCompletedAtIso) continue;

    const targetMins = parseMinutes(r.reminderTime, 8 * 60);
    const diff = nowMins - targetMins;

    // Normal firing window: [0..2] mins; catch-up on app restart: up to 180 mins if not completed today
    const maxWindow = includeStartupCatchUp && !isCompletedToday(r, now) ? 180 : 2;
    if (diff >= 0 && diff <= maxWindow && !isCompletedToday(r, now)) {
      const slotKey = `sched:${r.id}:${todayStr}:${r.reminderTime}`;
      if (!firedMap[slotKey]) {
        firedKeys.push(slotKey);
        alerts.push({
          uid: slotKey,
          reminderId: r.id,
          title: r.title,
          category: r.category,
          subType: r.subType,
          description: r.description,
          scheduledTime: r.reminderTime,
          waterAmountMl: r.waterAmountMl,
          triggeredAtIso: now.toISOString(),
          isCatchUp: diff > 2,
        });
      }
    }
  }

  if (firedKeys.length > 0) {
    for (const k of firedKeys) firedMap[k] = nowMs;
    saveFiredSlots(firedMap);
  }

  return { alerts, firedKeys };
}

export function formatIndianTime(hhmm?: string | null, includeIst = false): string {
  if (!hhmm) return '--';
  const parts = hhmm.trim().split(':').map(Number);
  if (parts.length < 2 || Number.isNaN(parts[0]) || Number.isNaN(parts[1])) return hhmm;
  const h24 = ((parts[0] % 24) + 24) % 24;
  const m = String(Math.max(0, Math.min(59, parts[1]))).padStart(2, '0');
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${m} ${suffix}${includeIst ? ' IST' : ''}`;
}

export function formatIndianTimestamp(iso?: string | null, includeIst = true): string {
  if (!iso) return '--';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '--';
  const formatted = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(d);
  return includeIst ? `${formatted.toUpperCase()} IST` : formatted.toUpperCase();
}

export function getCurrentIstClock(now = new Date()): string {
  const formatted = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(now);
  return `${formatted.toUpperCase()} IST`;
}

export function getEffectiveDisplayTime(r: Reminder, now = new Date()): string {
  if (r.frequency !== 'INTERVAL' || !r.intervalMinutes || r.intervalMinutes <= 0) {
    return r.reminderTime;
  }
  const startM = parseMinutes(r.activeStartTime, 7 * 60);
  const endM = parseMinutes(r.activeEndTime, 21 * 60);
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const fmt = (mins: number) =>
    `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;

  if (r.lastCompletedAtIso && isCompletedToday(r, now)) {
    const lastMs = Date.parse(r.lastCompletedAtIso);
    if (!Number.isNaN(lastMs)) {
      const nextDate = new Date(lastMs + r.intervalMinutes * 60_000);
      const nextMins = nextDate.getHours() * 60 + nextDate.getMinutes();
      if (nextDate.toDateString() === now.toDateString() && nextMins <= endM) {
        return fmt(nextMins);
      }
    }
  }

  if (nowMins < startM) return fmt(startM);
  if (nowMins > endM) return fmt(startM);
  const elapsed = nowMins - startM;
  const rem = r.intervalMinutes - (elapsed % r.intervalMinutes);
  const nextSlot = nowMins + (rem === 0 ? r.intervalMinutes : rem);
  if (nextSlot > endM) return fmt(startM);
  return fmt(nextSlot);
}

export function getNextTriggerLabel(r: Reminder, now = new Date()): string {
  if (!r.enabled) return 'Paused';

  if (r.snoozedUntilIso) {
    const d = new Date(r.snoozedUntilIso);
    if (!Number.isNaN(d.getTime()) && d.getTime() > now.getTime()) {
      const minsLeft = Math.max(1, Math.round((d.getTime() - now.getTime()) / 60000));
      return `Snoozed (${minsLeft}m • ${formatIndianTimestamp(r.snoozedUntilIso, false)})`;
    }
    return 'Due now';
  }

  const nowMins = now.getHours() * 60 + now.getMinutes();

  if (r.frequency === 'INTERVAL' && r.intervalMinutes && r.intervalMinutes > 0) {
    const startM = parseMinutes(r.activeStartTime, 7 * 60);
    const endM = parseMinutes(r.activeEndTime, 21 * 60);
    if (nowMins < startM) {
      return `Starts ${formatIndianTime(r.activeStartTime || '07:00')}`;
    }
    if (nowMins > endM) {
      return `Tomorrow ${formatIndianTime(r.activeStartTime || '07:00')}`;
    }
    if (r.lastCompletedAtIso && isCompletedToday(r, now)) {
      const nextDueMs = Date.parse(r.lastCompletedAtIso) + r.intervalMinutes * 60_000;
      const diffMins = Math.round((nextDueMs - now.getTime()) / 60_000);
      if (diffMins <= 0) return 'Due now';
      const nextDate = new Date(nextDueMs);
      const nextHHMM = `${String(nextDate.getHours()).padStart(2, '0')}:${String(nextDate.getMinutes()).padStart(2, '0')}`;
      return `After ${diffMins} min (${formatIndianTime(nextHHMM)})`;
    }
    const elapsed = nowMins - startM;
    const rem = r.intervalMinutes - (elapsed % r.intervalMinutes);
    const nextMins = nowMins + rem;
    if (nextMins > endM) return `Tomorrow ${formatIndianTime(r.activeStartTime || '07:00')}`;
    return `After ${rem} min`;
  }

  const targetMins = parseMinutes(r.reminderTime, 8 * 60);
  if (isCompletedToday(r, now)) {
    return `Done today • Next ${formatIndianTime(r.reminderTime)}`;
  }
  const diff = targetMins - nowMins;
  if (diff >= -2 && diff <= 0) return 'Due now';
  if (diff > 0 && diff <= 60) return `In ${diff} min`;
  if (diff > 60) {
    const h = Math.floor(diff / 60);
    const m = diff % 60;
    return m > 0 ? `In ${h}h ${m}m` : `In ${h}h`;
  }
  return `Tomorrow ${formatIndianTime(r.reminderTime)}`;
}

let swRegistration: ServiceWorkerRegistration | null = null;

export async function registerReminderServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return null;
  try {
    const reg = await navigator.serviceWorker.register('/sw-reminders.js');
    swRegistration = reg;
    const periodicSync = (reg as any).periodicSync;
    if (periodicSync && typeof periodicSync.register === 'function') {
      try {
        await periodicSync.register('ayurwell-reminder-check', { minInterval: 60 * 1000 });
      } catch {
        // Periodic background sync requires PWA install/permission on some browsers
      }
    }
    return reg;
  } catch {
    return null;
  }
}

export function syncRemindersToServiceWorker(reminders: Reminder[]) {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  const target = navigator.serviceWorker.controller || swRegistration?.active;
  if (target) {
    target.postMessage({ type: 'SYNC_REMINDERS', reminders });
  }
}

export async function requestDesktopNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  if (Notification.permission === 'granted') return 'granted';
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export function getNotificationPermissionState(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  return Notification.permission;
}

export async function triggerBrowserNotification(reminder: Pick<Reminder, 'id' | 'title' | 'category' | 'description'>, isSnoozed = false) {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;

  try {
    if (swRegistration?.active || navigator.serviceWorker?.controller) {
      const target = navigator.serviceWorker.controller || swRegistration?.active;
      target?.postMessage({
        type: 'SHOW_NOTIFICATION',
        reminder,
        isSnoozed,
      });
      return true;
    }
    const n = new Notification(isSnoozed ? `Snoozed Reminder: ${reminder.title}` : `AyurWell: ${reminder.title}`, {
      body: reminder.description,
      icon: '/logo.png',
      tag: `ayurwell-rem-${reminder.id}`,
    });
    n.onclick = () => {
      window.focus();
      window.dispatchEvent(new CustomEvent('navigate-tab', { detail: 'reminders' }));
      n.close();
    };
    return true;
  } catch {
    return false;
  }
}

export function addMinutesToHHmm(hhmm: string, deltaMinutes: number, clampMaxMinutes?: number): string {
  const baseMins = parseMinutes(hhmm, 6 * 60 + 30);
  if (typeof clampMaxMinutes === 'number') {
    const clamped = Math.max(0, Math.min(clampMaxMinutes, baseMins + deltaMinutes));
    return `${String(Math.floor(clamped / 60)).padStart(2, '0')}:${String(clamped % 60).padStart(2, '0')}`;
  }
  const wrapped = ((baseMins + deltaMinutes) % 1440 + 1440) % 1440;
  return `${String(Math.floor(wrapped / 60)).padStart(2, '0')}:${String(wrapped % 60).padStart(2, '0')}`;
}

export interface WakeTimeSchedule {
  subTypeTimes: Record<string, string>;
  waterWindowStart: string;
  waterWindowEnd: string;
  waterIntervalFirstTime: string;
  recommendedBedtime: string;
}

/**
 * Computes the complete Dinacharya daily timetable anchored to the user's wake-up time.
 * Default wake time (06:30) reproduces the classical AyurWell schedule.
 */
export function computeWakeTimeSchedule(
  wakeTimeHHmm?: string | null,
  intervalMinutes = 60
): WakeTimeSchedule {
  const wake = wakeTimeHHmm || '06:30';
  const wakeMins = parseMinutes(wake, 6 * 60 + 30);
  const safeInterval = intervalMinutes >= 15 ? intervalMinutes : 60;
  const startMins = Math.max(0, Math.min(23 * 60, wakeMins + 30));
  const endMins = Math.max(startMins + safeInterval, Math.min(23 * 60 + 45, wakeMins + 870));
  const fmt = (m: number) => {
    const w = ((m % 1440) + 1440) % 1440;
    return `${String(Math.floor(w / 60)).padStart(2, '0')}:${String(w % 60).padStart(2, '0')}`;
  };

  return {
    subTypeTimes: {
      MORNING_YOGA: addMinutesToHHmm(wake, 0),
      MORNING_WATER: addMinutesToHHmm(wake, 15),
      PRANAYAMA: addMinutesToHHmm(wake, 45),
      BREAKFAST: addMinutesToHHmm(wake, 120),
      LUNCH: addMinutesToHHmm(wake, 375),
      SNACK: addMinutesToHHmm(wake, 615),
      WALKING: addMinutesToHHmm(wake, 675),
      EVENING_STRETCH: addMinutesToHHmm(wake, 750),
      DINNER: addMinutesToHHmm(wake, 795),
    },
    waterWindowStart: fmt(startMins),
    waterWindowEnd: fmt(endMins),
    waterIntervalFirstTime: fmt(Math.min(endMins, startMins + safeInterval)),
    recommendedBedtime: addMinutesToHHmm(wake, 960),
  };
}

export function playGentleReminderChime() {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [528, 660]; // soft Ayurvedic wellness chime
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.16);
      gain.gain.setValueAtTime(0.001, ctx.currentTime + idx * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + idx * 0.16 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + idx * 0.16 + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.16);
      osc.stop(ctx.currentTime + idx * 0.16 + 0.6);
    });
  } catch {
    // Ignore autoplay restrictions before user gesture
  }
}
