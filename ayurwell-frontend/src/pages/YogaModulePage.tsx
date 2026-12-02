import React, { useState } from 'react';
import { ArrowRight, Play, X } from 'lucide-react';

export const YogaModulePage: React.FC = () => {
  const [modalMode, setModalMode] = useState<'PRACTICE' | 'LEARN' | null>(null);

  return (
    <div className="max-w-6xl mx-auto py-2 sm:py-4 space-y-6">
      {/* HERO BANNER — COMPACT & EXACT ARTWORK MATCH */}
      <div className="relative overflow-hidden rounded-[22px] bg-[#112919] text-white shadow-[0_18px_42px_rgba(9,32,21,0.24)] border border-[#DFB45E]/25 min-h-[255px] sm:min-h-[280px] lg:min-h-[300px] flex items-center">
        {/* Background Blended Sunlit Forest & Meditating Yogi Illustration */}
        <div className="absolute inset-0 bg-[#112919] flex justify-end">
          <img
            src="/images/ayurvedic_yoga_banner.jpg"
            alt="Serene yogi meditating with glowing golden lotus aura"
            className="h-full w-full object-cover sm:object-contain object-right pointer-events-none select-none"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#112919]/90 via-[#112919]/45 md:from-transparent md:via-transparent to-transparent pointer-events-none" />
        </div>

        {/* Left Editorial Content */}
        <div className="relative z-10 w-full md:max-w-[58%] px-6 py-5 sm:px-9 sm:py-6 lg:px-10 space-y-3.5">
          {/* Pill Badge */}
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-[#D4AF5E]/45 bg-[#0D3020]/75 backdrop-blur-xs shadow-xs">
            <svg
              viewBox="0 0 36 22"
              className="w-4 h-3 text-[#E5C267] fill-current shrink-0"
              aria-hidden="true"
            >
              <path d="M18 2 C16 8 15 13 18 18 C21 13 20 8 18 2 Z" />
              <path d="M18 18 C13 14 9 10 10 5 C14 9 16 14 18 18 Z" />
              <path d="M18 18 C23 14 27 10 26 5 C22 9 20 14 18 18 Z" />
              <path d="M18 18 C10 16 4 13 4 9 C9 11 14 15 18 18 Z" />
              <path d="M18 18 C26 16 32 13 32 9 C27 11 22 15 18 18 Z" />
            </svg>
            <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.22em] text-[#E5C97B] uppercase">
              Your Wellness Journey
            </span>
          </div>

          {/* Display Title with Gold Italic "Yoga" & Tapered Underline */}
          <div className="space-y-2">
            <h1 className="font-serif text-2xl sm:text-3xl lg:text-[40px] font-normal tracking-tight text-[#F6F5F0] leading-[1.12]">
              Discover the Power of{' '}
              <span className="relative inline-block italic text-[#E7C66E] font-medium pr-1">
                Yoga
                <svg
                  viewBox="0 0 140 14"
                  className="absolute -bottom-1.5 left-0 w-full h-2.5 overflow-visible pointer-events-none"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M 2 9 Q 68 1, 138 6"
                    stroke="#E3C167"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p className="text-xs sm:text-sm text-[#DCE6DF]/90 leading-relaxed max-w-md pt-0.5">
              Find balance, reduce stress and embrace a healthier, happier you with the ancient wisdom of Yoga.
            </p>
          </div>

          {/* 3 Feature Pillars with Gold Line Icons */}
          <div className="flex flex-wrap items-center gap-3.5 sm:gap-5 pt-0.5">
            {/* 1. Improve Flexibility */}
            <div className="flex items-center gap-2.5">
              <svg
                viewBox="0 0 32 32"
                className="w-7 h-7 text-[#E3C167] shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="16" cy="7.5" r="2.5" />
                <path d="M11 15c1.5-2 3.2-2.8 5-2.8s3.5.8 5 2.8" />
                <path d="M9.5 22.5c2-1.8 4.2-2.5 6.5-2.5s4.5.7 6.5 2.5" />
                <path d="M6.5 21.5c2.2-2.6 5.5-4.5 9.5-4.5s7.3 1.9 9.5 4.5" />
                <path d="M16 12.2v5.8" />
              </svg>
              <div className="text-[11.5px] sm:text-xs leading-tight text-[#EDF3EE]">
                <span className="block">Improve</span>
                <span className="block font-medium">Flexibility</span>
              </div>
            </div>

            <div className="hidden sm:block h-8 w-[1px] bg-white/15" />

            {/* 2. Enhance Mental Health */}
            <div className="flex items-center gap-2.5">
              <svg
                viewBox="0 0 32 32"
                className="w-7 h-7 text-[#E3C167] shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M16 26.5s-9.5-5.8-9.5-13.2A5.3 5.3 0 0 1 16 10a5.3 5.3 0 0 1 9.5 3.3c0 7.4-9.5 13.2-9.5 13.2z" />
                <path d="M9 15.5h3.5l1.6-3.2 2.4 6.2 1.8-3H23" />
              </svg>
              <div className="text-[11.5px] sm:text-xs leading-tight text-[#EDF3EE]">
                <span className="block">Enhance</span>
                <span className="block font-medium">Mental Health</span>
              </div>
            </div>

            <div className="hidden sm:block h-8 w-[1px] bg-white/15" />

            {/* 3. Boost Energy */}
            <div className="flex items-center gap-2.5">
              <svg
                viewBox="0 0 32 32"
                className="w-7 h-7 text-[#E3C167] shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M24.5 7.5C15 7.5 8.5 13 8.5 21.5c0 1 .1 2 .3 2.8.8.2 1.8.3 2.8.3 8.5 0 14-6.5 14-17.1z" />
                <path d="M8.8 24.3 19 14" />
                <path d="M13.5 19.5h4.5" />
                <path d="M16.2 16.8v-4" />
              </svg>
              <div className="text-[11.5px] sm:text-xs leading-tight text-[#EDF3EE]">
                <span className="block">Boost</span>
                <span className="block font-medium">Energy</span>
              </div>
            </div>
          </div>

          {/* 2 CTA Pill Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-0.5">
            <button
              type="button"
              onClick={() => setModalMode('PRACTICE')}
              className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#E6C56B] to-[#D4A74B] hover:from-[#F0D37E] hover:to-[#DFB45E] text-[#112B1E] font-bold text-xs sm:text-sm inline-flex items-center gap-2 shadow-[0_8px_24px_rgba(212,167,75,0.28)] transition-all cursor-pointer hover:-translate-y-0.5 active:translate-y-0"
            >
              <span>Start Your Practice</span>
              <ArrowRight className="w-4 h-4 stroke-[2.2]" />
            </button>

            <button
              type="button"
              onClick={() => setModalMode('LEARN')}
              className="px-5 py-2.5 rounded-full border border-[#D4AF5E]/60 bg-[#0D2E1F]/65 hover:bg-[#143D2B] text-[#F2EBDC] font-semibold text-xs sm:text-sm inline-flex items-center gap-2 transition-all cursor-pointer"
            >
              <span className="w-5 h-5 rounded-full bg-[#E3C167] text-[#0D2E1F] flex items-center justify-center shrink-0">
                <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
              </span>
              <span>Learn More</span>
            </button>
          </div>
        </div>
      </div>

      {/* CLEAN LIGHTWEIGHT MODAL WHEN CLICKING EITHER HERO CTA */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 border border-[#E5DEC9] shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#EAE5D9] pb-3">
              <h2 className="font-serif font-bold text-lg text-[#143D32]">
                {modalMode === 'PRACTICE' ? 'Begin Mindful Practice' : 'Ancient Wisdom of Yoga'}
              </h2>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="w-8 h-8 rounded-full bg-[#FAF8F5] hover:bg-[#EFE9DA] flex items-center justify-center text-[#143D32] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {modalMode === 'PRACTICE' ? (
              <p className="text-xs sm:text-sm text-charcoal leading-relaxed">
                Take three slow nasal breaths to settle your mind and align your posture. Your interactive Dosha &amp; disease-based Yoga practice steps are ready to customize here whenever you choose what to add next.
              </p>
            ) : (
              <p className="text-xs sm:text-sm text-charcoal leading-relaxed">
                Classical Yoga pairs mindful postures (Asana), breath regulation (Pranayama), and stillness (Dhyana) to improve flexibility, calm mental stress, and awaken balanced daily vitality (Prana).
              </p>
            )}

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="px-5 py-2 rounded-full bg-[#143D32] hover:bg-[#1B4B3D] text-[#F3C74D] font-bold text-xs cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
