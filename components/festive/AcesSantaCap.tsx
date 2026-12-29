'use client';

import React from 'react';

export interface AcesSantaCapProps {
  /** Wrap the letter 'A' of your ACES heading: <AcesSantaCap>A</AcesSantaCap> */
  children?: React.ReactNode;
  /** Fine-tune vertical position in em relative to heading font-size */
  topEm?: number;
  /** Fine-tune horizontal position in em relative to heading font-size */
  leftEm?: number;
  /** Width of the party hat SVG in em relative to heading font-size */
  widthEm?: number;
}

/**
 * Midnight-Gold New Year's Eve Cone Party Hat wrapper for the letter 'A' of ACES.
 * Matte obsidian-violet cone with diagonal brushed champagne-gold stripes,
 * scalloped gold brim, and a golden metallic pom-pom / mini star topper.
 * Calm & static at rest; strictly pointer-events: none on the SVG.
 */
export default function AcesSantaCap({
  children = 'A',
  topEm = -0.18,
  leftEm = -0.02,
  widthEm = 0.54,
}: AcesSantaCapProps) {
  return (
    <span
      className="aces-ny-hat-wrap"
      style={{ position: 'relative', display: 'inline-block', lineHeight: 'inherit', overflow: 'visible' }}
    >
      <style>{`
        .aces-ny-hat-svg {
          transform: rotate(-22deg);
          transition: transform 260ms ease;
        }
        .aces-ny-hat-wrap:hover .aces-ny-hat-svg {
          transform: rotate(-20deg);
        }
      `}</style>
      {children}
      <svg
        className="aces-ny-hat-svg"
        viewBox="0 0 100 94"
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: `${topEm}em`,
          left: `${leftEm}em`,
          width: `${widthEm}em`,
          height: 'auto',
          pointerEvents: 'none',
          overflow: 'visible',
          transformOrigin: '52% 84%',
          filter: 'drop-shadow(0 5px 8px rgba(4, 1, 14, 0.72))',
        }}
      >
        <defs>
          <linearGradient id="nyHatConeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1e1836" />
            <stop offset="52%" stopColor="#131024" />
            <stop offset="100%" stopColor="#0a0714" />
          </linearGradient>
          <linearGradient id="nyHatGoldStripe" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fbe285" />
            <stop offset="50%" stopColor="#f6d365" />
            <stop offset="100%" stopColor="#c98a1e" />
          </linearGradient>
          <linearGradient id="nyHatBrimGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#b47a16" />
            <stop offset="35%" stopColor="#f8df8a" />
            <stop offset="68%" stopColor="#d49b27" />
            <stop offset="100%" stopColor="#9f6a11" />
          </linearGradient>
          <radialGradient id="nyHatPomGrad" cx="35%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#fffbeb" />
            <stop offset="48%" stopColor="#f6d365" />
            <stop offset="100%" stopColor="#a66f14" />
          </radialGradient>
          <clipPath id="nyHatConeClip">
            <path d="M 50 15 L 81 74 Q 50 82 19 74 Z" />
          </clipPath>
        </defs>

        {/* Subtle dark cavity shadow at base so the top of 'A' tucks naturally under the hat */}
        <ellipse cx="50" cy="76" rx="31" ry="6.5" fill="rgba(4, 1, 14, 0.72)" />

        {/* Cone body */}
        <path
          d="M 50 15 L 81 74 Q 50 82 19 74 Z"
          fill="url(#nyHatConeGrad)"
          stroke="rgba(246, 211, 101, 0.42)"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />

        {/* Crisp diagonal brushed champagne-gold metallic stripes */}
        <g clipPath="url(#nyHatConeClip)">
          <path d="M 10 38 L 90 12 L 90 18 L 10 44 Z" fill="url(#nyHatGoldStripe)" opacity="0.9" />
          <path d="M 10 56 L 90 30 L 90 36.5 L 10 62.5 Z" fill="url(#nyHatGoldStripe)" opacity="0.88" />
          <path d="M 10 73 L 90 47 L 90 52.5 L 10 78.5 Z" fill="url(#nyHatGoldStripe)" opacity="0.85" />
          {/* Soft right-side cone shade for tactile 3D depth */}
          <path d="M 50 15 L 81 74 Q 68 78 55 78 Z" fill="rgba(6, 2, 16, 0.34)" />
        </g>

        {/* Thin scalloped metallic champagne-gold brim band */}
        <path
          d="M 16 74 Q 23 69.5 30 74 Q 37 69.5 44 74 Q 50 70 56 74 Q 63 69.5 70 74 Q 77 69.5 84 74 L 83 78.5 Q 50 85 17 78.5 Z"
          fill="url(#nyHatBrimGrad)"
          stroke="#7c4f0a"
          strokeWidth="0.6"
        />
        <path
          d="M 20 75.5 Q 50 81.5 80 75.5"
          fill="none"
          stroke="rgba(255, 251, 235, 0.65)"
          strokeWidth="0.9"
          strokeLinecap="round"
        />

        {/* Cute golden metallic pom-pom + tiny star highlight at cone tip */}
        <circle cx="50" cy="13" r="6.8" fill="url(#nyHatPomGrad)" />
        <circle
          cx="50"
          cy="13"
          r="7.4"
          fill="none"
          stroke="rgba(255, 251, 235, 0.5)"
          strokeWidth="1.2"
          strokeDasharray="2 2.4"
        />
        <path
          d="M 50 3.5 L 51.3 8.2 L 56 9.5 L 51.3 10.8 L 50 15.5 L 48.7 10.8 L 44 9.5 L 48.7 8.2 Z"
          fill="#fffbeb"
          opacity="0.92"
        />
      </svg>
    </span>
  );
}

export interface SnowLetterProps {
  /** Letter to decorate with a thin frosted winter snow cap */
  children: React.ReactNode;
  /** Optional tiny translucent icicle side */
  icicle?: 'left' | 'right';
  /** Fine-tune horizontal span matching Zen Dots letter shape */
  leftEm?: number;
  rightEm?: number;
  /** Top edge anchor from bottom of the 1em line box (Zen Dots top edge ~0.835em) */
  bottomEm?: number;
}

/**
 * Thin, crisp frosted winter snow ledge perched along the flat top edge of C, E, or S,
 * with optional tiny delicate translucent ice-blue/white icicle.
 * Strictly pointer-events: none and overflow: visible.
 */
export function SnowLetter({
  children,
  icicle,
  leftEm = 0.06,
  rightEm = 0.06,
  bottomEm = 0.815,
}: SnowLetterProps) {
  const gradId = icicle === 'right' ? 'acesSnowGradE' : icicle === 'left' ? 'acesSnowGradS' : 'acesSnowGradC';
  const icicleId = icicle === 'right' ? 'acesIcicleGradR' : 'acesIcicleGradL';

  return (
    <span style={{ position: 'relative', display: 'inline-block', lineHeight: 'inherit', overflow: 'visible' }}>
      {children}
      <svg
        viewBox="0 0 100 28"
        preserveAspectRatio="none"
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: `${leftEm}em`,
          right: `${rightEm}em`,
          bottom: `${bottomEm - 0.14}em`,
          height: '0.21em',
          width: 'auto',
          pointerEvents: 'none',
          overflow: 'visible',
          filter: 'drop-shadow(0 1px 2px rgba(4, 1, 14, 0.45))',
        }}
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f8fafc" stopOpacity="0.96" />
            <stop offset="65%" stopColor="#e2e8f0" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#cbd5e1" stopOpacity="0.78" />
          </linearGradient>
          <linearGradient id={icicleId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f8fafc" stopOpacity="0.88" />
            <stop offset="55%" stopColor="#bae6fd" stopOpacity="0.62" />
            <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0.18" />
          </linearGradient>
        </defs>

        {/* Organic thin frosted snow ledge hugging the top edge of the letter */}
        <path
          d="M 2 10 Q 8 2 22 4 Q 36 1 50 4.5 Q 66 1 80 4.5 Q 92 2.5 98 10 Q 93 13 84 11.5 Q 72 14.5 60 11.5 Q 46 14 34 11.2 Q 20 14 10 11.5 Q 4 13 2 10 Z"
          fill={`url(#${gradId})`}
        />
        <path
          d="M 10 5.5 Q 32 3 54 5.5 Q 74 3.5 90 6"
          fill="none"
          stroke="rgba(255, 255, 255, 0.85)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />

        {/* Delicate tiny translucent icicle hanging from top-right of E or top-left curve of S */}
        {icicle === 'right' && (
          <path
            d="M 85 11.2 L 88.2 11.2 L 86.7 27.5 Z"
            fill={`url(#${icicleId})`}
          />
        )}
        {icicle === 'left' && (
          <path
            d="M 19 11.5 L 22.0 11.5 L 20.5 25.5 Z"
            fill={`url(#${icicleId})`}
          />
        )}
      </svg>
    </span>
  );
}
