import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../../store';
import { logout } from '../../store/slices/authSlice';
import { clearDoshaState } from '../../store/slices/doshaSlice';
import { clearDietState } from '../../store/slices/dietSlice';
import { clearAnalyticsState } from '../../store/slices/analyticsSlice';
import { Bell, ChevronDown, LogOut, Menu, User } from 'lucide-react';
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

  const prakritiLabel = result?.primaryPrakriti;

  // Dynamic user name strictly derived from user information
  const displayName = React.useMemo(() => {
    const rawFullName = user?.fullName?.trim() || profile?.fullName?.trim();
    if (rawFullName && rawFullName.toLowerCase() !== 'user' && rawFullName.toLowerCase() !== 'null') {
      const first = rawFullName.split(' ')[0].trim();
      if (first) return first.charAt(0).toUpperCase() + first.slice(1);
    }

    try {
      const savedUser = localStorage.getItem('ayurwell_user');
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
  };

  return (
    <header className="bg-white border-b border-ivory-dark sticky top-0 z-30 shadow-sm print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">

        {/* Left Menu Toggle & Branding */}
        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={() => (onToggleMenu ? onToggleMenu() : setMobileOpen?.(true))}
            className="p-2 rounded-xl border border-[#EAE5D9] bg-[#FAF7F2] text-forest hover:bg-sage-light/40 hover:border-forest/30 transition-all cursor-pointer shadow-2xs"
            aria-label="Toggle Module Menu"
            aria-expanded={isMenuOpen}
            title="Toggle Module Menu"
          >
            <Menu className="w-5 h-5 text-forest" />
          </button>

          <div
            onClick={() => setActiveTab('dashboard')}
            className="flex items-center space-x-3 cursor-pointer group"
          >
            <AyurWellLogo size="sm" />
            <div className="flex flex-col">
              <span className="font-serif text-base sm:text-lg font-bold text-forest tracking-tight leading-none group-hover:text-forest-light transition-colors">
                AyurWell
              </span>
              <span className="text-[10px] sm:text-xs font-medium text-charcoal-muted tracking-wide truncate max-w-[170px] sm:max-w-xs md:max-w-sm lg:max-w-md pt-0.5">
                Ayurvedic Diet Planning and Nutrient Analysis System
              </span>
            </div>
          </div>
        </div>

        {/* Right Badges & Profile Dropdown */}
        <div className="flex items-center space-x-3">

          {/* Home Nav Button in Top Navbar */}
          <button
            onClick={() => setActiveTab('about')}
            className={`hidden sm:inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full border text-xs font-semibold transition-all cursor-pointer shadow-2xs ${activeTab === 'about'
              ? 'bg-forest text-white border-forest'
              : 'bg-[#FAF7F2] text-charcoal border-[#EAE5D9] hover:bg-sage-light/40'
              }`}
          >
            <span>Home</span>
          </button>

          {/* Prakriti Badge */}
          <div
            onClick={() => setActiveTab('dosha')}
            className="hidden sm:flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#FAF7F2] border border-[#EAE5D9] cursor-pointer hover:bg-sage-light/40 transition-all text-xs shadow-2xs"
          >
            <span className={`w-2 h-2 rounded-full ${prakritiLabel ? 'bg-amber-500' : 'bg-gray-400'}`} />
            <span className="text-charcoal-muted font-medium">Prakriti:</span>
            <span className="font-bold text-charcoal">
              {prakritiLabel
                ? prakritiLabel.charAt(0).toUpperCase() + prakritiLabel.slice(1).toLowerCase()
                : 'Not Assessed'}
            </span>
          </div>

          {/* User Profile Pill */}
          <div
            onClick={() => setActiveTab('profile')}
            className="flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#FAF7F2] border border-[#EAE5D9] cursor-pointer hover:bg-sage-light/40 transition-all text-xs shadow-2xs"
          >
            <User className="w-4 h-4 text-charcoal-muted" />
            <span className="font-semibold text-charcoal hidden md:inline truncate max-w-[120px]">
              {displayName}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-charcoal-muted" />
          </div>

          {/* Notification Bell with Badge */}
          <button
            onClick={() => setActiveTab('reminders')}
            className="relative p-2 rounded-full hover:bg-sage-light/40 text-charcoal-muted hover:text-charcoal transition-all"
            title="Notifications"
          >
            <Bell className="w-4.5 h-4.5" />
            <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center leading-none">
              2
            </span>
          </button>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="p-2 rounded-full text-charcoal-muted hover:text-terracotta hover:bg-amber-50 transition-all"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

      </div>
    </header>
  );
};
