'use client';

import React, { useRef, useState } from 'react';

export interface ChristmasYearBadgeProps {
  /** Called whenever the user pulls & releases the starburst charm to toggle 2026 <-> 2027 */
  onYearChange?: (is2027: boolean) => void;
  /** Controlled override if desired */
  defaultIs2027?: boolean;
  /** z-index (default 30) */
  zIndex?: number;
}

const BASE_CORD_H = 14;
const MAX_PULL_PX = 58;
const TRIGGER_PX = 28;

/**
 * Sleek New Year's Eve Midnight Split-Flap Pull Capsule (2026 -> 2027).
 * - Matches the ACES obsidian + violet + champagne-gold aesthetic.
 * - Pull down the hanging 4-point starburst charm (✦) and release to flip to 2027 & trigger fireworks.
 */
export default function ChristmasYearBadge({
  onYearChange,
  defaultIs2027 = false,
  zIndex = 30,
}: ChristmasYearBadgeProps) {
  const [is2027, setIs2027] = useState(defaultIs2027);
  const [pullPx, setPullPx] = useState(0);
  const [isPulling, setIsPulling] = useState(false);
  const startY = useRef<number | null>(null);

  const flip = () => {
    setIs2027((prev) => {
      const next = !prev;
      onYearChange?.(next);
      return next;
    });
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    startY.current = e.clientY;
    setIsPulling(true);
    setPullPx(0);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (startY.current === null) return;
    const dy = Math.max(0, e.clientY - startY.current);
    setPullPx(MAX_PULL_PX * (1 - Math.exp(-dy / 46)));
  };

  const onPointerUp = () => {
    if (startY.current === null) return;
    const shouldFlip = pullPx >= TRIGGER_PX;
    startY.current = null;
    setIsPulling(false);
    setPullPx(0);
    if (shouldFlip) flip();
  };

  const isReady = pullPx >= TRIGGER_PX;

  return (
    <aside
      className="aces-year-badge"
      aria-label="New Year 2026 to 2027 split-flap capsule"
      style={{
        position: 'fixed',
        top: 0,
        right: 'clamp(14px, 2.5vw, 34px)',
        zIndex,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        transformOrigin: 'top center',
        animation: 'acesBadgeSway 6.8s ease-in-out infinite',
        userSelect: 'none',
      }}
    >
      <style>{`
        @keyframes acesBadgeSway {
          0%, 100% { transform: rotate(-0.85deg); }
          50% { transform: rotate(0.85deg); }
        }
        @media (max-width: 640px) {
          .aces-year-badge { top: 56px !important; right: 4px !important; scale: 0.64; transform-origin: top right; }
          .aces-year-cord { height: 18px !important; }
        }
      `}</style>

      {/* Thin metallic champagne-gold chain/wire */}
      <div
        className="aces-year-cord"
        style={{
          width: 1.5,
          height: 52,
          borderRadius: 1,
          background: 'linear-gradient(180deg, #fde047 0%, #b45309 50%, #fef08a 100%)',
          boxShadow: '0 0 8px rgba(253, 224, 71, 0.35)',
        }}
      />

      {/* Minimal brushed champagne-gold Art-Deco collar + tiny glowing 4-point star */}
      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          marginTop: -1,
          zIndex: 4,
        }}
      >
        <svg
          viewBox="0 0 16 16"
          fill="#fef08a"
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: -11,
            width: 12,
            height: 12,
            filter: 'drop-shadow(0 0 6px rgba(253, 224, 71, 0.85))',
            pointerEvents: 'none',
          }}
        >
          <path d="M8 0.5 L9.5 6.5 L15.5 8 L9.5 9.5 L8 15.5 L6.5 9.5 L0.5 8 L6.5 6.5 Z" />
        </svg>

        {/* Stepped Art-Deco gold collar */}
        <div
          style={{
            width: 18,
            height: 3,
            borderRadius: '2px 2px 0 0',
            background: 'linear-gradient(90deg, #92400e 0%, #fef08a 48%, #b45309 100%)',
          }}
        />
        <div
          style={{
            width: 30,
            height: 8,
            borderRadius: '3px 3px 2px 2px',
            background: 'linear-gradient(90deg, #78350f 0%, #fde68a 38%, #d4a34a 65%, #78350f 100%)',
            border: '1px solid rgba(254, 240, 138, 0.55)',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.5)',
          }}
        />
      </div>

      {/* Sleek Frosted Midnight-Obsidian Glass Capsule */}
      <div
        style={{
          position: 'relative',
          width: 64,
          padding: '10px 9px 11px',
          marginTop: -1,
          borderRadius: 28,
          background:
            'linear-gradient(180deg, rgba(16, 12, 34, 0.92) 0%, rgba(26, 18, 50, 0.94) 100%)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          border: '1.2px solid rgba(253, 224, 71, 0.65)',
          boxShadow:
            '0 14px 34px rgba(0, 0, 0, 0.72), 0 0 22px rgba(167, 139, 250, 0.16), 0 0 14px rgba(253, 224, 71, 0.14), inset 0 1px 0 rgba(255, 250, 230, 0.15)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 6,
          transform: `translateY(${(pullPx * 0.14).toFixed(1)}px)`,
          transition: isPulling ? 'none' : 'transform 0.4s cubic-bezier(0.34,1.56,0.64,1)',
        }}
      >
        {['2', '0', '2'].map((digit, i) => (
          <div
            key={i}
            style={{
              position: 'relative',
              width: 44,
              height: 40,
              borderRadius: 9,
              background: '#0b0917',
              border: '1px solid rgba(253, 224, 71, 0.28)',
              boxShadow: 'inset 0 1px 2px rgba(0, 0, 0, 0.65)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: '"Inter", system-ui, -apple-system, sans-serif',
              fontVariantNumeric: 'tabular-nums',
              fontSize: 23,
              fontWeight: 700,
              color: '#fef08a',
              overflow: 'hidden',
            }}
          >
            {/* Split-flap hairline horizontal divider */}
            <span
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: '50%',
                height: 1,
                background: 'rgba(255, 255, 255, 0.08)',
                pointerEvents: 'none',
              }}
            />
            {digit}
          </div>
        ))}

        {/* 3D Mechanical Split-Flap Tile: 6 -> 7 */}
        <div
          style={{
            width: 44,
            height: 40,
            borderRadius: 9,
            background: '#0b0917',
            border: `1px solid ${is2027 ? '#fde047' : 'rgba(253, 224, 71, 0.28)'}`,
            boxShadow: is2027
              ? '0 0 16px rgba(253, 224, 71, 0.4), inset 0 0 10px rgba(253, 224, 71, 0.16)'
              : 'inset 0 1px 2px rgba(0, 0, 0, 0.65)',
            perspective: 260,
            overflow: 'hidden',
            transition: 'border-color 0.35s ease, box-shadow 0.35s ease',
          }}
        >
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: '100%',
              transformStyle: 'preserve-3d',
              transition: 'transform 0.85s cubic-bezier(0.22, 1, 0.36, 1)',
              transform: is2027 ? 'rotateX(-180deg)' : 'rotateX(0deg)',
            }}
          >
            {/* Front Face: 6 */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backfaceVisibility: 'hidden',
                background: '#0b0917',
                fontFamily: '"Inter", system-ui, -apple-system, sans-serif',
                fontVariantNumeric: 'tabular-nums',
                fontSize: 23,
                fontWeight: 700,
                color: '#fef08a',
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: '50%',
                  height: 1,
                  background: 'rgba(255, 255, 255, 0.08)',
                  pointerEvents: 'none',
                }}
              />
              6
            </div>

            {/* Back Face: 7 */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backfaceVisibility: 'hidden',
                transform: 'rotateX(180deg)',
                background:
                  'radial-gradient(circle at 50% 50%, rgba(253, 224, 71, 0.24) 0%, rgba(20, 15, 42, 0.96) 72%)',
                fontFamily: '"Inter", system-ui, -apple-system, sans-serif',
                fontVariantNumeric: 'tabular-nums',
                fontSize: 23,
                fontWeight: 700,
                color: '#fffbeb',
                textShadow: '0 0 10px rgba(253, 224, 71, 0.55)',
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: '50%',
                  height: 1,
                  background: 'rgba(255, 255, 255, 0.1)',
                  pointerEvents: 'none',
                }}
              />
              7
            </div>
          </div>
        </div>
      </div>

      {/* Pull-Down & Release Champagne-Gold 4-Point Starburst Charm (✦) */}
      <div
        role="button"
        tabIndex={0}
        aria-label="Pull down and release starburst charm to switch 2026 to 2027"
        title="Pull charm down & release to flip 2026 → 2027"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            flip();
          }
        }}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: '0 12px 14px',
          cursor: isPulling ? 'grabbing' : 'grab',
          touchAction: 'none',
        }}
      >
        <div
          style={{
            width: 1.5,
            height: BASE_CORD_H + pullPx,
            borderRadius: 1,
            background: 'linear-gradient(180deg, #fef08a 0%, #b45309 60%, #fde047 100%)',
            transition: isPulling ? 'none' : 'height 0.42s cubic-bezier(0.34,1.56,0.64,1)',
          }}
        />
        <svg
          viewBox="0 0 24 24"
          fill="#fef08a"
          aria-hidden="true"
          style={{
            width: 20,
            height: 20,
            marginTop: -2,
            transform: isReady ? 'scale(1.28) rotate(22deg)' : 'scale(1)',
            filter: isReady
              ? 'drop-shadow(0 0 14px rgba(254, 240, 138, 1))'
              : 'drop-shadow(0 0 8px rgba(253, 224, 71, 0.72))',
            transition: 'transform 0.18s ease, filter 0.18s ease',
          }}
        >
          <path d="M12 1 L14.4 9.6 L23 12 L14.4 14.4 L12 23 L9.6 14.4 L1 12 L9.6 9.6 Z" />
        </svg>
        <span
          style={{
            marginTop: 5,
            fontSize: 9,
            fontWeight: 600,
            letterSpacing: '0.2em',
            textTransform: is2027 && !isReady ? 'none' : 'uppercase',
            color: isReady || is2027 ? '#fef08a' : 'rgba(253, 230, 138, 0.72)',
            whiteSpace: 'nowrap',
          }}
        >
          {isReady ? 'RELEASE' : is2027 ? 'Yayyyyy!!!' : 'PULL ↓'}
        </span>
      </div>
    </aside>
  );
}
