"use client";

import React from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowRight } from "lucide-react";
import CyberGlobeSkeleton from "@/components/CyberGlobeSkeleton";
import Particles from "./Particles";
import NewYearBoard from "./festive/NewYearBoard";

// Dynamic import with ssr: false for WebGL 3D Globe
const CyberGlobe = dynamic(() => import("@/components/CyberGlobe"), {
  ssr: false,
  loading: () => <CyberGlobeSkeleton />,
});

export default function HeroSection() {
  return (
    <section className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 pt-4 pb-20 lg:pt-8 min-h-[calc(100vh-96px)] flex items-center">

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-4 items-center w-full">

        {/* Left Hero Content */}
        <div className="lg:col-span-5 space-y-5 sm:space-y-6 pt-2 lg:pt-0 z-20">
          {/* Sleek floating midnight-ticket board aligned flush left with ACES */}
          <div className="pb-1 sm:pb-2">
            <NewYearBoard />
          </div>

          {/* Tagline */}
          <div className="text-xs sm:text-sm font-semibold tracking-[0.25em] text-purple-300/90 font-mono uppercase">
            CONNECT . INNOVATE . INSPIRE
          </div>

          {/* Giant Title — clean ACES wrapped by a tapered 3D metallic champagne-gold silk ribbon */}
          <h1 className="font-zen text-7xl sm:text-8xl lg:text-9xl tracking-tight leading-none overflow-visible drop-shadow-[0_0_45px_rgba(168,85,247,0.65)]">
            <style>{`
              @keyframes acesRibbonDrift {
                0% {
                  stroke-dashoffset: 220;
                  opacity: 0;
                }
                16% {
                  opacity: 0.72;
                }
                58% {
                  stroke-dashoffset: -220;
                  opacity: 0.72;
                }
                76%, 100% {
                  stroke-dashoffset: -220;
                  opacity: 0;
                }
              }
              @keyframes acesBackSatinGlint {
                0% {
                  stroke-dashoffset: 620;
                  opacity: 0;
                }
                14% {
                  opacity: 0.55;
                }
                62% {
                  stroke-dashoffset: -620;
                  opacity: 0.55;
                }
                80%, 100% {
                  stroke-dashoffset: -620;
                  opacity: 0;
                }
              }
              @keyframes acesDustTwinkleA {
                0%, 100% { opacity: 0.35; transform: scale(0.88); }
                50% { opacity: 0.85; transform: scale(1.12); }
              }
              @keyframes acesDustTwinkleB {
                0%, 100% { opacity: 0.38; transform: scale(0.9); }
                50% { opacity: 0.8; transform: scale(1.15); }
              }
              .aces-ribbon-specular {
                stroke-dasharray: 100 280;
                stroke-dashoffset: 220;
                animation: acesRibbonDrift 6s ease-in-out infinite;
              }
              .aces-ribbon-back-glint {
                stroke-dasharray: 120 520;
                stroke-dashoffset: 620;
                animation: acesBackSatinGlint 6s ease-in-out infinite;
              }
              .aces-dust {
                transform-box: fill-box;
                transform-origin: center;
              }
              @media (prefers-reduced-motion: reduce) {
                .aces-ribbon-specular,
                .aces-ribbon-back-glint,
                .aces-dust {
                  animation: none !important;
                }
                .aces-ribbon-specular,
                .aces-ribbon-back-glint {
                  opacity: 0;
                }
              }
            `}</style>

            <span className="relative inline-block overflow-visible">
              {/* Back Layer (z-0): Continuous Grand Back Arch rising behind A's right leg, cresting above C/E, tucking behind S */}
              <svg
                viewBox="0 0 600 180"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="pointer-events-none select-none absolute z-0"
                style={{
                  left: "-3%",
                  right: "-2%",
                  top: "-20%",
                  bottom: "-20%",
                  width: "105%",
                  height: "140%",
                  overflow: "visible",
                  filter: "drop-shadow(0 0 12px rgba(250, 204, 21, 0.22))",
                }}
              >
                <defs>
                  {/* Seamless antique-gold to radiant champagne-gold matching Turn 2 at the E-S black gap seam (448.75, 52.55) */}
                  <linearGradient id="acesRibbonBackGrad" x1="0%" y1="50%" x2="100%" y2="50%">
                    <stop offset="0%" stopColor="#5c3b08" stopOpacity="0.92" />
                    <stop offset="10%" stopColor="#8a5a10" stopOpacity="0.96" />
                    <stop offset="32%" stopColor="#c98a1e" stopOpacity="0.98" />
                    <stop offset="56%" stopColor="#f6d365" stopOpacity="1" />
                    <stop offset="72%" stopColor="#fffbeb" stopOpacity="0.98" />
                    <stop offset="100%" stopColor="#e6be5a" stopOpacity="0.98" />
                  </linearGradient>
                  <linearGradient id="acesRibbonBackFold" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#8a5a10" stopOpacity="0" />
                    <stop offset="18%" stopColor="#fef08a" stopOpacity="0.45" />
                    <stop offset="54%" stopColor="#fffbeb" stopOpacity="0.82" />
                    <stop offset="92%" stopColor="#fef08a" stopOpacity="0.7" />
                    <stop offset="100%" stopColor="#fffbeb" stopOpacity="0.65" />
                  </linearGradient>
                </defs>

                {/* Grand Back Arch (z-0): ends cleanly at exact De Casteljau split (448.75, 52.55) inside the pure black gap between E & S */}
                <path
                  d="M 88 119 C 110 107, 120 97, 124 91.5 C 190.24 18.36, 361.43 14.2, 448.75 52.55 L 445.3 59.97 C 357.26 30.13, 196.08 33.48, 128 96.5 C 122 103, 112 113, 94 123 Z"
                  fill="url(#acesRibbonBackGrad)"
                />
                {/* Crisp 0.8px ivory-gold specular edge highlight along outer convex crest */}
                <path
                  d="M 124 91.5 C 190.24 18.36, 361.43 14.2, 448.75 52.55"
                  fill="none"
                  stroke="url(#acesRibbonBackFold)"
                  strokeWidth="0.8"
                  strokeLinecap="round"
                />
                {/* Smooth traveling champagne-white sheen gliding left->right every 6s */}
                <path
                  d="M 124 91.5 C 190.24 18.36, 361.43 14.2, 448.75 52.55"
                  fill="none"
                  stroke="#fffef5"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  className="aces-ribbon-back-glint"
                />

                {/* 5 back-layer ultra-fine champagne stardust specks near crest & folds */}
                <circle className="aces-dust" cx="138" cy="70" r="1.2" fill="#fde047" style={{ animation: "acesDustTwinkleA 4.6s ease-in-out infinite" }} />
                <circle className="aces-dust" cx="222" cy="24" r="1.5" fill="#fef08a" style={{ animation: "acesDustTwinkleB 5.4s ease-in-out 0.8s infinite" }} />
                <circle className="aces-dust" cx="318" cy="14" r="1.8" fill="#fef08a" style={{ animation: "acesDustTwinkleA 4.2s ease-in-out 1.5s infinite" }} />
                <circle className="aces-dust" cx="408" cy="26" r="1.3" fill="#fde047" style={{ animation: "acesDustTwinkleB 5.8s ease-in-out 0.4s infinite" }} />
                <circle className="aces-dust" cx="458" cy="52" r="1.1" fill="#fef08a" style={{ animation: "acesDustTwinkleA 4.9s ease-in-out 2.1s infinite" }} />
              </svg>

              {/* Foreground ACES — completely crisp original white-to-lavender gradient */}
              <span
                className="relative z-10 text-transparent bg-clip-text"
                style={{
                  backgroundImage:
                    "linear-gradient(90deg, #f5f3ff 0%, #c4b5fd 50%, #a855f7 100%)",
                }}
              >
                ACES
              </span>

              {/* Front Layer (z-20): Turn 1 (wrap across lower A) & Turn 2 (twist across diagonal S) */}
              <svg
                viewBox="0 0 600 180"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="pointer-events-none select-none absolute z-20"
                style={{
                  left: "-3%",
                  right: "-2%",
                  top: "-20%",
                  bottom: "-20%",
                  width: "105%",
                  height: "140%",
                  overflow: "visible",
                  filter: "drop-shadow(0 3px 5px rgba(8, 5, 18, 0.55))",
                }}
              >
                <defs>
                  {/* Turn 1: dark bronze at tucked left tail -> specular champagne-gold across A -> smooth seamless fade right into A's right leg crease */}
                  <linearGradient id="acesRibbonFrontLeft" x1="0%" y1="50%" x2="100%" y2="50%">
                    <stop offset="0%" stopColor="#5c3b08" stopOpacity="0" />
                    <stop offset="16%" stopColor="#8a5a10" stopOpacity="0.92" />
                    <stop offset="48%" stopColor="#f6d365" stopOpacity="0.98" />
                    <stop offset="68%" stopColor="#fffbeb" stopOpacity="1" />
                    <stop offset="86%" stopColor="#c98a1e" stopOpacity="0.65" />
                    <stop offset="100%" stopColor="#5c3b08" stopOpacity="0" />
                  </linearGradient>
                  {/* Turn 2: continuous color match right at the E-S gap seam (448.75, 52.55) -> radiant champagne-gold across S -> razor-tapered tip */}
                  <linearGradient id="acesRibbonFrontRight" x1="0%" y1="50%" x2="100%" y2="50%">
                    <stop offset="0%" stopColor="#e6be5a" stopOpacity="0.98" />
                    <stop offset="22%" stopColor="#c98a1e" stopOpacity="0.97" />
                    <stop offset="48%" stopColor="#f6d365" stopOpacity="0.98" />
                    <stop offset="64%" stopColor="#fffbeb" stopOpacity="1" />
                    <stop offset="84%" stopColor="#d49b27" stopOpacity="0.9" />
                    <stop offset="100%" stopColor="#8a5a10" stopOpacity="0" />
                  </linearGradient>

                  {/* Slanted clip along inner-left edge of A's right leg so Turn 1 tucks seamlessly behind A */}
                  <clipPath id="acesClipFrontA">
                    <polygon points="0,0 92,0 112,180 0,180" />
                  </clipPath>
                </defs>

                {/* Turn 1 — Left wrap curving across lower A and tucking seamlessly behind A's right leg (zero blunt end) */}
                <g clipPath="url(#acesClipFrontA)">
                  <path
                    d="M 2 126 C 40 132, 86 130, 124 91.5 C 127 89, 130 94, 128 96.5 C 88 142, 42 144, 2 126 Z"
                    fill="url(#acesRibbonFrontLeft)"
                  />
                  {/* Crisp 0.8px outer convex specular rim on Turn 1 */}
                  <path
                    d="M 6 127 C 42 142, 84 139, 114 110"
                    fill="none"
                    stroke="#fffbeb"
                    strokeOpacity="0.6"
                    strokeWidth="0.8"
                    strokeLinecap="round"
                  />
                  {/* Traveling satin sheen along Turn 1 */}
                  <path
                    d="M 6 127 C 42 142, 84 139, 114 110"
                    fill="none"
                    stroke="#fffef5"
                    strokeOpacity="0.72"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    className="aces-ribbon-specular"
                  />
                </g>

                {/* Turn 2 — Exact De Casteljau continuation from pure black E-S gap (448.75, 52.55) sweeping continuously across S to razor tip (606, 108) */}
                <g>
                  <path
                    d="M 448.75 52.55 C 456.34 55.88, 463.3 59.54, 469.5 63.5 C 518 94.5, 558 110, 606 108 C 554 122, 514 106, 466.5 68.5 C 460.06 65.42, 452.96 62.57, 445.3 59.97 Z"
                    fill="url(#acesRibbonFrontRight)"
                  />
                  {/* Crisp 0.8px outer convex specular rim continuing smoothly from back arch */}
                  <path
                    d="M 448.75 52.55 C 456.34 55.88, 463.3 59.54, 469.5 63.5 C 518 94.5, 558 110, 600 108.5"
                    fill="none"
                    stroke="#fffbeb"
                    strokeOpacity="0.65"
                    strokeWidth="0.8"
                    strokeLinecap="round"
                  />
                  {/* Traveling satin sheen along Turn 2 */}
                  <path
                    d="M 448.75 52.55 C 456.34 55.88, 463.3 59.54, 469.5 63.5 C 518 94.5, 558 110, 600 108.5"
                    fill="none"
                    stroke="#fffef5"
                    strokeOpacity="0.78"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    className="aces-ribbon-specular"
                  />
                </g>

                {/* 3 foreground ultra-fine champagne stardust specks near Turn 1 & Turn 2 tips */}
                <circle className="aces-dust" cx="44" cy="142" r="1.3" fill="#fef08a" style={{ animation: "acesDustTwinkleB 4.4s ease-in-out 1.1s infinite" }} />
                <circle className="aces-dust" cx="534" cy="108" r="1.2" fill="#fde047" style={{ animation: "acesDustTwinkleA 5.6s ease-in-out 0.3s infinite" }} />
                <circle className="aces-dust" cx="592" cy="102" r="1.5" fill="#fef08a" style={{ animation: "acesDustTwinkleB 4.8s ease-in-out 1.8s infinite" }} />
              </svg>
            </span>
          </h1>

          {/* Sub-headline */}
          <h2 className="text-xl sm:text-2xl font-light text-slate-200 tracking-wide">
            Association of Computer Engineering Students
          </h2>

          {/* Paragraph Description */}
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed max-w-md font-normal">
            We bring together curious minds and creative ideas to build, collaborate and create impactful solutions.
          </p>

          {/* Action Buttons */}
          <div className="pt-4 flex items-center gap-5">
            {/* Primary Pill Button */}
            <Link
              href="/about"
              className="px-7 py-3.5 rounded-full bg-purple-950/70 border border-purple-500/80 text-white font-medium text-sm hover:bg-purple-900 hover:border-purple-400 transition-all duration-300 shadow-[0_0_25px_rgba(168,85,247,0.4)] hover:shadow-[0_0_35px_rgba(168,85,247,0.7)] flex items-center gap-2 group"
            >
              <span>Explore ACES</span>
              <ArrowRight className="w-4 h-4 text-purple-300 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>

        {/* Right Column: 3D Purple Interactive Cyber Globe */}
        <div className="lg:col-span-7 relative w-full h-full flex items-center justify-center">
          <CyberGlobe />
        </div>

      </div>
    </section>
  );
}
