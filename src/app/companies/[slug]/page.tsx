"use client";

import React, { use } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  Cpu,
  ExternalLink,
  Factory,
  Lightbulb,
  Mail,
  MapPin,
  Phone,
  Target,
  UserPlus,
  Users,
} from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { PublicationCard } from "@/components/cards/PublicationCard";
import { cn, VERIFICATION_STATUS_META } from "@/lib/utils";

export default function CompanyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const {
    getCompanyBySlug,
    getDomainById,
    publications,
    followedCompanyIds,
    toggleFollowCompany,
  } = usePlatform();

  const company = getCompanyBySlug(slug);

  if (!company) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">
          Entreprise introuvable
        </h1>
        <Link
          href="/companies"
          className="mt-4 inline-flex tb-btn-primary text-sm"
        >
          Retour à l&apos;annuaire entreprises
        </Link>
      </div>
    );
  }

  const isFollowing = followedCompanyIds.includes(company.id);
  const companyPubs = publications.filter(
    (p) => p.company_id === company.id && p.status === "published"
  );
  const companyOffers = companyPubs.filter(
    (p) => p.publication_type === "offer"
  );
  const companyActivities = companyPubs.filter(
    (p) => p.publication_type !== "offer"
  );

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <Link
        href="/companies"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-primary mb-6"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Toutes les entreprises</span>
      </Link>

      {/* Header Card (Section 4.1) */}
      <div className="tb-card p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="flex items-start gap-4 sm:gap-5">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[14px] bg-slate-900 dark:bg-primary text-primary-foreground text-white text-xl font-bold shadow-sm">
              {company.name
                .split(" ")
                .slice(0, 2)
                .map((w) => w[0])
                .join("")}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white">
                  {company.name}
                </h1>
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium",
                    VERIFICATION_STATUS_META[company.verification_status]
                      .badgeClass
                  )}
                >
                  {company.verification_status === "verified" && (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  )}
                  {VERIFICATION_STATUS_META[company.verification_status].label}
                </span>
              </div>

              <p className="mt-1.5 text-sm sm:text-base font-medium text-slate-700 dark:text-slate-200">
                {company.tagline}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-primary" />
                  {company.address || company.city}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-primary" />
                  {company.contact_email}
                </span>
                {company.contact_phone && (
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-primary" />
                    {company.contact_phone}
                  </span>
                )}
                {company.website_url && (
                  <a
                    href={company.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-primary hover:underline"
                  >
                    <span>Site web officiel</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>

              {/* Associated Domains */}
              <div className="mt-4 flex flex-wrap gap-2">
                {company.domain_ids.map((dId) => {
                  const dom = getDomainById(dId);
                  if (!dom) return null;
                  return (
                    <Link
                      key={dId}
                      href={`/domains/${dom.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-3 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-primary"
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: dom.color_accent }}
                      />
                      {dom.name}
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => toggleFollowCompany(company.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-[10px] px-4 py-2.5 text-sm font-medium transition-all cursor-pointer",
                isFollowing ? "tb-btn-secondary" : "tb-btn-primary"
              )}
            >
              <UserPlus className="h-4 w-4" />
              <span>
                {isFollowing
                  ? `Entreprise suivie (${company.followers_count})`
                  : `Suivre l'entreprise (${company.followers_count})`}
              </span>
            </button>
          </div>
        </div>

        {/* General Description */}
        <p className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          {company.description}
        </p>

        {/* Products, Activities, Technologies & Métiers */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-[12px] bg-subtle p-4 border border-slate-200/60 dark:border-slate-800">
            <h3 className="font-mono text-[11px] uppercase tracking-wider text-slate-500 mb-2.5">
              Produits & Services
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200">
              {company.products_services.map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-[12px] bg-subtle p-4 border border-slate-200/60 dark:border-slate-800">
            <h3 className="font-mono text-[11px] uppercase tracking-wider text-slate-500 mb-2.5">
              Activités principales
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200">
              {company.core_activities.map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-[12px] bg-subtle p-4 border border-slate-200/60 dark:border-slate-800">
            <h3 className="font-mono text-[11px] uppercase tracking-wider text-slate-500 mb-2.5 flex items-center gap-1.5">
              <Cpu className="h-3.5 w-3.5 text-primary" />
              Technologies utilisées
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {company.technologies_used.map((tech) => (
                <span
                  key={tech}
                  className="rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:text-slate-200"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-[12px] bg-subtle p-4 border border-slate-200/60 dark:border-slate-800">
            <h3 className="font-mono text-[11px] uppercase tracking-wider text-slate-500 mb-2.5 flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-emerald-600" />
              Métiers présents
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200">
              {company.job_roles_present.map((role) => (
                <li key={role}>• {role}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Media Gallery */}
        {company.media_gallery.length > 0 && (
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {company.media_gallery.map((media) => (
              <figure
                key={media.url}
                className="overflow-hidden rounded-[12px] border border-slate-200 dark:border-slate-800"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={media.url}
                  alt={media.title}
                  className="h-52 w-full object-cover"
                />
                <figcaption className="bg-slate-50 dark:bg-slate-900 px-3.5 py-2 text-xs text-slate-600 dark:text-slate-400">
                  {media.title}
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>

      {/* =====================================================================
          RUBRIQUE SPÉCIALE : « NOS ENJEUX ET NOS PROBLÉMATIQUES » (Section 4.1)
      ===================================================================== */}
      <section className="mt-8 tb-card p-6 sm:p-8 border-l-4 border-l-primary">
        <span className="font-mono text-xs uppercase tracking-widest text-primary">
          Comprendre la réalité du terrain
        </span>
        <h2 className="mt-1.5 text-2xl font-semibold text-slate-900 dark:text-white">
          Nos enjeux et nos problématiques
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Découvrez les défis réels rencontrés par nos équipes afin d&apos;orienter vos
          projets académiques, votre PFE ou votre montée en compétences :
        </p>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-[12px] border border-slate-200 dark:border-slate-800 p-5">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
              <Cpu className="h-4 w-4 text-primary" />
              Défis techniques rencontrés
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {company.technical_challenges || "Non renseigné."}
            </p>
          </div>

          <div className="rounded-[12px] border border-slate-200 dark:border-slate-800 p-5">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
              <Lightbulb className="h-4 w-4 text-amber-500" />
              Besoins en innovation
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {company.innovation_needs || "Non renseigné."}
            </p>
          </div>

          <div className="rounded-[12px] border border-slate-200 dark:border-slate-800 p-5">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
              <Factory className="h-4 w-4 text-emerald-600" />
              Problématiques industrielles & opérationnelles
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {company.industrial_problems || "Non renseigné."}
            </p>
          </div>

          <div className="rounded-[12px] border border-slate-200 dark:border-slate-800 p-5">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Users className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
              Difficultés en matière de recrutement
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {company.recruitment_difficulties || "Non renseigné."}
            </p>
          </div>
        </div>

        {company.sought_market_skills.length > 0 && (
          <div className="mt-5 rounded-[12px] bg-sky-50/70 dark:bg-primary/10 border border-sky-200/70 dark:border-primary/20 p-4">
            <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-foreground">
              <Target className="h-4 w-4" />
              Compétences prioritaires recherchées sur le marché du travail
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {company.sought_market_skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full bg-white dark:bg-slate-900 border border-border px-3 py-1 text-xs font-medium text-slate-800 dark:text-slate-200"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Company Offers */}
      <section className="mt-10">
        <div className="flex items-center gap-2 mb-4">
          <Briefcase className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            Nos offres et nos besoins ({companyOffers.length})
          </h2>
        </div>
        {companyOffers.length === 0 ? (
          <p className="tb-card p-6 text-sm text-slate-500">
            Aucune offre de recrutement active pour le moment.
          </p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {companyOffers.map((pub) => (
              <PublicationCard key={pub.id} publication={pub} />
            ))}
          </div>
        )}
      </section>

      {/* Company Student Trainings, Visits & Mini-Projects */}
      <section className="mt-10">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-4">
          Formations, visites, mini-projets et événements étudiants (
          {companyActivities.length})
        </h2>
        {companyActivities.length === 0 ? (
          <p className="tb-card p-6 text-sm text-slate-500">
            Aucune activité étudiante programmée actuellement.
          </p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {companyActivities.map((pub) => (
              <PublicationCard key={pub.id} publication={pub} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
