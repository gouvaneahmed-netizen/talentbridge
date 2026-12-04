"use client";

import React, { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";

const GRAIN_SVG_LAYER =
  "url(\"data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='0.012'/></svg>\")";

const emptySubscribe = () => () => {};

/**
 * GPU-accelerated Bloom Field ambient mesh.
 * Uses 4 hardware-composited radial-gradient layers animated strictly via CSS
 * `transform: translate3d(...)` so the main thread and backdrop-filter cards
 * never suffer 60fps style/paint thrashing while keeping the exact fluid motion.
 */
export function BloomFieldBackground() {
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const isDark = mounted ? resolvedTheme !== "light" : true;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden transition-colors duration-500"
      style={{
        backgroundColor: isDark ? "#051926" : "#DFF6F2",
      }}
    >
      {/* Blob 1: Deep Teal (#0B3B57) */}
      <div
        className="bloom-blob bloom-blob-1"
        style={{
          background: isDark
            ? "radial-gradient(circle, rgba(11,59,87,0.95) 0%, rgba(11,59,87,0.78) 28%, rgba(11,59,87,0.42) 55%, rgba(11,59,87,0) 76%)"
            : "radial-gradient(circle, rgba(11,59,87,0.52) 0%, rgba(11,59,87,0.36) 28%, rgba(11,59,87,0.16) 55%, rgba(11,59,87,0) 76%)",
        }}
      />

      {/* Blob 2: Lagoon (#1E88A8) */}
      <div
        className="bloom-blob bloom-blob-2"
        style={{
          background: isDark
            ? "radial-gradient(circle, rgba(30,136,168,0.72) 0%, rgba(30,136,168,0.56) 28%, rgba(30,136,168,0.30) 55%, rgba(30,136,168,0) 76%)"
            : "radial-gradient(circle, rgba(30,136,168,0.68) 0%, rgba(30,136,168,0.48) 28%, rgba(30,136,168,0.22) 55%, rgba(30,136,168,0) 76%)",
        }}
      />

      {/* Blob 3: Aqua (#6FD3C9) — desktop/tablet depth layer */}
      <div
        className="bloom-blob bloom-blob-3 hidden md:block"
        style={{
          background: isDark
            ? "radial-gradient(circle, rgba(111,211,201,0.42) 0%, rgba(111,211,201,0.30) 28%, rgba(111,211,201,0.14) 55%, rgba(111,211,201,0) 76%)"
            : "radial-gradient(circle, rgba(111,211,201,0.85) 0%, rgba(111,211,201,0.62) 28%, rgba(111,211,201,0.28) 55%, rgba(111,211,201,0) 76%)",
        }}
      />

      {/* Blob 4: Sea Foam (#DFF6F2) — desktop/tablet depth layer */}
      <div
        className="bloom-blob bloom-blob-4 hidden md:block"
        style={{
          background: isDark
            ? "radial-gradient(circle, rgba(223,246,242,0.15) 0%, rgba(223,246,242,0.10) 30%, rgba(223,246,242,0) 74%)"
            : "radial-gradient(circle, rgba(223,246,242,0.95) 0%, rgba(223,246,242,0.70) 32%, rgba(223,246,242,0) 74%)",
        }}
      />

      {/* Static subtle grain texture layer (desktop only — avoids full-screen SVG feTurbulence + overlay blend pass on mobile Retina GPUs) */}
      <div
        className="hidden lg:block absolute inset-0 opacity-70"
        style={{
          backgroundImage: GRAIN_SVG_LAYER,
          backgroundSize: "120px 120px",
          mixBlendMode: "overlay",
        }}
      />

      {/* Calibrated theme veil keeping text & Liquid Glass cards ultra-legible */}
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
