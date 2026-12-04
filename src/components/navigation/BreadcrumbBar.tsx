"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Home } from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";

interface Crumb {
  label: string;
  href?: string;
}

export function BreadcrumbBar() {
  const pathname = usePathname();
  const {
    domains,
    companies,
    publications,
    candidates,
  } = usePlatform();

  if (!pathname || pathname === "/") {
    return null;
  }

  const segments = pathname.split("/").filter(Boolean);
  const crumbs: Crumb[] = [{ label: "Accueil", href: "/" }];

  if (segments[0] === "domains") {
    crumbs.push({
      label: "Domaines professionnels",
      href: segments.length > 1 ? "/domains" : undefined,
    });
    if (segments[1]) {
      const dom = domains.find((d) => d.slug === segments[1]);
      crumbs.push({ label: dom?.name ?? "Détail du domaine" });
    }
  } else if (segments[0] === "offers") {
    crumbs.push({
      label: "Stages & Emplois",
      href: segments.length > 1 ? "/offers" : undefined,
    });
    if (segments[1]) {
      const pub = publications.find((p) => p.id === segments[1]);
      crumbs.push({ label: pub?.title ?? "Détail de l'offre" });
    }
  } else if (segments[0] === "activities") {
    crumbs.push({
      label: "Formations, Visites & Mini-projets",
      href: segments.length > 1 ? "/activities" : undefined,
    });
    if (segments[1]) {
      const pub = publications.find((p) => p.id === segments[1]);
      crumbs.push({ label: pub?.title ?? "Détail de l'activité" });
    }
  } else if (segments[0] === "companies") {
    crumbs.push({
      label: "Entreprises partenaires",
      href: segments.length > 1 ? "/companies" : undefined,
    });
    if (segments[1]) {
      const comp = companies.find((c) => c.slug === segments[1]);
      crumbs.push({ label: comp?.name ?? "Fiche entreprise" });
    }
  } else if (segments[0] === "candidates" && segments[1]) {
    const cand = candidates.find((c) => c.id === segments[1]);
    crumbs.push({
      label: cand
        ? `Profil de ${cand.first_name} ${cand.last_name}`
        : "Profil candidat",
    });
  } else if (segments[0] === "feed") {
    crumbs.push({ label: "Espace Candidat", href: "/feed" });
    crumbs.push({ label: "Mon Fil personnalisé" });
  } else if (segments[0] === "candidate") {
    crumbs.push({ label: "Espace Candidat", href: "/feed" });
    if (segments[1] === "applications") {
      crumbs.push({ label: "Mes Candidatures & Inscriptions" });
    } else if (segments[1] === "profile") {
      crumbs.push({ label: "Mon Profil, CV & Portfolio" });
    }
  } else if (segments[0] === "company") {
    crumbs.push({ label: "Espace Entreprise", href: "/company/dashboard" });
    if (segments[1] === "dashboard") {
      crumbs.push({ label: "Tableau de bord" });
    } else if (segments[1] === "profile") {
      crumbs.push({ label: "Présentation & Enjeux" });
    } else if (segments[1] === "publications") {
      crumbs.push({ label: "Publier une offre ou activité" });
    } else if (segments[1] === "applications") {
      crumbs.push({ label: "Candidatures & Inscriptions reçues" });
    }
  } else if (segments[0] === "admin") {
    crumbs.push({ label: "Espace Administrateur" });
  } else if (segments[0] === "login") {
    crumbs.push({ label: "Connexion" });
  } else if (segments[0] === "signup") {
    crumbs.push({ label: "Création de compte" });
  }

  return (
    <div className="w-full max-w-full overflow-hidden border-b border-border/40 bg-background/30 backdrop-blur-md">
      <nav
        aria-label="Fil d'Ariane"
        className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 py-2 flex items-center gap-1.5 text-xs overflow-x-auto no-scrollbar whitespace-nowrap"
      >
        {crumbs.map((crumb, idx) => {
          const isLast = idx === crumbs.length - 1;
          return (
            <React.Fragment key={`${crumb.label}-${idx}`}>
              {idx > 0 && (
                <ChevronRight
                  className="h-3.5 w-3.5 shrink-0 text-muted-foreground/60"
                  aria-hidden="true"
                />
              )}
              {crumb.href && !isLast ? (
                <Link
                  href={crumb.href}
                  className="inline-flex items-center gap-1 text-muted-foreground hover:text-primary transition-colors whitespace-nowrap"
                >
                  {idx === 0 && <Home className="h-3.5 w-3.5" aria-hidden="true" />}
                  <span>{crumb.label}</span>
                </Link>
              ) : (
                <span className="font-medium text-foreground truncate max-w-[260px] sm:max-w-[420px]">
                  {crumb.label}
                </span>
              )}
            </React.Fragment>
          );
        })}
      </nav>
    </div>
  );
}
