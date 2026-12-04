"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  Briefcase,
  Building2,
  ChevronDown,
  ChevronRight,
  Compass,
  FileCheck2,
  GraduationCap,
  Home,
  LayoutDashboard,
  LogOut,
  Newspaper,
  Orbit,
  PlusCircle,
  ShieldCheck,
  Sparkles,
  UserCircle2,
} from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import {
  NavBar,
  TubelightTabBar,
  type NavItem,
} from "@/components/ui/tubelight-navbar";
import { cn, formatRelativeDateFr } from "@/lib/utils";
import { ThemeToggle } from "./ThemeToggle";

const PUBLIC_DISCOVERY_ITEMS: NavItem[] = [
  { name: "Accueil", shortName: "Accueil", url: "/", icon: Home },
  { name: "Domaines", shortName: "Domaines", url: "/domains", icon: Compass },
  {
    name: "Stages & Emplois",
    shortName: "Offres",
    url: "/offers",
    icon: Briefcase,
  },
  {
    name: "Formations & Visites",
    shortName: "Activités",
    url: "/activities",
    icon: GraduationCap,
  },
  {
    name: "Entreprises",
    shortName: "Entreprises",
    url: "/companies",
    icon: Building2,
  },
];

export function MainNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    currentUser,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    loginAsDemoRole,
    logout,
  } = usePlatform();

  const [openPanelKey, setOpenPanelKey] = useState<string | null>(null);
  const demoMenuRef = useRef<HTMLDivElement | null>(null);
  const notifMenuRef = useRef<HTMLDivElement | null>(null);

  const notifOpen = openPanelKey === `notif:${pathname}`;
  const demoOpen = openPanelKey === `demo:${pathname}`;

  useEffect(() => {
    if (!demoOpen && !notifOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (demoOpen && demoMenuRef.current && !demoMenuRef.current.contains(target)) {
        setOpenPanelKey(null);
      }
      if (notifOpen && notifMenuRef.current && !notifMenuRef.current.contains(target)) {
        setOpenPanelKey(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenPanelKey(null);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [demoOpen, notifOpen]);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const workspaceItems = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === "candidate") {
      return [
        {
          key: "/feed",
          href: "/feed",
          label: "Mon Fil",
          icon: Newspaper,
        },
        {
          key: "/candidate/applications",
          href: "/candidate/applications",
          label: "Candidatures",
          icon: FileCheck2,
        },
        {
          key: "/candidate/profile",
          href: "/candidate/profile",
          label: "Profil & CV",
          icon: UserCircle2,
        },
      ];
    }
    if (currentUser.role === "company") {
      return [
        {
          key: "/company/dashboard",
          href: "/company/dashboard",
          label: "Tableau de bord",
          icon: LayoutDashboard,
        },
        {
          key: "/company/profile",
          href: "/company/profile",
          label: "Page & Enjeux",
          icon: Building2,
        },
        {
          key: "/company/publications/new",
          href: "/company/publications/new",
          label: "Publier",
          icon: PlusCircle,
        },
        {
          key: "/company/applications",
          href: "/company/applications",
          label: "Candidatures",
          icon: FileCheck2,
        },
      ];
    }
    return [
      {
        key: "/admin/dashboard",
        href: "/admin/dashboard",
        label: "Supervision",
        icon: ShieldCheck,
      },
    ];
  }, [currentUser]);

  const mobileNavItems: NavItem[] = useMemo(() => {
    if (!currentUser) return PUBLIC_DISCOVERY_ITEMS;
    const spaceItem: NavItem =
      currentUser.role === "candidate"
        ? {
            name: "Mon Espace",
            shortName: "Mon Fil",
            url: "/feed",
            icon: Newspaper,
          }
        : currentUser.role === "company"
          ? {
              name: "Mon Espace",
              shortName: "Espace",
              url: "/company/dashboard",
              icon: LayoutDashboard,
            }
          : {
              name: "Admin",
              shortName: "Admin",
              url: "/admin/dashboard",
              icon: ShieldCheck,
            };

    return [
      PUBLIC_DISCOVERY_ITEMS[0],
      PUBLIC_DISCOVERY_ITEMS[1],
      PUBLIC_DISCOVERY_ITEMS[2],
      PUBLIC_DISCOVERY_ITEMS[3],
      spaceItem,
    ];
  }, [currentUser]);

  const activeWorkspaceKey =
    workspaceItems.find(
      (item) => pathname === item.key || pathname.startsWith(`${item.key}/`)
    )?.key ?? "";

  const roleBadgeLabel =
    currentUser?.role === "candidate"
      ? "Candidat"
      : currentUser?.role === "company"
        ? "Entreprise"
        : "Admin";

  const handleLogout = async () => {
    setOpenPanelKey(null);
    await logout();
    router.push("/");
  };

  return (
    <>
      <header className="sticky top-0 z-50 w-full max-w-full border-b border-border/60 bg-background/82 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-2.5 sm:px-5 lg:px-6 xl:px-8 h-[60px] sm:h-[64px] flex items-center justify-between gap-1.5 sm:gap-2.5 min-w-0">
          {/* 1. Brand Logo */}
          <Link href="/" className="flex items-center gap-1.5 sm:gap-2 min-w-0 shrink-0 group">
            <div className="liquid-glass flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-full text-primary group-hover:scale-105 transition-transform duration-200">
              <Orbit className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
            </div>
            <div className="flex flex-col">
              <span className="font-mono text-[10.5px] min-[390px]:text-xs sm:text-[13px] font-semibold tracking-[0.03em] min-[390px]:tracking-[0.08em] sm:tracking-[0.14em] uppercase text-foreground leading-none whitespace-nowrap">
                TALENTBRIDGE
              </span>
              <span className="hidden 2xl:inline font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground mt-1">
                Études · Industrie
              </span>
            </div>
          </Link>

          {/* 2. Centered Tubelight Discovery Navigation (Desktop lg+) */}
          <div className="hidden lg:flex items-center justify-center">
            <NavBar
              mode="inline"
              layoutId="desktop-primary-lamp"
              items={PUBLIC_DISCOVERY_ITEMS}
            />
          </div>

          {/* 3. Right Controls: Compact Demo Switcher, Notifications, Theme, Auth */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <div ref={demoMenuRef} className="relative">
              <button
                type="button"
                aria-expanded={demoOpen}
                aria-haspopup="menu"
                onClick={() =>
                  setOpenPanelKey((prev) =>
                    prev === `demo:${pathname}` ? null : `demo:${pathname}`
                  )
                }
                aria-label="Comptes de démonstration"
                title="Accès démo rapide"
                className="liquid-glass inline-flex h-8 sm:h-9 items-center gap-1 rounded-full px-2 sm:px-3 text-xs font-medium text-foreground/85 hover:text-primary transition-colors cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 text-primary shrink-0" />
                <span className="hidden md:inline whitespace-nowrap">Démo</span>
                <ChevronDown
                  className={cn(
                    "h-3 w-3 opacity-70 shrink-0 transition-transform duration-200",
                    demoOpen && "rotate-180"
                  )}
                />
              </button>

              <AnimatePresence>
                {demoOpen && (
                  <motion.div
                    role="menu"
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.16 }}
                    className="liquid-glass-popover fixed sm:absolute inset-x-3 sm:inset-x-auto sm:right-0 top-[66px] sm:top-auto sm:mt-2.5 sm:w-72 rounded-[16px] p-2.5 z-[70] space-y-1"
                  >
                    <p className="px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      Comptes de démonstration (1 clic)
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenPanelKey(null);
                        router.push(loginAsDemoRole("candidate"));
                      }}
                      className="w-full flex items-center justify-between rounded-[10px] px-3 py-2 text-left text-xs hover:bg-subtle transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2 font-medium text-foreground">
                        <GraduationCap className="h-4 w-4 text-primary" />
                        <span>Espace Candidat — Amina</span>
                      </span>
                      <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenPanelKey(null);
                        router.push(loginAsDemoRole("company"));
                      }}
                      className="w-full flex items-center justify-between rounded-[10px] px-3 py-2 text-left text-xs hover:bg-subtle transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2 font-medium text-foreground">
                        <Building2 className="h-4 w-4 text-primary" />
                        <span>Espace Entreprise — VoltDrive</span>
                      </span>
                      <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenPanelKey(null);
                        router.push(loginAsDemoRole("admin"));
                      }}
                      className="w-full flex items-center justify-between rounded-[10px] px-3 py-2 text-left text-xs hover:bg-subtle transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2 font-medium text-foreground">
                        <ShieldCheck className="h-4 w-4 text-primary" />
                        <span>Espace Administrateur</span>
                      </span>
                      <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {currentUser && (
              <div ref={notifMenuRef} className="relative">
                <button
                  type="button"
                  aria-expanded={notifOpen}
                  onClick={() =>
                    setOpenPanelKey((prev) =>
                      prev === `notif:${pathname}` ? null : `notif:${pathname}`
                    )
                  }
                  aria-label="Notifications"
                  className="liquid-glass relative inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full text-foreground hover:text-primary cursor-pointer transition-colors"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                      {unreadCount}
                    </span>
                  )}
                </button>

                <AnimatePresence>
                  {notifOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      transition={{ duration: 0.18 }}
                      className="liquid-glass-popover fixed sm:absolute inset-x-3 sm:inset-x-auto sm:right-0 top-[66px] sm:top-auto sm:mt-3 sm:w-96 rounded-[16px] p-3 z-[70]"
                    >
                      <div className="flex items-center justify-between pb-2.5 mb-2 border-b border-border">
                        <span className="text-sm font-semibold text-foreground">
                          Notifications ({unreadCount} non lues)
                        </span>
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={() => markAllNotificationsRead()}
                            className="text-xs font-medium text-primary hover:underline cursor-pointer"
                          >
                            Tout marquer comme lu
                          </button>
                        )}
                      </div>
                      <div className="max-h-72 overflow-y-auto space-y-1.5">
                        {notifications.length === 0 ? (
                          <p className="py-6 text-center text-xs text-muted-foreground">
                            Aucune notification pour le moment.
                          </p>
                        ) : (
                          notifications.slice(0, 8).map((n) => (
                            <button
                              key={n.id}
                              type="button"
                              onClick={() => {
                                markNotificationRead(n.id);
                                setOpenPanelKey(null);
                                router.push(n.link_url);
                              }}
                              className={cn(
                                "w-full text-left rounded-[10px] p-2.5 transition-colors cursor-pointer",
                                n.is_read
                                  ? "hover:bg-subtle"
                                  : "bg-primary/10 hover:bg-primary/15"
                              )}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-semibold text-foreground">
                                  {n.title}
                                </span>
                                <span className="text-[11px] text-muted-foreground shrink-0">
                                  {formatRelativeDateFr(n.created_at)}
                                </span>
                              </div>
                              <p className="mt-1 text-xs text-foreground/75 line-clamp-2">
                                {n.message}
                              </p>
                            </button>
                          ))
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            <ThemeToggle />

            {!currentUser ? (
              <div className="inline-flex items-center rounded-[10px] overflow-hidden border border-border shadow-sm shrink-0">
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-1 bg-primary hover:bg-[var(--color-primary-hover)] text-primary-foreground text-[11px] sm:text-xs font-semibold px-2 min-[375px]:px-2.5 sm:px-3 py-1.5 sm:py-2 transition-colors whitespace-nowrap"
                >
                  <span>S&apos;inscrire</span>
                  <ChevronRight className="h-3.5 w-3.5 hidden xl:inline" />
                </Link>
                <Link
                  href="/login"
                  className="bg-subtle hover:bg-primary/10 text-foreground text-[11px] sm:text-xs font-medium sm:font-mono sm:uppercase sm:tracking-wide px-2 min-[375px]:px-2.5 sm:px-2.5 py-1.5 sm:py-2 transition-colors border-l border-border whitespace-nowrap"
                >
                  Connexion
                </Link>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleLogout}
                title="Se déconnecter"
                className="liquid-glass inline-flex items-center gap-1.5 rounded-full px-2.5 sm:px-3 py-1.5 text-xs font-medium text-foreground/85 hover:text-primary transition-colors cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Déconnexion</span>
              </button>
            )}
          </div>
        </div>

        {/* Dedicated Contextual Workspace Sub-Bar when Logged In */}
        {currentUser && (
          <div className="border-t border-border/50 bg-subtle/40 w-full overflow-hidden">
            <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 py-1.5 flex items-center justify-between gap-2 min-w-0">
              <div className="flex items-center gap-2 text-xs shrink-0">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/14 border border-emerald-500/30 px-2.5 py-0.5 font-semibold text-emerald-800 dark:text-emerald-300 whitespace-nowrap">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  {roleBadgeLabel}
                </span>
                <span className="hidden md:inline text-muted-foreground truncate max-w-[200px]">
                  {currentUser.full_name.split("—")[0].trim()}
                </span>
              </div>

              <div className="min-w-0 overflow-x-auto no-scrollbar">
                <TubelightTabBar
                  scrollable
                  layoutId="workspace-subnav-lamp"
                  activeKey={activeWorkspaceKey}
                  items={workspaceItems}
                />
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Fixed Bottom Mobile/Tablet Navigation (< lg) */}
      <NavBar
        mode="floating"
        layoutId="mobile-primary-lamp"
        items={mobileNavItems}
        className="lg:hidden"
      />
    </>
  );
}
