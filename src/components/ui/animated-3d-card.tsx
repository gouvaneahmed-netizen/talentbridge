"use client";

import React, {
  useState,
  useCallback,
  useMemo,
  useId,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  Code,
  Palette,
  Users,
  Zap,
  Globe,
  Heart,
  Star,
  Database,
  Shield,
} from "lucide-react";

const TOUCH_MOBILE_QUERY = "(pointer: coarse), (max-width: 1023px)";

function subscribeTouchOrMobile(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mql = window.matchMedia(TOUCH_MOBILE_QUERY);
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getTouchOrMobileSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia(TOUCH_MOBILE_QUERY).matches;
}

function getServerSnapshot(): boolean {
  return false;
}

/**
 * Shared SSR-safe hook detecting mobile / touch viewports so we skip heavy
 * 6-plane `preserve-3d` GPU buffers and hover-only Framer Motion springs on phones
 * while keeping the full interactive 3D depth experience on desktop.
 */
function useIsTouchOrMobile(): boolean {
  return useSyncExternalStore(
    subscribeTouchOrMobile,
    getTouchOrMobileSnapshot,
    getServerSnapshot
  );
}

function buildResponsiveImageAttrs(src: string): {
  src: string;
  srcSet?: string;
  sizes?: string;
} {
  if (!src.includes("images.unsplash.com/")) {
    return { src };
  }
  const base = src.split("?")[0];
  return {
    src: `${base}?auto=format&fit=crop&w=800&q=76`,
    srcSet: `${base}?auto=format&fit=crop&w=480&q=70 480w, ${base}?auto=format&fit=crop&w=960&q=78 960w`,
    sizes: "(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 26vw",
  };
}

const THEMES = {
  primary: "from-[#0B3B57] via-[#135C7E] to-[#1E88A8]",
  secondary: "from-[#0F172A] via-[#0B3B57] to-[#164E63]",
  accent: "from-[#115E59] via-[#0F766E] to-[#1E88A8]",
  success: "from-[#065F46] via-[#0F766E] to-[#115E59]",
  warning: "from-[#1E293B] via-[#0B3B57] to-[#1E88A8]",
  info: "from-[#1E88A8] via-[#156C89] to-[#0B3B57]",
  neutral: "from-[#18181B] via-[#1E293B] to-[#09090B]",
} as const;

export type ThemeType = keyof typeof THEMES;

interface MousePos {
  readonly x: number;
  readonly y: number;
}

export interface Card3DProps {
  title: string;
  description: string;
  image?: string;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  footer?: React.ReactNode;
  ctaLabel?: string;
  href?: string;
  theme?: ThemeType;
  gradient?: string;
  onClick?: () => void;
  className?: string;
  size?: "sm" | "md" | "lg" | "auto";
  variant?: "default" | "minimal" | "premium";
  disabled?: boolean;
  loading?: boolean;
}

export interface CardData {
  id: string;
  title: string;
  description: string;
  image?: string;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  footer?: React.ReactNode;
  ctaLabel?: string;
  href?: string;
  theme?: ThemeType;
  gradient?: string;
  onClick?: () => void;
  disabled?: boolean;
  loading?: boolean;
}

export interface Card3DListProps {
  cards: CardData[];
  className?: string;
  columns?: 1 | 2 | 3 | 4;
  gap?: "sm" | "md" | "lg" | "xl";
  size?: "sm" | "md" | "lg" | "auto";
  variant?: "default" | "minimal" | "premium";
  animated?: boolean;
  staggerDelay?: number;
}

const SIZES = {
  sm: "min-h-[15.5rem] sm:h-64",
  md: "min-h-[19rem] sm:h-80",
  lg: "min-h-[22rem] sm:h-96",
  auto: "min-h-[19rem] h-full",
} as const;

const VARIANTS = {
  default:
    "shadow-lg hover:shadow-2xl border border-white/15 dark:border-white/12",
  minimal:
    "shadow-md hover:shadow-lg border border-white/15 dark:border-white/10",
  premium:
    "shadow-[0_14px_36px_rgba(4,20,31,0.24)] lg:shadow-[0_18px_48px_rgba(4,20,31,0.28)] lg:hover:shadow-[0_26px_64px_rgba(4,20,31,0.42)] ring-1 ring-white/25 border border-white/20",
} as const;

const GRIDS = {
  1: "grid-cols-1",
  2: "grid-cols-1 md:grid-cols-2",
  3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
} as const;

const GAPS = {
  sm: "gap-4",
  md: "gap-6",
  lg: "gap-8",
  xl: "gap-10",
} as const;

const containerVariants = {
  hidden: { opacity: 0, scale: 0.98 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.08,
      duration: 0.4,
      ease: [0.23, 1, 0.32, 1] as const,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24, rotateX: -10, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    rotateX: 0,
    scale: 1,
    transition: {
      type: "spring" as const,
      stiffness: 120,
      damping: 16,
      mass: 0.7,
    },
  },
};

const Card3D = React.forwardRef<HTMLDivElement, Card3DProps>(
  (
    {
      title,
      description,
      image,
      icon,
      badge,
      footer,
      ctaLabel = "Explorer",
      href,
      theme = "primary",
      gradient,
      onClick,
      className,
      size = "md",
      variant = "premium",
      disabled = false,
      loading = false,
    },
    ref
  ) => {
    const isTouchOrMobile = useIsTouchOrMobile();
    const [mousePos, setMousePos] = useState<MousePos>({ x: 0, y: 0 });
    const [hovered, setHovered] = useState(false);
    const uid = useId();

    const finalGradient = useMemo(
      () => gradient || THEMES[theme],
      [gradient, theme]
    );
    const patternId = useMemo(
      () => `pattern-${uid.replace(/:/g, "")}`,
      [uid]
    );
    const responsiveImg = useMemo(
      () => (image ? buildResponsiveImageAttrs(image) : null),
      [image]
    );

    const isInteractive = Boolean(onClick || href) && !disabled && !loading;

    const handleMove = useCallback(
      (e: React.MouseEvent<HTMLDivElement>) => {
        if (disabled || isTouchOrMobile) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        setMousePos({
          x: (x / rect.width - 0.5) * 18,
          y: (y / rect.height - 0.5) * -18,
        });
      },
      [disabled, isTouchOrMobile]
    );

    const handleEnter = useCallback(() => {
      if (disabled || isTouchOrMobile) return;
      setHovered(true);
    }, [disabled, isTouchOrMobile]);

    const handleLeave = useCallback(() => {
      if (disabled || isTouchOrMobile) return;
      setHovered(false);
      setMousePos({ x: 0, y: 0 });
    }, [disabled, isTouchOrMobile]);

    const handleClick = useCallback(() => {
      if (disabled || loading || !onClick) return;
      onClick();
    }, [disabled, loading, onClick]);

    // Lightweight single-plane mobile card: identical aesthetic + tactile press,
    // zero `preserve-3d` multi-plane VRAM allocation or idle Framer Motion springs.
    const cardBody = isTouchOrMobile ? (
      <div
        ref={ref}
        onClick={onClick ? handleClick : undefined}
        role={onClick && !href ? "button" : "article"}
        tabIndex={onClick && !href && !disabled ? 0 : undefined}
        className={cn(
          "group relative w-full overflow-hidden rounded-2xl transition-transform duration-150 ease-out",
          SIZES[size],
          VARIANTS[variant],
          isInteractive && "cursor-pointer active:scale-[0.985]",
          disabled && "opacity-50 cursor-not-allowed",
          loading && "pointer-events-none",
          className
        )}
      >
        {/* Background Layer */}
        <div
          className={cn(
            "absolute inset-0 rounded-2xl",
            responsiveImg ? "bg-[#051926]" : `bg-gradient-to-br ${finalGradient}`
          )}
        >
          {responsiveImg && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={responsiveImg.src}
              srcSet={responsiveImg.srcSet}
              sizes={responsiveImg.sizes}
              alt={title}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover opacity-85"
            />
          )}
        </div>

        {/* Contrast Scrim */}
        <div
          className="absolute inset-0 rounded-2xl pointer-events-none"
          style={{
            background: responsiveImg
              ? "linear-gradient(180deg, rgba(5,25,38,0.22) 0%, rgba(5,25,38,0.52) 48%, rgba(4,16,24,0.92) 100%)"
              : "linear-gradient(135deg, rgba(4,18,27,0.12) 0%, rgba(4,18,27,0.32) 55%, rgba(4,18,27,0.52) 100%)",
          }}
        />

        {/* Foreground Content */}
        <div className="relative z-10 flex h-full flex-col justify-between p-5 text-white">
          <div className="flex justify-between items-start gap-3">
            <div className="flex items-center gap-2.5">
              {icon && (
                <div className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-white/16 border border-white/25 text-white shadow-md">
                  {icon}
                </div>
              )}
              {badge}
            </div>
            <div className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#DFF6F2]/80" />
          </div>

          <div className="space-y-2.5">
            <h3 className="text-lg font-semibold tracking-tight text-white">
              {title}
            </h3>
            <p className="text-xs text-white/85 leading-relaxed line-clamp-3">
              {description}
            </p>
            {footer && <div className="pt-1">{footer}</div>}
            {isInteractive && (
              <div className="flex items-center space-x-2 pt-1 opacity-90">
                <div className="h-0.5 w-4 bg-[#6FD3C9] rounded-full" />
                <div className="font-mono text-[11px] uppercase tracking-wider font-medium text-[#DFF6F2]">
                  {loading ? "Chargement..." : ctaLabel}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Specular Edge Highlight */}
        <div
          className="absolute inset-0 rounded-2xl pointer-events-none opacity-75"
          style={{
            background:
              "linear-gradient(135deg, rgba(255,255,255,0.22) 0%, transparent 28%, transparent 72%, rgba(111,211,201,0.14) 100%)",
          }}
        />
      </div>
    ) : (
      <motion.div
        ref={ref}
        className={cn(
          "group relative w-full overflow-hidden rounded-2xl transform-gpu transition-shadow duration-500 ease-out",
          SIZES[size],
          VARIANTS[variant],
          isInteractive && "cursor-pointer",
          disabled && "opacity-50 cursor-not-allowed",
          loading && "pointer-events-none",
          className
        )}
        onMouseMove={handleMove}
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        animate={{
          rotateX: disabled ? 0 : mousePos.y,
          rotateY: disabled ? 0 : mousePos.x,
          z: disabled ? 0 : hovered ? 24 : 0,
        }}
        transition={{ type: "spring", stiffness: 380, damping: 32, mass: 0.8 }}
        whileTap={
          !isInteractive
            ? undefined
            : {
                scale: 0.985,
                rotateX: mousePos.y + 2,
                rotateY: mousePos.x + 2,
              }
        }
        onClick={onClick ? handleClick : undefined}
        style={{ transformStyle: "preserve-3d", perspective: "1200px" }}
        role={onClick && !href ? "button" : "article"}
        tabIndex={onClick && !href && !disabled ? 0 : undefined}
      >
        {/* Background Layer (Image or Bloom Field Gradient) */}
        <motion.div
          className={cn(
            "absolute inset-0 rounded-2xl",
            responsiveImg ? "bg-[#051926]" : `bg-gradient-to-br ${finalGradient}`
          )}
          animate={{ scale: hovered ? 1.04 : 1 }}
          transition={{ duration: 0.45 }}
          style={{ transform: "translateZ(-10px)" }}
        >
          {responsiveImg && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={responsiveImg.src}
              srcSet={responsiveImg.srcSet}
              sizes={responsiveImg.sizes}
              alt={title}
              className="h-full w-full object-cover opacity-85 transition-transform duration-500"
              loading="lazy"
              decoding="async"
            />
          )}
        </motion.div>

        {/* Geometric SVG Depth Pattern */}
        <div className="absolute inset-0 overflow-hidden rounded-2xl opacity-25 pointer-events-none">
          <svg
            className="absolute -top-4 -right-4 w-32 h-32 text-white/40"
            viewBox="0 0 100 100"
          >
            <defs>
              <pattern
                id={patternId}
                x="0"
                y="0"
                width="20"
                height="20"
                patternUnits="userSpaceOnUse"
              >
                <circle
                  cx="10"
                  cy="10"
                  r="1.1"
                  fill="currentColor"
                  opacity="0.35"
                />
              </pattern>
            </defs>
            <rect width="100" height="100" fill={`url(#${patternId})`} />
          </svg>

          <motion.div
            className="absolute -bottom-4 -left-4 w-24 h-24 opacity-35"
            animate={{ rotate: hovered ? 180 : 0 }}
            transition={{ duration: 0.8 }}
          >
            <svg viewBox="0 0 100 100" className="w-full h-full text-white/45">
              <rect
                x="20"
                y="20"
                width="60"
                height="60"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
                rx="8"
              />
              <rect
                x="35"
                y="35"
                width="30"
                height="30"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.6"
                rx="4"
              />
            </svg>
          </motion.div>
        </div>

        {/* Contrast Scrim for Crisp Typography over Images & Gradients */}
        <motion.div
          className="absolute inset-0 rounded-2xl pointer-events-none"
          style={{
            background: responsiveImg
              ? "linear-gradient(180deg, rgba(5,25,38,0.22) 0%, rgba(5,25,38,0.52) 48%, rgba(4,16,24,0.92) 100%)"
              : "linear-gradient(135deg, rgba(4,18,27,0.12) 0%, rgba(4,18,27,0.32) 55%, rgba(4,18,27,0.52) 100%)",
            transform: "translateZ(5px)",
          }}
          animate={{ opacity: hovered ? 0.88 : 1 }}
          transition={{ duration: 0.3 }}
        />

        {/* Specular Light Sweep on Hover */}
        <motion.div
          className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none"
          style={{ transform: "translateZ(15px)" }}
        >
          <motion.div
            className="absolute -inset-full"
            style={{
              background: `linear-gradient(${mousePos.x + 135}deg, transparent 40%, rgba(223,246,242,0.22) 50%, transparent 60%)`,
            }}
            animate={{ opacity: hovered ? 1 : 0 }}
            transition={{ duration: 0.25 }}
          />
        </motion.div>

        {/* Foreground Content */}
        <motion.div
          className="relative z-20 flex h-full flex-col justify-between p-5 sm:p-6 text-white"
          style={{ transform: "translateZ(20px)" }}
        >
          <div className="flex justify-between items-start gap-3">
            <div className="flex items-center gap-2.5">
              {icon && (
                <motion.div
                  className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-white/14 backdrop-blur-md border border-white/25 text-white shadow-lg"
                  whileHover={{ scale: 1.08 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                >
                  <motion.div
                    animate={{
                      rotateZ: hovered ? 5 : 0,
                      y: hovered ? -1 : 0,
                    }}
                    transition={{ duration: 0.3 }}
                  >
                    {icon}
                  </motion.div>
                </motion.div>
              )}
              {badge}
            </div>

            <motion.div
              className="relative mt-1.5 shrink-0"
              animate={{ scale: hovered ? 1.2 : 1 }}
              transition={{ duration: 0.3 }}
            >
              <div className="h-2.5 w-2.5 rounded-full bg-[#6FD3C9]/45 backdrop-blur-sm" />
              {!disabled && (
                <motion.div
                  className="absolute inset-0 h-2.5 w-2.5 rounded-full bg-[#DFF6F2]/85"
                  animate={{
                    scale: hovered ? [1, 1.4, 1] : 1,
                    opacity: hovered ? [0.85, 0.35, 0.85] : 0.75,
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: hovered ? Infinity : 0,
                    ease: "easeInOut",
                  }}
                />
              )}
            </motion.div>
          </div>

          <motion.div
            className="space-y-2.5"
            animate={{ y: hovered ? -3 : 0 }}
            transition={{ duration: 0.3 }}
          >
            <motion.h3
              className="text-lg sm:text-xl font-semibold tracking-tight text-white drop-shadow-md"
              animate={{ scale: hovered ? 1.015 : 1 }}
              transition={{ duration: 0.3 }}
            >
              {title}
            </motion.h3>

            <motion.p
              className="text-xs sm:text-sm text-white/85 leading-relaxed drop-shadow-sm line-clamp-3"
              animate={{ opacity: hovered ? 1 : 0.88 }}
              transition={{ duration: 0.3 }}
            >
              {description}
            </motion.p>

            {footer && <div className="pt-1">{footer}</div>}

            {isInteractive && (
              <motion.div
                className="flex items-center space-x-2 pt-1"
                animate={{
                  x: hovered ? 0 : -4,
                  opacity: hovered ? 1 : 0.78,
                }}
                transition={{ duration: 0.3 }}
              >
                <div className="h-0.5 w-4 bg-[#6FD3C9] rounded-full" />
                <div className="font-mono text-[11px] uppercase tracking-wider font-medium text-[#DFF6F2]">
                  {loading ? "Chargement..." : ctaLabel}
                </div>
              </motion.div>
            )}
          </motion.div>
        </motion.div>

        {/* Liquid Glass Specular Edge Highlight */}
        <motion.div
          className="absolute inset-0 rounded-2xl pointer-events-none"
          style={{
            background:
              "linear-gradient(135deg, rgba(255,255,255,0.22) 0%, transparent 28%, transparent 72%, rgba(111,211,201,0.14) 100%)",
            transform: "translateZ(25px)",
          }}
          animate={{ opacity: hovered ? 1 : 0.72 }}
          transition={{ duration: 0.3 }}
        />

        {/* Ambient Outer Glow */}
        {!disabled && (
          <motion.div
            className={cn(
              "absolute -inset-0.5 rounded-2xl opacity-0 pointer-events-none bg-gradient-to-br blur-lg",
              finalGradient
            )}
            style={{ transform: "translateZ(-5px)" }}
            animate={{ opacity: hovered ? 0.25 : 0 }}
            transition={{ duration: 0.4 }}
          />
        )}

        {loading && (
          <motion.div
            className="absolute inset-0 bg-black/25 backdrop-blur-sm rounded-2xl flex items-center justify-center"
            style={{ transform: "translateZ(30px)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <motion.div
              className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            />
          </motion.div>
        )}
      </motion.div>
    );

    if (href && !disabled) {
      return (
        <Link href={href} className="block h-full focus:outline-none">
          {cardBody}
        </Link>
      );
    }

    return cardBody;
  }
);

Card3D.displayName = "Card3D";

/**
 * Reusable 3D tilt & specular Liquid Glass surface for rich interactive cards
 * (such as PublicationCard) that host internal action buttons/links.
 * Automatically renders a lightweight flat `<article>` on mobile touch screens.
 */
interface LiquidCard3DSurfaceProps {
  children: React.ReactNode;
  className?: string;
}

export function LiquidCard3DSurface({
  children,
  className,
}: LiquidCard3DSurfaceProps) {
  const isTouchOrMobile = useIsTouchOrMobile();
  const [mousePos, setMousePos] = useState<MousePos>({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);
  const uid = useId();
  const patternId = `surface-pattern-${uid.replace(/:/g, "")}`;

  const handleMove = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      if (isTouchOrMobile) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      setMousePos({
        x: (x / rect.width - 0.5) * 7,
        y: (y / rect.height - 0.5) * -7,
      });
    },
    [isTouchOrMobile]
  );

  if (isTouchOrMobile) {
    return (
      <article className={cn("relative overflow-hidden", className)}>
        <div className="relative z-10 flex h-full flex-col justify-between">
          {children}
        </div>
      </article>
    );
  }

  return (
    <motion.article
      onMouseMove={handleMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        setMousePos({ x: 0, y: 0 });
      }}
      animate={{
        rotateX: mousePos.y,
        rotateY: mousePos.x,
      }}
      transition={{ type: "spring", stiffness: 320, damping: 28, mass: 0.8 }}
      style={{ transformStyle: "preserve-3d", perspective: "1200px" }}
      className={cn("relative overflow-hidden transform-gpu", className)}
    >
      {/* Subtle Geometric SVG Corner Accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-2 -right-2 h-24 w-24 opacity-[0.07] dark:opacity-[0.09] text-foreground"
      >
        <svg viewBox="0 0 100 100" className="h-full w-full">
          <defs>
            <pattern
              id={patternId}
              x="0"
              y="0"
              width="20"
              height="20"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="10" cy="10" r="1.2" fill="currentColor" />
            </pattern>
          </defs>
          <rect width="100" height="100" fill={`url(#${patternId})`} />
        </svg>
      </div>

      {/* Specular Reflection Sweep */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit]"
        style={{
          background: `linear-gradient(${mousePos.x * 4 + 135}deg, transparent 38%, rgba(111,211,201,0.14) 50%, transparent 62%)`,
        }}
        animate={{ opacity: hovered ? 1 : 0 }}
        transition={{ duration: 0.25 }}
      />

      <div className="relative z-10 flex h-full flex-col justify-between">
        {children}
      </div>
    </motion.article>
  );
}

const Card3DList: React.FC<Card3DListProps> = ({
  cards,
  className,
  columns = 3,
  gap = "md",
  size = "md",
  variant = "premium",
  animated = true,
  staggerDelay = 0.08,
}) => {
  const isTouchOrMobile = useIsTouchOrMobile();
  const gridClass = useMemo(() => GRIDS[columns], [columns]);
  const gapClass = useMemo(() => GAPS[gap], [gap]);
  const shouldAnimate3D = animated && !isTouchOrMobile;

  const customVariants = useMemo(
    () => ({
      ...containerVariants,
      visible: {
        ...containerVariants.visible,
        transition: {
          ...containerVariants.visible.transition,
          staggerChildren: staggerDelay,
        },
      },
    }),
    [staggerDelay]
  );

  if (!shouldAnimate3D) {
    return (
      <div className={cn("relative grid w-full", gridClass, gapClass, className)}>
        {cards.map((card) => (
          <div key={card.id} className="min-w-0">
            <Card3D
              title={card.title}
              description={card.description}
              image={card.image}
              icon={card.icon}
              badge={card.badge}
              footer={card.footer}
              ctaLabel={card.ctaLabel}
              href={card.href}
              theme={card.theme}
              gradient={card.gradient}
              onClick={card.onClick}
              size={size}
              variant={variant}
              disabled={card.disabled}
              loading={card.loading}
            />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="hidden lg:block absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 opacity-[0.015]">
          <svg width="100%" height="100%" className="text-foreground">
            <defs>
              <pattern
                id="card3d-grid"
                width="32"
                height="32"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 32 0 L 0 0 0 32"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.5"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#card3d-grid)" />
          </svg>
        </div>
      </div>

      <motion.div
        className={cn("relative grid w-full", gridClass, gapClass, className)}
        variants={customVariants}
        initial="hidden"
        animate="visible"
        style={{ perspective: "1500px", transformStyle: "preserve-3d" }}
      >
        {cards.map((card, index) => (
          <motion.div
            key={card.id}
            className="min-w-0"
            variants={itemVariants}
            custom={index}
            whileInView="visible"
            initial="hidden"
            viewport={{ once: true, margin: "-40px", amount: 0.15 }}
            style={{ transformStyle: "preserve-3d" }}
          >
            <Card3D
              title={card.title}
              description={card.description}
              image={card.image}
              icon={card.icon}
              badge={card.badge}
              footer={card.footer}
              ctaLabel={card.ctaLabel}
              href={card.href}
              theme={card.theme}
              gradient={card.gradient}
              onClick={card.onClick}
              size={size}
              variant={variant}
              disabled={card.disabled}
              loading={card.loading}
            />
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};

export const Component = () => {
  const cards: CardData[] = [
    {
      id: "web-dev",
      title: "Informatique & Numérique",
      description:
        "Développement full-stack React, Next.js, TypeScript, architecture cloud et systèmes temps réel.",
      icon: <Code className="h-5 w-5" />,
      theme: "primary",
    },
    {
      id: "ui-ux",
      title: "Design & Expérience",
      description:
        "Interfaces fluides, systèmes de design Liquid Glass et ergonomie centrée sur l'utilisateur.",
      icon: <Palette className="h-5 w-5" />,
      theme: "secondary",
    },
    {
      id: "data",
      title: "Data & Systèmes",
      description:
        "Modélisation relationnelle, ingénierie des données industrielles et pilotage analytique.",
      icon: <Database className="h-5 w-5" />,
      theme: "info",
    },
    {
      id: "security",
      title: "Cybersécurité & Réseaux",
      description:
        "Protection des infrastructures critiques, audit applicatif et contrôle d'accès.",
      icon: <Shield className="h-5 w-5" />,
      theme: "secondary",
    },
    {
      id: "leadership",
      title: "Gestion de Projet",
      description:
        "Coordination agile d'équipes pluridisciplinaires et lien direct académie-industrie.",
      icon: <Users className="h-5 w-5" />,
      theme: "success",
    },
    {
      id: "innovation",
      title: "Énergie & Innovation",
      description:
        "Transition énergétique, systèmes embarqués intelligents et automatisation industrielle.",
      icon: <Zap className="h-5 w-5" />,
      theme: "accent",
    },
    {
      id: "impact",
      title: "Logistique & Supply Chain",
      description:
        "Optimisation des flux internationaux et chaînes d'approvisionnement durables.",
      icon: <Globe className="h-5 w-5" />,
      theme: "neutral",
    },
    {
      id: "community",
      title: "Mentorat & Formations",
      description:
        "Ateliers pratiques, visites de sites industriels et accompagnement vers le premier emploi.",
      icon: <Heart className="h-5 w-5" />,
      theme: "warning",
    },
    {
      id: "excellence",
      title: "Excellence Académique",
      description:
        "Valorisation des compétences et mini-projets dès la 3e année d'études.",
      icon: <Star className="h-5 w-5" />,
      theme: "secondary",
    },
  ];

  return (
    <div className="p-8">
      <div className="max-w-7xl mx-auto">
        <Card3DList
          cards={cards}
          columns={3}
          gap="lg"
          size="md"
          variant="premium"
        />
      </div>
    </div>
  );
};

export { Card3D, Card3DList };
export default Card3D;
