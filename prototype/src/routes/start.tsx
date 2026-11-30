import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import * as SliderPrimitive from "@radix-ui/react-slider";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, Check, Sparkles } from "lucide-react";
import type { Feel } from "@/data/listings";
import { useApp } from "@/components/premium";
import { searchT } from "@/i18n/search";
import { useI18n } from "@/i18n/LanguageProvider";
import { budgetLine, defaultAnswers } from "@/lib/answers";
import { useListings } from "@/lib/listings-source";
import { track } from "@/lib/entitlements.functions";
import { criteriaOf } from "@/lib/answers";
import { matches, weightsFromRank } from "@/lib/match";
import { getInsights } from "@/lib/maps";
import { ListingPhoto } from "@/components/search/ListingPhoto";
import { useAcc } from "@/components/account";
import { Link } from "@tanstack/react-router";
import { actions, getState, useHydratedStore, useStore, type Answers, type Priority } from "@/lib/store";
import type { Amenity, Near } from "@/lib/match";
import { cn } from "@/lib/utils";
import { FILTER_FEATURES } from "@/lib/features";

const TOTAL = 10;

export const Route = createFileRoute("/start")({
  validateSearch: (s: Record<string, unknown>): { step?: number } => {
    const n = Number(s['step']);
    return Number.isInteger(n) && n >= 0 && n < TOTAL ? { step: n } : {};
  },
  head: () => ({
    meta: [
      { title: "Tell us how you want to live — LookaHome" },
      { name: "description", content: "Eight quick questions to rank real Madrid homes for your IE University life: campus, budget, neighbourhood and what matters most." },
      { property: "og:title", content: "Tell us how you want to live — LookaHome" },
      { property: "og:description", content: "Eight quick questions, then real Madrid homes ranked for you." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: StartPage,
});

const FEEL_IMG: Record<Feel, string> = {
  lively: "https://images.unsplash.com/photo-1539037116277-4db20889f2d4?auto=format&fit=crop&w=800&q=70",
  quiet: "https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?auto=format&fit=crop&w=800&q=70",
  student: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=800&q=70",
  upscale: "https://images.unsplash.com/photo-1543783207-ec64e4d95325?auto=format&fit=crop&w=800&q=70",
  outer: "https://images.unsplash.com/photo-1512753360435-329c4535a9a7?auto=format&fit=crop&w=800&q=70",
};

const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

function Option({ active, onClick, title, hint, children }: { active: boolean; onClick: () => void; title: string; hint?: string; children?: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "group relative flex w-full items-start justify-between gap-4 border p-6 text-left transition-all duration-300",
        active ? "border-foreground bg-foreground text-background" : "border-border text-foreground hover:border-foreground/70",
      )}
    >
      {children}
      <span className="relative">
        <span className="block font-serif text-xl md:text-2xl">{title}</span>
        {hint && <span className={cn("mt-1 block text-xs", active ? "text-background/70" : "text-muted-foreground")}>{hint}</span>}
      </span>
      <span className={cn("relative mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border", active ? "border-background" : "border-border")}>
        {active && <Check size={12} />}
      </span>
    </button>
  );
}

function StartPage() {
  const t = useApp();
  const { lang } = useI18n();
  useListings();
  const s = searchT[lang];
  const nav = useNavigate();
  const { step: initialStep } = Route.useSearch();
  const hydrated = useHydratedStore();
  const [a, setA] = useState<Answers>(defaultAnswers);
  const [step, setStep] = useState(initialStep ?? 0);
  const [dir, setDir] = useState(1);
  const [finding, setFinding] = useState(false);
  const loaded = useRef(false);
  const touched = useRef(false); // the student already edited an answer: never overwrite it with the saved copy
  const authReady = useStore((st) => st.authReady);
  const signedIn = useStore((st) => !!st.user);
  const accountReady = useStore((st) => st.accountReady);

  useEffect(() => {
    // Signed in: wait until the account's saved answers have loaded before seeding once.
    if (!hydrated || !authReady || (signedIn && !accountReady) || loaded.current) return;
    loaded.current = true;
    const saved = getState().answers;
    if (saved && !touched.current) setA({ ...defaultAnswers, ...saved });
  }, [hydrated, authReady, signedIn, accountReady]);

  const up = (p: Partial<Answers>) => {
    touched.current = true;
    return upInner(p);
  };
  const upInner = (p: Partial<Answers>) =>
    setA((prev) => {
      const next = { ...prev, ...p };
      actions.setAnswers({ ...next, done: getState().answers?.done ?? false });
      return next;
    });

  const go = (d: number) => {
    const n = step + d;
    if (n < 0) return;
    if (n >= TOTAL) return finish();
    setDir(d);
    setStep(n);
  };

  const [gate, setGate] = useState(false);
  const finish = () => {
    actions.setAnswers({ ...a, done: true });
    void track({ data: { name: "questionnaire_completed", props: { campus: a.campus ?? null } } }).catch(() => {});
    setFinding(true);
    setTimeout(() => {
      if (getState().user) nav({ to: "/search" });
      else {
        setFinding(false);
        setGate(true);
      }
    }, 1500);
  };

  // Latest `go` in a ref so the listener is registered once.
  const goRef = useRef(go);
  goRef.current = go;
  const busy = finding || gate;
  useEffect(() => {
    if (busy) return;
    const IGNORE = 'button, input, textarea, select, a[href], [role="slider"], [role="radio"], [role="checkbox"], [contenteditable=""], [contenteditable="true"]';
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const el = e.target as HTMLElement | null;
      if (el && typeof el.closest === "function" && el.closest(IGNORE)) return;
      if (el?.isContentEditable) return;
      if (e.key === "Enter" || e.key === "ArrowRight") goRef.current(1);
      else if (e.key === "ArrowLeft") goRef.current(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy]);

  if (gate) return <MatchGate a={a} />;

  if (finding)
    return (
      <section className="flex min-h-screen items-center justify-center px-6">
        <div className="text-center">
          <motion.div
            className="mx-auto h-px w-48 origin-left bg-foreground"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          />
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-10 font-serif text-3xl text-foreground md:text-5xl">
            {t.q.finding}
          </motion.p>
        </div>
      </section>
    );

  const q = t.q;
  const screens: { title: string; sub?: string; body: ReactNode }[] = [
    {
      title: q.arrive,
      sub: q.arriveSub,
      body: (
        <div>
          <input
            type="date"
            value={a.moveIn}
            onChange={(e) => up({ moveIn: e.target.value })}
            className="w-full max-w-sm border-b border-border bg-transparent py-3 font-serif text-2xl text-foreground [color-scheme:dark] focus:border-foreground focus:outline-none"
          />
          <p className="label mb-4 mt-12">{q.howLong}</p>
          <div className="flex flex-wrap gap-2">
            {[3, 4, 5, 6, 9, 10, 12].map((m) => (
              <button
                key={m}
                onClick={() => up({ months: m })}
                aria-pressed={a.months === m}
                className={cn(
                  "border px-4 py-3 text-sm transition-colors duration-300",
                  a.months === m ? "border-foreground bg-foreground text-background" : "border-border text-muted-foreground hover:border-foreground hover:text-foreground",
                )}
              >
                {s.months(m)}
              </button>
            ))}
          </div>
        </div>
      ),
    },
    {
      title: q.campus,
      body: (
        <div className="grid gap-3 md:grid-cols-3">
          {(["tower", "molina", "both"] as const).map((k) => (
            <Option key={k} active={a.campus === k} onClick={() => up({ campus: k })} title={q.campusOpts[k]} hint={q.campusHints[k]} />
          ))}
        </div>
      ),
    },
    {
      title: q.beds,
      sub: q.bedsSub,
      body: (
        <div className="grid gap-3 sm:grid-cols-3 md:grid-cols-5">
          {[0, 1, 2, 3, 4].map((n) => (
            <Option key={n} active={a.bedrooms.includes(n)} onClick={() => up({ bedrooms: toggle(a.bedrooms, n) })} title={n === 0 ? s.studio : n === 4 ? "4+" : String(n)} />
          ))}
        </div>
      ),
    },
    {
      title: q.bathsQ,
      body: (
        <div className="grid gap-3 md:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <Option key={n} active={a.baths.includes(n)} onClick={() => up({ baths: toggle(a.baths, n) })} title={n === 3 ? "3+" : String(n)} />
          ))}
        </div>
      ),
    },
    {
      title: q.budget,
      body: (
        <div className="max-w-2xl">
          <p className="font-serif text-4xl text-foreground md:text-5xl">
            €{a.budget[0].toLocaleString("en")} – €{a.budget[1].toLocaleString("en")}
          </p>
          <SliderPrimitive.Root
            className="relative mt-10 flex h-8 w-full touch-none select-none items-center"
            value={a.budget}
            min={500}
            max={4000}
            step={50}
            minStepsBetweenThumbs={1}
            onValueChange={(v) => up({ budget: [v[0] ?? 500, v[1] ?? 4000] })}
          >
            <SliderPrimitive.Track className="relative h-px w-full grow bg-border">
              <SliderPrimitive.Range className="absolute h-full bg-foreground" />
            </SliderPrimitive.Track>
            {[0, 1].map((i) => (
              <SliderPrimitive.Thumb
                key={i}
                aria-label={q.budget}
                className="block h-6 w-6 rounded-full border border-foreground bg-background transition-transform hover:scale-110 focus-visible:scale-110 focus-visible:outline-none"
              />
            ))}
          </SliderPrimitive.Root>
          <AnimatePresence mode="wait">
            <motion.p
              key={budgetLine(a.budget, a.type, q)}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-8 text-sm leading-relaxed text-muted-foreground"
            >
              {budgetLine(a.budget, a.type, q)}
            </motion.p>
          </AnimatePresence>
        </div>
      ),
    },
    {
      title: q.feel,
      sub: q.feelSub,
      body: (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {(["lively", "student", "upscale", "quiet", "outer"] as Feel[]).map((f) => {
            const on = a.feels.includes(f);
            return (
              <button
                key={f}
                aria-pressed={on}
                onClick={() => up({ feels: toggle(a.feels, f), surprise: false })}
                className={cn("group relative aspect-[3/4] overflow-hidden border text-left transition-all duration-300", on ? "border-foreground" : "border-border")}
              >
                <img src={FEEL_IMG[f]} alt="" className={cn("absolute inset-0 h-full w-full object-cover transition-all duration-700 group-hover:scale-105", on ? "opacity-90" : "opacity-50 grayscale")} />
                <span className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
                <span className="absolute bottom-4 left-4 right-4 font-serif text-lg text-foreground">{s.feel[f]}</span>
                {on && (
                  <span className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-foreground text-background">
                    <Check size={13} />
                  </span>
                )}
              </button>
            );
          })}
          <button
            aria-pressed={a.surprise}
            onClick={() => up({ feels: [], surprise: !a.surprise })}
            className={cn(
              "col-span-2 flex aspect-auto flex-col items-start justify-end gap-2 border p-4 text-left transition-all duration-300 md:col-span-1 md:aspect-[3/4]",
              a.surprise ? "border-foreground bg-foreground text-background" : "border-border text-foreground hover:border-foreground/70",
            )}
          >
            <Sparkles size={18} />
            <span className="font-serif text-lg">{q.surprise}</span>
            <span className={cn("text-xs", a.surprise ? "text-background/70" : "text-muted-foreground")}>{q.surpriseHint}</span>
          </button>
        </div>
      ),
    },
    {
      title: q.near,
      body: (
        <div className="grid gap-3 md:grid-cols-3">
          {(["metro", "supermarket", "gym"] as Near[]).map((n) => (
            <Option key={n} active={a.near.includes(n)} onClick={() => up({ near: toggle(a.near, n) })} title={q.nearOpts[n]} />
          ))}
        </div>
      ),
    },
    {
      title: q.must,
      sub: q.mustNote,
      body: (
        <div className="grid gap-3 md:grid-cols-3">
          {(FILTER_FEATURES as readonly Amenity[]).map((k) => (
            <Option key={k} active={a.amenities.includes(k)} onClick={() => up({ amenities: toggle(a.amenities, k) })} title={s.amen[k]} />
          ))}
        </div>
      ),
    },
    {
      title: q.rank,
      sub: q.rankSub,
      body: (
        <div>
          <div className="grid gap-3 md:grid-cols-2">
            {(["price", "commute", "area", "space"] as Priority[]).map((p) => {
              const i = a.rank.indexOf(p);
              const on = i >= 0;
              return (
                <motion.button
                  layout
                  key={p}
                  aria-pressed={on}
                  onClick={() => up({ rank: on ? a.rank.filter((x) => x !== p) : [...a.rank, p] })}
                  className={cn(
                    "flex items-center gap-5 border p-6 text-left transition-colors duration-300",
                    on ? "border-foreground bg-foreground text-background" : "border-border text-foreground hover:border-foreground/70",
                  )}
                >
                  <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-full border font-serif text-lg", on ? "border-background" : "border-border text-muted-foreground")}>
                    {on ? i + 1 : ""}
                  </span>
                  <span className="font-serif text-xl md:text-2xl">{q.rankOpts[p]}</span>
                  {on && <span className="ml-auto text-xs text-background/70">{[40, 30, 20, 10][i]}%</span>}
                </motion.button>
              );
            })}
          </div>
          {a.rank.length > 0 && (
            <button onClick={() => up({ rank: [] })} className="link-underline mt-6 text-xs text-muted-foreground hover:text-foreground">
              {q.rankReset}
            </button>
          )}
        </div>
      ),
    },
    {
      title: q.notes,
      sub: q.notesSub,
      body: (
        <textarea
          value={a.notes}
          onChange={(e) => up({ notes: e.target.value })}
          rows={4}
          placeholder={q.notesPh}
          className="w-full max-w-2xl resize-none border-b border-border bg-transparent py-3 font-serif text-xl text-foreground placeholder:text-muted-foreground/50 focus:border-foreground focus:outline-none"
        />
      ),
    },
  ];

  const cur = screens[step]!;
  const last = step === TOTAL - 1;

  return (
    <section className="relative flex min-h-screen flex-col px-6 pb-12 pt-28 md:px-10">
      <div className="fixed inset-x-0 top-20 z-40 h-px bg-border">
        <motion.div className="h-full bg-foreground" animate={{ width: `${((step + 1) / TOTAL) * 100}%` }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} />
      </div>
      <div className="mx-auto flex w-full max-w-[1100px] flex-1 flex-col">
        <p className="label">{q.stepOf(step + 1, TOTAL)}</p>
        <div className="relative flex-1 pt-8">
          <AnimatePresence mode="wait" custom={dir}>
            <motion.div
              key={step}
              custom={dir}
              initial={{ opacity: 0, x: dir * 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: dir * -40 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <h1 className="max-w-3xl font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-foreground md:text-6xl">{cur.title}</h1>
              {cur.sub && <p className="mt-5 max-w-xl text-sm text-muted-foreground md:text-base">{cur.sub}</p>}
              <div className="mt-12">{cur.body}</div>
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="mt-12 flex items-center justify-between border-t border-border pt-6">
          <button
            onClick={() => go(-1)}
            disabled={step === 0}
            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground disabled:opacity-30"
          >
            <ArrowLeft size={14} /> {q.back}
          </button>
          <div className="flex items-center gap-6">
            {!last && (
              <button onClick={() => go(1)} className="link-underline text-sm text-muted-foreground hover:text-foreground">
                {q.skip}
              </button>
            )}
            <button onClick={() => go(1)} className="btn-solid">
              {last ? q.finish : q.next}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function MatchGate({ a }: { a: Answers }) {
  const acc = useAcc();
  const { lang } = useI18n();
  const s = searchT[lang];
  const { listings } = useListings();
  const res = matches(listings, criteriaOf(a), getInsights, weightsFromRank(a.rank));
  return (
    <section className="relative min-h-screen overflow-hidden px-6 pt-28 md:px-10">
      <div className="pointer-events-none mx-auto grid max-w-[1400px] select-none gap-6 opacity-60 blur-md md:grid-cols-3" aria-hidden>
        {res.slice(0, 6).map((r) => (
          <div key={r.l.id} className="border border-border">
            <ListingPhoto l={r.l} className="aspect-[16/10] w-full" illustrativeLabel="" />
            <div className="p-5">
              <p className="label">{r.l.area}</p>
              <p className="mt-3 font-serif text-2xl text-foreground">€{r.l.price.toLocaleString("en")}{s.perMonth}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="absolute inset-0 flex items-center justify-center bg-background/60 px-6">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="max-w-xl border border-border bg-background p-10 text-center md:p-14">
          <h1 className="font-serif text-3xl font-semibold leading-tight text-foreground md:text-5xl">{acc.gate.title(res.length)}</h1>
          <p className="mt-5 text-sm text-muted-foreground">{acc.gate.sub}</p>
          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/signup" search={{ redirect: "/search" }} className="btn-solid">{acc.gate.create}</Link>
            <Link to="/signin" search={{ redirect: "/search" }} className="btn-outline">{acc.gate.signin}</Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
