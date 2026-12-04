"use client";

import * as React from "react";
import { Check, LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type FormProps = React.ComponentProps<"form">;

export type LivePreviewField = {
  name: string;
  label: React.ReactNode;
  type?: "text" | "email" | "tel" | "url";
  placeholder?: string;
  required?: boolean;
  autoComplete?: string;
};

export type LivePreviewValues = { [name: string]: string };

export type LivePreviewFormProps = {
  fields: LivePreviewField[];
  values: LivePreviewValues;
  onChange: (name: string, value: string) => void;
  renderPreview: (values: LivePreviewValues) => React.ReactNode;
  onSubmit?: (values: LivePreviewValues) => unknown;
  layout?: "auto" | "side" | "stack";
  submitLabel?: React.ReactNode;
  submittingLabel?: React.ReactNode;
  submittedLabel?: React.ReactNode;
  previewLabel?: React.ReactNode;
  className?: string;
  ref?: FormProps["ref"];
};

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const PreviewContext = React.createContext({
  values: {} as LivePreviewValues,
  reduced: true,
});

function subscribeReducedMotion(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  if (typeof window === "undefined") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function useReducedMotion() {
  return React.useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => true
  );
}

/**
 * Reusable provider so custom complex forms (e.g., Signup or Profile editors)
 * can drive `<PreviewValue />` and `<LivePreviewCard />` seamlessly.
 */
export function PreviewProvider({
  values,
  children,
}: {
  values: LivePreviewValues;
  children: React.ReactNode;
}) {
  const reduced = useReducedMotion();
  const ctx = React.useMemo(() => ({ values, reduced }), [values, reduced]);
  return (
    <PreviewContext.Provider value={ctx}>{children}</PreviewContext.Provider>
  );
}

/**
 * Standalone animated Liquid Glass preview card container that lifts cleanly
 * when `complete` transitions from false -> true.
 */
export function LivePreviewCard({
  complete = false,
  label,
  className = "",
  children,
}: {
  complete?: boolean;
  label?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  const reduced = useReducedMotion();
  const cardRef = React.useRef<HTMLDivElement | null>(null);
  const wasComplete = React.useRef(complete);

  React.useLayoutEffect(() => {
    const card = cardRef.current;
    const became = complete && !wasComplete.current;
    wasComplete.current = complete;
    if (!card || !became || reduced || typeof card.animate !== "function") {
      return;
    }
    card.animate(
      [
        {
          transform: "translateY(0) scale(1)",
          boxShadow: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
        },
        {
          transform: "translateY(-6px) scale(1.015)",
          boxShadow: "0 24px 40px -16px rgb(4 20 31 / 0.35)",
          offset: 0.55,
        },
        {
          transform: "translateY(-3px) scale(1.01)",
          boxShadow: "0 16px 32px -16px rgb(4 20 31 / 0.28)",
        },
      ],
      { duration: 640, easing: EASE, fill: "forwards" }
    );
  }, [complete, reduced]);

  return (
    <div className={className}>
      {label && (
        <p className="mb-2 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          {label}
        </p>
      )}
      <div
        ref={cardRef}
        data-preview-card
        aria-hidden="true"
        className={cn(
          "liquid-glass rounded-2xl p-4 sm:p-5 will-change-transform transition-colors duration-300",
          complete && "ring-1 ring-[#6FD3C9]/45"
        )}
      >
        {children}
      </div>
    </div>
  );
}

export function PreviewValue({
  name,
  placeholder,
  className = "",
  transform,
}: {
  name: string;
  placeholder: React.ReactNode;
  className?: string;
  transform?: (value: string) => string;
}) {
  const { values, reduced } = React.useContext(PreviewContext);
  const raw = values[name] ?? "";
  const value = transform ? transform(raw) : raw;
  const ref = React.useRef<HTMLSpanElement | null>(null);
  const previousLength = React.useRef(value.length);

  React.useLayoutEffect(() => {
    const node = ref.current;
    const from = previousLength.current;
    previousLength.current = value.length;
    if (!node || reduced || value.length <= from) return;
    const chars = [...node.querySelectorAll("[data-char]")].slice(from);
    chars.forEach((char, i) => {
      if (typeof char.animate === "function") {
        char.animate(
          [
            { opacity: 0, transform: "translateY(4px)" },
            { opacity: 1, transform: "translateY(0)" },
          ],
          {
            duration: 260,
            delay: Math.min(i, 12) * 28,
            easing: EASE,
            fill: "backwards",
          }
        );
      }
    });
  }, [value, reduced]);

  if (!value) {
    return (
      <span
        data-preview={name}
        data-empty="true"
        className={`inline-block min-w-16 border-b border-dashed border-muted-foreground/45 text-muted-foreground/65 ${className}`}
      >
        {placeholder}
      </span>
    );
  }

  return (
    <span
      ref={ref}
      data-preview={name}
      data-empty="false"
      className={`inline ${className}`}
    >
      {[...value].map((char, i) => (
        <span key={`${i}-${char}`} data-char className="inline-block whitespace-pre">
          {char}
        </span>
      ))}
    </span>
  );
}

export function LivePreviewForm({
  fields,
  values,
  onChange,
  renderPreview,
  onSubmit,
  layout = "auto",
  submitLabel = "Créer",
  submittingLabel = "Enregistrement…",
  submittedLabel = "Enregistré",
  previewLabel = "Aperçu en direct",
  className = "",
  ref,
}: LivePreviewFormProps) {
  const baseId = React.useId();
  const [status, setStatus] = React.useState<"idle" | "submitting" | "done">(
    "idle"
  );
  const required = fields.filter((field) => field.required !== false);
  const filled = required.filter(
    (field) => (values[field.name] ?? "").trim().length > 0
  ).length;
  const complete = required.length > 0 && filled === required.length;

  const effectiveStatus = !complete && status === "done" ? "idle" : status;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!complete || effectiveStatus === "submitting") return;
    setStatus("submitting");
    try {
      await onSubmit?.(values);
      setStatus("done");
    } catch {
      setStatus("idle");
    }
  };

  const grid =
    layout === "stack"
      ? "grid-cols-1"
      : layout === "side"
        ? "grid-cols-[minmax(0,1fr)_minmax(0,260px)]"
        : "grid-cols-1 @lg:grid-cols-[minmax(0,1fr)_minmax(0,260px)]";

  return (
    <PreviewProvider values={values}>
      <form
        ref={ref}
        data-slot="live-preview-form"
        data-complete={complete ? "true" : "false"}
        data-filled={filled}
        data-status={effectiveStatus}
        onSubmit={submit}
        noValidate
        className={`@container w-full ${className}`}
      >
        <div className={`grid items-start gap-5 ${grid}`}>
          <div className="space-y-3.5">
            {fields.map((field) => (
              <div key={field.name}>
                <label
                  htmlFor={`${baseId}-${field.name}`}
                  className="mb-1.5 block text-xs font-medium text-foreground/85"
                >
                  {field.label}
                </label>
                <input
                  id={`${baseId}-${field.name}`}
                  name={field.name}
                  type={field.type ?? "text"}
                  value={values[field.name] ?? ""}
                  placeholder={field.placeholder}
                  autoComplete={field.autoComplete}
                  required={field.required !== false}
                  data-field={field.name}
                  onChange={(event) => {
                    if (status === "done") setStatus("idle");
                    onChange(field.name, event.target.value);
                  }}
                  className="tb-input h-10 text-sm"
                />
              </div>
            ))}
            <button
              type="submit"
              data-submit
              disabled={!complete || effectiveStatus !== "idle"}
              className={cn(
                "inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl text-sm font-medium outline-none transition-[opacity,background-color,color] duration-300 motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default cursor-pointer",
                effectiveStatus === "done"
                  ? "bg-emerald-500/18 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30"
                  : "bg-primary text-primary-foreground hover:bg-[var(--color-primary-hover)] disabled:opacity-40"
              )}
            >
              {effectiveStatus === "submitting" && (
                <LoaderCircle
                  className="size-4 animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
              )}
              {effectiveStatus === "done" && (
                <Check
                  className="size-4 text-emerald-500"
                  aria-hidden="true"
                />
              )}
              {effectiveStatus === "submitting"
                ? submittingLabel
                : effectiveStatus === "done"
                  ? submittedLabel
                  : submitLabel}
            </button>
            <p className="sr-only" aria-live="polite">
              {complete
                ? "Aperçu complet"
                : `${filled} sur ${required.length} champs requis remplis`}
            </p>
          </div>

          <LivePreviewCard complete={complete} label={previewLabel}>
            {renderPreview(values)}
          </LivePreviewCard>
        </div>
      </form>
    </PreviewProvider>
  );
}

export default LivePreviewForm;
