"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  Calendar,
  CheckCircle2,
  Code2,
  FileText,
  GraduationCap,
  MapPin,
  Send,
  Sparkles,
  Wrench,
} from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import {
  APPLICATION_STATUS_META,
  cn,
  formatFullDateFr,
  OPPORTUNITY_TYPE_LABELS,
} from "@/lib/utils";

export default function OfferDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const {
    publications,
    getCompanyById,
    getDomainById,
    currentUser,
    currentCandidate,
    applications,
    favoriteIds,
    toggleFavorite,
    applyToPublication,
    openSignedCv,
    loginAsDemoRole,
  } = usePlatform();

  const [coverMessage, setCoverMessage] = useState("");
  const [deliverableUrl, setDeliverableUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const pub = publications.find((p) => p.id === id);

  if (!pub || !pub.offer_details) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">
          Offre introuvable
        </h1>
        <Link href="/offers" className="mt-4 inline-flex tb-btn-primary text-sm">
          Retour aux offres
        </Link>
      </div>
    );
  }

  const company = getCompanyById(pub.company_id);
  const details = pub.offer_details;
  const isSaved = favoriteIds.includes(pub.id);

  // Linked mini-projects (inline or standalone linked to this offer)
  const linkedMiniProjects = [
    ...(pub.attached_mini_projects ?? []),
    ...publications
      .filter(
        (item) =>
          item.mini_project_details?.linked_offer_id === pub.id &&
          item.mini_project_details
      )
      .map((item) => item.mini_project_details!),
  ];

  const existingApp = currentUser
    ? applications.find(
        (a) => a.publication_id === pub.id && a.candidate_id === currentUser.id
      )
    : undefined;

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    const res = await applyToPublication({
      publicationId: pub.id,
      coverMessage,
      deliverableUrl,
    });
    setSubmitting(false);
    if (!res.ok) {
      setErrorMsg(res.error ?? "Impossible d'envoyer la candidature.");
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <Link
        href="/offers"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-primary mb-6"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Retour à la recherche d&apos;offres</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main Offer Sheet (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="tb-card p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-primary/12 border border-primary/25 px-3 py-1 font-mono text-xs font-semibold text-primary">
                  {OPPORTUNITY_TYPE_LABELS[details.opportunity_type]}
                </span>
                {pub.domain_ids.map((dId) => {
                  const dom = getDomainById(dId);
                  if (!dom) return null;
                  return (
                    <Link
                      key={dId}
                      href={`/domains/${dom.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-slate-700 px-3 py-1 text-xs text-slate-700 dark:text-slate-300"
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

              <button
                type="button"
                onClick={() => toggleFavorite(pub.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium cursor-pointer",
                  isSaved
                    ? "border-amber-500/40 bg-amber-500/12 text-amber-700 dark:text-amber-300"
                    : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                )}
              >
                <Bookmark className={cn("h-3.5 w-3.5", isSaved && "fill-current")} />
                <span>{isSaved ? "Enregistrée" : "Sauvegarder"}</span>
              </button>
            </div>

            <h1 className="mt-4 text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white leading-tight">
              {pub.title}
            </h1>

            {company && (
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-600 dark:text-slate-300">
                <Link
                  href={`/companies/${company.slug}`}
                  className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white hover:text-primary"
                >
                  <span>{company.name}</span>
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                </Link>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-4 w-4 text-slate-400" />
                  {pub.location}
                </span>
                <span className="inline-flex items-center gap-1">
                  <GraduationCap className="h-4 w-4 text-slate-400" />
                  {pub.target_study_levels.join(", ")}
                </span>
                {pub.deadline_date && (
                  <span className="inline-flex items-center gap-1 text-xs text-amber-700 dark:text-amber-300">
                    <Calendar className="h-3.5 w-3.5" />
                    Date limite : {formatFullDateFr(pub.deadline_date)}
                  </span>
                )}
              </div>
            )}

            <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800 space-y-5">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Présentation du poste
                </h2>
                <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  {pub.full_description || pub.short_description}
                </p>
              </div>

              {details.missions.length > 0 && (
                <div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                    Missions et responsabilités
                  </h2>
                  <ul className="mt-2.5 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                    {details.missions.map((mission) => (
                      <li key={mission} className="flex items-start gap-2.5">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-primary mt-0.5" />
                        <span>{mission}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="rounded-[12px] bg-subtle p-4">
                  <h3 className="font-mono text-[11px] uppercase tracking-wider text-slate-500 mb-2">
                    Spécialités & Expérience demandée
                  </h3>
                  <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                    Spécialités : {pub.target_specialties.join(", ")}
                  </p>
                  <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
                    {details.experience_required}
                  </p>
                </div>

                <div className="rounded-[12px] bg-subtle p-4">
                  <h3 className="font-mono text-[11px] uppercase tracking-wider text-slate-500 mb-2">
                    Technologies, logiciels & savoir-être
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      ...details.software_and_tools,
                      ...details.behavioral_skills,
                    ].map((item) => (
                      <span
                        key={item}
                        className="rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-2 py-0.5 text-[11px] text-slate-700 dark:text-slate-200"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* =================================================================
              RUBRIQUE A : COMPÉTENCES RECHERCHÉES (3 NIVEAUX DISTINCTS)
          ================================================================= */}
          <section className="tb-card p-6 sm:p-8">
            <div className="flex items-center gap-2">
              <Wrench className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-semibold text-foreground">
                Compétences recherchées (lecture transparente)
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Identifiez immédiatement les prérequis indispensables et ce que
              l&apos;entreprise vous formera à maîtriser après votre arrivée :
            </p>

            <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-[12px] border border-cyan-500/30 bg-cyan-500/8 p-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-cyan-800 dark:text-cyan-300">
                  1. Compétences indispensables
                </h3>
                <ul className="mt-3 space-y-1.5 text-xs font-medium text-foreground/90">
                  {details.mandatory_skills.map((s) => (
                    <li key={s}>• {s}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-[12px] border border-teal-500/30 bg-teal-500/8 p-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-teal-800 dark:text-teal-300">
                  2. Compétences souhaitables
                </h3>
                <ul className="mt-3 space-y-1.5 text-xs font-medium text-foreground/90">
                  {details.desirable_skills.map((s) => (
                    <li key={s}>• {s}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-[12px] border border-emerald-500/30 bg-emerald-500/8 p-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                  3. Acquises après recrutement
                </h3>
                <ul className="mt-3 space-y-1.5 text-xs font-medium text-foreground/90">
                  {details.post_hire_skills.map((s) => (
                    <li key={s}>• {s}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* =================================================================
              RUBRIQUE B : MINI-PROJETS PROPOSÉS AUX DÉBUTANTS
          ================================================================= */}
          {linkedMiniProjects.length > 0 && (
            <section className="tb-card p-6 sm:p-8 border-l-4 border-l-amber-500">
              <div className="flex items-center gap-2">
                <Code2 className="h-5 w-5 text-amber-600" />
                <h2 className="text-xl font-semibold text-foreground">
                  Mini-projets proposés aux débutants
                </h2>
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Valorisez votre candidature en réalisant ce défi pratique concret
                proposé par l&apos;équipe technique :
              </p>

              <div className="mt-4 space-y-4">
                {linkedMiniProjects.map((mp) => (
                  <div
                    key={mp.id}
                    className="rounded-[12px] bg-subtle p-5 border border-slate-200 dark:border-slate-700 space-y-3"
                  >
                    <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                      {mp.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      {mp.description}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <strong className="text-slate-900 dark:text-white">
                          Objectifs :
                        </strong>
                        <ul className="mt-1 space-y-1 text-slate-600 dark:text-slate-300">
                          {mp.objectives.map((o) => (
                            <li key={o}>• {o}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <strong className="text-slate-900 dark:text-white">
                          Livrables attendus :
                        </strong>
                        <ul className="mt-1 space-y-1 text-slate-600 dark:text-slate-300">
                          {mp.expected_deliverables.map((d) => (
                            <li key={d}>• {d}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 rounded-lg p-3 border border-slate-200/70 dark:border-slate-800">
                      <strong>Consignes :</strong> {mp.instructions}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* =================================================================
              RUBRIQUE C : FORMATIONS RECOMMANDÉES POUR LE POSTE
          ================================================================= */}
          {details.recommended_trainings.length > 0 && (
            <section className="tb-card p-6 sm:p-8">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                  C. Formations recommandées pour préparer ce poste
                </h2>
              </div>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {details.recommended_trainings.map((tr) => (
                  <div
                    key={tr.title}
                    className="rounded-[12px] border border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between"
                  >
                    <div>
                      <span className="font-mono text-[11px] uppercase tracking-wider text-primary">
                        {tr.provider}
                      </span>
                      <h3 className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                        {tr.title}
                      </h3>
                    </div>
                    <p className="mt-2 text-xs text-slate-500">{tr.duration}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Right Sticky Column — Candidature Box (4 cols) */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
          <div className="tb-card p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Postuler à cette offre
            </h2>

            {existingApp ? (
              <div className="mt-4 space-y-3">
                <div
                  className={cn(
                    "rounded-[10px] border p-3.5 text-xs font-medium",
                    APPLICATION_STATUS_META[existingApp.status].badgeClass
                  )}
                >
                  Statut actuel :{" "}
                  <strong>
                    {APPLICATION_STATUS_META[existingApp.status].label}
                  </strong>
                </div>
                {existingApp.company_feedback && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 p-3 rounded-lg">
                    <strong>Note de l&apos;entreprise :</strong>{" "}
                    {existingApp.company_feedback}
                  </p>
                )}
                <Link
                  href="/candidate/applications"
                  className="w-full tb-btn-secondary text-xs py-2.5"
                >
                  Suivre toutes mes candidatures
                </Link>
              </div>
            ) : !currentUser ? (
              <div className="mt-4 space-y-3">
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Connectez-vous avec un compte candidat pour transmettre votre
                  profil, votre portfolio et votre CV PDF à{" "}
                  <strong>{company?.name}</strong>.
                </p>
                <Link href="/login" className="w-full tb-btn-primary text-sm py-2.5">
                  Se connecter pour postuler
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    loginAsDemoRole("candidate");
                  }}
                  className="w-full tb-btn-secondary text-xs py-2"
                >
                  <Sparkles className="h-3.5 w-3.5 text-primary" />
                  Activer le compte Candidat Démo ici
                </button>
              </div>
            ) : currentUser.role !== "candidate" ? (
              <p className="mt-3 text-xs text-slate-500">
                Vous consultez cette fiche avec un compte{" "}
                <strong>{currentUser.role}</strong>. Seuls les comptes candidats
                peuvent soumettre une candidature.
              </p>
            ) : (
              <form onSubmit={handleApply} className="mt-4 space-y-4">
                {errorMsg && (
                  <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5 text-xs text-amber-800 dark:text-amber-200">
                    {errorMsg}
                  </p>
                )}

                <div className="rounded-[10px] bg-subtle p-3 text-xs space-y-1.5">
                  <p className="font-semibold text-slate-900 dark:text-white">
                    Dossier joint automatiquement :
                  </p>
                  <p className="text-slate-600 dark:text-slate-300">
                    {currentCandidate?.first_name} {currentCandidate?.last_name} ·{" "}
                    {currentCandidate?.institution} ({currentCandidate?.study_level})
                  </p>
                  {currentCandidate?.cv_file_name ? (
                    <button
                      type="button"
                      onClick={() =>
                        openSignedCv(
                          currentCandidate.cv_storage_path,
                          currentCandidate.cv_file_name
                        )
                      }
                      className="inline-flex items-center gap-1 text-primary hover:underline cursor-pointer"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>{currentCandidate.cv_file_name}</span>
                    </button>
                  ) : (
                    <Link
                      href="/candidate/profile"
                      className="inline-block text-amber-600 hover:underline"
                    >
                      + Ajouter un CV PDF dans mon profil
                    </Link>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    Message de motivation *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={coverMessage}
                    onChange={(e) => setCoverMessage(e.target.value)}
                    placeholder="Présentez votre intérêt pour le sujet, vos projets académiques et vos disponibilités..."
                    className="tb-input text-xs"
                  />
                </div>

                {linkedMiniProjects.length > 0 && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                      Lien livrable Mini-Projet / GitHub (facultatif)
                    </label>
                    <input
                      type="url"
                      value={deliverableUrl}
                      onChange={(e) => setDeliverableUrl(e.target.value)}
                      placeholder="https://github.com/mon-compte/mini-projet"
                      className="tb-input text-xs"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full tb-btn-primary text-sm py-3"
                >
                  <Send className="h-4 w-4" />
                  <span>
                    {submitting
                      ? "Transmission..."
                      : "Envoyer ma candidature"}
                  </span>
                </button>
              </form>
            )}
          </div>

          {company && (
            <div className="tb-card p-5">
              <span className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                À propos de l&apos;entreprise
              </span>
              <h3 className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                {company.name}
              </h3>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 line-clamp-3">
                {company.technical_challenges || company.description}
              </p>
              <button
                type="button"
                onClick={() => router.push(`/companies/${company.slug}`)}
                className="mt-3 text-xs font-semibold text-primary hover:underline cursor-pointer"
              >
                Lire « Nos enjeux et nos problématiques » →
              </button>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
