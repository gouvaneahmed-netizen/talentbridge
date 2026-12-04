"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  Briefcase,
  Check,
  Code2,
  Download,
  FileUp,
  Plus,
  Save,
  Trash2,
  UserCircle2,
} from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import {
  LivePreviewCard,
  LivePreviewForm,
  PreviewProvider,
  PreviewValue,
} from "@/components/ui/live-preview-form";
import type { CandidateStatus, StudyLevel } from "@/lib/types";
import { cn } from "@/lib/utils";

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

export default function CandidateProfileEditorPage() {
  const {
    currentUser,
    currentCandidate,
    domains,
    updateCandidateProfile,
    addCandidateExperience,
    removeCandidateExperience,
    addPortfolioProject,
    removePortfolioProject,
    addCandidateCertification,
    removeCandidateCertification,
    uploadCandidateCv,
    openSignedCv,
    loginAsDemoRole,
  } = usePlatform();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [headline, setHeadline] = useState("");
  const [bio, setBio] = useState("");
  const [institution, setInstitution] = useState("");
  const [degreeSpecialty, setDegreeSpecialty] = useState("");
  const [studyLevel, setStudyLevel] = useState<StudyLevel>("5e année");
  const [city, setCity] = useState("");
  const [candidateStatus, setCandidateStatus] =
    useState<CandidateStatus>("student");
  const [techSkillsInput, setTechSkillsInput] = useState("");
  const [softSkillsInput, setSoftSkillsInput] = useState("");
  const [domainIds, setDomainIds] = useState<string[]>([]);

  // New Portfolio Project Form
  const [projTitle, setProjTitle] = useState("");
  const [projType, setProjType] = useState<"academic" | "personal">("academic");
  const [projDesc, setProjDesc] = useState("");
  const [projTech, setProjTech] = useState("");
  const [projOutcomes, setProjOutcomes] = useState("");
  const [projUrl, setProjUrl] = useState("");

  // New Experience / Internship Form
  const [expKind, setExpKind] = useState<"internship" | "experience">(
    "internship"
  );
  const [expRole, setExpRole] = useState("");
  const [expComp, setExpComp] = useState("");
  const [expLoc, setExpLoc] = useState("");
  const [expStart, setExpStart] = useState("");
  const [expEnd, setExpEnd] = useState("");
  const [expDesc, setExpDesc] = useState("");
  const [expTech, setExpTech] = useState("");

  // New Certification Form
  const [certName, setCertName] = useState("");
  const [certIssuer, setCertIssuer] = useState("");
  const [certDate, setCertDate] = useState("");

  useEffect(() => {
    if (!currentCandidate) return;
    setFirstName(currentCandidate.first_name);
    setLastName(currentCandidate.last_name);
    setHeadline(currentCandidate.headline);
    setBio(currentCandidate.bio);
    setInstitution(currentCandidate.institution);
    setDegreeSpecialty(currentCandidate.degree_specialty);
    setStudyLevel(currentCandidate.study_level);
    setCity(currentCandidate.city);
    setCandidateStatus(currentCandidate.candidate_status);
    setTechSkillsInput(currentCandidate.technical_skills.join(", "));
    setSoftSkillsInput(currentCandidate.soft_skills.join(", "));
    setDomainIds(currentCandidate.domain_ids);
  }, [currentCandidate]);

  if (!currentUser || !currentCandidate) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="tb-card p-8 space-y-4">
          <UserCircle2 className="h-10 w-10 text-primary mx-auto" />
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">
            Profil Professionnel & Portfolio Candidat
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Connectez-vous avec un compte candidat pour modifier votre profil,
            votre CV PDF et votre portfolio de projets.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => loginAsDemoRole("candidate")}
              className="tb-btn-primary text-sm"
            >
              Ouvrir le profil Candidat Démo
            </button>
            <Link href="/login" className="tb-btn-secondary text-sm">
              Se connecter
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleSaveMainProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateCandidateProfile({
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      headline: headline.trim(),
      bio: bio.trim(),
      institution: institution.trim(),
      degree_specialty: degreeSpecialty.trim(),
      study_level: studyLevel,
      city: city.trim(),
      candidate_status: candidateStatus,
      technical_skills: techSkillsInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      soft_skills: softSkillsInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      domain_ids: domainIds,
    });
  };

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projTitle.trim()) return;
    await addPortfolioProject({
      project_type: projType,
      title: projTitle.trim(),
      description: projDesc.trim(),
      technologies: projTech
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      outcomes_results: projOutcomes.trim(),
      project_url: projUrl.trim() || undefined,
    });
    setProjTitle("");
    setProjDesc("");
    setProjTech("");
    setProjOutcomes("");
    setProjUrl("");
  };

  const handleAddExp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expRole.trim() || !expComp.trim()) return;
    await addCandidateExperience({
      kind: expKind,
      role_title: expRole.trim(),
      company_name: expComp.trim(),
      location: expLoc.trim(),
      start_date: expStart.trim() || "2026",
      end_date: expEnd.trim() || undefined,
      is_current: !expEnd.trim(),
      description: expDesc.trim(),
      technologies: expTech
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    });
    setExpRole("");
    setExpComp("");
    setExpLoc("");
    setExpStart("");
    setExpEnd("");
    setExpDesc("");
    setExpTech("");
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-primary">
            Espace Candidat · Profil & Portfolio
          </span>
          <h1 className="mt-1 text-3xl font-semibold text-slate-900 dark:text-white">
            Mon profil professionnel, CV PDF & Portfolio
          </h1>
        </div>
        <Link
          href={`/candidates/${currentCandidate.id}`}
          className="tb-btn-secondary text-xs sm:text-sm"
        >
          Aperçu recruteur de mon profil →
        </Link>
      </div>

      {/* 1. CV PDF Uploader & Signed Download (Blueprint Vol 3 Ch.7) */}
      <section className="tb-card p-6 sm:p-7">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              CV téléchargeable au format PDF (Stockage sécurisé)
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Votre CV est stocké de manière privée et transmis automatiquement
              aux entreprises auprès desquelles vous postulez.
            </p>
            {currentCandidate.cv_file_name && (
              <p className="mt-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Fichier actif : {currentCandidate.cv_file_name}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {currentCandidate.cv_storage_path && (
              <button
                type="button"
                onClick={() =>
                  openSignedCv(
                    currentCandidate.cv_storage_path,
                    currentCandidate.cv_file_name
                  )
                }
                className="tb-btn-secondary text-xs py-2.5"
              >
                <Download className="h-4 w-4 text-primary" />
                <span>Télécharger mon CV PDF</span>
              </button>
            )}
            <label className="tb-btn-primary text-xs py-2.5 cursor-pointer">
              <FileUp className="h-4 w-4" />
              <span>Téléverser un CV (PDF)</span>
              <input
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) uploadCandidateCv(file);
                }}
              />
            </label>
          </div>
        </div>
      </section>

      {/* 2. Main Identity, Formation, Skills & Domains of Interest */}
      <PreviewProvider
        values={{
          fullName: `${firstName} ${lastName}`.trim(),
          headline,
          academic:
            degreeSpecialty && institution
              ? `${degreeSpecialty} · ${institution}`
              : degreeSpecialty || institution,
          city,
        }}
      >
        <form
          onSubmit={handleSaveMainProfile}
          className="tb-card p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <h2 className="text-xl font-semibold text-foreground">
              Informations personnelles, formation académique & compétences
            </h2>
            <span className="font-mono text-[11px] uppercase tracking-wider text-primary">
              Aperçu temps réel activé
            </span>
          </div>

          <LivePreviewCard
            complete={Boolean(firstName.trim() && lastName.trim() && headline.trim())}
            label="Aperçu carte recruteur en direct"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="liquid-glass flex size-11 shrink-0 items-center justify-center rounded-2xl font-mono text-xs font-semibold text-primary">
                  {`${firstName[0] ?? ""}${lastName[0] ?? ""}`.toUpperCase() || "TB"}
                </div>
                <div className="min-w-0 space-y-0.5">
                  <p className="text-sm font-semibold text-foreground">
                    <PreviewValue name="fullName" placeholder="Prénom & Nom" />
                  </p>
                  <p className="text-xs text-muted-foreground">
                    <PreviewValue name="headline" placeholder="Titre professionnel" />
                  </p>
                </div>
              </div>
              <div className="text-xs text-muted-foreground space-y-0.5 sm:text-right">
                <p>
                  <PreviewValue name="academic" placeholder="Spécialité · Établissement" />
                </p>
                <p>
                  {studyLevel} · <PreviewValue name="city" placeholder="Ville" />
                </p>
              </div>
            </div>
          </LivePreviewCard>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Prénom
            </label>
            <input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="tb-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Nom
            </label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="tb-input"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Titre professionnel
            </label>
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="tb-input"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Présentation personnelle
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="tb-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Établissement de formation
            </label>
            <input
              type="text"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              className="tb-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Diplôme / Spécialité
            </label>
            <input
              type="text"
              value={degreeSpecialty}
              onChange={(e) => setDegreeSpecialty(e.target.value)}
              className="tb-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Niveau d&apos;études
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
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Statut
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
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Ville
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="tb-input"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Compétences techniques (séparées par des virgules)
            </label>
            <input
              type="text"
              value={techSkillsInput}
              onChange={(e) => setTechSkillsInput(e.target.value)}
              className="tb-input"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Compétences transversales (séparées par des virgules)
            </label>
            <input
              type="text"
              value={softSkillsInput}
              onChange={(e) => setSoftSkillsInput(e.target.value)}
              className="tb-input"
            />
          </div>
        </div>

        {/* Domains of Interest */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
          <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">
            Mes domaines professionnels d&apos;intérêt (alimentent mon fil d&apos;actualité)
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
                  <span className="flex items-center gap-2 truncate">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: dom.color_accent }}
                    />
                    <span className="truncate">{dom.name}</span>
                  </span>
                  {selected && <Check className="h-4 w-4 text-primary shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" className="tb-btn-primary text-sm">
            <Save className="h-4 w-4" />
            <span>Enregistrer mon profil</span>
          </button>
        </div>
      </form>
      </PreviewProvider>

      {/* 3. PORTFOLIO DE PROJETS ACADÉMIQUES & PERSONNELS */}
      <section className="tb-card p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-2">
          <Code2 className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            Portfolio — Projets académiques et personnels ({currentCandidate.projects.length})
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {currentCandidate.projects.map((proj) => (
            <div
              key={proj.id}
              className="rounded-[12px] border border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary">
                    {proj.project_type === "academic"
                      ? "Projet académique"
                      : "Projet personnel"}
                  </span>
                  <button
                    type="button"
                    onClick={() => removePortfolioProject(proj.id)}
                    aria-label="Supprimer le projet"
                    className="text-slate-400 hover:text-foreground cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <h3 className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
                  {proj.title}
                </h3>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {proj.description}
                </p>
                {proj.outcomes_results && (
                  <p className="mt-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    Résultats : {proj.outcomes_results}
                  </p>
                )}
              </div>
              <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-1.5">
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

        <form
          onSubmit={handleAddProject}
          className="rounded-[12px] bg-subtle p-5 border border-slate-200/70 dark:border-slate-800 space-y-3"
        >
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Ajouter un projet au portfolio
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={projTitle}
              onChange={(e) => setProjTitle(e.target.value)}
              placeholder="Titre du projet *"
              className="tb-input text-xs sm:col-span-2"
            />
            <select
              value={projType}
              onChange={(e) =>
                setProjType(e.target.value as "academic" | "personal")
              }
              className="tb-input text-xs"
            >
              <option value="academic">Projet académique</option>
              <option value="personal">Projet personnel</option>
            </select>
          </div>
          <textarea
            rows={2}
            required
            value={projDesc}
            onChange={(e) => setProjDesc(e.target.value)}
            placeholder="Description du projet et problématique résolue *"
            className="tb-input text-xs"
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={projTech}
              onChange={(e) => setProjTech(e.target.value)}
              placeholder="Technologies (ex : STM32, C, KiCad)"
              className="tb-input text-xs"
            />
            <input
              type="text"
              value={projOutcomes}
              onChange={(e) => setProjOutcomes(e.target.value)}
              placeholder="Résultats mesurables obtenus"
              className="tb-input text-xs"
            />
            <input
              type="url"
              value={projUrl}
              onChange={(e) => setProjUrl(e.target.value)}
              placeholder="Lien GitHub / Démo (facultatif)"
              className="tb-input text-xs"
            />
          </div>
          <button type="submit" className="tb-btn-secondary text-xs">
            <Plus className="h-3.5 w-3.5" />
            Ajouter au portfolio
          </button>
        </form>
      </section>

      {/* 4. EXPÉRIENCES & STAGES + CERTIFICATIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="tb-card p-6 space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white">
            <Briefcase className="h-5 w-5 text-emerald-600" />
            Stages réalisés & Expériences ({currentCandidate.experiences.length})
          </h2>

          <div className="space-y-3">
            {currentCandidate.experiences.map((exp) => (
              <div
                key={exp.id}
                className="rounded-[10px] border border-slate-200 dark:border-slate-800 p-3.5 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {exp.role_title} · {exp.company_name}
                    </p>
                    <p className="text-slate-500">
                      {exp.start_date} – {exp.end_date || "Présent"} · {exp.location}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeCandidateExperience(exp.id)}
                    className="text-slate-400 hover:text-foreground cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="mt-1.5 text-slate-600 dark:text-slate-300">
                  {exp.description}
                </p>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleAddExp}
            className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5"
          >
            <div className="grid grid-cols-2 gap-2">
              <select
                value={expKind}
                onChange={(e) =>
                  setExpKind(e.target.value as "internship" | "experience")
                }
                className="tb-input text-xs"
              >
                <option value="internship">Stage</option>
                <option value="experience">Expérience pro</option>
              </select>
              <input
                type="text"
                required
                value={expRole}
                onChange={(e) => setExpRole(e.target.value)}
                placeholder="Intitulé *"
                className="tb-input text-xs"
              />
              <input
                type="text"
                required
                value={expComp}
                onChange={(e) => setExpComp(e.target.value)}
                placeholder="Entreprise *"
                className="tb-input text-xs"
              />
              <input
                type="text"
                value={expLoc}
                onChange={(e) => setExpLoc(e.target.value)}
                placeholder="Ville"
                className="tb-input text-xs"
              />
              <input
                type="text"
                value={expStart}
                onChange={(e) => setExpStart(e.target.value)}
                placeholder="Début (ex : Avril 2026)"
                className="tb-input text-xs"
              />
              <input
                type="text"
                value={expEnd}
                onChange={(e) => setExpEnd(e.target.value)}
                placeholder="Fin (ex : Août 2026)"
                className="tb-input text-xs"
              />
            </div>
            <textarea
              rows={2}
              value={expDesc}
              onChange={(e) => setExpDesc(e.target.value)}
              placeholder="Missions réalisées..."
              className="tb-input text-xs"
            />
            <button type="submit" className="tb-btn-secondary text-xs">
              <Plus className="h-3.5 w-3.5" />
              Ajouter ce stage / expérience
            </button>
          </form>
        </section>

        <section className="tb-card p-6 space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white">
            <Award className="h-5 w-5 text-amber-600" />
            Certifications ({currentCandidate.certifications.length})
          </h2>

          <div className="space-y-2.5">
            {currentCandidate.certifications.map((cert) => (
              <div
                key={cert.id}
                className="flex items-center justify-between rounded-[10px] border border-slate-200 dark:border-slate-800 p-3 text-xs"
              >
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {cert.name}
                  </p>
                  <p className="text-slate-500">
                    {cert.issuer} · {cert.issue_date}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeCandidateCertification(cert.id)}
                  className="text-slate-400 hover:text-foreground cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-border">
            <LivePreviewForm
              layout="stack"
              fields={[
                {
                  name: "certName",
                  label: "Nom de la certification *",
                  placeholder: "Ex : Habilitation B1V, AWS, TOEIC",
                  required: true,
                },
                {
                  name: "certIssuer",
                  label: "Organisme délivreur",
                  placeholder: "Ex : APAVE, AWS, ETS",
                  required: false,
                },
                {
                  name: "certDate",
                  label: "Date d'obtention",
                  placeholder: "Ex : Mai 2026",
                  required: false,
                },
              ]}
              values={{ certName, certIssuer, certDate }}
              onChange={(field, val) => {
                if (field === "certName") setCertName(val);
                if (field === "certIssuer") setCertIssuer(val);
                if (field === "certDate") setCertDate(val);
              }}
              onSubmit={async (vals) => {
                if (!vals.certName?.trim()) return;
                await addCandidateCertification({
                  name: vals.certName.trim(),
                  issuer: vals.certIssuer?.trim() || "Organisme certifié",
                  issue_date: vals.certDate?.trim() || "2026",
                });
                setCertName("");
                setCertIssuer("");
                setCertDate("");
              }}
              submitLabel="Ajouter la certification"
              submittingLabel="Ajout en cours…"
              submittedLabel="Certification ajoutée"
              previewLabel="Aperçu du badge certification"
              renderPreview={() => (
                <div className="flex items-start gap-3">
                  <div className="liquid-glass flex size-10 shrink-0 items-center justify-center rounded-xl text-primary">
                    <Award className="size-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="text-sm font-semibold text-foreground leading-5">
                      <PreviewValue name="certName" placeholder="Nom de la certification" />
                    </p>
                    <p className="text-xs text-muted-foreground">
                      <PreviewValue name="certIssuer" placeholder="Organisme" />{" "}
                      · <PreviewValue name="certDate" placeholder="2026" />
                    </p>
                  </div>
                </div>
              )}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
