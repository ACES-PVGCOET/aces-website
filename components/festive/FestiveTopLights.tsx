'use client';

import React, { useEffect, useRef } from 'react';

export interface FestiveTopLightsProps {
  /** Reflection strength on top edge: 0 (default, crisp navbar) to 1 */
  reflectionStrength?: number;
  /** Glow animation pattern */
  mode?: 'unusual' | 'filament' | 'cascade';
  /** z-index for the fixed overlay (default 20) */
  zIndex?: number;
}

const LIGHT_GOLD = { core: '#fffef5', mid: '#fef08a', glow: '253, 224, 71' };       // Champagne Gold
const LIGHT_WHITE = { core: '#ffffff', mid: '#fefce8', glow: '254, 249, 195' };     // Warm Starlight White
const LIGHT_LAVENDER = { core: '#faf5ff', mid: '#e9d5ff', glow: '196, 181, 253' };  // ACES Lavender

// Refined New Year palette: mostly Champagne Gold & Starlight White, subtle ACES Lavender accents
const GARLAND_PATTERN = [
  LIGHT_GOLD, LIGHT_WHITE, LIGHT_GOLD, LIGHT_GOLD, LIGHT_WHITE,
  LIGHT_LAVENDER, LIGHT_GOLD, LIGHT_WHITE, LIGHT_GOLD, LIGHT_WHITE,
  LIGHT_GOLD, LIGHT_LAVENDER, LIGHT_GOLD, LIGHT_WHITE, LIGHT_GOLD,
];

type DropKind = 'star5' | 'spark4' | 'prism';

type Bulb = {
  x: number;
  y: number;
  color: (typeof GARLAND_PATTERN)[number];
  phaseA: number;
  phaseB: number;
  freqA: number;
  freqB: number;
  angle: number;
  angVel: number;
  intensity: number;
  hasDrop: boolean;
  dropLenIndex: number;
  dropKind: DropKind;
};

/**
 * New Year Star-Curtain & Edison Garland draped along 3 U-shaped scalloped curves.
 * - Medium glowing warm Edison glass orbs with crisp brass caps & lush golden bokeh halos.
 * - Delicate hanging gold filaments ending in 5-point gold stars, 4-point starlight sparkles,
 *   and tiny ice-lavender crystal prisms.
 * - Strictly pointer-events: none so logo, nav links, Join Us, and mobile menu stay 100% usable.
 */
export default function FestiveTopLights({
  reflectionStrength = 0,
  mode = 'unusual',
  zIndex = 20,
}: FestiveTopLightsProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const height = 96;
    const swags = 3;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let mouseX = -999;
    let mouseY = -999;
    let waveOrigin = 0.35;
    let waveStart = 0;
    let nextWave = 5.2;
    let rafId = 0;
    let bulbs: Bulb[] = [];

    const getSag = () => (width < 520 ? 12 : 18);

    const getWireY = (x: number) => {
      if (x <= 0 || x >= width) return 2;
      const segW = width / swags;
      const localT = (x % segW) / segW;
      return 2 + getSag() * Math.sin(Math.PI * localT);
    };

    const build = () => {
      width = window.innerWidth;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const segW = width / swags;
      const anchors = [0, segW, 2 * segW, width];
      const spacing = width < 520 ? 28 : 38;
      const count = Math.max(8, Math.floor((width - 28) / spacing));
      const startX = (width - (count - 1) * spacing) / 2;
      const primes = [0.43, 0.59, 0.71, 0.89, 0.53, 0.67, 0.79, 0.97];
      const dropKinds: DropKind[] = ['star5', 'spark4', 'prism'];

      const positions: number[] = [];
      for (let i = 0; i < count; i++) {
        const bx = startX + i * spacing;
        const nearPin = anchors.some((ax) => Math.abs(bx - ax) < 7);
        if (!nearPin) positions.push(bx);
      }

      let dropCounter = 0;
      bulbs = positions.map((bx, i) => {
        const hasDrop = i % 3 === 1;
        const dropIdx = hasDrop ? dropCounter++ : 0;
        return {
          x: bx,
          y: getWireY(bx),
          color: GARLAND_PATTERN[i % GARLAND_PATTERN.length],
          phaseA: (i * 2.39996) % (Math.PI * 2),
          phaseB: (i * 1.61803) % (Math.PI * 2),
          freqA: primes[i % primes.length] * 0.78,
          freqB: primes[(i + 3) % primes.length] * 0.52,
          angle: 0,
          angVel: 0,
          intensity: 0.78,
          hasDrop,
          dropLenIndex: dropIdx % 3,
          dropKind: dropKinds[dropIdx % dropKinds.length],
        };
      });
    };

    const calcIntensity = (b: Bulb, t: number) => {
      if (mode === 'filament') {
        return Math.max(0.4, Math.min(1.0, 0.7 + 0.22 * Math.sin(t * 0.65 + b.phaseA)));
      }
      if (mode === 'cascade') {
        const nx = b.x / Math.max(1, width);
        const r1 = 0.5 + 0.5 * Math.sin(nx * 10 - t * 1.15);
        const r2 = 0.5 + 0.5 * Math.cos(nx * 7 + t * 0.85 + b.phaseB);
        return Math.max(0.38, Math.min(1.0, 0.44 + 0.54 * (r1 * 0.6 + r2 * 0.4)));
      }
      const w1 = 0.5 + 0.5 * Math.sin(t * b.freqA + b.phaseA);
      const w2 = 0.5 + 0.5 * Math.cos(t * b.freqB - b.phaseB);
      let base = 0.52 + 0.4 * Math.pow(w1 * 0.62 + w2 * 0.38, 1.15);

      const age = t - waveStart;
      if (age >= 0 && age < 3.4) {
        const dist = Math.abs(b.x / Math.max(1, width) - waveOrigin);
        base += Math.exp(-Math.pow((dist - age * 0.38) * 8.5, 2)) * 0.18;
      }
      return Math.max(0.4, Math.min(1.05, base));
    };

    const drawFivePointStar = (cx: number, cy: number, outerR: number, inten: number) => {
      const innerR = outerR * 0.44;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const sg = ctx.createRadialGradient(cx, cy, 0.4, cx, cy, outerR * 2.6);
      sg.addColorStop(0, `rgba(254, 240, 138, ${(0.52 * inten).toFixed(3)})`);
      sg.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(cx, cy, outerR * 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.beginPath();
      for (let k = 0; k < 10; k++) {
        const r = k % 2 === 0 ? outerR : innerR;
        const a = (k * Math.PI) / 5 - Math.PI / 2;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        if (k === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = `rgba(254, 249, 195, ${Math.min(1, 0.65 + inten * 0.35).toFixed(2)})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(250, 204, 21, ${(0.6 + inten * 0.3).toFixed(2)})`;
      ctx.lineWidth = 0.6;
      ctx.stroke();
    };

    const drawFourPointSpark = (cx: number, cy: number, r: number, inten: number) => {
      const inner = r * 0.24;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const sg = ctx.createRadialGradient(cx, cy, 0.3, cx, cy, r * 2.4);
      sg.addColorStop(0, `rgba(255, 255, 255, ${(0.58 * inten).toFixed(3)})`);
      sg.addColorStop(0.5, `rgba(254, 240, 138, ${(0.22 * inten).toFixed(3)})`);
      sg.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.beginPath();
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx + inner, cy - inner);
      ctx.lineTo(cx + r, cy);
      ctx.lineTo(cx + inner, cy + inner);
      ctx.lineTo(cx, cy + r);
      ctx.lineTo(cx - inner, cy + inner);
      ctx.lineTo(cx - r, cy);
      ctx.lineTo(cx - inner, cy - inner);
      ctx.closePath();
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, 0.72 + inten * 0.28).toFixed(2)})`;
      ctx.fill();
    };

    const drawLavenderPrism = (cx: number, cy: number, r: number, inten: number) => {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const pg = ctx.createRadialGradient(cx, cy, 0.3, cx, cy, r * 2.5);
      pg.addColorStop(0, `rgba(196, 181, 253, ${(0.52 * inten).toFixed(3)})`);
      pg.addColorStop(1, 'rgba(196, 181, 253, 0)');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const rx = r * 0.68;
      const ry = r * 1.05;
      ctx.beginPath();
      ctx.moveTo(cx, cy - ry);
      ctx.lineTo(cx + rx, cy);
      ctx.lineTo(cx, cy + ry);
      ctx.lineTo(cx - rx, cy);
      ctx.closePath();
      const fillGrad = ctx.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry);
      fillGrad.addColorStop(0, '#faf5ff');
      fillGrad.addColorStop(0.5, '#ddd6fe');
      fillGrad.addColorStop(1, '#a78bfa');
      ctx.fillStyle = fillGrad;
      ctx.globalAlpha = Math.min(1, 0.68 + inten * 0.32);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.lineWidth = 0.6;
      ctx.stroke();

      // Inner facet line
      ctx.beginPath();
      ctx.moveTo(cx, cy - ry);
      ctx.lineTo(cx, cy + ry);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.lineWidth = 0.45;
      ctx.stroke();
      ctx.globalAlpha = 1;
    };

    const render = (ms: number) => {
      const t = ms * 0.001;
      const isMob = width < 520;
      const orbR = isMob ? 3.6 : 4.8;
      const dropLengths = isMob ? [7, 12, 16] : [10, 18, 26];

      if (t - waveStart > nextWave) {
        waveStart = t;
        waveOrigin = 0.12 + (Math.sin(t * 9.3) * 0.5 + 0.5) * 0.76;
        nextWave = 5.0 + (Math.cos(t * 5.1) * 0.5 + 0.5) * 4.0;
      }

      ctx.clearRect(0, 0, width, height);

      for (const b of bulbs) {
        b.intensity += (calcIntensity(b, t) - b.intensity) * 0.085;
        const dx = mouseX - b.x;
        const dy = mouseY - (b.y + 12);
        const d2 = dx * dx + dy * dy;
        const push = d2 < 4200 ? (dx > 0 ? -1 : 1) * (1 - Math.sqrt(d2) / 65) * 0.014 : 0;
        b.angVel =
          (b.angVel - b.angle * 0.07 + Math.sin(t * 0.9 + b.phaseA) * 0.0004 + push) * 0.92;
        b.angle = Math.max(-0.32, Math.min(0.32, b.angle + b.angVel));
      }

      // Optional reflection wash (locked off at reflectionStrength = 0)
      if (reflectionStrength > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (const b of bulbs) {
          const tx = b.x + Math.sin(b.angle) * 10;
          const ty = b.y + Math.cos(b.angle) * 10;
          const a = Math.min(1, b.intensity) * reflectionStrength;
          const r = 34 + a * 12;
          const rg = ctx.createRadialGradient(tx, ty + 8, 1, tx, ty + 10, r);
          rg.addColorStop(0, `rgba(${b.color.glow}, ${(0.2 * a).toFixed(3)})`);
          rg.addColorStop(1, `rgba(${b.color.glow}, 0)`);
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.arc(tx, ty + 10, r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Refined metallic dark-gold 3-loop scalloped wire
      const segW = width / swags;
      const sag = getSag();
      ctx.beginPath();
      ctx.moveTo(0, 2);
      const samplesPerSwag = 40;
      for (let sIdx = 0; sIdx < swags; sIdx++) {
        const x0 = sIdx * segW;
        for (let j = 1; j <= samplesPerSwag; j++) {
          const u = j / samplesPerSwag;
          ctx.lineTo(x0 + u * segW, 2 + sag * Math.sin(Math.PI * u));
        }
      }
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.42)';
      ctx.lineWidth = 1.25;
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Tiny brass clips at the 4 top anchor points
      const pinXs = [0, segW, 2 * segW, width];
      for (const px of pinXs) {
        ctx.fillStyle = 'rgba(250, 204, 21, 0.72)';
        ctx.beginPath();
        ctx.arc(px, 2, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw hanging New Year starlight curtain drops behind/alongside Edison orbs
      for (const b of bulbs) {
        if (!b.hasDrop) continue;
        // Keep edge drops slightly shorter near 10 logo / Join Us / mobile hamburger
        const nx = b.x / Math.max(1, width);
        const nearEdge = nx < 0.14 || nx > 0.86;
        const dropLen = nearEdge ? dropLengths[0] : dropLengths[b.dropLenIndex];
        const starR = isMob ? 4.0 : 5.5;
        const shimmer = 0.62 + 0.38 * Math.sin(t * 1.4 + b.phaseA * 1.5);

        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.angle * 1.25);

        // Delicate hanging vertical gold filament
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.45)';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, dropLen + 4);
        ctx.stroke();

        const tipY = dropLen + 4 + starR * 0.65;
        if (b.dropKind === 'star5') {
          drawFivePointStar(0, tipY, starR, shimmer);
        } else if (b.dropKind === 'spark4') {
          drawFourPointSpark(0, tipY, starR * 0.95, shimmer);
        } else {
          drawLavenderPrism(0, tipY, starR * 0.88, shimmer);
        }
        ctx.restore();
      }

      // Draw medium warm Edison glass orbs + crisp brass caps
      for (const b of bulbs) {
        const inten = b.intensity;
        const sockW = isMob ? 3.8 : 4.8;
        const sockH = isMob ? 3.2 : 4.0;
        const orbY = sockH + 1.5 + orbR;

        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.angle);

        // Short wire stem
        ctx.strokeStyle = 'rgba(212, 175, 55, 0.55)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, 2);
        ctx.stroke();

        // Crisp brass socket cap
        const capGrad = ctx.createLinearGradient(-sockW / 2, 0, sockW / 2, 0);
        capGrad.addColorStop(0, '#784c0c');
        capGrad.addColorStop(0.4, '#fde68a');
        capGrad.addColorStop(1, '#6b4209');
        ctx.fillStyle = capGrad;
        ctx.beginPath();
        ctx.roundRect(-sockW / 2, 1.8, sockW, sockH, 1.2);
        ctx.fill();

        // Lush soft golden bokeh halo (~26px desktop)
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const haloR = (isMob ? 15 : 21) + inten * (isMob ? 4 : 6);
        const hg = ctx.createRadialGradient(0, orbY, orbR * 0.25, 0, orbY, haloR);
        hg.addColorStop(0, `rgba(${b.color.glow}, ${(0.42 * inten).toFixed(3)})`);
        hg.addColorStop(0.38, `rgba(${b.color.glow}, ${(0.14 * inten).toFixed(3)})`);
        hg.addColorStop(1, `rgba(${b.color.glow}, 0)`);
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.arc(0, orbY, haloR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Edison glass orb body
        const og = ctx.createRadialGradient(-orbR * 0.25, orbY - orbR * 0.25, 0.4, 0, orbY, orbR);
        og.addColorStop(0, b.color.core);
        og.addColorStop(0.55, b.color.mid);
        og.addColorStop(1, `rgba(${b.color.glow}, ${(0.7 + inten * 0.28).toFixed(2)})`);
        ctx.globalAlpha = Math.max(0.62, Math.min(1, 0.5 + inten * 0.5));
        ctx.fillStyle = og;
        ctx.beginPath();
        ctx.arc(0, orbY, orbR, 0, Math.PI * 2);
        ctx.fill();

        // Delicate warm internal Edison filament arc
        ctx.globalAlpha = Math.max(0.45, Math.min(1, inten));
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.arc(0, orbY + orbR * 0.08, orbR * 0.42, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();

        // Crisp glass specular dot
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-orbR * 0.34, orbY - orbR * 0.32, orbR * 0.24, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };
    const onLeave = () => {
      mouseX = -999;
      mouseY = -999;
    };

    build();
    window.addEventListener('resize', build);
    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mouseleave', onLeave);
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', build);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseleave', onLeave);
    };
  }, [reflectionStrength, mode]);

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: 96,
        pointerEvents: 'none',
        zIndex,
      }}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} style={{ display: 'block', width: '100%', height: 96 }} />
    </div>
  );
}
