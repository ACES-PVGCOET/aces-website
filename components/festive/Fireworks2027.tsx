'use client';

import React, { useEffect, useRef } from 'react';

export interface Fireworks2027Props {
  /** Launches a fresh randomized 6-8 rocket salvo whenever this becomes true */
  trigger: boolean;
  /** z-index (default 25) */
  zIndex?: number;
}

const FW_THEMES = [
  // Champagne Gold
  { main: '253, 224, 71',  accent: '255, 251, 225', strobe: '255, 255, 255', crackle: '254, 240, 138' },
  // Starlight Silver
  { main: '226, 232, 240', accent: '255, 255, 255', strobe: '248, 250, 252', crackle: '255, 255, 255' },
  // Electric Lavender
  { main: '192, 132, 252', accent: '243, 232, 255', strobe: '250, 245, 255', crackle: '233, 213, 255' },
  // Rose-Gold
  { main: '251, 182, 148', accent: '255, 237, 213', strobe: '255, 247, 237', crackle: '254, 215, 170' },
  // Ice-Cyan
  { main: '125, 211, 252', accent: '224, 242, 254', strobe: '240, 249, 255', crackle: '186, 230, 253' },
];

/**
 * Full-screen non-blocking 2027 Fireworks:
 * Fresh randomized 6-8 rocket salvo on every pull -> random launch X, random angled trajectories,
 * spaced burst targets across varied heights, random scale, and New Year palettes.
 */
export default function Fireworks2027({ trigger, zIndex = 25 }: Fireworks2027Props) {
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

    const rockets: any[] = [];
    const stars: any[] = [];
    const glitters: any[] = [];
    const crackles: any[] = [];
    const flashes: any[] = [];
    let rafId = 0;

    const spawnBurst = (x: number, y: number, theme: (typeof FW_THEMES)[number], scale: number) => {
      flashes.push({ x, y, r: 95 * scale, alpha: 0.55, color: theme.main });

      const mainCount = Math.round(52 * scale);
      for (let i = 0; i < mainCount; i++) {
        const angle = (Math.PI * 2 * i) / mainCount + (Math.random() - 0.5) * 0.14;
        const speed = (2.6 + Math.random() * 4.4) * scale;
        stars.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          drag: 0.968 - Math.random() * 0.01,
          gravity: 0.052 + Math.random() * 0.018,
          life: 1,
          decay: 0.0105 + Math.random() * 0.0055,
          color: i % 3 === 0 ? theme.accent : theme.main,
          crackleColor: theme.crackle,
          size: 1.8 + Math.random() * 1.4,
          kind: 'glitter',
          willCrackle: Math.random() < 0.72,
          crackled: false,
          trail: [{ x, y }],
        });
      }

      const strobeCount = Math.round(28 * scale);
      for (let i = 0; i < strobeCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (1.2 + Math.random() * 3.6) * scale;
        stars.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          drag: 0.962,
          gravity: 0.036,
          life: 1,
          decay: 0.0085 + Math.random() * 0.004,
          color: theme.strobe,
          crackleColor: theme.crackle,
          size: 2.2 + Math.random() * 1.3,
          kind: 'strobe',
          strobeFreq: 16 + Math.random() * 12,
          strobePhase: Math.random() * Math.PI * 2,
          willCrackle: Math.random() < 0.45,
          crackled: false,
          trail: [{ x, y }],
        });
      }
    };

    const spawnCrackleCluster = (x: number, y: number, color: string) => {
      flashes.push({ x, y, r: 16, alpha: 0.65, color: '255, 255, 255' });
      const n = 4 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 1.1 + Math.random() * 2.5;
        crackles.push({
          x, y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: 1,
          decay: 0.055 + Math.random() * 0.045,
          color: i % 2 === 0 ? '255, 255, 255' : color,
          size: 1.1 + Math.random() * 1.1,
          flickerPhase: Math.random() * 10,
        });
      }
    };

    const launchRocket = (
      startXn: number,
      targetXn: number,
      targetYn: number,
      theme: (typeof FW_THEMES)[number],
      scale: number
    ) => {
      const sx = fwW * startXn;
      const sy = fwH + 10;
      const tx = fwW * targetXn;
      const ty = fwH * targetYn;
      const frames = 34 + Math.random() * 14;
      const g = 0.12;
      rockets.push({
        x: sx, y: sy,
        vx: (tx - sx) / frames,
        vy: (ty - sy - 0.5 * g * frames * frames) / frames,
        g,
        framesLeft: Math.round(frames),
        theme,
        scale,
        trail: [{ x: sx, y: sy }],
      });
    };

    // Fresh randomized 6-8 rocket salvo on every pull
    const m = fwW < 520 ? 0.54 : 1.0;
    const shotCount = 6 + Math.floor(Math.random() * 3); // 6, 7, or 8 rockets

    // Generate organic staggered delays between 0ms and 1700ms (first shot launches immediately)
    const delays = [0];
    for (let i = 1; i < shotCount; i++) {
      delays.push(Math.round(120 + Math.random() * 1580));
    }
    delays.sort((a, b) => a - b);

    const salvo: Array<{
      delay: number;
      startX: number;
      targetX: number;
      targetY: number;
      theme: (typeof FW_THEMES)[number];
      scale: number;
    }> = [];

    for (let i = 0; i < shotCount; i++) {
      const prev = salvo[i - 1];
      let targetX = 0.12 + Math.random() * 0.76;
      let targetY = 0.15 + Math.random() * 0.4;

      // Keep consecutive bursts spaced apart horizontally & vertically so they don't cluster
      if (prev) {
        for (let attempt = 0; attempt < 20; attempt++) {
          const candX = 0.12 + Math.random() * 0.76;
          const candY = 0.15 + Math.random() * 0.4;
          const dx = Math.abs(candX - prev.targetX);
          const dy = Math.abs(candY - prev.targetY);
          const dist = Math.hypot(dx, dy);
          if (dist >= 0.24 && (dx >= 0.16 || dy >= 0.14)) {
            targetX = candX;
            targetY = candY;
            break;
          }
        }
      }

      const startX = 0.12 + Math.random() * 0.76;
      const theme = FW_THEMES[Math.floor(Math.random() * FW_THEMES.length)];
      const randScale = 0.82 + Math.random() * 0.36; // 0.82x - 1.18x

      salvo.push({
        delay: delays[i],
        startX,
        targetX,
        targetY,
        theme,
        scale: randScale * m,
      });
    }

    const timers = salvo.map((shot) =>
      window.setTimeout(
        () => launchRocket(shot.startX, shot.targetX, shot.targetY, shot.theme, shot.scale),
        shot.delay
      )
    );

    const step = (nowMs: number) => {
      const t = nowMs * 0.001;
      ctx.clearRect(0, 0, fwW, fwH);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i];
        const grad = ctx.createRadialGradient(f.x, f.y, 1, f.x, f.y, f.r);
        grad.addColorStop(0, `rgba(${f.color}, ${f.alpha.toFixed(3)})`);
        grad.addColorStop(1, `rgba(${f.color}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
        f.alpha *= 0.84;
        f.r *= 1.03;
        if (f.alpha < 0.015) flashes.splice(i, 1);
      }

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.x += r.vx;
        r.y += r.vy;
        r.vy += r.g;
        r.framesLeft--;
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 10) r.trail.shift();

        for (let j = 1; j < r.trail.length; j++) {
          const ratio = j / r.trail.length;
          ctx.strokeStyle = `rgba(255, 224, 150, ${(ratio * 0.75).toFixed(2)})`;
          ctx.lineWidth = 1.2 + ratio * 1.6;
          ctx.beginPath();
          ctx.moveTo(r.trail[j - 1].x, r.trail[j - 1].y);
          ctx.lineTo(r.trail[j].x, r.trail[j].y);
          ctx.stroke();
        }
        ctx.fillStyle = 'rgba(255, 252, 235, 0.95)';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.3, 0, Math.PI * 2);
        ctx.fill();

        if (r.framesLeft <= 0) {
          spawnBurst(r.x, r.y, r.theme, r.scale);
          rockets.splice(i, 1);
        }
      }

      for (let i = stars.length - 1; i >= 0; i--) {
        const st = stars[i];
        st.vx *= st.drag;
        st.vy = st.vy * st.drag + st.gravity;
        st.x += st.vx;
        st.y += st.vy;
        st.life -= st.decay;
        st.trail.push({ x: st.x, y: st.y });
        if (st.trail.length > (st.kind === 'glitter' ? 9 : 4)) st.trail.shift();

        if (st.kind === 'glitter') {
          if (st.life > 0.25 && Math.random() < 0.26) {
            glitters.push({
              x: st.x + (Math.random() - 0.5) * 3,
              y: st.y + (Math.random() - 0.5) * 3,
              life: 1,
              decay: 0.045 + Math.random() * 0.04,
              delay: Math.floor(Math.random() * 5),
              size: 0.9 + Math.random() * 1.4,
              color: Math.random() < 0.5 ? '255, 255, 255' : st.color,
            });
          }
          for (let j = 1; j < st.trail.length; j++) {
            const a = (j / st.trail.length) * Math.max(0, st.life) * 0.72;
            ctx.strokeStyle = `rgba(${st.color}, ${a.toFixed(3)})`;
            ctx.lineWidth = st.size * (j / st.trail.length);
            ctx.beginPath();
            ctx.moveTo(st.trail[j - 1].x, st.trail[j - 1].y);
            ctx.lineTo(st.trail[j].x, st.trail[j].y);
            ctx.stroke();
          }
        } else {
          const pulse = Math.sin(t * st.strobeFreq * Math.PI + st.strobePhase);
          if (pulse > 0.15) {
            const a = Math.max(0, st.life);
            const sg = ctx.createRadialGradient(st.x, st.y, 0.5, st.x, st.y, st.size * 4.5);
            sg.addColorStop(0, `rgba(255, 255, 255, ${a.toFixed(3)})`);
            sg.addColorStop(0.35, `rgba(${st.color}, ${(a * 0.65).toFixed(3)})`);
            sg.addColorStop(1, `rgba(${st.color}, 0)`);
            ctx.fillStyle = sg;
            ctx.beginPath();
            ctx.arc(st.x, st.y, st.size * 4.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        if (st.willCrackle && !st.crackled && st.life < 0.28) {
          st.crackled = true;
          spawnCrackleCluster(st.x, st.y, st.crackleColor);
          stars.splice(i, 1);
          continue;
        }
        if (st.life <= 0) stars.splice(i, 1);
      }

      for (let i = glitters.length - 1; i >= 0; i--) {
        const g = glitters[i];
        if (g.delay > 0) { g.delay--; continue; }
        g.life -= g.decay;
        g.y += 0.18;
        if (g.life <= 0) { glitters.splice(i, 1); continue; }
        const blink = Math.sin(g.life * 24) > -0.2 ? 1 : 0.15;
        ctx.fillStyle = `rgba(${g.color}, ${(Math.max(0, g.life) * blink).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.size, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = crackles.length - 1; i >= 0; i--) {
        const c = crackles[i];
        c.x += c.vx + (Math.random() - 0.5) * 0.9;
        c.y += c.vy + (Math.random() - 0.5) * 0.9;
        c.vx *= 0.92;
        c.vy = c.vy * 0.92 + 0.04;
        c.life -= c.decay;
        if (c.life <= 0) { crackles.splice(i, 1); continue; }
        const snap = Math.sin(t * 95 + c.flickerPhase) > 0 ? 1 : 0.25;
        ctx.fillStyle = `rgba(${c.color}, ${(c.life * snap).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => {
      timers.forEach(clearTimeout);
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
