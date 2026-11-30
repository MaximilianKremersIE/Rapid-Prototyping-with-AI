import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { actions, useStore } from "@/lib/store";
import { ConsentBoxes, PENDING_CONSENT, PRIVACY_VERSION, useAcc } from "@/components/account";


export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    // Local session read (no network); server functions still verify the token.
    const { data } = await supabase.auth.getSession();
    const user = data.session?.user;
    if (!user) throw redirect({ to: "/signin", search: { redirect: location.href } });
    return { user };
  },
  component: Gate,
});

function Gate() {
  const profile = useStore((s) => s.profile);
  const ready = useStore((s) => s.accountReady);
  const a = useAcc();
  const [data, setData] = useState(false);
  const [email, setEmail] = useState(false);
  const [ai, setAi] = useState(false);
  const [err, setErr] = useState(false);

  // Consents given on /signup before a Google round-trip are applied here.
  useEffect(() => {
    if (!ready || !profile) return;
    try {
      const raw = sessionStorage.getItem(PENDING_CONSENT);
      if (!raw) return;
      const p = JSON.parse(raw) as { email?: boolean; ai?: boolean };
      sessionStorage.removeItem(PENDING_CONSENT);
      const now = new Date().toISOString();
      void actions.updateProfile({
        ...(profile.privacy_ack_at ? {} : { privacy_ack_at: now, privacy_version: PRIVACY_VERSION }),
        ...(p.email ? { consent_email_reminders: true, consent_email_reminders_at: now } : {}),
        ...(p.ai ? { consent_ai_notes_at: now } : {}),
      });
    } catch {
      /* ignore */
    }
  }, [ready, profile]);

  if (!ready)
    return (
      <div className="px-6 pt-40 md:px-10">
        <div className="mx-auto max-w-[1400px] space-y-4">
          <div className="h-3 w-32 animate-pulse bg-muted" />
          <div className="h-12 w-2/3 animate-pulse bg-muted" />
        </div>
      </div>
    );

  if (profile && !profile.privacy_ack_at)
    return (
      <section className="flex min-h-[80vh] items-center px-6 pt-32 md:px-10">
        <div className="mx-auto w-full max-w-lg">
          <h1 className="font-serif text-4xl font-semibold text-foreground">{a.auth.consentGateTitle}</h1>
          <p className="mt-4 text-sm text-muted-foreground">{a.auth.consentGateText}</p>
          <ConsentBoxes data={data} setData={setData} email={email} setEmail={setEmail} ai={ai} setAi={setAi} />
          {err && <p className="mt-4 text-xs text-foreground">{a.auth.consentNeeded}</p>}
          <button
            className="btn-solid mt-8"
            onClick={() => {
              if (!data) return setErr(true);
              const now = new Date().toISOString();
              void actions.updateProfile({
                privacy_ack_at: now,
                privacy_version: PRIVACY_VERSION,
                consent_email_reminders: email,
                consent_email_reminders_at: email ? now : null,
                consent_ai_notes_at: ai ? now : null,
              });
            }}
          >
            {a.auth.continue}
          </button>
        </div>
      </section>
    );

  return <Outlet />;
}

