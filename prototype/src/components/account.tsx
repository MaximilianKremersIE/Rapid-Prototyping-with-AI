import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, ArrowRight, ShieldCheck } from "lucide-react";
import type { Listing } from "@/data/listings";
import type { Flag } from "@/lib/fair";
import { useI18n } from "@/i18n/LanguageProvider";
import { accountT, type AccountDict } from "@/i18n/account";
import { actions, useStore } from "@/lib/store";
import { buildPlan } from "@/lib/timeline";
import { cn } from "@/lib/utils";

export function useAcc(): AccountDict {
  const { lang } = useI18n();
  return accountT[lang];
}

export const AUTH_PHOTO =
  "https://images.unsplash.com/photo-1539037116277-4db20889f2d4?auto=format&fit=crop&w=1600&q=80";

/** Only same-origin paths are accepted as post-sign-in destinations. */
export function safeRedirect(r: unknown): string {
  if (typeof r !== "string" || !r.startsWith("/") || r.startsWith("//") || r.includes("\\")) return "/search";
  try {
    return new URL(r, "https://x.invalid").origin === "https://x.invalid" ? r : "/search";
  } catch {
    return "/search";
  }
}

export function AuthLayout({ title, sub, children }: { title: string; sub?: string; children: ReactNode }) {
  const a = useAcc();
  return (
    <section className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:block">
        <motion.img
          src={AUTH_PHOTO}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          initial={{ scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: 8, ease: "easeOut" }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-background/20" />
        <p className="label absolute bottom-10 left-10">{a.auth.photoCaption}</p>
      </div>
      <div className="flex items-center px-6 pb-16 pt-32 md:px-16">
        <div className="w-full max-w-md">
          <h1 className="font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-foreground md:text-5xl">{title}</h1>
          {sub && <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{sub}</p>}
          <div className="mt-10">{children}</div>
        </div>
      </div>
    </section>
  );
}

export function Field({
  label,
  hint,
  ...p
}: { label: string; hint?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="label !text-[10px]">{label}</span>
      <input
        {...p}
        className="mt-2 w-full border-b border-border bg-transparent py-3 text-base text-foreground [color-scheme:dark] placeholder:text-muted-foreground/50 focus:border-foreground focus:outline-none"
      />
      {hint && <span className="mt-1 block text-xs text-muted-foreground">{hint}</span>}
    </label>
  );
}

export function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden className="fill-current">
      <path d="M21.35 11.1H12v2.9h5.35c-.5 2.4-2.6 3.9-5.35 3.9a6 6 0 1 1 0-12c1.5 0 2.85.55 3.9 1.45l2.1-2.1A9 9 0 1 0 21 12c0-.3 0-.6-.05-.9z" />
    </svg>
  );
}

/* ---------- Arrival-plan nudge ---------- */
export function NudgeBanner() {
  const a = useAcc();
  const profile = useStore((s) => s.profile);
  const favN = useStore((s) => s.favs.length);
  if (!profile) return null;
  const plan = buildPlan(profile.arrival_date, profile.plan_ticks ?? {}, favN, profile.fast_track_started_at);
  const text = !plan ? a.plan.noDate : a.plan.nudge[plan.current ?? "done"];
  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-10 flex flex-col gap-3 border border-border px-5 py-4 md:flex-row md:items-center md:justify-between"
    >
      <p className="text-sm text-foreground">
        {plan?.fast && <span className="label mr-3 !text-[10px]">{a.plan.fastTitle}</span>}
        {text}
      </p>
      <Link to={plan ? "/plan" : "/profile"} className="link-underline inline-flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
        {plan ? a.plan.openPlan : a.plan.setDate} <ArrowRight size={12} />
      </Link>
    </motion.div>
  );
}

/* ---------- Fair price ---------- */
export function fairLabel(l: Listing, a: AccountDict) {
  const f = l.fair;
  if (!f) return null;
  return f.level === "fair" ? a.fair.fair : f.level === "good" ? a.fair.good : f.level === "above" ? a.fair.above(f.diff) : a.fair.wellBelow;
}

export function FairBadge({ l, className }: { l: Listing; className?: string }) {
  const a = useAcc();
  const label = fairLabel(l, a);
  if (!label || !l.fair) return null;
  return (
    <span
      title={a.fair.basedOn(l.fair.n)}
      className={cn("inline-block border border-foreground/40 px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] text-foreground", className)}
    >
      {label}
    </span>
  );
}

export function FairSection({ l }: { l: Listing }) {
  const a = useAcc();
  const label = fairLabel(l, a);
  if (!label || !l.fair) return null;
  return (
    <div className="border border-border p-6 md:p-8">
      <p className="label">{a.fair.title}</p>
      <p className="mt-4 font-serif text-3xl text-foreground">{label}</p>
      <p className="mt-3 text-sm text-muted-foreground">{a.fair.typical(l.fair.typical)}</p>
      <p className="mt-1 text-xs text-muted-foreground">{l.type === "room" ? a.fair.roomNote : a.fair.flatNote}</p>
      <p className="mt-4 text-xs text-muted-foreground">{a.fair.basedOn(l.fair.n)}</p>
    </div>
  );
}

/* ---------- Warning signs ---------- */
export function flagText(f: Flag, a: AccountDict) {
  return f.k === "price" ? a.scam.price(f.pct) : f.k === "photos" ? a.scam.photos(f.n) : a.scam.phrase(f.phrase);
}

export function ScamMarker({ l }: { l: Listing }) {
  const a = useAcc();
  if (!l.flags?.length) return null;
  return (
    <span className="inline-flex items-center gap-1 border border-border px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
      <AlertTriangle size={10} /> {a.scam.marker}
    </span>
  );
}

export function SafetyPanels({ l }: { l: Listing }) {
  const a = useAcc();
  return (
    <div className="space-y-6">
      {!!l.flags?.length && (
        <div className="border border-foreground/50 p-6 md:p-8">
          <p className="flex items-center gap-2 font-serif text-2xl text-foreground">
            <AlertTriangle size={18} /> {a.scam.title}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">{a.scam.sub}</p>
          <ul className="mt-5 space-y-3">
            {l.flags.map((f, i) => (
              <li key={i} className="border-t border-border pt-3 text-sm text-foreground">
                {flagText(f, a)}
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="border border-border p-6 md:p-8">
        <p className="flex items-center gap-2 font-serif text-2xl text-foreground">
          <ShieldCheck size={18} /> {a.scam.safeTitle}
        </p>
        <ul className="mt-5 space-y-2.5">
          {a.scam.safe.map((x) => (
            <li key={x} className="text-sm leading-relaxed text-muted-foreground">
              — {x}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export const PENDING_CONSENT = "lookahome-pending-consent";
export const PRIVACY_VERSION = "2.0";

/** Required Privacy Notice acknowledgement + optional consents (all default off). */
export function ConsentBoxes({
  data,
  setData,
  email,
  setEmail,
  ai,
  setAi,
}: {
  data: boolean;
  setData: (v: boolean) => void;
  email: boolean;
  setEmail: (v: boolean) => void;
  ai: boolean;
  setAi: (v: boolean) => void;
}) {
  const a = useAcc();
  const box = "mt-0.5 h-4 w-4 shrink-0 accent-foreground";
  return (
    <div className="mt-8 space-y-4">
      <label className="flex gap-3 text-xs leading-relaxed text-muted-foreground">
        <input type="checkbox" required checked={data} onChange={(e) => setData(e.target.checked)} className={box} />
        <span>
          {a.auth.consentA}
          <Link to="/privacy" target="_blank" className="text-foreground underline underline-offset-4">
            {a.auth.consentLink}
          </Link>
          {a.auth.consentB}
        </span>
      </label>
      <p className="pt-2 text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{a.auth.optional}</p>
      <label className="flex gap-3 text-xs leading-relaxed text-muted-foreground">
        <input type="checkbox" checked={email} onChange={(e) => setEmail(e.target.checked)} className={box} />
        <span>{a.auth.consentEmail}</span>
      </label>
      <label className="flex gap-3 text-xs leading-relaxed text-muted-foreground">
        <input type="checkbox" checked={ai} onChange={(e) => setAi(e.target.checked)} className={box} />
        <span>{a.auth.consentAi}</span>
      </label>
    </div>
  );
}

/** Shown when the profile hasn't loaded: skeleton plus Retry. */
export function ProfileMissing() {
  const a = useAcc();
  return (
    <section className="px-6 pb-28 pt-32 md:px-10 md:pt-40">
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="h-3 w-32 animate-pulse bg-muted" />
        <div className="h-12 w-2/3 animate-pulse bg-muted" />
        <div className="h-4 w-1/2 animate-pulse bg-muted" />
        <p className="pt-6 text-sm text-muted-foreground">{a.profileMissing}</p>
        <button type="button" onClick={() => actions.reloadAccount()} className="btn-outline">
          {a.retry}
        </button>
      </div>
    </section>
  );
}
