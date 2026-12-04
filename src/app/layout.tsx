import type { Metadata } from "next";
import {
  Inter,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/components/providers/AppProviders";
import { BloomFieldBackground } from "@/components/ui/BloomFieldBackground";
import { MainNavbar } from "@/components/navigation/MainNavbar";
import { BreadcrumbBar } from "@/components/navigation/BreadcrumbBar";
import { FooterSection } from "@/components/navigation/FooterSection";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title:
    "TalentBridge — Passerelle Étudiants, Jeunes Diplômés & Entreprises",
  description:
    "Découvrez les entreprises par domaines professionnels, leurs enjeux réels, les compétences recherchées, les offres de stages/PFE/emplois, mini-projets, formations et visites d'entreprises.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      suppressHydrationWarning
      className={`${inter.variable} ${jakarta.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <AppProviders>
          <BloomFieldBackground />
          <div className="relative z-10 flex min-h-full w-full max-w-full flex-1 flex-col overflow-x-clip pb-24 lg:pb-0">
            <MainNavbar />
            <BreadcrumbBar />
            <main className="flex-1 w-full max-w-full min-w-0">{children}</main>
            <FooterSection />
          </div>
        </AppProviders>
      </body>
    </html>
  );
}
