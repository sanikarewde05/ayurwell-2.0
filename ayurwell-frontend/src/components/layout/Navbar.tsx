import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../../store';
import { logout } from '../../store/slices/authSlice';
import { clearDoshaState } from '../../store/slices/doshaSlice';
import { clearDietState } from '../../store/slices/dietSlice';
import { clearAnalyticsState } from '../../store/slices/analyticsSlice';
import { completeReminderAction, snoozeReminderAction } from '../../api/reminderApi';
import { dismissDueAlert, enqueueDueAlerts, clearReminderState } from '../../store/slices/reminderSlice';
import {
  formatIndianTime,
  getEffectiveDisplayTime,
  getNextTriggerLabel,
  getNotificationPermissionState,
  isCompletedToday,
  playGentleReminderChime,
  requestDesktopNotificationPermission,
  triggerBrowserNotification,
} from '../../utils/reminderScheduler';
import {
  Bell,
  CheckCircle2,
  ChevronDown,
  Clock,
  Info,
  LogOut,
  Menu,
  User,
  Volume2,
  X,
} from 'lucide-react';
import { AyurWellLogo } from '../AyurWellLogo';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  setMobileOpen?: (open: boolean) => void;
  onToggleMenu?: () => void;
  isMenuOpen?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  setMobileOpen,
  onToggleMenu,
  isMenuOpen,
}) => {
  const dispatch = useDispatch();
  const { user, profile } = useSelector((state: RootState) => state.auth);
  const { result } = useSelector((state: RootState) => state.dosha);
  const { reminders, dueAlerts } = useSelector((state: RootState) => state.reminders);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifPerm, setNotifPerm] = useState(getNotificationPermissionState());
  const bellWrapperRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const visibleEnabledReminders = useMemo(() => {
    const allowed = new Set(['HYDRATION', 'YOGA_EXERCISE', 'MEAL', 'SLEEP']);
    const now = new Date();
    return reminders
      .filter((r) => r.enabled && allowed.has(r.category) && r.subType !== 'SCREEN_FREE')
      .sort((a, b) => getEffectiveDisplayTime(a, now).localeCompare(getEffectiveDisplayTime(b, now)));
  }, [reminders]);

  const activeReminderBadge = dueAlerts.length > 0 ? dueAlerts.length : visibleEnabledReminders.length;

  useEffect(() => {
    if (!notifOpen) return;
    setNotifPerm(getNotificationPermissionState());
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        bellWrapperRef.current?.contains(target) ||
        dropdownRef.current?.contains(target)
      ) {
        return;
      }
      setNotifOpen(false);
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setNotifOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [notifOpen]);

  const handleOpenTimetable = () => {
    setNotifOpen(false);
    setActiveTab('reminders');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTestBellAlert = async () => {
    const perm = notifPerm === 'default' ? await requestDesktopNotificationPermission() : notifPerm;
    setNotifPerm(perm);
    playGentleReminderChime();
    const target = visibleEnabledReminders[0] || {
      id: Date.now(),
      title: 'Water Break Reminder (Every 1 Hour)',
      category: 'HYDRATION' as const,
      description: 'Time for a refreshing water break (250 ml).',
      reminderTime: new Date().toTimeString().slice(0, 5),
      enabled: true,
    };
    dispatch(
      enqueueDueAlerts([
        {
          uid: `bell-test:${Date.now()}`,
          reminderId: target.id,
          title: target.title,
          category: target.category,
          description: target.description,
          scheduledTime: target.reminderTime,
          waterAmountMl: target.waterAmountMl,
          triggeredAtIso: new Date().toISOString(),
        },
      ])
    );
    await triggerBrowserNotification(target, false);
  };

  const prakritiLabel = result?.primaryPrakriti;

  // Dynamic user name strictly derived from user information
  const displayName = React.useMemo(() => {
    const rawFullName = user?.fullName?.trim() || profile?.fullName?.trim();
    if (rawFullName && rawFullName.toLowerCase() !== 'user' && rawFullName.toLowerCase() !== 'null') {
      const first = rawFullName.split(' ')[0].trim();
      if (first) return first.charAt(0).toUpperCase() + first.slice(1);
    }

    try {
      const savedUser = sessionStorage.getItem('ayurwell_user');
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        const savedName = parsed?.fullName?.trim() || parsed?.name?.trim();
        if (savedName && savedName.toLowerCase() !== 'user' && savedName.toLowerCase() !== 'null') {
          const first = savedName.split(' ')[0].trim();
          if (first) return first.charAt(0).toUpperCase() + first.slice(1);
        }
      }
    } catch {
      // ignore
    }

    const email = user?.email || profile?.email;
    if (email && email.includes('@')) {
      const prefix = email.split('@')[0].replace(/[._0-9]/g, ' ').trim().split(' ')[0];
      if (prefix && prefix.toLowerCase() !== 'user') {
        return prefix.charAt(0).toUpperCase() + prefix.slice(1);
      }
    }

    return 'Profile';
  }, [user, profile]);

  const handleLogout = () => {
    dispatch(logout());
    dispatch(clearDoshaState());
    dispatch(clearDietState());
    dispatch(clearAnalyticsState());
    dispatch(clearReminderState());
  };

  return (
    <>
    <header className="relative sticky top-0 z-30 bg-gradient-to-b from-[#FFFFFF] via-[#FBFDF7] to-[#F3F6EC] border-b-[2px] border-[#1B4D3E]/85 shadow-[0_6px_20px_rgba(27,77,62,0.08)] print:hidden overflow-hidden animate-navbar-enter">
      {/* Subtle Botanical Leaf Clusters Framing Left & Right Outer Corners */}
      <svg
        aria-hidden="true"
        viewBox="0 0 120 90"
        className="hidden sm:block pointer-events-none select-none absolute -left-2 top-0 h-full w-24 text-[#6B9E3E]/75 animate-leaf-sway-left"
      >
        <path d="M-8,75 C8,52 16,32 20,10 C12,28 -2,45 -10,65 Z" fill="#89B455" opacity="0.72" />
        <path d="M-4,82 C16,66 36,56 54,48 C34,48 16,56 -6,74 Z" fill="#6F9E42" opacity="0.65" />
        <path d="M4,42 C18,30 34,26 48,26 C30,18 14,24 2,38 Z" fill="#A6CB73" opacity="0.7" />
        <path d="M-6,12 C12,26 18,44 16,66" stroke="#537E2F" strokeWidth="1.2" fill="none" opacity="0.55" />
      </svg>

      <svg
        aria-hidden="true"
        viewBox="0 0 120 90"
        className="hidden sm:block pointer-events-none select-none absolute -right-2 top-0 h-full w-24 text-[#6B9E3E]/75 animate-leaf-sway-right"
      >
        <path d="M128,75 C112,52 104,32 100,10 C108,28 122,45 130,65 Z" fill="#89B455" opacity="0.72" />
        <path d="M124,82 C104,66 84,56 66,48 C86,48 104,56 126,74 Z" fill="#6F9E42" opacity="0.65" />
        <path d="M116,42 C102,30 86,26 72,26 C90,18 106,24 118,38 Z" fill="#A6CB73" opacity="0.7" />
        <path d="M126,12 C108,26 102,44 104,66" stroke="#537E2F" strokeWidth="1.2" fill="none" opacity="0.55" />
      </svg>

      <div className="max-w-[1440px] mx-auto px-2 sm:px-5 py-1.5 relative z-10">
        <div className="rounded-2xl sm:rounded-full bg-[#F9FAF3]/95 backdrop-blur-md border border-[#DCE4CF] shadow-[0_3px_14px_rgba(27,77,62,0.06)] px-3 sm:px-4 h-14 sm:h-[60px] flex items-center justify-between gap-2 sm:gap-3 transition-shadow duration-300 hover:shadow-[0_5px_18px_rgba(27,77,62,0.1)]">

          {/* Left Menu Toggle, Circular Emblem & Brand Title */}
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => (onToggleMenu ? onToggleMenu() : setMobileOpen?.(true))}
              className="w-9 h-9 rounded-xl border border-[#DCE3CF] bg-[#EEF2E4] text-[#1B4D3E] hover:bg-[#E2EAD3] hover:border-[#1B4D3E]/30 hover:-translate-y-0.5 active:translate-y-0 active:scale-95 transition-all duration-200 cursor-pointer shadow-2xs flex items-center justify-center shrink-0"
              aria-label="Toggle Module Menu"
              aria-expanded={isMenuOpen}
              title="Toggle Module Menu"
            >
              <Menu className="w-4.5 h-4.5 text-[#1B4D3E] transition-transform duration-200" />
            </button>

            <div
              onClick={() => setActiveTab('dashboard')}
              className="flex items-center gap-2.5 sm:gap-3 cursor-pointer group min-w-0"
            >
              <AyurWellLogo
                size="md"
                className="w-9 h-9 sm:w-11 sm:h-11"
                imgClassName="ring-1 ring-[#89A86A]/70 bg-white p-0.5 shadow-xs"
              />
              <div className="flex flex-col min-w-0">
                <div className="inline-flex items-start">
                  <span className="font-serif text-base sm:text-[21px] font-bold text-[#1B4D3E] tracking-tight leading-none group-hover:text-forest-light transition-colors duration-200">
                    AyurWell
                  </span>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 20"
                    className="w-4 h-3.5 -mt-1 ml-0.5 text-[#5D9443] shrink-0 animate-float-gentle group-hover:rotate-12 transition-transform duration-300"
                  >
                    <path d="M10,16 C10,10 15,4 22,2 C20,9 15,14 10,16 Z" fill="#5D9443" />
                    <path d="M10,16 C6,11 2,8 0,3 C6,5 9,9 10,16 Z" fill="#82B35A" />
                  </svg>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] italic font-medium text-[#476A30] tracking-wide truncate max-w-[195px] sm:max-w-none pt-0.5">
                  <svg aria-hidden="true" viewBox="0 0 20 20" className="w-3.5 h-3.5 shrink-0 animate-pulse-subtle hidden sm:block">
                    <path d="M4,16 C5,9 10,4 17,3 C16,10 11,15 4,16 Z" fill="#6FA446" />
                    <path d="M4,16 C8,12 12,8 16,4" stroke="#3F6E24" strokeWidth="1.2" fill="none" />
                  </svg>
                  <span className="truncate">Eat Right &bull; Live Healthy &bull; Balance Your Dosha</span>
                </span>
              </div>
            </div>
          </div>

          {/* Right Pill Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">

            {/* About Us Gradient Pill Button with Shimmer Sweep */}
            <button
              type="button"
              onClick={() => setActiveTab('about')}
              className={`group relative overflow-hidden hidden sm:inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold text-white border border-[#143D25] bg-gradient-to-b from-[#2E754C] via-[#1F5A39] to-[#154128] shadow-[0_3px_10px_rgba(21,65,40,0.3)] hover:brightness-110 hover:-translate-y-0.5 active:translate-y-0 active:scale-95 transition-all duration-200 cursor-pointer ${
                activeTab === 'about' ? 'ring-2 ring-[#87A96B]/70' : ''
              }`}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 w-10 bg-white/20 blur-[2px] animate-shimmer-sweep"
              />
              <Info className="w-3.5 h-3.5 text-white relative z-10 group-hover:scale-110 transition-transform duration-200" />
              <span className="relative z-10">About us</span>
            </button>

            {/* Prakriti Pill Dropdown */}
            <button
              type="button"
              onClick={() => setActiveTab('dosha')}
              className="group hidden md:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FAFBF6] border border-[#D8E0CA] cursor-pointer hover:bg-[#F1F5E8] hover:-translate-y-0.5 active:translate-y-0 active:scale-95 transition-all duration-200 text-xs shadow-[0_1px_4px_rgba(27,77,62,0.06)]"
            >
              <span className="relative flex h-2.5 w-2.5">
                {prakritiLabel && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#F59E0B] opacity-55" />
                )}
                <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${prakritiLabel ? 'bg-[#F59E0B]' : 'bg-gray-400'}`} />
              </span>
              <span className="text-[#4E5E54] font-medium">Prakriti:</span>
              <span className="font-bold text-[#1B3B2B]">
                {prakritiLabel
                  ? prakritiLabel.charAt(0).toUpperCase() + prakritiLabel.slice(1).toLowerCase()
                  : 'Not Assessed'}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-[#4E5E54] group-hover:translate-y-0.5 transition-transform duration-200" />
            </button>

            {/* User Profile Pill Dropdown */}
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className="group inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-[#FAFBF6] border border-[#D8E0CA] cursor-pointer hover:bg-[#F1F5E8] hover:-translate-y-0.5 active:translate-y-0 active:scale-95 transition-all duration-200 text-xs shadow-[0_1px_4px_rgba(27,77,62,0.06)]"
            >
              <User className="w-4 h-4 text-[#1B4D3E] group-hover:scale-110 transition-transform duration-200" />
              <span className="font-semibold text-[#1B3B2B] hidden sm:inline truncate max-w-[110px]">
                {displayName}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-[#4E5E54] group-hover:translate-y-0.5 transition-transform duration-200" />
            </button>

            {/* Notification Bell with Badge */}
            <div ref={bellWrapperRef} className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-expanded={notifOpen}
                aria-label="Notifications"
                className={`group relative w-9 h-9 rounded-xl border hover:-translate-y-0.5 active:translate-y-0 active:scale-95 text-[#1B4D3E] transition-all duration-200 shadow-[0_1px_4px_rgba(27,77,62,0.06)] flex items-center justify-center cursor-pointer ${
                  notifOpen
                    ? 'bg-[#E5EFE2] border-[#1B4D3E]/50 ring-2 ring-[#1B4D3E]/20'
                    : 'bg-[#FAFBF6] border-[#D8E0CA] hover:bg-[#F1F5E8]'
                }`}
                title="Notifications & Reminders"
              >
                <Bell className="w-4 h-4 group-hover:rotate-12 transition-transform duration-200" />
                <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-[#DC2626] text-white text-[9px] font-bold flex items-center justify-center leading-none shadow-xs animate-soft-pulse">
                  {activeReminderBadge}
                </span>
              </button>
            </div>

            {/* Logout Button */}
            <button
              type="button"
              onClick={handleLogout}
              className="group w-9 h-9 rounded-xl bg-[#EEF2E4] border border-[#D8E0CA] text-[#1B4D3E] hover:text-terracotta hover:bg-amber-50 hover:border-terracotta/40 hover:-translate-y-0.5 active:translate-y-0 active:scale-95 transition-all duration-200 shadow-[0_1px_4px_rgba(27,77,62,0.06)] flex items-center justify-center cursor-pointer"
              title="Logout"
            >
              <LogOut className="w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-200" />
            </button>
          </div>

        </div>
      </div>
    </header>

    {notifOpen && (
      <div
        ref={dropdownRef}
        className="fixed top-[72px] right-3 sm:right-6 z-50 w-[340px] sm:w-[390px] max-w-[calc(100vw-24px)] bg-white rounded-2xl border border-[#DCE4CF] shadow-2xl overflow-hidden print:hidden"
      >
        <div className="px-4 py-3 bg-gradient-to-r from-[#0F3D2E] to-[#1B5E46] text-white flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-amber-300" />
            <span className="font-serif font-bold text-sm">
              Notifications ({activeReminderBadge})
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            {notifPerm !== 'granted' && notifPerm !== 'unsupported' && (
              <button
                type="button"
                onClick={async () => setNotifPerm(await requestDesktopNotificationPermission())}
                className="px-2 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#0B291E] text-[10px] font-bold cursor-pointer"
              >
                Enable Desktop
              </button>
            )}
            <button
              type="button"
              onClick={handleTestBellAlert}
              className="px-2 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
              title="Trigger test notification alert"
            >
              <Volume2 className="w-3 h-3 text-amber-300" />
              <span>Test</span>
            </button>
            <button
              type="button"
              onClick={() => setNotifOpen(false)}
              className="p-1 rounded-lg hover:bg-white/15 text-emerald-100 cursor-pointer"
              aria-label="Close notifications"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="max-h-[380px] overflow-y-auto divide-y divide-ivory-dark">
          {dueAlerts.length > 0 && (
            <div className="p-3 bg-amber-50/70 space-y-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-amber-900">
                Active Due Alerts ({dueAlerts.length})
              </div>
              {dueAlerts.map((alert) => {
                const rem = reminders.find((r) => r.id === alert.reminderId);
                return (
                  <div
                    key={alert.uid}
                    className="p-2.5 rounded-xl bg-white border border-amber-200 shadow-2xs space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-forest leading-snug">{alert.title}</p>
                        <p className="text-[11px] text-charcoal-muted line-clamp-2">{alert.description}</p>
                      </div>
                      <span className="text-[10px] font-mono font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded-md shrink-0">
                        {formatIndianTime(alert.scheduledTime)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {rem && (
                        <button
                          type="button"
                          onClick={() => completeReminderAction(dispatch, rem)}
                          className="flex-1 py-1 rounded-lg bg-forest hover:bg-forest-light text-white text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Done</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => snoozeReminderAction(dispatch, alert.reminderId, 10)}
                        className="px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Clock className="w-3 h-3" />
                        <span>+10m</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => dispatch(dismissDueAlert(alert.reminderId))}
                        className="px-2 py-1 rounded-lg bg-ivory hover:bg-ivory-dark text-charcoal-muted text-[11px] font-semibold cursor-pointer"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-muted">
                Today&apos;s Scheduled Reminders ({visibleEnabledReminders.length})
              </span>
            </div>

            {visibleEnabledReminders.length === 0 ? (
              <p className="text-xs text-charcoal-muted py-4 text-center">
                No active reminders scheduled. Open Timetable &amp; Reminders to add one.
              </p>
            ) : (
              visibleEnabledReminders.map((r) => {
                const now = new Date();
                const isInterval = r.frequency === 'INTERVAL';
                const doneToday = !isInterval && isCompletedToday(r, now);
                const displayTime = getEffectiveDisplayTime(r, now);

                return (
                  <div
                    key={r.id}
                    className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 transition-colors ${
                      doneToday
                        ? 'bg-emerald-50/50 border-emerald-200/70'
                        : 'bg-ivory/70 border-ivory-dark hover:bg-ivory'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-forest truncate">{r.title}</p>
                      <p className="text-[10px] text-charcoal-muted truncate">
                        {formatIndianTime(displayTime)} &bull; {getNextTriggerLabel(r, now)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => completeReminderAction(dispatch, r)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold shrink-0 cursor-pointer transition-colors ${
                        doneToday
                          ? 'bg-emerald-600 text-white'
                          : 'bg-white border border-sage/40 text-forest hover:bg-forest hover:text-white'
                      }`}
                    >
                      {doneToday ? 'Done' : 'Complete'}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="p-2.5 bg-ivory border-t border-ivory-dark flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleOpenTimetable}
            className="w-full py-2 rounded-xl bg-forest hover:bg-forest-light text-white text-xs font-bold cursor-pointer transition-colors"
          >
            Open Timetable &amp; Smart Reminders
          </button>
        </div>
      </div>
    )}
    </>
  );
};
