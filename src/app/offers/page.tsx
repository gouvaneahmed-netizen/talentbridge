"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Filter, RotateCcw, Search } from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { PublicationCard } from "@/components/cards/PublicationCard";
import type { OpportunityType, StudyLevel } from "@/lib/types";
import { matchesSearchQuery, OPPORTUNITY_TYPE_LABELS } from "@/lib/utils";

const STUDY_LEVELS: StudyLevel[] = [
  "3e année",
  "4e année",
  "5e année",
  "Master / Ingénieur",
  "Jeune diplômé",
  "Professionnel",
];

function OffersSearchContent() {
  const searchParams = useSearchParams();
  const initialSkill = searchParams.get("skill") ?? searchParams.get("q") ?? "";
  const initialDomain = searchParams.get("domain") ?? "all";
  const initialCity = searchParams.get("city") ?? "";

  const { publications, domains, companies } = usePlatform();

  const [domainId, setDomainId] = useState(initialDomain);
  const [companyId, setCompanyId] = useState("all");
  const [opportunityType, setOpportunityType] = useState<
    OpportunityType | "all"
  >("all");
  const [studyLevel, setStudyLevel] = useState<StudyLevel | "all">("all");
  const [specialty, setSpecialty] = useState("");
  const [location, setLocation] = useState(initialCity);
  const [skillQuery, setSkillQuery] = useState(initialSkill);

  const verifiedCompanies = companies.filter(
    (c) => c.verification_status === "verified"
  );

  const filteredOffers = publications.filter((pub) => {
    if (pub.status !== "published" || pub.publication_type !== "offer") {
      return false;
    }
    if (domainId !== "all" && !pub.domain_ids.includes(domainId)) return false;
    if (companyId !== "all" && pub.company_id !== companyId) return false;
    if (
      opportunityType !== "all" &&
      pub.offer_details?.opportunity_type !== opportunityType
    ) {
      return false;
    }
    if (
      studyLevel !== "all" &&
      pub.target_study_levels.length > 0 &&
      !pub.target_study_levels.includes(studyLevel)
    ) {
      return false;
    }
    const pubCompany = companies.find((c) => c.id === pub.company_id);
    const pubDomainNames = pub.domain_ids.map(
      (dId) => domains.find((d) => d.id === dId)?.name
    );

    if (
      specialty.trim() &&
      !matchesSearchQuery(
        [...pub.target_specialties, pub.title, ...pubDomainNames],
        specialty
      )
    ) {
      return false;
    }
    if (location.trim() && !matchesSearchQuery(pub.location, location)) {
      return false;
    }
    if (skillQuery.trim()) {
      const matchSkillOrTopic = matchesSearchQuery(
        [
          pub.title,
          pub.short_description,
          pub.full_description,
          pub.location,
          pubCompany?.name,
          ...pubDomainNames,
          ...pub.target_specialties,
          ...(pub.offer_details?.mandatory_skills ?? []),
          ...(pub.offer_details?.desirable_skills ?? []),
          ...(pub.offer_details?.post_hire_skills ?? []),
          ...(pub.offer_details?.software_and_tools ?? []),
        ],
        skillQuery
      );
      if (!matchSkillOrTopic) return false;
    }
    return true;
  });

  const resetFilters = () => {
    setDomainId("all");
    setCompanyId("all");
    setOpportunityType("all");
    setStudyLevel("all");
    setSpecialty("");
    setLocation("");
    setSkillQuery("");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div>
        <span className="font-mono text-xs uppercase tracking-widest text-primary">
          Recherche multicritères · Stages, PFE & Emplois
        </span>
        <h1 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-white">
          Rechercher des stages, PFE et emplois
        </h1>
        <p className="mt-2 text-slate-600 dark:text-slate-300 max-w-2xl">
          Chaque fiche détaille les compétences obligatoires, souhaitables et
          celles pouvant être acquises après recrutement, ainsi que les
          mini-projets et formations recommandées.
        </p>
      </div>

      {/* 7-Filter Panel */}
      <div className="mt-8 tb-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            <Filter className="h-3.5 w-3.5 text-primary" />
            Filtres de recherche ({filteredOffers.length} offres trouvées)
          </span>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-primary cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Réinitialiser
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <select
            value={domainId}
            onChange={(e) => setDomainId(e.target.value)}
            className="tb-input text-sm"
          >
            <option value="all">Tous les domaines</option>
            {domains.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            value={companyId}
            onChange={(e) => setCompanyId(e.target.value)}
            className="tb-input text-sm"
          >
            <option value="all">Toutes les entreprises</option>
            {verifiedCompanies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={opportunityType}
            onChange={(e) =>
              setOpportunityType(e.target.value as OpportunityType | "all")
            }
            className="tb-input text-sm"
          >
            <option value="all">Tous types d&apos;opportunités</option>
            {Object.entries(OPPORTUNITY_TYPE_LABELS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>

          <select
            value={studyLevel}
            onChange={(e) =>
              setStudyLevel(e.target.value as StudyLevel | "all")
            }
            className="tb-input text-sm"
          >
            <option value="all">Tous niveaux d&apos;études</option>
            {STUDY_LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
            placeholder="Spécialité (ex : Électromécanique, BIM...)"
            className="tb-input text-sm"
          />

          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Localisation (Lyon, Nantes, Paris...)"
            className="tb-input text-sm"
          />

          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={skillQuery}
              onChange={(e) => setSkillQuery(e.target.value)}
              placeholder="Compétence recherchée (ex : STM32, TIA Portal, PostgreSQL, Revit...)"
              className="tb-input pl-10 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Results */}
      {filteredOffers.length === 0 ? (
        <div className="mt-8 tb-card p-10 text-center">
          <p className="text-base font-medium text-slate-800 dark:text-slate-200">
            Aucune offre ne correspond exactement à ces critères.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 tb-btn-secondary text-sm"
          >
            Afficher toutes les offres
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredOffers.map((pub) => (
            <PublicationCard key={pub.id} publication={pub} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function OffersPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-sm text-slate-500">
          Chargement des offres...
        </div>
      }
    >
      <OffersSearchContent />
    </Suspense>
  );
}
