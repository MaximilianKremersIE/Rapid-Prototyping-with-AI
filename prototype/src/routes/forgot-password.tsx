import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AuthLayout, Field, useAcc } from "@/components/account";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Reset your password — LookaHome" },
      { name: "description", content: "Get a link to choose a new LookaHome password." },
      { property: "og:title", content: "Reset your password — LookaHome" },
      { property: "og:description", content: "Get a link to choose a new LookaHome password." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Forgot,
});

function Forgot() {
  const a = useAcc();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <AuthLayout title={a.auth.forgotTitle} sub={a.auth.forgotSub}>
      {sent ? (
        <p className="text-sm text-foreground">{a.auth.sentLink}</p>
      ) : (
        <form
          className="space-y-6"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
            setBusy(false);
            setSent(true);
          }}
        >
          <Field label={a.auth.email} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <button type="submit" disabled={busy} className="btn-solid w-full">
            {busy ? a.auth.busy : a.auth.sendLink}
          </button>
        </form>
      )}
      <Link to="/signin" className="link-underline mt-10 inline-block text-xs text-muted-foreground hover:text-foreground">
        {a.auth.backSignin}
      </Link>
    </AuthLayout>
  );
}
