import React, { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../../store';
import {
  completeReminderAction,
  fetchSmartReminderState,
  snoozeReminderAction,
} from '../../api/reminderApi';
import { dismissDueAlert, enqueueDueAlerts } from '../../store/slices/reminderSlice';
import {
  evaluateDueReminders,
  formatIndianTime,
  playGentleReminderChime,
  registerReminderServiceWorker,
  syncRemindersToServiceWorker,
  triggerBrowserNotification,
} from '../../utils/reminderScheduler';
import { Bell, CheckCircle2, Clock, Droplets, Flower2, Heart, Moon, Sparkles, Utensils, X } from 'lucide-react';

interface SmartReminderEngineProps {
  setActiveTab: (tab: string) => void;
}

const CATEGORY_ACCENT: Record<string, { badge: string; icon: React.ReactNode }> = {
  HYDRATION: { badge: 'bg-sky-100 text-sky-900 border-sky-200', icon: <Droplets className="w-4 h-4 text-sky-600" /> },
  YOGA_EXERCISE: { badge: 'bg-emerald-100 text-emerald-900 border-emerald-200', icon: <Flower2 className="w-4 h-4 text-emerald-600" /> },
  MEAL: { badge: 'bg-amber-100 text-amber-900 border-amber-200', icon: <Utensils className="w-4 h-4 text-amber-600" /> },
  SLEEP: { badge: 'bg-indigo-100 text-indigo-900 border-indigo-200', icon: <Moon className="w-4 h-4 text-indigo-600" /> },
  WELLNESS_CHECKIN: { badge: 'bg-rose-100 text-rose-900 border-rose-200', icon: <Heart className="w-4 h-4 text-rose-600" /> },
  HERBAL_TEA: { badge: 'bg-lime-100 text-lime-900 border-lime-200', icon: <Sparkles className="w-4 h-4 text-lime-700" /> },
  MEDITATION: { badge: 'bg-teal-100 text-teal-900 border-teal-200', icon: <Sparkles className="w-4 h-4 text-teal-600" /> },
};

export const SmartReminderEngine: React.FC<SmartReminderEngineProps> = ({ setActiveTab }) => {
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);
  const { reminders, dueAlerts } = useSelector((state: RootState) => state.reminders);
  const didCatchUpRef = useRef(false);

  // Load persisted reminders & history and register Service Worker once authenticated
  useEffect(() => {
    if (!isAuthenticated) return;
    fetchSmartReminderState(dispatch);
    registerReminderServiceWorker();

    // Handle deep-link action from Service Worker notification click after app restart
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    const swAction = params.get('swAction');
    const remIdParam = Number(params.get('reminderId'));
    if (tabParam === 'reminders') {
      setActiveTab('reminders');
      if (remIdParam && swAction) {
        setTimeout(() => {
          const matched = reminders.find((r) => r.id === remIdParam);
          if (swAction === 'complete' && matched) {
            completeReminderAction(dispatch, matched);
          } else if (swAction === 'snooze') {
            snoozeReminderAction(dispatch, remIdParam, 10);
          }
        }, 600);
      }
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [isAuthenticated, dispatch]);

  // Sync updated schedule into Service Worker IndexedDB so background/restart keeps latest settings
  useEffect(() => {
    if (!isAuthenticated) return;
    syncRemindersToServiceWorker(reminders);
  }, [isAuthenticated, reminders]);

  // Listen to Service Worker actions (Complete / Snooze) while app is open
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    const onSwMessage = (event: MessageEvent) => {
      const msg = event.data || {};
      if (msg.type === 'SW_NOTIFICATION_ACTION') {
        const remId = Number(msg.reminderId);
        if (msg.action === 'complete' && remId) {
          const target = reminders.find((r) => r.id === remId);
          if (target) completeReminderAction(dispatch, target);
        } else if (msg.action === 'snooze' && remId) {
          snoozeReminderAction(dispatch, remId, 10);
        } else {
          setActiveTab('reminders');
        }
      }
    };
    navigator.serviceWorker.addEventListener('message', onSwMessage);
    return () => navigator.serviceWorker.removeEventListener('message', onSwMessage);
  }, [reminders, dispatch, setActiveTab]);

  // Core 10-second scheduler + startup/visibility catch-up
  useEffect(() => {
    if (!isAuthenticated || reminders.length === 0) return;

    const runCheck = (isStartupOrWake: boolean) => {
      const { alerts } = evaluateDueReminders(reminders, new Date(), isStartupOrWake);
      if (alerts.length > 0) {
        dispatch(enqueueDueAlerts(alerts));
        const shouldPlayChime = alerts.some((a) => {
          const match = reminders.find((r) => r.id === a.reminderId);
          return match?.soundEnabled !== false;
        });
        if (shouldPlayChime) playGentleReminderChime();
        for (const alert of alerts) {
          triggerBrowserNotification(
            {
              id: alert.reminderId,
              title: alert.title,
              category: alert.category,
              description: alert.description,
            },
            alert.uid.startsWith('snooze:')
          );
        }
      }
    };

    if (!didCatchUpRef.current) {
      didCatchUpRef.current = true;
      runCheck(true);
    }

    const timer = window.setInterval(() => runCheck(false), 10_000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        runCheck(true);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [isAuthenticated, reminders, dispatch]);

  if (!isAuthenticated || dueAlerts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-3 max-w-sm w-[calc(100vw-2rem)] print:hidden"
    >
      {dueAlerts.slice(0, 3).map((alert) => {
        const style = CATEGORY_ACCENT[alert.category] || CATEGORY_ACCENT.HYDRATION;
        const fullReminder = reminders.find((r) => r.id === alert.reminderId);
        return (
          <div
            key={alert.uid}
            className="bg-white/95 backdrop-blur-md rounded-2xl border-2 border-forest/30 shadow-2xl p-4 space-y-3 animate-in fade-in slide-in-from-bottom-4 duration-300"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-sage-light border border-sage/30 flex items-center justify-center shrink-0">
                  {style.icon}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${style.badge}`}>
                      {alert.isCatchUp ? 'Due Since ' : 'Scheduled '}
                      {formatIndianTime(alert.scheduledTime, true)}
                    </span>
                    <Bell className="w-3.5 h-3.5 text-amber-600 animate-bounce" />
                  </div>
                  <h4 className="font-bold text-forest text-sm mt-1 leading-snug">{alert.title}</h4>
                  <p className="text-xs text-charcoal-muted mt-0.5 line-clamp-2">{alert.description}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => dispatch(dismissDueAlert(alert.reminderId))}
                className="p-1 rounded-lg text-charcoal-muted hover:bg-ivory cursor-pointer shrink-0"
                title="Dismiss"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  if (fullReminder) {
                    completeReminderAction(dispatch, fullReminder);
                  } else {
                    dispatch(dismissDueAlert(alert.reminderId));
                  }
                }}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-forest text-white text-xs font-bold hover:bg-forest-light transition-all cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{alert.category === 'HYDRATION' ? 'Drink & Log' : 'Mark Completed'}</span>
              </button>
              <button
                type="button"
                onClick={() => snoozeReminderAction(dispatch, alert.reminderId, 10)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold hover:bg-amber-100 transition-all cursor-pointer"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Snooze 10m</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('reminders')}
                className="px-2.5 py-1.5 rounded-xl bg-ivory border border-ivory-dark text-forest text-xs font-semibold hover:bg-sage-light transition-all cursor-pointer"
              >
                Open
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};
