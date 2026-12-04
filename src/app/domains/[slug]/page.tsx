"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Code2,
  GraduationCap,
  MapPin,
  Wrench,
} from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { DomainIcon } from "@/components/ui/DomainIcon";
import { PublicationCard } from "@/components/cards/PublicationCard";
import { TubelightTabBar } from "@/components/ui/tubelight-navbar";

type TabKey =
  | "all"
  | "companies"
  | "offers"
  | "trainings"
  | "skills"
  | "mini_projects"
  | "visits_events";

export default function DomainDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { getDomainBySlug, companies, publications } = usePlatform();
  const [activeTab, setActiveTab] = useState<TabKey>("all");

  const domain = getDomainBySlug(slug);

  if (!domain) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">
          Domaine introuvable
        </h1>
        <Link href="/domains" className="mt-4 inline-flex tb-btn-primary text-sm">
          Retour aux domaines
        </Link>
      </div>
    );
  }

  // 1. Entreprises appartenant au domaine
  const domainCompanies = companies.filter(
    (c) =>
      c.verification_status === "verified" && c.domain_ids.includes(domain.id)
  );

  const domainPubs = publications.filter(
    (p) => p.status === "published" && p.domain_ids.includes(domain.id)
  );

  // 2. Offres de stage et d'emploi
  const domainOffers = domainPubs.filter((p) => p.publication_type === "offer");

  // 3. Formations proposées
  const domainTrainings = domainPubs.filter(
    (p) =>
      p.publication_type === "online_training" ||
      p.publication_type === "in_person_training"
  );

  // 4. Compétences recherchées sur le secteur (agrégées depuis les entreprises et offres)
  const aggregatedSkills = Array.from(
    new Set([
      ...domainCompanies.flatMap((c) => c.sought_market_skills),
      ...domainOffers.flatMap((o) => o.offer_details?.mandatory_skills ?? []),
      ...domainOffers.flatMap((o) => o.offer_details?.desirable_skills ?? []),
    ])
  );

  // 5. Défis et mini-projets
  const domainMiniProjects = domainPubs.filter(
    (p) => p.publication_type === "mini_project"
  );

  // 6. Visites et événements professionnels
  const domainVisitsEvents = domainPubs.filter(
    (p) =>
      p.publication_type === "company_visit" ||
      p.publication_type === "meetup" ||
      p.publication_type === "event"
  );

  const tabs: Array<{ key: TabKey; label: string; count: number }> = [
    { key: "all", label: "Vue d'ensemble", count: domainPubs.length },
    { key: "companies", label: "1. Entreprises", count: domainCompanies.length },
    { key: "offers", label: "2. Stages & Emplois", count: domainOffers.length },
    { key: "trainings", label: "3. Formations", count: domainTrainings.length },
    { key: "skills", label: "4. Compétences recherchées", count: aggregatedSkills.length },
    { key: "mini_projects", label: "5. Mini-projets", count: domainMiniProjects.length },
    { key: "visits_events", label: "6. Visites & Événements", count: domainVisitsEvents.length },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <Link
        href="/domains"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-primary dark:hover:text-primary mb-6"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Tous les domaines professionnels</span>
      </Link>

      {/* Sector Hero Banner */}
      <div className="tb-card p-6 sm:p-8 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute top-0 left-0 bottom-0 w-1.5"
          style={{ backgroundColor: domain.color_accent }}
        />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[12px] text-white shadow-sm"
              style={{ backgroundColor: domain.color_accent }}
            >
              <DomainIcon name={domain.icon_name} className="h-7 w-7" />
            </div>
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-slate-500 dark:text-slate-400">
                Secteur Professionnel
              </span>
              <h1 className="mt-1 text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white">
                {domain.name}
              </h1>
              <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-3xl">
                {domain.description}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="rounded-[12px] bg-subtle px-4 py-3 text-center">
              <p className="text-xl font-semibold text-slate-900 dark:text-white">
                {domainCompanies.length}
              </p>
              <p className="text-[11px] text-slate-500">Entreprises</p>
            </div>
            <div className="rounded-[12px] bg-subtle px-4 py-3 text-center">
              <p className="text-xl font-semibold text-slate-900 dark:text-white">
                {domainPubs.length}
              </p>
              <p className="text-[11px] text-slate-500">Publications</p>
            </div>
          </div>
        </div>

        {/* 6-Part Filter Tabs (Tubelight Navbar Design) */}
        <div className="mt-7 pt-5 border-t border-border overflow-x-auto pb-1">
          <TubelightTabBar
            layoutId="domain-detail-lamp"
            activeKey={activeTab}
            onChange={setActiveTab}
            items={tabs}
          />
        </div>
      </div>

      {/* =====================================================================
          1. ENTREPRISES DU DOMAINE
      ===================================================================== */}
      {(activeTab === "all" || activeTab === "companies") && (
        <section className="mt-10">
          <div className="flex items-center gap-2 mb-4">
            <Building2 className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Entreprises actives dans ce domaine
            </h2>
          </div>
          {domainCompanies.length === 0 ? (
            <p className="tb-card p-6 text-sm text-slate-500">
              Aucune entreprise référencée dans ce domaine pour l&apos;instant.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {domainCompanies.map((comp) => (
                <Link
                  key={comp.id}
                  href={`/companies/${comp.slug}`}
                  className="tb-card tb-card-hover p-5 flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-10 w-10 items-center justify-center rounded-[10px] liquid-glass text-primary font-semibold text-sm">
                          {comp.name
                            .split(" ")
                            .slice(0, 2)
                            .map((w) => w[0])
                            .join("")}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h3 className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-primary">
                              {comp.name}
                            </h3>
                            <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                          </div>
                          <p className="text-xs text-slate-500 inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {comp.city}
                          </p>
                        </div>
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-primary" />
                    </div>
                    <p className="mt-3 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                      {comp.tagline}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-1.5">
                    {comp.technologies_used.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md bg-subtle px-2 py-0.5 text-[11px] text-slate-600 dark:text-slate-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {/* =====================================================================
          4. COMPÉTENCES RECHERCHÉES SUR LE MARCHÉ DU SECTEUR
      ===================================================================== */}
      {(activeTab === "all" || activeTab === "skills") &&
        aggregatedSkills.length > 0 && (
          <section className="mt-10">
            <div className="tb-card p-6">
              <div className="flex items-center gap-2">
                <Wrench className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  Compétences les plus recherchées en {domain.name}
                </h2>
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Identifiées directement dans les fiches entreprises et les offres
                publiées dans ce secteur :
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {aggregatedSkills.map((skill) => (
                  <Link
                    key={skill}
                    href={`/offers?skill=${encodeURIComponent(skill)}`}
                    className="rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-3.5 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-200 hover:border-primary hover:text-primary transition-colors"
                  >
                    {skill}
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

      {/* =====================================================================
          2. OFFRES DE STAGE ET D'EMPLOI
      ===================================================================== */}
      {(activeTab === "all" || activeTab === "offers") && (
        <section className="mt-10">
          <div className="flex items-center gap-2 mb-4">
            <Briefcase className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Offres de stages, PFE et emplois ({domainOffers.length})
            </h2>
          </div>
          {domainOffers.length === 0 ? (
            <p className="tb-card p-6 text-sm text-slate-500">
              Aucune offre publiée actuellement dans ce secteur.
            </p>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {domainOffers.map((pub) => (
                <PublicationCard key={pub.id} publication={pub} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* =====================================================================
          3. FORMATIONS PROPOSÉES
      ===================================================================== */}
      {(activeTab === "all" || activeTab === "trainings") && (
        <section className="mt-10">
          <div className="flex items-center gap-2 mb-4">
            <GraduationCap className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Formations techniques en ligne & présentiel ({domainTrainings.length})
            </h2>
          </div>
          {domainTrainings.length === 0 ? (
            <p className="tb-card p-6 text-sm text-slate-500">
              Aucune formation programmée pour le moment dans ce domaine.
            </p>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {domainTrainings.map((pub) => (
                <PublicationCard key={pub.id} publication={pub} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* =====================================================================
          5. DÉFIS ET MINI-PROJETS
      ===================================================================== */}
      {(activeTab === "all" || activeTab === "mini_projects") && (
        <section className="mt-10">
          <div className="flex items-center gap-2 mb-4">
            <Code2 className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Défis pratiques et mini-projets débutants ({domainMiniProjects.length})
            </h2>
          </div>
          {domainMiniProjects.length === 0 ? (
            <p className="tb-card p-6 text-sm text-slate-500">
              Aucun mini-projet indépendant publié pour ce domaine actuellement.
            </p>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {domainMiniProjects.map((pub) => (
                <PublicationCard key={pub.id} publication={pub} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* =====================================================================
          6. VISITES D'ENTREPRISES ET ÉVÉNEMENTS PROFESSIONNELS
      ===================================================================== */}
      {(activeTab === "all" || activeTab === "visits_events") && (
        <section className="mt-10">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Visites d&apos;usines, rencontres ingénieurs & conférences (
              {domainVisitsEvents.length})
            </h2>
          </div>
          {domainVisitsEvents.length === 0 ? (
            <p className="tb-card p-6 text-sm text-slate-500">
              Aucune visite ou rencontre planifiée actuellement.
            </p>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {domainVisitsEvents.map((pub) => (
                <PublicationCard key={pub.id} publication={pub} />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
