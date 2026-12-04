"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bell,
  Bookmark,
  Building2,
  CalendarCheck2,
  FileCheck2,
} from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { PublicationCard } from "@/components/cards/PublicationCard";
import { TubelightTabBar } from "@/components/ui/tubelight-navbar";
import {
  APPLICATION_STATUS_META,
  cn,
  formatRelativeDateFr,
  REGISTRATION_STATUS_META,
} from "@/lib/utils";

type TrackerTab =
  | "applications"
  | "registrations"
  | "favorites"
  | "companies"
  | "notifications";

export default function CandidateApplicationsTrackerPage() {
  const {
    currentUser,
    applications,
    registrations,
    publications,
    companies,
    favoriteIds,
    followedCompanyIds,
    notifications,
    getCompanyById,
    loginAsDemoRole,
  } = usePlatform();

  const [tab, setTab] = useState<TrackerTab>("applications");

  if (!currentUser || currentUser.role !== "candidate") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="tb-card p-8 space-y-4">
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">
            Suivi des candidatures et inscriptions
          </h1>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => loginAsDemoRole("candidate")}
              className="tb-btn-primary text-sm"
            >
              Ouvrir l&apos;espace Candidat Démo
            </button>
            <Link href="/login" className="tb-btn-secondary text-sm">
              Se connecter
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const myApps = applications.filter((a) => a.candidate_id === currentUser.id);
  const myRegs = registrations.filter((r) => r.candidate_id === currentUser.id);
  const favPubs = publications.filter((p) => favoriteIds.includes(p.id));
  const followedComps = companies.filter((c) =>
    followedCompanyIds.includes(c.id)
  );

  const acceptedOrReviewCount = myApps.filter(
    (a) => a.status === "accepted" || a.status === "in_review"
  ).length;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <span className="font-mono text-xs uppercase tracking-widest text-primary">
          Espace Personnel Candidat · Suivi des démarches
        </span>
        <h1 className="mt-1 text-3xl font-semibold text-slate-900 dark:text-white">
          Suivi de mes candidatures, formations, visites et favoris
        </h1>
      </div>

      {/* Live Metrics Header (Blueprint Vol 3 Ch.8) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="tb-card p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
            Candidatures envoyées
          </p>
          <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-white">
            {myApps.length}
          </p>
          <p className="text-xs text-emerald-600 mt-0.5">
            {acceptedOrReviewCount} en étude / acceptée(s)
          </p>
        </div>
        <div className="tb-card p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
            Formations & Visites
          </p>
          <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-white">
            {myRegs.length}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">Inscriptions suivies</p>
        </div>
        <div className="tb-card p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
            Publications enregistrées
          </p>
          <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-white">
            {favPubs.length}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">Dans vos favoris</p>
        </div>
        <div className="tb-card p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
            Entreprises suivies
          </p>
          <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-white">
            {followedComps.length}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">Abonnements actifs</p>
        </div>
      </div>

      {/* Tabs (Tubelight Navbar Design) */}
      <div className="overflow-x-auto pb-1">
        <TubelightTabBar
          layoutId="candidate-tracker-lamp"
          activeKey={tab}
          onChange={setTab}
          items={[
            {
              key: "applications",
              label: "Candidatures",
              count: myApps.length,
              icon: FileCheck2,
            },
            {
              key: "registrations",
              label: "Formations & Visites",
              count: myRegs.length,
              icon: CalendarCheck2,
            },
            {
              key: "favorites",
              label: "Favoris",
              count: favPubs.length,
              icon: Bookmark,
            },
            {
              key: "companies",
              label: "Entreprises suivies",
              count: followedComps.length,
              icon: Building2,
            },
            {
              key: "notifications",
              label: "Notifications",
              count: notifications.length,
              icon: Bell,
            },
          ]}
        />
      </div>

      {/* Tab Content */}
      {tab === "applications" && (
        <div className="space-y-4">
          {myApps.length === 0 ? (
            <div className="tb-card p-8 text-center text-sm text-slate-500">
              Vous n&apos;avez pas encore postulé à une offre ou un mini-projet.
            </div>
          ) : (
            myApps.map((app) => {
              const pub = publications.find((p) => p.id === app.publication_id);
              const comp = getCompanyById(app.company_id);
              return (
                <div
                  key={app.id}
                  className="tb-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          "rounded-full border px-2.5 py-0.5 text-xs font-medium",
                          APPLICATION_STATUS_META[app.status].badgeClass
                        )}
                      >
                        {APPLICATION_STATUS_META[app.status].label}
                      </span>
                      <span className="text-xs text-slate-400">
                        Envoyée {formatRelativeDateFr(app.created_at)}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                      {pub ? (
                        <Link
                          href={
                            pub.publication_type === "offer"
                              ? `/offers/${pub.id}`
                              : `/activities/${pub.id}`
                          }
                          className="hover:text-primary"
                        >
                          {pub.title}
                        </Link>
                      ) : (
                        "Opportunité"
                      )}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {comp?.name} · {pub?.location}
                    </p>
                    {app.company_feedback && (
                      <p className="mt-2 rounded-lg bg-sky-50/70 dark:bg-primary/10 p-2.5 text-xs text-slate-700 dark:text-slate-200">
                        <strong>Retour de l&apos;entreprise :</strong>{" "}
                        {app.company_feedback}
                      </p>
                    )}
                  </div>
                  {pub && (
                    <Link
                      href={
                        pub.publication_type === "offer"
                          ? `/offers/${pub.id}`
                          : `/activities/${pub.id}`
                      }
                      className="tb-btn-secondary text-xs shrink-0"
                    >
                      Consulter la fiche
                    </Link>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === "registrations" && (
        <div className="space-y-4">
          {myRegs.length === 0 ? (
            <div className="tb-card p-8 text-center text-sm text-slate-500">
              Aucune inscription à une formation, visite d&apos;entreprise ou événement.
            </div>
          ) : (
            myRegs.map((reg) => {
              const pub = publications.find((p) => p.id === reg.publication_id);
              const comp = getCompanyById(reg.company_id);
              return (
                <div
                  key={reg.id}
                  className="tb-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "rounded-full border px-2.5 py-0.5 text-xs font-medium",
                          REGISTRATION_STATUS_META[reg.status].badgeClass
                        )}
                      >
                        {REGISTRATION_STATUS_META[reg.status].label}
                      </span>
                      <span className="text-xs text-slate-400">
                        {formatRelativeDateFr(reg.created_at)}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                      {pub?.title ?? "Activité étudiante"}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      Organisé par {comp?.name} ·{" "}
                      {pub?.activity_details?.venue_or_online_link}
                    </p>
                  </div>
                  {pub && (
                    <Link
                      href={`/activities/${pub.id}`}
                      className="tb-btn-secondary text-xs shrink-0"
                    >
                      Détails de l&apos;activité
                    </Link>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === "favorites" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {favPubs.length === 0 ? (
            <div className="lg:col-span-2 tb-card p-8 text-center text-sm text-slate-500">
              Aucune publication enregistrée dans vos favoris.
            </div>
          ) : (
            favPubs.map((pub) => (
              <PublicationCard key={pub.id} publication={pub} />
            ))
          )}
        </div>
      )}

      {tab === "companies" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {followedComps.length === 0 ? (
            <div className="lg:col-span-3 tb-card p-8 text-center text-sm text-slate-500">
              Vous ne suivez aucune entreprise pour l&apos;instant.
            </div>
          ) : (
            followedComps.map((comp) => (
              <Link
                key={comp.id}
                href={`/companies/${comp.slug}`}
                className="tb-card tb-card-hover p-5 block"
              >
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  {comp.name}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {comp.city} · {comp.sector}
                </p>
                <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                  {comp.tagline}
                </p>
              </Link>
            ))
          )}
        </div>
      )}

      {tab === "notifications" && (
        <div className="space-y-3">
          {notifications.length === 0 ? (
            <div className="tb-card p-8 text-center text-sm text-slate-500">
              Aucune notification enregistrée.
            </div>
          ) : (
            notifications.map((n) => (
              <div key={n.id} className="tb-card p-4 flex justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {n.title}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    {n.message}
                  </p>
                </div>
                <span className="text-xs text-slate-400 shrink-0">
                  {formatRelativeDateFr(n.created_at)}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
