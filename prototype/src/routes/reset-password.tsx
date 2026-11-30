import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AuthLayout, Field, useAcc } from "@/components/account";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Choose a new password — LookaHome" },
      { name: "description", content: "Set a new password for your LookaHome profile." },
      { property: "og:title", content: "Choose a new password — LookaHome" },
      { property: "og:description", content: "Set a new password for your LookaHome profile." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Reset,
});

function Reset() {
  const a = useAcc();
  const nav = useNavigate();
  const [pw, setPw] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <AuthLayout title={a.auth.resetTitle}>
      <form
        className="space-y-6"
        onSubmit={async (e) => {
          e.preventDefault();
          if (pw.length < 8) return setMsg(a.auth.errors.weak);
          setBusy(true);
          const { error } = await supabase.auth.updateUser({ password: pw });
          setBusy(false);
          if (error) return setMsg(a.auth.errors.generic);
          setMsg(a.auth.passwordSaved);
          setTimeout(() => nav({ to: "/search" }), 1200);
        }}
      >
        <Field label={a.auth.newPassword} hint={a.auth.passwordHint} type="password" required minLength={8} value={pw} onChange={(e) => setPw(e.target.value)} />
        {msg && <p className="text-sm text-foreground">{msg}</p>}
        <button type="submit" disabled={busy} className="btn-solid w-full">
          {busy ? a.auth.busy : a.auth.savePassword}
        </button>
      </form>
    </AuthLayout>
  );
}
