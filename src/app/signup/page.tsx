"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Building2,
  Check,
  GraduationCap,
  Info,
  Loader2,
  Mail,
  MapPin,
} from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { DomainIcon } from "@/components/ui/DomainIcon";
import { TubelightTabBar } from "@/components/ui/tubelight-navbar";
import {
  LivePreviewCard,
  PreviewProvider,
  PreviewValue,
  type LivePreviewValues,
} from "@/components/ui/live-preview-form";
import type { CandidateStatus, StudyLevel } from "@/lib/types";
import { calmDomainColor, cn } from "@/lib/utils";

const STUDY_LEVELS: StudyLevel[] = [
  "1re année",
  "2e année",
  "3e année",
  "4e année",
  "5e année",
  "Master / Ingénieur",
  "Jeune diplômé",
  "Professionnel",
];

function SignupFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { domains, registerCandidate, registerCompany } = usePlatform();

  const initialRole =
    searchParams.get("role") === "company" ? "company" : "candidate";
  const [roleTab, setRoleTab] = useState<"candidate" | "company">(initialRole);

  // Candidate Form State (Section 3.1)
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [candEmail, setCandEmail] = useState("");
  const [candPassword, setCandPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [institution, setInstitution] = useState("");
  const [degreeSpecialty, setDegreeSpecialty] = useState("");
  const [studyLevel, setStudyLevel] = useState<StudyLevel>("5e année");
  const [city, setCity] = useState("");
  const [candidateStatus, setCandidateStatus] =
    useState<CandidateStatus>("student");
  const [selectedDomains, setSelectedDomains] = useState<string[]>([
    "dom-auto",
    "dom-elec",
  ]);
  const [skillsInput, setSkillsInput] = useState("Langage C, STM32, MATLAB");
  const [initialProjectTitle, setInitialProjectTitle] = useState("");
  const [initialProjectDesc, setInitialProjectDesc] = useState("");
  const [initialCertName, setInitialCertName] = useState("");

  // Company Form State (Section 4)
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [compEmail, setCompEmail] = useState("");
  const [compPassword, setCompPassword] = useState("");
  const [compSector, setCompSector] = useState("");
  const [compCity, setCompCity] = useState("");
  const [compWebsite, setCompWebsite] = useState("");
  const [compDescription, setCompDescription] = useState("");
  const [compChallenges, setCompChallenges] = useState("");
  const [compDomains, setCompDomains] = useState<string[]>(["dom-indu"]);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const toggleDomainSelection = (
    id: string,
    current: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    setter(
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  };

  const handleCandidateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (candPassword.length < 6) {
      setErrorMsg("Le mot de passe doit comporter au moins 6 caractères.");
      return;
    }
    if (candPassword !== confirmPassword) {
      setErrorMsg("Les mots de passe ne correspondent pas.");
      return;
    }
    if (selectedDomains.length === 0) {
      setErrorMsg(
        "Sélectionnez au moins un domaine professionnel pour personnaliser votre fil d'actualité."
      );
      return;
    }

    setSubmitting(true);
    const parsedSkills = skillsInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await registerCandidate({
      firstName,
      lastName,
      email: candEmail,
      password: candPassword,
      institution,
      degreeSpecialty,
      studyLevel,
      city,
      candidateStatus,
      domainIds: selectedDomains,
      technicalSkills: parsedSkills,
      initialProjectTitle,
      initialProjectDesc,
      initialCertName,
    });
    setSubmitting(false);

    if (!res.ok) {
      setErrorMsg(res.error ?? "Erreur lors de l'inscription.");
      return;
    }
    router.push(res.redirectTo || "/feed");
  };

  const handleCompanySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (compPassword.length < 6) {
      setErrorMsg("Le mot de passe doit comporter au moins 6 caractères.");
      return;
    }
    if (compDomains.length === 0) {
      setErrorMsg("Sélectionnez au moins un domaine d'activité.");
      return;
    }

    setSubmitting(true);
    const res = await registerCompany({
      companyName,
      contactName,
      email: compEmail,
      password: compPassword,
      sector: compSector,
      city: compCity,
      websiteUrl: compWebsite,
      description: compDescription,
      domainIds: compDomains,
      technicalChallenges: compChallenges,
    });
    setSubmitting(false);

    if (!res.ok) {
      setErrorMsg(res.error ?? "Erreur lors de la création du compte entreprise.");
      return;
    }
    router.push(res.redirectTo || "/company/dashboard");
  };

  const livePreviewValues: LivePreviewValues =
    roleTab === "candidate"
      ? {
          fullName: `${firstName} ${lastName}`.trim(),
          headline:
            degreeSpecialty && institution
              ? `${degreeSpecialty} · ${institution}`
              : degreeSpecialty || institution,
          city,
          email: candEmail,
        }
      : {
          companyName,
          sectorCity:
            compSector && compCity
              ? `${compSector} · ${compCity}`
              : compSector || compCity,
          contactName,
          email: compEmail,
        };

  const liveComplete =
    roleTab === "candidate"
      ? Boolean(
          firstName.trim() &&
            lastName.trim() &&
            candEmail.trim() &&
            institution.trim() &&
            degreeSpecialty.trim() &&
            city.trim()
        )
      : Boolean(
          companyName.trim() &&
            contactName.trim() &&
            compEmail.trim() &&
            compSector.trim() &&
            compCity.trim()
        );

  const selectedCandidateDomainObjs = domains.filter((d) =>
    selectedDomains.includes(d.id)
  );
  const selectedCompanyDomainObjs = domains.filter((d) =>
    compDomains.includes(d.id)
  );
  const previewSkills = skillsInput
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 4);

  const initials =
    roleTab === "candidate"
      ? `${firstName[0] ?? ""}${lastName[0] ?? ""}`.toUpperCase() || "TB"
      : companyName
          .split(" ")
          .filter(Boolean)
          .slice(0, 2)
          .map((w) => w[0]?.toUpperCase() ?? "")
          .join("") || "EN";

  return (
    <div className="mx-auto max-w-6xl px-3 sm:px-6 py-6 sm:py-14">
      <PreviewProvider values={livePreviewValues}>
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] items-start gap-6 sm:gap-7 min-w-0">
          <div className="tb-card p-4 sm:p-9 min-w-0">
            {/* Role Selector Tabs (Tubelight Navbar Design) */}
            <div className="flex justify-center">
              <TubelightTabBar
                layoutId="signup-role-lamp"
                activeKey={roleTab}
                onChange={(nextRole) => {
                  setRoleTab(nextRole);
                  setErrorMsg(null);
                }}
                items={[
                  {
                    key: "candidate",
                    label: "Candidat (Étudiant / Diplômé)",
                    icon: GraduationCap,
                  },
                  {
                    key: "company",
                    label: "Entreprise / Recruteur",
                    icon: Building2,
                  },
                ]}
              />
            </div>

        {errorMsg && (
          <div className="mt-6 flex items-start gap-2.5 rounded-[10px] border border-amber-500/30 bg-amber-500/10 p-3.5 text-sm text-amber-800 dark:text-amber-200">
            <Info className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {roleTab === "candidate" ? (
          <form onSubmit={handleCandidateSubmit} className="mt-7 space-y-6">
            <div>
              <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">
                Créer mon compte Candidat
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Renseignez votre formation et vos domaines d&apos;intérêt pour activer
                automatiquement votre fil d&apos;actualité personnalisé.
              </p>
            </div>

            {/* Identity & Credentials */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Prénom *
                </label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Yassine"
                  className="tb-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Nom *
                </label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="El Amrani"
                  className="tb-input"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Adresse e-mail *
                </label>
                <input
                  type="email"
                  required
                  value={candEmail}
                  onChange={(e) => setCandEmail(e.target.value)}
                  placeholder="yassine@ecole-ingenieur.fr"
                  className="tb-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Mot de passe *
                </label>
                <input
                  type="password"
                  required
                  value={candPassword}
                  onChange={(e) => setCandPassword(e.target.value)}
                  placeholder="Minimum 6 caractères"
                  className="tb-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Confirmer le mot de passe *
                </label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="tb-input"
                />
              </div>
            </div>

            {/* Academic Background & Status */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Statut *
                </label>
                <select
                  value={candidateStatus}
                  onChange={(e) =>
                    setCandidateStatus(e.target.value as CandidateStatus)
                  }
                  className="tb-input"
                >
                  <option value="student">Étudiant(e)</option>
                  <option value="graduate">Jeune diplômé(e)</option>
                  <option value="professional">Professionnel(le) en évolution</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Niveau d&apos;études *
                </label>
                <select
                  value={studyLevel}
                  onChange={(e) => setStudyLevel(e.target.value as StudyLevel)}
                  className="tb-input"
                >
                  {STUDY_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Établissement de formation *
                </label>
                <input
                  type="text"
                  required
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  placeholder="INSA, ENSAM, Polytech, Université..."
                  className="tb-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Diplôme ou spécialité *
                </label>
                <input
                  type="text"
                  required
                  value={degreeSpecialty}
                  onChange={(e) => setDegreeSpecialty(e.target.value)}
                  placeholder="Génie électromécanique, Systèmes embarqués..."
                  className="tb-input"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Ville *
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Lyon, Toulouse, Paris, Nantes..."
                  className="tb-input"
                />
              </div>
            </div>

            {/* Multi-Domain Selection — Core Feed Driver */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
              <label className="block text-sm font-semibold text-slate-900 dark:text-white">
                Domaines professionnels qui vous intéressent * (sélection multiple)
              </label>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-3">
                Toutes les nouvelles publications de ces domaines s&apos;afficheront
                automatiquement sur votre page d&apos;accueil.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {domains.map((dom) => {
                  const checked = selectedDomains.includes(dom.id);
                  return (
                    <button
                      key={dom.id}
                      type="button"
                      onClick={() =>
                        toggleDomainSelection(
                          dom.id,
                          selectedDomains,
                          setSelectedDomains
                        )
                      }
                      className={cn(
                        "flex items-center justify-between gap-2.5 rounded-[10px] border p-3 text-left text-sm transition-all cursor-pointer",
                        checked
                          ? "border-primary bg-primary/10 text-slate-900 dark:text-white font-medium"
                          : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300"
                      )}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-white"
                          style={{ backgroundColor: calmDomainColor(dom.color_accent) }}
                        >
                          <DomainIcon name={dom.icon_name} className="h-3.5 w-3.5" />
                        </span>
                        <span className="truncate">{dom.name}</span>
                      </span>
                      {checked && (
                        <Check className="h-4 w-4 shrink-0 text-primary" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Initial Skills, Project & Certification */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Compétences techniques (séparées par des virgules)
                </label>
                <input
                  type="text"
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                  placeholder="C, Python, SolidWorks, TIA Portal, Bus CAN..."
                  className="tb-input"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                    Projet réalisé (facultatif — Portfolio)
                  </label>
                  <input
                    type="text"
                    value={initialProjectTitle}
                    onChange={(e) => setInitialProjectTitle(e.target.value)}
                    placeholder="Ex : Robot suiveur STM32"
                    className="tb-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                    Certification (facultatif)
                  </label>
                  <input
                    type="text"
                    value={initialCertName}
                    onChange={(e) => setInitialCertName(e.target.value)}
                    placeholder="Ex : Habilitation B1V, TOEIC, AWS..."
                    className="tb-input"
                  />
                </div>
              </div>
              {initialProjectTitle && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                    Courte description du projet
                  </label>
                  <textarea
                    rows={2}
                    value={initialProjectDesc}
                    onChange={(e) => setInitialProjectDesc(e.target.value)}
                    placeholder="Technologies utilisées et résultats obtenus..."
                    className="tb-input"
                  />
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full tb-btn-primary py-3.5 text-sm sm:text-base"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Création du profil en cours...</span>
                </>
              ) : (
                <>
                  <span>Créer mon compte et découvrir mon fil personnalisé</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleCompanySubmit} className="mt-7 space-y-6">
            <div>
              <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">
                Créer un espace Entreprise
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Présentez vos activités, vos enjeux industriels, vos offres de
                recrutement et vos formations/visites destinées aux étudiants.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Nom de l&apos;entreprise *
                </label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Ex : Mecatronic Systems SAS"
                  className="tb-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Nom du référent RH / Technique *
                </label>
                <input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Sophie Bernard"
                  className="tb-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  E-mail professionnel *
                </label>
                <input
                  type="email"
                  required
                  value={compEmail}
                  onChange={(e) => setCompEmail(e.target.value)}
                  placeholder="contact@entreprise.fr"
                  className="tb-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Mot de passe *
                </label>
                <input
                  type="password"
                  required
                  value={compPassword}
                  onChange={(e) => setCompPassword(e.target.value)}
                  placeholder="Minimum 6 caractères"
                  className="tb-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Secteur principal *
                </label>
                <input
                  type="text"
                  required
                  value={compSector}
                  onChange={(e) => setCompSector(e.target.value)}
                  placeholder="Équipementier automobile, Bureau d'études..."
                  className="tb-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Ville / Siège *
                </label>
                <input
                  type="text"
                  required
                  value={compCity}
                  onChange={(e) => setCompCity(e.target.value)}
                  placeholder="Lyon, Grenoble, Nantes..."
                  className="tb-input"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Site web
                </label>
                <input
                  type="url"
                  value={compWebsite}
                  onChange={(e) => setCompWebsite(e.target.value)}
                  placeholder="https://www.entreprise.fr"
                  className="tb-input"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Présentation générale de l&apos;entreprise *
                </label>
                <textarea
                  rows={3}
                  required
                  value={compDescription}
                  onChange={(e) => setCompDescription(e.target.value)}
                  placeholder="Présentez vos produits, métiers et environnement technique..."
                  className="tb-input"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Vos principaux enjeux techniques & besoins en compétences (facultatif)
                </label>
                <textarea
                  rows={2}
                  value={compChallenges}
                  onChange={(e) => setCompChallenges(e.target.value)}
                  placeholder="Ex : Modernisation de bancs de test, recrutement de profils embarqués..."
                  className="tb-input"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">
                Domaines professionnels associés à votre entreprise * (plusieurs choix possibles)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {domains.map((dom) => {
                  const checked = compDomains.includes(dom.id);
                  return (
                    <button
                      key={dom.id}
                      type="button"
                      onClick={() =>
                        toggleDomainSelection(dom.id, compDomains, setCompDomains)
                      }
                      className={cn(
                        "flex items-center justify-between gap-2.5 rounded-[10px] border p-3 text-left text-sm transition-all cursor-pointer",
                        checked
                          ? "border-emerald-500 bg-emerald-500/10 text-slate-900 dark:text-white font-medium"
                          : "border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                      )}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <span
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-white"
                          style={{ backgroundColor: calmDomainColor(dom.color_accent) }}
                        >
                          <DomainIcon name={dom.icon_name} className="h-3.5 w-3.5" />
                        </span>
                        <span className="truncate">{dom.name}</span>
                      </span>
                      {checked && (
                        <Check className="h-4 w-4 shrink-0 text-emerald-600" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full tb-btn-primary py-3.5 text-sm sm:text-base"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Ouverture de l&apos;espace entreprise...</span>
                </>
              ) : (
                <>
                  <span>Créer l&apos;espace Entreprise</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        )}

            <p className="mt-6 text-center text-sm text-muted-foreground">
              Déjà inscrit(e) ?{" "}
              <Link
                href="/login"
                className="font-semibold text-primary hover:underline"
              >
                Se connecter
              </Link>
            </p>
          </div>

          <aside className="lg:sticky lg:top-24 space-y-4">
            <LivePreviewCard
              complete={liveComplete}
              label={
                roleTab === "candidate"
                  ? "Aperçu en direct · Carte Candidat"
                  : "Aperçu en direct · Carte Entreprise"
              }
            >
              {roleTab === "candidate" ? (
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="liquid-glass flex size-11 shrink-0 items-center justify-center rounded-2xl font-mono text-xs font-semibold text-primary">
                      {initials}
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="text-sm font-semibold leading-5 text-foreground">
                        <PreviewValue
                          name="fullName"
                          placeholder="Prénom & Nom"
                        />
                      </p>
                      <p className="text-xs leading-5 text-muted-foreground">
                        <PreviewValue
                          name="headline"
                          placeholder="Spécialité · Établissement"
                        />
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1 rounded-full bg-subtle border border-border px-2.5 py-0.5 text-[11px] text-foreground/85">
                      <GraduationCap className="size-3 text-primary" />
                      {studyLevel}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs">
                      <MapPin className="size-3 shrink-0" />
                      <PreviewValue name="city" placeholder="Ville" />
                    </span>
                  </div>

                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Mail className="size-3 shrink-0" aria-hidden="true" />
                    <PreviewValue
                      name="email"
                      placeholder="vous@ecole-ingenieur.fr"
                      transform={(v) => v.toLowerCase()}
                    />
                  </p>

                  {selectedCandidateDomainObjs.length > 0 && (
                    <div className="pt-2 border-t border-border/70">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground mb-1.5">
                        Fil personnalisé ({selectedCandidateDomainObjs.length})
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedCandidateDomainObjs.map((dom) => (
                          <span
                            key={dom.id}
                            className="inline-flex items-center gap-1 rounded-full bg-subtle border border-border px-2 py-0.5 text-[11px] text-foreground/85"
                          >
                            <span
                              className="h-1.5 w-1.5 rounded-full"
                              style={{ backgroundColor: calmDomainColor(dom.color_accent) }}
                            />
                            {dom.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {previewSkills.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {previewSkills.map((sk) => (
                        <span
                          key={sk}
                          className="rounded-md bg-subtle border border-border px-1.5 py-0.5 font-mono text-[10px] text-foreground/75"
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="liquid-glass flex size-11 shrink-0 items-center justify-center rounded-2xl font-mono text-xs font-semibold text-primary">
                      {initials}
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="text-sm font-semibold leading-5 text-foreground">
                        <PreviewValue
                          name="companyName"
                          placeholder="Nom de l'entreprise"
                        />
                      </p>
                      <p className="text-xs leading-5 text-muted-foreground">
                        <PreviewValue
                          name="sectorCity"
                          placeholder="Secteur · Ville"
                        />
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-muted-foreground">
                    Référent :{" "}
                    <PreviewValue
                      name="contactName"
                      placeholder="Responsable RH / Tech"
                      className="text-foreground/90 font-medium"
                    />
                  </p>

                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Mail className="size-3 shrink-0" aria-hidden="true" />
                    <PreviewValue
                      name="email"
                      placeholder="contact@entreprise.fr"
                      transform={(v) => v.toLowerCase()}
                    />
                  </p>

                  {selectedCompanyDomainObjs.length > 0 && (
                    <div className="pt-2 border-t border-border/70">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground mb-1.5">
                        Domaines associés ({selectedCompanyDomainObjs.length})
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedCompanyDomainObjs.map((dom) => (
                          <span
                            key={dom.id}
                            className="inline-flex items-center gap-1 rounded-full bg-subtle border border-border px-2 py-0.5 text-[11px] text-foreground/85"
                          >
                            <span
                              className="h-1.5 w-1.5 rounded-full"
                              style={{ backgroundColor: calmDomainColor(dom.color_accent) }}
                            />
                            {dom.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </LivePreviewCard>
          </aside>
        </div>
      </PreviewProvider>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 text-center text-sm text-slate-500">
          Chargement...
        </div>
      }
    >
      <SignupFormContent />
    </Suspense>
  );
}
