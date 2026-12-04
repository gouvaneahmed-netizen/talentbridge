"use client";

import React, { useEffect, useRef, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";

interface BlobSpec {
  x: number;
  y: number;
  r: number;
  rgb: readonly [number, number, number];
  p: number;
  p2: number;
  darkAlphaScale: number;
  lightAlphaScale: number;
}

const GRAIN_SVG_LAYER =
  "url(\"data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='0.010'/></svg>\")";

const STOP_ALPHAS = [1, 0.844, 0.5, 0.156, 0] as const;

// Deterministic static phase hash derived once from seed 569112589 (never inside rAF).
function hashPhase(seed: number, salt: number): number {
  let x = (seed ^ Math.imul(salt + 1, 0x9e3779b1)) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0;
  x = (x ^ (x >>> 16)) >>> 0;
  return (x / 4294967296) * Math.PI * 2;
}

const BLOOM_SEED = 569112589;
const MOTION_SPEED = 0.72;
const MOTION_AMT = 0.2;
const MOTION_DIR = 1;

const BLOBS: readonly BlobSpec[] = [
  {
    // #0B3B57 Deep teal @ 0%
    x: 67.81,
    y: 46.97,
    r: 47.4,
    rgb: [11, 59, 87],
    p: hashPhase(BLOOM_SEED, 1),
    p2: hashPhase(BLOOM_SEED, 2),
    darkAlphaScale: 0.95,
    lightAlphaScale: 0.62,
  },
  {
    // #1E88A8 Lagoon @ 32%
    x: 25.84,
    y: 70.65,
    r: 58.6,
    rgb: [30, 136, 168],
    p: hashPhase(BLOOM_SEED, 3),
    p2: hashPhase(BLOOM_SEED, 4),
    darkAlphaScale: 0.72,
    lightAlphaScale: 0.78,
  },
  {
    // #6FD3C9 Aqua @ 69%
    x: 52.26,
    y: 11.57,
    r: 71.55,
    rgb: [111, 211, 201],
    p: hashPhase(BLOOM_SEED, 5),
    p2: hashPhase(BLOOM_SEED, 6),
    darkAlphaScale: 0.42,
    lightAlphaScale: 0.92,
  },
  {
    // #DFF6F2 Sea foam @ 100%
    x: 76.25,
    y: 82.79,
    r: 82.4,
    rgb: [223, 246, 242],
    p: hashPhase(BLOOM_SEED, 7),
    p2: hashPhase(BLOOM_SEED, 8),
    darkAlphaScale: 0.14,
    lightAlphaScale: 1,
  },
];

function buildMeshBackgroundImage(ph: number, isDark: boolean): string {
  const spin = ph * MOTION_DIR;

  const layers = BLOBS.map((blob) => {
    // Zero modulation at ph === 0 (sin(ph*k + p) - sin(p)) to prevent initial snap, no rounding.
    const cx =
      blob.x + (Math.sin(spin * 0.55 + blob.p) - Math.sin(blob.p)) * 14 * MOTION_AMT;
    const cy =
      blob.y + (Math.sin(spin * 0.43 + blob.p2) - Math.sin(blob.p2)) * 14 * MOTION_AMT;

    const [r, g, b] = blob.rgb;
    const scale = isDark ? blob.darkAlphaScale : blob.lightAlphaScale;

    const stops = STOP_ALPHAS.map((alpha, idx) => {
      const stopPct = (blob.r * idx) / 4;
      const finalAlpha = alpha * scale;
      return `rgba(${r}, ${g}, ${b}, ${finalAlpha}) ${stopPct}%`;
    }).join(", ");

    return `radial-gradient(circle at ${cx}% ${cy}%, ${stops})`;
  });

  return `${GRAIN_SVG_LAYER}, ${layers.join(", ")}`;
}

const emptySubscribe = () => () => {};

export function BloomFieldBackground() {
  const layerRef = useRef<HTMLDivElement | null>(null);
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const isDark = mounted ? resolvedTheme !== "light" : true;

  useEffect(() => {
    const el = layerRef.current;
    if (!el) return;

    el.style.backgroundImage = buildMeshBackgroundImage(0, isDark);

    const mediaQuery =
      typeof window !== "undefined"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;

    if (mediaQuery?.matches) {
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    const frame = (now: number) => {
      const t = (now - startTime) / 1000;
      const ph = t * MOTION_SPEED;
      el.style.backgroundImage = buildMeshBackgroundImage(ph, isDark);
      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [isDark]);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden transition-colors duration-500"
      style={{
        backgroundColor: isDark ? "#051926" : "#DFF6F2",
      }}
    >
      <div
        ref={layerRef}
        className="absolute inset-0"
        style={{
          backgroundColor: isDark ? "#051926" : "#DFF6F2",
          backgroundImage: buildMeshBackgroundImage(0, isDark),
          backgroundSize: "120px 120px, auto, auto, auto, auto",
          backgroundBlendMode: "overlay, normal, normal, normal, normal",
        }}
      />
      {/* Calibrated theme veil keeping text & Liquid Glass cards ultra-legible over Bloom Field */}
      <div
        className={
          isDark
            ? "absolute inset-0 bg-gradient-to-b from-[#04141F]/48 via-[#051C2B]/42 to-[#04121B]/58 transition-colors duration-500"
            : "absolute inset-0 bg-gradient-to-b from-[#F0FBF9]/52 via-[#E7F8F5]/44 to-[#DFF6F2]/54 transition-colors duration-500"
        }
      />
    </div>
  );
}
