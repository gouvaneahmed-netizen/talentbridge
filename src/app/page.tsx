"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Bookmark,
  Briefcase,
  Building2,
  ChevronRight,
  Clock,
  Compass,
  Copy,
  FileCode2,
  GraduationCap,
  Layers,
  MapPin,
  MoreHorizontal,
  Orbit,
  RefreshCw,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { DomainIcon } from "@/components/ui/DomainIcon";
import { PublicationCard } from "@/components/cards/PublicationCard";
import { TubelightTabBar } from "@/components/ui/tubelight-navbar";
import { Card3D } from "@/components/ui/animated-3d-card";

const HERO_MIST_IMAGE =
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1800&q=80";
const LIQUID_GLASS_BACKDROP_1 =
  "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1400&q=80";
const LIQUID_GLASS_BACKDROP_2 =
  "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1400&q=80";

export default function PublicLandingPage() {
  const router = useRouter();
  const {
    domains,
    companies,
    publications,
    loginAsDemoRole,
    currentUser,
    showToast,
  } = usePlatform();

  const [searchMode, setSearchMode] = useState<"offers" | "activities">(
    "offers"
  );
  const [searchDomain, setSearchDomain] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchCity, setSearchCity] = useState("");

  const verifiedCompanies = companies.filter(
    (c) => c.verification_status === "verified"
  );
  const publishedItems = publications.filter((p) => p.status === "published");
  const featuredPubs = publishedItems.slice(0, 4);
  const showcaseCompany = verifiedCompanies[0];

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const base = searchMode === "offers" ? "/offers" : "/activities";
    const params = new URLSearchParams();
    if (searchDomain !== "all") params.set("domain", searchDomain);
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    if (searchCity.trim()) params.set("city", searchCity.trim());
    const qs = params.toString();
    router.push(qs ? `${base}?${qs}` : base);
  };

  return (
    <div className="overflow-x-clip">
      {/* =====================================================================
          1. ATMOSPHERIC MONOCHROME HERO (Mosa-inspired Horizon + Split CTAs)
      ===================================================================== */}
      <section className="relative isolate min-h-[390px] sm:min-h-[450px] lg:min-h-[470px] xl:min-h-[510px] flex items-end border-b border-border overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 z-0"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={HERO_MIST_IMAGE}
            srcSet="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=640&q=72 640w, https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1280&q=78 1280w, https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1800&q=80 1800w"
            sizes="100vw"
            decoding="async"
            fetchPriority="high"
            alt=""
            className="h-full w-full object-cover opacity-85 dark:opacity-75 lg:scale-105 lg:mix-blend-multiply lg:dark:mix-blend-luminosity"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#DFF6F2]/80 via-[#DFF6F2]/28 to-transparent dark:from-[#051926]/85 dark:via-[#051926]/35 dark:to-[#051926]/25" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#DFF6F2]/72 via-[#DFF6F2]/24 to-transparent dark:from-[#051926]/80 dark:via-[#051926]/30 to-transparent" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 pt-10 pb-12 sm:pt-16 sm:pb-16 lg:pt-14 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-end">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-7 min-w-0"
            >
              <h1 className="text-[1.85rem] sm:text-4xl lg:text-[3rem] xl:text-[3.4rem] font-semibold tracking-tight leading-[1.08] text-[#09090B] dark:text-[#FFFFFF]">
                La passerelle complète entre études et industrie.
              </h1>

              <p className="mt-4 sm:mt-5 text-sm sm:text-base text-[#27272A] dark:text-[#D4D4D8] leading-relaxed max-w-xl font-medium">
                Découvrez les entreprises par domaines, leurs enjeux techniques
                réels, les compétences recherchées, les offres de stages/PFE,
                mini-projets, formations et visites d&apos;usines dès la 3e
                année.
              </p>

              {/* Signature Split Pill CTA Pair (Crisp Primary + Liquid Glass Secondary) */}
              <div className="mt-6 sm:mt-8 flex w-full sm:w-auto sm:inline-flex items-stretch rounded-[12px] overflow-hidden border border-border shadow-xl">
                {currentUser ? (
                  <Link
                    href={
                      currentUser.role === "candidate"
                        ? "/feed"
                        : currentUser.role === "company"
                          ? "/company/dashboard"
                          : "/admin/dashboard"
                    }
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-primary hover:bg-[var(--color-primary-hover)] text-primary-foreground font-mono text-xs uppercase tracking-wider font-semibold px-5 sm:px-6 py-3.5 transition-colors"
                  >
                    <span>Accéder à mon espace</span>
                    <ChevronRight className="h-4 w-4 shrink-0" />
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/signup?role=candidate"
                      className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 bg-primary hover:bg-[var(--color-primary-hover)] text-primary-foreground font-mono text-xs uppercase tracking-wider font-semibold px-4 sm:px-6 py-3 sm:py-3.5 transition-colors"
                    >
                      <span>Commencer</span>
                      <ChevronRight className="h-4 w-4 shrink-0" />
                    </Link>
                    <Link
                      href="/domains"
                      className="flex-1 sm:flex-initial liquid-glass inline-flex items-center justify-center gap-1.5 font-mono text-xs uppercase tracking-wider font-medium text-foreground px-4 sm:px-6 py-3 sm:py-3.5 hover:bg-primary/10 transition-colors"
                    >
                      <span>Explorer</span>
                      <ChevronRight className="h-4 w-4 shrink-0" />
                    </Link>
                  </>
                )}
              </div>
            </motion.div>

            {/* Bottom-Right Sector Ticker */}
            <div className="lg:col-span-5 flex flex-col lg:items-end justify-end">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#3F3F46] dark:text-[#A1A1AA] mb-2">
                {domains.length} Domaines Professionnels · {verifiedCompanies.length} Entreprises Vérifiées
              </p>
              <div className="flex flex-wrap lg:justify-end gap-x-3 gap-y-1 text-xs font-medium text-[#18181B] dark:text-[#E4E4E7]">
                {domains.slice(0, 5).map((dom, idx) => (
                  <React.Fragment key={dom.id}>
                    <Link
                      href={`/domains/${dom.slug}`}
                      className="hover:text-primary hover:underline transition-colors"
                    >
                      {dom.name.split(" et ")[0]}
                    </Link>
                    {idx < 4 && <span className="opacity-40">/</span>}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. LIQUID GLASS DISCOVERY CONSOLE
      ===================================================================== */}
      <section className="relative z-20 -mt-6 sm:-mt-8 px-3 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl liquid-glass rounded-[20px] p-4 sm:p-6 min-w-0">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4 pb-4 border-b border-border min-w-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/12 text-primary border border-border">
                <Compass className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm sm:text-base font-semibold text-foreground">
                  Recherche ciblée par domaines
                </h2>
                <p className="text-xs text-muted-foreground">
                  Stages, PFE, premiers emplois, formations et visites d&apos;usines
                </p>
              </div>
            </div>

            <TubelightTabBar
              layoutId="hero-search-lamp"
              activeKey={searchMode}
              onChange={setSearchMode}
              items={[
                { key: "offers", label: "Stages & Emplois", icon: Briefcase },
                {
                  key: "activities",
                  label: "Formations & Visites",
                  icon: GraduationCap,
                },
              ]}
            />
          </div>

          <form
            onSubmit={handleHeroSearch}
            className="mt-4 grid grid-cols-1 md:grid-cols-12 gap-3"
          >
            <div className="md:col-span-4">
              <select
                value={searchDomain}
                onChange={(e) => setSearchDomain(e.target.value)}
                aria-label="Domaine professionnel"
                className="tb-input text-sm"
              >
                <option value="all">Tous les domaines</option>
                {domains.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-4 relative">
              <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Compétence ou mot-clé (STM32, Revit...)"
                className="tb-input pl-9 text-sm"
              />
            </div>

            <div className="md:col-span-4 flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1 min-w-0">
                <MapPin className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  value={searchCity}
                  onChange={(e) => setSearchCity(e.target.value)}
                  placeholder="Ville..."
                  className="tb-input pl-9 text-sm"
                />
              </div>
              <button
                type="submit"
                className="tb-btn-primary w-full sm:w-auto text-xs sm:text-sm px-4 py-2.5 shrink-0"
              >
                <span>Chercher</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>

          {/* 1-Click Demo Access Row */}
          <div className="mt-4 pt-3.5 border-t border-border/70 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-primary shrink-0" />
              Accès démo instantané :
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => router.push(loginAsDemoRole("candidate"))}
                className="rounded-full border border-border bg-subtle px-3 py-1 font-medium text-foreground hover:border-primary hover:text-primary transition-colors cursor-pointer"
              >
                Étudiante 5e année
              </button>
              <button
                type="button"
                onClick={() => router.push(loginAsDemoRole("company"))}
                className="rounded-full border border-border bg-subtle px-3 py-1 font-medium text-foreground hover:border-primary hover:text-primary transition-colors cursor-pointer"
              >
                Entreprise (VoltDrive)
              </button>
              <button
                type="button"
                onClick={() => router.push(loginAsDemoRole("admin"))}
                className="rounded-full border border-border bg-subtle px-3 py-1 font-medium text-foreground hover:border-primary hover:text-primary transition-colors cursor-pointer"
              >
                Administrateur
              </button>
            </div>
          </div>
        </div>

        {/* Guided 3-Step Orientation Strip for Effortless Navigation */}
        <div className="mx-auto max-w-5xl mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href="/domains"
            className="tb-card tb-card-hover p-5 flex items-start gap-3.5 group"
          >
            <span className="liquid-glass flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-semibold text-primary">
              01
            </span>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                1. Choisir un domaine métier
              </h3>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                Explorez l&apos;automobile, l&apos;embarqué, l&apos;énergie, le numérique ou l&apos;industrie et leurs enjeux réels.
              </p>
            </div>
          </Link>

          <Link
            href="/activities"
            className="tb-card tb-card-hover p-5 flex items-start gap-3.5 group"
          >
            <span className="liquid-glass flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-semibold text-primary">
              02
            </span>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                2. Se préparer avant le diplôme
              </h3>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                Participez aux formations, visites d&apos;entreprises et mini-projets débutants dès la 3e année.
              </p>
            </div>
          </Link>

          <Link
            href="/offers"
            className="tb-card tb-card-hover p-5 flex items-start gap-3.5 group"
          >
            <span className="liquid-glass flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-semibold text-primary">
              03
            </span>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                3. Postuler en toute clarté
              </h3>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                Stages, PFE et premiers emplois avec distinction nette des prérequis et des acquis après embauche.
              </p>
            </div>
          </Link>
        </div>
      </section>

      {/* =====================================================================
          3. LIQUID GLASS FEATURE SHOWCASE
      ===================================================================== */}
      <section className="py-14 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left Column: Stacked Liquid-Glass Action Rows over Atmospheric Backdrop */}
            <div className="space-y-6 min-w-0">
              <div>
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
                  Fil d&apos;actualité déterministe
                </h2>
                <p className="mt-2 text-sm sm:text-base text-foreground/70 leading-relaxed max-w-md">
                  Sélectionnez vos domaines à l&apos;inscription : chaque offre,
                  formation, mini-projet ou visite d&apos;usine apparaît sans
                  intelligence artificielle opaque.
                </p>
              </div>

              <div className="relative isolate rounded-[20px] overflow-hidden border border-border p-5 sm:p-8 min-h-[340px] flex flex-col justify-center">
                <div aria-hidden="true" className="absolute inset-0 z-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={LIQUID_GLASS_BACKDROP_1}
                    srcSet="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=70 600w, https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=78 1200w"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    loading="lazy"
                    decoding="async"
                    alt=""
                    className="h-full w-full object-cover opacity-75 dark:opacity-65"
                  />
                  <div className="absolute inset-0 bg-[#DFF6F2]/25 dark:bg-[#051926]/42" />
                </div>

                <div className="relative z-10 space-y-3.5">
                  <div className="liquid-glass rounded-[14px] px-4 py-3 flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-medium text-foreground">
                      <Layers className="h-4 w-4 text-primary shrink-0" />
                      <span>Filtrer automatiquement par vos domaines</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => router.push(loginAsDemoRole("candidate"))}
                      className="rounded-[9px] bg-primary text-primary-foreground px-3.5 py-1.5 text-xs font-semibold shrink-0 hover:opacity-90 cursor-pointer"
                    >
                      Ouvrir le fil
                    </button>
                  </div>

                  <div className="liquid-glass rounded-[14px] px-4 py-3 flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-medium text-foreground">
                      <Clock className="h-4 w-4 text-primary shrink-0" />
                      <span>Compétences classées en 3 niveaux clairs</span>
                    </span>
                    <Link
                      href="/offers"
                      className="rounded-[9px] bg-primary text-primary-foreground px-3.5 py-1.5 text-xs font-semibold shrink-0 hover:opacity-90"
                    >
                      Explorer
                    </Link>
                  </div>

                  <div className="liquid-glass rounded-[14px] px-4 py-3 flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-medium text-foreground">
                      <FileCode2 className="h-4 w-4 text-primary shrink-0" />
                      <span>Prouver vos acquis via un mini-projet</span>
                    </span>
                    <Link
                      href="/activities"
                      className="rounded-[9px] bg-primary text-primary-foreground px-3.5 py-1.5 text-xs font-semibold shrink-0 hover:opacity-90"
                    >
                      Participer
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Frosted Liquid-Glass Enterprise Challenges Card */}
            <div className="space-y-6 min-w-0">
              <div>
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
                  Réalités & Enjeux Industriels
                </h2>
                <p className="mt-2 text-sm sm:text-base text-foreground/70 leading-relaxed max-w-md">
                  Comprenez les problématiques concrètes des entreprises avant
                  d&apos;obtenir votre diplôme grâce à la rubrique dédiée « Nos
                  enjeux et nos problématiques ».
                </p>
              </div>

              <div className="relative isolate rounded-[20px] overflow-hidden border border-border p-4 sm:p-8 min-h-0 sm:min-h-[340px] flex items-center justify-center">
                <div aria-hidden="true" className="absolute inset-0 z-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={LIQUID_GLASS_BACKDROP_2}
                    srcSet="https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=600&q=70 600w, https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=78 1200w"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    loading="lazy"
                    decoding="async"
                    alt=""
                    className="h-full w-full object-cover opacity-75 dark:opacity-65"
                  />
                  <div className="absolute inset-0 bg-[#DFF6F2]/22 dark:bg-[#051926]/38" />
                </div>

                {showcaseCompany && (
                  <div className="relative z-10 w-full liquid-glass rounded-[16px] p-5 sm:p-6">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <Orbit className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">
                          {showcaseCompany.name}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {showcaseCompany.city} · {showcaseCompany.sector}
                        </p>
                      </div>
                    </div>

                    <p className="mt-4 text-xs sm:text-sm text-foreground/85 leading-relaxed">
                      <strong>Enjeu technique actuel :</strong>{" "}
                      {showcaseCompany.technical_challenges}
                    </p>
                    <p className="mt-2 text-xs text-muted-foreground leading-relaxed line-clamp-2">
                      <strong>Besoin d&apos;innovation :</strong>{" "}
                      {showcaseCompany.innovation_needs}
                    </p>

                    <div className="mt-5 pt-3 border-t border-border flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3 text-muted-foreground">
                        <RefreshCw className="h-3.5 w-3.5" />
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(
                              `${window.location.origin}/companies/${showcaseCompany.slug}`
                            );
                            showToast("Lien entreprise copié !");
                          }}
                          aria-label="Copier le lien entreprise"
                          className="hover:text-primary cursor-pointer"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <Share2 className="h-3.5 w-3.5" />
                        <Bookmark className="h-3.5 w-3.5" />
                        <MoreHorizontal className="h-3.5 w-3.5" />
                      </div>
                      <Link
                        href={`/companies/${showcaseCompany.slug}`}
                        className="text-xs font-semibold text-primary hover:underline"
                      >
                        Consulter la fiche →
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          4. EXPLORER LES DOMAINES PROFESSIONNELS (Unified Monochrome Grid)
      ===================================================================== */}
      <section className="py-20 bg-navy-band border-y border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
                Structure centrale
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-foreground">
                Explorer les domaines professionnels
              </h2>
            </div>
            <Link href="/domains" className="tb-btn-secondary text-xs sm:text-sm">
              <span>Voir les {domains.length} domaines</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {domains.slice(0, 7).map((dom) => {
              const compCount = verifiedCompanies.filter((c) =>
                c.domain_ids.includes(dom.id)
              ).length;
              const pubCount = publishedItems.filter((p) =>
                p.domain_ids.includes(dom.id)
              ).length;

              return (
                <Card3D
                  key={dom.id}
                  title={dom.name}
                  description={dom.description}
                  image={dom.image_url}
                  theme="primary"
                  size="sm"
                  variant="premium"
                  href={`/domains/${dom.slug}`}
                  ctaLabel="Explorer"
                  icon={<DomainIcon name={dom.icon_name} className="h-4 w-4" />}
                  badge={
                    <span className="font-mono text-[10px] rounded-full bg-white/15 backdrop-blur-md border border-white/20 px-2.5 py-0.5 text-white">
                      {compCount} entr. · {pubCount} pub.
                    </span>
                  }
                />
              );
            })}

            {/* 8th Grid Tile: Clean Matching Companies Directory Card */}
            <Card3D
              title="Annuaire des entreprises"
              description={`Découvrez les ${verifiedCompanies.length} entreprises partenaires, leurs métiers, technologies et enjeux industriels.`}
              theme="info"
              size="sm"
              variant="premium"
              href="/companies"
              ctaLabel="Voir l'annuaire"
              icon={<Building2 className="h-4 w-4" />}
              badge={
                <span className="font-mono text-[10px] rounded-full bg-white/15 backdrop-blur-md border border-white/20 px-2.5 py-0.5 text-white">
                  {verifiedCompanies.length} vérifiées
                </span>
              }
            />
          </div>
        </div>
      </section>

      {/* =====================================================================
          5. DERNIÈRES PUBLICATIONS (Consistent Template Cards)
      ===================================================================== */}
      <section className="py-24 bg-dot-grid">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
                Flux en direct
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
                Offres, formations, visites & mini-projets
              </h2>
            </div>
            <div className="flex gap-2">
              <Link href="/offers" className="tb-btn-secondary text-xs">
                Toutes les offres
              </Link>
              <Link href="/activities" className="tb-btn-secondary text-xs">
                Formations & Visites
              </Link>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-6">
            {featuredPubs.map((pub) => (
              <PublicationCard key={pub.id} publication={pub} />
            ))}
          </div>

          {/* 4-Column Minimalist Value & Metrics Strip */}
          <div className="mt-12 tb-card p-6 sm:p-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center divide-y lg:divide-y-0 lg:divide-x divide-border">
              <div className="pt-2 lg:pt-0">
                <p className="text-3xl font-semibold text-foreground">
                  {domains.length}
                </p>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  Domaines Métiers
                </p>
              </div>
              <div className="pt-2 lg:pt-0">
                <p className="text-3xl font-semibold text-foreground">
                  {verifiedCompanies.length}+
                </p>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  Entreprises vérifiées
                </p>
              </div>
              <div className="pt-4 lg:pt-0">
                <p className="text-3xl font-semibold text-foreground">
                  {publishedItems.length}
                </p>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  Publications actives
                </p>
              </div>
              <div className="pt-4 lg:pt-0">
                <p className="text-3xl font-semibold text-foreground">
                  3e–5e
                </p>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  Années & Diplômés
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          6. FINAL LIQUID GLASS INVITATION
      ===================================================================== */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl liquid-glass rounded-[22px] p-8 sm:p-12 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-subtle px-3.5 py-1 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-primary" />
            <span>Candidats · Entreprises · Administration</span>
          </div>
          <h2 className="mt-4 text-2xl sm:text-4xl font-semibold tracking-tight text-foreground">
            Prêt à rejoindre TalentBridge ?
          </h2>
          <p className="mt-3 text-sm sm:text-base text-foreground/75 max-w-2xl mx-auto">
            Créez votre profil étudiant/diplômé avec vos domaines d&apos;intérêt
            ou ouvrez votre espace entreprise dès maintenant.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href="/signup?role=candidate"
              className="tb-btn-primary text-sm px-6 py-3"
            >
              <GraduationCap className="h-4 w-4" />
              <span>Inscription Candidat</span>
            </Link>
            <Link
              href="/signup?role=company"
              className="tb-btn-secondary text-sm px-6 py-3"
            >
              <Wrench className="h-4 w-4" />
              <span>Inscription Entreprise</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
