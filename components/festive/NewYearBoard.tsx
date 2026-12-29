'use client';

import React from 'react';

/**
 * Luxury minimal VIP pass — "Happy New Year / 2027" ticket.
 * - Balanced symmetric vertical gold threads at 18% and 82% with tiny brass eyelet rings.
 * - Frosted obsidian glass surface with subtle violet-to-gold tint and 1px gradient border.
 * - One slow whisper-subtle diagonal gold foil sheen every 7s + gentle hover lift.
 */
export default function NewYearBoard() {
  return (
    <div
      className="relative inline-block w-full max-w-[342px] sm:max-w-[366px] select-none"
      aria-label="A Brilliant New Year 2027"
    >
      <style>{`
        @keyframes acesTicketSheen {
          0%, 62% {
            transform: translateX(-140%) skewX(-22deg);
            opacity: 0;
          }
          68% {
            opacity: 0.12;
          }
          86% {
            transform: translateX(260%) skewX(-22deg);
            opacity: 0.12;
          }
          100% {
            transform: translateX(260%) skewX(-22deg);
            opacity: 0;
          }
        }
        .aces-ny-ticket-sheen {
          animation: acesTicketSheen 7s ease-in-out infinite;
        }
        .aces-ny-ticket-card {
          transition: transform 250ms ease, box-shadow 250ms ease;
          box-shadow:
            0 12px 30px rgba(0, 0, 0, 0.58),
            0 0 22px rgba(167, 139, 250, 0.08),
            0 0 18px rgba(250, 204, 21, 0.06);
        }
        .aces-ny-ticket-card:hover {
          transform: translateY(-2px);
          box-shadow:
            0 16px 36px rgba(0, 0, 0, 0.66),
            0 0 26px rgba(167, 139, 250, 0.18),
            0 0 22px rgba(250, 204, 21, 0.16);
        }
      `}</style>

      {/* Two short, symmetric vertical gold threads at 18% and 82% */}
      <div className="relative w-full h-[18px] pointer-events-none" aria-hidden="true">
        <span
          className="absolute top-0 bottom-0 left-[18%] -translate-x-1/2 w-[1px]"
          style={{
            background:
              'linear-gradient(180deg, rgba(254,240,138,0.05) 0%, rgba(250,204,21,0.55) 65%, rgba(254,240,138,0.92) 100%)',
          }}
        />
        <span
          className="absolute top-0 bottom-0 left-[82%] -translate-x-1/2 w-[1px]"
          style={{
            background:
              'linear-gradient(180deg, rgba(254,240,138,0.05) 0%, rgba(250,204,21,0.55) 65%, rgba(254,240,138,0.92) 100%)',
          }}
        />
        {/* Tiny glowing brass eyelet rings perched at top of card */}
        <span className="absolute -bottom-[3px] left-[18%] -translate-x-1/2 w-[7px] h-[7px] rounded-full bg-[#0f0c1d] border border-amber-200/90 shadow-[0_0_8px_rgba(253,224,71,0.75)] z-20" />
        <span className="absolute -bottom-[3px] left-[82%] -translate-x-1/2 w-[7px] h-[7px] rounded-full bg-[#0f0c1d] border border-amber-200/90 shadow-[0_0_8px_rgba(253,224,71,0.75)] z-20" />
      </div>

      {/* 1px hairline gold-to-violet gradient border shell */}
      <div
        className="aces-ny-ticket-card relative rounded-xl p-[1px]"
        style={{
          background:
            'linear-gradient(135deg, rgba(196, 181, 253, 0.48) 0%, rgba(254, 240, 138, 0.28) 50%, rgba(250, 204, 21, 0.5) 100%)',
        }}
      >
        {/* Frosted obsidian glass ticket body */}
        <div className="relative flex items-stretch overflow-hidden rounded-[11px] bg-[#0f0c1d]/80 backdrop-blur-md">
          {/* Subtle diagonal violet-to-gold ambient tint */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(135deg, rgba(167, 139, 250, 0.10) 0%, rgba(15, 12, 29, 0) 52%, rgba(250, 204, 21, 0.10) 100%)',
            }}
          />

          {/* Slow whisper-subtle diagonal gold foil sheen (every 7s, opacity 0.12) */}
          <span
            aria-hidden="true"
            className="aces-ny-ticket-sheen absolute inset-y-0 left-0 w-[34%] pointer-events-none"
            style={{
              background:
                'linear-gradient(90deg, rgba(254,240,138,0) 0%, rgba(254,240,138,0.95) 50%, rgba(254,240,138,0) 100%)',
            }}
          />

          {/* Sharp minimal L-tick corner brackets */}
          <span aria-hidden="true" className="absolute top-1.5 left-1.5 w-2 h-2 border-t border-l border-violet-300/55" />
          <span aria-hidden="true" className="absolute bottom-1.5 left-1.5 w-2 h-2 border-b border-l border-violet-300/45" />
          <span aria-hidden="true" className="absolute top-1.5 right-1.5 w-2 h-2 border-t border-r border-amber-200/55" />
          <span aria-hidden="true" className="absolute bottom-1.5 right-1.5 w-2 h-2 border-b border-r border-amber-200/45" />

          {/* Left Section */}
          <div className="relative z-10 flex-1 px-5 py-3 min-w-0">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="text-[10px] leading-none text-amber-200/90" aria-hidden="true">
                ✦
              </span>
              <span className="text-[9px] sm:text-[10px] font-sans font-medium uppercase tracking-[0.18em] sm:tracking-[0.2em] text-[#c4b5fd] whitespace-nowrap">
                ACES · Boarding Now
              </span>
            </div>

            <div
              className="inline-block pr-2 text-[17.5px] sm:text-[20px] leading-snug font-bold italic text-transparent bg-clip-text whitespace-nowrap"
              style={{
                fontFamily: 'Georgia, "Times New Roman", serif',
                backgroundImage:
                  'linear-gradient(90deg, #fef08a 0%, #fffbeb 52%, #e9d5ff 100%)',
              }}
            >
              A Brilliant New Year
            </div>
          </div>

          {/* Clean vertical dashed perforation line + semicircular notches */}
          <div className="relative z-10 flex items-center shrink-0" aria-hidden="true">
            <span className="absolute -top-[6px] left-1/2 -translate-x-1/2 w-[12px] h-[12px] rounded-full bg-black border-b border-amber-200/35" />
            <span className="h-[64%] border-l border-dashed border-amber-200/30" />
            <span className="absolute -bottom-[6px] left-1/2 -translate-x-1/2 w-[12px] h-[12px] rounded-full bg-black border-t border-amber-200/35" />
          </div>

          {/* Right Stub */}
          <div className="relative z-10 flex flex-col items-center justify-center min-w-[96px] px-3 py-3 shrink-0">
            <span
              className="font-zen text-[19px] leading-none tracking-[0.04em] text-[#fde047]"
              style={{
                textShadow: '0 0 12px rgba(250, 204, 21, 0.35)',
              }}
            >
              2027
            </span>
            <span className="mt-1.5 text-[9px] font-sans font-medium uppercase tracking-[0.16em] text-amber-200/70 whitespace-nowrap">
              EST. 10 YRS
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
