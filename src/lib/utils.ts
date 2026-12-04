import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type {
  ApplicationStatus,
  CandidateStatus,
  OpportunityType,
  PublicationType,
  RegistrationStatus,
  VerificationStatus,
} from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const PUBLICATION_TYPE_LABELS: Record<PublicationType, string> = {
  offer: "Offre de stage / emploi",
  online_training: "Formation en ligne",
  in_person_training: "Formation en présentiel",
  mini_project: "Mini-projet débutant",
  company_visit: "Visite d'entreprise",
  meetup: "Rencontre professionnelle",
  event: "Événement & conférence",
};

export const PUBLICATION_TYPE_BADGE: Record<PublicationType, string> = {
  offer: "bg-foreground/8 text-foreground border-border",
  online_training: "bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 border-indigo-500/25",
  in_person_training: "bg-zinc-500/12 text-zinc-700 dark:text-zinc-300 border-zinc-500/25",
  mini_project: "bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/25",
  company_visit: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
  meetup: "bg-teal-500/12 text-teal-700 dark:text-teal-300 border-teal-500/25",
  event: "bg-cyan-500/12 text-cyan-800 dark:text-cyan-300 border-cyan-500/25",
};

export const OPPORTUNITY_TYPE_LABELS: Record<OpportunityType, string> = {
  stage: "Stage d'études",
  pfe: "Stage PFE (Fin d'études)",
  premier_emploi: "Premier emploi",
  poste_junior: "Poste Junior",
  alternance: "Alternance",
};

export const CANDIDATE_STATUS_LABELS: Record<CandidateStatus, string> = {
  student: "Étudiant(e)",
  graduate: "Jeune diplômé(e)",
  professional: "Professionnel(le) en évolution",
};

export const APPLICATION_STATUS_META: Record<
  ApplicationStatus,
  { label: string; badgeClass: string }
> = {
  pending: {
    label: "Envoyée — En attente",
    badgeClass: "bg-slate-500/12 text-slate-700 dark:text-slate-300 border-slate-500/25",
  },
  in_review: {
    label: "En cours d'étude",
    badgeClass: "bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/25",
  },
  accepted: {
    label: "Retenue / Acceptée",
    badgeClass: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
  },
  rejected: {
    label: "Non retenue",
    badgeClass: "bg-zinc-500/14 text-zinc-700 dark:text-zinc-300 border-zinc-500/25",
  },
};

export const REGISTRATION_STATUS_META: Record<
  RegistrationStatus,
  { label: string; badgeClass: string }
> = {
  pending: {
    label: "Demande transmise",
    badgeClass: "bg-slate-500/12 text-slate-700 dark:text-slate-300 border-slate-500/25",
  },
  approved: {
    label: "Inscription confirmée",
    badgeClass: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
  },
  waitlisted: {
    label: "Liste d'attente",
    badgeClass: "bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/25",
  },
  declined: {
    label: "Complet / Clôturée",
    badgeClass: "bg-zinc-500/14 text-zinc-700 dark:text-zinc-300 border-zinc-500/25",
  },
};

export const VERIFICATION_STATUS_META: Record<
  VerificationStatus,
  { label: string; badgeClass: string }
> = {
  pending: {
    label: "En attente de validation",
    badgeClass: "bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/25",
  },
  verified: {
    label: "Entreprise vérifiée",
    badgeClass: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
  },
  rejected: {
    label: "En révision",
    badgeClass: "bg-zinc-500/14 text-zinc-700 dark:text-zinc-300 border-zinc-500/25",
  },
};

/**
 * Maps any red/crimson domain accent from seed data to a calm oceanic teal
 * without mutating database/seed records.
 */
export function calmDomainColor(hex?: string): string {
  if (!hex) return "#1E88A8";
  const upper = hex.toUpperCase();
  if (
    upper === "#E11D48" ||
    upper === "#EF4444" ||
    upper === "#DC2626" ||
    upper === "#F43F5E"
  ) {
    return "#0E7490";
  }
  return hex;
}

export function formatRelativeDateFr(isoDate: string): string {
  const target = new Date(isoDate).getTime();
  if (Number.isNaN(target)) return "";
  const diffMs = Date.now() - target;
  const diffMinutes = Math.floor(diffMs / 60000);
  if (diffMinutes < 2) return "À l'instant";
  if (diffMinutes < 60) return `Il y a ${diffMinutes} min`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `Il y a ${diffHours} h`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return "Hier";
  if (diffDays < 30) return `Il y a ${diffDays} jours`;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(isoDate));
}

export function formatFullDateFr(isoDate?: string): string {
  if (!isoDate) return "Non précisée";
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/**
 * Normalizes text for accent-insensitive, case-insensitive, punctuation-tolerant search.
 * Examples: "Électronique", "èlectro", "eletro.." -> "electronique", "electro", "eletro"
 */
export function normalizeSearchText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .replace(/['’\-_/.,;:!?()[\]"]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function toFrenchPhonetic(word: string): string {
  return word
    .replace(/qu/g, "k")
    .replace(/ck/g, "k")
    .replace(/ph/g, "f")
    .replace(/y/g, "i");
}

function damerauLevenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    new Array<number>(n + 1).fill(0)
  );

  for (let i = 0; i <= m; i += 1) dp[i][0] = i;
  for (let j = 0; j <= n; j += 1) dp[0][j] = j;

  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (
        i > 1 &&
        j > 1 &&
        a[i - 1] === b[j - 2] &&
        a[i - 2] === b[j - 1]
      ) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + cost);
      }
    }
  }

  return dp[m][n];
}

function tokenMatchesWords(
  token: string,
  normHaystack: string,
  words: string[]
): boolean {
  if (!token) return true;
  if (normHaystack.includes(token)) return true;

  const phoneticToken = toFrenchPhonetic(token);
  if (phoneticToken.length >= 3) {
    for (const w of words) {
      if (toFrenchPhonetic(w).includes(phoneticToken)) {
        return true;
      }
    }
  }

  if (token.length < 4) return false;

  const maxDist = token.length >= 8 ? 2 : 1;

  for (const w of words) {
    if (w.length < Math.max(3, token.length - 1)) continue;
    if (token.length <= 5 && w[0] !== token[0]) continue;

    const candidateLengths = [token.length - 1, token.length, token.length + 1];
    for (const rawLen of candidateLengths) {
      const len = Math.min(w.length, Math.max(1, rawLen));
      const prefix = w.slice(0, len);
      if (damerauLevenshtein(token, prefix) <= maxDist) {
        return true;
      }
    }
  }

  return false;
}

/**
 * Smart accent-insensitive & typo-tolerant multi-token search matcher.
 * Handles accents ("èlectro" === "électro" === "electro"), trailing dots/punctuation ("eletro.."),
 * 1–2 character prefix typos/transpositions ("eletro" -> "électronique", "elcetro" -> "électro"),
 * and French phonetic variants ("informatik" -> "informatique", "embarké" -> "embarqués").
 */
export function matchesSearchQuery(
  haystack: string | Array<string | undefined | null>,
  rawQuery: string
): boolean {
  const normQuery = normalizeSearchText(rawQuery);
  if (!normQuery) return true;

  const rawText = Array.isArray(haystack)
    ? haystack.filter(Boolean).join(" ")
    : haystack;

  const normHaystack = normalizeSearchText(rawText);
  if (!normHaystack) return false;

  const queryTokens = normQuery.split(" ").filter(Boolean);
  const words = normHaystack.split(" ").filter(Boolean);

  return queryTokens.every((token) =>
    tokenMatchesWords(token, normHaystack, words)
  );
}
