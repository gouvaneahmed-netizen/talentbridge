"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Building2, Check, ExternalLink, Mail, MapPin, Save } from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import {
  LivePreviewCard,
  PreviewProvider,
  PreviewValue,
} from "@/components/ui/live-preview-form";
import { cn } from "@/lib/utils";

export default function CompanyProfileEditorPage() {
  const {
    currentUser,
    currentCompany,
    domains,
    updateCompanyProfile,
    loginAsDemoRole,
  } = usePlatform();

  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [sector, setSector] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [description, setDescription] = useState("");
  const [domainIds, setDomainIds] = useState<string[]>([]);
  const [productsInput, setProductsInput] = useState("");
  const [activitiesInput, setActivitiesInput] = useState("");
  const [techInput, setTechInput] = useState("");
  const [rolesInput, setRolesInput] = useState("");

  // « Nos enjeux et nos problématiques »
  const [technicalChallenges, setTechnicalChallenges] = useState("");
  const [innovationNeeds, setInnovationNeeds] = useState("");
  const [industrialProblems, setIndustrialProblems] = useState("");
  const [recruitmentDifficulties, setRecruitmentDifficulties] = useState("");
  const [soughtSkillsInput, setSoughtSkillsInput] = useState("");

  useEffect(() => {
    if (!currentCompany) return;
    setName(currentCompany.name);
    setTagline(currentCompany.tagline);
    setSector(currentCompany.sector);
    setCity(currentCompany.city);
    setAddress(currentCompany.address);
    setContactEmail(currentCompany.contact_email);
    setContactPhone(currentCompany.contact_phone ?? "");
    setWebsiteUrl(currentCompany.website_url ?? "");
    setDescription(currentCompany.description);
    setDomainIds(currentCompany.domain_ids);
    setProductsInput(currentCompany.products_services.join(", "));
    setActivitiesInput(currentCompany.core_activities.join(", "));
    setTechInput(currentCompany.technologies_used.join(", "));
    setRolesInput(currentCompany.job_roles_present.join(", "));
    setTechnicalChallenges(currentCompany.technical_challenges);
    setInnovationNeeds(currentCompany.innovation_needs);
    setIndustrialProblems(currentCompany.industrial_problems);
    setRecruitmentDifficulties(currentCompany.recruitment_difficulties);
    setSoughtSkillsInput(currentCompany.sought_market_skills.join(", "));
  }, [currentCompany]);

  if (!currentUser || !currentCompany) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="tb-card p-8 space-y-4">
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">
            Édition de la page Entreprise
          </h1>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => loginAsDemoRole("company")}
              className="tb-btn-primary text-sm"
            >
              Ouvrir la démo Entreprise
            </button>
            <Link href="/login" className="tb-btn-secondary text-sm">
              Se connecter
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const splitCsv = (val: string) =>
    val
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateCompanyProfile({
      name: name.trim(),
      tagline: tagline.trim(),
      sector: sector.trim(),
      city: city.trim(),
      address: address.trim(),
      contact_email: contactEmail.trim(),
      contact_phone: contactPhone.trim() || undefined,
      website_url: websiteUrl.trim() || undefined,
      description: description.trim(),
      domain_ids: domainIds,
      products_services: splitCsv(productsInput),
      core_activities: splitCsv(activitiesInput),
      technologies_used: splitCsv(techInput),
      job_roles_present: splitCsv(rolesInput),
      technical_challenges: technicalChallenges.trim(),
      innovation_needs: innovationNeeds.trim(),
      industrial_problems: industrialProblems.trim(),
      recruitment_difficulties: recruitmentDifficulties.trim(),
      sought_market_skills: splitCsv(soughtSkillsInput),
    });
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/company/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-primary mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Tableau de bord entreprise</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white">
            Présentation de l&apos;entreprise & « Nos enjeux et nos problématiques »
          </h1>
        </div>
        <Link
          href={`/companies/${currentCompany.slug}`}
          className="tb-btn-secondary text-xs sm:text-sm"
        >
          <ExternalLink className="h-4 w-4" />
          <span>Prévisualiser la page dédiée</span>
        </Link>
      </div>

      <PreviewProvider
        values={{
          name,
          sector,
          tagline,
          city,
          contactEmail,
        }}
      >
        <form onSubmit={handleSave} className="space-y-6">
          {/* Identity & General Info */}
          <section className="tb-card p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-foreground">
                1. Identité, métiers et technologies
              </h2>
              <span className="font-mono text-[11px] uppercase tracking-wider text-primary">
                Aperçu en direct activé
              </span>
            </div>

            <LivePreviewCard
              complete={Boolean(name.trim() && sector.trim() && city.trim())}
              label="Aperçu vitrine entreprise en direct"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="liquid-glass flex size-11 shrink-0 items-center justify-center rounded-2xl text-primary">
                    <Building2 className="size-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <p className="text-sm font-semibold text-foreground">
                      <PreviewValue name="name" placeholder="Nom de l'entreprise" />
                    </p>
                    <p className="text-xs text-muted-foreground">
                      <PreviewValue name="tagline" placeholder="Accroche de l'entreprise" />
                    </p>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground space-y-1 sm:text-right">
                  <p className="inline-flex items-center gap-1.5">
                    <MapPin className="size-3 shrink-0" />
                    <PreviewValue name="sector" placeholder="Secteur" /> ·{" "}
                    <PreviewValue name="city" placeholder="Ville" />
                  </p>
                  <p className="flex items-center gap-1.5 sm:justify-end">
                    <Mail className="size-3 shrink-0" />
                    <PreviewValue
                      name="contactEmail"
                      placeholder="contact@entreprise.fr"
                      transform={(v) => v.toLowerCase()}
                    />
                  </p>
                </div>
              </div>
            </LivePreviewCard>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Nom de l&apos;entreprise *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="tb-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Secteur d&apos;activité *
              </label>
              <input
                type="text"
                required
                value={sector}
                onChange={(e) => setSector(e.target.value)}
                className="tb-input"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Accroche synthétique
              </label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="tb-input"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Description générale *
              </label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="tb-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Ville *
              </label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="tb-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Adresse complète
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="tb-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                E-mail de contact
              </label>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="tb-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Site web
              </label>
              <input
                type="url"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                className="tb-input"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Produits et services (séparés par des virgules)
              </label>
              <input
                type="text"
                value={productsInput}
                onChange={(e) => setProductsInput(e.target.value)}
                className="tb-input"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Activités principales (séparées par des virgules)
              </label>
              <input
                type="text"
                value={activitiesInput}
                onChange={(e) => setActivitiesInput(e.target.value)}
                className="tb-input"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Technologies et logiciels utilisés (séparés par des virgules)
              </label>
              <input
                type="text"
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                className="tb-input"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Métiers présents dans l&apos;entreprise (séparés par des virgules)
              </label>
              <input
                type="text"
                value={rolesInput}
                onChange={(e) => setRolesInput(e.target.value)}
                className="tb-input"
              />
            </div>
          </div>

          {/* Domains Multi-select */}
          <div className="pt-3">
            <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">
              Domaines professionnels de l&apos;entreprise
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {domains.map((dom) => {
                const selected = domainIds.includes(dom.id);
                return (
                  <button
                    key={dom.id}
                    type="button"
                    onClick={() =>
                      setDomainIds((prev) =>
                        prev.includes(dom.id)
                          ? prev.filter((id) => id !== dom.id)
                          : [...prev, dom.id]
                      )
                    }
                    className={cn(
                      "flex items-center justify-between gap-2 rounded-[10px] border p-3 text-left text-xs font-medium cursor-pointer",
                      selected
                        ? "border-primary bg-primary/10 text-slate-900 dark:text-white"
                        : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                    )}
                  >
                    <span className="truncate">{dom.name}</span>
                    {selected && <Check className="h-4 w-4 text-primary shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Dedicated Section: « Nos enjeux et nos problématiques » */}
        <section className="tb-card p-6 sm:p-8 space-y-4 border-l-4 border-l-primary">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              2. Rubrique dédiée « Nos enjeux et nos problématiques »
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Aidez les étudiants à comprendre concrètement vos réalités
              techniques, industrielles et vos attentes en compétences.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Défis techniques rencontrés
            </label>
            <textarea
              rows={2}
              value={technicalChallenges}
              onChange={(e) => setTechnicalChallenges(e.target.value)}
              className="tb-input"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Besoins en innovation
            </label>
            <textarea
              rows={2}
              value={innovationNeeds}
              onChange={(e) => setInnovationNeeds(e.target.value)}
              className="tb-input"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Problématiques industrielles
            </label>
            <textarea
              rows={2}
              value={industrialProblems}
              onChange={(e) => setIndustrialProblems(e.target.value)}
              className="tb-input"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Difficultés en matière de recrutement
            </label>
            <textarea
              rows={2}
              value={recruitmentDifficulties}
              onChange={(e) => setRecruitmentDifficulties(e.target.value)}
              className="tb-input"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Compétences recherchées sur le marché du travail (séparées par des virgules)
            </label>
            <input
              type="text"
              value={soughtSkillsInput}
              onChange={(e) => setSoughtSkillsInput(e.target.value)}
              className="tb-input"
            />
          </div>
        </section>

        <div className="flex justify-end">
          <button type="submit" className="tb-btn-primary text-sm py-3 px-6">
            <Save className="h-4 w-4" />
            <span>Enregistrer la page Entreprise</span>
          </button>
        </div>
      </form>
      </PreviewProvider>
    </div>
  );
}
