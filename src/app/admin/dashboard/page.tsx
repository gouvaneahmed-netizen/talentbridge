"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Ban,
  Building2,
  CheckCircle2,
  Edit3,
  EyeOff,
  Flag,
  Layers,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
  XCircle,
} from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { DomainIcon } from "@/components/ui/DomainIcon";
import { TubelightTabBar } from "@/components/ui/tubelight-navbar";
import {
  cn,
  formatRelativeDateFr,
  PUBLICATION_TYPE_LABELS,
  slugify,
  VERIFICATION_STATUS_META,
} from "@/lib/utils";

type AdminTab =
  | "companies"
  | "domains"
  | "users"
  | "publications"
  | "reports";

const AVAILABLE_ICONS = [
  "Layers",
  "Car",
  "Cpu",
  "Zap",
  "Factory",
  "Code2",
  "Truck",
  "HardHat",
  "Wrench",
  "Briefcase",
];

export default function AdminDashboardPage() {
  const {
    currentUser,
    users,
    companies,
    domains,
    publications,
    applications,
    registrations,
    reports,
    verifyCompany,
    toggleUserSuspension,
    saveDomain,
    deleteDomain,
    moderatePublicationStatus,
    resolveModerationReport,
    loginAsDemoRole,
  } = usePlatform();

  const [tab, setTab] = useState<AdminTab>("companies");

  // Domain Editor State
  const [editingDomainId, setEditingDomainId] = useState<string | undefined>();
  const [domName, setDomName] = useState("");
  const [domDesc, setDomDesc] = useState("");
  const [domIcon, setDomIcon] = useState("Layers");
  const [domColor, setDomColor] = useState("#0284C7");

  if (!currentUser || currentUser.role !== "admin") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="tb-card p-8 space-y-4">
          <ShieldCheck className="h-10 w-10 text-primary mx-auto" />
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">
            Espace Administrateur TalentBridge
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Supervision des comptes, validation des entreprises, gestion des
            domaines professionnels et modération.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => loginAsDemoRole("admin")}
              className="tb-btn-primary text-sm"
            >
              Ouvrir la session Administrateur Démo
            </button>
            <Link href="/login" className="tb-btn-secondary text-sm">
              Se connecter
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const pendingCompaniesCount = companies.filter(
    (c) => c.verification_status === "pending"
  ).length;
  const openReportsCount = reports.filter((r) => r.status === "open").length;
  const candidatesCount = users.filter((u) => u.role === "candidate").length;

  const handleDomainSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!domName.trim()) return;
    await saveDomain({
      id: editingDomainId,
      name: domName.trim(),
      slug: slugify(domName),
      description: domDesc.trim(),
      icon_name: domIcon,
      color_accent: domColor,
    });
    setEditingDomainId(undefined);
    setDomName("");
    setDomDesc("");
    setDomIcon("Layers");
    setDomColor("#0284C7");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <span className="font-mono text-xs uppercase tracking-widest text-primary">
          Supervision Générale de la Plateforme
        </span>
        <h1 className="mt-1 text-3xl font-semibold text-slate-900 dark:text-white">
          Tableau de bord Administrateur
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Garantissez la fiabilité des entreprises référencées, structurez les
          domaines métiers et supervisez l&apos;ensemble de la plateforme.
        </p>
      </div>

      {/* General Platform Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="tb-card p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            Utilisateurs
          </p>
          <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-white">
            {users.length}
          </p>
          <p className="text-[11px] text-slate-500">{candidatesCount} candidats</p>
        </div>

        <div className="tb-card p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            Entreprises
          </p>
          <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-white">
            {companies.length}
          </p>
          <p className="text-[11px] text-amber-600 font-medium">
            {pendingCompaniesCount} à valider
          </p>
        </div>

        <div className="tb-card p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            Domaines Métiers
          </p>
          <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-white">
            {domains.length}
          </p>
          <p className="text-[11px] text-slate-500">Catégories actives</p>
        </div>

        <div className="tb-card p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            Publications
          </p>
          <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-white">
            {publications.length}
          </p>
          <p className="text-[11px] text-slate-500">Offres & activités</p>
        </div>

        <div className="tb-card p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            Interactions
          </p>
          <p className="mt-1 text-2xl font-semibold text-primary">
            {applications.length + registrations.length}
          </p>
          <p className="text-[11px] text-slate-500">
            Candidatures & inscr.
          </p>
        </div>

        <div className="tb-card p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            Signalements
          </p>
          <p className="mt-1 text-2xl font-semibold text-amber-600 dark:text-amber-400">
            {openReportsCount}
          </p>
          <p className="text-[11px] text-slate-500">Ouverts à traiter</p>
        </div>
      </div>

      {/* Admin Navigation Tabs (Tubelight Navbar Design) */}
      <div className="overflow-x-auto pb-1">
        <TubelightTabBar
          layoutId="admin-tabs-lamp"
          activeKey={tab}
          onChange={setTab}
          items={[
            {
              key: "companies",
              label: "Validation Entreprises",
              count: pendingCompaniesCount,
              icon: Building2,
            },
            {
              key: "domains",
              label: "Domaines Professionnels",
              count: domains.length,
              icon: Layers,
            },
            {
              key: "users",
              label: "Utilisateurs & Candidats",
              count: users.length,
              icon: Users,
            },
            {
              key: "publications",
              label: "Modération Publications",
              count: publications.length,
              icon: ShieldCheck,
            },
            {
              key: "reports",
              label: "Signalements",
              count: openReportsCount,
              icon: Flag,
            },
          ]}
        />
      </div>

      {/* 1. VALIDATION DES COMPTES ENTREPRISES */}
      {tab === "companies" && (
        <section className="space-y-4">
          {companies.map((comp) => (
            <div
              key={comp.id}
              className="tb-card p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      "rounded-full border px-2.5 py-0.5 text-xs font-medium",
                      VERIFICATION_STATUS_META[comp.verification_status]
                        .badgeClass
                    )}
                  >
                    {VERIFICATION_STATUS_META[comp.verification_status].label}
                  </span>
                  <span className="text-xs text-slate-400">
                    {comp.city} · {comp.contact_email}
                  </span>
                </div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  {comp.name}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300 max-w-2xl">
                  {comp.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Link
                  href={`/companies/${comp.slug}`}
                  className="tb-btn-secondary text-xs py-1.5"
                >
                  Inspecter la fiche
                </Link>
                {comp.verification_status !== "verified" && (
                  <button
                    type="button"
                    onClick={() => verifyCompany(comp.id, "verified")}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Valider l&apos;entreprise
                  </button>
                )}
                {comp.verification_status !== "rejected" && (
                  <button
                    type="button"
                    onClick={() => verifyCompany(comp.id, "rejected")}
                    className="inline-flex items-center gap-1 rounded-lg border border-border bg-subtle px-3 py-2 text-xs font-medium text-foreground/85 hover:border-primary/40 cursor-pointer"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Refuser / Suspendre
                  </button>
                )}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* 2. GESTION DES DOMAINES PROFESSIONNELS */}
      {tab === "domains" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleDomainSubmit}
            className="lg:col-span-5 tb-card p-6 space-y-4"
          >
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              {editingDomainId
                ? "Modifier la catégorie"
                : "Ajouter un domaine professionnel"}
            </h2>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Nom du domaine *
              </label>
              <input
                type="text"
                required
                value={domName}
                onChange={(e) => setDomName(e.target.value)}
                placeholder="Ex : Aéronautique & Spatial"
                className="tb-input text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Description *
              </label>
              <textarea
                rows={3}
                required
                value={domDesc}
                onChange={(e) => setDomDesc(e.target.value)}
                placeholder="Métiers, filières et technologies couvertes..."
                className="tb-input text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Icône
                </label>
                <select
                  value={domIcon}
                  onChange={(e) => setDomIcon(e.target.value)}
                  className="tb-input text-sm"
                >
                  {AVAILABLE_ICONS.map((ic) => (
                    <option key={ic} value={ic}>
                      {ic}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Couleur d&apos;accent
                </label>
                <input
                  type="color"
                  value={domColor}
                  onChange={(e) => setDomColor(e.target.value)}
                  className="h-10 w-full rounded-[10px] border border-slate-200 dark:border-slate-700 cursor-pointer"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button type="submit" className="tb-btn-primary text-xs py-2.5 flex-1">
                <Plus className="h-4 w-4" />
                <span>
                  {editingDomainId
                    ? "Enregistrer les modifications"
                    : "Créer le domaine"}
                </span>
              </button>
              {editingDomainId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingDomainId(undefined);
                    setDomName("");
                    setDomDesc("");
                  }}
                  className="tb-btn-secondary text-xs py-2.5"
                >
                  Annuler
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {domains.map((dom) => (
              <div
                key={dom.id}
                className="tb-card p-4 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] text-white"
                    style={{ backgroundColor: dom.color_accent }}
                  >
                    <DomainIcon name={dom.icon_name} className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {dom.name}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-1">
                      {dom.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingDomainId(dom.id);
                      setDomName(dom.name);
                      setDomDesc(dom.description);
                      setDomIcon(dom.icon_name);
                      setDomColor(dom.color_accent);
                    }}
                    className="tb-btn-secondary text-xs py-1.5 px-2.5"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteDomain(dom.id)}
                    className="rounded-lg border border-border p-1.5 text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. GESTION DES COMPTES UTILISATEURS & CANDIDATS */}
      {tab === "users" && (
        <section className="tb-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-subtle text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Nom</th>
                  <th className="px-5 py-3.5">E-mail</th>
                  <th className="px-5 py-3.5">Rôle</th>
                  <th className="px-5 py-3.5">Statut</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-5 py-3.5 font-medium text-slate-900 dark:text-white">
                      {u.full_name}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">
                      {u.email}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-full bg-subtle px-2.5 py-0.5 text-xs font-mono">
                        {u.role}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-xs font-medium",
                          u.account_status === "active"
                            ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                            : "bg-zinc-500/15 text-zinc-700 dark:text-zinc-300"
                        )}
                      >
                        {u.account_status === "active" ? "Actif" : "Suspendu"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {u.role !== "admin" && (
                        <button
                          type="button"
                          onClick={() => toggleUserSuspension(u.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-xs font-medium hover:border-primary/40 cursor-pointer"
                        >
                          <Ban className="h-3 w-3" />
                          <span>
                            {u.account_status === "active"
                              ? "Suspendre"
                              : "Réactiver"}
                          </span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 4. MODÉRATION DES PUBLICATIONS */}
      {tab === "publications" && (
        <section className="space-y-3">
          {publications.map((pub) => {
            const comp = companies.find((c) => c.id === pub.company_id);
            return (
              <div
                key={pub.id}
                className="tb-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-subtle px-2.5 py-0.5 text-[11px] font-medium">
                      {PUBLICATION_TYPE_LABELS[pub.publication_type]}
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[11px] font-medium",
                        pub.status === "published"
                          ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                          : "bg-zinc-500/15 text-zinc-700 dark:text-zinc-300"
                      )}
                    >
                      {pub.status}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-white">
                    {pub.title}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {comp?.name} · {pub.location} ·{" "}
                    {formatRelativeDateFr(pub.created_at)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    moderatePublicationStatus(
                      pub.id,
                      pub.status === "published" ? "suspended" : "published"
                    )
                  }
                  className="tb-btn-secondary text-xs py-1.5 shrink-0"
                >
                  <EyeOff className="h-3.5 w-3.5" />
                  <span>
                    {pub.status === "published"
                      ? "Suspendre la publication"
                      : "Rétablir la publication"}
                  </span>
                </button>
              </div>
            );
          })}
        </section>
      )}

      {/* 5. GESTION DES SIGNALEMENTS */}
      {tab === "reports" && (
        <section className="space-y-3">
          {reports.length === 0 ? (
            <div className="tb-card p-8 text-center text-sm text-slate-500">
              Aucun signalement enregistré.
            </div>
          ) : (
            reports.map((rep) => (
              <div
                key={rep.id}
                className="tb-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-xs font-medium",
                        rep.status === "open"
                          ? "bg-amber-500/14 text-amber-800 dark:text-amber-300"
                          : "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                      )}
                    >
                      {rep.status === "open" ? "À traiter" : "Traité"}
                    </span>
                    <span className="text-xs text-slate-400">
                      Signalé par {rep.reporter_name} ·{" "}
                      {formatRelativeDateFr(rep.created_at)}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {rep.publication_title} ({rep.company_name})
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    <strong>Motif :</strong> {rep.reason} — {rep.details}
                  </p>
                </div>

                {rep.status === "open" && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        moderatePublicationStatus(
                          rep.publication_id,
                          "suspended"
                        );
                        resolveModerationReport(rep.id, "resolved");
                      }}
                      className="tb-btn-primary px-3 py-1.5 text-xs"
                    >
                      Masquer & Résoudre
                    </button>
                    <button
                      type="button"
                      onClick={() => resolveModerationReport(rep.id, "dismissed")}
                      className="tb-btn-secondary text-xs py-1.5"
                    >
                      Classer sans suite
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </section>
      )}
    </div>
  );
}
