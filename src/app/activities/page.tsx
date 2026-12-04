"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { PublicationCard } from "@/components/cards/PublicationCard";
import { TubelightTabBar } from "@/components/ui/tubelight-navbar";
import type { PublicationType } from "@/lib/types";
import { matchesSearchQuery } from "@/lib/utils";

const CATEGORY_TABS: Array<{ key: PublicationType | "all"; label: string }> = [
  { key: "all", label: "Toutes" },
  { key: "online_training", label: "En ligne" },
  { key: "in_person_training", label: "Présentiel" },
  { key: "company_visit", label: "Visites usines" },
  { key: "meetup", label: "Rencontres" },
  { key: "event", label: "Événements" },
  { key: "mini_project", label: "Mini-projets" },
];

function ActivitiesDirectoryContent() {
  const searchParams = useSearchParams();
  const initialDomain = searchParams.get("domain") ?? "all";
  const initialQuery = searchParams.get("q") ?? "";
  const initialCity = searchParams.get("city") ?? "";

  const { publications, domains, companies } = usePlatform();
  const [category, setCategory] = useState<PublicationType | "all">("all");
  const [domainId, setDomainId] = useState(initialDomain);
  const [query, setQuery] = useState(
    [initialQuery, initialCity].filter(Boolean).join(" ")
  );

  const items = publications.filter((p) => {
    if (p.status !== "published" || p.publication_type === "offer") return false;
    if (category !== "all" && p.publication_type !== category) return false;
    if (domainId !== "all" && !p.domain_ids.includes(domainId)) return false;
    if (query.trim()) {
      const comp = companies.find((c) => c.id === p.company_id);
      const pubDomainNames = p.domain_ids.map(
        (dId) => domains.find((d) => d.id === dId)?.name
      );
      if (
        !matchesSearchQuery(
          [
            p.title,
            p.short_description,
            p.full_description,
            p.location,
            comp?.name,
            ...pubDomainNames,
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
        <span className="font-mono text-xs uppercase tracking-[0.2em] text-primary">
          Espace Formations & Immersion
        </span>
        <h1 className="mt-2 text-3xl sm:text-4xl font-medium tracking-tight text-foreground">
          Formations, visites d&apos;entreprises, mini-projets & événements
        </h1>
        <p className="mt-2 text-foreground/70 max-w-3xl">
          Développez vos compétences techniques et découvrez les chaînes de
          production, laboratoires et équipes d&apos;ingénierie dès vos années
          d&apos;études.
        </p>
      </div>

      {/* Category Tubelight NavBar */}
      <div className="mt-7 overflow-x-auto pb-1">
        <TubelightTabBar
          layoutId="activities-cat-lamp"
          activeKey={category}
          onChange={setCategory}
          items={CATEGORY_TABS}
        />
      </div>

      {/* Search & Domain Filter */}
      <div className="mt-5 tb-card p-4 grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un atelier, une usine, une technologie..."
            className="tb-input pl-10 text-sm"
          />
        </div>
        <select
          value={domainId}
          onChange={(e) => setDomainId(e.target.value)}
          className="tb-input text-sm"
        >
          <option value="all">Tous les domaines professionnels</option>
          {domains.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
      </div>

      {items.length === 0 ? (
        <div className="mt-8 tb-card p-10 text-center text-sm text-muted-foreground">
          Aucune activité trouvée avec ces filtres.
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {items.map((pub) => (
            <PublicationCard key={pub.id} publication={pub} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ActivitiesDirectoryPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-sm text-muted-foreground">
          Chargement des activités...
        </div>
      }
    >
      <ActivitiesDirectoryContent />
    </Suspense>
  );
}
