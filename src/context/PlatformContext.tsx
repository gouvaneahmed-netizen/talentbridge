"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  INITIAL_APPLICATIONS,
  INITIAL_CANDIDATES,
  INITIAL_COMPANIES,
  INITIAL_DOMAINS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PUBLICATIONS,
  INITIAL_REGISTRATIONS,
  INITIAL_REPORTS,
  INITIAL_USERS,
} from "@/lib/seed-data";
import { slugify } from "@/lib/utils";
import type {
  ActivityRegistrationRecord,
  ApplicationRecord,
  ApplicationStatus,
  CandidateCertification,
  CandidateExperience,
  CandidateProfile,
  CandidateStatus,
  Company,
  Domain,
  ModerationReport,
  NotificationItem,
  PortfolioProject,
  Publication,
  PublicationType,
  RegistrationStatus,
  StudyLevel,
  UserProfile,
  UserRole,
  VerificationStatus,
} from "@/lib/types";

const STORAGE_KEY = "talentbridge_platform_state_v1";

interface LocalPersistedState {
  users: UserProfile[];
  domains: Domain[];
  candidates: CandidateProfile[];
  companies: Company[];
  publications: Publication[];
  applications: ApplicationRecord[];
  registrations: ActivityRegistrationRecord[];
  favoritesByUser: Record<string, string[]>;
  followsByUser: Record<string, string[]>;
  notifications: NotificationItem[];
  reports: ModerationReport[];
  cvDataUrls: Record<string, string>;
  passwordHashesByEmail: Record<string, string>;
  activeUserId: string | null;
}

export interface FeedFilterOptions {
  publicationType?: PublicationType | "all";
  domainId?: string | "all";
  location?: string;
  studyLevel?: StudyLevel | "all";
  specialty?: string;
  dateWindowDays?: number | "all";
  searchQuery?: string;
  includeFollowedCompanies?: boolean;
}

export interface CandidateSignupPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  institution: string;
  degreeSpecialty: string;
  studyLevel: StudyLevel;
  city: string;
  candidateStatus: CandidateStatus;
  domainIds: string[];
  technicalSkills: string[];
  initialProjectTitle?: string;
  initialProjectDesc?: string;
  initialCertName?: string;
}

export interface CompanySignupPayload {
  companyName: string;
  contactName: string;
  email: string;
  password: string;
  sector: string;
  city: string;
  websiteUrl?: string;
  description: string;
  domainIds: string[];
  technicalChallenges?: string;
}

interface ToastMessage {
  type: "success" | "error" | "info";
  text: string;
}

interface PlatformContextValue {
  isHydrated: boolean;
  isLiveSupabase: boolean;
  currentUser: UserProfile | null;
  currentCandidate: CandidateProfile | null;
  currentCompany: Company | null;
  domains: Domain[];
  companies: Company[];
  publications: Publication[];
  candidates: CandidateProfile[];
  users: UserProfile[];
  applications: ApplicationRecord[];
  registrations: ActivityRegistrationRecord[];
  favoriteIds: string[];
  followedCompanyIds: string[];
  notifications: NotificationItem[];
  reports: ModerationReport[];
  toast: ToastMessage | null;
  showToast: (text: string, type?: ToastMessage["type"]) => void;
  clearToast: () => void;

  // Auth (2-Step Email Verification Code + 1-Click Demo Roles)
  requestLoginOtp: (
    email: string,
    password: string
  ) => Promise<{
    ok: boolean;
    challengeToken?: string;
    deliveryChannel?: "supabase" | "email" | "local_dev";
    devCode?: string;
    error?: string;
  }>;
  verifyLoginOtp: (params: {
    email: string;
    code: string;
    challengeToken?: string;
  }) => Promise<{ ok: boolean; redirectTo?: string; error?: string }>;
  resendLoginOtp: (email: string) => Promise<{
    ok: boolean;
    challengeToken?: string;
    deliveryChannel?: "supabase" | "email" | "local_dev";
    devCode?: string;
    error?: string;
  }>;
  loginWithOAuth: (provider: "google" | "github") => Promise<void>;
  loginAsDemoRole: (role: UserRole) => string;
  registerCandidate: (
    payload: CandidateSignupPayload
  ) => Promise<{ ok: boolean; redirectTo?: string; requiresEmailVerify?: boolean; error?: string }>;
  registerCompany: (
    payload: CompanySignupPayload
  ) => Promise<{ ok: boolean; redirectTo?: string; requiresEmailVerify?: boolean; error?: string }>;
  logout: () => Promise<void>;

  // Deterministic Feed & Lookups
  getCandidateFeed: (filters?: FeedFilterOptions) => Publication[];
  getCompanyById: (id: string) => Company | undefined;
  getCompanyBySlug: (slug: string) => Company | undefined;
  getDomainById: (id: string) => Domain | undefined;
  getDomainBySlug: (slug: string) => Domain | undefined;
  getCandidateById: (id: string) => CandidateProfile | undefined;

  // Candidate Mutations
  updateCandidateProfile: (updates: Partial<CandidateProfile>) => Promise<void>;
  addCandidateExperience: (
    exp: Omit<CandidateExperience, "id" | "candidate_id">
  ) => Promise<void>;
  removeCandidateExperience: (id: string) => Promise<void>;
  addPortfolioProject: (
    proj: Omit<PortfolioProject, "id" | "candidate_id" | "created_at">
  ) => Promise<void>;
  removePortfolioProject: (id: string) => Promise<void>;
  addCandidateCertification: (
    cert: Omit<CandidateCertification, "id" | "candidate_id">
  ) => Promise<void>;
  removeCandidateCertification: (id: string) => Promise<void>;
  uploadCandidateCv: (file: File) => Promise<void>;
  openSignedCv: (storagePath?: string, fileName?: string) => Promise<void>;
  toggleFavorite: (publicationId: string) => Promise<void>;
  toggleFollowCompany: (companyId: string) => Promise<void>;
  applyToPublication: (params: {
    publicationId: string;
    coverMessage: string;
    deliverableUrl?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  registerForActivity: (params: {
    publicationId: string;
    motivationNote: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  submitReport: (params: {
    publicationId: string;
    reason: string;
    details: string;
  }) => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;

  // Company Mutations
  updateCompanyProfile: (updates: Partial<Company>) => Promise<void>;
  savePublication: (
    pub: Omit<Publication, "id" | "company_id" | "created_at"> & { id?: string }
  ) => Promise<{ ok: boolean; id?: string; error?: string }>;
  deletePublication: (publicationId: string) => Promise<void>;
  updateApplicationStatus: (
    applicationId: string,
    status: ApplicationStatus,
    feedback?: string
  ) => Promise<void>;
  updateRegistrationStatus: (
    registrationId: string,
    status: RegistrationStatus
  ) => Promise<void>;

  // Admin Mutations
  verifyCompany: (companyId: string, status: VerificationStatus) => Promise<void>;
  toggleUserSuspension: (userId: string) => Promise<void>;
  saveDomain: (
    domainInput: Omit<Domain, "id" | "sort_order" | "is_active"> & { id?: string }
  ) => Promise<void>;
  deleteDomain: (domainId: string) => Promise<void>;
  moderatePublicationStatus: (
    publicationId: string,
    status: "published" | "suspended"
  ) => Promise<void>;
  resolveModerationReport: (
    reportId: string,
    status: "resolved" | "dismissed"
  ) => Promise<void>;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

function createDefaultState(): LocalPersistedState {
  return {
    users: INITIAL_USERS,
    domains: INITIAL_DOMAINS,
    candidates: INITIAL_CANDIDATES,
    companies: INITIAL_COMPANIES,
    publications: INITIAL_PUBLICATIONS,
    applications: INITIAL_APPLICATIONS,
    registrations: INITIAL_REGISTRATIONS,
    favoritesByUser: {
      "usr-cand-1": ["pub-1", "pub-3"],
    },
    followsByUser: {
      "usr-cand-1": ["comp-voltdrive", "comp-nexaembed"],
    },
    notifications: INITIAL_NOTIFICATIONS,
    reports: INITIAL_REPORTS,
    cvDataUrls: {},
    passwordHashesByEmail: {},
    activeUserId: null,
  };
}

async function hashPasswordClient(password: string): Promise<string> {
  if (typeof window !== "undefined" && window.crypto?.subtle) {
    const buf = await window.crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(`tb_v1:${password}`)
    );
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  return `plain_fallback:${password.length}:${password}`;
}

function generateSamplePdfBlob(title: string): Blob {
  const safeTitle = title.replace(/[()\\]/g, "");
  const pdfContent = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj
4 0 obj << /Length 168 >> stream
BT
/F1 18 Tf
50 770 Td
(TalentBridge - Dossier Candidat) Tj
/F1 12 Tf
0 -32 Td
(${safeTitle}) Tj
0 -24 Td
(Document CV PDF verifie - Plateforme Etudiants & Entreprises) Tj
ET
endstream endobj
5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000241 00000 n 
0000000461 00000 n 
trailer << /Size 6 /Root 1 0 R >>
startxref
529
%%EOF`;
  return new Blob([pdfContent], { type: "application/pdf" });
}

export function PlatformProvider({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [state, setState] = useState<LocalPersistedState>(createDefaultState);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const verifyingCredentialsRef = useRef(false);
  const isLiveSupabase = isSupabaseConfigured();

  const showToast = useCallback(
    (text: string, type: ToastMessage["type"] = "success") => {
      setToast({ text, type });
    },
    []
  );

  const clearToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(t);
  }, [toast]);

  // Hydrate local state & optionally sync with Live Supabase Cloud when configured
  useEffect(() => {
    let mounted = true;

    queueMicrotask(() => {
      if (!mounted) return;
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<LocalPersistedState>;
          setState((prev) => ({
            ...prev,
            ...parsed,
            domains: parsed.domains?.length ? parsed.domains : INITIAL_DOMAINS,
            companies: parsed.companies?.length ? parsed.companies : INITIAL_COMPANIES,
            publications: parsed.publications?.length
              ? parsed.publications
              : INITIAL_PUBLICATIONS,
            passwordHashesByEmail: parsed.passwordHashesByEmail ?? {},
          }));
        }
      } catch {
        // Ignore malformed local storage
      }
      if (!isLiveSupabase) {
        setIsHydrated(true);
      }
    });

    if (!isLiveSupabase) {
      return () => {
        mounted = false;
      };
    }

    const supabase = createClient();
    if (!supabase) {
      queueMicrotask(() => {
        if (mounted) setIsHydrated(true);
      });
      return () => {
        mounted = false;
      };
    }

    const loadFromSupabase = async (sessionUserId?: string) => {
      try {
        const [domRes, compRes, pubRes] = await Promise.all([
          supabase.from("domains").select("*").order("sort_order", { ascending: true }),
          supabase
            .from("companies")
            .select("*, company_domains(domain_id)")
            .order("created_at", { ascending: false }),
          supabase
            .from("publications")
            .select(
              "*, publication_domains(domain_id), job_offers(*), mini_projects!mini_projects_publication_id_fkey(*), student_activities(*)"
            )
            .order("created_at", { ascending: false }),
        ]);

        if (!mounted) return;

        setState((prev) => {
          const next = { ...prev };
          if (domRes.data && domRes.data.length > 0) {
            next.domains = domRes.data as Domain[];
          }
          if (compRes.data && compRes.data.length > 0) {
            next.companies = compRes.data.map((c: Record<string, unknown>) => ({
              ...(c as unknown as Company),
              domain_ids: Array.isArray(c.company_domains)
                ? (c.company_domains as Array<{ domain_id: string }>).map(
                    (d) => d.domain_id
                  )
                : [],
              followers_count: Number(c.followers_count ?? 0),
              media_gallery: Array.isArray(c.media_gallery) ? c.media_gallery : [],
            }));
          }
          if (pubRes.data && pubRes.data.length > 0) {
            next.publications = pubRes.data.map((p: Record<string, unknown>) => {
              const jobOffer = Array.isArray(p.job_offers)
                ? p.job_offers[0]
                : p.job_offers;
              const miniProj = Array.isArray(p.mini_projects)
                ? p.mini_projects[0]
                : p.mini_projects;
              const activity = Array.isArray(p.student_activities)
                ? p.student_activities[0]
                : p.student_activities;
              return {
                id: String(p.id),
                company_id: String(p.company_id),
                publication_type: p.publication_type as PublicationType,
                title: String(p.title),
                short_description: String(p.short_description),
                full_description: String(p.full_description ?? ""),
                location: String(p.location ?? ""),
                domain_ids: Array.isArray(p.publication_domains)
                  ? (p.publication_domains as Array<{ domain_id: string }>).map(
                      (d) => d.domain_id
                    )
                  : [],
                target_study_levels: (p.target_study_levels as StudyLevel[]) ?? [],
                target_specialties: (p.target_specialties as string[]) ?? [],
                status: (p.status as Publication["status"]) ?? "published",
                deadline_date: p.deadline_date ? String(p.deadline_date) : undefined,
                created_at: String(p.created_at),
                offer_details: jobOffer || undefined,
                mini_project_details: miniProj || undefined,
                activity_details: activity || undefined,
              };
            });
          }
          if (sessionUserId !== undefined) {
            // Preserve local demo session (`usr-*`) when there is no active Supabase session
            next.activeUserId =
              sessionUserId ||
              (prev.activeUserId?.startsWith("usr-") ? prev.activeUserId : null);
          }
          return next;
        });

        if (sessionUserId) {
          const [profRes, candRes, appRes, regRes, favRes, folRes, notifRes] =
            await Promise.all([
              supabase.from("profiles").select("*").eq("id", sessionUserId).single(),
              supabase
                .from("candidate_profiles")
                .select(
                  "*, candidate_domains(domain_id), candidate_experiences(*), candidate_projects(*), candidate_certifications(*)"
                )
                .eq("id", sessionUserId)
                .maybeSingle(),
              supabase
                .from("applications")
                .select("*")
                .order("created_at", { ascending: false }),
              supabase
                .from("activity_registrations")
                .select("*")
                .order("created_at", { ascending: false }),
              supabase
                .from("favorites")
                .select("publication_id")
                .eq("candidate_id", sessionUserId),
              supabase
                .from("company_follows")
                .select("company_id")
                .eq("candidate_id", sessionUserId),
              supabase
                .from("notifications")
                .select("*")
                .eq("user_id", sessionUserId)
                .order("created_at", { ascending: false }),
            ]);

          const userRole = (profRes.data as UserProfile | null)?.role;
          let extraProfiles: UserProfile[] | null = null;
          let extraCandidates: CandidateProfile[] | null = null;
          let extraReports: ModerationReport[] | null = null;

          if (userRole === "company" || userRole === "admin") {
            const [allCandRes, allProfRes, allRepRes] = await Promise.all([
              supabase
                .from("candidate_profiles")
                .select(
                  "*, profiles(email), candidate_domains(domain_id), candidate_experiences(*), candidate_projects(*), candidate_certifications(*)"
                ),
              userRole === "admin"
                ? supabase
                    .from("profiles")
                    .select("*")
                    .order("created_at", { ascending: false })
                : Promise.resolve({ data: null }),
              userRole === "admin"
                ? supabase
                    .from("reports")
                    .select("*")
                    .order("created_at", { ascending: false })
                : Promise.resolve({ data: null }),
            ]);

            if (allProfRes.data) {
              extraProfiles = allProfRes.data as UserProfile[];
            }
            if (allRepRes.data) {
              extraReports = (allRepRes.data as Array<Record<string, unknown>>).map(
                (r) => ({
                  id: String(r.id),
                  publication_id: String(r.publication_id),
                  publication_title: "Publication signalée",
                  company_name: "Entreprise partenaire",
                  reporter_id: String(r.reporter_id),
                  reporter_name: "Utilisateur",
                  reason: String(r.reason ?? ""),
                  details: String(r.details ?? ""),
                  status: (r.status as ModerationReport["status"]) ?? "open",
                  created_at: String(r.created_at ?? new Date().toISOString()),
                })
              );
            }
            if (allCandRes.data) {
              extraCandidates = (
                allCandRes.data as Array<Record<string, unknown>>
              ).map((raw) => {
                const nestedProf = raw.profiles as { email?: string } | null;
                return {
                  id: String(raw.id),
                  email: nestedProf?.email ?? "",
                  first_name: String(raw.first_name ?? ""),
                  last_name: String(raw.last_name ?? ""),
                  headline: String(raw.headline ?? ""),
                  bio: String(raw.bio ?? ""),
                  institution: String(raw.institution ?? ""),
                  degree_specialty: String(raw.degree_specialty ?? ""),
                  study_level: (raw.study_level as StudyLevel) ?? "5e année",
                  city: String(raw.city ?? ""),
                  candidate_status:
                    (raw.candidate_status as CandidateStatus) ?? "student",
                  technical_skills: (raw.technical_skills as string[]) ?? [],
                  soft_skills: (raw.soft_skills as string[]) ?? [],
                  domain_ids: Array.isArray(raw.candidate_domains)
                    ? (raw.candidate_domains as Array<{ domain_id: string }>).map(
                        (d) => d.domain_id
                      )
                    : [],
                  cv_storage_path: raw.cv_storage_path
                    ? String(raw.cv_storage_path)
                    : undefined,
                  cv_file_name: raw.cv_file_name
                    ? String(raw.cv_file_name)
                    : undefined,
                  linkedin_url: raw.linkedin_url
                    ? String(raw.linkedin_url)
                    : undefined,
                  github_url: raw.github_url
                    ? String(raw.github_url)
                    : undefined,
                  experiences:
                    (raw.candidate_experiences as CandidateExperience[]) ?? [],
                  projects:
                    (raw.candidate_projects as PortfolioProject[]) ?? [],
                  certifications:
                    (raw.candidate_certifications as CandidateCertification[]) ??
                    [],
                  updated_at: String(
                    raw.updated_at ?? new Date().toISOString()
                  ),
                };
              });
            }
          }

          if (!mounted) return;
          setState((prev) => {
            const next = { ...prev, activeUserId: sessionUserId };
            if (extraProfiles) {
              next.users = extraProfiles;
            } else if (profRes.data) {
              const prof = profRes.data as UserProfile;
              next.users = [
                prof,
                ...prev.users.filter((u) => u.id !== prof.id),
              ];
            }
            if (extraCandidates && extraCandidates.length > 0) {
              next.candidates = extraCandidates;
            } else if (candRes.data) {
              const raw = candRes.data as Record<string, unknown>;
              const mappedCand: CandidateProfile = {
                id: String(raw.id),
                email: profRes.data?.email ?? "",
                first_name: String(raw.first_name ?? ""),
                last_name: String(raw.last_name ?? ""),
                headline: String(raw.headline ?? ""),
                bio: String(raw.bio ?? ""),
                institution: String(raw.institution ?? ""),
                degree_specialty: String(raw.degree_specialty ?? ""),
                study_level: (raw.study_level as StudyLevel) ?? "5e année",
                city: String(raw.city ?? ""),
                candidate_status:
                  (raw.candidate_status as CandidateStatus) ?? "student",
                technical_skills: (raw.technical_skills as string[]) ?? [],
                soft_skills: (raw.soft_skills as string[]) ?? [],
                domain_ids: Array.isArray(raw.candidate_domains)
                  ? (raw.candidate_domains as Array<{ domain_id: string }>).map(
                      (d) => d.domain_id
                    )
                  : [],
                cv_storage_path: raw.cv_storage_path
                  ? String(raw.cv_storage_path)
                  : undefined,
                cv_file_name: raw.cv_file_name ? String(raw.cv_file_name) : undefined,
                linkedin_url: raw.linkedin_url ? String(raw.linkedin_url) : undefined,
                github_url: raw.github_url ? String(raw.github_url) : undefined,
                experiences: (raw.candidate_experiences as CandidateExperience[]) ?? [],
                projects: (raw.candidate_projects as PortfolioProject[]) ?? [],
                certifications:
                  (raw.candidate_certifications as CandidateCertification[]) ?? [],
                updated_at: String(raw.updated_at ?? new Date().toISOString()),
              };
              next.candidates = [
                mappedCand,
                ...prev.candidates.filter((c) => c.id !== mappedCand.id),
              ];
            }
            if (appRes.data) next.applications = appRes.data as ApplicationRecord[];
            if (regRes.data)
              next.registrations = regRes.data as ActivityRegistrationRecord[];
            if (favRes.data) {
              next.favoritesByUser = {
                ...prev.favoritesByUser,
                [sessionUserId]: favRes.data.map(
                  (f: { publication_id: string }) => f.publication_id
                ),
              };
            }
            if (folRes.data) {
              next.followsByUser = {
                ...prev.followsByUser,
                [sessionUserId]: folRes.data.map(
                  (f: { company_id: string }) => f.company_id
                ),
              };
            }
            if (extraReports) {
              next.reports = extraReports;
            }
            if (notifRes.data) {
              next.notifications = notifRes.data as NotificationItem[];
            }
            return next;
          });
        }
      } finally {
        if (mounted) setIsHydrated(true);
      }
    };

    supabase.auth.getSession().then(({ data: { session } }) => {
      loadFromSupabase(session?.user?.id);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (verifyingCredentialsRef.current) return;
      if (session?.user?.id) {
        if (typeof document !== "undefined") {
          document.cookie = "tb_demo_role=; path=/; max-age=0; SameSite=Lax";
        }
        loadFromSupabase(session.user.id);
      } else {
        setState((prev) => ({
          ...prev,
          activeUserId: prev.activeUserId?.startsWith("usr-")
            ? prev.activeUserId
            : null,
        }));
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [isLiveSupabase]);

  // Debounce localStorage persistence so state updates never block mobile main-thread taps
  useEffect(() => {
    if (!isHydrated) return;
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        // Storage quota safeguard
      }
    }, 250);
    return () => window.clearTimeout(timer);
  }, [state, isHydrated]);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.activeUserId) ?? null,
    [state.users, state.activeUserId]
  );

  const currentCandidate = useMemo(
    () =>
      currentUser?.role === "candidate"
        ? state.candidates.find((c) => c.id === currentUser.id) ?? null
        : null,
    [currentUser, state.candidates]
  );

  const currentCompany = useMemo(
    () =>
      currentUser?.role === "company"
        ? state.companies.find((c) => c.owner_id === currentUser.id) ?? null
        : null,
    [currentUser, state.companies]
  );

  const favoriteIds = useMemo(
    () => (currentUser ? state.favoritesByUser[currentUser.id] ?? [] : []),
    [currentUser, state.favoritesByUser]
  );

  const followedCompanyIds = useMemo(
    () => (currentUser ? state.followsByUser[currentUser.id] ?? [] : []),
    [currentUser, state.followsByUser]
  );

  const userNotifications = useMemo(
    () =>
      currentUser
        ? state.notifications
            .filter((n) => n.user_id === currentUser.id)
            .sort(
              (a, b) =>
                new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
            )
        : [],
    [currentUser, state.notifications]
  );

  const routeForRole = (role: UserRole): string => {
    if (role === "company") return "/company/dashboard";
    if (role === "admin") return "/admin/dashboard";
    return "/feed";
  };

  // --------------------------------------------------------------------------
  // AUTHENTICATION (2-Step Email OTP + 1-Click Demo Accounts)
  // --------------------------------------------------------------------------
  const requestLoginOtp = useCallback(
    async (email: string, password: string) => {
      const normalized = email.trim().toLowerCase();
      if (!normalized || password.length < 6) {
        return {
          ok: false,
          error: "Veuillez renseigner une adresse e-mail valide et un mot de passe (6 caractères min.).",
        };
      }

      if (isLiveSupabase) {
        const supabase = createClient();
        if (supabase) {
          verifyingCredentialsRef.current = true;
          const { error: pwdErr } = await supabase.auth.signInWithPassword({
            email: normalized,
            password,
          });
          if (pwdErr) {
            verifyingCredentialsRef.current = false;
            const msg = pwdErr.message.toLowerCase();
            if (msg.includes("email not confirmed")) {
              const { error: otpErr } = await supabase.auth.signInWithOtp({
                email: normalized,
                options: { shouldCreateUser: false },
              });
              if (!otpErr) {
                return { ok: true, deliveryChannel: "supabase" as const };
              }
            }
            return {
              ok: false,
              error: "Adresse e-mail ou mot de passe incorrect.",
            };
          }
          await supabase.auth.signOut();
          verifyingCredentialsRef.current = false;

          const { error: otpErr } = await supabase.auth.signInWithOtp({
            email: normalized,
            options: { shouldCreateUser: false },
          });
          if (otpErr) {
            return { ok: false, error: otpErr.message };
          }
          return { ok: true, deliveryChannel: "supabase" as const };
        }
      }

      const matched = state.users.find(
        (u) => u.email.toLowerCase() === normalized
      );
      if (!matched) {
        return {
          ok: false,
          error:
            "Aucun compte trouvé avec cette adresse e-mail. Créez un compte Candidat ou Entreprise.",
        };
      }
      if (matched.account_status === "suspended") {
        return {
          ok: false,
          error: "Ce compte a été suspendu par l'administration TalentBridge.",
        };
      }

      const storedHash = state.passwordHashesByEmail[normalized];
      const candidateHash = await hashPasswordClient(password);
      if (storedHash && storedHash !== candidateHash) {
        return {
          ok: false,
          error: "Mot de passe incorrect.",
        };
      }
      if (!storedHash) {
        setState((prev) => ({
          ...prev,
          passwordHashesByEmail: {
            ...prev.passwordHashesByEmail,
            [normalized]: candidateHash,
          },
        }));
      }

      const res = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "send", email: normalized }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        challengeToken?: string;
        deliveryChannel?: "email" | "local_dev";
        devCode?: string;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        return {
          ok: false,
          error: data.error ?? "Impossible d'envoyer le code de vérification.",
        };
      }

      return {
        ok: true,
        challengeToken: data.challengeToken,
        deliveryChannel: data.deliveryChannel,
        devCode: data.devCode,
      };
    },
    [isLiveSupabase, state.passwordHashesByEmail, state.users]
  );

  const resendLoginOtp = useCallback(
    async (email: string) => {
      const normalized = email.trim().toLowerCase();
      if (isLiveSupabase) {
        const supabase = createClient();
        if (supabase) {
          const { error } = await supabase.auth.signInWithOtp({
            email: normalized,
            options: { shouldCreateUser: false },
          });
          if (error) return { ok: false, error: error.message };
          showToast("Nouveau code de vérification envoyé par e-mail.", "info");
          return { ok: true, deliveryChannel: "supabase" as const };
        }
      }

      const res = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "send", email: normalized }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        challengeToken?: string;
        deliveryChannel?: "email" | "local_dev";
        devCode?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        return {
          ok: false,
          error: data.error ?? "Échec du renvoi du code.",
        };
      }
      showToast("Un nouveau code à 6 chiffres a été envoyé.", "info");
      return {
        ok: true,
        challengeToken: data.challengeToken,
        deliveryChannel: data.deliveryChannel,
        devCode: data.devCode,
      };
    },
    [isLiveSupabase, showToast]
  );

  const verifyLoginOtp = useCallback(
    async ({
      email,
      code,
      challengeToken,
    }: {
      email: string;
      code: string;
      challengeToken?: string;
    }) => {
      const normalized = email.trim().toLowerCase();
      const cleanCode = code.replace(/\s+/g, "");

      if (isLiveSupabase) {
        const supabase = createClient();
        if (supabase) {
          const { data, error } = await supabase.auth.verifyOtp({
            email: normalized,
            token: cleanCode,
            type: "email",
          });
          if (error) {
            return {
              ok: false,
              error: "Code de vérification invalide ou expiré.",
            };
          }
          const role =
            (data.user?.user_metadata?.role as UserRole | undefined) ??
            "candidate";
          showToast("Identité vérifiée — Connexion réussie !");
          return { ok: true, redirectTo: routeForRole(role) };
        }
      }

      const res = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify",
          email: normalized,
          code: cleanCode,
          challengeToken,
        }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) {
        return {
          ok: false,
          error: data.error ?? "Code de vérification incorrect.",
        };
      }

      const matched = state.users.find(
        (u) => u.email.toLowerCase() === normalized
      );
      if (!matched) {
        return { ok: false, error: "Compte introuvable." };
      }

      setState((prev) => ({ ...prev, activeUserId: matched.id }));
      showToast(`Identité vérifiée — Bienvenue, ${matched.full_name} !`);
      return { ok: true, redirectTo: routeForRole(matched.role) };
    },
    [isLiveSupabase, showToast, state.users]
  );

  const loginWithOAuth = useCallback(
    async (provider: "google" | "github") => {
      if (isLiveSupabase) {
        const supabase = createClient();
        if (supabase) {
          await supabase.auth.signInWithOAuth({
            provider,
            options: {
              redirectTo: `${window.location.origin}/auth/callback`,
            },
          });
          return;
        }
      }
      showToast(
        `Configurez vos clés Supabase dans .env.local pour activer la connexion OAuth (${provider}).`,
        "info"
      );
    },
    [isLiveSupabase, showToast]
  );

  const loginAsDemoRole = useCallback(
    (role: UserRole): string => {
      const targetId =
        role === "candidate"
          ? "usr-cand-1"
          : role === "company"
            ? "usr-comp-1"
            : "usr-admin-1";
      if (typeof document !== "undefined") {
        document.cookie = `tb_demo_role=${role}; path=/; max-age=86400; SameSite=Lax`;
      }
      setState((prev) => ({ ...prev, activeUserId: targetId }));
      const targetUser = state.users.find((u) => u.id === targetId);
      showToast(`Session démo ouverte : ${targetUser?.full_name ?? role}`);
      return routeForRole(role);
    },
    [showToast, state.users]
  );

  const registerCandidate = useCallback(
    async (payload: CandidateSignupPayload) => {
      const normalizedEmail = payload.email.trim().toLowerCase();
      const fullName = `${payload.firstName.trim()} ${payload.lastName.trim()}`.trim();

      if (isLiveSupabase) {
        const supabase = createClient();
        if (supabase) {
          const { data, error } = await supabase.auth.signUp({
            email: normalizedEmail,
            password: payload.password,
            options: {
              data: {
                role: "candidate",
                full_name: fullName,
                first_name: payload.firstName.trim(),
                last_name: payload.lastName.trim(),
                institution: payload.institution,
                degree_specialty: payload.degreeSpecialty,
                study_level: payload.studyLevel,
                city: payload.city,
                candidate_status: payload.candidateStatus,
              },
            },
          });
          if (error) return { ok: false, error: error.message };

          if (data.user && data.session) {
            await supabase
              .from("candidate_profiles")
              .update({
                technical_skills: payload.technicalSkills,
              })
              .eq("id", data.user.id);

            if (payload.domainIds.length > 0) {
              await supabase.from("candidate_domains").insert(
                payload.domainIds.map((domain_id) => ({
                  candidate_id: data.user!.id,
                  domain_id,
                }))
              );
            }
            showToast("Compte candidat créé ! Votre fil d'actualité est prêt.");
            return { ok: true, redirectTo: "/feed" };
          }

          return {
            ok: true,
            requiresEmailVerify: true,
            redirectTo: `/login?verified=false&email=${encodeURIComponent(
              normalizedEmail
            )}`,
          };
        }
      }

      if (state.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
        return { ok: false, error: "Cette adresse e-mail est déjà utilisée." };
      }

      const newId = `usr-cand-${Date.now()}`;
      const nowIso = new Date().toISOString();
      const newUser: UserProfile = {
        id: newId,
        email: normalizedEmail,
        full_name: fullName,
        role: "candidate",
        account_status: "active",
        created_at: nowIso,
      };

      const newCand: CandidateProfile = {
        id: newId,
        email: normalizedEmail,
        first_name: payload.firstName.trim(),
        last_name: payload.lastName.trim(),
        headline: `${payload.degreeSpecialty} — ${payload.institution} (${payload.studyLevel})`,
        bio: "",
        institution: payload.institution.trim(),
        degree_specialty: payload.degreeSpecialty.trim(),
        study_level: payload.studyLevel,
        city: payload.city.trim(),
        candidate_status: payload.candidateStatus,
        technical_skills: payload.technicalSkills,
        soft_skills: [],
        domain_ids: payload.domainIds,
        experiences: [],
        projects:
          payload.initialProjectTitle && payload.initialProjectDesc
            ? [
                {
                  id: `proj-${Date.now()}`,
                  candidate_id: newId,
                  project_type: "academic",
                  title: payload.initialProjectTitle.trim(),
                  description: payload.initialProjectDesc.trim(),
                  technologies: payload.technicalSkills.slice(0, 4),
                  outcomes_results: "Projet renseigné lors de l'inscription",
                  created_at: nowIso,
                },
              ]
            : [],
        certifications: payload.initialCertName
          ? [
              {
                id: `cert-${Date.now()}`,
                candidate_id: newId,
                name: payload.initialCertName.trim(),
                issuer: payload.institution.trim() || "Organisme certifié",
                issue_date: "2026",
              },
            ]
          : [],
        updated_at: nowIso,
      };

      const pwdHash = await hashPasswordClient(payload.password);

      setState((prev) => ({
        ...prev,
        users: [newUser, ...prev.users],
        candidates: [newCand, ...prev.candidates],
        passwordHashesByEmail: {
          ...prev.passwordHashesByEmail,
          [normalizedEmail]: pwdHash,
        },
        activeUserId: null,
      }));
      showToast(
        "Compte créé ! Connectez-vous et validez le code envoyé par e-mail.",
        "info"
      );
      return {
        ok: true,
        requiresEmailVerify: true,
        redirectTo: `/login?registered=1&email=${encodeURIComponent(
          normalizedEmail
        )}`,
      };
    },
    [isLiveSupabase, showToast, state.users]
  );

  const registerCompany = useCallback(
    async (payload: CompanySignupPayload) => {
      const normalizedEmail = payload.email.trim().toLowerCase();

      if (isLiveSupabase) {
        const supabase = createClient();
        if (supabase) {
          const { data, error } = await supabase.auth.signUp({
            email: normalizedEmail,
            password: payload.password,
            options: {
              data: {
                role: "company",
                full_name: payload.contactName.trim() || payload.companyName.trim(),
                company_name: payload.companyName.trim(),
                city: payload.city.trim(),
                website_url: payload.websiteUrl?.trim() ?? "",
                description: payload.description.trim(),
              },
            },
          });
          if (error) return { ok: false, error: error.message };
          if (data.user && data.session) {
            const { data: createdComp } = await supabase
              .from("companies")
              .select("id")
              .eq("owner_id", data.user.id)
              .maybeSingle();
            if (createdComp && payload.domainIds.length > 0) {
              await supabase.from("company_domains").insert(
                payload.domainIds.map((domain_id) => ({
                  company_id: createdComp.id,
                  domain_id,
                }))
              );
            }
            showToast("Espace entreprise créé avec succès !");
            return { ok: true, redirectTo: "/company/dashboard" };
          }
          return {
            ok: true,
            requiresEmailVerify: true,
            redirectTo: `/login?verified=false&email=${encodeURIComponent(
              normalizedEmail
            )}`,
          };
        }
      }

      if (state.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
        return { ok: false, error: "Cette adresse e-mail est déjà enregistrée." };
      }

      const newUserId = `usr-comp-${Date.now()}`;
      const newCompanyId = `comp-${Date.now()}`;
      const nowIso = new Date().toISOString();

      const newUser: UserProfile = {
        id: newUserId,
        email: normalizedEmail,
        full_name: `${payload.contactName.trim()} — ${payload.companyName.trim()}`,
        role: "company",
        account_status: "active",
        created_at: nowIso,
      };

      const newComp: Company = {
        id: newCompanyId,
        owner_id: newUserId,
        name: payload.companyName.trim(),
        slug: `${slugify(payload.companyName)}-${String(Date.now()).slice(-4)}`,
        tagline: payload.sector.trim(),
        description: payload.description.trim(),
        sector: payload.sector.trim(),
        city: payload.city.trim(),
        address: payload.city.trim(),
        contact_email: normalizedEmail,
        website_url: payload.websiteUrl?.trim() || undefined,
        domain_ids: payload.domainIds,
        products_services: [],
        core_activities: [],
        technologies_used: [],
        job_roles_present: [],
        media_gallery: [],
        technical_challenges: payload.technicalChallenges?.trim() ?? "",
        innovation_needs: "",
        industrial_problems: "",
        recruitment_difficulties: "",
        sought_market_skills: [],
        verification_status: "verified",
        followers_count: 1,
        created_at: nowIso,
      };

      const pwdHash = await hashPasswordClient(payload.password);

      setState((prev) => ({
        ...prev,
        users: [newUser, ...prev.users],
        companies: [newComp, ...prev.companies],
        passwordHashesByEmail: {
          ...prev.passwordHashesByEmail,
          [normalizedEmail]: pwdHash,
        },
        activeUserId: null,
      }));
      showToast(
        "Compte entreprise créé ! Connectez-vous avec votre code de vérification e-mail.",
        "info"
      );
      return {
        ok: true,
        requiresEmailVerify: true,
        redirectTo: `/login?registered=1&email=${encodeURIComponent(
          normalizedEmail
        )}`,
      };
    },
    [isLiveSupabase, showToast, state.users]
  );

  const logout = useCallback(async () => {
    if (typeof document !== "undefined") {
      document.cookie = "tb_demo_role=; path=/; max-age=0; SameSite=Lax";
    }
    if (isLiveSupabase) {
      const supabase = createClient();
      await supabase?.auth.signOut();
    }
    setState((prev) => ({ ...prev, activeUserId: null }));
    showToast("Vous êtes déconnecté(e).", "info");
  }, [isLiveSupabase, showToast]);

  // --------------------------------------------------------------------------
  // DETERMINISTIC NON-AI PERSONALIZED FEED (Section 3.3 & Section 6)
  // --------------------------------------------------------------------------
  const getCompanyById = useCallback(
    (id: string) => state.companies.find((c) => c.id === id),
    [state.companies]
  );

  const getCompanyBySlug = useCallback(
    (slug: string) => state.companies.find((c) => c.slug === slug),
    [state.companies]
  );

  const getDomainById = useCallback(
    (id: string) => state.domains.find((d) => d.id === id),
    [state.domains]
  );

  const getDomainBySlug = useCallback(
    (slug: string) => state.domains.find((d) => d.slug === slug),
    [state.domains]
  );

  const getCandidateById = useCallback(
    (id: string) => state.candidates.find((c) => c.id === id),
    [state.candidates]
  );

  const getCandidateFeed = useCallback(
    (filters?: FeedFilterOptions): Publication[] => {
      const interestedDomainIds = currentCandidate?.domain_ids ?? [];
      const includeFollowed = filters?.includeFollowedCompanies ?? true;

      return state.publications
        .filter((pub) => {
          if (pub.status !== "published") return false;
          const company = state.companies.find((c) => c.id === pub.company_id);
          if (!company || company.verification_status === "rejected") return false;

          // Core Rule (Section 6): Match publication domains with candidate's domains of interest (no AI)
          if (interestedDomainIds.length > 0) {
            const matchesDomain = pub.domain_ids.some((dId) =>
              interestedDomainIds.includes(dId)
            );
            const matchesFollowed =
              includeFollowed && followedCompanyIds.includes(pub.company_id);
            if (!matchesDomain && !matchesFollowed) return false;
          }

          if (
            filters?.publicationType &&
            filters.publicationType !== "all" &&
            pub.publication_type !== filters.publicationType
          ) {
            return false;
          }

          if (
            filters?.domainId &&
            filters.domainId !== "all" &&
            !pub.domain_ids.includes(filters.domainId)
          ) {
            return false;
          }

          if (
            filters?.studyLevel &&
            filters.studyLevel !== "all" &&
            pub.target_study_levels.length > 0 &&
            !pub.target_study_levels.includes(filters.studyLevel)
          ) {
            return false;
          }

          if (filters?.location?.trim()) {
            const loc = filters.location.trim().toLowerCase();
            if (!pub.location.toLowerCase().includes(loc)) return false;
          }

          if (filters?.specialty?.trim()) {
            const spec = filters.specialty.trim().toLowerCase();
            const hasSpec = pub.target_specialties.some((s) =>
              s.toLowerCase().includes(spec)
            );
            if (!hasSpec) return false;
          }

          if (
            filters?.dateWindowDays &&
            filters.dateWindowDays !== "all"
          ) {
            const cutoff =
              Date.now() - filters.dateWindowDays * 24 * 60 * 60 * 1000;
            if (new Date(pub.created_at).getTime() < cutoff) return false;
          }

          if (filters?.searchQuery?.trim()) {
            const q = filters.searchQuery.trim().toLowerCase();
            const haystack = `${pub.title} ${pub.short_description} ${
              company.name
            } ${pub.location} ${pub.target_specialties.join(" ")}`.toLowerCase();
            if (!haystack.includes(q)) return false;
          }

          return true;
        })
        .sort(
          (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
    },
    [
      currentCandidate?.domain_ids,
      followedCompanyIds,
      state.companies,
      state.publications,
    ]
  );

  // --------------------------------------------------------------------------
  // CANDIDATE PROFILE, PORTFOLIO, CV & ENGAGEMENT MUTATIONS
  // --------------------------------------------------------------------------
  const updateCandidateProfile = useCallback(
    async (updates: Partial<CandidateProfile>) => {
      if (!currentCandidate) return;
      if (isLiveSupabase) {
        const supabase = createClient();
        if (supabase) {
          const { domain_ids, experiences, projects, certifications, ...scalar } =
            updates;
          void experiences;
          void projects;
          void certifications;
          if (Object.keys(scalar).length > 0) {
            await supabase
              .from("candidate_profiles")
              .update({ ...scalar, updated_at: new Date().toISOString() })
              .eq("id", currentCandidate.id);
          }
          if (domain_ids) {
            await supabase
              .from("candidate_domains")
              .delete()
              .eq("candidate_id", currentCandidate.id);
            if (domain_ids.length > 0) {
              await supabase.from("candidate_domains").insert(
                domain_ids.map((domain_id) => ({
                  candidate_id: currentCandidate.id,
                  domain_id,
                }))
              );
            }
          }
        }
      }

      setState((prev) => ({
        ...prev,
        candidates: prev.candidates.map((c) =>
          c.id === currentCandidate.id
            ? { ...c, ...updates, updated_at: new Date().toISOString() }
            : c
        ),
      }));
      showToast("Profil candidat mis à jour. Votre fil d'actualité a été actualisé.");
    },
    [currentCandidate, isLiveSupabase, showToast]
  );

  const addCandidateExperience = useCallback(
    async (exp: Omit<CandidateExperience, "id" | "candidate_id">) => {
      if (!currentCandidate) return;
      const newExp: CandidateExperience = {
        ...exp,
        id: `exp-${Date.now()}`,
        candidate_id: currentCandidate.id,
      };
      if (isLiveSupabase) {
        const supabase = createClient();
        await supabase?.from("candidate_experiences").insert({
          candidate_id: currentCandidate.id,
          ...exp,
        });
      }
      setState((prev) => ({
        ...prev,
        candidates: prev.candidates.map((c) =>
          c.id === currentCandidate.id
            ? { ...c, experiences: [newExp, ...c.experiences] }
            : c
        ),
      }));
      showToast("Expérience ajoutée à votre profil.");
    },
    [currentCandidate, isLiveSupabase, showToast]
  );

  const removeCandidateExperience = useCallback(
    async (id: string) => {
      if (!currentCandidate) return;
      if (isLiveSupabase) {
        const supabase = createClient();
        await supabase?.from("candidate_experiences").delete().eq("id", id);
      }
      setState((prev) => ({
        ...prev,
        candidates: prev.candidates.map((c) =>
          c.id === currentCandidate.id
            ? { ...c, experiences: c.experiences.filter((e) => e.id !== id) }
            : c
        ),
      }));
      showToast("Expérience supprimée.", "info");
    },
    [currentCandidate, isLiveSupabase, showToast]
  );

  const addPortfolioProject = useCallback(
    async (proj: Omit<PortfolioProject, "id" | "candidate_id" | "created_at">) => {
      if (!currentCandidate) return;
      const newProj: PortfolioProject = {
        ...proj,
        id: `proj-${Date.now()}`,
        candidate_id: currentCandidate.id,
        created_at: new Date().toISOString(),
      };
      if (isLiveSupabase) {
        const supabase = createClient();
        await supabase?.from("candidate_projects").insert({
          candidate_id: currentCandidate.id,
          ...proj,
        });
      }
      setState((prev) => ({
        ...prev,
        candidates: prev.candidates.map((c) =>
          c.id === currentCandidate.id
            ? { ...c, projects: [newProj, ...c.projects] }
            : c
        ),
      }));
      showToast("Projet ajouté à votre portfolio.");
    },
    [currentCandidate, isLiveSupabase, showToast]
  );

  const removePortfolioProject = useCallback(
    async (id: string) => {
      if (!currentCandidate) return;
      if (isLiveSupabase) {
        const supabase = createClient();
        await supabase?.from("candidate_projects").delete().eq("id", id);
      }
      setState((prev) => ({
        ...prev,
        candidates: prev.candidates.map((c) =>
          c.id === currentCandidate.id
            ? { ...c, projects: c.projects.filter((p) => p.id !== id) }
            : c
        ),
      }));
      showToast("Projet retiré du portfolio.", "info");
    },
    [currentCandidate, isLiveSupabase, showToast]
  );

  const addCandidateCertification = useCallback(
    async (cert: Omit<CandidateCertification, "id" | "candidate_id">) => {
      if (!currentCandidate) return;
      const newCert: CandidateCertification = {
        ...cert,
        id: `cert-${Date.now()}`,
        candidate_id: currentCandidate.id,
      };
      if (isLiveSupabase) {
        const supabase = createClient();
        await supabase?.from("candidate_certifications").insert({
          candidate_id: currentCandidate.id,
          ...cert,
        });
      }
      setState((prev) => ({
        ...prev,
        candidates: prev.candidates.map((c) =>
          c.id === currentCandidate.id
            ? { ...c, certifications: [newCert, ...c.certifications] }
            : c
        ),
      }));
      showToast("Certification enregistrée.");
    },
    [currentCandidate, isLiveSupabase, showToast]
  );

  const removeCandidateCertification = useCallback(
    async (id: string) => {
      if (!currentCandidate) return;
      if (isLiveSupabase) {
        const supabase = createClient();
        await supabase?.from("candidate_certifications").delete().eq("id", id);
      }
      setState((prev) => ({
        ...prev,
        candidates: prev.candidates.map((c) =>
          c.id === currentCandidate.id
            ? {
                ...c,
                certifications: c.certifications.filter((item) => item.id !== id),
              }
            : c
        ),
      }));
      showToast("Certification supprimée.", "info");
    },
    [currentCandidate, isLiveSupabase, showToast]
  );

  // Private Storage Upload: {userId}/cv/profile/{fileName} (Blueprint Vol 3 Ch.7)
  const uploadCandidateCv = useCallback(
    async (file: File) => {
      if (!currentCandidate) return;
      if (file.type !== "application/pdf") {
        showToast("Veuillez sélectionner un fichier au format PDF.", "error");
        return;
      }
      const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const storagePath = `${currentCandidate.id}/cv/profile/${cleanName}`;

      if (isLiveSupabase) {
        const supabase = createClient();
        if (supabase) {
          const { error } = await supabase.storage
            .from("talentbridge-files")
            .upload(storagePath, file, { upsert: true });
          if (error) {
            showToast(`Erreur téléversement CV : ${error.message}`, "error");
            return;
          }
          await supabase
            .from("candidate_profiles")
            .update({ cv_storage_path: storagePath, cv_file_name: cleanName })
            .eq("id", currentCandidate.id);
        }
      }

      // Read data URL for immediate local preview/download
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = String(reader.result ?? "");
        setState((prev) => ({
          ...prev,
          cvDataUrls: { ...prev.cvDataUrls, [storagePath]: dataUrl },
          candidates: prev.candidates.map((c) =>
            c.id === currentCandidate.id
              ? { ...c, cv_storage_path: storagePath, cv_file_name: cleanName }
              : c
          ),
        }));
        showToast(`CV PDF « ${cleanName} » enregistré avec succès.`);
      };
      reader.readAsDataURL(file);
    },
    [currentCandidate, isLiveSupabase, showToast]
  );

  const openSignedCv = useCallback(
    async (storagePath?: string, fileName?: string) => {
      if (!storagePath) {
        showToast("Aucun CV PDF n'est attaché à ce profil.", "info");
        return;
      }

      if (isLiveSupabase && !storagePath.startsWith("demo/")) {
        const supabase = createClient();
        if (supabase) {
          const { data, error } = await supabase.storage
            .from("talentbridge-files")
            .createSignedUrl(storagePath, 3600);
          if (!error && data?.signedUrl) {
            window.open(data.signedUrl, "_blank", "noopener,noreferrer");
            return;
          }
        }
      }

      const storedDataUrl = state.cvDataUrls[storagePath];
      if (storedDataUrl) {
        const a = document.createElement("a");
        a.href = storedDataUrl;
        a.download = fileName || "CV_TalentBridge.pdf";
        a.click();
        return;
      }

      const blob = generateSamplePdfBlob(fileName || storagePath);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName || "CV_Candidat_TalentBridge.pdf";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    },
    [isLiveSupabase, showToast, state.cvDataUrls]
  );

  const toggleFavorite = useCallback(
    async (publicationId: string) => {
      if (!currentUser) {
        showToast("Connectez-vous pour enregistrer une publication dans vos favoris.", "info");
        return;
      }
      const existing = state.favoritesByUser[currentUser.id] ?? [];
      const isSaved = existing.includes(publicationId);

      // Optimistic update
      setState((prev) => {
        const list = prev.favoritesByUser[currentUser.id] ?? [];
        const updated = isSaved
          ? list.filter((id) => id !== publicationId)
          : [publicationId, ...list];
        return {
          ...prev,
          favoritesByUser: { ...prev.favoritesByUser, [currentUser.id]: updated },
        };
      });

      if (isLiveSupabase) {
        const supabase = createClient();
        if (supabase) {
          if (isSaved) {
            await supabase
              .from("favorites")
              .delete()
              .eq("candidate_id", currentUser.id)
              .eq("publication_id", publicationId);
          } else {
            await supabase.from("favorites").insert({
              candidate_id: currentUser.id,
              publication_id: publicationId,
            });
          }
        }
      }

      showToast(
        isSaved ? "Retiré de vos favoris." : "Publication enregistrée dans vos favoris."
      );
    },
    [currentUser, isLiveSupabase, showToast, state.favoritesByUser]
  );

  const toggleFollowCompany = useCallback(
    async (companyId: string) => {
      if (!currentUser) {
        showToast("Connectez-vous pour suivre cette entreprise.", "info");
        return;
      }
      const existing = state.followsByUser[currentUser.id] ?? [];
      const isFollowing = existing.includes(companyId);

      setState((prev) => {
        const list = prev.followsByUser[currentUser.id] ?? [];
        const updated = isFollowing
          ? list.filter((id) => id !== companyId)
          : [companyId, ...list];
        return {
          ...prev,
          followsByUser: { ...prev.followsByUser, [currentUser.id]: updated },
          companies: prev.companies.map((c) =>
            c.id === companyId
              ? {
                  ...c,
                  followers_count: Math.max(
                    0,
                    c.followers_count + (isFollowing ? -1 : 1)
                  ),
                }
              : c
          ),
        };
      });

      if (isLiveSupabase) {
        const supabase = createClient();
        if (supabase) {
          if (isFollowing) {
            await supabase
              .from("company_follows")
              .delete()
              .eq("candidate_id", currentUser.id)
              .eq("company_id", companyId);
          } else {
            await supabase.from("company_follows").insert({
              candidate_id: currentUser.id,
              company_id: companyId,
            });
          }
        }
      }

      showToast(
        isFollowing
          ? "Vous ne suivez plus cette entreprise."
          : "Entreprise suivie ! Ses nouveautés apparaîtront dans votre fil."
      );
    },
    [currentUser, isLiveSupabase, showToast, state.followsByUser]
  );

  const applyToPublication = useCallback(
    async ({
      publicationId,
      coverMessage,
      deliverableUrl,
    }: {
      publicationId: string;
      coverMessage: string;
      deliverableUrl?: string;
    }) => {
      if (!currentUser || currentUser.role !== "candidate") {
        return {
          ok: false,
          error: "Connectez-vous avec un compte candidat pour postuler.",
        };
      }
      const pub = state.publications.find((p) => p.id === publicationId);
      if (!pub) return { ok: false, error: "Publication introuvable." };

      if (
        state.applications.some(
          (a) =>
            a.publication_id === publicationId && a.candidate_id === currentUser.id
        )
      ) {
        return { ok: false, error: "Vous avez déjà postulé à cette opportunité." };
      }

      const nowIso = new Date().toISOString();
      const newApp: ApplicationRecord = {
        id: `app-${Date.now()}`,
        publication_id: publicationId,
        candidate_id: currentUser.id,
        company_id: pub.company_id,
        cover_message: coverMessage.trim(),
        cv_storage_path: currentCandidate?.cv_storage_path,
        cv_file_name: currentCandidate?.cv_file_name,
        deliverable_url: deliverableUrl?.trim() || undefined,
        status: "pending",
        created_at: nowIso,
        updated_at: nowIso,
      };

      if (isLiveSupabase) {
        const supabase = createClient();
        if (supabase) {
          const { error } = await supabase.from("applications").insert({
            publication_id: publicationId,
            candidate_id: currentUser.id,
            company_id: pub.company_id,
            cover_message: newApp.cover_message,
            cv_storage_path: newApp.cv_storage_path,
            deliverable_url: newApp.deliverable_url,
          });
          if (error) return { ok: false, error: error.message };
        }
      }

      const targetCompany = state.companies.find((c) => c.id === pub.company_id);
      const companyNotif: NotificationItem | null = targetCompany?.owner_id
        ? {
            id: `notif-${Date.now()}`,
            user_id: targetCompany.owner_id,
            title: "Nouvelle candidature reçue",
            message: `${currentUser.full_name} a candidaté à « ${pub.title} ».`,
            link_url: "/company/applications",
            is_read: false,
            created_at: nowIso,
          }
        : null;

      setState((prev) => ({
        ...prev,
        applications: [newApp, ...prev.applications],
        notifications: companyNotif
          ? [companyNotif, ...prev.notifications]
          : prev.notifications,
      }));
      showToast("Candidature transmise avec succès à l'entreprise !");
      return { ok: true };
    },
    [
      currentCandidate,
      currentUser,
      isLiveSupabase,
      showToast,
      state.applications,
      state.companies,
      state.publications,
    ]
  );

  const registerForActivity = useCallback(
    async ({
      publicationId,
      motivationNote,
    }: {
      publicationId: string;
      motivationNote: string;
    }) => {
      if (!currentUser || currentUser.role !== "candidate") {
        return {
          ok: false,
          error: "Connectez-vous avec un compte candidat pour vous inscrire.",
        };
      }
      const pub = state.publications.find((p) => p.id === publicationId);
      if (!pub) return { ok: false, error: "Activité introuvable." };

      if (
        state.registrations.some(
          (r) =>
            r.publication_id === publicationId && r.candidate_id === currentUser.id
        )
      ) {
        return {
          ok: false,
          error: "Votre demande d'inscription est déjà enregistrée.",
        };
      }

      const nowIso = new Date().toISOString();
      const newReg: ActivityRegistrationRecord = {
        id: `reg-${Date.now()}`,
        publication_id: publicationId,
        candidate_id: currentUser.id,
        company_id: pub.company_id,
        motivation_note: motivationNote.trim(),
        status: "pending",
        created_at: nowIso,
        updated_at: nowIso,
      };

      if (isLiveSupabase) {
        const supabase = createClient();
        if (supabase) {
          const { error } = await supabase.from("activity_registrations").insert({
            publication_id: publicationId,
            candidate_id: currentUser.id,
            company_id: pub.company_id,
            motivation_note: newReg.motivation_note,
          });
          if (error) return { ok: false, error: error.message };
        }
      }

      const targetCompany = state.companies.find((c) => c.id === pub.company_id);
      const companyNotif: NotificationItem | null = targetCompany?.owner_id
        ? {
            id: `notif-${Date.now()}`,
            user_id: targetCompany.owner_id,
            title: "Nouvelle inscription activité étudiante",
            message: `${currentUser.full_name} souhaite participer à « ${pub.title} ».`,
            link_url: "/company/applications",
            is_read: false,
            created_at: nowIso,
          }
        : null;

      setState((prev) => ({
        ...prev,
        registrations: [newReg, ...prev.registrations],
        notifications: companyNotif
          ? [companyNotif, ...prev.notifications]
          : prev.notifications,
      }));
      showToast("Demande d'inscription envoyée à l'entreprise !");
      return { ok: true };
    },
    [
      currentUser,
      isLiveSupabase,
      showToast,
      state.companies,
      state.publications,
      state.registrations,
    ]
  );

  const submitReport = useCallback(
    async ({
      publicationId,
      reason,
      details,
    }: {
      publicationId: string;
      reason: string;
      details: string;
    }) => {
      if (!currentUser) return;
      const pub = state.publications.find((p) => p.id === publicationId);
      const comp = pub
        ? state.companies.find((c) => c.id === pub.company_id)
        : undefined;

      if (isLiveSupabase) {
        const supabase = createClient();
        await supabase?.from("reports").insert({
          reporter_id: currentUser.id,
          publication_id: publicationId,
          reason,
          details,
        });
      }

      const newReport: ModerationReport = {
        id: `rep-${Date.now()}`,
        reporter_id: currentUser.id,
        reporter_name: currentUser.full_name,
        publication_id: publicationId,
        publication_title: pub?.title ?? "Publication",
        company_name: comp?.name ?? "Entreprise",
        reason,
        details,
        status: "open",
        created_at: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, reports: [newReport, ...prev.reports] }));
      showToast("Signalement transmis à l'équipe d'administration.");
    },
    [currentUser, isLiveSupabase, showToast, state.companies, state.publications]
  );

  const markNotificationRead = useCallback(
    async (id: string) => {
      if (isLiveSupabase) {
        const supabase = createClient();
        await supabase
          ?.from("notifications")
          .update({ is_read: true })
          .eq("id", id);
      }
      setState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) =>
          n.id === id ? { ...n, is_read: true } : n
        ),
      }));
    },
    [isLiveSupabase]
  );

  const markAllNotificationsRead = useCallback(async () => {
    if (!currentUser) return;
    if (isLiveSupabase) {
      const supabase = createClient();
      await supabase
        ?.from("notifications")
        .update({ is_read: true })
        .eq("user_id", currentUser.id);
    }
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.user_id === currentUser.id ? { ...n, is_read: true } : n
      ),
    }));
  }, [currentUser, isLiveSupabase]);

  // --------------------------------------------------------------------------
  // COMPANY PORTAL MUTATIONS
  // --------------------------------------------------------------------------
  const updateCompanyProfile = useCallback(
    async (updates: Partial<Company>) => {
      if (!currentCompany) return;
      if (isLiveSupabase) {
        const supabase = createClient();
        if (supabase) {
          const { domain_ids, followers_count, ...scalar } = updates;
          void followers_count;
          if (Object.keys(scalar).length > 0) {
            await supabase
              .from("companies")
              .update({ ...scalar, updated_at: new Date().toISOString() })
              .eq("id", currentCompany.id);
          }
          if (domain_ids) {
            await supabase
              .from("company_domains")
              .delete()
              .eq("company_id", currentCompany.id);
            if (domain_ids.length > 0) {
              await supabase.from("company_domains").insert(
                domain_ids.map((domain_id) => ({
                  company_id: currentCompany.id,
                  domain_id,
                }))
              );
            }
          }
        }
      }

      setState((prev) => ({
        ...prev,
        companies: prev.companies.map((c) =>
          c.id === currentCompany.id ? { ...c, ...updates } : c
        ),
      }));
      showToast("Page entreprise et enjeux industriels enregistrés.");
    },
    [currentCompany, isLiveSupabase, showToast]
  );

  const savePublication = useCallback(
    async (
      pubInput: Omit<Publication, "id" | "company_id" | "created_at"> & {
        id?: string;
      }
    ) => {
      if (!currentCompany) {
        return { ok: false, error: "Aucun espace entreprise actif." };
      }
      if (pubInput.domain_ids.length === 0) {
        return {
          ok: false,
          error: "Associez au moins un domaine professionnel à la publication.",
        };
      }

      const nowIso = new Date().toISOString();
      let pubId = pubInput.id ?? `pub-${Date.now()}`;

      if (isLiveSupabase) {
        const supabase = createClient();
        if (supabase) {
          if (pubInput.id) {
            await supabase
              .from("publications")
              .update({
                publication_type: pubInput.publication_type,
                title: pubInput.title,
                short_description: pubInput.short_description,
                full_description: pubInput.full_description,
                location: pubInput.location,
                target_study_levels: pubInput.target_study_levels,
                target_specialties: pubInput.target_specialties,
                status: pubInput.status,
                deadline_date: pubInput.deadline_date,
                updated_at: nowIso,
              })
              .eq("id", pubInput.id);
          } else {
            const { data: inserted, error } = await supabase
              .from("publications")
              .insert({
                company_id: currentCompany.id,
                publication_type: pubInput.publication_type,
                title: pubInput.title,
                short_description: pubInput.short_description,
                full_description: pubInput.full_description,
                location: pubInput.location,
                target_study_levels: pubInput.target_study_levels,
                target_specialties: pubInput.target_specialties,
                status: pubInput.status,
                deadline_date: pubInput.deadline_date,
              })
              .select("id")
              .single();
            if (error) return { ok: false, error: error.message };
            if (inserted?.id) {
              pubId = String(inserted.id);
              await supabase.from("publication_domains").insert(
                pubInput.domain_ids.map((domain_id) => ({
                  publication_id: inserted.id,
                  domain_id,
                }))
              );
              if (pubInput.offer_details) {
                await supabase.from("job_offers").insert({
                  publication_id: inserted.id,
                  ...pubInput.offer_details,
                });
              }
              if (pubInput.activity_details) {
                await supabase.from("student_activities").insert({
                  publication_id: inserted.id,
                  ...pubInput.activity_details,
                });
              }
              if (pubInput.mini_project_details) {
                await supabase.from("mini_projects").insert({
                  publication_id: inserted.id,
                  company_id: currentCompany.id,
                  ...pubInput.mini_project_details,
                });
              }
            }
          }
        }
      }

      const record: Publication = {
        ...pubInput,
        id: pubId,
        company_id: currentCompany.id,
        created_at:
          state.publications.find((p) => p.id === pubId)?.created_at ?? nowIso,
      };

      setState((prev) => {
        const exists = prev.publications.some((p) => p.id === pubId);
        return {
          ...prev,
          publications: exists
            ? prev.publications.map((p) => (p.id === pubId ? record : p))
            : [record, ...prev.publications],
        };
      });

      showToast(
        pubInput.id
          ? "Publication mise à jour."
          : "Publication diffusée ! Elle est visible dans le fil des candidats des domaines associés."
      );
      return { ok: true, id: pubId };
    },
    [currentCompany, isLiveSupabase, showToast, state.publications]
  );

  const deletePublication = useCallback(
    async (publicationId: string) => {
      if (isLiveSupabase) {
        const supabase = createClient();
        await supabase?.from("publications").delete().eq("id", publicationId);
      }
      setState((prev) => ({
        ...prev,
        publications: prev.publications.filter((p) => p.id !== publicationId),
      }));
      showToast("Publication supprimée.", "info");
    },
    [isLiveSupabase, showToast]
  );

  const updateApplicationStatus = useCallback(
    async (
      applicationId: string,
      status: ApplicationStatus,
      feedback?: string
    ) => {
      const target = state.applications.find((a) => a.id === applicationId);
      if (!target) return;
      const pub = state.publications.find((p) => p.id === target.publication_id);
      const nowIso = new Date().toISOString();

      if (isLiveSupabase) {
        const supabase = createClient();
        await supabase
          ?.from("applications")
          .update({ status, company_feedback: feedback, updated_at: nowIso })
          .eq("id", applicationId);
      }

      const statusLabels: Record<ApplicationStatus, string> = {
        pending: "En attente",
        in_review: "En cours d'étude",
        accepted: "Acceptée",
        rejected: "Non retenue",
      };

      const notif: NotificationItem = {
        id: `notif-${Date.now()}`,
        user_id: target.candidate_id,
        title: `Candidature : ${statusLabels[status]}`,
        message: `Le statut de votre candidature pour « ${
          pub?.title ?? "Offre"
        } » est passé à « ${statusLabels[status]} ».`,
        link_url: "/candidate/applications",
        is_read: false,
        created_at: nowIso,
      };

      setState((prev) => ({
        ...prev,
        applications: prev.applications.map((a) =>
          a.id === applicationId
            ? {
                ...a,
                status,
                company_feedback: feedback ?? a.company_feedback,
                updated_at: nowIso,
              }
            : a
        ),
        notifications: [notif, ...prev.notifications],
      }));
      showToast(`Statut de candidature mis à jour (${statusLabels[status]}).`);
    },
    [isLiveSupabase, showToast, state.applications, state.publications]
  );

  const updateRegistrationStatus = useCallback(
    async (registrationId: string, status: RegistrationStatus) => {
      const target = state.registrations.find((r) => r.id === registrationId);
      if (!target) return;
      const pub = state.publications.find((p) => p.id === target.publication_id);
      const nowIso = new Date().toISOString();

      if (isLiveSupabase) {
        const supabase = createClient();
        await supabase
          ?.from("activity_registrations")
          .update({ status, updated_at: nowIso })
          .eq("id", registrationId);
      }

      const labels: Record<RegistrationStatus, string> = {
        pending: "En attente",
        approved: "Confirmée",
        waitlisted: "Liste d'attente",
        declined: "Refusée",
      };

      const notif: NotificationItem = {
        id: `notif-${Date.now()}`,
        user_id: target.candidate_id,
        title: `Inscription activité : ${labels[status]}`,
        message: `Votre demande pour « ${pub?.title ?? "Activité"} » est ${
          labels[status]
        }.`,
        link_url: "/candidate/applications",
        is_read: false,
        created_at: nowIso,
      };

      setState((prev) => ({
        ...prev,
        registrations: prev.registrations.map((r) =>
          r.id === registrationId ? { ...r, status, updated_at: nowIso } : r
        ),
        publications: prev.publications.map((p) => {
          if (
            p.id === target.publication_id &&
            p.activity_details &&
            status === "approved" &&
            target.status !== "approved"
          ) {
            return {
              ...p,
              activity_details: {
                ...p.activity_details,
                seats_remaining: Math.max(0, p.activity_details.seats_remaining - 1),
              },
            };
          }
          return p;
        }),
        notifications: [notif, ...prev.notifications],
      }));
      showToast(`Inscription mise à jour (${labels[status]}).`);
    },
    [isLiveSupabase, showToast, state.publications, state.registrations]
  );

  // --------------------------------------------------------------------------
  // ADMIN PORTAL MUTATIONS
  // --------------------------------------------------------------------------
  const verifyCompany = useCallback(
    async (companyId: string, status: VerificationStatus) => {
      if (isLiveSupabase) {
        const supabase = createClient();
        await supabase
          ?.from("companies")
          .update({
            verification_status: status,
            verified_at: status === "verified" ? new Date().toISOString() : null,
          })
          .eq("id", companyId);
      }
      setState((prev) => ({
        ...prev,
        companies: prev.companies.map((c) =>
          c.id === companyId ? { ...c, verification_status: status } : c
        ),
      }));
      showToast(
        status === "verified"
          ? "Entreprise validée et certifiée sur TalentBridge !"
          : "Statut de vérification entreprise mis à jour."
      );
    },
    [isLiveSupabase, showToast]
  );

  const toggleUserSuspension = useCallback(
    async (userId: string) => {
      const target = state.users.find((u) => u.id === userId);
      if (!target || target.role === "admin") return;
      const nextStatus =
        target.account_status === "active" ? "suspended" : "active";

      if (isLiveSupabase) {
        const supabase = createClient();
        await supabase
          ?.from("profiles")
          .update({ account_status: nextStatus })
          .eq("id", userId);
      }

      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === userId ? { ...u, account_status: nextStatus } : u
        ),
      }));
      showToast(
        nextStatus === "suspended"
          ? `Compte de ${target.full_name} suspendu.`
          : `Compte de ${target.full_name} réactivé.`
      );
    },
    [isLiveSupabase, showToast, state.users]
  );

  const saveDomain = useCallback(
    async (
      domainInput: Omit<Domain, "id" | "sort_order" | "is_active"> & {
        id?: string;
      }
    ) => {
      const domId = domainInput.id ?? `dom-${Date.now()}`;
      const slug = domainInput.slug || slugify(domainInput.name);

      if (isLiveSupabase) {
        const supabase = createClient();
        if (domainInput.id) {
          await supabase
            ?.from("domains")
            .update({
              name: domainInput.name,
              slug,
              description: domainInput.description,
              icon_name: domainInput.icon_name,
              color_accent: domainInput.color_accent,
              image_url: domainInput.image_url,
            })
            .eq("id", domainInput.id);
        } else {
          await supabase?.from("domains").insert({
            name: domainInput.name,
            slug,
            description: domainInput.description,
            icon_name: domainInput.icon_name,
            color_accent: domainInput.color_accent,
            image_url: domainInput.image_url,
            sort_order: state.domains.length + 1,
          });
        }
      }

      setState((prev) => {
        const exists = prev.domains.some((d) => d.id === domId);
        if (exists) {
          return {
            ...prev,
            domains: prev.domains.map((d) =>
              d.id === domId ? { ...d, ...domainInput, slug } : d
            ),
          };
        }
        const created: Domain = {
          id: domId,
          name: domainInput.name,
          slug,
          description: domainInput.description,
          icon_name: domainInput.icon_name || "Layers",
          color_accent: domainInput.color_accent || "#0284C7",
          image_url: domainInput.image_url,
          sort_order: prev.domains.length + 1,
          is_active: true,
        };
        return { ...prev, domains: [...prev.domains, created] };
      });

      showToast(
        domainInput.id
          ? "Domaine professionnel modifié."
          : "Nouveau domaine professionnel ajouté à la plateforme."
      );
    },
    [isLiveSupabase, showToast, state.domains.length]
  );

  const deleteDomain = useCallback(
    async (domainId: string) => {
      if (isLiveSupabase) {
        const supabase = createClient();
        await supabase?.from("domains").delete().eq("id", domainId);
      }
      setState((prev) => ({
        ...prev,
        domains: prev.domains.filter((d) => d.id !== domainId),
      }));
      showToast("Domaine professionnel supprimé.", "info");
    },
    [isLiveSupabase, showToast]
  );

  const moderatePublicationStatus = useCallback(
    async (publicationId: string, status: "published" | "suspended") => {
      if (isLiveSupabase) {
        const supabase = createClient();
        await supabase
          ?.from("publications")
          .update({ status })
          .eq("id", publicationId);
      }
      setState((prev) => ({
        ...prev,
        publications: prev.publications.map((p) =>
          p.id === publicationId ? { ...p, status } : p
        ),
      }));
      showToast(
        status === "suspended"
          ? "Publication masquée par modération."
          : "Publication rétablie."
      );
    },
    [isLiveSupabase, showToast]
  );

  const resolveModerationReport = useCallback(
    async (reportId: string, status: "resolved" | "dismissed") => {
      if (isLiveSupabase) {
        const supabase = createClient();
        await supabase?.from("reports").update({ status }).eq("id", reportId);
      }
      setState((prev) => ({
        ...prev,
        reports: prev.reports.map((r) =>
          r.id === reportId ? { ...r, status } : r
        ),
      }));
      showToast("Signalement traité.");
    },
    [isLiveSupabase, showToast]
  );

  const value = useMemo<PlatformContextValue>(
    () => ({
      isHydrated,
      isLiveSupabase,
      currentUser,
      currentCandidate,
      currentCompany,
      domains: state.domains,
      companies: state.companies,
      publications: state.publications,
      candidates: state.candidates,
      users: state.users,
      applications: state.applications,
      registrations: state.registrations,
      favoriteIds,
      followedCompanyIds,
      notifications: userNotifications,
      reports: state.reports,
      toast,
      showToast,
      clearToast,
      requestLoginOtp,
      verifyLoginOtp,
      resendLoginOtp,
      loginWithOAuth,
      loginAsDemoRole,
      registerCandidate,
      registerCompany,
      logout,
      getCandidateFeed,
      getCompanyById,
      getCompanyBySlug,
      getDomainById,
      getDomainBySlug,
      getCandidateById,
      updateCandidateProfile,
      addCandidateExperience,
      removeCandidateExperience,
      addPortfolioProject,
      removePortfolioProject,
      addCandidateCertification,
      removeCandidateCertification,
      uploadCandidateCv,
      openSignedCv,
      toggleFavorite,
      toggleFollowCompany,
      applyToPublication,
      registerForActivity,
      submitReport,
      markNotificationRead,
      markAllNotificationsRead,
      updateCompanyProfile,
      savePublication,
      deletePublication,
      updateApplicationStatus,
      updateRegistrationStatus,
      verifyCompany,
      toggleUserSuspension,
      saveDomain,
      deleteDomain,
      moderatePublicationStatus,
      resolveModerationReport,
    }),
    [
      isHydrated,
      isLiveSupabase,
      currentUser,
      currentCandidate,
      currentCompany,
      state.domains,
      state.companies,
      state.publications,
      state.candidates,
      state.users,
      state.applications,
      state.registrations,
      favoriteIds,
      followedCompanyIds,
      userNotifications,
      state.reports,
      toast,
      showToast,
      clearToast,
      requestLoginOtp,
      verifyLoginOtp,
      resendLoginOtp,
      loginWithOAuth,
      loginAsDemoRole,
      registerCandidate,
      registerCompany,
      logout,
      getCandidateFeed,
      getCompanyById,
      getCompanyBySlug,
      getDomainById,
      getDomainBySlug,
      getCandidateById,
      updateCandidateProfile,
      addCandidateExperience,
      removeCandidateExperience,
      addPortfolioProject,
      removePortfolioProject,
      addCandidateCertification,
      removeCandidateCertification,
      uploadCandidateCv,
      openSignedCv,
      toggleFavorite,
      toggleFollowCompany,
      applyToPublication,
      registerForActivity,
      submitReport,
      markNotificationRead,
      markAllNotificationsRead,
      updateCompanyProfile,
      savePublication,
      deletePublication,
      updateApplicationStatus,
      updateRegistrationStatus,
      verifyCompany,
      toggleUserSuspension,
      saveDomain,
      deleteDomain,
      moderatePublicationStatus,
      resolveModerationReport,
    ]
  );

  return (
    <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>
  );
}

export function usePlatform(): PlatformContextValue {
  const ctx = useContext(PlatformContext);
  if (!ctx) {
    throw new Error("usePlatform must be used within a PlatformProvider");
  }
  return ctx;
}
