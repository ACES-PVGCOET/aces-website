'use client';

import React, { useEffect, useRef } from 'react';

export interface BottomSnowmanProps {
  /** Called when user clicks the bottom-left snowman to trigger 5s background snowfall */
  onTriggerSnow?: () => void;
  /** z-index (default 15) */
  zIndex?: number;
}

const SPARK_COLORS = ['#fde047', '#fef08a', '#f59e0b'];
const TRANSITION_MS = 240;
const HOP_MS = 320;
const SPARK_LIFE_MS = 700;

interface BoardSpark {
  angle: number;
  startDist: number;
  travel: number;
  yDrift: number;
  r: number;
  color: string;
  bornAt: number;
  lifeMs: number;
}

/**
 * Calm, Still Bottom-Left Snowman + Frosted Snowy Ground.
 * - Fixed, crisp pose with no idle or hover animations.
 * - Clicking the snowman or its board flips 2026 <-> 2027, bursts tiny gold sparks around the 2027 board,
 *   and always triggers 5s background snowfall via `onTriggerSnow`.
 * - Strictly pointer-events: none so all underlying website buttons remain 100% clickable.
 */
export default function BottomSnowman({ onTriggerSnow, zIndex = 15 }: BottomSnowmanProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const triggerRef = useRef(onTriggerSnow);
  triggerRef.current = onTriggerSnow;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = window.innerWidth;
    let h = window.innerHeight;
    let boardIs2027 = false;
    let animStart = 0;
    let animFromIs2027 = false;
    let isFlipping = false;
    let isHopping = false;
    let hopStart = 0;
    let sparks: BoardSpark[] = [];
    let rafId = 0;
    let cancelled = false;

    const getMetrics = () => {
      const isMob = w < 520;
      const scale = isMob ? 0.66 : Math.max(0.75, Math.min(1.08, w / 1440));
      const baseX = isMob ? Math.max(52, w * 0.16) : Math.max(82, w * 0.075);
      const treeH = isMob ? Math.min(h * 0.165, 114) : Math.min(h * 0.215, 174 * scale);
      const treeW = treeH * 0.62;
      const groundY = h - 4;
      return { baseX, treeH, treeW, groundY, scale };
    };

    const spawnBoardSparks = (now: number, s: number) => {
      const count = 12;
      sparks = Array.from({ length: count }, (_, i) => {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.22;
        const speedScale = 0.8 + Math.random() * 0.45;
        return {
          angle,
          startDist: (22 + Math.random() * 10) * s,
          travel: 24 * s * speedScale,
          yDrift: 6 * s + Math.random() * 5 * s,
          r: 1.5 + Math.random() * 1.3, // 1.5 - 2.8px
          color: SPARK_COLORS[i % SPARK_COLORS.length],
          bornAt: now,
          lifeMs: SPARK_LIFE_MS * (0.85 + Math.random() * 0.3), // ~0.7s
        };
      });
    };

    const drawPlaque = (
      s: number,
      is2027: boolean,
      scaleY: number,
      textAlpha: number
    ) => {
      const signX = 56 * s;
      const signY = -68 * s;

      // Wooden post
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 4.2 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(signX, 2 * s);
      ctx.lineTo(signX, signY + 14 * s);
      ctx.stroke();

      ctx.save();
      ctx.translate(signX, signY);
      ctx.scale(1, scaleY);

      const plaqueW = 68 * s;
      const plaqueH = 34 * s;
      const pGrad = ctx.createLinearGradient(-plaqueW / 2, -plaqueH / 2, plaqueW / 2, plaqueH / 2);
      if (is2027) {
        pGrad.addColorStop(0, '#991b1b');
        pGrad.addColorStop(0.55, '#b45309');
        pGrad.addColorStop(1, '#7c2d12');
      } else {
        pGrad.addColorStop(0, '#1e1b4b');
        pGrad.addColorStop(1, '#312e81');
      }
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.roundRect(-plaqueW / 2, -plaqueH / 2, plaqueW, plaqueH, 8 * s);
      ctx.fill();

      ctx.strokeStyle = is2027 ? '#fde047' : 'rgba(224, 231, 255, 0.82)';
      ctx.lineWidth = 2 * s;
      ctx.stroke();

      // Thin snow trim on top of board
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.beginPath();
      ctx.roundRect(-plaqueW / 2 + 6 * s, -plaqueH / 2 - 2 * s, plaqueW - 12 * s, 4 * s, 2 * s);
      ctx.fill();

      ctx.save();
      ctx.globalAlpha = textAlpha;
      ctx.font = `800 ${Math.round(20 * s)}px "Inter", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = is2027 ? '#fef08a' : '#f8fafc';
      ctx.fillText(is2027 ? '2027' : '2026', 0, 1.5 * s);
      ctx.restore();

      ctx.restore();
    };

    const drawSparks = (s: number, now: number) => {
      const signX = 56 * s;
      const signY = -68 * s;

      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        const age = now - sp.bornAt;
        if (age >= sp.lifeMs) {
          sparks.splice(i, 1);
          continue;
        }
        const t = Math.max(0, Math.min(1, age / sp.lifeMs));
        const eased = 1 - Math.pow(1 - t, 3); // gentle ease-out
        const dist = sp.startDist + sp.travel * eased;
        const x = signX + Math.cos(sp.angle) * dist;
        const y = signY + Math.sin(sp.angle) * (dist * 0.78) + sp.yDrift * t * t;
        const alpha = (1 - t) * 0.95;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = sp.color;
        ctx.shadowColor = sp.color;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(x, y, sp.r * (1 - t * 0.35), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    const draw = (now?: number) => {
      ctx.clearRect(0, 0, w, h);
      const m = getMetrics();
      const s = m.treeH / 145;
      const cx = m.baseX;
      const groundY = m.groundY - 12 * s;

      // Frosted snowy mound
      ctx.save();
      const moundGrad = ctx.createLinearGradient(0, groundY - 18 * s, 0, h);
      moundGrad.addColorStop(0, '#eef2ff');
      moundGrad.addColorStop(0.55, '#cbd5e1');
      moundGrad.addColorStop(1, '#94a3b8');
      ctx.fillStyle = moundGrad;
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, groundY - 8 * s);
      ctx.quadraticCurveTo(cx, groundY - 22 * s, cx + 105 * s, h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(cx, groundY - 6 * s);

      const frameNow = typeof now === 'number' ? now : performance.now();
      let hopCurve = 0;
      if (isHopping) {
        const hopProgress = Math.min(1, (frameNow - hopStart) / HOP_MS);
        hopCurve = Math.sin(hopProgress * Math.PI);
        if (hopProgress >= 1) {
          isHopping = false;
          hopCurve = 0;
        }
      }
      const hopY = -14 * s * hopCurve;

      // Ground shadow (softens slightly during the click hop)
      ctx.fillStyle = `rgba(15, 10, 38, ${(0.36 - hopCurve * 0.14).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(0, 1 * s, 40 * s * (1 - hopCurve * 0.22), 9 * s * (1 - hopCurve * 0.18), 0, 0, Math.PI * 2);
      ctx.fill();

      // Snowman body (stays completely still except for a gentle hop on click)
      ctx.save();
      ctx.translate(0, hopY);

      // Bottom snowball
      const botGrad = ctx.createRadialGradient(-9 * s, -37 * s, 4 * s, 0, -27 * s, 38 * s);
      botGrad.addColorStop(0, '#ffffff');
      botGrad.addColorStop(0.68, '#eef2ff');
      botGrad.addColorStop(1, '#c4b5fd');
      ctx.fillStyle = botGrad;
      ctx.beginPath();
      ctx.arc(0, -27 * s, 33 * s, 0, Math.PI * 2);
      ctx.fill();

      // Mid snowball
      ctx.save();
      ctx.translate(0, -56 * s);
      const midGrad = ctx.createRadialGradient(-7 * s, -20 * s, 3 * s, 0, -12 * s, 29 * s);
      midGrad.addColorStop(0, '#ffffff');
      midGrad.addColorStop(0.7, '#eef2ff');
      midGrad.addColorStop(1, '#c4b5fd');
      ctx.fillStyle = midGrad;
      ctx.beginPath();
      ctx.arc(0, -12 * s, 25 * s, 0, Math.PI * 2);
      ctx.fill();

      // Coal buttons
      ctx.fillStyle = '#1e1b4b';
      [-22, -13, -4].forEach((by) => {
        ctx.beginPath();
        ctx.arc(2 * s, by * s, 2.8 * s, 0, Math.PI * 2);
        ctx.fill();
      });

      // Fixed twig arms
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 3.2 * s;
      ctx.lineCap = 'round';
      ctx.save();
      ctx.translate(-22 * s, -16 * s);
      ctx.rotate(-0.48);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-22 * s, -11 * s);
      ctx.moveTo(-14 * s, -7 * s);
      ctx.lineTo(-19 * s, -16 * s);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.translate(22 * s, -16 * s);
      ctx.rotate(0.45);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(22 * s, -12 * s);
      ctx.moveTo(14 * s, -7.5 * s);
      ctx.lineTo(19 * s, -17 * s);
      ctx.stroke();
      ctx.restore();

      // Head + Scarf + Hat
      ctx.save();
      ctx.translate(0, -35 * s);
      const headGrad = ctx.createRadialGradient(-5 * s, -20 * s, 2 * s, 0, -14 * s, 22 * s);
      headGrad.addColorStop(0, '#ffffff');
      headGrad.addColorStop(0.72, '#eef2ff');
      headGrad.addColorStop(1, '#c4b5fd');
      ctx.fillStyle = headGrad;
      ctx.beginPath();
      ctx.arc(0, -14 * s, 19.5 * s, 0, Math.PI * 2);
      ctx.fill();

      // Still scarf
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.roundRect(-17.5 * s, -1.5 * s, 35 * s, 8.2 * s, 4 * s);
      ctx.fill();
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-13 * s, 1.5 * s, 26 * s, 2.2 * s);
      ctx.fillStyle = '#b91c1c';
      ctx.beginPath();
      ctx.moveTo(8 * s, 4.5 * s);
      ctx.quadraticCurveTo(17 * s, 13 * s, 15 * s, 24 * s);
      ctx.lineTo(8.5 * s, 23 * s);
      ctx.quadraticCurveTo(10 * s, 13 * s, 3 * s, 5 * s);
      ctx.closePath();
      ctx.fill();

      // Rosy cheeks
      ctx.fillStyle = 'rgba(251, 113, 133, 0.52)';
      ctx.beginPath();
      ctx.ellipse(-8.8 * s, -11.5 * s, 3.8 * s, 2.4 * s, 0, 0, Math.PI * 2);
      ctx.ellipse(9.5 * s, -11.5 * s, 3.8 * s, 2.4 * s, 0, 0, Math.PI * 2);
      ctx.fill();

      // Still eyes
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-6.8 * s, -17.5 * s, 2.6 * s, 0, Math.PI * 2);
      ctx.arc(7.0 * s, -17.5 * s, 2.6 * s, 0, Math.PI * 2);
      ctx.fill();

      // Carrot nose
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(0, -14.8 * s);
      ctx.lineTo(13.5 * s, -12.0 * s);
      ctx.lineTo(0, -10.2 * s);
      ctx.closePath();
      ctx.fill();

      // Smile
      ctx.fillStyle = '#1e1b4b';
      [
        [-6.2, -7.2],
        [-3.0, -5.8],
        [0.4, -5.5],
        [3.8, -5.8],
        [6.6, -7.2],
      ].forEach(([dx, dy]) => {
        ctx.beginPath();
        ctx.arc(dx * s, dy * s, 1.35 * s, 0, Math.PI * 2);
        ctx.fill();
      });

      // Fixed top hat
      ctx.save();
      ctx.translate(0, -31.5 * s);
      ctx.rotate(-0.12);
      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath();
      ctx.roundRect(-20 * s, -3 * s, 40 * s, 5.5 * s, 2.8 * s);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(-13 * s, -22 * s, 26 * s, 20 * s, 3.2 * s);
      ctx.fill();
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-13 * s, -8.5 * s, 26 * s, 4.8 * s);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-13 * s, -5.0 * s, 26 * s, 1.3 * s);
      ctx.restore();

      ctx.restore(); // end head
      ctx.restore(); // end mid
      ctx.restore(); // end snowman body hop

      // Festive 2026 <-> 2027 board (subtle quick flip/fade only on click)
      let shownIs2027 = boardIs2027;
      let scaleY = 1;
      let textAlpha = 1;

      if (isFlipping) {
        const progress = Math.min(1, (frameNow - animStart) / TRANSITION_MS);
        const eased = 0.5 - 0.5 * Math.cos(progress * Math.PI);
        if (eased < 0.5) {
          const p = eased * 2;
          shownIs2027 = animFromIs2027;
          scaleY = 1 - p * 0.2;
          textAlpha = 1 - p;
        } else {
          const p = (eased - 0.5) * 2;
          shownIs2027 = boardIs2027;
          scaleY = 0.8 + p * 0.2;
          textAlpha = p;
        }
        if (progress >= 1) {
          isFlipping = false;
          shownIs2027 = boardIs2027;
          scaleY = 1;
          textAlpha = 1;
        }
      }

      drawPlaque(s, shownIs2027, scaleY, textAlpha);

      if (sparks.length > 0) {
        drawSparks(s, frameNow);
      }

      ctx.restore(); // end snowman group

      if (isFlipping || isHopping || sparks.length > 0) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const onClick = (e: MouseEvent) => {
      const m = getMetrics();
      if (
        e.clientX > m.baseX - m.treeW * 0.9 &&
        e.clientX < m.baseX + m.treeW * 1.55 &&
        e.clientY > m.groundY - m.treeH - 24
      ) {
        const now = performance.now();
        animFromIs2027 = boardIs2027;
        boardIs2027 = !boardIs2027;
        animStart = now;
        isFlipping = true;
        hopStart = now;
        isHopping = true;

        if (boardIs2027) {
          spawnBoardSparks(now, m.treeH / 145);
        }

        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(draw);
        triggerRef.current?.();
      }
    };

    resize();
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) draw();
      });
    }

    window.addEventListener('resize', resize);
    window.addEventListener('click', onClick, { passive: true });

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('click', onClick);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex,
      }}
    />
  );
}
