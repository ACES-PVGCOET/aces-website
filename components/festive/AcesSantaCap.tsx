'use client';

import React from 'react';

export interface AcesSantaCapProps {
  /** Wrap the letter 'A' of your ACES heading: <AcesSantaCap>A</AcesSantaCap>CES */
  children?: React.ReactNode;
  /** Fine-tune vertical overlap in em (default -0.44) so the top of 'A' sits inside the cap */
  topEm?: number;
  /** Fine-tune horizontal offset in em (default -0.18) */
  leftEm?: number;
  /** Width of the cap in em relative to the heading font-size (default 0.92) */
  widthEm?: number;
}

/**
 * Sleek Pointed Satin-Crimson Santa Cap wrapper for the letter 'A' of ACES.
 * Example:
 *   <h1 className="text-7xl font-bold">
 *     <AcesSantaCap>A</AcesSantaCap>CES
 *   </h1>
 */
export default function AcesSantaCap({
  children = 'A',
  topEm = -0.44,
  leftEm = -0.18,
  widthEm = 0.92,
}: AcesSantaCapProps) {
  return (
    <span style={{ position: 'relative', display: 'inline-block', lineHeight: 'inherit' }}>
      {children}
      <svg
        viewBox="-96 -86 156 112"
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: `${topEm}em`,
          left: `${leftEm}em`,
          width: `${widthEm}em`,
          height: 'auto',
          pointerEvents: 'none',
          overflow: 'visible',
          transform: 'rotate(-9deg)',
          transformOrigin: '60% 78%',
          filter: 'drop-shadow(0 6px 8px rgba(6, 2, 16, 0.72))',
        }}
      >
        <defs>
          <linearGradient id="acesCapVelvet" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#e11d38" />
            <stop offset="35%" stopColor="#be122c" />
            <stop offset="72%" stopColor="#880d22" />
            <stop offset="100%" stopColor="#4c0716" />
          </linearGradient>
          <linearGradient id="acesCapCuff" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="55%" stopColor="#ede9f7" />
            <stop offset="100%" stopColor="#b8add0" />
          </linearGradient>
          <radialGradient id="acesCapPom" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="62%" stopColor="#efebf8" />
            <stop offset="100%" stopColor="#b6abd0" />
          </radialGradient>
        </defs>

        {/* Dark cavity behind fur cuff so top of 'A' looks tucked inside */}
        <ellipse cx="1" cy="3" rx="44" ry="10" fill="#1b0208" />

        {/* Sleek pointed velvet crown folding smoothly down-left */}
        <path
          d="M 45 -1 C 42 -32, 18 -68, -14 -74 C -48 -80, -76 -34, -82 8 C -64 12, -52 -26, -30 -34 C -38 -22, -43 -10, -44 0 Q 0 -7, 45 -1 Z"
          fill="url(#acesCapVelvet)"
        />
        {/* Natural velvet fold shadow */}
        <path
          d="M -42 -16 Q -24 -48, 4 -44 Q -18 -32, -30 -14 Z"
          fill="rgba(38, 2, 12, 0.55)"
        />
        {/* Subtle lavender ACES rim highlight */}
        <path
          d="M 16 -60 Q 40 -34, 44 -2"
          fill="none"
          stroke="rgba(205, 168, 255, 0.35)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {/* Sculpted plush white fur cuff */}
        <path
          d="M -47 5 C -51 -6, -34 -13, 0 -13 C 34 -13, 51 -6, 48 5 C 45 14, 24 13, 0 12 C -24 13, -44 14, -47 5 Z"
          fill="url(#acesCapCuff)"
        />
        <path
          d="M -41 -4 Q 0 -11, 41 -4"
          fill="none"
          stroke="rgba(255, 255, 255, 0.75)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        {/* Fluffy white pom-pom */}
        <circle cx="-82" cy="8" r="12.2" fill="url(#acesCapPom)" />
        <circle
          cx="-82"
          cy="8"
          r="12.8"
          fill="none"
          stroke="rgba(255, 255, 255, 0.45)"
          strokeWidth="2"
          strokeDasharray="2.5 3"
        />
      </svg>
    </span>
  );
}
