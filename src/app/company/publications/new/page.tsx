"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Briefcase, Check, Code2, GraduationCap, Send } from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { TubelightTabBar } from "@/components/ui/tubelight-navbar";
import type {
  OpportunityType,
  PublicationType,
  StudyLevel,
} from "@/lib/types";
import { cn, OPPORTUNITY_TYPE_LABELS } from "@/lib/utils";

const STUDY_LEVELS: StudyLevel[] = [
  "3e année",
  "4e année",
  "5e année",
  "Master / Ingénieur",
  "Jeune diplômé",
  "Professionnel",
];

function PublicationBuilderContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit") ?? undefined;

  const {
    currentUser,
    currentCompany,
    domains,
    publications,
    savePublication,
    loginAsDemoRole,
  } = usePlatform();

  const [mode, setMode] = useState<"offer" | "activity" | "mini_project">(
    "offer"
  );
  const [title, setTitle] = useState("");
  const [shortDesc, setShortDesc] = useState("");
  const [fullDesc, setFullDesc] = useState("");
  const [location, setLocation] = useState(currentCompany?.city ?? "Lyon");
  const [domainIds, setDomainIds] = useState<string[]>(
    currentCompany?.domain_ids ?? ["dom-auto"]
  );
  const [studyLevels, setStudyLevels] = useState<StudyLevel[]>([
    "4e année",
    "5e année",
  ]);
  const [specialtiesInput, setSpecialtiesInput] = useState(
    "Génie Électrique, Systèmes Embarqués"
  );
  const [deadlineDate, setDeadlineDate] = useState("2027-02-28");

  // Offer Specific (Section 4.2 + A, B, C)
  const [oppType, setOppType] = useState<OpportunityType>("pfe");
  const [missionsInput, setMissionsInput] = useState("");
  const [expRequired, setExpRequired] = useState("Débutant accepté");
  const [toolsInput, setToolsInput] = useState("C, STM32, Git");
  const [behavioralInput, setBehavioralInput] = useState(
    "Rigueur, Esprit d'équipe"
  );
  const [mandatorySkills, setMandatorySkills] = useState("Langage C, Électronique");
  const [desirableSkills, setDesirableSkills] = useState("Bus CAN, Simulink");
  const [postHireSkills, setPostHireSkills] = useState("ISO 26262, AUTOSAR");
  const [recTrainingTitle, setRecTrainingTitle] = useState("");
  const [recTrainingProvider, setRecTrainingProvider] = useState("");
  const [attachMiniProj, setAttachMiniProj] = useState(false);
  const [inlineMpTitle, setInlineMpTitle] = useState("");
  const [inlineMpInstructions, setInlineMpInstructions] = useState("");

  // Activity Specific (Section 4.3 — 14 fields)
  const [activityCategory, setActivityCategory] = useState<
    | "online_training"
    | "in_person_training"
    | "company_visit"
    | "meetup"
    | "event"
  >("company_visit");
  const [subType, setSubType] = useState("Visite d'usine & laboratoire");
  const [targetAudience, setTargetAudience] = useState(
    "Étudiants 3e, 4e et 5e année"
  );
  const [eventDate, setEventDate] = useState("2027-01-20");
  const [duration, setDuration] = useState("3 heures (14h00 – 17h00)");
  const [venueOrLink, setVenueOrLink] = useState("");
  const [seatsTotal, setSeatsTotal] = useState(25);
  const [conditions, setConditions] = useState("Carte étudiante requise.");
  const [priceInfo, setPriceInfo] = useState("Gratuit");
  const [regModalities, setRegModalities] = useState(
    "Inscription directe sur TalentBridge"
  );

  // Standalone Mini-project Specific
  const [mpObjectives, setMpObjectives] = useState("");
  const [mpSkills, setMpSkills] = useState("");
  const [mpInstructions, setMpInstructions] = useState("");
  const [mpDeliverables, setMpDeliverables] = useState(
    "Lien dépôt Git, README explicatif"
  );

  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!editId) return;
    const existing = publications.find((p) => p.id === editId);
    if (!existing) return;
    setTitle(existing.title);
    setShortDesc(existing.short_description);
    setFullDesc(existing.full_description);
    setLocation(existing.location);
    setDomainIds(existing.domain_ids);
    setStudyLevels(existing.target_study_levels);
    setSpecialtiesInput(existing.target_specialties.join(", "));
    if (existing.publication_type === "offer" && existing.offer_details) {
      setMode("offer");
      setOppType(existing.offer_details.opportunity_type);
      setMissionsInput(existing.offer_details.missions.join("\n"));
      setExpRequired(existing.offer_details.experience_required);
      setToolsInput(existing.offer_details.software_and_tools.join(", "));
      setBehavioralInput(existing.offer_details.behavioral_skills.join(", "));
      setMandatorySkills(existing.offer_details.mandatory_skills.join(", "));
      setDesirableSkills(existing.offer_details.desirable_skills.join(", "));
      setPostHireSkills(existing.offer_details.post_hire_skills.join(", "));
    } else if (existing.publication_type === "mini_project" && existing.mini_project_details) {
      setMode("mini_project");
      setMpObjectives(existing.mini_project_details.objectives.join("\n"));
      setMpSkills(existing.mini_project_details.required_skills.join(", "));
      setMpInstructions(existing.mini_project_details.instructions);
      setMpDeliverables(
        existing.mini_project_details.expected_deliverables.join(", ")
      );
    } else if (existing.activity_details) {
      setMode("activity");
      setActivityCategory(existing.activity_details.activity_category);
      setSubType(existing.activity_details.sub_type);
      setTargetAudience(existing.activity_details.target_audience);
      setDuration(existing.activity_details.duration);
      setVenueOrLink(existing.activity_details.venue_or_online_link);
      setSeatsTotal(existing.activity_details.seats_total);
      setConditions(existing.activity_details.participation_conditions);
      setPriceInfo(existing.activity_details.price_info);
      setRegModalities(existing.activity_details.registration_modalities);
    }
  }, [editId, publications]);

  if (!currentUser || !currentCompany) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="tb-card p-8 space-y-4">
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">
            Publier sur TalentBridge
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

  const splitCsv = (v: string) =>
    v
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

  const splitLines = (v: string) =>
    v
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const pubType: PublicationType =
      mode === "offer"
        ? "offer"
        : mode === "mini_project"
          ? "mini_project"
          : activityCategory;

    const res = await savePublication({
      id: editId,
      publication_type: pubType,
      title: title.trim(),
      short_description: shortDesc.trim(),
      full_description: fullDesc.trim() || shortDesc.trim(),
      location: location.trim(),
      domain_ids: domainIds,
      target_study_levels: studyLevels,
      target_specialties: splitCsv(specialtiesInput),
      status: "published",
      deadline_date: deadlineDate
        ? new Date(deadlineDate).toISOString()
        : undefined,
      offer_details:
        mode === "offer"
          ? {
              opportunity_type: oppType,
              missions: splitLines(missionsInput),
              experience_required: expRequired.trim(),
              software_and_tools: splitCsv(toolsInput),
              behavioral_skills: splitCsv(behavioralInput),
              mandatory_skills: splitCsv(mandatorySkills),
              desirable_skills: splitCsv(desirableSkills),
              post_hire_skills: splitCsv(postHireSkills),
              recommended_trainings: recTrainingTitle.trim()
                ? [
                    {
                      title: recTrainingTitle.trim(),
                      provider:
                        recTrainingProvider.trim() || currentCompany.name,
                      duration: "Module recommandé",
                    },
                  ]
                : [],
            }
          : undefined,
      attached_mini_projects:
        mode === "offer" && attachMiniProj && inlineMpTitle.trim()
          ? [
              {
                id: `mp-${Date.now()}`,
                title: inlineMpTitle.trim(),
                description:
                  "Mini-projet pratique associé à l'offre pour valoriser les profils débutants.",
                objectives: ["Démontrer votre démarche technique concrète"],
                required_skills: splitCsv(mandatorySkills),
                instructions: inlineMpInstructions.trim(),
                expected_deliverables: ["Lien Git ou archive commentée"],
              },
            ]
          : undefined,
      activity_details:
        mode === "activity"
          ? {
              activity_category: activityCategory,
              sub_type: subType.trim(),
              target_audience: targetAudience.trim(),
              event_date: new Date(eventDate).toISOString(),
              duration: duration.trim(),
              venue_or_online_link: venueOrLink.trim() || location.trim(),
              is_online: activityCategory === "online_training",
              seats_total: Number(seatsTotal) || 25,
              seats_remaining: Number(seatsTotal) || 25,
              participation_conditions: conditions.trim(),
              price_info: priceInfo.trim() || "Gratuit",
              registration_modalities: regModalities.trim(),
            }
          : undefined,
      mini_project_details:
        mode === "mini_project"
          ? {
              id: `mp-${Date.now()}`,
              title: title.trim(),
              description: fullDesc.trim() || shortDesc.trim(),
              objectives: splitLines(mpObjectives),
              required_skills: splitCsv(mpSkills),
              instructions: mpInstructions.trim(),
              expected_deliverables: splitCsv(mpDeliverables),
            }
          : undefined,
    });

    if (!res.ok) {
      setErrorMsg(res.error ?? "Erreur lors de l'enregistrement.");
      return;
    }

    router.push("/company/dashboard");
  };

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10 space-y-6">
      <div>
        <Link
          href="/company/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-primary mb-2"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Retour au tableau de bord</span>
        </Link>
        <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white">
          {editId ? "Modifier la publication" : "Nouvelle publication Entreprise"}
        </h1>
      </div>

      {/* Mode Switcher (Tubelight Navbar Design) */}
      <div className="overflow-x-auto pb-1">
        <TubelightTabBar
          layoutId="pub-builder-lamp"
          activeKey={mode}
          onChange={setMode}
          items={[
            {
              key: "offer",
              label: "Offre de stage / PFE / emploi",
              icon: Briefcase,
            },
            {
              key: "activity",
              label: "Formation / Visite / Événement",
              icon: GraduationCap,
            },
            {
              key: "mini_project",
              label: "Mini-projet débutant",
              icon: Code2,
            },
          ]}
        />
      </div>

      <form onSubmit={handleSubmit} className="tb-card p-6 sm:p-8 space-y-6">
        {errorMsg && (
          <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200">
            {errorMsg}
          </p>
        )}

        {/* Common Core Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Titre de la publication *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex : Stage PFE — Conception Banc d'Essais Onduleur..."
              className="tb-input"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Description courte (affichée dans le fil d&apos;actualité) *
            </label>
            <textarea
              rows={2}
              required
              value={shortDesc}
              onChange={(e) => setShortDesc(e.target.value)}
              className="tb-input"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Description détaillée *
            </label>
            <textarea
              rows={4}
              required
              value={fullDesc}
              onChange={(e) => setFullDesc(e.target.value)}
              className="tb-input"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Localisation *
            </label>
            <input
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="tb-input"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Date limite de candidature / inscription
            </label>
            <input
              type="date"
              value={deadlineDate}
              onChange={(e) => setDeadlineDate(e.target.value)}
              className="tb-input"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Spécialités ciblées (séparées par des virgules)
            </label>
            <input
              type="text"
              value={specialtiesInput}
              onChange={(e) => setSpecialtiesInput(e.target.value)}
              className="tb-input"
            />
          </div>
        </div>

        {/* Multi-Domains Selector (Feeds Candidate Newsfeed) */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
          <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">
            Domaines professionnels associés * (détermine la diffusion dans les fils candidats)
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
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
                    "flex items-center justify-between rounded-[9px] border px-3 py-2 text-xs font-medium cursor-pointer",
                    selected
                      ? "border-primary bg-primary/10 text-slate-900 dark:text-white"
                      : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                  )}
                >
                  <span className="truncate">{dom.name}</span>
                  {selected && <Check className="h-3.5 w-3.5 text-primary" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Study Levels */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
            Niveaux d&apos;études concernés
          </label>
          <div className="flex flex-wrap gap-2">
            {STUDY_LEVELS.map((lvl) => {
              const active = studyLevels.includes(lvl);
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() =>
                    setStudyLevels((prev) =>
                      prev.includes(lvl)
                        ? prev.filter((item) => item !== lvl)
                        : [...prev, lvl]
                    )
                  }
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium cursor-pointer",
                    active
                      ? "border-primary bg-primary/12 text-primary"
                      : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                  )}
                >
                  {lvl}
                </button>
              );
            })}
          </div>
        </div>

        {/* MODE 1: OFFER SPECIFIC SECTIONS (A, B, C) */}
        {mode === "offer" && (
          <div className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Type d&apos;opportunité *
                </label>
                <select
                  value={oppType}
                  onChange={(e) => setOppType(e.target.value as OpportunityType)}
                  className="tb-input"
                >
                  {Object.entries(OPPORTUNITY_TYPE_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Expérience demandée
                </label>
                <input
                  type="text"
                  value={expRequired}
                  onChange={(e) => setExpRequired(e.target.value)}
                  className="tb-input"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Missions et responsabilités (1 ligne par mission)
                </label>
                <textarea
                  rows={3}
                  value={missionsInput}
                  onChange={(e) => setMissionsInput(e.target.value)}
                  placeholder="Concevoir le banc de test...\nAnalyser les mesures..."
                  className="tb-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Technologies & logiciels (virgules)
                </label>
                <input
                  type="text"
                  value={toolsInput}
                  onChange={(e) => setToolsInput(e.target.value)}
                  className="tb-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Compétences comportementales (virgules)
                </label>
                <input
                  type="text"
                  value={behavioralInput}
                  onChange={(e) => setBehavioralInput(e.target.value)}
                  className="tb-input"
                />
              </div>
            </div>

            {/* Rubrique A */}
            <div className="rounded-[12px] bg-subtle p-4 space-y-3">
                <h3 className="text-sm font-semibold text-foreground">
                  Distinction des compétences recherchées (virgules)
                </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-cyan-800 dark:text-cyan-300 mb-1">
                    Compétences indispensables
                  </label>
                  <input
                    type="text"
                    value={mandatorySkills}
                    onChange={(e) => setMandatorySkills(e.target.value)}
                    className="tb-input text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-amber-700 dark:text-amber-300 mb-1">
                    Compétences souhaitables
                  </label>
                  <input
                    type="text"
                    value={desirableSkills}
                    onChange={(e) => setDesirableSkills(e.target.value)}
                    className="tb-input text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-emerald-700 dark:text-emerald-300 mb-1">
                    Acquises après recrutement
                  </label>
                  <input
                    type="text"
                    value={postHireSkills}
                    onChange={(e) => setPostHireSkills(e.target.value)}
                    className="tb-input text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Rubrique B */}
            <div className="rounded-[12px] bg-subtle p-4 space-y-3">
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white cursor-pointer">
                <input
                  type="checkbox"
                  checked={attachMiniProj}
                  onChange={(e) => setAttachMiniProj(e.target.checked)}
                />
                <span>
                  B. Associer un mini-projet pratique destiné aux débutants
                </span>
              </label>
              {attachMiniProj && (
                <div className="space-y-2.5 pt-1">
                  <input
                    type="text"
                    value={inlineMpTitle}
                    onChange={(e) => setInlineMpTitle(e.target.value)}
                    placeholder="Titre du mini-projet..."
                    className="tb-input text-xs"
                  />
                  <textarea
                    rows={2}
                    value={inlineMpInstructions}
                    onChange={(e) => setInlineMpInstructions(e.target.value)}
                    placeholder="Consignes et livrables attendus..."
                    className="tb-input text-xs"
                  />
                </div>
              )}
            </div>

            {/* Rubrique C */}
            <div className="rounded-[12px] bg-subtle p-4 space-y-3">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                C. Formation recommandée pour préparer le poste (facultatif)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={recTrainingTitle}
                  onChange={(e) => setRecTrainingTitle(e.target.value)}
                  placeholder="Titre de la formation recommandée"
                  className="tb-input text-xs"
                />
                <input
                  type="text"
                  value={recTrainingProvider}
                  onChange={(e) => setRecTrainingProvider(e.target.value)}
                  placeholder="Organisme ou académie interne"
                  className="tb-input text-xs"
                />
              </div>
            </div>
          </div>
        )}

        {/* MODE 2: STUDENT ACTIVITY SPECIFIC (Section 4.3) */}
        {mode === "activity" && (
          <div className="pt-5 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Catégorie d&apos;activité *
              </label>
              <select
                value={activityCategory}
                onChange={(e) =>
                  setActivityCategory(
                    e.target.value as typeof activityCategory
                  )
                }
                className="tb-input"
              >
                <option value="online_training">Formation en ligne (cours, webinaire...)</option>
                <option value="in_person_training">Formation en présentiel (TP, manipulation...)</option>
                <option value="company_visit">Visite d&apos;entreprise (usine, labo...)</option>
                <option value="meetup">Rencontre professionnelle (ingénieurs...)</option>
                <option value="event">Événement / Conférence / JPO</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Format précis
              </label>
              <input
                type="text"
                value={subType}
                onChange={(e) => setSubType(e.target.value)}
                placeholder="Visite d'usine, Webinaire, Atelier TP..."
                className="tb-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Date de l&apos;activité *
              </label>
              <input
                type="date"
                required
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="tb-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Durée & horaires *
              </label>
              <input
                type="text"
                required
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="tb-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Lieu exact ou lien en ligne *
              </label>
              <input
                type="text"
                required
                value={venueOrLink}
                onChange={(e) => setVenueOrLink(e.target.value)}
                placeholder="Adresse de l'usine ou lien visioconférence"
                className="tb-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Nombre de places disponibles *
              </label>
              <input
                type="number"
                min={1}
                value={seatsTotal}
                onChange={(e) => setSeatsTotal(Number(e.target.value))}
                className="tb-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Public ciblé
              </label>
              <input
                type="text"
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                className="tb-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Prix éventuel
              </label>
              <input
                type="text"
                value={priceInfo}
                onChange={(e) => setPriceInfo(e.target.value)}
                className="tb-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Conditions de participation
              </label>
              <input
                type="text"
                value={conditions}
                onChange={(e) => setConditions(e.target.value)}
                className="tb-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Modalités d&apos;inscription
              </label>
              <input
                type="text"
                value={regModalities}
                onChange={(e) => setRegModalities(e.target.value)}
                className="tb-input"
              />
            </div>
          </div>
        )}

        {/* MODE 3: STANDALONE MINI-PROJECT */}
        {mode === "mini_project" && (
          <div className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Objectifs du mini-projet (1 par ligne) *
              </label>
              <textarea
                rows={3}
                required
                value={mpObjectives}
                onChange={(e) => setMpObjectives(e.target.value)}
                className="tb-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Compétences nécessaires (virgules) *
              </label>
              <input
                type="text"
                required
                value={mpSkills}
                onChange={(e) => setMpSkills(e.target.value)}
                className="tb-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Consignes de réalisation *
              </label>
              <textarea
                rows={3}
                required
                value={mpInstructions}
                onChange={(e) => setMpInstructions(e.target.value)}
                className="tb-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Livrables attendus (virgules) *
              </label>
              <input
                type="text"
                required
                value={mpDeliverables}
                onChange={(e) => setMpDeliverables(e.target.value)}
                className="tb-input"
              />
            </div>
          </div>
        )}

        <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <Link href="/company/dashboard" className="tb-btn-secondary text-sm">
            Annuler
          </Link>
          <button type="submit" className="tb-btn-primary text-sm px-6">
            <Send className="h-4 w-4" />
            <span>
              {editId ? "Mettre à jour" : "Publier dans les domaines sélectionnés"}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}

export default function NewPublicationPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-sm text-slate-500">
          Chargement de l&apos;éditeur...
        </div>
      }
    >
      <PublicationBuilderContent />
    </Suspense>
  );
}
