import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowUpRight, Bus, Check, CircleHelp, Dumbbell, ShoppingBasket, TrainFront } from "lucide-react";
import { illustrativePhoto } from "@/data/listings";
import { useServerFn } from "@tanstack/react-start";
import { formatSyncDate, getListings, largerPhoto, mergeListing, useListings } from "@/lib/listings-source";
import { openListing } from "@/lib/listings.functions";
import { useI18n } from "@/i18n/LanguageProvider";
import { searchT } from "@/i18n/search";
import { HeartButton, useApp, ViewCapModal } from "@/components/premium";
import { AgentChat } from "@/components/listing/AgentChat";
import { ContactLandlord } from "@/components/listing/ContactLandlord";
import { SecureHome } from "@/components/listing/SecureHome";
import { CommuteSummary, describeListing, RankBadge } from "@/components/search/ResultCard";
import { FEATURE_KEYS } from "@/lib/features";
import { ListingMap, StreetView } from "@/components/listing/ListingMap";
import { getInsights, useInsightsVersion, type Commute, type Nearby } from "@/lib/maps";
import { matches, ranksOf, weightsFromRank } from "@/lib/match";
import { criteriaOf } from "@/lib/answers";
import { actions, FREE_VIEWS, useStore } from "@/lib/store";
import { FairSection, SafetyPanels } from "@/components/account";

export const Route = createFileRoute("/_authenticated/listing/$id")({
  head: ({ params }) => {
    const l = getListings().find((x) => x.id === params.id);
    const title = l ? `${l.address}, ${l.area} — LookaHome` : "Home details — LookaHome";
    const desc = l
      ? `€${l.price}/month in ${l.area}, Madrid. Step-by-step commute to both IE University campuses and what's around the home.`
      : "Detailed pages for each Madrid home, with commute times to both IE University campuses.";
    const img = l?.thumbnail ?? (l ? illustrativePhoto(l.id) : undefined);
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(img ? [{ property: "og:image", content: img }, { name: "twitter:image", content: img }] : []),
      ],
    };
  },
  component: ListingPage,
});

function Campus({ label, c, s }: { label: string; c: Commute | undefined; s: ReturnType<typeof useS> }) {
  return (
    <div className="border border-border p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-serif text-xl text-foreground">{label}</p>
        <span className="text-xs">{c === undefined ? <span className="text-muted-foreground">{s.checking}</span> : <CommuteSummary c={c} s={s} />}</span>
      </div>
    </div>
  );
}

function useS() {
  const { lang } = useI18n();
  return searchT[lang];
}

function Near({ icon, label, n, s }: { icon: ReactNode; label: string; n: Nearby | undefined; s: ReturnType<typeof useS> }) {
  return (
    <div className="flex items-start gap-3 border-b border-border py-4">
      <span className="mt-0.5 text-foreground">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="label !text-[10px]">{label}</p>
        <p className="mt-1 truncate text-sm text-foreground">{n === undefined ? "…" : n ? n.name : s.noData}</p>
      </div>
      {n && <p className="shrink-0 text-sm text-muted-foreground">{s.minWalk(n.walkMin)}</p>}
    </div>
  );
}

function ListingPage() {
  const { id } = Route.useParams();
  const t = useApp();
  const s = useS();
  const { lang } = useI18n();
  const { listings, lastSync, loading } = useListings();
  const l = listings.find((x) => x.id === id);
  const accountReady = useStore((st) => st.accountReady);
  const plan = useStore((st) => st.plan);
  const viewsUsed = useStore((st) => st.views.length);
  const answers = useStore((st) => st.answers);
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [gone, setGone] = useState<{ area: string; price: number } | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const v = useInsightsVersion();

  const openFn = useServerFn(openListing);
  // The server decides whether this home may be opened and returns its full data only then.
  useEffect(() => {
    if (!accountReady) return;
    let live = true;
    setAllowed(null);
    setFailed(false);
    openFn({ data: { id } })
      .then((r) => {
        if (!live) return;
        if (r.locked) return setAllowed(false);
        setGone(r.gone ?? null);
        if (r.listing) {
          mergeListing(r.listing);
          actions.noteView(id);
        }
        setAllowed(true);
      })
      .catch((e) => {
        console.error("[LookaHome] openListing", e);
        if (live) setFailed(true);
      });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accountReady, id, plan, attempt]);


  const ins = l ? getInsights(l.id) : undefined;
  const rank = useMemo(() => {
    if (!l) return null;
    const r = matches(listings, criteriaOf(answers), getInsights, weightsFromRank(answers?.rank));
    return ranksOf(r).get(l.id) ?? null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [l, answers, v, listings]);

  if (failed)
    return (
      <section className="px-6 pb-28 pt-40 md:px-10">
        <div className="mx-auto max-w-[1400px]">
          <p className="text-sm text-muted-foreground">{s.openError}</p>
          <button type="button" onClick={() => setAttempt((n) => n + 1)} className="btn-outline mt-6">{s.retry}</button>
        </div>
      </section>
    );

  if ((!l && loading) || (allowed === null && (!l || l.entitled === false)))
    return (
      <section className="px-6 pb-28 pt-40 md:px-10">
        <div className="mx-auto max-w-[1400px] space-y-6">
          <div className="h-3 w-32 animate-pulse bg-muted" />
          <div className="h-12 w-2/3 animate-pulse bg-muted" />
          <div className="aspect-[16/7] w-full animate-pulse bg-muted" />
        </div>
      </section>
    );

  if (!l && gone)
    return (
      <section className="px-6 pb-28 pt-40 md:px-10">
        <div className="mx-auto max-w-[1400px]">
          <p className="label">{gone.area}</p>
          <h1 className="mt-4 font-serif text-4xl text-foreground">{t.detail.gone}</h1>
          <p className="mt-4 text-sm text-muted-foreground">{t.detail.goneText}</p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link to="/search" className="btn-outline">{t.detail.back}</Link>
            <Link to="/favourites" className="btn-outline">{t.fav.title}</Link>
          </div>
        </div>
      </section>
    );

  if (!l)
    return (
      <section className="px-6 pb-28 pt-40 md:px-10">
        <div className="mx-auto max-w-[1400px]">
          <h1 className="font-serif text-4xl text-foreground">{t.detail.notFound}</h1>
          <Link to="/search" className="btn-outline mt-10">{t.detail.back}</Link>
        </div>
      </section>
    );

  if (allowed === false)
    return (
      <section className="min-h-[80vh] px-6 pt-40 md:px-10">
        <div className="mx-auto max-w-[1400px] opacity-40 blur-sm" aria-hidden>
          <p className="label">{l.area}</p>
          <p className="mt-6 font-serif text-5xl text-foreground">€{l.price.toLocaleString("en")}</p>
        </div>
        <ViewCapModal open />
      </section>
    );

  return (
    <article className="pb-28">
      <div className="relative h-[85vh] min-h-[640px] overflow-hidden">
        {l.thumbnail ? (
          <>
            <img src={largerPhoto(l.thumbnail)} alt="" aria-hidden className="absolute inset-0 h-full w-full scale-125 object-cover opacity-50 blur-3xl" />
            <div className="absolute inset-x-0 top-24 flex justify-center px-6 md:top-28">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col items-center gap-3"
              >
                <img
                  src={largerPhoto(l.thumbnail)}
                  onError={(e) => {
                    if (e.currentTarget.src !== l.thumbnail) e.currentTarget.src = l.thumbnail!;
                  }}
                  onLoad={(e) => {
                    const img = e.currentTarget;
                    img.style.maxWidth = `${Math.round(img.naturalWidth * 1.5)}px`;
                  }}
                  alt=""
                  className="max-h-[34vh] w-auto border border-border object-contain shadow-2xl"
                />
                {l.url?.startsWith("https://") && l.numPhotos ? (
                  <a href={l.url} target="_blank" rel="noopener noreferrer" className="link-underline text-xs text-muted-foreground hover:text-foreground">
                    {s.photosOn(l.numPhotos)}
                  </a>
                ) : null}
              </motion.div>
            </div>
          </>
        ) : (
          <>
            <motion.img
              src={illustrativePhoto(l.id).replace("w=900", "w=2000")}
              alt=""
              initial={{ scale: 1.08 }}
              animate={{ scale: 1 }}
              transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <span className="absolute left-6 top-28 bg-background/70 px-2 py-1 text-[10px] tracking-wider text-muted-foreground backdrop-blur md:left-10">
              {s.illustrative}
            </span>
          </>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 px-6 pb-12 md:px-10">
          <div className="mx-auto max-w-[1400px]">
            <Link to="/search" className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground">
              <ArrowLeft size={13} /> {t.detail.back}
            </Link>
            <div className="mt-6 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="label">{l.area}</p>
                <h1 className="mt-4 font-serif text-4xl font-semibold leading-[1.05] tracking-tight text-foreground md:text-6xl">{l.showAddress === false ? s.approx : l.address}</h1>
                <p className="mt-4 text-sm text-muted-foreground">{describeListing(l, s)}</p>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <span className="border border-border px-2 py-0.5 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{s.feel[l.feel]}</span>
                  {rank != null && <RankBadge rank={rank} s={s} />}
                </div>
              </div>
              <div className="flex flex-col items-start gap-4 md:items-end">
                <p className="font-serif text-5xl text-foreground">
                  €{l.price.toLocaleString("en")}
                  <span className="font-sans text-sm text-muted-foreground">{s.perMonth}</span>
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <HeartButton id={l.id} withLabel className="px-4" />
                  {l.entitled && <ContactLandlord listingId={l.id} url={l.url} />}
                  {l.entitled && <SecureHome listingId={l.id} />}
                  {l.url?.startsWith("https://") && (
                    <a href={l.url} target="_blank" rel="noopener noreferrer" className="btn-outline inline-flex items-center gap-2">
                      {s.viewOn} <ArrowUpRight size={14} />
                    </a>
                  )}
                </div>
                {plan === "free" && allowed && (
                  <p className="text-xs text-muted-foreground">{t.views.left(Math.max(0, FREE_VIEWS - viewsUsed), FREE_VIEWS)}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1400px] space-y-24 px-6 pt-20 md:px-10">
        {(l.floor != null || l.features || l.description) && (
          <section className="grid gap-10 lg:grid-cols-[1fr_2fr]">
            <dl>
              {l.floor != null && (
                <div className="flex justify-between border-b border-border py-4 text-sm"><dt className="text-muted-foreground">{s.floor}</dt><dd className="text-foreground">{l.floor}</dd></div>
              )}
              {l.features && (
                <div className="pt-8">
                  <p className="label mb-2">{s.feat.title}</p>
                  {FEATURE_KEYS.map((k) => {
                    const f = l.features?.[k];
                    return (
                      <div key={k} className="flex items-center justify-between gap-4 border-b border-border py-3 text-sm">
                        <dt className={f?.has ? "flex items-center gap-2 text-foreground" : "text-muted-foreground"}>
                          {f?.has && <Check size={13} />} {s.feat[k]}
                        </dt>
                        <dd className="text-right text-xs text-muted-foreground">
                          {f?.has ? (f.source === "idealista" ? s.feat.fromIdealista : s.feat.fromDescription) : f?.source === "idealista" ? s.no : "—"}
                        </dd>
                      </div>
                    );
                  })}
                  <p className="mt-3 text-[11px] text-muted-foreground">— {s.feat.notMentioned}</p>
                </div>
              )}
            </dl>
            {l.description && (
              <div>
                <p className="label">{s.description}</p>
                <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{l.description}</p>
              </div>
            )}
          </section>
        )}
        <section>
          <p className="label">{t.detail.toCampus}</p>
          <p className="mt-3 text-sm text-muted-foreground">{t.detail.toCampusSub}</p>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <Campus label={s.campus.tower} c={ins?.commute?.tower} s={s} />
            <Campus label={s.campus.molina} c={ins?.commute?.molina} s={s} />
          </div>
        </section>

        <section>
          <p className="label">{t.detail.around}</p>
          <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_2fr]">
            <div>
              <Near icon={<TrainFront size={16} />} label={s.metroNear} n={ins?.metro} s={s} />
              <Near icon={<Bus size={16} />} label={s.busNear} n={ins?.bus} s={s} />
              <Near icon={<Dumbbell size={16} />} label={s.gym} n={ins?.gym} s={s} />
              <Near icon={<ShoppingBasket size={16} />} label={s.supermarket} n={ins?.supermarket} s={s} />
            </div>
            <ListingMap listingId={l.id} ins={ins} s={s} price={l.price} />
          </div>
          <div className="mt-10">
            {l.showAddress === false ? (
              <p className="text-xs text-muted-foreground">{s.approx}</p>
            ) : (
              <StreetView ins={ins} caption={t.detail.street} none={t.detail.noStreet} button={s.showStreet} />
            )}
          </div>
        </section>

        <section className="grid gap-10 lg:grid-cols-2">
          {l.fair ? <FairSection l={l} /> : <div className="hidden lg:block" />}
          <SafetyPanels l={l} />
        </section>

        <section className="grid gap-10 lg:grid-cols-2">
          <div>
            <p className="font-serif text-3xl text-foreground">{t.detail.confirmTitle}</p>
            <ul className="mt-8">
              {t.detail.confirm.filter((_, i) => !(i === 2 && l.features?.bills?.has)).map((c) => (
                <li key={c} className="flex items-center justify-between gap-4 border-b border-border py-4">
                  <span className="flex items-center gap-3 text-sm text-foreground">
                    <CircleHelp size={15} className="text-muted-foreground" /> {c}
                  </span>
                  <span className="text-right text-xs text-muted-foreground">{t.detail.notListed}</span>
                </li>
              ))}
            </ul>
            <p className="mt-8 text-xs text-muted-foreground">{t.detail.source(formatSyncDate(lastSync, lang))}</p>
          </div>
          <AgentChat listingId={l.id} />
        </section>
      </div>
    </article>
  );
}
