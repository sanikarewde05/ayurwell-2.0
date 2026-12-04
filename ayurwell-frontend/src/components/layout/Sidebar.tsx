import React from 'react';
import {
  Home,
  LayoutDashboard,
  Sparkles,
  UtensilsCrossed,
  HeartHandshake,
  Flower2,
  ShieldAlert,
  BookOpen,
  SunMoon,
  BarChart3,
  Bell,
  User,
  Bot,
  Database,
  X
} from 'lucide-react';
import { AyurWellLogo } from '../AyurWellLogo';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  mobileOpen?: boolean;
  setMobileOpen?: (open: boolean) => void;
  desktopOpen?: boolean;
  aboutOpen?: boolean;
  setAboutOpen?: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  mobileOpen = false,
  setMobileOpen,
  desktopOpen = true,
  aboutOpen = false,
  setAboutOpen,
}) => {
  const sections = [
    {
      title: 'CORE MODULES',
      items: [
        { id: 'about', label: 'Home', icon: Home },
        { id: 'dashboard', label: 'Dashboard Overview', icon: LayoutDashboard },
        { id: 'dosha', label: 'Dosha Assessment (Prakriti)', icon: Sparkles },
        { id: 'disease-diet', label: 'Disease Diet Planner', icon: UtensilsCrossed },
        { id: 'womens-health', label: "Women's Health Module", icon: HeartHandshake, highlight: true },
        { id: 'yoga', label: 'Yoga Module', icon: Flower2, highlight: true },
      ]
    },
    {
      title: 'NUTRITION & DATA',
      items: [
        { id: 'viruddha', label: 'Food Compatibility Checker', icon: ShieldAlert },
        { id: 'dataset', label: 'Nutrition Dataset Explorer', icon: Database },
        { id: 'recipes', label: 'Ayurvedic Recipe Hub', icon: BookOpen },
      ]
    },
    {
      title: 'AI & PREDICTIVE ML',
      items: [
        { id: 'ai-assistant', label: 'AI Health Assistant', icon: Bot, highlight: true },
        { id: 'analytics', label: 'ML Nutrient Deficiency Risk', icon: BarChart3 },
      ]
    },
    {
      title: 'WELLNESS & LIFESTYLE',
      items: [
        { id: 'seasonal', label: 'Seasonal Ritucharya', icon: SunMoon },
        { id: 'reminders', label: 'Timetable & Reminders', icon: Bell },
        { id: 'profile', label: 'Profile & Health Settings', icon: User },
      ]
    }
  ];

  const sidebarContent = (
    <div className="flex flex-col p-3 bg-white text-charcoal">

      {/* Drawer Header (shown on mobile) */}
      <div className="md:hidden flex items-center justify-between pb-2.5 border-b border-ivory-dark mb-2.5">
        <div className="flex items-center space-x-2.5 max-w-[82%]">
          <AyurWellLogo size="sm" />
          <div className="flex flex-col">
            <span className="font-serif font-bold text-forest text-sm leading-none">
              AyurWell
            </span>
            <span className="text-[10px] text-charcoal-muted font-medium tracking-wide truncate max-w-[170px] pt-0.5">
              Ayurvedic Diet Planning and Nutrient Analysis System
            </span>
          </div>
        </div>
        <button
          onClick={() => setMobileOpen?.(false)}
          className="p-1.5 rounded-lg hover:bg-ivory text-charcoal-muted cursor-pointer"
          aria-label="Close Sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Sections */}
      <nav aria-label="Main Menu" className="space-y-2.5">
        {sections.map((sec, idx) => (
          <div key={idx} className="space-y-0.5">
            <div className="px-3 pb-0.5 text-[10px] font-bold text-sage uppercase tracking-wider">
              {sec.title}
            </div>

            <div className="space-y-0.5">
              {sec.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileOpen?.(false);
                      setAboutOpen?.(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-[12.5px] font-medium transition-all group text-left cursor-pointer ${
                      isActive
                        ? 'bg-forest text-white shadow-sm font-semibold'
                        : 'text-charcoal hover:bg-sage-light/85 hover:text-forest'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-105 ${
                        isActive ? 'text-gold' : 'text-sage'
                      }`}
                    />
                    <span className="truncate flex-1">{item.label}</span>
                    {item.highlight && !isActive && (
                      <span className="w-1.5 h-1.5 rounded-full bg-terracotta animate-pulse shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Compact Footer Directly Below Menu List (No Empty Gap) */}
      <div className="mt-3 pt-2.5 border-t border-ivory-dark space-y-2">
        <div className="flex items-center justify-center gap-2 text-center">
          <div className="w-5 h-5 text-forest/75 shrink-0">
            <svg viewBox="0 0 100 80" className="w-full h-full" fill="none" stroke="currentColor" strokeWidth="3">
              <path d="M50 15 C45 35 30 50 20 55 C35 55 45 45 50 65 C55 45 65 55 80 55 C70 50 55 35 50 15 Z" />
              <path d="M50 30 C40 45 25 55 10 58 C25 62 40 58 50 70 C60 58 75 62 90 58 C75 55 60 45 50 30 Z" />
            </svg>
          </div>
          <span className="text-[11px] font-medium text-charcoal-muted tracking-wide">
            Live Healthy <span className="text-forest">•</span> Live Happy
          </span>
        </div>

        <div className="px-3 py-1.5 rounded-xl bg-amber-50/75 border border-amber-200/60 flex items-center gap-2 text-xs text-charcoal shadow-2xs">
          <span className="text-amber-500 text-sm leading-none">☀️</span>
          <span className="font-bold text-xs text-charcoal">30°C</span>
          <span className="text-[11px] text-charcoal-muted font-medium">• Sunny</span>
        </div>
      </div>
    </div>
  );

  const isDesktopSidebarVisible = activeTab === 'about' ? aboutOpen : desktopOpen;

  return (
    <>
      {/* 1. Desktop Sidebar (Supports toggling cleanly on Home / About Us as well as all tabs, no inner scrollbar) */}
      {isDesktopSidebarVisible && (
        <aside className="hidden md:block print:hidden w-60 bg-white border-r border-ivory-dark shadow-ayur shrink-0 self-start md:sticky md:top-16 rounded-br-2xl">
          {sidebarContent}
        </aside>
      )}

      {/* 2. Mobile Drawer Backdrop & Drawer (Standard Mobile) */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex print:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileOpen?.(false)}
          />
          <div className="relative w-72 max-w-[80vw] bg-white h-full shadow-2xl z-10 overflow-y-auto">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
