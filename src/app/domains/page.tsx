"use client";

import React, { useState } from "react";
import { Building2, FileText, Search } from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { DomainIcon } from "@/components/ui/DomainIcon";
import { Card3DList, type CardData } from "@/components/ui/animated-3d-card";
import { matchesSearchQuery } from "@/lib/utils";

export default function ExploreDomainsPage() {
  const { domains, companies, publications } = usePlatform();
  const [query, setQuery] = useState("");

  const verifiedCompanies = companies.filter(
    (c) => c.verification_status === "verified"
  );
  const activePubs = publications.filter((p) => p.status === "published");

  const filteredDomains = domains.filter((d) =>
    matchesSearchQuery([d.name, d.description, d.slug], query)
  );

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-primary">
            Structure principale de découverte
          </span>
          <h1 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-foreground">
            Explorer les domaines
          </h1>
          <p className="mt-2 text-base text-foreground/75 max-w-2xl">
            Découvrez librement chaque secteur professionnel — même en dehors des
            domaines sélectionnés lors de votre inscription — pour explorer ses
            entreprises, compétences recherchées, offres, formations et visites.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrer un secteur..."
            className="tb-input pl-10"
          />
        </div>
      </div>

      {filteredDomains.length === 0 ? (
        <div className="mt-10 tb-card p-10 text-center">
          <p className="text-sm text-muted-foreground">
            Aucun domaine ne correspond à « {query} ».
          </p>
        </div>
      ) : (
        <div className="mt-10">
          <Card3DList
            columns={3}
            gap="md"
            size="md"
            variant="premium"
            cards={filteredDomains.map((domain): CardData => {
              const domCompanies = verifiedCompanies.filter((c) =>
                c.domain_ids.includes(domain.id)
              );
              const domPubs = activePubs.filter((p) =>
                p.domain_ids.includes(domain.id)
              );

              return {
                id: domain.id,
                title: domain.name,
                description: domain.description,
                image: domain.image_url,
                theme: "primary",
                href: `/domains/${domain.slug}`,
                ctaLabel: "Découvrir le domaine",
                icon: <DomainIcon name={domain.icon_name} className="h-5 w-5" />,
                badge: (
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-white/95">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 px-2.5 py-1">
                      <Building2 className="h-3 w-3" />
                      {domCompanies.length} entr.
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 px-2.5 py-1">
                      <FileText className="h-3 w-3" />
                      {domPubs.length} pub.
                    </span>
                  </div>
                ),
              };
            })}
          />
        </div>
      )}
    </div>
  );
}
