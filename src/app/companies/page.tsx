"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  MapPin,
  Search,
  Users,
} from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { calmDomainColor, matchesSearchQuery } from "@/lib/utils";
import {
  Card3DList,
  type CardData,
  type ThemeType,
} from "@/components/ui/animated-3d-card";

const COMPANY_THEMES: readonly ThemeType[] = [
  "primary",
  "info",
  "secondary",
  "accent",
];

export default function CompaniesDirectoryPage() {
  const { companies, domains, getDomainById } = usePlatform();
  const [selectedDomain, setSelectedDomain] = useState("all");
  const [cityFilter, setCityFilter] = useState("");
  const [query, setQuery] = useState("");

  const visibleCompanies = companies.filter((c) => {
    if (c.verification_status !== "verified") return false;
    if (selectedDomain !== "all" && !c.domain_ids.includes(selectedDomain)) {
      return false;
    }
    if (cityFilter.trim() && !matchesSearchQuery(c.city, cityFilter)) {
      return false;
    }
    if (query.trim()) {
      const compDomains = c.domain_ids.map((id) => getDomainById(id)?.name);
      if (
        !matchesSearchQuery(
          [
            c.name,
            c.tagline,
            c.sector,
            c.city,
            c.description,
            c.technical_challenges,
            ...compDomains,
            ...c.technologies_used,
            ...c.sought_market_skills,
          ],
          query
        )
      ) {
        return false;
      }
    }
    return true;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div>
        <span className="font-mono text-xs uppercase tracking-widest text-primary">
          Écosystème industriel & technologique
        </span>
        <h1 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-foreground">
          Découvrir les entreprises partenaires
        </h1>
        <p className="mt-2 text-foreground/75 max-w-2xl">
          Consultez les activités, technologies, métiers présents et surtout la
          rubrique « Nos enjeux et nos problématiques » de chaque entreprise.
        </p>
      </div>

      {/* Filters */}
      <div className="mt-8 tb-card p-4 sm:p-5 grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Nom, technologie, compétence..."
            className="tb-input pl-10"
          />
        </div>
        <select
          value={selectedDomain}
          onChange={(e) => setSelectedDomain(e.target.value)}
          className="tb-input"
        >
          <option value="all">Tous les domaines professionnels</option>
          {domains.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
        <input
          type="text"
          value={cityFilter}
          onChange={(e) => setCityFilter(e.target.value)}
          placeholder="Filtrer par ville (Lyon, Paris, Nantes...)"
          className="tb-input"
        />
      </div>

      {/* 3D Animated Grid */}
      {visibleCompanies.length === 0 ? (
        <div className="mt-8 tb-card p-10 text-center">
          <p className="text-sm text-muted-foreground">
            Aucune entreprise vérifiée ne correspond aux filtres sélectionnés.
          </p>
        </div>
      ) : (
        <div className="mt-8">
          <Card3DList
            columns={3}
            gap="md"
            size="md"
            variant="premium"
            cards={visibleCompanies.map((comp, idx): CardData => ({
              id: comp.id,
              title: comp.name,
              description: comp.description,
              theme: COMPANY_THEMES[idx % COMPANY_THEMES.length],
              href: `/companies/${comp.slug}`,
              ctaLabel: "Voir présentation, enjeux & offres",
              icon: (
                <span className="font-mono text-xs font-bold tracking-tight">
                  {comp.name
                    .split(" ")
                    .slice(0, 2)
                    .map((w) => w[0])
                    .join("")}
                </span>
              ),
              badge: (
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-white/95">
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 px-2 py-0.5">
                    <CheckCircle2 className="h-3 w-3 text-[#6FD3C9]" />
                    <span>Vérifiée</span>
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 px-2 py-0.5">
                    <MapPin className="h-3 w-3" />
                    {comp.city}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 px-2 py-0.5">
                    <Users className="h-3 w-3" />
                    {comp.followers_count}
                  </span>
                </div>
              ),
              footer: (
                <div className="flex flex-wrap gap-1.5">
                  {comp.domain_ids.slice(0, 3).map((dId) => {
                    const dom = getDomainById(dId);
                    if (!dom) return null;
                    return (
                      <span
                        key={dId}
                        className="inline-flex items-center gap-1 rounded-full bg-white/12 border border-white/20 px-2 py-0.5 text-[11px] text-white/90"
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: calmDomainColor(dom.color_accent) }}
                        />
                        {dom.name}
                      </span>
                    );
                  })}
                </div>
              ),
            }))}
          />
        </div>
      )}
    </div>
  );
}
