import { createFileRoute, Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { useApp } from "@/components/premium";
import { criteriaOf, defaultAnswers, summaryParts } from "@/lib/answers";
import { actions, FREE_VIEWS, getState, useStore } from "@/lib/store";
import { SlidersHorizontal, X } from "lucide-react";
import { useI18n } from "@/i18n/LanguageProvider";
import { searchT, type SearchDict } from "@/i18n/search";
import { formatSyncDate, useListings } from "@/lib/listings-source";
import { getInsights, useInsightsVersion } from "@/lib/maps";
import {
  campusMinutes,
  defaultCriteria,
  matches,
  ranksOf,
  weightsFromRank,
  MAX_COMMUTE,
  relaxCriteria,
  suggestRelax,
  type Criteria,
} from "@/lib/match";
import { CriteriaPanel } from "@/components/search/CriteriaPanel";
import { LoadError, ResultCard } from "@/components/search/ResultCard";
import { MapView } from "@/components/search/MapView";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { NudgeBanner } from "@/components/account";

export const Route = createFileRoute("/_authenticated/search")({
  head: () => ({
    meta: [
      { title: "Search homes in Madrid — LookaHome" },
      {
        name: "description",
        content:
          "Real idealista listings in Madrid ranked by budget, neighbourhood feel and public-transport commute to both IE University campuses.",
      },
      { property: "og:title", content: "Search homes in Madrid — LookaHome" },
      {
        property: "og:description",
        content: "Real Madrid homes matched to how you want to live, with commute times to IE Tower and María de Molina.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SearchPage,
});

type Sort = "best" | "price" | "commute";
type Chip = { key: string; label: string; remove: (c: Criteria) => Criteria };

function activeChips(c: Criteria, s: SearchDict): Chip[] {
  const chips: Chip[] = [];
  if (c.budget[0] !== 500 || c.budget[1] !== 4000)
    chips.push({
      key: "budget",
      label: `€${c.budget[0].toLocaleString("en")}–€${c.budget[1].toLocaleString("en")}`,
      remove: (x) => ({ ...x, budget: [500, 4000] }),
    });
  c.feels.forEach((f) => chips.push({ key: "f" + f, label: s.feel[f], remove: (x) => ({ ...x, feels: x.feels.filter((y) => y !== f) }) }));
  c.bedrooms.forEach((b) =>
    chips.push({
      key: "b" + b,
      label: b === 0 ? s.studio : `${b === 4 ? "4+" : b} · ${s.bedrooms.toLowerCase()}`,
      remove: (x) => ({ ...x, bedrooms: x.bedrooms.filter((y) => y !== b) }),
    }),
  );
  c.baths.forEach((b) =>
    chips.push({
      key: "ba" + b,
      label: `${b === 3 ? "3+" : b} · ${s.baths.toLowerCase()}`,
      remove: (x) => ({ ...x, baths: x.baths.filter((y) => y !== b) }),
    }),
  );
  c.near.forEach((n) => chips.push({ key: "n" + n, label: s.closeTo(s.near[n]), remove: (x) => ({ ...x, near: x.near.filter((y) => y !== n) }) }));
  if (c.maxCommute < MAX_COMMUTE)
    chips.push({ key: "commute", label: `${s.under(c.maxCommute)} · ${s.campusShort[c.campus]}`, remove: (x) => ({ ...x, maxCommute: MAX_COMMUTE }) });
  c.amenities.forEach((a) =>
    chips.push({ key: "a" + a, label: s.amen[a], remove: (x) => ({ ...x, amenities: x.amenities.filter((y) => y !== a) }) }),
  );
  return chips;
}

function SearchPage() {
  const { lang } = useI18n();
  const s = searchT[lang];
  const t = useApp();
  const answers = useStore((st) => st.answers);
  const plan = useStore((st) => st.plan);
  const viewsUsed = useStore((st) => st.views.length);
  const c = useMemo(() => criteriaOf(answers), [answers]);
  const setC = (next: Criteria) => {
    const cur = getState().answers ?? defaultAnswers;
    actions.setAnswers({ ...cur, ...next });
  };
  const weights = weightsFromRank(answers?.rank);
  const done = !!answers?.done;
  const [view, setView] = useState<"list" | "map">("list");
  const [sort, setSort] = useState<Sort>("best");
  const [sheet, setSheet] = useState(false);
  const v = useInsightsVersion();
  const { listings, lastSync, loading, error } = useListings();
  const [shown, setShown] = useState(24);

  const results = useMemo(() => {
    const r = matches(listings, c, getInsights, weights);
    const cm = (id: string) => campusMinutes(getInsights(id), c.campus) ?? 999;
    return r.sort((a, b) =>
      sort === "price" ? a.l.price - b.l.price : sort === "commute" ? cm(a.l.id) - cm(b.l.id) : b.score - a.score,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c, sort, v, answers?.rank, listings]);

  const ranks = useMemo(() => ranksOf(results), [results]);
  const mapItems = useMemo(() => results.map((r) => ({ l: r.l, rank: ranks.get(r.l.id) ?? null })), [results, ranks]);
  const chips = activeChips(c, s);
  const relax = results.length < 3 ? suggestRelax(listings, c, getInsights) : null;

  return (
    <section className="px-6 pb-28 pt-32 md:px-10 md:pt-40">
      <div className="mx-auto max-w-[1400px]">
        <NudgeBanner />
        {done && answers ? (
          <>
            <p className="label">{t.sum.title}</p>
            <h1 className="mt-6 max-w-4xl font-serif text-3xl font-semibold leading-[1.15] tracking-tight text-foreground md:text-5xl">
              {summaryParts(answers, t).map((p, i, arr) => (
                <span key={i}>
                  <Link to="/start" search={{ step: p.step }} className="decoration-foreground/30 underline-offset-8 transition-colors hover:underline">
                    {p.text}
                  </Link>
                  {i < arr.length - 2 ? ", " : i === arr.length - 2 ? " — " : "."}
                </span>
              ))}
            </h1>
            {answers.notes && (
              <p className="mt-5 max-w-2xl text-sm italic text-muted-foreground">
                {t.sum.notes}: “{answers.notes}”
              </p>
            )}
            <Link to="/start" search={{ step: 0 }} className="link-underline mt-6 inline-block text-xs text-muted-foreground hover:text-foreground">
              {t.sum.edit}
            </Link>
          </>
        ) : (
          <>
            <h1 className="font-serif text-4xl font-semibold leading-[1.05] tracking-tight text-foreground md:text-6xl">{s.title}</h1>
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">{s.sub}</p>
            <div className="mt-10 flex flex-col gap-5 border border-border p-6 md:flex-row md:items-center md:justify-between md:p-8">
              <div>
                <p className="font-serif text-2xl text-foreground">{t.sum.noAnswers}</p>
                <p className="mt-2 text-sm text-muted-foreground">{t.sum.noAnswersSub}</p>
              </div>
              <Link to="/start" className="btn-solid shrink-0">
                {t.sum.answer8}
              </Link>
            </div>
          </>
        )}

        <div className="mt-14">
          <div className="min-w-0">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <button onClick={() => setSheet(true)} className="btn-outline gap-2">
                <SlidersHorizontal size={14} /> {t.sum.fineTune}
                {chips.length > 0 && ` (${chips.length})`}
              </button>
              {plan === "free" && (
                <p className="text-xs text-muted-foreground">{t.views.left(Math.max(0, FREE_VIEWS - viewsUsed), FREE_VIEWS)}</p>
              )}
            </div>

            <div className="mb-6 border-b border-border pb-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="flex items-baseline text-xs text-muted-foreground">
                  <span className="relative inline-flex overflow-hidden font-serif text-lg text-foreground">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={results.length}
                        initial={{ y: "100%", opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: "-100%", opacity: 0 }}
                        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                      >
                        {s.count(results.length)}
                      </motion.span>
                    </AnimatePresence>
                  </span>
                  <span className="mx-2">·</span>
                  {s.dataFrom(formatSyncDate(lastSync, lang))}
                </p>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="hidden sm:inline">{s.sort.label}</span>
                    <select
                      value={sort}
                      onChange={(e) => setSort(e.target.value as Sort)}
                      className="border border-border bg-background px-2 py-1.5 text-xs text-foreground focus:border-foreground focus:outline-none"
                    >
                      {(["best", "price", "commute"] as Sort[]).map((k) => (
                        <option key={k} value={k}>
                          {s.sort[k]}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="flex border border-border">
                    {(["list", "map"] as const).map((k) => (
                      <button
                        key={k}
                        onClick={() => setView(k)}
                        className={cn(
                          "px-4 py-1.5 text-[11px] uppercase tracking-[0.16em] transition-colors duration-300",
                          view === k ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {s[k]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {chips.length > 0 && (
                <motion.div layout className="mt-4 flex flex-wrap items-center gap-2">
                  <AnimatePresence initial={false}>
                    {chips.map((ch) => (
                      <motion.button
                        key={ch.key}
                        layout
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        onClick={() => setC(ch.remove(c))}
                        className="inline-flex items-center gap-1.5 border border-foreground/60 px-2.5 py-1 text-[11px] text-foreground transition-colors hover:bg-foreground hover:text-background"
                      >
                        {ch.label} <X size={11} />
                      </motion.button>
                    ))}
                  </AnimatePresence>
                  <button onClick={() => setC({ ...defaultCriteria, moveIn: c.moveIn, months: c.months, campus: c.campus })} className="link-underline ml-2 text-[11px] text-muted-foreground hover:text-foreground">
                    {s.clearAll}
                  </button>
                </motion.div>
              )}
            </div>

            <AnimatePresence>
              {!loading && !error && results.length < 3 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="mb-8 border border-border p-6">
                    <p className="text-sm text-foreground">{s.few}</p>
                    <p className="mt-2 text-sm text-muted-foreground">{s.relax[relax ?? "none"]}</p>
                    {relax && (
                      <button onClick={() => setC(relaxCriteria[relax](c))} className="btn-outline mt-4 !px-4 !py-2 text-[11px]">
                        {s.relaxBtn}
                      </button>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* The map stays mounted (hidden with CSS) so toggling never reloads it. */}
            <div className={view === "map" && !loading ? "" : "hidden"}>
              <MapView items={mapItems} s={s} visible={view === "map" && !loading} />
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={view}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45 }}
              >
                {error ? (
                  <LoadError />
                ) : loading ? (
                  <div className="grid gap-6 md:grid-cols-2" aria-label={s.loadingHomes}>
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="border border-border">
                        <div className="aspect-[16/10] animate-pulse bg-muted" />
                        <div className="space-y-3 p-5">
                          <div className="h-3 w-24 animate-pulse bg-muted" />
                          <div className="h-4 w-48 animate-pulse bg-muted" />
                          <div className="h-3 w-36 animate-pulse bg-muted" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : view === "list" ? (
                  <>
                  <motion.div layout className="grid gap-6 md:grid-cols-2">
                    <AnimatePresence mode="popLayout">
                      {results.slice(0, shown).map((r, i) => (
                        <ResultCard
                          key={r.l.id}
                          l={r.l}
                          rank={ranks.get(r.l.id) ?? null}
                          reasons={r.reasons}
                          pending={r.pending}
                          ins={getInsights(r.l.id)}
                          c={c}
                          s={s}
                          index={i}
                        />
                      ))}
                    </AnimatePresence>
                  </motion.div>
                  {results.length > shown && (
                    <div className="mt-12 flex justify-center">
                      <button onClick={() => setShown((n) => n + 24)} className="btn-outline">
                        {s.showMore(results.length - shown)}
                      </button>
                    </div>
                  )}
                  </>
                ) : null}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      <Sheet open={sheet} onOpenChange={setSheet}>
        <SheetContent side="right" className="flex w-full flex-col border-border bg-background p-0 sm:max-w-md">
          <SheetTitle className="sr-only">{t.sum.fineTune}</SheetTitle>
          <div className="flex-1 overflow-y-auto px-6 pb-6 pt-10">
            <CriteriaPanel c={c} set={setC} s={s} />
          </div>
          <div className="border-t border-border p-4">
            <button onClick={() => setSheet(false)} className="btn-solid w-full">
              {s.showN(results.length)}
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </section>
  );
}
