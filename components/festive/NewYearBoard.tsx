'use client';

import React, { useState } from 'react';

const BARCODE_BARS: Array<[number, number]> = [
  [0, 2], [4, 1], [7, 2.5], [11.5, 1], [14, 1.5], [17.5, 3],
  [22.5, 1], [25, 2], [29, 1], [32, 2.5], [36.5, 1.5], [40, 1],
  [43, 3], [48, 1], [50.5, 2], [54.5, 1], [57, 1.5], [60.5, 2.5],
];

/**
 * Tactile, physical Embossed Gold-Foil Event Pass — ACES × 2027.
 * - Left (~68%): Matte obsidian-violet card with faint micro dot-grid & crisp metadata.
 * - Right (~32%): Brushed champagne-gold foil stub stamped with dark obsidian ink "2027",
 *   "YEAR 10", and a crisp barcode SVG.
 * - Real transparent semicircular cutout notches via CSS mask at the tear-line.
 * - Subtle ±4deg 3D tilt and one-shot metallic foil glint on hover; zero idle animation.
 */
export default function NewYearBoard() {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [hovered, setHovered] = useState(false);

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width; // 0..1
    const py = (e.clientY - rect.top) / rect.height; // 0..1
    const ry = (px - 0.5) * 8; // -4deg .. +4deg
    const rx = (0.5 - py) * 8; // -4deg .. +4deg
    setTilt({ rx, ry });
  };

  const onMouseLeave = () => {
    setHovered(false);
    setTilt({ rx: 0, ry: 0 });
  };

  return (
    <div
      className="relative inline-block w-full max-w-[335px] select-none font-sans"
      aria-label="ACES PVGCOET Happy New Year 2027 Event Pass"
    >
      {/* Two clean thin vertical brushed-gold hanging threads */}
      <div className="relative w-full h-[18px] pointer-events-none" aria-hidden="true">
        <span
          className="absolute top-0 bottom-0 left-[18%] -translate-x-1/2 w-[1px]"
          style={{
            background:
              'linear-gradient(180deg, rgba(212,155,39,0.22) 0%, rgba(246,211,101,0.88) 100%)',
          }}
        />
        <span
          className="absolute top-0 bottom-0 left-[82%] -translate-x-1/2 w-[1px]"
          style={{
            background:
              'linear-gradient(180deg, rgba(212,155,39,0.22) 0%, rgba(246,211,101,0.88) 100%)',
          }}
        />
        {/* Crisp metallic eyelet rings at the top of the pass */}
        <span className="absolute -bottom-[3px] left-[18%] -translate-x-1/2 w-[7px] h-[7px] rounded-full bg-[#0d0a17] border border-[#e6be5a] shadow-[0_1px_2px_rgba(0,0,0,0.65)] z-20" />
        <span className="absolute -bottom-[3px] left-[82%] -translate-x-1/2 w-[7px] h-[7px] rounded-full bg-[#0d0a17] border border-[#e6be5a] shadow-[0_1px_2px_rgba(0,0,0,0.65)] z-20" />
      </div>

      {/* Physical 3D-tilting pass wrapper (drop-shadow follows cutout notches cleanly) */}
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseMove={onMouseMove}
        onMouseLeave={onMouseLeave}
        style={{
          transform: `perspective(760px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
          transition: 'transform 200ms ease-out',
          filter: 'drop-shadow(0 14px 24px rgba(0, 0, 0, 0.58))',
        }}
      >
        {/* Two-tone ticket with genuine transparent semicircular cutout notches at 68% */}
        <div
          className="relative flex items-stretch overflow-hidden rounded-[10px]"
          style={{
            WebkitMaskImage:
              'radial-gradient(circle 6px at 68% 0, transparent 5.5px, #000 6px), radial-gradient(circle 6px at 68% 100%, transparent 5.5px, #000 6px)',
            WebkitMaskComposite: 'source-in',
            maskImage:
              'radial-gradient(circle 6px at 68% 0, transparent 5.5px, #000 6px), radial-gradient(circle 6px at 68% 100%, transparent 5.5px, #000 6px)',
            maskComposite: 'intersect',
          }}
        >
          {/* Left Body (~68%): Matte obsidian-violet with subtle micro dot-grid */}
          <div
            className="relative flex flex-col justify-between w-[68%] px-4 py-3 min-w-0 border border-r-0 border-white/[0.14] rounded-l-[10px]"
            style={{
              backgroundImage:
                'radial-gradient(rgba(255, 255, 255, 0.06) 1px, transparent 1px), linear-gradient(145deg, #131022 0%, #0c0a16 100%)',
              backgroundSize: '8px 8px, 100% 100%',
              boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.12)',
            }}
          >
            <div>
              <div className="text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#a78bfa] whitespace-nowrap mb-1">
                ACES · PVGCOET
              </div>
              <div className="flex items-baseline gap-1.5 leading-tight whitespace-nowrap">
                <span className="text-[19px] font-normal tracking-[0.01em] text-[#f8fafc]">
                  Happy
                </span>
                <span
                  className="inline-block pr-1.5 font-serif italic font-semibold text-[21px] text-transparent bg-clip-text"
                  style={{
                    backgroundImage:
                      'linear-gradient(180deg, #fffbeb 0%, #f6d365 55%, #c98a1e 100%)',
                  }}
                >
                  New Year
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-1.5 mt-2 font-mono text-[8.5px] tracking-[0.06em] text-zinc-400 whitespace-nowrap">
              <span>2026 → 2027</span>
              <span className="text-zinc-300/85">FRESH START</span>
            </div>
          </div>

          {/* Right Gold-Foil Stub (~32%): Brushed champagne-gold with stamped dark ink */}
          <div
            className="relative flex flex-col items-center justify-center w-[32%] px-2 py-2.5 overflow-hidden border border-l-0 border-[#f8df8a]/60 rounded-r-[10px]"
            style={{
              backgroundImage:
                'repeating-linear-gradient(90deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 1px, transparent 1px, transparent 3px), linear-gradient(135deg, #f6d365 0%, #d49b27 48%, #fbe285 100%)',
              boxShadow: 'inset 0 1px 0 rgba(255, 252, 230, 0.65), inset 1px 0 0 rgba(13, 10, 23, 0.28)',
            }}
          >
            {/* One-shot diagonal metallic foil glint on hover */}
            <span
              aria-hidden="true"
              className="absolute inset-y-0 -left-[120%] w-[75%] pointer-events-none"
              style={{
                background:
                  'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,245,0.68) 50%, rgba(255,255,255,0) 100%)',
                transform: hovered ? 'translateX(330%) skewX(-22deg)' : 'translateX(0%) skewX(-22deg)',
                transition: hovered
                  ? 'transform 650ms cubic-bezier(0.22, 1, 0.36, 1)'
                  : 'transform 0ms',
              }}
            />

            {/* Tear-line dashed perforation right along the seam */}
            <span
              aria-hidden="true"
              className="absolute left-0 top-[9px] bottom-[9px] border-l border-dashed border-[#0d0a17]/45"
            />

            <span
              className="relative z-10 text-[22px] font-black leading-none tracking-[-0.03em] text-[#0d0a17]"
              style={{ textShadow: '0 0.5px 0 rgba(255, 248, 214, 0.45)' }}
            >
              2027
            </span>
            <span className="relative z-10 mt-1 text-[8.5px] font-bold uppercase tracking-[0.2em] text-[#0d0a17]/[0.72] whitespace-nowrap">
              01 · 01
            </span>

            {/* Crisp authentic horizontal barcode SVG */}
            <svg
              viewBox="0 0 64 10"
              className="relative z-10 mt-1.5 w-[64px] h-[10px]"
              aria-hidden="true"
            >
              {BARCODE_BARS.map(([x, w], i) => (
                <rect key={i} x={x} y={0} width={w} height={10} fill="#0d0a17" opacity={0.86} />
              ))}
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
