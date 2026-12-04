"use client";

import React from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface NavItem {
  name: string;
  shortName?: string;
  url: string;
  icon: LucideIcon;
}

interface NavBarProps {
  items: NavItem[];
  className?: string;
  layoutId?: string;
  mode?: "floating" | "inline";
}

export function NavBar({
  items,
  className,
  layoutId = "lamp",
  mode = "floating",
}: NavBarProps) {
  const pathname = usePathname();

  const matchedByRoute = items.find((item) =>
    item.url === "/"
      ? pathname === "/"
      : pathname === item.url || pathname.startsWith(`${item.url}/`)
  );

  const activeTab = matchedByRoute?.name ?? null;

  if (mode === "inline") {
    return (
      <nav
        aria-label="Navigation principale"
        className={cn("flex items-center min-w-0", className)}
      >
        <div className="liquid-glass flex items-center gap-1 py-1 px-1.5 rounded-full">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.name;

            return (
              <Link
                key={item.name}
                href={item.url}
                className={cn(
                  "relative cursor-pointer inline-flex items-center gap-1.5 text-xs xl:text-[13px] font-medium px-2.5 xl:px-3 py-1.5 rounded-full transition-colors whitespace-nowrap",
                  "text-foreground/80 hover:text-primary",
                  isActive && "bg-primary/14 text-primary font-semibold"
                )}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="xl:hidden">{item.shortName ?? item.name}</span>
                <span className="hidden xl:inline">{item.name}</span>
                {isActive && (
                  <motion.div
                    layoutId={layoutId}
                    className="absolute inset-0 w-full bg-primary/8 rounded-full -z-10"
                    initial={false}
                    transition={{
                      type: "spring",
                      stiffness: 300,
                      damping: 30,
                    }}
                  >
                    <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-7 h-1 bg-primary rounded-t-full">
                      <div className="absolute w-10 h-5 bg-primary/25 rounded-full blur-md -top-1.5 -left-1.5" />
                      <div className="absolute w-7 h-5 bg-primary/25 rounded-full blur-md -top-1" />
                    </div>
                  </motion.div>
                )}
              </Link>
            );
          })}
        </div>
      </nav>
    );
  }

  // Fixed Bottom Mobile/Tablet Navigation Dock
  return (
    <nav
      data-testid="mobile-bottom-nav"
      aria-label="Navigation mobile fixe"
      className={cn(
        "fixed bottom-0 inset-x-0 z-50 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1 pointer-events-none",
        className
      )}
    >
      <div className="pointer-events-auto mx-auto w-full max-w-md liquid-glass bg-[#EFF9F7]/92 dark:bg-[#071D2A]/92 grid grid-flow-col auto-cols-fr items-center gap-0.5 p-1 rounded-2xl shadow-2xl">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.name;

          return (
            <Link
              key={item.name}
              href={item.url}
              className={cn(
                "relative min-w-0 min-h-[48px] cursor-pointer flex flex-col items-center justify-center gap-0.5 py-1 px-0.5 rounded-xl transition-colors",
                "text-foreground/75 hover:text-primary",
                isActive && "bg-primary/14 text-primary font-semibold"
              )}
            >
              <Icon size={18} strokeWidth={2.2} aria-hidden="true" className="shrink-0" />
              <span className="text-[9px] min-[380px]:text-[10px] tracking-tight leading-tight truncate max-w-full px-0.5">
                {item.shortName ?? item.name}
              </span>
              {isActive && (
                <motion.div
                  layoutId={layoutId}
                  className="absolute inset-0 w-full bg-primary/8 rounded-xl -z-10"
                  initial={false}
                  transition={{
                    type: "spring",
                    stiffness: 300,
                    damping: 30,
                  }}
                >
                  <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-6 h-1 bg-primary rounded-t-full">
                    <div className="absolute w-8 h-4 bg-primary/25 rounded-full blur-md -top-1 -left-1" />
                  </div>
                </motion.div>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export interface TubelightTabItem<T extends string = string> {
  key: T;
  label: string;
  href?: string;
  icon?: LucideIcon;
  count?: number;
}

export function TubelightTabBar<T extends string>({
  items,
  activeKey,
  onChange,
  layoutId = "subnav-lamp",
  scrollable = false,
  className,
}: {
  items: Array<TubelightTabItem<T>>;
  activeKey: T;
  onChange?: (key: T) => void;
  layoutId?: string;
  scrollable?: boolean;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      className={cn(
        "liquid-glass max-w-full items-center gap-1 py-1 px-1 rounded-2xl sm:rounded-full",
        scrollable
          ? "flex overflow-x-auto no-scrollbar"
          : "inline-flex flex-wrap justify-center sm:justify-start",
        className
      )}
    >
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activeKey === item.key;

        const itemClassName = cn(
          "relative shrink-0 cursor-pointer inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium px-3 sm:px-4 py-2 rounded-xl sm:rounded-full transition-colors whitespace-nowrap",
          "text-foreground/75 hover:text-primary",
          isActive && "bg-primary/14 text-primary font-semibold"
        );

        const content = (
          <>
            {Icon && (
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>{item.label}</span>
            {typeof item.count === "number" && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px] font-mono leading-none",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "bg-subtle text-muted-foreground"
                )}
              >
                {item.count}
              </span>
            )}
            {isActive && (
              <motion.div
                layoutId={layoutId}
                className="absolute inset-0 w-full bg-primary/8 rounded-xl sm:rounded-full -z-10"
                initial={false}
                transition={{
                  type: "spring",
                  stiffness: 360,
                  damping: 32,
                }}
              >
                <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-primary rounded-t-full">
                  <div className="absolute w-8 h-4 bg-primary/25 rounded-full blur-sm -top-1 -left-1" />
                </div>
              </motion.div>
            )}
          </>
        );

        if (item.href) {
          return (
            <Link
              key={item.key}
              href={item.href}
              prefetch={true}
              role="tab"
              aria-selected={isActive}
              className={itemClassName}
            >
              {content}
            </Link>
          );
        }

        return (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange?.(item.key)}
            className={itemClassName}
          >
            {content}
          </button>
        );
      })}
    </div>
  );
}
