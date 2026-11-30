import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AuthLayout, ConsentBoxes, Field, GoogleIcon, PENDING_CONSENT, PRIVACY_VERSION, safeRedirect, useAcc } from "@/components/account";
import { useI18n } from "@/i18n/LanguageProvider";
import { googleSignIn, useAfterSignIn } from "@/lib/auth-flow";

export const Route = createFileRoute("/signup")({
  validateSearch: (s: Record<string, unknown>): { redirect?: string } =>
    typeof s["redirect"] === "string" ? { redirect: s["redirect"] as string } : {},
  head: () => ({
    meta: [
      { title: "Create your profile — LookaHome" },
      { name: "description", content: "Create a free LookaHome profile to see your ranked Madrid home matches and build your arrival plan." },
      { property: "og:title", content: "Create your profile — LookaHome" },
      { property: "og:description", content: "Free profile: your matches, favourites and arrival plan in one place." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SignUp,
});

function SignUp() {
  const a = useAcc();
  const { lang } = useI18n();
  const { redirect } = Route.useSearch();
  useAfterSignIn(redirect);
  const [first, setFirst] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [cData, setCData] = useState(false);
  const [cEmail, setCEmail] = useState(false);
  const [cAi, setCAi] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cData) return setErr(a.auth.consentNeeded);
    if (password.length < 8) return setErr(a.auth.errors.weak);
    setBusy(true);
    setErr(null);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/signin?redirect=${encodeURIComponent(safeRedirect(redirect))}`,
        data: { first_name: first.trim(), privacy_ack: true, privacy_version: PRIVACY_VERSION, consent_email: cEmail, lang },
      },
    });
    setBusy(false);
    // Never reveal whether an email is already registered.
    if (error && /email.*invalid|invalid.*email/i.test(error.message)) return setErr(a.auth.errors.email);
    if (error && /password/i.test(error.message) && !/registered|exists/i.test(error.message)) return setErr(a.auth.errors.weak);
    if (data?.session && cAi) void supabase.from("profiles").update({ consent_ai_notes_at: new Date().toISOString() }).eq("user_id", data.session.user.id);
    if (!data?.session) {
      if (cAi) {
        try {
          sessionStorage.setItem(PENDING_CONSENT, JSON.stringify({ email: cEmail, ai: true }));
        } catch {
          /* ignore */
        }
      }
      setSent(true);
    }
  };

  if (sent)
    return (
      <AuthLayout title={a.auth.checkEmail} sub={a.auth.checkEmailText(email)}>
        <Link to="/signin" search={redirect ? { redirect } : {}} className="btn-outline">
          {a.auth.backSignin}
        </Link>
      </AuthLayout>
    );

  return (
    <AuthLayout title={a.auth.signupTitle} sub={a.auth.signupSub}>
      <form onSubmit={submit} className="space-y-6">
        <Field label={a.auth.firstName} required autoComplete="given-name" value={first} onChange={(e) => setFirst(e.target.value)} />
        <Field label={a.auth.email} type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field
          label={a.auth.password}
          hint={a.auth.passwordHint}
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <ConsentBoxes data={cData} setData={setCData} email={cEmail} setEmail={setCEmail} ai={cAi} setAi={setCAi} />
        {err && <p className="text-sm text-foreground">{err}</p>}
        <button type="submit" disabled={busy} className="btn-solid w-full">
          {busy ? a.auth.busy : a.auth.signup}
        </button>
      </form>
      <div className="my-8 flex items-center gap-4 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" /> {a.auth.or} <span className="h-px flex-1 bg-border" />
      </div>
      <button
        type="button"
        onClick={async () => {
          if (!cData) return setErr(a.auth.consentNeeded);
          try {
            sessionStorage.setItem(PENDING_CONSENT, JSON.stringify({ email: cEmail, ai: cAi }));
          } catch {
            /* ignore */
          }
          const r = await googleSignIn(redirect);
          if (r && "error" in r && r.error) setErr(a.auth.errors.generic);
        }}
        className="btn-outline w-full gap-3"
      >
        <GoogleIcon /> {a.auth.google}
      </button>
      <p className="mt-10 text-sm text-muted-foreground">
        {a.auth.haveAccount}{" "}
        <Link to="/signin" search={redirect ? { redirect } : {}} className="text-foreground underline underline-offset-4">
          {a.auth.signin}
        </Link>
      </p>
    </AuthLayout>
  );
}
