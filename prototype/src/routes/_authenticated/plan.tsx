import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { ProfileMissing, useAcc } from "@/components/account";
import { useEffect } from "react";
import { useI18n } from "@/i18n/LanguageProvider";
import { formatSyncDate } from "@/lib/listings-source";
import { actions, useStore, type Profile } from "@/lib/store";
import { buildPlan, type Milestone } from "@/lib/timeline";
import { cn } from "@/lib/utils";
import { arrivalT } from "@/i18n/arrival";

export const Route = createFileRoute("/_authenticated/plan")({
  head: () => ({
    meta: [
      { title: "Your arrival plan — LookaHome" },
      { name: "description", content: "A calm timeline built backwards from your arrival in Madrid, so you sign before the deadline." },
      { property: "og:title", content: "Your arrival plan — LookaHome" },
      { property: "og:description", content: "Milestones from first comparisons to signing, dated from your arrival." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PlanPage,
});

function PlanPage() {
  const profile = useStore((s) => s.profile);
  if (!profile) return <ProfileMissing />;
  return <PlanBody profile={profile} />;
}

function PlanBody({ profile }: { profile: Profile }) {
  const a = useAcc();
  const { lang } = useI18n();
  const favN = useStore((s) => s.favs.length);
  const ticks = profile.plan_ticks ?? {};
  const plan = buildPlan(profile.arrival_date, ticks, favN, profile.fast_track_started_at);
  const needsAnchor = !!plan?.fast && !profile.fast_track_started_at;
  // Anchor fast-track dates the first time it applies, so deadlines stop sliding.
  useEffect(() => {
    if (needsAnchor) void actions.updateProfile({ fast_track_started_at: new Date().toISOString() });
  }, [needsAnchor]);

  if (!plan)
    return (
      <section className="px-6 pb-28 pt-32 md:px-10 md:pt-40">
        <div className="mx-auto max-w-3xl">
          <h1 className="font-serif text-4xl font-semibold text-foreground md:text-6xl">{a.plan.title}</h1>
          <p className="mt-6 text-sm text-muted-foreground">{a.plan.noDate}</p>
          <Link to="/profile" className="btn-solid mt-10">{a.plan.setDate}</Link>
        </div>
      </section>
    );

  const toggle = (m: Milestone) => actions.updateProfile({ plan_ticks: { ...ticks, [m.key]: !ticks[m.key] } });
  const label = (m: Milestone) => (m.fast && m.key !== "arrive" ? a.plan.fast[m.key as "shortlist" | "viewings" | "sign"] : a.plan.ms[m.key]);
  const fmt = (d: Date) => formatSyncDate(d.toISOString(), lang);
  const todayIdx = plan.milestones.findIndex((m) => m.date > plan.today);

  return (
    <section className="px-6 pb-28 pt-32 md:px-10 md:pt-40">
      <div className="mx-auto max-w-3xl">
        <h1 className="font-serif text-4xl font-semibold tracking-tight text-foreground md:text-6xl">{a.plan.title}</h1>
        <p className="mt-5 text-sm text-muted-foreground">{a.plan.sub}</p>
        <Link to="/arrival" className="btn-outline mt-6">{arrivalT[lang].planLink}</Link>

        {plan.fast ? (
          <div className="mt-12 border border-border p-6 md:p-8">
            <p className="label">{a.plan.fastTitle}</p>
            <p className="mt-4 text-sm leading-relaxed text-foreground">{a.plan.fastText}</p>
          </div>
        ) : (
          <p className="mt-12 font-serif text-3xl text-foreground md:text-4xl">
            {plan.daysToSign === 0 ? a.plan.signToday : a.plan.countdown(plan.daysToSign)}
          </p>
        )}

        <ol className="relative mt-16 border-l border-border pl-10">
          {plan.milestones.map((m, i) => {
            const l = label(m);
            const done = m.status === "done";
            return (
              <li key={m.key}>
                {i === todayIdx && (
                  <div className="relative -ml-10 mb-10 flex items-center gap-3">
                    <span className="h-px w-8 bg-foreground" />
                    <span className="label !text-foreground">{a.plan.today} · {fmt(plan.today)}</span>
                  </div>
                )}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: i * 0.08 }}
                  className="relative pb-12"
                >
                  <span
                    className={cn(
                      "absolute -left-[49px] top-1 flex h-4 w-4 items-center justify-center rounded-full border",
                      done ? "border-foreground bg-foreground text-background" : m.status === "now" ? "border-foreground bg-background" : "border-border bg-background",
                    )}
                  >
                    {done && <Check size={10} />}
                  </span>
                  <p className="label !text-[10px]">
                    {fmt(m.date)} · <span className={cn(m.status === "now" && "text-foreground")}>{a.plan.status[m.status]}</span>
                  </p>
                  <p className={cn("mt-2 font-serif text-2xl", done ? "text-muted-foreground" : "text-foreground")}>
                    {l.t}
                    {m.key === "sign" && !m.fast ? ` ${fmt(m.date)}` : ""}
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">{l.d}</p>
                  {m.key === "shortlist" && favN >= 3 ? (
                    <p className="mt-3 text-xs text-muted-foreground">{a.plan.auto}</p>
                  ) : m.key !== "arrive" ? (
                    <button onClick={() => toggle(m)} className="link-underline mt-3 text-xs text-muted-foreground hover:text-foreground">
                      {ticks[m.key] ? a.plan.untick : a.plan.tick}
                    </button>
                  ) : null}
                  {m.key === "shortlist" && favN < 3 && <p className="mt-1 text-xs text-muted-foreground">{a.plan.auto}</p>}
                </motion.div>
              </li>
            );
          })}
        </ol>

        <div className="mt-6 border-t border-border pt-8">
          <p className="label">{a.plan.reminders}</p>
          <p className="mt-3 text-sm text-muted-foreground">{profile.consent_email_reminders ? a.plan.remindersOn : a.plan.remindersOff}</p>
        </div>
      </div>
    </section>
  );
}
