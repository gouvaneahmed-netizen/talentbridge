"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Code2,
  CreditCard,
  GraduationCap,
  MapPin,
  Send,
  Sparkles,
  Users,
} from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import {
  APPLICATION_STATUS_META,
  cn,
  formatFullDateFr,
  PUBLICATION_TYPE_BADGE,
  PUBLICATION_TYPE_LABELS,
  REGISTRATION_STATUS_META,
} from "@/lib/utils";

export default function ActivityOrMiniProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const {
    publications,
    getCompanyById,
    getDomainById,
    currentUser,
    registrations,
    applications,
    registerForActivity,
    applyToPublication,
    loginAsDemoRole,
  } = usePlatform();

  const [motivationNote, setMotivationNote] = useState("");
  const [deliverableUrl, setDeliverableUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const pub = publications.find((p) => p.id === id);

  if (!pub) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">
          Activité introuvable
        </h1>
        <Link
          href="/activities"
          className="mt-4 inline-flex tb-btn-primary text-sm"
        >
          Retour aux formations & activités
        </Link>
      </div>
    );
  }

  const company = getCompanyById(pub.company_id);
  const isMiniProject = pub.publication_type === "mini_project";
  const activity = pub.activity_details;
  const miniProject = pub.mini_project_details;

  const existingReg = currentUser
    ? registrations.find(
        (r) => r.publication_id === pub.id && r.candidate_id === currentUser.id
      )
    : undefined;

  const existingMiniApp = currentUser
    ? applications.find(
        (a) => a.publication_id === pub.id && a.candidate_id === currentUser.id
      )
    : undefined;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    if (isMiniProject) {
      const res = await applyToPublication({
        publicationId: pub.id,
        coverMessage: motivationNote,
        deliverableUrl,
      });
      setSubmitting(false);
      if (!res.ok) setErrorMsg(res.error ?? "Erreur lors de l'envoi.");
      return;
    }

    const res = await registerForActivity({
      publicationId: pub.id,
      motivationNote,
    });
    setSubmitting(false);
    if (!res.ok) setErrorMsg(res.error ?? "Erreur lors de l'inscription.");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <Link
        href="/activities"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-primary mb-6"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Toutes les formations, visites & mini-projets</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main Content (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="tb-card p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "rounded-full border px-3 py-1 font-mono text-xs font-medium",
                  PUBLICATION_TYPE_BADGE[pub.publication_type]
                )}
              >
                {PUBLICATION_TYPE_LABELS[pub.publication_type]}
              </span>
              {activity?.sub_type && (
                <span className="rounded-full bg-subtle px-3 py-1 text-xs text-slate-700 dark:text-slate-300">
                  {activity.sub_type}
                </span>
              )}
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

            <h1 className="mt-4 text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white">
              {pub.title}
            </h1>

            {company && (
              <Link
                href={`/companies/${company.slug}`}
                className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
              >
                <span>Organisé par {company.name}</span>
                <CheckCircle2 className="h-4 w-4" />
              </Link>
            )}

            <p className="mt-5 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {pub.full_description || pub.short_description}
            </p>

            {/* 14-Field Activity Metadata Grid (Section 4.3) */}
            {activity && (
              <div className="mt-7 pt-6 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                <div className="rounded-[12px] bg-subtle p-4 space-y-1">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
                    <Calendar className="h-4 w-4 text-primary" />
                    Date & Durée
                  </span>
                  <p className="text-slate-600 dark:text-slate-300">
                    {formatFullDateFr(activity.event_date)}
                  </p>
                  <p className="text-slate-500 inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {activity.duration}
                  </p>
                </div>

                <div className="rounded-[12px] bg-subtle p-4 space-y-1">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
                    <MapPin className="h-4 w-4 text-emerald-600" />
                    {activity.is_online ? "Participation en ligne" : "Lieu d'accueil"}
                  </span>
                  <p className="text-slate-600 dark:text-slate-300">
                    {activity.venue_or_online_link}
                  </p>
                </div>

                <div className="rounded-[12px] bg-subtle p-4 space-y-1">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
                    <GraduationCap className="h-4 w-4 text-primary" />
                    Public ciblé, niveaux & spécialités
                  </span>
                  <p className="text-slate-600 dark:text-slate-300">
                    {activity.target_audience}
                  </p>
                  <p className="text-xs text-slate-500">
                    Niveaux : {pub.target_study_levels.join(", ")} · Spécialités :{" "}
                    {pub.target_specialties.join(", ")}
                  </p>
                </div>

                <div className="rounded-[12px] bg-subtle p-4 space-y-1">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
                    <Users className="h-4 w-4 text-amber-600" />
                    Places disponibles & Tarif
                  </span>
                  <p className="text-slate-600 dark:text-slate-300">
                    <strong>{activity.seats_remaining}</strong> places restantes sur{" "}
                    {activity.seats_total}
                  </p>
                  <p className="text-xs text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1 font-medium">
                    <CreditCard className="h-3.5 w-3.5" />
                    Tarif : {activity.price_info}
                  </p>
                </div>

                <div className="sm:col-span-2 rounded-[12px] border border-slate-200 dark:border-slate-800 p-4 space-y-1.5">
                  <p className="text-xs text-slate-700 dark:text-slate-200">
                    <strong>Conditions de participation :</strong>{" "}
                    {activity.participation_conditions}
                  </p>
                  <p className="text-xs text-slate-700 dark:text-slate-200">
                    <strong>Modalités d&apos;inscription :</strong>{" "}
                    {activity.registration_modalities}
                  </p>
                </div>
              </div>
            )}

            {/* Mini-Project Specification Sheet */}
            {miniProject && (
              <div className="mt-7 pt-6 border-t border-slate-100 dark:border-slate-800 space-y-5">
                <div className="rounded-[12px] bg-amber-500/8 border border-amber-500/25 p-5">
                  <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
                    <Code2 className="h-5 w-5 text-amber-600" />
                    Objectifs pédagogiques & techniques
                  </h2>
                  <ul className="mt-3 space-y-1.5 text-sm text-slate-700 dark:text-slate-200">
                    {miniProject.objectives.map((obj) => (
                      <li key={obj}>• {obj}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Compétences nécessaires
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {miniProject.required_skills.map((s) => (
                      <span
                        key={s}
                        className="rounded-full bg-subtle px-3 py-1 text-xs font-medium text-slate-800 dark:text-slate-200"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Consignes de réalisation
                  </h3>
                  <p className="mt-2 whitespace-pre-line rounded-[12px] bg-subtle p-4 text-sm text-slate-700 dark:text-slate-200">
                    {miniProject.instructions}
                  </p>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Livrables attendus
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                    {miniProject.expected_deliverables.map((deliv) => (
                      <li key={deliv} className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                        <span>{deliv}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Sticky Registration Box (4 cols) */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24">
          <div className="tb-card p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              {isMiniProject
                ? "Soumettre ma réalisation"
                : "S'inscrire à cette activité"}
            </h2>

            {existingReg ? (
              <div className="mt-4 space-y-3">
                <div
                  className={cn(
                    "rounded-[10px] border p-3.5 text-xs font-medium",
                    REGISTRATION_STATUS_META[existingReg.status].badgeClass
                  )}
                >
                  Statut :{" "}
                  <strong>
                    {REGISTRATION_STATUS_META[existingReg.status].label}
                  </strong>
                </div>
                <Link
                  href="/candidate/applications"
                  className="w-full tb-btn-secondary text-xs py-2.5"
                >
                  Retrouver mes inscriptions
                </Link>
              </div>
            ) : existingMiniApp ? (
              <div className="mt-4 space-y-3">
                <div
                  className={cn(
                    "rounded-[10px] border p-3.5 text-xs font-medium",
                    APPLICATION_STATUS_META[existingMiniApp.status].badgeClass
                  )}
                >
                  Livrable transmis :{" "}
                  <strong>
                    {APPLICATION_STATUS_META[existingMiniApp.status].label}
                  </strong>
                </div>
              </div>
            ) : !currentUser ? (
              <div className="mt-4 space-y-3">
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Connectez-vous avec votre compte étudiant / jeune diplômé pour
                  envoyer votre demande d&apos;inscription directement à{" "}
                  <strong>{company?.name}</strong>.
                </p>
                <Link href="/login" className="w-full tb-btn-primary text-sm py-2.5">
                  Se connecter
                </Link>
                <button
                  type="button"
                  onClick={() => loginAsDemoRole("candidate")}
                  className="w-full tb-btn-secondary text-xs py-2"
                >
                  <Sparkles className="h-3.5 w-3.5 text-primary" />
                  Utiliser le compte Étudiant Démo
                </button>
              </div>
            ) : currentUser.role !== "candidate" ? (
              <p className="mt-3 text-xs text-slate-500">
                Connecté en tant que <strong>{currentUser.role}</strong>. Les
                inscriptions sont réservées aux étudiants et candidats.
              </p>
            ) : (
              <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                {errorMsg && (
                  <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5 text-xs text-amber-800 dark:text-amber-200">
                    {errorMsg}
                  </p>
                )}

                {isMiniProject && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                      Lien vers votre dépôt Git / livrable *
                    </label>
                    <input
                      type="url"
                      required
                      value={deliverableUrl}
                      onChange={(e) => setDeliverableUrl(e.target.value)}
                      placeholder="https://github.com/..."
                      className="tb-input text-xs"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    {isMiniProject
                      ? "Présentation de votre démarche technique *"
                      : "Courte note / questions éventuelles *"}
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={motivationNote}
                    onChange={(e) => setMotivationNote(e.target.value)}
                    placeholder={
                      isMiniProject
                        ? "Décrivez votre architecture, les tests réalisés..."
                        : "Précisez votre année d'études, votre spécialité et votre intérêt..."
                    }
                    className="tb-input text-xs"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full tb-btn-primary text-sm py-3"
                >
                  <Send className="h-4 w-4" />
                  <span>
                    {submitting
                      ? "Envoi..."
                      : isMiniProject
                        ? "Transmettre mon mini-projet"
                        : "Envoyer ma demande d'inscription"}
                  </span>
                </button>
              </form>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
