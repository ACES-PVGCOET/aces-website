'use client';

import React, { useEffect, useRef } from 'react';

export interface AmbientSnowfallProps {
  /** Snow falls ONLY when active is true (triggered by clicking the bottom-left snowman) */
  active: boolean;
  /** Number of flakes across the screen (default 130) */
  count?: number;
  /** z-index (default 10) */
  zIndex?: number;
}

/**
 * Rich multi-depth snowfall renderer:
 * - Starts from ABOVE the top edge when triggered so snowflakes naturally fall down from the top
 *   (never popping in mid-screen).
 * - Foreground flakes (depth > 0.62): slowly rotating 6-point crystal snowflakes with side branches.
 * - Mid/background flakes: soft glowing snow circles with subtle lavender-white tint.
 * - When `active` turns false after 5s, stops spawning new flakes at the top and lets existing
 *   flakes drift downward while fading out softly.
 * - Strictly pointer-events: none so every button/link on your website remains 100% clickable.
 */
export default function AmbientSnowfall({ active, count = 130, zIndex = 10 }: AmbientSnowfallProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeRef = useRef(active);
  activeRef.current = active;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = window.innerWidth;
    let h = window.innerHeight;
    let prevActive = activeRef.current;
    let globalAlpha = activeRef.current ? 1 : 0;
    let hasVisibleFlakes = activeRef.current;
    let rafId = 0;

    type Flake = {
      x: number;
      y: number;
      r: number;
      vy: number;
      vx: number;
      swayAmp: number;
      swayFreq: number;
      phase: number;
      rotSpeed: number;
      alpha: number;
      isCrystal: boolean;
      alive: boolean;
    };
    let flakes: Flake[] = [];

    const createFlake = (spreadAbove: boolean): Flake => {
      const depth = Math.random();
      return {
        x: Math.random() * w,
        y: spreadAbove ? -12 - Math.random() * 260 : -12 - Math.random() * 48,
        r: 0.9 + depth * 2.5,
        vy: 1.4 + depth * 3.4, // falls visibly from top edge down across viewport within 5s
        vx: -0.22 + Math.random() * 0.44,
        swayAmp: 0.25 + depth * 0.55,
        swayFreq: 0.65 + Math.random() * 1.1,
        phase: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() < 0.5 ? -1 : 1) * (0.28 + Math.random() * 0.26),
        alpha: 0.32 + depth * 0.56, // 0.32 - 0.88
        isCrystal: depth > 0.62,
        alive: true,
      };
    };

    const resizeCanvas = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawnFromTop = () => {
      flakes = Array.from({ length: count }, () => createFlake(true));
      hasVisibleFlakes = true;
    };

    const drawCrystal = (f: Flake, t: number) => {
      const arm = f.r * 1.85;
      const branchPos = arm * 0.58;
      const branchLen = arm * 0.36;
      const branchAngle = Math.PI / 5;

      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(t * f.rotSpeed + f.phase);
      ctx.strokeStyle = `rgba(248, 250, 252, ${f.alpha.toFixed(2)})`;
      ctx.lineWidth = 0.95;
      ctx.lineCap = 'round';

      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3;
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        ctx.moveTo(0, 0);
        ctx.lineTo(ca * arm, sa * arm);

        const bx = ca * branchPos;
        const by = sa * branchPos;
        ctx.moveTo(bx, by);
        ctx.lineTo(
          bx + Math.cos(a + branchAngle) * branchLen,
          by + Math.sin(a + branchAngle) * branchLen
        );
        ctx.moveTo(bx, by);
        ctx.lineTo(
          bx + Math.cos(a - branchAngle) * branchLen,
          by + Math.sin(a - branchAngle) * branchLen
        );
      }
      ctx.stroke();
      ctx.restore();
    };

    const drawSoftDot = (f: Flake) => {
      const outerR = f.r * 1.7;
      const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, outerR);
      grad.addColorStop(0, `rgba(255, 255, 255, ${f.alpha.toFixed(2)})`);
      grad.addColorStop(0.55, `rgba(235, 240, 255, ${(f.alpha * 0.62).toFixed(2)})`);
      grad.addColorStop(1, 'rgba(216, 204, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(f.x, f.y, outerR, 0, Math.PI * 2);
      ctx.fill();
    };

    const draw = (ms: number) => {
      const t = ms * 0.001;
      const isActive = activeRef.current;

      // Fresh start when triggered from idle: spawn all flakes above the top edge
      if (isActive && !prevActive) {
        if (!hasVisibleFlakes || globalAlpha < 0.05) {
          spawnFromTop();
        } else {
          // If re-clicked while still falling, revive any flakes that exited bottom back to top
          for (const f of flakes) {
            if (!f.alive) {
              Object.assign(f, createFlake(true));
            }
          }
        }
      }
      prevActive = isActive;

      const target = isActive ? 1 : 0;
      const ease = isActive ? 0.14 : 0.022;
      globalAlpha += (target - globalAlpha) * ease;

      ctx.clearRect(0, 0, w, h);

      if (hasVisibleFlakes && globalAlpha >= 0.01) {
        let aliveCount = 0;
        ctx.save();
        ctx.globalAlpha = globalAlpha;

        for (const f of flakes) {
          if (!f.alive) continue;

          f.y += f.vy;
          f.x += f.vx + Math.sin(t * f.swayFreq + f.phase) * f.swayAmp;

          if (f.x < -12) f.x = w + 10;
          if (f.x > w + 12) f.x = -10;

          if (f.y > h + 16) {
            if (isActive) {
              f.y = -12 - Math.random() * 48;
              f.x = Math.random() * w;
            } else {
              f.alive = false;
              continue;
            }
          }

          aliveCount++;
          if (f.y < -20) continue; // still above top edge, skip draw until entering view

          if (f.isCrystal) {
            drawCrystal(f, t);
          } else {
            drawSoftDot(f);
          }
        }

        ctx.restore();
        if (aliveCount === 0 && !isActive) {
          hasVisibleFlakes = false;
          globalAlpha = 0;
        }
      } else if (!isActive && globalAlpha < 0.01) {
        hasVisibleFlakes = false;
        globalAlpha = 0;
      }

      rafId = requestAnimationFrame(draw);
    };

    resizeCanvas();
    if (activeRef.current) {
      spawnFromTop();
    }
    window.addEventListener('resize', resizeCanvas);
    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [count]);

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
