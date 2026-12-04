"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  Edit3,
  ExternalLink,
  FileCheck2,
  PlusCircle,
  Power,
  Trash2,
} from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { TubelightTabBar } from "@/components/ui/tubelight-navbar";
import {
  cn,
  formatRelativeDateFr,
  PUBLICATION_TYPE_BADGE,
  PUBLICATION_TYPE_LABELS,
  VERIFICATION_STATUS_META,
} from "@/lib/utils";

export default function CompanyDashboardPage() {
  const {
    currentUser,
    currentCompany,
    publications,
    applications,
    registrations,
    getDomainById,
    savePublication,
    deletePublication,
    loginAsDemoRole,
  } = usePlatform();

  const [statusFilter, setStatusFilter] = useState<"active" | "expired">(
    "active"
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  if (!currentUser || currentUser.role !== "company" || !currentCompany) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="tb-card p-8 space-y-4">
          <Building2 className="h-10 w-10 text-emerald-600 mx-auto" />
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">
            Tableau de bord Entreprise
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Connectez-vous avec un compte entreprise pour gérer votre page, vos
            offres, vos formations/visites et vos candidatures.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => loginAsDemoRole("company")}
              className="tb-btn-primary text-sm"
            >
              Ouvrir l&apos;espace Entreprise Démo (VoltDrive)
            </button>
            <Link href="/login" className="tb-btn-secondary text-sm">
              Se connecter
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const myPubs = publications.filter((p) => p.company_id === currentCompany.id);
  const activePubs = myPubs.filter((p) => p.status === "published");
  const expiredOrDraftPubs = myPubs.filter((p) => p.status !== "published");
  const myApps = applications.filter((a) => a.company_id === currentCompany.id);
  const myRegs = registrations.filter(
    (r) => r.company_id === currentCompany.id
  );

  const displayedPubs =
    statusFilter === "active" ? activePubs : expiredOrDraftPubs;

  const togglePubExpiration = async (pubId: string) => {
    const target = myPubs.find((p) => p.id === pubId);
    if (!target) return;
    await savePublication({
      ...target,
      status: target.status === "published" ? "expired" : "published",
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs uppercase tracking-widest text-primary">
              Espace Entreprise · Pilotage
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium",
                VERIFICATION_STATUS_META[currentCompany.verification_status]
                  .badgeClass
              )}
            >
              {currentCompany.verification_status === "verified" && (
                <CheckCircle2 className="h-3.5 w-3.5" />
              )}
              {
                VERIFICATION_STATUS_META[currentCompany.verification_status]
                  .label
              }
            </span>
          </div>
          <h1 className="mt-1.5 text-3xl font-semibold text-slate-900 dark:text-white">
            {currentCompany.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Pilotez vos offres, vos formations/visites étudiants et vos
            candidatures reçues.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={`/companies/${currentCompany.slug}`}
            className="tb-btn-secondary text-xs sm:text-sm"
          >
            <ExternalLink className="h-4 w-4" />
            <span>Voir ma page publique</span>
          </Link>
          <Link
            href="/company/profile"
            className="tb-btn-secondary text-xs sm:text-sm"
          >
            <Edit3 className="h-4 w-4" />
            <span>Modifier page & enjeux</span>
          </Link>
          <Link
            href="/company/publications/new"
            className="tb-btn-primary text-xs sm:text-sm"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Créer une publication</span>
          </Link>
        </div>
      </div>

      {/* Live Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="tb-card p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
            Publications actives
          </p>
          <p className="mt-1 text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white">
            {activePubs.length}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            {expiredOrDraftPubs.length} expirée(s) / archivée(s)
          </p>
        </div>

        <Link
          href="/company/applications"
          className="tb-card tb-card-hover p-5 block"
        >
          <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
            Candidatures reçues
          </p>
          <p className="mt-1 text-2xl sm:text-3xl font-semibold text-primary">
            {myApps.length}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            Consulter les profils & CV →
          </p>
        </Link>

        <Link
          href="/company/applications?tab=registrations"
          className="tb-card tb-card-hover p-5 block"
        >
          <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
            Inscriptions Formations/Visites
          </p>
          <p className="mt-1 text-2xl sm:text-3xl font-semibold text-emerald-600 dark:text-emerald-400">
            {myRegs.length}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            Gérer les participants →
          </p>
        </Link>

        <div className="tb-card p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
            Étudiants abonnés
          </p>
          <p className="mt-1 text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white">
            {currentCompany.followers_count}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            Suivent vos publications
          </p>
        </div>
      </div>

      {/* Publications Management Table */}
      <section className="tb-card p-6 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Gestion de vos publications
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Chaque publication active est automatiquement diffusée dans le fil
              des candidats ayant choisi ses domaines associés.
            </p>
          </div>

          <TubelightTabBar
            layoutId="company-pubs-lamp"
            activeKey={statusFilter}
            onChange={setStatusFilter}
            items={[
              { key: "active", label: "Actives", count: activePubs.length },
              {
                key: "expired",
                label: "Expirées / Suspendues",
                count: expiredOrDraftPubs.length,
              },
            ]}
          />
        </div>

        {displayedPubs.length === 0 ? (
          <div className="rounded-[12px] bg-slate-50 dark:bg-slate-800/40 p-8 text-center space-y-3">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Aucune publication dans cet onglet.
            </p>
            <Link
              href="/company/publications/new"
              className="tb-btn-primary text-xs"
            >
              Publier une offre ou une activité étudiante
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {displayedPubs.map((pub) => {
              const appCount = myApps.filter(
                (a) => a.publication_id === pub.id
              ).length;
              const regCount = myRegs.filter(
                (r) => r.publication_id === pub.id
              ).length;

              return (
                <div
                  key={pub.id}
                  className="rounded-[12px] border border-slate-200 dark:border-slate-800 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          "rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium",
                          PUBLICATION_TYPE_BADGE[pub.publication_type]
                        )}
                      >
                        {PUBLICATION_TYPE_LABELS[pub.publication_type]}
                      </span>
                      <span className="text-xs text-slate-400">
                        Publiée {formatRelativeDateFr(pub.created_at)} ·{" "}
                        {pub.location}
                      </span>
                    </div>

                    <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                      {pub.title}
                    </h3>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {pub.domain_ids.map((dId) => {
                        const dom = getDomainById(dId);
                        if (!dom) return null;
                        return (
                          <span
                            key={dId}
                            className="inline-flex items-center gap-1 rounded-full bg-subtle px-2.5 py-0.5 text-[11px] text-slate-700 dark:text-slate-300"
                          >
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: dom.color_accent }}
                            />
                            {dom.name}
                          </span>
                        );
                      })}
                      <span className="ml-2 inline-flex items-center gap-1 text-xs font-medium text-primary">
                        <FileCheck2 className="h-3.5 w-3.5" />
                        {pub.publication_type === "offer" ||
                        pub.publication_type === "mini_project"
                          ? `${appCount} candidature(s)`
                          : `${regCount} inscrit(s)`}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Link
                      href={`/company/publications/new?edit=${pub.id}`}
                      className="tb-btn-secondary text-xs py-1.5 px-3"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Modifier</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => togglePubExpiration(pub.id)}
                      className="tb-btn-secondary text-xs py-1.5 px-3"
                    >
                      <Power className="h-3.5 w-3.5" />
                      <span>
                        {pub.status === "published" ? "Clôturer" : "Réactiver"}
                      </span>
                    </button>
                    {confirmDeleteId === pub.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            deletePublication(pub.id);
                            setConfirmDeleteId(null);
                          }}
                          className="tb-btn-primary px-2.5 py-1.5 text-xs"
                        >
                          Confirmer
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="text-xs text-slate-500 px-2 cursor-pointer"
                        >
                          Annuler
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(pub.id)}
                        aria-label="Supprimer la publication"
                        className="rounded-lg border border-border p-2 text-muted-foreground hover:text-foreground hover:border-primary/40 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
