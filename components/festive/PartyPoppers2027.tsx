'use client';

import React, { useEffect, useRef } from 'react';

export interface PartyPoppers2027Props {
  /** Incrementing number (> 0) fires a fresh dual-cannon party popper celebration */
  trigger: number;
  /** z-index (default 26) */
  zIndex?: number;
}

const POPPER_PALETTE = [
  '#f6d365', // Champagne Gold
  '#fde047', // Bright Gold
  '#d49b27', // Brushed Amber
  '#fffbeb', // Starlight Ivory
  '#c084fc', // ACES Electric Lavender
  '#a855f7', // ACES Violet
  '#fda4af', // Rose-Gold Accent
];

type ParticleKind = 'foil' | 'streamer' | 'glitter';

interface PopperParticle {
  kind: ParticleKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  w: number;
  h: number;
  rotation: number;
  rotSpeed: number;
  tiltAngle: number;
  tiltSpeed: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  life: number;
  decay: number;
  trail: Array<{ x: number; y: number }>;
  maxTrail: number;
  isStarburst: boolean;
}

/**
 * Dual Corner New Year 2027 Party Popper Cannons.
 * - Left cannon (4% w, 92% h) fires up-right (-25° to -72°).
 * - Right cannon (96% w, 92% h) fires up-left (-108° to -155°).
 * - 2 synchronized waves (0ms main blast + 280ms follow-up puff).
 * - Realistic tumbling metallic foil rectangles, curling serpentine streamers, and twinkling glitter specks.
 * - Strictly pointer-events: none; auto-stops at 60fps once cleared.
 */
export default function PartyPoppers2027({ trigger, zIndex = 26 }: PartyPoppers2027Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (trigger <= 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let pw = window.innerWidth;
    let ph = window.innerHeight;

    const resize = () => {
      pw = window.innerWidth;
      ph = window.innerHeight;
      canvas.width = Math.floor(pw * dpr);
      canvas.height = Math.floor(ph * dpr);
      canvas.style.width = `${pw}px`;
      canvas.style.height = `${ph}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const particles: PopperParticle[] = [];
    let rafId = 0;
    let cancelled = false;
    let wavesSpawned = 0;
    const totalWaves = 2;

    const spawnWave = (waveIndex: number) => {
      const isMob = pw < 520;
      const perSide = isMob ? (waveIndex === 0 ? 22 : 16) : waveIndex === 0 ? 38 : 27; // ~130 desktop / ~76 mobile total
      const speedMul = waveIndex === 0 ? 1.0 : 0.78;
      // Scale muzzle velocity so bursts arc gracefully high without slamming into top edge
      const baseSpeed = Math.min(pw, ph * 1.15) * (isMob ? 0.036 : 0.025) * speedMul;

      const emitFromCannon = (side: 'left' | 'right') => {
        const originX = side === 'left' ? pw * 0.04 : pw * 0.96;
        const originY = ph * 0.92;
        const minDeg = side === 'left' ? -72 : -155;
        const maxDeg = side === 'left' ? -25 : -108;

        for (let i = 0; i < perSide; i++) {
          const deg = minDeg + Math.random() * (maxDeg - minDeg);
          const rad = (deg * Math.PI) / 180;
          const speed = baseSpeed * (0.62 + Math.random() * 0.62);

          const roll = Math.random();
          const kind: ParticleKind = roll < 0.6 ? 'foil' : roll < 0.8 ? 'streamer' : 'glitter';
          const color =
            kind === 'streamer'
              ? Math.random() < 0.55
                ? Math.random() < 0.5
                  ? '#f6d365'
                  : '#fde047'
                : Math.random() < 0.5
                ? '#c084fc'
                : '#a855f7'
              : kind === 'glitter'
              ? Math.random() < 0.55
                ? '#fffbeb'
                : '#fde047'
              : POPPER_PALETTE[Math.floor(Math.random() * POPPER_PALETTE.length)];

          particles.push({
            kind,
            x: originX,
            y: originY,
            vx: Math.cos(rad) * speed,
            vy: Math.sin(rad) * speed,
            color,
            w:
              kind === 'foil'
                ? isMob
                  ? 4.2 + Math.random() * 3.4
                  : 5.5 + Math.random() * 4.5
                : kind === 'streamer'
                ? isMob
                  ? 1.9
                  : 2.5
                : isMob
                ? 1.6 + Math.random() * 1.4
                : 2.0 + Math.random() * 1.8,
            h:
              kind === 'foil'
                ? isMob
                  ? 2.4 + Math.random() * 2.1
                  : 3.2 + Math.random() * 2.6
                : 2.2,
            rotation: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 0.16,
            tiltAngle: Math.random() * Math.PI * 2,
            tiltSpeed: (Math.random() < 0.5 ? -1 : 1) * (0.09 + Math.random() * 0.14),
            swayAmp: (kind === 'streamer' ? 0.55 : 0.35) + Math.random() * 0.35,
            swayFreq: 2.2 + Math.random() * 2.6,
            phase: Math.random() * Math.PI * 2,
            life: 1,
            decay: 0.0028 + Math.random() * 0.0024,
            trail: [{ x: originX, y: originY }],
            maxTrail: isMob ? 6 : 8,
            isStarburst: kind === 'glitter' && Math.random() < 0.45,
          });
        }
      };

      emitFromCannon('left');
      emitFromCannon('right');
      wavesSpawned++;
    };

    // Wave 1 immediately at 0ms, Wave 2 follow-up puff at 280ms
    spawnWave(0);
    const wave2Timer = window.setTimeout(() => {
      if (!cancelled) spawnWave(1);
    }, 280);

    const drawMicroStarburst = (x: number, y: number, r: number, color: string) => {
      const inner = r * 0.28;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x, y - r);
      ctx.lineTo(x + inner, y - inner);
      ctx.lineTo(x + r, y);
      ctx.lineTo(x + inner, y + inner);
      ctx.lineTo(x, y + r);
      ctx.lineTo(x - inner, y + inner);
      ctx.lineTo(x - r, y);
      ctx.lineTo(x - inner, y - inner);
      ctx.closePath();
      ctx.fill();
    };

    const step = (nowMs: number) => {
      if (cancelled) return;
      const t = nowMs * 0.001;
      ctx.clearRect(0, 0, pw, ph);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];

        // Strong air-resistance drag + gentle gravity + horizontal flutter
        p.vx *= 0.965;
        p.vy *= 0.965;
        p.vy += 0.11;
        p.x += p.vx + Math.sin(t * p.swayFreq + p.phase) * p.swayAmp;
        p.y += p.vy;
        p.rotation += p.rotSpeed;
        p.tiltAngle += p.tiltSpeed;

        // Smooth fade-out once particles drift past the lower third of the viewport
        const inFadeZone = p.vy > 0 && p.y > ph * 0.66;
        p.life -= inFadeZone ? p.decay * 3.8 : p.decay;

        if (p.kind === 'streamer') {
          p.trail.push({ x: p.x, y: p.y });
          if (p.trail.length > p.maxTrail) p.trail.shift();
        }

        if (p.life <= 0 || p.y > ph + 28 || p.x < -40 || p.x > pw + 40) {
          particles.splice(i, 1);
          continue;
        }

        const alpha = Math.max(0, Math.min(1, p.life));

        if (p.kind === 'foil') {
          const scaleX = Math.cos(p.tiltAngle);
          // Subtle metallic glint when face catches light
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.scale(scaleX, 1);
          ctx.globalAlpha = Math.abs(scaleX) > 0.72 ? Math.min(1, alpha * 1.1) : alpha * 0.88;
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          if (Math.abs(scaleX) > 0.82) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
            ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * 0.4);
          }
          ctx.restore();
        } else if (p.kind === 'streamer') {
          if (p.trail.length > 1) {
            ctx.save();
            ctx.globalAlpha = alpha * 0.92;
            ctx.strokeStyle = p.color;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            for (let j = 1; j < p.trail.length; j++) {
              const ratio = j / p.trail.length;
              ctx.lineWidth = p.w * (0.4 + ratio * 0.65);
              ctx.beginPath();
              ctx.moveTo(p.trail[j - 1].x, p.trail[j - 1].y);
              ctx.lineTo(p.trail[j].x, p.trail[j].y);
              ctx.stroke();
            }
            ctx.restore();
          }
        } else {
          const twinkle = Math.sin(t * 20 + p.phase) > -0.25 ? 1 : 0.28;
          ctx.save();
          ctx.globalAlpha = alpha * twinkle;
          if (p.isStarburst) {
            drawMicroStarburst(p.x, p.y, p.w * 1.65, p.color);
          } else {
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.w, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }

      if (wavesSpawned >= totalWaves && particles.length === 0) {
        ctx.clearRect(0, 0, pw, ph);
        return;
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => {
      cancelled = true;
      window.clearTimeout(wave2Timer);
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [trigger]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex,
      }}
    />
  );
}
