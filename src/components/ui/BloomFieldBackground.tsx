"use client";

import React, { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";

const emptySubscribe = () => () => {};

const DARK_STATIC_MESH = [
  "radial-gradient(circle at 67.8% 47%, rgba(11, 59, 87, 0.95) 0%, rgba(11, 59, 87, 0.5) 24%, rgba(11, 59, 87, 0) 48%)",
  "radial-gradient(circle at 25.8% 70.6%, rgba(30, 136, 168, 0.72) 0%, rgba(30, 136, 168, 0.36) 29%, rgba(30, 136, 168, 0) 58%)",
  "radial-gradient(circle at 52.3% 11.6%, rgba(111, 211, 201, 0.42) 0%, rgba(111, 211, 201, 0.2) 35%, rgba(111, 211, 201, 0) 71%)",
  "radial-gradient(circle at 76.2% 82.8%, rgba(223, 246, 242, 0.14) 0%, rgba(223, 246, 242, 0.06) 40%, rgba(223, 246, 242, 0) 82%)",
  "linear-gradient(180deg, rgba(4, 20, 31, 0.48) 0%, rgba(5, 28, 43, 0.42) 50%, rgba(4, 18, 27, 0.58) 100%)",
].join(", ");

const LIGHT_STATIC_MESH = [
  "radial-gradient(circle at 67.8% 47%, rgba(11, 59, 87, 0.52) 0%, rgba(11, 59, 87, 0.24) 24%, rgba(11, 59, 87, 0) 48%)",
  "radial-gradient(circle at 25.8% 70.6%, rgba(30, 136, 168, 0.68) 0%, rgba(30, 136, 168, 0.34) 29%, rgba(30, 136, 168, 0) 58%)",
  "radial-gradient(circle at 52.3% 11.6%, rgba(111, 211, 201, 0.85) 0%, rgba(111, 211, 201, 0.42) 35%, rgba(111, 211, 201, 0) 71%)",
  "radial-gradient(circle at 76.2% 82.8%, rgba(223, 246, 242, 0.95) 0%, rgba(223, 246, 242, 0.48) 40%, rgba(223, 246, 242, 0) 82%)",
  "linear-gradient(180deg, rgba(240, 251, 249, 0.52) 0%, rgba(231, 248, 245, 0.44) 50%, rgba(223, 246, 242, 0.54) 100%)",
].join(", ");

/**
 * Pure static Bloom Field mesh gradient background.
 * Painted once into a single flat viewport layer (zero keyframes, zero extra GPU
 * compositor layers, zero runtime CPU/GPU cost during scrolling or navigation).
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
      className="fixed inset-0 z-0 pointer-events-none"
      style={{
        backgroundColor: isDark ? "#051926" : "#DFF6F2",
        backgroundImage: isDark ? DARK_STATIC_MESH : LIGHT_STATIC_MESH,
      }}
    />
  );
}
