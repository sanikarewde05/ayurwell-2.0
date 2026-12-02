import React from 'react';

/**
 * BotanicalBackground Component
 * Renders the tranquil Ayurvedic organic background decorations:
 * 1. Bottom-left delicate watercolor foliage sprig (starts next to sidebar)
 * 2. Top-right delicate foliage hanging sprig
 * 3. Bottom flowing organic landscape curves (multi-layered pastel green waves)
 * Matches the user's reference mockup and media_1796042218822_9a7329de.jpg exactly.
 */
export const BotanicalBackground: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none fixed inset-0 overflow-hidden z-0 print:hidden"
    >
      {/* ========================================================================= */}
      {/* 1. TOP RIGHT CORNER: WATERCOLOR BOTANICAL BRANCH HANGING DOWN */}
      {/* ========================================================================= */}
      <div className="absolute -top-3 -right-3 w-40 sm:w-52 md:w-64 lg:w-72 h-auto opacity-75 md:opacity-85 transition-opacity duration-700">
        <svg
          viewBox="0 0 280 260"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full drop-shadow-xs transform rotate-3"
        >
          <defs>
            <linearGradient id="leafGradTR1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#86BC94" stopOpacity="0.9" />
              <stop offset="60%" stopColor="#4A805B" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#2E5C3C" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="leafGradTR2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#9ECCAA" stopOpacity="0.9" />
              <stop offset="70%" stopColor="#5C936E" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#356644" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="leafGradTR3" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#B3DCBD" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#6DA47F" stopOpacity="0.9" />
            </linearGradient>
            <linearGradient id="stemGradTR" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#255234" />
              <stop offset="100%" stopColor="#4E845F" />
            </linearGradient>
          </defs>

          {/* Main Stem curving down from top-right */}
          <path
            d="M280,0 C240,40 180,90 120,150 C80,190 40,225 10,250"
            stroke="url(#stemGradTR)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* Leaf 1 (Top-most) */}
          <g>
            <path
              d="M240,30 C200,20 160,35 140,65 C165,80 205,75 235,50 Z"
              fill="url(#leafGradTR1)"
            />
            <path
              d="M240,30 C205,45 170,55 140,65"
              stroke="#255234"
              strokeWidth="1.2"
              strokeLinecap="round"
              opacity="0.6"
            />
          </g>

          {/* Leaf 2 */}
          <g>
            <path
              d="M210,65 C185,95 190,135 220,155 C240,125 240,85 210,65 Z"
              fill="url(#leafGradTR2)"
            />
            <path
              d="M210,65 C215,95 218,125 220,155"
              stroke="#255234"
              strokeWidth="1.2"
              strokeLinecap="round"
              opacity="0.5"
            />
          </g>

          {/* Leaf 3 */}
          <g>
            <path
              d="M165,105 C125,95 90,115 75,145 C105,160 145,150 165,120 Z"
              fill="url(#leafGradTR1)"
            />
            <path
              d="M165,105 C135,120 105,135 75,145"
              stroke="#255234"
              strokeWidth="1.2"
              strokeLinecap="round"
              opacity="0.6"
            />
          </g>

          {/* Leaf 4 */}
          <g>
            <path
              d="M130,140 C110,175 120,210 150,225 C165,195 160,160 130,140 Z"
              fill="url(#leafGradTR3)"
            />
            <path
              d="M130,140 C138,170 142,200 150,225"
              stroke="#255234"
              strokeWidth="1.2"
              strokeLinecap="round"
              opacity="0.5"
            />
          </g>

          {/* Leaf 5 */}
          <g>
            <path
              d="M75,195 C45,190 20,210 5,235 C30,248 60,235 75,205 Z"
              fill="url(#leafGradTR2)"
            />
            <path
              d="M75,195 C50,210 25,225 5,235"
              stroke="#255234"
              strokeWidth="1"
              strokeLinecap="round"
              opacity="0.5"
            />
          </g>

          {/* Terminal Leaf */}
          <g>
            <path
              d="M40,225 C25,240 10,252 0,260 C15,258 35,250 50,238 Z"
              fill="url(#leafGradTR1)"
            />
          </g>
        </svg>
      </div>

      {/* ========================================================================= */}
      {/* 2. BOTTOM LEFT: BOTANICAL FOLIAGE BRANCH POINTING INWARD */}
      {/* Offset past sidebar on desktop (left-0 md:left-64) */}
      {/* Matches user's screenshot media_1796042218822_9a7329de.jpg exactly */}
      {/* ========================================================================= */}
      <div className="absolute bottom-6 sm:bottom-10 md:bottom-12 left-0 md:left-64 w-32 sm:w-44 md:w-56 lg:w-64 h-auto opacity-80 md:opacity-90 transition-all duration-700">
        <svg
          viewBox="0 0 260 220"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full drop-shadow-xs"
        >
          <defs>
            <linearGradient id="leafGradBL1" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#316343" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#548C67" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#8BBF99" stopOpacity="0.9" />
            </linearGradient>
            <linearGradient id="leafGradBL2" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3B704F" stopOpacity="0.95" />
              <stop offset="60%" stopColor="#679F7A" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#9DCEA9" stopOpacity="0.9" />
            </linearGradient>
            <linearGradient id="leafGradBL3" x1="30%" y1="100%" x2="70%" y2="0%">
              <stop offset="0%" stopColor="#255234" stopOpacity="0.95" />
              <stop offset="60%" stopColor="#4E845F" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#7EBA90" stopOpacity="0.85" />
            </linearGradient>
            <linearGradient id="stemGradBL" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#1E472D" />
              <stop offset="100%" stopColor="#4B805C" />
            </linearGradient>
          </defs>

          {/* Main Stem originating from left border curving up and inward */}
          <path
            d="M0,175 C45,165 95,145 145,110 C185,80 220,45 245,15"
            stroke="url(#stemGradBL)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* Leaf 1 (Lower Left) */}
          <g>
            <path
              d="M40,165 C65,135 105,130 135,145 C115,175 75,185 40,165 Z"
              fill="url(#leafGradBL1)"
            />
            <path
              d="M40,165 C70,155 105,150 135,145"
              stroke="#1E472D"
              strokeWidth="1.2"
              strokeLinecap="round"
              opacity="0.55"
            />
          </g>

          {/* Leaf 2 (Upper Left) */}
          <g>
            <path
              d="M65,150 C75,115 110,95 145,105 C140,140 105,160 65,150 Z"
              fill="url(#leafGradBL2)"
            />
            <path
              d="M65,150 C90,135 120,120 145,105"
              stroke="#1E472D"
              strokeWidth="1.2"
              strokeLinecap="round"
              opacity="0.55"
            />
          </g>

          {/* Leaf 3 (Middle Right) */}
          <g>
            <path
              d="M125,120 C155,95 195,95 220,115 C200,140 160,145 125,120 Z"
              fill="url(#leafGradBL1)"
            />
            <path
              d="M125,120 C155,115 190,115 220,115"
              stroke="#1E472D"
              strokeWidth="1.2"
              strokeLinecap="round"
              opacity="0.55"
            />
          </g>

          {/* Leaf 4 (Middle Upper) */}
          <g>
            <path
              d="M140,110 C155,75 190,60 225,75 C215,105 180,125 140,110 Z"
              fill="url(#leafGradBL3)"
            />
            <path
              d="M140,110 C165,95 195,85 225,75"
              stroke="#1E472D"
              strokeWidth="1.2"
              strokeLinecap="round"
              opacity="0.55"
            />
          </g>

          {/* Leaf 5 (Near Tip) */}
          <g>
            <path
              d="M195,65 C220,40 250,45 260,60 C250,80 220,85 195,65 Z"
              fill="url(#leafGradBL2)"
            />
            <path
              d="M195,65 C220,60 245,60 260,60"
              stroke="#1E472D"
              strokeWidth="1"
              strokeLinecap="round"
              opacity="0.5"
            />
          </g>

          {/* Terminal Leaf (Tip) */}
          <g>
            <path
              d="M230,30 C245,15 258,5 265,0 C262,15 252,30 240,42 Z"
              fill="url(#leafGradBL1)"
            />
          </g>
        </svg>
      </div>

      {/* ========================================================================= */}
      {/* 3. BOTTOM FLOWING ORGANIC LANDSCAPE CURVES (MULTI-LAYERED PASTEL WAVES) */}
      {/* Spans across bottom starting next to sidebar (left-0 md:left-64) */}
      {/* Rising smoothly on the right side behind Ask AyurWell */}
      {/* Matches user's screenshot media_1796042218822_9a7329de.jpg exactly */}
      {/* ========================================================================= */}
      <div className="absolute bottom-0 left-0 md:left-64 right-0 w-auto h-24 sm:h-28 md:h-36 overflow-hidden leading-none pointer-events-none">
        <svg
          viewBox="0 0 1440 180"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          className="w-full h-full"
        >
          <defs>
            {/* Back Wave Gradient */}
            <linearGradient id="waveGradBack" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#E2F0E5" stopOpacity="0.45" />
              <stop offset="30%" stopColor="#EAF5ED" stopOpacity="0.55" />
              <stop offset="65%" stopColor="#D5ECDC" stopOpacity="0.65" />
              <stop offset="85%" stopColor="#C4E4CE" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#B3DCBE" stopOpacity="0.9" />
            </linearGradient>

            {/* Front Wave Gradient */}
            <linearGradient id="waveGradFront" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#EDF6EF" stopOpacity="0.6" />
              <stop offset="35%" stopColor="#E3F2E7" stopOpacity="0.5" />
              <stop offset="70%" stopColor="#CEE9D5" stopOpacity="0.75" />
              <stop offset="90%" stopColor="#B9E1C2" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#A8D9B3" stopOpacity="0.95" />
            </linearGradient>

            {/* Subtle Highlight Ridge */}
            <linearGradient id="waveRidge" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#9ECDA8" stopOpacity="0.15" />
              <stop offset="50%" stopColor="#7EBA90" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#5B9D70" stopOpacity="0.5" />
            </linearGradient>
          </defs>

          {/* Layer 1: Back Wave (Gentle dip in center, graceful rise on right behind assistant) */}
          <path
            d="M0,120 C240,135 520,150 820,125 C1080,105 1260,65 1440,25 L1440,180 L0,180 Z"
            fill="url(#waveGradBack)"
          />

          {/* Layer 2: Subtle Ridge line along back wave */}
          <path
            d="M0,120 C240,135 520,150 820,125 C1080,105 1260,65 1440,25"
            stroke="url(#waveRidge)"
            strokeWidth="1.5"
            fill="none"
          />

          {/* Layer 3: Front Wave (Soft organic curve undulating to the right) */}
          <path
            d="M0,145 C280,130 600,142 900,128 C1150,115 1320,80 1440,48 L1440,180 L0,180 Z"
            fill="url(#waveGradFront)"
          />
        </svg>
      </div>
    </div>
  );
};
