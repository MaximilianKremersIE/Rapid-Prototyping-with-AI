import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { Field, ProfileMissing, useAcc } from "@/components/account";
import { DemoCodeForm, SwitchToFreeButton, useApp } from "@/components/premium";
import { useI18n } from "@/i18n/LanguageProvider";
import { summaryParts } from "@/lib/answers";
import { deleteMyAccount } from "@/lib/account.functions";
import { formatSyncDate } from "@/lib/listings-source";
import { actions, FREE_VIEWS, getState, useStore, type Profile } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({
    meta: [
      { title: "Your profile — LookaHome" },
      { name: "description", content: "Your details, search, plan and privacy controls on LookaHome." },
      { property: "og:title", content: "Your profile — LookaHome" },
      { property: "og:description", content: "Edit your details, download your data or delete your account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProfilePage,
});

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-6 border-t border-border py-12 md:grid-cols-[240px_1fr] md:gap-12">
      <p className="font-serif text-2xl text-foreground">{title}</p>
      <div>{children}</div>
    </section>
  );
}

function ProfilePage() {
  const profile = useStore((s) => s.profile);
  const user = useStore((s) => s.user);
  if (!profile || !user) return <ProfileMissing />;
  return <ProfileBody profile={profile} user={user} />;
}

function ProfileBody({ profile, user }: { profile: Profile; user: { id: string; email: string | null } }) {
  const a = useAcc();
  const t = useApp();
  const { lang, setLang } = useI18n();
  const nav = useNavigate();
  const del = useServerFn(deleteMyAccount);
  const answers = useStore((s) => s.answers);
  const plan = useStore((s) => s.plan);
  const views = useStore((s) => s.views.length);
  const [f, setF] = useState<Partial<Profile>>({});
  const [saved, setSaved] = useState(false);
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    setF({
      first_name: profile.first_name,
      campus: profile.campus ?? answers?.campus ?? "both",
      programme: profile.programme ?? "",
      arrival_date: profile.arrival_date ?? answers?.moveIn ?? "",
      stay_months: profile.stay_months ?? answers?.months ?? 10,
      preferred_language: profile.preferred_language,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = await actions.updateProfile({
      ...f,
      programme: f.programme || null,
      arrival_date: f.arrival_date || null,
    });
    if (!err) {
      if (f.preferred_language && f.preferred_language !== lang) setLang(f.preferred_language);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  const download = async () => {
    const [p, fa] = await Promise.all([
      supabase.from("profiles").select("*").eq("user_id", user.id).maybeSingle(),
      supabase.from("favourites").select("listing_id, created_at").eq("user_id", user.id),
    ]);
    const views = getState().views;
    const blob = new Blob(
      [JSON.stringify({ exported_at: new Date().toISOString(), email: user.email, profile: p.data, favourites: fa.data, listing_views: views }, null, 2)],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob);
    const el = document.createElement("a");
    el.href = url;
    el.download = "lookahome-my-data.json";
    el.click();
    URL.revokeObjectURL(url);
  };

  const doDelete = async () => {
    setBusy(true);
    setErr(null);
    try {
      await del();
      await supabase.auth.signOut();
      nav({ to: "/goodbye", replace: true });
    } catch (e) {
      console.error(e);
      setErr(a.auth.errors.generic);
      setBusy(false);
    }
  };

  const sel = "mt-2 w-full border-b border-border bg-background py-3 text-base text-foreground focus:border-foreground focus:outline-none";

  return (
    <section className="px-6 pb-28 pt-32 md:px-10 md:pt-40">
      <div className="mx-auto max-w-[1100px]">
        <h1 className="font-serif text-4xl font-semibold tracking-tight text-foreground md:text-6xl">{a.profile.title(profile.first_name)}</h1>
        <p className="mt-5 text-sm text-muted-foreground">{a.profile.sub}</p>

        <div className="mt-14">
          <Block title={a.profile.about}>
            <form onSubmit={save} className="grid gap-8 md:grid-cols-2">
              <Field label={a.profile.firstName} value={f.first_name ?? ""} onChange={(e) => setF({ ...f, first_name: e.target.value })} />
              <label className="block">
                <span className="label !text-[10px]">{a.profile.campus}</span>
                <select className={sel} value={f.campus ?? "both"} onChange={(e) => setF({ ...f, campus: e.target.value as Profile["campus"] })}>
                  {(["tower", "molina", "both"] as const).map((k) => (
                    <option key={k} value={k}>{t.q.campusOpts[k]}</option>
                  ))}
                </select>
              </label>
              <Field label={a.profile.programme} placeholder={a.profile.programmePh} value={f.programme ?? ""} onChange={(e) => setF({ ...f, programme: e.target.value })} />
              <Field label={a.profile.arrival} type="date" value={f.arrival_date ?? ""} onChange={(e) => setF({ ...f, arrival_date: e.target.value })} />
              <label className="block">
                <span className="label !text-[10px]">{a.profile.stay}</span>
                <select className={sel} value={f.stay_months ?? 10} onChange={(e) => setF({ ...f, stay_months: Number(e.target.value) })}>
                  {[3, 4, 5, 6, 9, 10, 12].map((m) => (
                    <option key={m} value={m}>{a.profile.months(m)}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="label !text-[10px]">{a.profile.language}</span>
                <select className={sel} value={f.preferred_language ?? "en"} onChange={(e) => setF({ ...f, preferred_language: e.target.value as "en" | "es" })}>
                  <option value="en">English</option>
                  <option value="es">Español</option>
                </select>
              </label>
              <div className="md:col-span-2">
                <button type="submit" className="btn-solid">{saved ? a.profile.saved : a.profile.save}</button>
              </div>
            </form>
          </Block>

          <Block title={a.profile.search}>
            {answers?.done ? (
              <p className="font-serif text-xl leading-relaxed text-foreground">
                {summaryParts(answers, t).map((p) => p.text).join(", ")}.
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">{a.profile.noSearch}</p>
            )}
            <Link to="/start" search={{ step: 0 }} className="btn-outline mt-6">{a.profile.redo}</Link>
          </Block>

          <Block title={a.profile.plan}>
            <p className="font-serif text-3xl text-foreground">{plan === "premium" ? t.plans.premium : t.plans.free}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              {plan === "premium" ? a.profile.unlimited : a.profile.views(Math.min(views, FREE_VIEWS), FREE_VIEWS)}
            </p>
            {plan === "free" ? (
              <Link to="/pricing" className="btn-outline mt-6">{a.profile.upgrade}</Link>
            ) : (
              <SwitchToFreeButton className="mt-6" />
            )}
            {plan === "free" && <DemoCodeForm />}
          </Block>

          <Block title={a.profile.privacy}>
            <div className="space-y-10">
              <div className="flex items-start justify-between gap-6">
                <div>
                  <p className="text-sm text-foreground">{a.profile.reminders}</p>
                  <p className="mt-1 max-w-md text-xs text-muted-foreground">{a.profile.remindersNote}</p>
                </div>
                <Switch
                  checked={profile.consent_email_reminders}
                  onCheckedChange={(v) =>
                    actions.updateProfile({ consent_email_reminders: v, consent_email_reminders_at: new Date().toISOString() })
                  }
                  aria-label={a.profile.reminders}
                />
              </div>
              <div className="flex items-start justify-between gap-6">
                <div>
                  <p className="text-sm text-foreground">{a.profile.aiNotes}</p>
                  <p className="mt-1 max-w-md text-xs text-muted-foreground">{a.profile.aiNotesNote}</p>
                </div>
                <Switch
                  checked={!!profile.consent_ai_notes_at}
                  onCheckedChange={(v) => actions.updateProfile({ consent_ai_notes_at: v ? new Date().toISOString() : null })}
                  aria-label={a.profile.aiNotes}
                />
              </div>
              {profile.privacy_ack_at && (
                <p className="text-xs text-muted-foreground">{a.profile.consentOn(formatSyncDate(profile.privacy_ack_at, lang))}</p>
              )}
              <div>
                <button onClick={download} className="btn-outline">{a.profile.download}</button>
                <p className="mt-2 text-xs text-muted-foreground">{a.profile.downloadNote}</p>
              </div>
              <div>
                <button onClick={() => setOpen(true)} className="btn-outline">{a.profile.delete}</button>
                <p className="mt-2 text-xs text-muted-foreground">{a.profile.deleteNote}</p>
              </div>
            </div>
          </Block>
        </div>
      </div>

      <Dialog open={open} onOpenChange={(o) => !busy && setOpen(o)}>
        <DialogContent className="max-w-md rounded-none border-border bg-background p-10">
          <DialogTitle className="font-serif text-3xl font-semibold text-foreground">{a.profile.deleteTitle}</DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">{a.profile.deleteText}</DialogDescription>
          <input
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            aria-label="DELETE"
            placeholder="DELETE"
            className="mt-4 w-full border-b border-border bg-transparent py-3 font-serif text-2xl tracking-widest text-foreground focus:border-foreground focus:outline-none"
          />
          {err && <p className="text-sm text-foreground">{err}</p>}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              onClick={doDelete}
              disabled={confirm !== "DELETE" || busy}
              className={cn("btn-solid", confirm !== "DELETE" && "opacity-40")}
            >
              {busy ? a.auth.busy : a.profile.deleteConfirm}
            </button>
            <button onClick={() => setOpen(false)} disabled={busy} className="btn-outline">{a.profile.cancel}</button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
