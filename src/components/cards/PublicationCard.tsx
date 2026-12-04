"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Bookmark,
  Building2,
  Calendar,
  CheckCircle2,
  Flag,
  GraduationCap,
  MapPin,
  Share2,
  UserPlus,
  Users,
} from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { LiquidCard3DSurface } from "@/components/ui/animated-3d-card";
import type { Publication } from "@/lib/types";
import {
  calmDomainColor,
  cn,
  formatFullDateFr,
  formatRelativeDateFr,
  OPPORTUNITY_TYPE_LABELS,
  PUBLICATION_TYPE_BADGE,
  PUBLICATION_TYPE_LABELS,
} from "@/lib/utils";

export function PublicationCard({
  publication,
  compact = false,
}: {
  publication: Publication;
  compact?: boolean;
}) {
  const {
    currentUser,
    getCompanyById,
    getDomainById,
    favoriteIds,
    followedCompanyIds,
    toggleFavorite,
    toggleFollowCompany,
    submitReport,
    showToast,
  } = usePlatform();

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("Information imprécise");
  const [reportDetails, setReportDetails] = useState("");

  const company = getCompanyById(publication.company_id);
  const pubDomains = publication.domain_ids
    .map((id) => getDomainById(id))
    .filter((d): d is NonNullable<typeof d> => Boolean(d));

  const isSaved = favoriteIds.includes(publication.id);
  const isFollowing = company ? followedCompanyIds.includes(company.id) : false;

  const detailHref =
    publication.publication_type === "offer"
      ? `/offers/${publication.id}`
      : `/activities/${publication.id}`;

  const primaryActionLabel =
    publication.publication_type === "offer"
      ? "Voir l'offre & postuler"
      : publication.publication_type === "mini_project"
        ? "Relever le mini-projet"
        : "Consulter & s'inscrire";

  const handleShare = async () => {
    const fullUrl = `${window.location.origin}${detailHref}`;
    try {
      await navigator.clipboard.writeText(fullUrl);
      showToast("Lien de la publication copié dans le presse-papiers !");
    } catch {
      showToast(fullUrl, "info");
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitReport({
      publicationId: publication.id,
      reason: reportReason,
      details: reportDetails,
    });
    setReportOpen(false);
    setReportDetails("");
  };

  return (
    <LiquidCard3DSurface className="tb-card tb-card-hover min-w-0 p-4 sm:p-6 flex flex-col justify-between">
      <div className="min-w-0">
        {/* Top Row: Company Identity + Follow & Timestamp */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href={company ? `/companies/${company.slug}` : "#"}
              className="liquid-glass flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] text-primary font-mono font-semibold text-xs"
            >
              {company?.name
                .split(" ")
                .slice(0, 2)
                .map((w) => w[0])
                .join("") ?? "TB"}
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <Link
                  href={company ? `/companies/${company.slug}` : "#"}
                  className="text-sm font-semibold text-foreground hover:text-primary truncate transition-colors"
                >
                  {company?.name ?? "Entreprise partenaire"}
                </Link>
                {company?.verification_status === "verified" && (
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 text-primary"
                    aria-label="Entreprise vérifiée"
                  />
                )}
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                <span>{formatRelativeDateFr(publication.created_at)}</span>
                {publication.location && (
                  <>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1 truncate">
                      <MapPin className="h-3 w-3 shrink-0" />
                      {publication.location}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {company && (
            <button
              type="button"
              onClick={() => toggleFollowCompany(company.id)}
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium border transition-colors cursor-pointer shrink-0",
                isFollowing
                  ? "border-primary/40 bg-primary/12 text-primary"
                  : "border-border text-foreground/75 hover:border-primary/50 hover:text-primary"
              )}
            >
              <UserPlus className="h-3 w-3" />
              <span>{isFollowing ? "Suivie" : "Suivre"}</span>
            </button>
          )}
        </div>

        {/* Badges: Publication Type + Opportunity Type + Domains */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          <span
            className={cn(
              "inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium",
              PUBLICATION_TYPE_BADGE[publication.publication_type]
            )}
          >
            {PUBLICATION_TYPE_LABELS[publication.publication_type]}
          </span>

          {publication.offer_details && (
            <span className="inline-flex items-center rounded-full bg-subtle px-2.5 py-0.5 text-[11px] font-medium text-foreground/85 border border-border">
              {OPPORTUNITY_TYPE_LABELS[publication.offer_details.opportunity_type]}
            </span>
          )}

          {pubDomains.map((dom) => (
            <Link
              key={dom.id}
              href={`/domains/${dom.slug}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-subtle/60 px-2.5 py-0.5 text-xs text-foreground/80 hover:border-primary/50 hover:text-primary transition-colors"
            >
              <span
                className="h-2 w-2 rounded-full shrink-0"
                style={{ backgroundColor: calmDomainColor(dom.color_accent) }}
              />
              <span>{dom.name}</span>
            </Link>
          ))}
        </div>

        {/* Title & Short Description */}
        <h3 className="mt-3.5 text-base sm:text-[17px] font-semibold tracking-tight text-foreground leading-snug">
          <Link
            href={detailHref}
            className="hover:text-primary transition-colors"
          >
            {publication.title}
          </Link>
        </h3>

        <p
          className={cn(
            "mt-2 text-sm text-foreground/75 leading-relaxed",
            compact ? "line-clamp-2" : "line-clamp-3"
          )}
        >
          {publication.short_description}
        </p>

        {/* Contextual Metadata Pills */}
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
          {publication.target_study_levels.length > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <GraduationCap className="h-3.5 w-3.5 text-primary" />
              <span>{publication.target_study_levels.slice(0, 3).join(", ")}</span>
            </span>
          )}

          {publication.activity_details && (
            <>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-emerald-500" />
                <span>{formatFullDateFr(publication.activity_details.event_date)}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-primary" />
                <span>
                  {publication.activity_details.seats_remaining} /{" "}
                  {publication.activity_details.seats_total} places disponibles
                </span>
              </span>
            </>
          )}

          {publication.offer_details &&
            publication.offer_details.mandatory_skills.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 w-full mt-1">
                {publication.offer_details.mandatory_skills
                  .slice(0, 4)
                  .map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md bg-subtle border border-border px-2 py-0.5 text-[11px] font-medium text-foreground/80"
                    >
                      {skill}
                    </span>
                  ))}
              </div>
            )}
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="mt-5 pt-4 border-t border-border flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => toggleFavorite(publication.id)}
            aria-label={
              isSaved ? "Retirer des favoris" : "Enregistrer dans les favoris"
            }
            className={cn(
              "inline-flex items-center gap-1.5 rounded-[9px] px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
              isSaved
                ? "bg-primary/15 text-primary"
                : "text-foreground/70 hover:bg-subtle"
            )}
          >
            <Bookmark className={cn("h-3.5 w-3.5", isSaved && "fill-current")} />
            <span>{isSaved ? "Enregistré" : "Favori"}</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            aria-label="Partager la publication"
            className="inline-flex items-center gap-1.5 rounded-[9px] px-2.5 py-1.5 text-xs font-medium text-foreground/70 hover:bg-subtle transition-colors cursor-pointer"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>Partager</span>
          </button>

          {company && (
            <Link
              href={`/companies/${company.slug}`}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-[9px] px-2.5 py-1.5 text-xs font-medium text-foreground/70 hover:bg-subtle transition-colors"
            >
              <Building2 className="h-3.5 w-3.5" />
              <span>Entreprise</span>
            </Link>
          )}

          {currentUser && (
            <button
              type="button"
              onClick={() => setReportOpen((v) => !v)}
              title="Signaler cette publication"
              className="inline-flex items-center justify-center rounded-[9px] p-1.5 text-muted-foreground hover:text-foreground hover:bg-subtle transition-colors cursor-pointer"
            >
              <Flag className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <Link
          href={detailHref}
          className="tb-btn-primary text-xs sm:text-sm py-2 px-3.5"
        >
          <span>{primaryActionLabel}</span>
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Inline Report Form */}
      {reportOpen && (
        <form
          onSubmit={handleReportSubmit}
          className="mt-4 rounded-[10px] border border-border bg-subtle p-3.5 space-y-2.5"
        >
          <p className="text-xs font-semibold text-foreground">
            Signaler cette publication à l&apos;administration
          </p>
          <select
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            className="tb-input text-xs py-1.5"
          >
            <option value="Information imprécise">Information imprécise</option>
            <option value="Offre expirée">Offre ou activité expirée</option>
            <option value="Contenu non conforme">
              Contenu non conforme à la charte
            </option>
          </select>
          <input
            type="text"
            value={reportDetails}
            onChange={(e) => setReportDetails(e.target.value)}
            placeholder="Précisez brièvement le motif..."
            className="tb-input text-xs py-1.5"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setReportOpen(false)}
              className="text-xs text-muted-foreground hover:underline px-2 py-1 cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="tb-btn-primary text-xs px-3 py-1.5"
            >
              Envoyer le signalement
            </button>
          </div>
        </form>
      )}
    </LiquidCard3DSurface>
  );
}
