"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  GraduationCap,
  UserCircle2,
  XCircle,
} from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { TubelightTabBar } from "@/components/ui/tubelight-navbar";
import {
  APPLICATION_STATUS_META,
  cn,
  formatRelativeDateFr,
  REGISTRATION_STATUS_META,
} from "@/lib/utils";

export default function CompanyApplicationsManagerPage() {
  const {
    currentUser,
    currentCompany,
    applications,
    registrations,
    publications,
    getCandidateById,
    updateApplicationStatus,
    updateRegistrationStatus,
    openSignedCv,
    loginAsDemoRole,
  } = usePlatform();

  const [tab, setTab] = useState<"applications" | "registrations">(
    "applications"
  );
  const [feedbackDrafts, setFeedbackDrafts] = useState<Record<string, string>>(
    {}
  );

  if (!currentUser || !currentCompany) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="tb-card p-8 space-y-4">
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">
            Gestion des candidatures & participants
          </h1>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => loginAsDemoRole("company")}
              className="tb-btn-primary text-sm"
            >
              Ouvrir la démo Entreprise (VoltDrive)
            </button>
            <Link href="/login" className="tb-btn-secondary text-sm">
              Se connecter
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const companyApps = applications.filter(
    (a) => a.company_id === currentCompany.id
  );
  const companyRegs = registrations.filter(
    (r) => r.company_id === currentCompany.id
  );

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div>
        <Link
          href="/company/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-primary mb-2"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Tableau de bord {currentCompany.name}</span>
        </Link>
        <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white">
          Candidatures reçues & Inscriptions aux activités
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Chaque changement de statut notifie automatiquement le candidat dans
          son espace personnel.
        </p>
      </div>

      {/* Tabs (Tubelight Navbar Design) */}
      <div className="overflow-x-auto pb-1">
        <TubelightTabBar
          layoutId="company-apps-lamp"
          activeKey={tab}
          onChange={setTab}
          items={[
            {
              key: "applications",
              label: "Candidatures Offres & Mini-projets",
              count: companyApps.length,
              icon: Briefcase,
            },
            {
              key: "registrations",
              label: "Participants Formations & Visites",
              count: companyRegs.length,
              icon: GraduationCap,
            },
          ]}
        />
      </div>

      {tab === "applications" ? (
        <div className="space-y-4">
          {companyApps.length === 0 ? (
            <div className="tb-card p-8 text-center text-sm text-slate-500">
              Aucune candidature reçue pour le moment.
            </div>
          ) : (
            companyApps.map((app) => {
              const cand = getCandidateById(app.candidate_id);
              const pub = publications.find((p) => p.id === app.publication_id);
              return (
                <div key={app.id} className="tb-card p-6 space-y-4">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div>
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
                          Reçue {formatRelativeDateFr(app.created_at)}
                        </span>
                      </div>
                      <h2 className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">
                        {cand
                          ? `${cand.first_name} ${cand.last_name}`
                          : "Candidat"}
                      </h2>
                      {cand && (
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          {cand.institution} · {cand.degree_specialty} (
                          {cand.study_level}) · {cand.city}
                        </p>
                      )}
                      <p className="mt-1 text-xs font-medium text-primary">
                        Publication : {pub?.title}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {cand && (
                        <Link
                          href={`/candidates/${cand.id}`}
                          className="tb-btn-secondary text-xs py-2"
                        >
                          <UserCircle2 className="h-4 w-4 text-primary" />
                          <span>Profil & Portfolio</span>
                        </Link>
                      )}
                      {(app.cv_storage_path || cand?.cv_storage_path) && (
                        <button
                          type="button"
                          onClick={() =>
                            openSignedCv(
                              app.cv_storage_path ?? cand?.cv_storage_path,
                              app.cv_file_name ?? cand?.cv_file_name
                            )
                          }
                          className="tb-btn-secondary text-xs py-2"
                        >
                          <Download className="h-4 w-4 text-emerald-600" />
                          <span>CV PDF</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="rounded-[10px] bg-subtle p-3.5 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                    <strong>Motivation :</strong> {app.cover_message}
                  </p>

                  {app.deliverable_url && (
                    <a
                      href={app.deliverable_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline"
                    >
                      <span>Consulter le livrable Mini-Projet soumis</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <input
                      type="text"
                      value={
                        feedbackDrafts[app.id] ?? app.company_feedback ?? ""
                      }
                      onChange={(e) =>
                        setFeedbackDrafts((prev) => ({
                          ...prev,
                          [app.id]: e.target.value,
                        }))
                      }
                      placeholder="Ajouter une note / retour au candidat (facultatif)..."
                      className="tb-input text-xs sm:max-w-md"
                    />

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          updateApplicationStatus(
                            app.id,
                            "in_review",
                            feedbackDrafts[app.id]
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-700 dark:text-amber-300 cursor-pointer"
                      >
                        <Clock className="h-3.5 w-3.5" />
                        En étude
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateApplicationStatus(
                            app.id,
                            "accepted",
                            feedbackDrafts[app.id]
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Accepter
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateApplicationStatus(
                            app.id,
                            "rejected",
                            feedbackDrafts[app.id]
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-border bg-subtle px-3 py-1.5 text-xs font-medium text-foreground/80 hover:border-primary/40 cursor-pointer"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Refuser
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {companyRegs.length === 0 ? (
            <div className="tb-card p-8 text-center text-sm text-slate-500">
              Aucune demande d&apos;inscription aux formations ou visites.
            </div>
          ) : (
            companyRegs.map((reg) => {
              const cand = getCandidateById(reg.candidate_id);
              const pub = publications.find((p) => p.id === reg.publication_id);
              return (
                <div
                  key={reg.id}
                  className="tb-card p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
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
                    <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                      {cand
                        ? `${cand.first_name} ${cand.last_name} (${cand.institution} — ${cand.study_level})`
                        : "Étudiant"}
                    </h2>
                    <p className="text-xs font-medium text-primary">
                      Activité : {pub?.title}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      Note : {reg.motivation_note}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {cand && (
                      <Link
                        href={`/candidates/${cand.id}`}
                        className="tb-btn-secondary text-xs py-1.5"
                      >
                        Voir profil
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        updateRegistrationStatus(reg.id, "approved")
                      }
                      className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white cursor-pointer"
                    >
                      Valider la place
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateRegistrationStatus(reg.id, "waitlisted")
                      }
                      className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-700 dark:text-amber-300 cursor-pointer"
                    >
                      Liste d&apos;attente
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateRegistrationStatus(reg.id, "declined")
                      }
                      className="rounded-lg border border-border bg-subtle px-3 py-1.5 text-xs font-medium text-foreground/80 hover:border-primary/40 cursor-pointer"
                    >
                      Refuser
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
