"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  Building2,
  Check,
  Compass,
  FileCheck2,
  Filter,
  GraduationCap,
  Layers,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  UserCircle2,
} from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { PublicationCard } from "@/components/cards/PublicationCard";
import type { PublicationType, StudyLevel } from "@/lib/types";
import {
  calmDomainColor,
  CANDIDATE_STATUS_LABELS,
  cn,
  matchesSearchQuery,
  PUBLICATION_TYPE_LABELS,
} from "@/lib/utils";

export default function PersonalizedCandidateFeedPage() {
  const {
    currentUser,
    currentCandidate,
    domains,
    companies,
    favoriteIds,
    applications,
    registrations,
    getCandidateFeed,
    updateCandidateProfile,
    loginAsDemoRole,
  } = usePlatform();

  const [pubType, setPubType] = useState<PublicationType | "all">("all");
  const [domainFilter, setDomainFilter] = useState<string>("all");
  const [dateWindowDays, setDateWindowDays] = useState<number | "all">("all");
  const [locationFilter, setLocationFilter] = useState("");
  const [feedQuery, setFeedQuery] = useState("");
  const [studyLevelFilter, setStudyLevelFilter] = useState<
    StudyLevel | "all"
  >("all");

  if (!currentUser || currentUser.role !== "candidate" || !currentCandidate) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <div className="tb-card p-8 text-center space-y-4">
          <GraduationCap className="h-10 w-10 text-primary mx-auto" />
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">
            Votre fil d&apos;actualité personnalisé Candidat
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
            Connectez-vous avec un compte étudiant ou jeune diplômé pour afficher
            automatiquement toutes les publications des domaines sélectionnés
            lors de votre inscription.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link href="/login" className="tb-btn-primary text-sm">
              Se connecter
            </Link>
            <button
              type="button"
              onClick={() => loginAsDemoRole("candidate")}
              className="tb-btn-secondary text-sm"
            >
              <Sparkles className="h-4 w-4 text-primary" />
              Ouvrir la démo Étudiante (Amina Benali)
            </button>
          </div>
        </div>
      </div>
    );
  }

  const rawFeedItems = getCandidateFeed({
    publicationType: pubType,
    domainId: domainFilter,
    dateWindowDays,
    location: "",
    studyLevel: studyLevelFilter,
  });

  const feedItems = rawFeedItems.filter((pub) => {
    if (locationFilter.trim() && !matchesSearchQuery(pub.location, locationFilter)) {
      return false;
    }
    if (feedQuery.trim()) {
      const comp = companies.find((c) => c.id === pub.company_id);
      const domNames = pub.domain_ids.map(
        (id) => domains.find((d) => d.id === id)?.name
      );
      if (
        !matchesSearchQuery(
          [
            pub.title,
            pub.short_description,
            pub.full_description,
            pub.location,
            comp?.name,
            ...domNames,
            ...(pub.offer_details?.mandatory_skills ?? []),
            ...(pub.offer_details?.desirable_skills ?? []),
          ],
          feedQuery
        )
      ) {
        return false;
      }
    }
    return true;
  });

  const candidateDomains = domains.filter((d) =>
    currentCandidate.domain_ids.includes(d.id)
  );

  const suggestedCompanies = companies
    .filter(
      (c) =>
        c.verification_status === "verified" &&
        c.domain_ids.some((id) => currentCandidate.domain_ids.includes(id))
    )
    .slice(0, 4);

  const toggleCandidateDomain = async (domainId: string) => {
    const exists = currentCandidate.domain_ids.includes(domainId);
    const updated = exists
      ? currentCandidate.domain_ids.filter((id) => id !== domainId)
      : [...currentCandidate.domain_ids, domainId];
    await updateCandidateProfile({ domain_ids: updated });
  };

  const resetFilters = () => {
    setPubType("all");
    setDomainFilter("all");
    setDateWindowDays("all");
    setLocationFilter("");
    setFeedQuery("");
    setStudyLevelFilter("all");
  };

  const myAppsCount = applications.filter(
    (a) => a.candidate_id === currentCandidate.id
  ).length;
  const myRegsCount = registrations.filter(
    (r) => r.candidate_id === currentCandidate.id
  ).length;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ===================================================================
            LEFT SIDEBAR — Candidate Card + Instant Domain Preferences
        =================================================================== */}
        <aside className="lg:col-span-3 space-y-5 lg:sticky lg:top-24">
          <div className="tb-card p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-white font-semibold">
                {currentCandidate.first_name[0]}
                {currentCandidate.last_name[0]}
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-semibold text-slate-900 dark:text-white truncate">
                  {currentCandidate.first_name} {currentCandidate.last_name}
                </h2>
                <p className="text-xs text-primary font-medium">
                  {CANDIDATE_STATUS_LABELS[currentCandidate.candidate_status]} ·{" "}
                  {currentCandidate.study_level}
                </p>
              </div>
            </div>

            <p className="mt-3 text-xs text-slate-600 dark:text-slate-300">
              {currentCandidate.degree_specialty} —{" "}
              <strong>{currentCandidate.institution}</strong> (
              {currentCandidate.city})
            </p>

            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-3 gap-2 text-center">
              <Link
                href="/candidate/applications"
                className="rounded-lg bg-subtle p-2 hover:bg-sky-50 dark:hover:bg-primary/10 transition-colors"
              >
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {myAppsCount}
                </p>
                <p className="text-[10px] text-slate-500">Candidatures</p>
              </Link>
              <Link
                href="/candidate/applications"
                className="rounded-lg bg-subtle p-2 hover:bg-sky-50 dark:hover:bg-primary/10 transition-colors"
              >
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {myRegsCount}
                </p>
                <p className="text-[10px] text-slate-500">Activités</p>
              </Link>
              <Link
                href="/candidate/applications"
                className="rounded-lg bg-subtle p-2 hover:bg-sky-50 dark:hover:bg-primary/10 transition-colors"
              >
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {favoriteIds.length}
                </p>
                <p className="text-[10px] text-slate-500">Favoris</p>
              </Link>
            </div>

            <div className="mt-4 flex flex-col gap-2">
              <Link
                href="/candidate/profile"
                className="tb-btn-secondary text-xs py-2 w-full"
              >
                <UserCircle2 className="h-3.5 w-3.5" />
                <span>Compléter mon profil & Portfolio</span>
              </Link>
              <Link
                href="/candidate/applications"
                className="tb-btn-secondary text-xs py-2 w-full"
              >
                <FileCheck2 className="h-3.5 w-3.5" />
                <span>Suivi candidatures & inscriptions</span>
              </Link>
            </div>
          </div>

          {/* Domain Preferences Live Controller */}
          <div className="tb-card p-5">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                <SlidersHorizontal className="h-3.5 w-3.5 text-primary" />
                Mes domaines d&apos;intérêt
              </h3>
              <span className="font-mono text-[11px] text-primary">
                {currentCandidate.domain_ids.length}/{domains.length}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              Cochez ou décochez un secteur pour ajuster instantanément votre fil
              d&apos;actualité :
            </p>

            <div className="mt-3 space-y-1.5">
              {domains.map((dom) => {
                const active = currentCandidate.domain_ids.includes(dom.id);
                return (
                  <button
                    key={dom.id}
                    type="button"
                    onClick={() => toggleCandidateDomain(dom.id)}
                    className={cn(
                      "w-full flex items-center justify-between gap-2 rounded-[9px] px-3 py-2 text-left text-xs transition-colors cursor-pointer",
                      active
                        ? "bg-primary/12 text-slate-900 dark:text-white font-medium border border-primary/30"
                        : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent"
                    )}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: calmDomainColor(dom.color_accent) }}
                      />
                      <span className="truncate">{dom.name}</span>
                    </span>
                    {active && <Check className="h-3.5 w-3.5 text-primary shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* ===================================================================
            CENTER COLUMN — Deterministic Personalized Feed (Section 3.3 & 6)
        =================================================================== */}
        <div className="lg:col-span-6 space-y-5">
          {/* Feed Header & Active Domain Banner */}
          <div className="tb-card p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-primary">
                  <Layers className="h-3.5 w-3.5" />
                  Fil d&apos;actualité personnalisé · Sans IA
                </span>
                <h1 className="mt-1 text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white">
                  Nouveautés de vos domaines professionnels
                </h1>
              </div>
              <span className="rounded-full bg-subtle px-3 py-1 font-mono text-xs font-medium text-slate-700 dark:text-slate-300 shrink-0">
                {feedItems.length} résultat{feedItems.length > 1 ? "s" : ""}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-slate-500 mr-1">
                Secteurs suivis :
              </span>
              {candidateDomains.length === 0 ? (
                <span className="text-xs text-amber-600">
                  Aucun domaine sélectionné (affichage global)
                </span>
              ) : (
                candidateDomains.map((dom) => (
                  <span
                    key={dom.id}
                    className="inline-flex items-center gap-1.5 rounded-full bg-subtle px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:text-slate-200"
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: dom.color_accent }}
                    />
                    {dom.name}
                  </span>
                ))
              )}
            </div>

            {/* Feed Filters: Keyword, Type, Domain, Date, Location */}
            <div className="mt-4 pt-4 border-t border-border space-y-2.5">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                <input
                  type="search"
                  value={feedQuery}
                  onChange={(e) => setFeedQuery(e.target.value)}
                  placeholder="Rechercher dans mon fil (ex : électro, eletro, STM32, visite...)"
                  className="tb-input pl-9 text-xs py-2"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <select
                  value={pubType}
                  onChange={(e) =>
                    setPubType(e.target.value as PublicationType | "all")
                  }
                  className="tb-input text-xs py-2"
                >
                  <option value="all">Tous les types de publications</option>
                  {Object.entries(PUBLICATION_TYPE_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>

                <select
                  value={domainFilter}
                  onChange={(e) => setDomainFilter(e.target.value)}
                  className="tb-input text-xs py-2"
                >
                  <option value="all">Tous mes domaines sélectionnés</option>
                  {domains.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>

                <select
                  value={String(dateWindowDays)}
                  onChange={(e) =>
                    setDateWindowDays(
                      e.target.value === "all" ? "all" : Number(e.target.value)
                    )
                  }
                  className="tb-input text-xs py-2"
                >
                  <option value="all">Toutes les dates (plus récentes d&apos;abord)</option>
                  <option value="7">Publié ces 7 derniers jours</option>
                  <option value="30">Publié ces 30 derniers jours</option>
                </select>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={locationFilter}
                    onChange={(e) => setLocationFilter(e.target.value)}
                    placeholder="Ville (ex : Lyon, Nantes...)"
                    className="tb-input text-xs py-2"
                  />
                  {(pubType !== "all" ||
                    domainFilter !== "all" ||
                    dateWindowDays !== "all" ||
                    locationFilter ||
                    feedQuery) && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      title="Réinitialiser les filtres"
                      className="tb-btn-secondary px-2.5 py-2"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Stream of Publications */}
          {feedItems.length === 0 ? (
            <div className="tb-card p-10 text-center space-y-3">
              <Filter className="h-8 w-8 text-slate-400 mx-auto" />
              <p className="text-base font-medium text-slate-800 dark:text-slate-200">
                Aucune publication ne correspond à ces filtres dans vos domaines.
              </p>
              <p className="text-xs text-slate-500">
                Ajoutez d&apos;autres domaines d&apos;intérêt à gauche ou explorez librement
                tous les secteurs.
              </p>
              <div className="flex justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="tb-btn-secondary text-xs"
                >
                  Réinitialiser les filtres
                </button>
                <Link href="/domains" className="tb-btn-primary text-xs">
                  Explorer tous les domaines
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {feedItems.map((pub) => (
                <PublicationCard key={pub.id} publication={pub} />
              ))}
            </div>
          )}
        </div>

        {/* ===================================================================
            RIGHT SIDEBAR — Companies in Your Domains & Exploration Shortcuts
        =================================================================== */}
        <aside className="lg:col-span-3 space-y-5 lg:sticky lg:top-24">
          <div className="tb-card p-5">
            <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              <Building2 className="h-3.5 w-3.5 text-primary" />
              Entreprises de vos secteurs
            </h3>
            <div className="mt-3.5 space-y-3">
              {suggestedCompanies.map((comp) => (
                <Link
                  key={comp.id}
                  href={`/companies/${comp.slug}`}
                  className="block rounded-[10px] border border-slate-200/80 dark:border-slate-800 p-3 hover:border-primary transition-colors group"
                >
                  <p className="text-xs font-semibold text-slate-900 dark:text-white group-hover:text-primary">
                    {comp.name}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {comp.city} · {comp.sector}
                  </p>
                  <p className="mt-1.5 text-[11px] text-primary">
                    Voir enjeux & métiers →
                  </p>
                </Link>
              ))}
            </div>
          </div>

          <div className="tb-card p-5 space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              Accès rapides
            </h3>
            <Link
              href="/domains"
              className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-primary py-1"
            >
              <Compass className="h-4 w-4 text-primary" />
              Explorer un domaine hors préférences
            </Link>
            <Link
              href="/candidate/applications?tab=favorites"
              className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-primary py-1"
            >
              <Bookmark className="h-4 w-4 text-amber-500" />
              Mes publications enregistrées ({favoriteIds.length})
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
