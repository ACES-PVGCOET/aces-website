'use client';

import React, { useEffect, useRef } from 'react';

export interface Fireworks2027Props {
  /** Launches 3 clean opener bursts + choreographed 4-rocket single-line "2027" sparkler finale */
  trigger: boolean;
  /** When true (after midnight 2027 IST), keeps launching gentle random celebration rockets across the sky */
  loop?: boolean;
  /** z-index (default 25) */
  zIndex?: number;
}

type OpenerType = 'willow' | 'doubleRing' | 'star5' | 'crossette' | 'spiral';

const OPENER_TYPES: OpenerType[] = ['willow', 'doubleRing', 'star5', 'crossette', 'spiral'];

const COLOR_GOLD = '253, 224, 71';
const COLOR_GOLD_SOFT = '254, 240, 138';
const COLOR_IVORY = '255, 251, 235';
const COLOR_WHITE = '255, 255, 255';
const COLOR_LAVENDER = '192, 132, 252';
const COLOR_ROSE_GOLD = '251, 182, 148';
const COLOR_ICE_CYAN = '125, 211, 252';

interface Pt {
  x: number;
  y: number;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  g: number;
  framesLeft: number;
  wigglePhase: number;
  kind: 'opener' | 'digit';
  openerType?: OpenerType;
  digit?: string;
  digitIndex?: number;
  scale: number;
  trail: Pt[];
}

interface StarParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  drag: number;
  gravity: number;
  angularDrift: number;
  life: number;
  decay: number;
  color: string;
  size: number;
  trailLen: number;
  trail: Pt[];
  twinkle: boolean;
  twinklePhase: number;
  spawnGlitter: boolean;
  isCrossetteComet: boolean;
  splitAtMs: number;
  hasSplit: boolean;
}

interface MicroParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  drag: number;
  life: number;
  decay: number;
  delay: number;
  size: number;
  color: string;
  flickerPhase: number;
}

interface ShockwaveHalo {
  x: number;
  y: number;
  maxR: number;
  color: string;
  bornAt: number;
  lifeMs: number;
  peakAlpha: number;
}

interface DigitCore {
  cx: number;
  cy: number;
  digitW: number;
  digitH: number;
  pathPoints: Pt[];
  slashPoints?: [Pt, Pt];
  bornAt: number;
  isMobile: boolean;
}

interface SparklerParticle {
  originX: number;
  originY: number;
  tx: number;
  ty: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  bornAt: number;
  phase: number;
  flickerFreq: number;
  released: boolean;
  life: number;
  decay: number;
  trail: Pt[];
}

interface HaloMarker67 {
  x: number;
  y: number;
  vx: number;
  vy: number;
  bornAt: number;
  color: string;
  isMobile: boolean;
}

function getDigitDimensions(isMobile: boolean) {
  const digitH = isMobile ? 48 : 84;
  const digitW = digitH * 0.56;
  const gap = digitW * 0.48;
  return { digitW, digitH, gap };
}

/**
 * Futuristic cyber-geometric (slanted) single-line vector paths
 * (normalized 0..1 width x 0..1 height) with a sleek -7° forward italic skew
 * (horizontal shear -0.12 matching ctx.transform(1, 0, -0.12, 1, 0, 0)).
 */
function buildDigitVectorPath(
  digit: string,
  cx: number,
  cy: number,
  digitW: number,
  digitH: number
): { pathPoints: Pt[]; slashPoints?: [Pt, Pt] } {
  const skewX = -0.12;
  const mapPt = (nx: number, ny: number): Pt => {
    const lx = (nx - 0.5) * digitW;
    const ly = (ny - 0.5) * digitH;
    return {
      x: cx + lx + skewX * ly,
      y: cy + ly,
    };
  };

  if (digit === '2') {
    // Angular chamfered tech '2'
    const coords: Array<[number, number]> = [
      [0.08, 0.24],
      [0.22, 0.06],
      [0.78, 0.06],
      [0.92, 0.20],
      [0.92, 0.36],
      [0.10, 0.84],
      [0.10, 0.94],
      [0.92, 0.94],
    ];
    return { pathPoints: coords.map(([nx, ny]) => mapPt(nx, ny)) };
  }

  if (digit === '0') {
    // Futuristic chamfered octagon loop + delicate coding slash (Ø)
    const coords: Array<[number, number]> = [
      [0.24, 0.06],
      [0.76, 0.06],
      [0.92, 0.22],
      [0.92, 0.78],
      [0.76, 0.94],
      [0.24, 0.94],
      [0.08, 0.78],
      [0.08, 0.22],
      [0.24, 0.06],
    ];
    return {
      pathPoints: coords.map(([nx, ny]) => mapPt(nx, ny)),
      slashPoints: [mapPt(0.24, 0.78), mapPt(0.76, 0.22)],
    };
  }

  // Sharp notched cyber '7'
  const coords: Array<[number, number]> = [
    [0.10, 0.20],
    [0.10, 0.06],
    [0.92, 0.06],
    [0.84, 0.22],
    [0.30, 0.94],
  ];
  return { pathPoints: coords.map(([nx, ny]) => mapPt(nx, ny)) };
}

/**
 * Resample a polyline into `count` evenly spaced points strictly along its arc length.
 */
function resampleEvenly(path: Pt[], count: number): Pt[] {
  if (path.length === 0 || count <= 0) return [];
  const cumLen: number[] = [0];
  let total = 0;
  for (let i = 1; i < path.length; i++) {
    total += Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y);
    cumLen.push(total);
  }
  if (total === 0) return [path[0]];

  const out: Pt[] = [];
  const isClosed =
    Math.hypot(path[path.length - 1].x - path[0].x, path[path.length - 1].y - path[0].y) < 0.5;
  const denom = isClosed ? count : Math.max(1, count - 1);

  let segIdx = 0;
  for (let i = 0; i < count; i++) {
    const targetDist = (total * i) / denom;
    while (segIdx < cumLen.length - 2 && cumLen[segIdx + 1] < targetDist) {
      segIdx++;
    }
    const d0 = cumLen[segIdx];
    const d1 = cumLen[segIdx + 1];
    const u = d1 > d0 ? (targetDist - d0) / (d1 - d0) : 0;
    const p0 = path[segIdx];
    const p1 = path[segIdx + 1];
    out.push({
      x: p0.x + (p1.x - p0.x) * u,
      y: p0.y + (p1.y - p0.y) * u,
    });
  }
  return out;
}

/**
 * Trace a polyline smoothly on a Canvas 2D context.
 */
function tracePolyline(ctx: CanvasRenderingContext2D, pts: Pt[]) {
  if (pts.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i].x, pts[i].y);
  }
}

/**
 * Full-screen non-blocking 2027 Cinematic Fireworks:
 * 1) 3 clean warm-up bursts (0ms, 320ms, 640ms) at varied heights (18%-48%).
 * 2) 4 sequential golden-comet rockets (1050ms, 1150ms, 1250ms, 1350ms) igniting sleek
 *    single-line vector neon-sparkler "2" -> "0" -> "2" -> "7" with glowing core stroke,
 *    delicate evenly spaced twinkling sparks, and dripping golden embers.
 * 3) Wide champagne-gold & lavender framing willow ring around "2027" when "7" ignites.
 * 4) Synchronized slow golden willow cascade dissolve with clean 60fps auto-stop.
 */
export default function Fireworks2027({ trigger, loop = false, zIndex = 25 }: Fireworks2027Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!trigger) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let fwW = window.innerWidth;
    let fwH = window.innerHeight;

    const resize = () => {
      fwW = window.innerWidth;
      fwH = window.innerHeight;
      canvas.width = Math.floor(fwW * dpr);
      canvas.height = Math.floor(fwH * dpr);
      canvas.style.width = `${fwW}px`;
      canvas.style.height = `${fwH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const rockets: Rocket[] = [];
    const stars: StarParticle[] = [];
    const micros: MicroParticle[] = [];
    const halos: ShockwaveHalo[] = [];
    const digitCores: DigitCore[] = [];
    const sparklers: SparklerParticle[] = [];
    const haloMarkers67: HaloMarker67[] = [];

    let rafId = 0;
    let cancelled = false;
    let launchedCount = 0;
    let dissolveAtMs = Infinity;

    const isMobInit = fwW < 520;
    const mScale = isMobInit ? 0.54 : 1.0;

    const addHalo = (
      x: number,
      y: number,
      color: string,
      maxR: number,
      now: number,
      peakAlpha = 0.3,
      lifeMs = 190
    ) => {
      halos.push({ x, y, maxR, color, bornAt: now, lifeMs, peakAlpha });
    };

    const spawnFramingHalo = (centerX: number, centerY: number, isMob: boolean, now: number) => {
      const { digitW, digitH, gap } = getDigitDimensions(isMob);
      const totalW = 4 * digitW + 3 * gap;
      const rx = totalW * 0.72;
      const ry = digitH * 0.95;
      const count = isMob ? 48 : 72;

      addHalo(centerX, centerY, COLOR_GOLD, rx * 0.9, now, 0.14, 240);

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count;
        const startX = centerX + Math.cos(angle) * rx;
        const startY = centerY + Math.sin(angle) * ry;
        const outSpeed = (isMob ? 0.7 : 1.1) + Math.random() * 0.4;
        const isLavender = i % 3 === 0;

        stars.push({
          x: startX,
          y: startY,
          vx: Math.cos(angle) * outSpeed,
          vy: Math.sin(angle) * outSpeed * 0.65 - 0.15,
          drag: 0.972,
          gravity: 0.036 + Math.random() * 0.012,
          angularDrift: 0,
          life: 1,
          decay: 0.0085 + Math.random() * 0.003,
          color: isLavender ? COLOR_LAVENDER : i % 2 === 0 ? COLOR_GOLD : COLOR_GOLD_SOFT,
          size: isMob ? 1.5 : 2.0,
          trailLen: 14,
          trail: [{ x: startX, y: startY }],
          twinkle: true,
          twinklePhase: Math.random() * Math.PI * 2,
          spawnGlitter: i % 2 === 0,
          isCrossetteComet: false,
          splitAtMs: 0,
          hasSplit: false,
        });
      }

      // Subtle, understated "67" Easter-egg markers woven around the outer framing halo ring
      const markerAnglesDeg = [30, 90, 150, 210, 270, 330];
      const markerRx = rx * 1.1;
      const markerRy = ry * 1.12;
      markerAnglesDeg.forEach((deg, idx) => {
        const a = (deg * Math.PI) / 180;
        haloMarkers67.push({
          x: centerX + Math.cos(a) * markerRx,
          y: centerY + Math.sin(a) * markerRy,
          vx: Math.cos(a) * (isMob ? 0.16 : 0.24),
          vy: Math.sin(a) * (isMob ? 0.12 : 0.18),
          bornAt: now,
          color: idx % 2 === 0 ? COLOR_GOLD_SOFT : '233, 213, 255',
          isMobile: isMob,
        });
      });
    };

    const spawnDigitSparkler = (
      digit: string,
      digitIndex: number,
      cx: number,
      cy: number,
      now: number
    ) => {
      const isMob = fwW < 520;
      const { digitW, digitH } = getDigitDimensions(isMob);

      addHalo(cx, cy, COLOR_GOLD, isMob ? 46 : 78, now, 0.28, 200);
      addHalo(cx, cy, COLOR_LAVENDER, isMob ? 34 : 58, now, 0.18, 220);

      const { pathPoints, slashPoints } = buildDigitVectorPath(digit, cx, cy, digitW, digitH);
      digitCores.push({
        cx,
        cy,
        digitW,
        digitH,
        pathPoints,
        slashPoints,
        bornAt: now,
        isMobile: isMob,
      });

      // Sample 28-36 evenly spaced delicate sparkler dots strictly along the single-line path
      const sparkCount = isMob ? 28 : 36;
      const sampled = resampleEvenly(pathPoints, sparkCount);
      for (let i = 0; i < sampled.length; i++) {
        const pt = sampled[i];
        const color = i % 2 === 0 ? COLOR_GOLD : COLOR_WHITE;
        sparklers.push({
          originX: cx,
          originY: cy,
          tx: pt.x,
          ty: pt.y,
          x: cx,
          y: cy,
          vx: 0,
          vy: 0,
          color,
          size: 1.2 + Math.random() * 1.0, // crisp 1.2-2.2px sparks
          bornAt: now,
          phase: Math.random() * Math.PI * 2,
          flickerFreq: 18 + Math.random() * 20,
          released: false,
          life: 1,
          decay: 0.0085 + Math.random() * 0.005,
          trail: [{ x: pt.x, y: pt.y }],
        });
      }

      // Moment final "7" ignites: schedule synchronized ~1.35s hold & launch royal framing halo
      if (digitIndex === 3) {
        dissolveAtMs = now + 240 + 1350;
        const finaleY = isMob ? fwH * 0.28 : fwH * 0.26;
        spawnFramingHalo(fwW * 0.5, finaleY, isMob, now);
      }
    };

    const spawnCrossetteSplit = (x: number, y: number, now: number, scale: number) => {
      addHalo(x, y, COLOR_IVORY, 22 * scale, now, 0.26);
      const count = 8;
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
        const sp = (1.1 + Math.random() * 1.4) * Math.max(0.7, scale);
        micros.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          gravity: 0.042,
          drag: 0.94,
          life: 1,
          decay: 0.038 + Math.random() * 0.02,
          delay: 0,
          size: 1.1 + Math.random() * 0.8,
          color: i % 2 === 0 ? COLOR_IVORY : COLOR_GOLD,
          flickerPhase: Math.random() * 10,
        });
      }
    };

    const spawnOpenerBurst = (x: number, y: number, type: OpenerType, scale: number, now: number) => {
      if (type === 'willow') {
        addHalo(x, y, COLOR_GOLD, 72 * scale, now, 0.28);
        const count = Math.round(38 * scale);
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
          const speed = (1.8 + Math.random() * 2.4) * scale;
          stars.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 0.25 * scale,
            drag: 0.958,
            gravity: 0.072,
            angularDrift: 0,
            life: 1,
            decay: 0.012 + Math.random() * 0.004,
            color: i % 3 === 0 ? COLOR_IVORY : COLOR_GOLD,
            size: 1.6,
            trailLen: 14,
            trail: [{ x, y }],
            twinkle: true,
            twinklePhase: Math.random() * Math.PI * 2,
            spawnGlitter: i % 2 === 0,
            isCrossetteComet: false,
            splitAtMs: 0,
            hasSplit: false,
          });
        }
        return;
      }

      if (type === 'doubleRing') {
        addHalo(x, y, COLOR_LAVENDER, 70 * scale, now, 0.28);
        const inner = Math.max(14, Math.round(20 * scale));
        for (let i = 0; i < inner; i++) {
          const a = (Math.PI * 2 * i) / inner;
          stars.push({
            x,
            y,
            vx: Math.cos(a) * 2.1 * scale,
            vy: Math.sin(a) * 2.1 * scale,
            drag: 0.96,
            gravity: 0.025,
            angularDrift: 0,
            life: 1,
            decay: 0.014,
            color: COLOR_LAVENDER,
            size: 1.8,
            trailLen: 6,
            trail: [{ x, y }],
            twinkle: true,
            twinklePhase: Math.random() * Math.PI * 2,
            spawnGlitter: false,
            isCrossetteComet: false,
            splitAtMs: 0,
            hasSplit: false,
          });
        }
        const outer = Math.max(20, Math.round(30 * scale));
        for (let i = 0; i < outer; i++) {
          const a = (Math.PI * 2 * i) / outer;
          stars.push({
            x,
            y,
            vx: Math.cos(a) * 3.8 * scale,
            vy: Math.sin(a) * 3.8 * scale,
            drag: 0.96,
            gravity: 0.026,
            angularDrift: 0,
            life: 1,
            decay: 0.0135,
            color: COLOR_GOLD,
            size: 1.75,
            trailLen: 7,
            trail: [{ x, y }],
            twinkle: true,
            twinklePhase: Math.random() * Math.PI * 2,
            spawnGlitter: false,
            isCrossetteComet: false,
            splitAtMs: 0,
            hasSplit: false,
          });
        }
        return;
      }

      if (type === 'star5') {
        addHalo(x, y, COLOR_GOLD, 72 * scale, now, 0.28);
        const rotOffset = -Math.PI / 2 + (Math.random() - 0.5) * 0.35;
        const outerR = 4.3 * scale;
        const innerR = outerR * 0.42;
        const verts: Pt[] = [];
        for (let k = 0; k < 10; k++) {
          const r = k % 2 === 0 ? outerR : innerR;
          const a = rotOffset + (k * Math.PI) / 5;
          verts.push({ x: Math.cos(a) * r, y: Math.sin(a) * r });
        }
        const perEdge = 4;
        for (let e = 0; e < 10; e++) {
          const p0 = verts[e];
          const p1 = verts[(e + 1) % 10];
          for (let j = 0; j < perEdge; j++) {
            const u = j / perEdge;
            stars.push({
              x,
              y,
              vx: p0.x + (p1.x - p0.x) * u,
              vy: p0.y + (p1.y - p0.y) * u,
              drag: 0.955,
              gravity: 0.018,
              angularDrift: 0,
              life: 1,
              decay: 0.0135,
              color: j === 0 && e % 2 === 0 ? COLOR_IVORY : COLOR_GOLD,
              size: 1.85,
              trailLen: 7,
              trail: [{ x, y }],
              twinkle: true,
              twinklePhase: Math.random() * Math.PI * 2,
              spawnGlitter: false,
              isCrossetteComet: false,
              splitAtMs: 0,
              hasSplit: false,
            });
          }
        }
        return;
      }

      if (type === 'crossette') {
        addHalo(x, y, COLOR_IVORY, 62 * scale, now, 0.28);
        const comets = 6;
        for (let i = 0; i < comets; i++) {
          const a = (Math.PI * 2 * i) / comets + Math.random() * 0.2;
          const sp = 3.1 * scale;
          stars.push({
            x,
            y,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            drag: 0.985,
            gravity: 0.03,
            angularDrift: 0,
            life: 1,
            decay: 0.008,
            color: i % 2 === 0 ? COLOR_IVORY : COLOR_GOLD,
            size: 2.3,
            trailLen: 10,
            trail: [{ x, y }],
            twinkle: false,
            twinklePhase: 0,
            spawnGlitter: true,
            isCrossetteComet: true,
            splitAtMs: now + 320,
            hasSplit: false,
          });
        }
        return;
      }

      // Swirl Spiral
      addHalo(x, y, COLOR_ICE_CYAN, 68 * scale, now, 0.28);
      const cols = [COLOR_ROSE_GOLD, COLOR_GOLD_SOFT, COLOR_ICE_CYAN];
      const spinDir = Math.random() < 0.5 ? 1 : -1;
      for (let arm = 0; arm < 5; arm++) {
        const baseA = (Math.PI * 2 * arm) / 5;
        const col = cols[arm % cols.length];
        for (let j = 1; j <= 8; j++) {
          const ratio = j / 8;
          const sp = (0.9 + ratio * 3.1) * scale;
          const a = baseA + ratio * 0.65 * spinDir;
          stars.push({
            x,
            y,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            drag: 0.964,
            gravity: 0.026,
            angularDrift: 0.016 * spinDir,
            life: 1,
            decay: 0.013,
            color: col,
            size: 1.45 + ratio * 0.7,
            trailLen: 9,
            trail: [{ x, y }],
            twinkle: ratio > 0.7,
            twinklePhase: Math.random() * Math.PI * 2,
            spawnGlitter: false,
            isCrossetteComet: false,
            splitAtMs: 0,
            hasSplit: false,
          });
        }
      }
    };

    const launchOpenerRocket = (
      startXn: number,
      targetXn: number,
      targetYn: number,
      openerType: OpenerType,
      scale: number
    ) => {
      const sx = fwW * startXn;
      const sy = fwH + 10;
      const tx = fwW * targetXn;
      const ty = fwH * targetYn;
      const frames = 30;
      const g = 0.12;
      rockets.push({
        x: sx,
        y: sy,
        vx: (tx - sx) / frames,
        vy: (ty - sy - 0.5 * g * frames * frames) / frames,
        g,
        framesLeft: frames,
        wigglePhase: Math.random() * Math.PI * 2,
        kind: 'opener',
        openerType,
        scale,
        trail: [{ x: sx, y: sy }],
      });
      launchedCount++;
    };

    const launchDigitRocket = (digit: string, digitIndex: number) => {
      const isMob = fwW < 520;
      const { digitW, gap } = getDigitDimensions(isMob);
      const pitch = digitW + gap;
      const centerX = fwW * 0.5;
      const tx = centerX + (digitIndex - 1.5) * pitch;
      const ty = isMob ? fwH * 0.28 : fwH * 0.26;
      const sx = centerX + (digitIndex - 1.5) * pitch * 0.52;
      const sy = fwH + 10;
      const frames = 36;
      const g = 0.12;

      rockets.push({
        x: sx,
        y: sy,
        vx: (tx - sx) / frames,
        vy: (ty - sy - 0.5 * g * frames * frames) / frames,
        g,
        framesLeft: frames,
        wigglePhase: 0,
        kind: 'digit',
        digit,
        digitIndex,
        scale: 1,
        trail: [{ x: sx, y: sy }],
      });
      launchedCount++;
    };

    // 3 clean staggered opener rockets (0ms, 320ms, 640ms) at varied heights (18%-48%)
    const shuffledOpeners = [...OPENER_TYPES].sort(() => Math.random() - 0.5);
    const openerZones = [
      { startX: 0.2, targetX: 0.22 + Math.random() * 0.1, targetY: 0.2 + Math.random() * 0.12 },
      { startX: 0.8, targetX: 0.68 + Math.random() * 0.1, targetY: 0.34 + Math.random() * 0.14 },
      { startX: 0.45 + Math.random() * 0.1, targetX: 0.42 + Math.random() * 0.16, targetY: 0.18 + Math.random() * 0.1 },
    ];
    const openerDelays = [0, 320, 640];
    const totalRockets = 3 + 4;

    const timers: number[] = [];

    openerDelays.forEach((delay, idx) => {
      const z = openerZones[idx];
      const scale = (0.72 + Math.random() * 0.16) * mScale;
      timers.push(
        window.setTimeout(
          () => launchOpenerRocket(z.startX, z.targetX, z.targetY, shuffledOpeners[idx], scale),
          delay
        )
      );
    });

    // 4 choreographed golden-comet rockets igniting "2" -> "0" -> "2" -> "7"
    const digits = ['2', '0', '2', '7'];
    const digitDelays = [1050, 1150, 1250, 1350];
    digits.forEach((d, idx) => {
      timers.push(window.setTimeout(() => launchDigitRocket(d, idx), digitDelays[idx]));
    });

    // After midnight 2027 IST: keep launching random celebration rockets here and there
    let loopTimeoutId: number | null = null;
    const scheduleNextAmbientBurst = () => {
      if (cancelled || !loop) return;
      const waitMs = 2200 + Math.random() * 1900;
      loopTimeoutId = window.setTimeout(() => {
        if (cancelled) return;
        const burstCount = Math.random() < 0.45 ? 2 : 1;
        for (let b = 0; b < burstCount; b++) {
          const sx = 0.1 + Math.random() * 0.8;
          const tx = 0.12 + Math.random() * 0.76;
          const ty = 0.15 + Math.random() * 0.36;
          const type = OPENER_TYPES[Math.floor(Math.random() * OPENER_TYPES.length)];
          const sc = (0.76 + Math.random() * 0.28) * mScale;
          if (b === 0) {
            launchOpenerRocket(sx, tx, ty, type, sc);
          } else {
            timers.push(
              window.setTimeout(() => launchOpenerRocket(sx, tx, ty, type, sc), 240 + Math.random() * 260)
            );
          }
        }
        scheduleNextAmbientBurst();
      }, waitMs);
    };

    if (loop) {
      loopTimeoutId = window.setTimeout(scheduleNextAmbientBurst, 4600);
    }

    const step = (nowMs: number) => {
      if (cancelled) return;
      const t = nowMs * 0.001;
      ctx.clearRect(0, 0, fwW, fwH);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Soft shockwave flash halos
      for (let i = halos.length - 1; i >= 0; i--) {
        const h = halos[i];
        const age = nowMs - h.bornAt;
        if (age >= h.lifeMs) {
          halos.splice(i, 1);
          continue;
        }
        const p = age / h.lifeMs;
        const r = h.maxR * (0.28 + 0.72 * Math.pow(p, 0.55));
        const alpha = h.peakAlpha * (1 - p);

        const grad = ctx.createRadialGradient(h.x, h.y, r * 0.1, h.x, h.y, r);
        grad.addColorStop(0, `rgba(${h.color}, ${(alpha * 0.8).toFixed(3)})`);
        grad.addColorStop(0.65, `rgba(${h.color}, ${(alpha * 0.2).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${h.color}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(h.x, h.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Thin Luminous Core Strokes for each single-line geometric digit
      for (let i = digitCores.length - 1; i >= 0; i--) {
        const dc = digitCores[i];
        const age = nowMs - dc.bornAt;
        let strokeAlpha = 0;

        if (age < 240) {
          const p = Math.max(0, Math.min(1, age / 240));
          strokeAlpha = p * p;
        } else if (nowMs < dissolveAtMs) {
          strokeAlpha = 0.9 + 0.1 * Math.sin(t * 7 + i * 1.3);
        } else {
          const fadeOut = (nowMs - dissolveAtMs) / 620;
          strokeAlpha = Math.max(0, 1 - fadeOut);
        }

        if (strokeAlpha <= 0.01 && nowMs >= dissolveAtMs) {
          digitCores.splice(i, 1);
          continue;
        }

        // Subtle atmospheric lavender-gold bloom behind digit center
        const bloomR = dc.isMobile ? 42 : 70;
        const bg = ctx.createRadialGradient(dc.cx, dc.cy, 2, dc.cx, dc.cy, bloomR);
        bg.addColorStop(0, `rgba(253, 224, 71, ${(0.18 * strokeAlpha).toFixed(3)})`);
        bg.addColorStop(0.6, `rgba(192, 132, 252, ${(0.1 * strokeAlpha).toFixed(3)})`);
        bg.addColorStop(1, 'rgba(192, 132, 252, 0)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(dc.cx, dc.cy, bloomR, 0, Math.PI * 2);
        ctx.fill();

        // Dual-tone razor-sharp cyber core: faint outer ACES violet shimmer + champagne-gold core
        const baseLW = dc.isMobile ? 2.0 : 2.8;
        ctx.save();
        ctx.globalAlpha = strokeAlpha;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'miter';
        ctx.miterLimit = 6;

        // Faint outer ACES electric-violet shimmer
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.34)';
        ctx.lineWidth = baseLW + 2.4;
        ctx.shadowColor = '#c084fc';
        ctx.shadowBlur = 16;
        tracePolyline(ctx, dc.pathPoints);
        ctx.stroke();

        // Crisp glowing champagne-gold / white core stroke
        ctx.strokeStyle = '#fffef5';
        ctx.lineWidth = baseLW;
        ctx.shadowColor = '#fde047';
        ctx.shadowBlur = 14;
        tracePolyline(ctx, dc.pathPoints);
        ctx.stroke();

        // Delicate diagonal coding slash inside '0' (Ø) in soft ACES lavender
        if (dc.slashPoints) {
          const [s0, s1] = dc.slashPoints;
          ctx.strokeStyle = '#e9d5ff';
          ctx.lineWidth = baseLW * 0.65;
          ctx.shadowColor = '#c084fc';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.moveTo(s0.x, s0.y);
          ctx.lineTo(s1.x, s1.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Ascending rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        const isDigit = r.kind === 'digit';
        const speed = Math.hypot(r.vx, r.vy) || 1;
        const perpX = -r.vy / speed;
        const perpY = r.vx / speed;
        const wiggle = isDigit ? 0 : Math.sin(t * 24 + r.wigglePhase) * 0.55;

        r.x += r.vx + perpX * wiggle;
        r.y += r.vy + perpY * wiggle;
        r.vy += r.g;
        r.framesLeft--;
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > (isDigit ? 18 : 12)) r.trail.shift();

        if (Math.random() < (isDigit ? 0.6 : 0.35)) {
          micros.push({
            x: r.x + (Math.random() - 0.5) * 2.5,
            y: r.y + (Math.random() - 0.5) * 2.5,
            vx: -r.vx * 0.08 + (Math.random() - 0.5) * 0.5,
            vy: -r.vy * 0.05 + Math.random() * 0.35,
            gravity: 0.025,
            drag: 0.95,
            life: 1,
            decay: 0.07,
            delay: 0,
            size: isDigit ? 1.2 + Math.random() * 0.8 : 0.95 + Math.random() * 0.6,
            color: Math.random() < 0.4 ? COLOR_IVORY : COLOR_GOLD,
            flickerPhase: Math.random() * 10,
          });
        }

        for (let j = 1; j < r.trail.length; j++) {
          const ratio = j / r.trail.length;
          ctx.strokeStyle = `rgba(254, 232, 165, ${(ratio * (isDigit ? 0.88 : 0.7)).toFixed(2)})`;
          ctx.lineWidth = (isDigit ? 1.1 : 0.7) + ratio * (isDigit ? 2.1 : 1.5);
          ctx.beginPath();
          ctx.moveTo(r.trail[j - 1].x, r.trail[j - 1].y);
          ctx.lineTo(r.trail[j].x, r.trail[j].y);
          ctx.stroke();
        }
        ctx.fillStyle = 'rgba(255, 253, 240, 0.98)';
        ctx.beginPath();
        ctx.arc(r.x, r.y, isDigit ? 2.6 : 2.0, 0, Math.PI * 2);
        ctx.fill();

        if (r.framesLeft <= 0) {
          if (r.kind === 'digit' && r.digit !== undefined && r.digitIndex !== undefined) {
            spawnDigitSparkler(r.digit, r.digitIndex, r.x, r.y, nowMs);
          } else if (r.openerType) {
            spawnOpenerBurst(r.x, r.y, r.openerType, r.scale, nowMs);
          }
          rockets.splice(i, 1);
        }
      }

      // Opener & framing willow ring stars
      for (let i = stars.length - 1; i >= 0; i--) {
        const st = stars[i];
        if (st.angularDrift !== 0) {
          const ca = Math.cos(st.angularDrift);
          const sa = Math.sin(st.angularDrift);
          const nvx = st.vx * ca - st.vy * sa;
          const nvy = st.vx * sa + st.vy * ca;
          st.vx = nvx;
          st.vy = nvy;
        }
        st.vx *= st.drag;
        st.vy = st.vy * st.drag + st.gravity;
        st.x += st.vx;
        st.y += st.vy;
        st.life -= st.decay;
        st.trail.push({ x: st.x, y: st.y });
        if (st.trail.length > st.trailLen) st.trail.shift();

        if (st.isCrossetteComet && !st.hasSplit && nowMs >= st.splitAtMs) {
          st.hasSplit = true;
          spawnCrossetteSplit(st.x, st.y, nowMs, mScale);
          stars.splice(i, 1);
          continue;
        }

        if (st.spawnGlitter && st.life > 0.25 && Math.random() < 0.2) {
          micros.push({
            x: st.x + (Math.random() - 0.5) * 2.2,
            y: st.y + (Math.random() - 0.5) * 2.2,
            vx: 0,
            vy: 0.14 + Math.random() * 0.15,
            gravity: 0.01,
            drag: 0.98,
            life: 1,
            decay: 0.055 + Math.random() * 0.03,
            delay: Math.floor(Math.random() * 3),
            size: 0.8 + Math.random() * 0.95,
            color: Math.random() < 0.45 ? COLOR_IVORY : st.color,
            flickerPhase: Math.random() * 12,
          });
        }

        const lifeClamped = Math.max(0, st.life);
        const tw = st.twinkle ? (Math.sin(t * 20 + st.twinklePhase) > -0.35 ? 1 : 0.35) : 1;

        for (let j = 1; j < st.trail.length; j++) {
          const ratio = j / st.trail.length;
          ctx.strokeStyle = `rgba(${st.color}, ${(ratio * lifeClamped * 0.72 * tw).toFixed(3)})`;
          ctx.lineWidth = st.size * (0.35 + ratio * 0.65);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(st.trail[j - 1].x, st.trail[j - 1].y);
          ctx.lineTo(st.trail[j].x, st.trail[j].y);
          ctx.stroke();
        }
        if (lifeClamped > 0.04) {
          ctx.fillStyle = `rgba(${st.color}, ${(lifeClamped * tw).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(st.x, st.y, st.size * 0.72, 0, Math.PI * 2);
          ctx.fill();
        }
        if (st.life <= 0) stars.splice(i, 1);
      }

      // Delicate twinkling sparkler dots strictly along each single-line digit path
      for (let i = sparklers.length - 1; i >= 0; i--) {
        const sp = sparklers[i];
        const age = nowMs - sp.bornAt;
        let alpha = 1;
        let drawSize = sp.size;

        if (age < 240) {
          const p = Math.max(0, Math.min(1, age / 240));
          const eased = 1 - Math.pow(1 - p, 3);
          sp.x = sp.originX + (sp.tx - sp.originX) * eased;
          sp.y = sp.originY + (sp.ty - sp.originY) * eased;
          alpha = 0.55 + 0.45 * eased;
        } else if (nowMs < dissolveAtMs) {
          sp.x = sp.tx;
          sp.y = sp.ty;
          const flicker = 0.5 + 0.5 * Math.sin(t * sp.flickerFreq + sp.phase);
          alpha = flicker > 0.2 ? 0.65 + flicker * 0.35 : 0.22;

          // Delicate downward-dripping golden micro-embers during hold
          if (Math.random() < 0.024 && micros.length < 240) {
            micros.push({
              x: sp.x + (Math.random() - 0.5) * 1.4,
              y: sp.y + 0.8,
              vx: (Math.random() - 0.5) * 0.28,
              vy: 0.32 + Math.random() * 0.52,
              gravity: 0.032,
              drag: 0.99,
              life: 1,
              decay: 0.024 + Math.random() * 0.018,
              delay: 0,
              size: 0.8 + Math.random() * 0.75,
              color: Math.random() < 0.35 ? COLOR_WHITE : COLOR_GOLD,
              flickerPhase: Math.random() * 14,
            });
          }
        } else {
          // Graceful downward stardust cascade dissolve
          if (!sp.released) {
            sp.released = true;
            sp.x = sp.tx;
            sp.y = sp.ty;
            sp.vx = (Math.random() - 0.5) * 0.68;
            sp.vy = -0.22 + Math.random() * 0.42;
            sp.trail = [{ x: sp.x, y: sp.y }];
          }
          sp.vy += 0.042;
          sp.vx *= 0.992;
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.life -= sp.decay;
          sp.trail.push({ x: sp.x, y: sp.y });
          if (sp.trail.length > 7) sp.trail.shift();

          if (sp.life <= 0) {
            sparklers.splice(i, 1);
            continue;
          }
          const tw = Math.sin(t * 24 + sp.phase) > -0.2 ? 1 : 0.3;
          alpha = sp.life * tw;
          drawSize = sp.size * (0.45 + 0.55 * sp.life);

          for (let j = 1; j < sp.trail.length; j++) {
            const ratio = j / sp.trail.length;
            ctx.strokeStyle = `rgba(${COLOR_GOLD}, ${(ratio * alpha * 0.58).toFixed(3)})`;
            ctx.lineWidth = drawSize * (0.3 + ratio * 0.4);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(sp.trail[j - 1].x, sp.trail[j - 1].y);
            ctx.lineTo(sp.trail[j].x, sp.trail[j].y);
            ctx.stroke();
          }
        }

        // Crisp small spark halo + pinpoint core (no messy large blobs)
        const glowR = drawSize * 2.2;
        const sg = ctx.createRadialGradient(sp.x, sp.y, 0.15, sp.x, sp.y, glowR);
        sg.addColorStop(0, `rgba(${COLOR_WHITE}, ${(alpha * 0.95).toFixed(3)})`);
        sg.addColorStop(0.5, `rgba(${sp.color}, ${(alpha * 0.48).toFixed(3)})`);
        sg.addColorStop(1, `rgba(${sp.color}, 0)`);
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, glowR, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, alpha).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, drawSize * 0.52, 0, Math.PI * 2);
        ctx.fill();
      }

      // Micro-sparks (dripping embers, glitter shimmer, crossette splits)
      for (let i = micros.length - 1; i >= 0; i--) {
        const mc = micros[i];
        if (mc.delay > 0) {
          mc.delay--;
          continue;
        }
        mc.vx *= mc.drag;
        mc.vy = mc.vy * mc.drag + mc.gravity;
        mc.x += mc.vx;
        mc.y += mc.vy;
        mc.life -= mc.decay;
        if (mc.life <= 0) {
          micros.splice(i, 1);
          continue;
        }
        const snap = Math.sin(t * 58 + mc.flickerPhase) > -0.2 ? 1 : 0.28;
        ctx.fillStyle = `rgba(${mc.color}, ${(mc.life * snap).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mc.x, mc.y, mc.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle upright "67" Easter-egg markers along the outer framing halo (peak opacity 0.34)
      for (let i = haloMarkers67.length - 1; i >= 0; i--) {
        const mk = haloMarkers67[i];
        const age = nowMs - mk.bornAt;
        let alpha = 0;

        if (age < 320) {
          alpha = 0.34 * (age / 320);
        } else if (nowMs < dissolveAtMs) {
          alpha = 0.34 * (0.86 + 0.14 * Math.sin(t * 5.2 + i * 1.1));
        } else {
          const fadeOut = (nowMs - dissolveAtMs) / 760;
          alpha = 0.34 * Math.max(0, 1 - fadeOut);
        }

        if (alpha <= 0.006 && nowMs >= dissolveAtMs) {
          haloMarkers67.splice(i, 1);
          continue;
        }

        mk.x += mk.vx;
        mk.y += mk.vy;
        mk.vx *= 0.99;
        mk.vy *= 0.99;

        const fontSize = mk.isMobile ? 8.5 : 11;
        ctx.save();
        ctx.font = `600 ${fontSize}px "Inter", system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = `rgba(${mk.color}, ${alpha.toFixed(3)})`;
        ctx.shadowColor = `rgba(${mk.color}, ${(alpha * 0.9).toFixed(3)})`;
        ctx.shadowBlur = 4;
        ctx.fillText('67', mk.x, mk.y);
        ctx.restore();
      }

      ctx.restore();

      const allDone =
        !loop &&
        launchedCount >= totalRockets &&
        rockets.length === 0 &&
        stars.length === 0 &&
        micros.length === 0 &&
        halos.length === 0 &&
        digitCores.length === 0 &&
        sparklers.length === 0 &&
        haloMarkers67.length === 0;

      if (allDone) {
        ctx.clearRect(0, 0, fwW, fwH);
        return;
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
      if (loopTimeoutId !== null) clearTimeout(loopTimeoutId);
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [trigger, loop]);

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
