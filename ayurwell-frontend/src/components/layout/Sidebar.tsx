import React, { useState, useEffect } from 'react';
import {
  Home,
  LayoutDashboard,
  Sparkles,
  UtensilsCrossed,
  HeartHandshake,
  ShieldAlert,
  BookOpen,
  SunMoon,
  BarChart3,
  Bell,
  User,
  Bot,
  Database,
  X,
  ChevronRight,
  ChevronLeft,
  Leaf
} from 'lucide-react';
import { AyurWellLogo } from '../AyurWellLogo';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  mobileOpen?: boolean;
  setMobileOpen?: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  mobileOpen = false,
  setMobileOpen
}) => {
  const [aboutSidebarOpen, setAboutSidebarOpen] = useState<boolean>(false);

  // Close drawer if active tab changes
  useEffect(() => {
    setAboutSidebarOpen(false);
  }, [activeTab]);
  const sections = [
    {
      title: 'CORE MODULES',
      items: [
        { id: 'about', label: 'Home', icon: Home },
        { id: 'dashboard', label: 'Dashboard Overview', icon: LayoutDashboard },
        { id: 'dosha', label: 'Dosha Assessment (Prakriti)', icon: Sparkles },
        { id: 'dosha-diet', label: 'Dosha Diet Plan', icon: Leaf },
        { id: 'disease-diet', label: 'Disease Diet Planner', icon: UtensilsCrossed },
        { id: 'womens-health', label: "Women's Health Module", icon: HeartHandshake, highlight: true },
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
    <div className="flex flex-col h-full justify-between p-4 bg-white text-charcoal">

      {/* Drawer Header (shown on mobile or when drawer is opened on About Us) */}
      <div className={`${aboutSidebarOpen ? 'flex' : 'md:hidden flex'} items-center justify-between pb-3 border-b border-ivory-dark mb-2`}>
        <div className="flex items-center space-x-2.5 max-w-[80%]">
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
          onClick={() => {
            setMobileOpen?.(false);
            setAboutSidebarOpen(false);
          }}
          className="p-1 rounded-lg hover:bg-ivory text-charcoal-muted cursor-pointer"
          aria-label="Close Sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-6 overflow-y-auto pr-1">
        {sections.map((sec, idx) => (
          <div key={idx} className="space-y-1.5">
            <div className="px-3 text-[10px] font-bold text-sage uppercase tracking-wider">
              {sec.title}
            </div>

            {sec.items.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileOpen?.(false);
                    setAboutSidebarOpen(false);
                  }}
                  className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all group ${isActive
                    ? 'bg-forest text-white shadow-md font-semibold'
                    : 'text-charcoal hover:bg-sage-light/80 hover:text-forest'
                    }`}
                >
                  <Icon className={`w-4 h-4 transition-transform group-hover:scale-110 ${isActive ? 'text-gold' : 'text-sage'}`} />
                  <span className="truncate">{item.label}</span>
                  {item.highlight && !isActive && (
                    <span className="ml-auto w-2 h-2 rounded-full bg-terracotta animate-pulse shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Bottom Wellness Motif & Weather Widget */}
      <div className="mt-4 pt-3 border-t border-ivory-dark space-y-3 shrink-0">

        {/* Lotus Emblem & Tagline */}
        <div className="flex flex-col items-center justify-center text-center space-y-1">
          <div className="w-7 h-7 text-forest/70 opacity-80">
            <svg viewBox="0 0 100 80" className="w-full h-full" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M50 15 C45 35 30 50 20 55 C35 55 45 45 50 65 C55 45 65 55 80 55 C70 50 55 35 50 15 Z" />
              <path d="M50 30 C40 45 25 55 10 58 C25 62 40 58 50 70 C60 58 75 62 90 58 C75 55 60 45 50 30 Z" />
            </svg>
          </div>
          <span className="text-[11px] font-medium text-charcoal-muted tracking-wide">
            Live Healthy <span className="text-forest">•</span> Live Happy
          </span>
        </div>

        {/* Weather Widget Box */}
        <div className="p-2.5 rounded-2xl bg-amber-50/70 border border-amber-200/60 flex items-center space-x-2 text-xs text-charcoal shadow-2xs">
          <span className="text-amber-500 text-base">☀️</span>
          <div className="flex flex-col leading-tight">
            <span className="font-bold text-xs text-charcoal">30°C</span>
            <span className="text-[10px] text-charcoal-muted font-medium">Sunny</span>
          </div>
        </div>

      </div>
    </div>
  );

  return (
    <>
      {/* 1. Desktop Sidebar (Visible on all tabs EXCEPT About Us) */}
      {activeTab !== 'about' && (
        <aside className="hidden md:flex w-64 border-r border-ivory-dark min-h-[calc(100vh-4rem)] shadow-ayur shrink-0">
          {sidebarContent}
        </aside>
      )}

      {/* 2. About Us: Left Arrow Floating Trigger Button */}
      {activeTab === 'about' && !aboutSidebarOpen && (
        <button
          type="button"
          onClick={() => setAboutSidebarOpen(true)}
          className="fixed top-24 left-0 z-40 bg-[#143D32] hover:bg-[#1E5647] text-white pl-2.5 pr-3.5 py-3 rounded-r-2xl border-y border-r border-[#DFB45E]/60 shadow-[0_4px_20px_rgba(20,61,50,0.35)] flex items-center space-x-1.5 transition-all duration-300 hover:pl-3.5 group cursor-pointer animate-fade-in"
          title="Open Navigation Menu"
          aria-label="Open Navigation Sidebar"
        >
          <ChevronRight className="w-5 h-5 text-[#DFB45E] group-hover:translate-x-1 transition-transform" />
          <span className="text-[11px] font-bold text-[#DFB45E] tracking-wider uppercase hidden sm:inline">MENU</span>
        </button>
      )}

      {/* 3. About Us: Slide-Over Drawer when Arrow is Clicked */}
      {activeTab === 'about' && aboutSidebarOpen && (
        <div className="fixed inset-0 z-50 flex animate-fade-in">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
            onClick={() => setAboutSidebarOpen(false)}
          />

          {/* Slide-In Drawer */}
          <div className="relative w-72 max-w-[85vw] bg-white h-full shadow-2xl z-10 flex flex-col transform transition-transform duration-300">
            {sidebarContent}

            {/* Left-pointing arrow button on drawer edge to collapse */}
            <button
              type="button"
              onClick={() => setAboutSidebarOpen(false)}
              className="absolute -right-9 top-6 bg-[#143D32] hover:bg-[#1E5647] text-white p-2 rounded-r-xl border-y border-r border-[#DFB45E]/50 shadow-lg cursor-pointer transition-all"
              title="Close Navigation Menu"
              aria-label="Close Navigation Sidebar"
            >
              <ChevronLeft className="w-5 h-5 text-[#DFB45E]" />
            </button>
          </div>
        </div>
      )}

      {/* 4. Mobile Drawer Backdrop & Drawer (Standard Mobile) */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileOpen?.(false)}
          />
          <div className="relative w-72 max-w-[80vw] bg-white h-full shadow-2xl z-10">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
