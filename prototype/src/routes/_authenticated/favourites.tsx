import { createFileRoute, Link } from "@tanstack/react-router";
import { AnimatePresence } from "framer-motion";
import { useMemo } from "react";
import { formatSyncDate, useListings } from "@/lib/listings-source";
import { useI18n } from "@/i18n/LanguageProvider";
import { searchT } from "@/i18n/search";
import { ChatExample, LockedPanel, useApp } from "@/components/premium";
import { LoadError, ResultCard } from "@/components/search/ResultCard";
import { getInsights, useInsightsVersion } from "@/lib/maps";
import { matches, ranksOf, weightsFromRank } from "@/lib/match";
import { criteriaOf } from "@/lib/answers";
import { actions, FREE_FAVS, useStore } from "@/lib/store";
import { X } from "lucide-react";
import { NudgeBanner } from "@/components/account";
import { ContactLandlord, ContactSummary } from "@/components/listing/ContactLandlord";
import { SecureHome } from "@/components/listing/SecureHome";

export const Route = createFileRoute("/_authenticated/favourites")({
  head: () => ({
    meta: [
      { title: "Your favourite homes — LookaHome" },
      { name: "description", content: "The Madrid homes you've saved, with commute times to both IE University campuses." },
      { property: "og:title", content: "Your favourite homes — LookaHome" },
      { property: "og:description", content: "The Madrid homes you've saved while searching with LookaHome." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FavouritesPage,
});

function FavouritesPage() {
  const t = useApp();
  const { lang } = useI18n();
  const s = searchT[lang];
  const favs = useStore((st) => st.favs);
  const plan = useStore((st) => st.plan);
  const answers = useStore((st) => st.answers);
  const v = useInsightsVersion();
  const { listings, gone, lastSync, error } = useListings();
  const c = criteriaOf(answers);

  const { items, ranks, goneItems } = useMemo(() => {
    const res = matches(listings, c, getInsights, weightsFromRank(answers?.rank));
    const scored = new Map(res.map((r) => [r.l.id, r]));
    const items = favs
      .map((id) => listings.find((l) => l.id === id))
      .filter((l): l is NonNullable<typeof l> => !!l)
      .map((l) => scored.get(l.id) ?? { l, score: 0, reasons: [], pending: false });
    const goneItems = favs.map((id) => gone.find((g) => g.id === id)).filter((g): g is NonNullable<typeof g> => !!g);
    return { items, ranks: ranksOf(res), goneItems };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [favs, answers, v, listings, gone]);

  return (
    <section className="px-6 pb-28 pt-32 md:px-10 md:pt-40">
      <div className="mx-auto max-w-[1400px]">
        <NudgeBanner />
        <h1 className="font-serif text-4xl font-semibold leading-[1.05] tracking-tight text-foreground md:text-6xl">{t.fav.title}</h1>
        <p className="mt-5 text-sm text-muted-foreground md:text-base">{t.fav.sub}</p>
        <p className="label mt-8">{t.fav.count(items.length, plan === "free" ? FREE_FAVS : null)}</p>
        <p className="mt-2 text-xs text-muted-foreground">{s.dataFrom(formatSyncDate(lastSync, lang))}</p>
        <ContactSummary />

        {error ? (
          <div className="mt-12"><LoadError /></div>
        ) : items.length === 0 && goneItems.length === 0 ? (
          <div className="mt-12 border border-border p-10">
            <p className="max-w-md text-sm text-muted-foreground">{t.fav.empty}</p>
            <Link to="/search" className="btn-outline mt-8">{t.fav.browse}</Link>
          </div>
        ) : (
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {items.map((r, i) => (
                <div key={r.l.id} className="flex flex-col gap-3">
                  <ResultCard l={r.l} rank={ranks.get(r.l.id) ?? null} reasons={r.reasons} pending={r.pending} ins={getInsights(r.l.id)} c={c} s={s} index={i} />
                  <div className="flex flex-wrap gap-3"><ContactLandlord listingId={r.l.id} url={r.l.url} /><SecureHome listingId={r.l.id} /></div>
                </div>
              ))}
            </AnimatePresence>
            {goneItems.map((g) => (
              <div key={g.id} className="flex items-start justify-between gap-4 border border-border p-5 opacity-80">
                <div className="min-w-0">
                  <p className="label truncate">{g.area}</p>
                  <p className="mt-2 font-serif text-2xl text-muted-foreground line-through">
                    €{g.price.toLocaleString("en")}
                    <span className="font-sans text-xs">{s.perMonth}</span>
                  </p>
                  <p className="mt-3 text-sm text-foreground">{s.noLonger}</p>
                </div>
                <button
                  type="button"
                  onClick={() => actions.toggleFav(g.id)}
                  className="inline-flex shrink-0 items-center gap-1.5 border border-foreground/60 px-3 py-1.5 text-[11px] uppercase tracking-[0.16em] text-foreground transition-colors hover:bg-foreground hover:text-background focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                >
                  <X size={12} /> {s.remove}
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="mt-20">
          <LockedPanel title={t.fav.compareTitle} text={t.fav.compareText}>
            <ChatExample />
          </LockedPanel>
        </div>
      </div>
    </section>
  );
}
