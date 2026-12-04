"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Database, Orbit, ShieldCheck } from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";

export function FooterSection() {
  const router = useRouter();
  const { domains, isLiveSupabase, loginAsDemoRole } = usePlatform();

  return (
    <footer className="mt-20 border-t border-border bg-background/80 backdrop-blur-lg">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div>
            <div className="flex items-center gap-2.5">
              <div className="liquid-glass flex h-8 w-8 items-center justify-center rounded-full text-primary">
                <Orbit className="h-4 w-4" aria-hidden="true" />
              </div>
              <span className="font-mono text-sm font-semibold tracking-[0.16em] uppercase text-foreground">
                TALENTBRIDGE
              </span>
            </div>
            <p className="mt-3 text-sm text-foreground/70 leading-relaxed">
              La passerelle structurée entre étudiants (3e, 4e, 5e année), jeunes
              diplômés et entreprises industrielles et technologiques.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-border bg-subtle px-3 py-1.5 text-xs text-foreground/75">
              <Database className="h-3.5 w-3.5 text-primary" />
              <span>
                {isLiveSupabase
                  ? "Connecté à Supabase PostgreSQL (RLS actif)"
                  : "Prêt pour Supabase Cloud (.env.local)"}
              </span>
            </div>
          </div>

          {/* Domains Column */}
          <div>
            <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
              Domaines professionnels
            </h3>
            <ul className="mt-4 space-y-2 text-sm">
              {domains.slice(0, 6).map((dom) => (
                <li key={dom.id}>
                  <Link
                    href={`/domains/${dom.slug}`}
                    className="text-foreground/75 hover:text-primary transition-colors"
                  >
                    {dom.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Navigation Column */}
          <div>
            <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
              Explorer la plateforme
            </h3>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <Link
                  href="/domains"
                  className="text-foreground/75 hover:text-primary transition-colors"
                >
                  Explorer tous les domaines
                </Link>
              </li>
              <li>
                <Link
                  href="/offers"
                  className="text-foreground/75 hover:text-primary transition-colors"
                >
                  Offres de stages, PFE & emplois
                </Link>
              </li>
              <li>
                <Link
                  href="/activities"
                  className="text-foreground/75 hover:text-primary transition-colors"
                >
                  Formations, visites & événements
                </Link>
              </li>
              <li>
                <Link
                  href="/companies"
                  className="text-foreground/75 hover:text-primary transition-colors"
                >
                  Entreprises & enjeux industriels
                </Link>
              </li>
            </ul>
          </div>

          {/* Role Spaces Quick Access */}
          <div>
            <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
              Tester les 3 Espaces
            </h3>
            <p className="mt-3 text-xs text-muted-foreground leading-relaxed">
              Accédez immédiatement à chaque espace en démo ou via la connexion sécurisée :
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => router.push(loginAsDemoRole("candidate"))}
                className="rounded-lg border border-border bg-subtle px-3 py-1.5 text-xs font-medium text-foreground hover:border-primary hover:text-primary transition-colors cursor-pointer"
              >
                Espace Candidat
              </button>
              <button
                type="button"
                onClick={() => router.push(loginAsDemoRole("company"))}
                className="rounded-lg border border-border bg-subtle px-3 py-1.5 text-xs font-medium text-foreground hover:border-primary hover:text-primary transition-colors cursor-pointer"
              >
                Espace Entreprise
              </button>
              <button
                type="button"
                onClick={() => router.push(loginAsDemoRole("admin"))}
                className="inline-flex items-center gap-1 rounded-lg border border-border bg-subtle px-3 py-1.5 text-xs font-medium text-foreground hover:border-primary hover:text-primary transition-colors cursor-pointer"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                <span>Espace Admin</span>
              </button>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>
            © {new Date().getFullYear()} TalentBridge — Transition Académique & Monde
            Professionnel.
          </p>
          <p className="font-mono">
            Filtrage déterministe par domaines · Sans IA · Architecture évolutive
          </p>
        </div>
      </div>
    </footer>
  );
}
