'use client';

import React, { useEffect, useRef, useState } from 'react';

export interface BottomSnowmanProps {
  /** Called when user clicks the snowman or clock to trigger 5s rich crystal snowfall */
  onTriggerSnow?: () => void;
  /** Called once when the IST countdown reaches 2027-01-01 00:00:00+05:30 */
  onMidnightReached?: () => void;
  /** Called when user clicks the clock/snowman after midnight to replay party poppers */
  onReplayPoppers?: () => void;
  /** z-index (default 15) */
  zIndex?: number;
}

const TARGET_MS = new Date('2027-01-01T00:00:00+05:30').getTime();

interface TimeLeft {
  d: string;
  h: string;
  m: string;
  s: string;
  reached: boolean;
}

function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

function computeTimeLeft(targetMs: number): TimeLeft {
  const diff = targetMs - Date.now();
  if (diff <= 0) {
    return { d: '00', h: '00', m: '00', s: '00', reached: true };
  }
  const totalSec = Math.floor(diff / 1000);
  const d = Math.floor(totalSec / 86400);
  const h = Math.floor((totalSec % 86400) / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return { d: pad2(d), h: pad2(h), m: pad2(m), s: pad2(s), reached: false };
}

/**
 * Snowy Midnight Countdown Clock to 2027 (IST) with a calm, cute mini snowman
 * perched neatly on top of the frosted clock, nestled into a bottom-left snowy mound.
 *
 * - Renders `--` on SSR / initial mount for zero hydration mismatches.
 * - Clicking the snowman or clock triggers 5s rich crystal snowfall via `onTriggerSnow`.
 * - Fires `onMidnightReached` once automatically when IST reaches 2027-01-01 00:00:00.
 */
export default function BottomSnowman({
  onTriggerSnow,
  onMidnightReached,
  onReplayPoppers,
  zIndex = 15,
}: BottomSnowmanProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);
  const midnightFiredRef = useRef(false);
  const midnightCbRef = useRef(onMidnightReached);
  midnightCbRef.current = onMidnightReached;

  useEffect(() => {
    const isTestMidnight =
      process.env.NODE_ENV === 'development' &&
      new URLSearchParams(window.location.search).get('testMidnight') === '1';
    const targetMs = isTestMidnight ? Date.now() + 3200 : TARGET_MS;

    const tick = () => {
      const next = computeTimeLeft(targetMs);
      setTimeLeft(next);
      if (next.reached && !midnightFiredRef.current) {
        midnightFiredRef.current = true;
        midnightCbRef.current?.();
      }
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const slots: Array<{ value: string; unit: string }> = [
    { value: timeLeft ? timeLeft.d : '--', unit: 'D' },
    { value: timeLeft ? timeLeft.h : '--', unit: 'H' },
    { value: timeLeft ? timeLeft.m : '--', unit: 'M' },
    { value: timeLeft ? timeLeft.s : '--', unit: 'S' },
  ];

  const handleClick = () => {
    onTriggerSnow?.();
    if (timeLeft?.reached) {
      onReplayPoppers?.();
    }
  };

  return (
    <div
      className="aces-snow-diorama"
      style={{
        position: 'fixed',
        bottom: 16,
        left: 20,
        width: 238,
        zIndex,
        pointerEvents: 'none',
        userSelect: 'none',
      }}
    >
      <style>{`
        @media (max-width: 639px) {
          .aces-snow-diorama {
            bottom: 12px !important;
            left: 10px !important;
            transform: scale(0.76);
            transform-origin: bottom left;
          }
        }
      `}</style>

      {/* Frosted snowy mound base sweeping softly behind/under the diorama (non-blocking) */}
      <svg
        viewBox="0 0 320 68"
        fill="none"
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: -24,
          bottom: -18,
          width: 300,
          height: 64,
          pointerEvents: 'none',
          zIndex: 0,
        }}
      >
        <defs>
          <linearGradient id="acesClockMoundGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#eef2ff" stopOpacity="0.92" />
            <stop offset="55%" stopColor="#cbd5e1" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#64748b" stopOpacity="0.78" />
          </linearGradient>
        </defs>
        <path
          d="M 0 68 L 0 36 Q 82 14, 174 28 Q 252 38, 320 68 Z"
          fill="url(#acesClockMoundGrad)"
        />
        <path
          d="M 10 38 Q 92 18, 182 32"
          stroke="rgba(255, 255, 255, 0.72)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>

      {/* Clickable compact diorama (snowman + frosted IST countdown clock) */}
      <div
        role="button"
        tabIndex={0}
        onClick={handleClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleClick();
          }
        }}
        aria-label="Countdown to 2027 IST — click for snowfall"
        title="Click for 5s snowfall"
        className="relative z-10 cursor-pointer pointer-events-auto focus:outline-none focus-visible:ring-1 focus-visible:ring-amber-300/70 rounded-2xl"
      >
        {/* Cute, calm mini snowman perched snugly on the upper-right top edge of the clock */}
        <svg
          viewBox="0 0 96 104"
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: -54,
            right: 12,
            width: 58,
            height: 62,
            pointerEvents: 'none',
            zIndex: 20,
            filter: 'drop-shadow(0 4px 6px rgba(6, 2, 16, 0.58))',
          }}
        >
          <defs>
            <radialGradient id="miniSmBall" cx="35%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="68%" stopColor="#eef2ff" />
              <stop offset="100%" stopColor="#c4b5fd" />
            </radialGradient>
          </defs>

          {/* Twig arms */}
          <g stroke="#78350f" strokeWidth="2.8" strokeLinecap="round">
            <path d="M 31 66 L 14 55 M 20 59 L 15 50" />
            <path d="M 65 66 L 82 55 M 76 59 L 81 50" />
          </g>

          {/* Bottom snowball nestled into the drift */}
          <circle cx="48" cy="79" r="21" fill="url(#miniSmBall)" />

          {/* Coal buttons */}
          <circle cx="49" cy="72" r="2.2" fill="#1e1b4b" />
          <circle cx="49" cy="80" r="2.2" fill="#1e1b4b" />
          <circle cx="49" cy="88" r="2.1" fill="#1e1b4b" />

          {/* Head snowball */}
          <circle cx="48" cy="48" r="16" fill="url(#miniSmBall)" />

          {/* Red & gold knitted scarf */}
          <rect x="33" y="57.5" width="30" height="7" rx="3.5" fill="#dc2626" />
          <rect x="37" y="60.1" width="22" height="1.8" fill="#fbbf24" />
          <path d="M 55 62.5 Q 63 69, 61 78 L 55.5 77 Q 57 69, 51 62.5 Z" fill="#b91c1c" />

          {/* Rosy cheeks */}
          <ellipse cx="40.5" cy="50.5" rx="3.1" ry="1.9" fill="rgba(251, 113, 133, 0.55)" />
          <ellipse cx="56" cy="50.5" rx="3.1" ry="1.9" fill="rgba(251, 113, 133, 0.55)" />

          {/* Still coal eyes */}
          <circle cx="42.5" cy="45.5" r="2.1" fill="#0f172a" />
          <circle cx="53.5" cy="45.5" r="2.1" fill="#0f172a" />

          {/* Carrot nose */}
          <path d="M 48 47.5 L 59 50 L 48 51.8 Z" fill="#f97316" />

          {/* Gentle coal smile */}
          <g fill="#1e1b4b">
            <circle cx="42.8" cy="53.6" r="1.05" />
            <circle cx="45.6" cy="54.8" r="1.05" />
            <circle cx="48.5" cy="55.0" r="1.05" />
            <circle cx="51.4" cy="54.7" r="1.05" />
            <circle cx="54.0" cy="53.5" r="1.05" />
          </g>

          {/* Mini top hat */}
          <g transform="translate(48, 33) rotate(-8)">
            <rect x="-15" y="-2.5" width="30" height="4.6" rx="2.3" fill="#1e1b4b" />
            <rect x="-10" y="-17.5" width="20" height="16" rx="2.6" fill="#1e1b4b" />
            <rect x="-10" y="-6.8" width="20" height="3.8" fill="#dc2626" />
            <rect x="-10" y="-4.1" width="20" height="1.1" fill="#fbbf24" />
          </g>
        </svg>

        {/* Subtle frosted snow drift resting along the top edge of the clock box */}
        <svg
          viewBox="0 0 238 14"
          fill="none"
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: -5,
            left: 10,
            right: 10,
            width: 218,
            height: 14,
            pointerEvents: 'none',
            zIndex: 22,
          }}
        >
          <path
            d="M 2 9 Q 24 2, 54 6 Q 82 2, 114 7 Q 148 1, 184 3 Q 214 1, 236 9 Q 218 12, 194 10 Q 162 13, 128 10 Q 92 12, 58 10 Q 26 12, 2 9 Z"
            fill="rgba(241, 245, 249, 0.94)"
          />
          <path
            d="M 14 7 Q 64 3, 124 7 Q 176 2, 224 7"
            stroke="rgba(255, 255, 255, 0.8)"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>

        {/* Sleek matte obsidian-violet & brushed champagne-gold glass desk timer */}
        <div
          className="relative z-10 rounded-2xl bg-[#0d0a1a]/90 backdrop-blur-md px-3.5 pt-3.5 pb-3 font-sans"
          style={{
            border: '1px solid rgba(250, 204, 21, 0.42)',
            boxShadow:
              '0 12px 28px rgba(0, 0, 0, 0.65), 0 0 20px rgba(167, 139, 250, 0.08), inset 0 1px 0 rgba(255, 250, 230, 0.14)',
          }}
        >
          {/* Top micro-label */}
          <div className="flex items-center gap-1.5 mb-2">
            <span
              className="w-1.5 h-1.5 rounded-full bg-amber-300 shadow-[0_0_6px_rgba(253,224,71,0.85)] shrink-0"
              aria-hidden="true"
            />
            <span className="text-[8.5px] font-semibold uppercase tracking-[0.22em] text-[#fde68a] whitespace-nowrap">
              {timeLeft?.reached ? 'Happy New Year 2027' : 'Countdown to 2027'}
            </span>
          </div>

          {/* Readout — stays at 00 : 00 : 00 : 00 with celebratory gold glow once midnight passes */}
          <div className="flex items-center justify-between gap-1">
            {slots.map((slot, idx) => (
              <React.Fragment key={slot.unit}>
                <div className="flex flex-col items-center flex-1 min-w-0">
                  <div
                    className={`relative w-full h-[34px] rounded-lg bg-[#070511] flex items-center justify-center overflow-hidden ${
                      timeLeft?.reached ? 'border border-amber-300/60' : 'border border-amber-200/20'
                    }`}
                    style={{
                      boxShadow: timeLeft?.reached
                        ? '0 0 12px rgba(250, 204, 21, 0.25), inset 0 1px 2px rgba(0,0,0,0.72)'
                        : 'inset 0 1px 2px rgba(0,0,0,0.72)',
                    }}
                  >
                    {/* Split-flap hairline across center */}
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 top-1/2 h-[1px] bg-white/[0.08] pointer-events-none"
                    />
                    <span
                      className="text-[16px] font-bold leading-none tabular-nums text-[#fef08a]"
                      style={
                        timeLeft?.reached
                          ? { textShadow: '0 0 10px rgba(250, 204, 21, 0.55)' }
                          : undefined
                      }
                    >
                      {slot.value}
                    </span>
                  </div>
                  <span className="mt-1 text-[8px] font-medium uppercase tracking-[0.16em] text-amber-200/60">
                    {slot.unit}
                  </span>
                </div>
                {idx < slots.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="pb-3.5 text-[14px] font-bold text-amber-300/60 leading-none select-none"
                  >
                    :
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
