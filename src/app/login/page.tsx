"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  GraduationCap,
  Info,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { cn } from "@/lib/utils";

const OTP_LENGTH = 6;

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    isLiveSupabase,
    requestLoginOtp,
    verifyLoginOtp,
    resendLoginOtp,
    loginWithOAuth,
    loginAsDemoRole,
  } = usePlatform();

  const verifiedParam = searchParams.get("verified");
  const registeredParam = searchParams.get("registered");
  const prefillEmail = searchParams.get("email") ?? "";
  const nextPath = searchParams.get("next");

  const [step, setStep] = useState<"credentials" | "otp">("credentials");
  const [email, setEmail] = useState(prefillEmail);
  const [password, setPassword] = useState("");
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [challengeToken, setChallengeToken] = useState<string | undefined>();
  const [deliveryChannel, setDeliveryChannel] = useState<
    "supabase" | "email" | "local_dev" | undefined
  >();
  const [devCode, setDevCode] = useState<string | undefined>();
  const [cooldown, setCooldown] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  useEffect(() => {
    if (step === "otp") {
      inputRefs.current[0]?.focus();
    }
  }, [step]);

  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    const res = await requestLoginOtp(email, password);
    setSubmitting(false);

    if (!res.ok) {
      setErrorMsg(res.error ?? "Impossible d'initier la connexion.");
      return;
    }

    setChallengeToken(res.challengeToken);
    setDeliveryChannel(res.deliveryChannel);
    setDevCode(res.devCode);
    setDigits(Array(OTP_LENGTH).fill(""));
    setCooldown(30);
    setStep("otp");
  };

  const handleDigitChange = (index: number, rawVal: string) => {
    const cleaned = rawVal.replace(/\D/g, "");
    if (!cleaned) {
      setDigits((prev) => {
        const next = [...prev];
        next[index] = "";
        return next;
      });
      return;
    }

    if (cleaned.length > 1) {
      const chars = cleaned.slice(0, OTP_LENGTH).split("");
      setDigits((prev) => {
        const next = [...prev];
        for (let i = 0; i < OTP_LENGTH; i += 1) {
          next[i] = chars[i] ?? "";
        }
        return next;
      });
      const focusIdx = Math.min(chars.length, OTP_LENGTH - 1);
      inputRefs.current[focusIdx]?.focus();
      return;
    }

    setDigits((prev) => {
      const next = [...prev];
      next[index] = cleaned;
      return next;
    });

    if (index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleDigitKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "");
    if (!pasted) return;
    e.preventDefault();
    const chars = pasted.slice(0, OTP_LENGTH).split("");
    const filled = Array.from({ length: OTP_LENGTH }, (_, i) => chars[i] ?? "");
    setDigits(filled);
    const focusIdx = Math.min(chars.length, OTP_LENGTH - 1);
    inputRefs.current[focusIdx]?.focus();
  };

  const fullCode = digits.join("");

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullCode.length !== OTP_LENGTH) {
      setErrorMsg("Veuillez saisir les 6 chiffres du code de vérification.");
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);
    const res = await verifyLoginOtp({
      email,
      code: fullCode,
      challengeToken,
    });
    setSubmitting(false);

    if (!res.ok) {
      setErrorMsg(res.error ?? "Code de vérification invalide.");
      return;
    }

    router.push(nextPath || res.redirectTo || "/feed");
  };

  const handleResend = async () => {
    if (cooldown > 0 || submitting) return;
    setErrorMsg(null);
    setSubmitting(true);
    const res = await resendLoginOtp(email);
    setSubmitting(false);

    if (!res.ok) {
      setErrorMsg(res.error ?? "Impossible de renvoyer le code.");
      return;
    }

    setChallengeToken(res.challengeToken);
    setDeliveryChannel(res.deliveryChannel);
    setDevCode(res.devCode);
    setDigits(Array(OTP_LENGTH).fill(""));
    setCooldown(30);
    inputRefs.current[0]?.focus();
  };

  return (
    <div className="mx-auto max-w-5xl px-3 sm:px-6 py-8 sm:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start min-w-0">
        <div className="lg:col-span-7 tb-card p-5 sm:p-8 min-w-0">
        {/* Step Progress Indicator */}
        <div className="flex items-center justify-between gap-2 pb-5 mb-6 border-b border-border">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "flex h-6 w-6 items-center justify-center rounded-full font-mono text-xs font-semibold",
                step === "credentials"
                  ? "bg-primary text-primary-foreground"
                  : "bg-emerald-500/18 text-emerald-700 dark:text-emerald-300"
              )}
            >
              {step === "otp" ? <CheckCircle2 className="h-3.5 w-3.5" /> : "1"}
            </span>
            <span className="text-xs font-medium text-foreground">
              Identifiants
            </span>
          </div>

          <div className="h-px flex-1 bg-border mx-2" />

          <div className="flex items-center gap-2">
            <span
              className={cn(
                "flex h-6 w-6 items-center justify-center rounded-full font-mono text-xs font-semibold",
                step === "otp"
                  ? "bg-primary text-primary-foreground"
                  : "bg-subtle text-muted-foreground border border-border"
              )}
            >
              2
            </span>
            <span
              className={cn(
                "text-xs font-medium",
                step === "otp" ? "text-foreground" : "text-muted-foreground"
              )}
            >
              Code e-mail
            </span>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-primary">
          <ShieldCheck className="h-3.5 w-3.5" />
          Authentification par code e-mail
        </span>

        {step === "credentials" ? (
          <>
            <h1 className="mt-2 text-2xl sm:text-3xl font-semibold text-foreground">
              Connexion à TalentBridge
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Saisissez votre adresse e-mail et votre mot de passe pour recevoir
              un code de vérification à usage unique par e-mail.
            </p>

            {(verifiedParam === "false" || registeredParam === "1") && (
              <div className="mt-5 rounded-[12px] border border-cyan-500/30 bg-cyan-500/8 p-3.5 text-xs sm:text-sm text-foreground">
                <strong>Compte enregistré :</strong> saisissez votre mot de passe
                ci-dessous afin de recevoir votre code de vérification à 6
                chiffres par e-mail.
              </div>
            )}

            {errorMsg && (
              <div className="mt-5 flex items-start gap-2.5 rounded-[12px] border border-amber-500/30 bg-amber-500/10 p-3.5 text-sm text-amber-800 dark:text-amber-200">
                <Info className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleRequestCode} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-semibold uppercase tracking-wider text-foreground/80 mb-1.5"
                >
                  Adresse e-mail
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="prenom.nom@ecole-ou-entreprise.fr"
                    className="tb-input pl-10"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-foreground/80 mb-1.5"
                >
                  Mot de passe
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
                  <input
                    id="login-password"
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="tb-input pl-10"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full tb-btn-primary py-3 text-sm disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Envoi du code de vérification...</span>
                  </>
                ) : (
                  <>
                    <span>Continuer & recevoir le code</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            {isLiveSupabase && (
              <div className="mt-6">
                <div className="relative flex items-center justify-center">
                  <div className="border-t border-border w-full" />
                  <span className="px-3 text-xs text-muted-foreground shrink-0">
                    ou continuer avec OAuth
                  </span>
                  <div className="border-t border-border w-full" />
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => loginWithOAuth("google")}
                    className="tb-btn-secondary text-xs sm:text-sm py-2.5"
                  >
                    Google
                  </button>
                  <button
                    type="button"
                    onClick={() => loginWithOAuth("github")}
                    className="tb-btn-secondary text-xs sm:text-sm py-2.5"
                  >
                    GitHub
                  </button>
                </div>
              </div>
            )}

            <p className="mt-6 text-center text-sm text-muted-foreground">
              Pas encore de compte ?{" "}
              <Link
                href="/signup"
                className="font-semibold text-primary hover:underline"
              >
                Créer un compte Candidat ou Entreprise
              </Link>
            </p>
          </>
        ) : (
          <>
            <h1 className="mt-2 text-2xl sm:text-3xl font-semibold text-foreground">
              Vérifiez votre boîte e-mail
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
              Nous avons envoyé un code à 6 chiffres à{" "}
              <strong className="text-foreground">{email}</strong>. Saisissez-le
              ci-dessous pour ouvrir votre session (valable 10 minutes).
            </p>

            {deliveryChannel === "local_dev" && devCode && (
              <div className="mt-5 rounded-[12px] border border-cyan-500/35 bg-cyan-500/10 p-3.5 text-xs space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-foreground inline-flex items-center gap-1.5">
                    <KeyRound className="h-3.5 w-3.5 text-primary" />
                    Aperçu boîte mail locale (Développement)
                  </span>
                  <button
                    type="button"
                    onClick={() => setDigits(devCode.split(""))}
                    className="rounded-md bg-primary text-primary-foreground px-2.5 py-1 font-mono text-[11px] font-semibold cursor-pointer hover:opacity-90"
                  >
                    Insérer {devCode}
                  </button>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  Aucun serveur SMTP/Supabase externe n&apos;est renseigné dans{" "}
                  <code>.env.local</code>. Ajoutez{" "}
                  <code>RESEND_API_KEY</code> ou vos clés{" "}
                  <code>NEXT_PUBLIC_SUPABASE_URL</code> pour l&apos;envoi vers une
                  boîte e-mail réelle.
                </p>
              </div>
            )}

            {errorMsg && (
              <div className="mt-5 flex items-start gap-2.5 rounded-[12px] border border-amber-500/30 bg-amber-500/10 p-3.5 text-sm text-amber-800 dark:text-amber-200">
                <Info className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleVerifyCode} className="mt-6 space-y-5">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-foreground/80 mb-2.5 text-center">
                  Code de vérification à 6 chiffres
                </label>
                <div
                  onPaste={handleOtpPaste}
                  className="grid grid-cols-6 gap-2 sm:gap-2.5"
                >
                  {digits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        inputRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      autoComplete={idx === 0 ? "one-time-code" : "off"}
                      maxLength={OTP_LENGTH}
                      aria-label={`Chiffre ${idx + 1}`}
                      value={digit}
                      onChange={(e) => handleDigitChange(idx, e.target.value)}
                      onKeyDown={(e) => handleDigitKeyDown(idx, e)}
                      className="tb-input h-12 sm:h-14 text-center font-mono text-lg sm:text-xl font-bold tracking-widest px-0"
                    />
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || fullCode.length !== OTP_LENGTH}
                className="w-full tb-btn-primary py-3 text-sm disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Vérification du code...</span>
                  </>
                ) : (
                  <>
                    <span>Vérifier le code & se connecter</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-5 pt-4 border-t border-border flex flex-wrap items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  setStep("credentials");
                  setErrorMsg(null);
                }}
                className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Changer d&apos;adresse e-mail</span>
              </button>

              <button
                type="button"
                disabled={cooldown > 0 || submitting}
                onClick={handleResend}
                className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline disabled:opacity-50 disabled:no-underline cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>
                  {cooldown > 0
                    ? `Renvoyer dans ${cooldown}s`
                    : "Renvoyer un nouveau code"}
                </span>
              </button>
            </div>
          </>
        )}
        </div>

        {/* Right Column — 1-Click Demo Credentials */}
        <div className="lg:col-span-5 space-y-4 min-w-0">
          <div className="tb-card p-5 sm:p-6">
            <span className="font-mono text-xs uppercase tracking-widest text-primary">
              Comptes de démonstration
            </span>
            <h2 className="mt-1.5 text-lg font-semibold text-foreground">
              Tester chaque espace en 1 clic
            </h2>
            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
              Ouvrez directement l&apos;un des trois espaces fonctionnels pré-remplis avec
              des données réalistes :
            </p>

            <div className="mt-4 space-y-3">
              <button
                type="button"
                onClick={() => router.push(loginAsDemoRole("candidate"))}
                className="w-full text-left rounded-[12px] border border-border bg-subtle/50 p-3.5 hover:border-primary transition-colors cursor-pointer group"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-foreground group-hover:text-primary">
                    <GraduationCap className="h-4 w-4 text-primary shrink-0" />
                    <span>Espace Candidat — Amina Benali</span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-0.5 transition-transform shrink-0" />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  5e année INSA Lyon · Domaines : Automobile, Électronique, Industrie
                </p>
              </button>

              <button
                type="button"
                onClick={() => router.push(loginAsDemoRole("company"))}
                className="w-full text-left rounded-[12px] border border-border bg-subtle/50 p-3.5 hover:border-emerald-500 transition-colors cursor-pointer group"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-foreground group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
                    <Building2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>Espace Entreprise — VoltDrive Mobility</span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-0.5 transition-transform shrink-0" />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Gestion des offres, formations, visites d&apos;usine et candidatures reçues
                </p>
              </button>

              <button
                type="button"
                onClick={() => router.push(loginAsDemoRole("admin"))}
                className="w-full text-left rounded-[12px] border border-border bg-subtle/50 p-3.5 hover:border-cyan-500 transition-colors cursor-pointer group"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-foreground group-hover:text-primary">
                    <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
                    <span>Espace Administrateur</span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-0.5 transition-transform shrink-0" />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Validation entreprises (AeroPulse en attente), domaines & modération
                </p>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 text-center text-sm text-muted-foreground">
          Chargement...
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
