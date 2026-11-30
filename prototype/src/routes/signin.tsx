import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AuthLayout, Field, GoogleIcon, useAcc } from "@/components/account";
import { googleSignIn, useAfterSignIn } from "@/lib/auth-flow";

export const Route = createFileRoute("/signin")({
  validateSearch: (s: Record<string, unknown>): { redirect?: string } =>
    typeof s["redirect"] === "string" ? { redirect: s["redirect"] as string } : {},
  head: () => ({
    meta: [
      { title: "Sign in — LookaHome" },
      { name: "description", content: "Sign in to see your Madrid home matches, favourites and arrival plan." },
      { property: "og:title", content: "Sign in — LookaHome" },
      { property: "og:description", content: "Your matches, favourites and arrival plan, saved to your LookaHome profile." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SignIn,
});

function SignIn() {
  const a = useAcc();
  const { redirect } = Route.useSearch();
  useAfterSignIn(redirect);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) setErr(a.auth.errors.invalid);
  };

  return (
    <AuthLayout title={a.auth.signinTitle} sub={a.auth.signinSub}>
      <button
        type="button"
        onClick={async () => {
          const r = await googleSignIn(redirect);
          if (r && "error" in r && r.error) setErr(a.auth.errors.generic);
        }}
        className="btn-outline w-full gap-3"
      >
        <GoogleIcon /> {a.auth.google}
      </button>
      <div className="my-8 flex items-center gap-4 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" /> {a.auth.or} <span className="h-px flex-1 bg-border" />
      </div>
      <form onSubmit={submit} className="space-y-6">
        <Field label={a.auth.email} type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field label={a.auth.password} type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <div className="flex justify-end">
          <Link to="/forgot-password" className="link-underline text-xs text-muted-foreground hover:text-foreground">
            {a.auth.forgot}
          </Link>
        </div>
        {err && <p className="text-sm text-foreground">{err}</p>}
        <button type="submit" disabled={busy} className="btn-solid w-full">
          {busy ? a.auth.busy : a.auth.signin}
        </button>
      </form>
      <p className="mt-10 text-sm text-muted-foreground">
        {a.auth.noAccount}{" "}
        <Link to="/signup" search={redirect ? { redirect } : {}} className="text-foreground underline underline-offset-4">
          {a.auth.createOne}
        </Link>
      </p>
    </AuthLayout>
  );
}
