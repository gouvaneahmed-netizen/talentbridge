import { NextResponse } from "next/server";
import crypto from "node:crypto";

const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const MAX_ATTEMPTS = 5;

// Ephemeral per-process secret fallback when AUTH_OTP_SECRET is not set in .env.local
const FALLBACK_RUNTIME_SECRET = crypto.randomBytes(32).toString("hex");

function getOtpSecret(): string {
  return process.env.AUTH_OTP_SECRET?.trim() || FALLBACK_RUNTIME_SECRET;
}

interface ChallengeRecord {
  attempts: number;
  used: boolean;
  expiresAt: number;
}

const challengeStore = new Map<string, ChallengeRecord>();

function cleanupExpiredChallenges() {
  const now = Date.now();
  for (const [nonce, rec] of challengeStore.entries()) {
    if (rec.expiresAt <= now) {
      challengeStore.delete(nonce);
    }
  }
}

function computeDigest(
  email: string,
  code: string,
  expiresAt: number,
  nonce: string
): string {
  return crypto
    .createHmac("sha256", getOtpSecret())
    .update(`${email}|${code}|${expiresAt}|${nonce}`)
    .digest("hex");
}

function signChallengeToken(payload: {
  email: string;
  expiresAt: number;
  nonce: string;
  codeDigest: string;
}): string {
  const data = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = crypto
    .createHmac("sha256", getOtpSecret())
    .update(data)
    .digest("base64url");
  return `${data}.${sig}`;
}

function parseChallengeToken(token: string): {
  email: string;
  expiresAt: number;
  nonce: string;
  codeDigest: string;
} | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getOtpSecret())
    .update(data)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (
    sigBuf.length !== expBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expBuf)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(data, "base64url").toString("utf8")
    ) as {
      email: string;
      expiresAt: number;
      nonce: string;
      codeDigest: string;
    };
    if (
      !parsed.email ||
      typeof parsed.expiresAt !== "number" ||
      !parsed.nonce ||
      !parsed.codeDigest
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

async function dispatchVerificationEmail(
  toEmail: string,
  code: string
): Promise<"email" | "local_dev" | "unconfigured_prod"> {
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail =
    process.env.AUTH_FROM_EMAIL?.trim() ||
    "TalentBridge <onboarding@resend.dev>";

  if (resendApiKey) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        subject: `${code} — Votre code de connexion TalentBridge`,
        html: `
          <div style="font-family: Inter, system-ui, sans-serif; max-width: 480px; margin: 0 auto; padding: 28px; border-radius: 16px; background: #072638; color: #F4F4F5;">
            <p style="font-size: 11px; letter-spacing: 0.18em; text-transform: uppercase; color: #6FD3C9; margin: 0 0 8px;">TalentBridge · Sécurité</p>
            <h1 style="font-size: 20px; font-weight: 600; margin: 0 0 12px;">Vérification de votre connexion</h1>
            <p style="font-size: 14px; color: #DFF6F2; line-height: 1.5; margin: 0 0 20px;">
              Saisissez le code à 6 chiffres ci-dessous pour finaliser votre connexion (valable 10 minutes) :
            </p>
            <div style="font-family: monospace; font-size: 28px; font-weight: 700; letter-spacing: 0.3em; text-align: center; padding: 16px; border-radius: 12px; background: rgba(255,255,255,0.1); color: #FFFFFF;">
              ${code}
            </div>
            <p style="font-size: 12px; color: #94A3B8; margin: 20px 0 0;">
              Si vous n'êtes pas à l'origine de cette demande, ignorez simplement cet e-mail.
            </p>
          </div>
        `,
      }),
    });

    if (!res.ok) {
      throw new Error("Impossible d'envoyer l'e-mail de vérification.");
    }
    return "email";
  }

  if (process.env.NODE_ENV !== "production") {
    console.info(
      `[TalentBridge Auth] Code OTP envoyé à ${toEmail} (valable 10 min) : ${code}`
    );
    return "local_dev";
  }

  return "unconfigured_prod";
}

export async function POST(request: Request) {
  cleanupExpiredChallenges();

  try {
    const body = (await request.json()) as {
      action?: "send" | "verify";
      email?: string;
      code?: string;
      challengeToken?: string;
    };

    const email = body.email?.trim().toLowerCase() ?? "";
    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { ok: false, error: "Adresse e-mail invalide." },
        { status: 400 }
      );
    }

    if (body.action === "send") {
      const code = String(crypto.randomInt(100000, 1000000));
      const expiresAt = Date.now() + OTP_TTL_MS;
      const nonce = crypto.randomUUID();
      const codeDigest = computeDigest(email, code, expiresAt, nonce);

      challengeStore.set(nonce, {
        attempts: 0,
        used: false,
        expiresAt,
      });

      const challengeToken = signChallengeToken({
        email,
        expiresAt,
        nonce,
        codeDigest,
      });

      const channel = await dispatchVerificationEmail(email, code);
      if (channel === "unconfigured_prod") {
        return NextResponse.json(
          {
            ok: false,
            error:
              "Aucun service d'e-mail n'est configuré (RESEND_API_KEY ou Supabase Auth requis).",
          },
          { status: 503 }
        );
      }

      return NextResponse.json({
        ok: true,
        challengeToken,
        deliveryChannel: channel,
        ...(channel === "local_dev" ? { devCode: code } : {}),
      });
    }

    if (body.action === "verify") {
      const code = (body.code ?? "").replace(/\s+/g, "");
      const token = body.challengeToken ?? "";

      if (!/^\d{6}$/.test(code) || !token) {
        return NextResponse.json(
          { ok: false, error: "Veuillez saisir un code valide à 6 chiffres." },
          { status: 400 }
        );
      }

      const parsed = parseChallengeToken(token);
      if (!parsed || parsed.email !== email) {
        return NextResponse.json(
          {
            ok: false,
            error: "Session de vérification invalide. Demandez un nouveau code.",
          },
          { status: 400 }
        );
      }

      if (Date.now() > parsed.expiresAt) {
        challengeStore.delete(parsed.nonce);
        return NextResponse.json(
          {
            ok: false,
            error: "Ce code de vérification a expiré. Demandez un nouveau code.",
          },
          { status: 400 }
        );
      }

      const record = challengeStore.get(parsed.nonce);
      if (record) {
        if (record.used) {
          return NextResponse.json(
            { ok: false, error: "Ce code a déjà été utilisé." },
            { status: 400 }
          );
        }
        if (record.attempts >= MAX_ATTEMPTS) {
          challengeStore.delete(parsed.nonce);
          return NextResponse.json(
            {
              ok: false,
              error:
                "Trop de tentatives incorrectes. Veuillez demander un nouveau code.",
            },
            { status: 429 }
          );
        }
        record.attempts += 1;
      }

      const candidateDigest = computeDigest(
        email,
        code,
        parsed.expiresAt,
        parsed.nonce
      );

      const digBuf = Buffer.from(candidateDigest, "hex");
      const expBuf = Buffer.from(parsed.codeDigest, "hex");
      const valid =
        digBuf.length === expBuf.length &&
        crypto.timingSafeEqual(digBuf, expBuf);

      if (!valid) {
        return NextResponse.json(
          { ok: false, error: "Code de vérification incorrect." },
          { status: 401 }
        );
      }

      if (record) {
        record.used = true;
      }

      return NextResponse.json({ ok: true });
    }

    return NextResponse.json(
      { ok: false, error: "Action non reconnue." },
      { status: 400 }
    );
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Erreur interne lors de la vérification.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
