"use client";

import React, { use } from "react";
import Link from "next/link";
import {
  Award,
  Briefcase,
  Code2,
  Download,
  ExternalLink,
  GraduationCap,
  MapPin,
} from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { CANDIDATE_STATUS_LABELS } from "@/lib/utils";

export default function PublicCandidatePortfolioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { getCandidateById, getDomainById, openSignedCv } = usePlatform();

  const candidate = getCandidateById(id);

  if (!candidate) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">
          Profil candidat introuvable
        </h1>
        <Link href="/" className="mt-4 inline-flex tb-btn-primary text-sm">
          Retour à l&apos;accueil
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10 space-y-6">
      {/* Header Card */}
      <div className="tb-card p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-white text-xl font-bold">
              {candidate.first_name[0]}
              {candidate.last_name[0]}
            </div>
            <div>
              <span className="rounded-full bg-primary/10 px-3 py-0.5 text-xs font-semibold text-primary">
                {CANDIDATE_STATUS_LABELS[candidate.candidate_status]} ·{" "}
                {candidate.study_level}
              </span>
              <h1 className="mt-2 text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white">
                {candidate.first_name} {candidate.last_name}
              </h1>
              <p className="mt-1 text-sm font-medium text-slate-700 dark:text-slate-200">
                {candidate.headline}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <GraduationCap className="h-3.5 w-3.5 text-primary" />
                  {candidate.institution} — {candidate.degree_specialty}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-primary" />
                  {candidate.city}
                </span>
              </div>
            </div>
          </div>

          {candidate.cv_storage_path && (
            <button
              type="button"
              onClick={() =>
                openSignedCv(candidate.cv_storage_path, candidate.cv_file_name)
              }
              className="tb-btn-primary text-xs sm:text-sm shrink-0"
            >
              <Download className="h-4 w-4" />
              <span>Télécharger le CV (PDF)</span>
            </button>
          )}
        </div>

        {candidate.bio && (
          <p className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {candidate.bio}
          </p>
        )}

        {/* Skills & Domains */}
        <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-[12px] bg-subtle p-4">
            <h2 className="font-mono text-[11px] uppercase tracking-wider text-slate-500 mb-2">
              Compétences techniques
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {candidate.technical_skills.map((s) => (
                <span
                  key={s}
                  className="rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-2 py-0.5 text-xs font-medium text-slate-800 dark:text-slate-200"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-[12px] bg-subtle p-4">
            <h2 className="font-mono text-[11px] uppercase tracking-wider text-slate-500 mb-2">
              Compétences transversales
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {candidate.soft_skills.map((s) => (
                <span
                  key={s}
                  className="rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-2 py-0.5 text-xs text-slate-700 dark:text-slate-300"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-[12px] bg-subtle p-4">
            <h2 className="font-mono text-[11px] uppercase tracking-wider text-slate-500 mb-2">
              Domaines d&apos;intérêt
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {candidate.domain_ids.map((dId) => {
                const dom = getDomainById(dId);
                if (!dom) return null;
                return (
                  <span
                    key={dId}
                    className="inline-flex items-center gap-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-2.5 py-0.5 text-xs text-slate-700 dark:text-slate-200"
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: dom.color_accent }}
                    />
                    {dom.name}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Portfolio Projects */}
      <section className="tb-card p-6 sm:p-8">
        <h2 className="flex items-center gap-2 text-xl font-semibold text-slate-900 dark:text-white">
          <Code2 className="h-5 w-5 text-primary" />
          Portfolio de projets réalisés ({candidate.projects.length})
        </h2>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          {candidate.projects.map((proj) => (
            <div
              key={proj.id}
              className="rounded-[12px] border border-slate-200 dark:border-slate-800 p-5 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase text-primary">
                  {proj.project_type === "academic"
                    ? "Projet académique"
                    : "Projet personnel"}
                </span>
                {proj.project_url && (
                  <a
                    href={proj.project_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                  >
                    Code / Démo <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                {proj.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {proj.description}
              </p>
              {proj.outcomes_results && (
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  Résultats obtenus : {proj.outcomes_results}
                </p>
              )}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {proj.technologies.map((t) => (
                  <span
                    key={t}
                    className="rounded bg-subtle px-2 py-0.5 text-[11px] text-slate-700 dark:text-slate-300"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Experiences & Certifications */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="tb-card p-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white mb-4">
            <Briefcase className="h-5 w-5 text-emerald-600" />
            Stages & Expériences
          </h2>
          <div className="space-y-3">
            {candidate.experiences.map((exp) => (
              <div
                key={exp.id}
                className="rounded-[10px] bg-subtle p-4 text-xs"
              >
                <p className="font-semibold text-slate-900 dark:text-white">
                  {exp.role_title} — {exp.company_name}
                </p>
                <p className="text-slate-500 mt-0.5">
                  {exp.start_date} – {exp.end_date || "En cours"} · {exp.location}
                </p>
                <p className="mt-2 text-slate-600 dark:text-slate-300">
                  {exp.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="tb-card p-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white mb-4">
            <Award className="h-5 w-5 text-amber-600" />
            Certifications
          </h2>
          <div className="space-y-2.5">
            {candidate.certifications.map((cert) => (
              <div
                key={cert.id}
                className="rounded-[10px] bg-subtle p-3.5 text-xs"
              >
                <p className="font-semibold text-slate-900 dark:text-white">
                  {cert.name}
                </p>
                <p className="text-slate-500 mt-0.5">
                  {cert.issuer} · {cert.issue_date}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
