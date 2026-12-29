'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import FestiveTopLights from './FestiveTopLights';
import AmbientSnowfall from './AmbientSnowfall';
import BottomSnowman from './BottomSnowman';
import ChristmasYearBadge from './ChristmasYearBadge';
import Fireworks2027 from './Fireworks2027';
import PartyPoppers2027 from './PartyPoppers2027';

export interface ACESFestiveOverlayProps {
  /** Duration of background snowfall in ms after clicking the bottom-left snowman (default 5000 = 5s) */
  snowDurationMs?: number;
}

/**
 * Drop this single component into your App.tsx or Next.js layout.tsx!
 * - Snowfall starts OFF; clicking the bottom-left snowman triggers 5 seconds of snowfall, then auto-stops smoothly.
 * - Pulling & releasing the gold star under 2026 flips to 2027 and launches multi-height, phone-safe fireworks.
 * - All background layers are strictly pointer-events: none so every button on your site works normally.
 */
export default function ACESFestiveOverlay({ snowDurationMs = 5000 }: ACESFestiveOverlayProps) {
  const [is2027, setIs2027] = useState(false);
  const [popperBurstKey, setPopperBurstKey] = useState(0);
  const [isSnowing, setIsSnowing] = useState(false);
  const snowTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const triggerSnowfall = useCallback(() => {
    setIsSnowing(true);
    if (snowTimerRef.current) clearTimeout(snowTimerRef.current);
    snowTimerRef.current = setTimeout(() => {
      setIsSnowing(false);
      snowTimerRef.current = null;
    }, snowDurationMs);
  }, [snowDurationMs]);

  const triggerPoppers = useCallback(() => {
    setPopperBurstKey((k) => k + 1);
  }, []);

  useEffect(() => {
    return () => {
      if (snowTimerRef.current) clearTimeout(snowTimerRef.current);
    };
  }, []);

  return (
    <>
      <AmbientSnowfall active={isSnowing} count={130} zIndex={10} />
      <FestiveTopLights reflectionStrength={0} mode="unusual" zIndex={20} />
      <BottomSnowman
        onTriggerSnow={triggerSnowfall}
        onMidnightReached={triggerPoppers}
        onReplayPoppers={triggerPoppers}
        zIndex={15}
      />
      <ChristmasYearBadge onYearChange={setIs2027} zIndex={30} />
      <Fireworks2027 trigger={is2027} zIndex={25} />
      <PartyPoppers2027 trigger={popperBurstKey} zIndex={26} />
    </>
  );
}
