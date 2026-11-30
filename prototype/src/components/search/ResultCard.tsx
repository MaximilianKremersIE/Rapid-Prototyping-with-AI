import { costOf } from "@/lib/cost";
import { Link } from "@tanstack/react-router";
import { FairBadge, ScamMarker } from "@/components/account";
import { motion, useReducedMotion } from "framer-motion";
import { forwardRef, type ReactNode } from "react";
import { Bus, Dumbbell, ShoppingBasket, TrainFront } from "lucide-react";
import type { Listing } from "@/data/listings";
import { ListingPhoto } from "./ListingPhoto";
import type { Commute, Insights, Nearby } from "@/lib/maps";
import type { Criteria, Reason } from "@/lib/match";
import type { SearchDict } from "@/i18n/search";
import { HeartButton } from "@/components/premium";
import { useI18n } from "@/i18n/LanguageProvider";
import { searchT } from "@/i18n/search";
import { reloadListings } from "@/lib/listings-source";

function Shimmer({ w = "w-40" }: { w?: string }) {
  return <span className={`inline-block h-3 ${w} animate-pulse bg-muted align-middle`} />;
}

export function describeListing(l: Listing, s: SearchDict) {
  return s.flatDesc(l.type === "flat" ? l.bedrooms : 0, l.baths, l.sizeM2);
}

export function reasonText(r: Reason, s: SearchDict) {
  switch (r.k) {
    case "budget":
      return s.reasons.budget(r.under);
    case "commute":
      return s.reasons.commute(r.min, s.campusShort[r.campus], s.modeWord.transit);
    case "nearby":
      return s.reasons.nearby(r.what === "metro" ? s.modes.metro : s[r.what], r.min);
    case "space":
      return s.reasons.space(r.m2);
  }
}

export function CommuteSummary({ c, s }: { c: Commute; s: SearchDict }) {
  if (!c) return <span className="text-muted-foreground">{s.commuteUnavailable}</span>;
  return <span className="text-foreground">{s.publicTransport(c.minutes)}</span>;
}

function CampusRow({ label, c, pending, s }: { label: string; c: Commute | undefined; pending: boolean; s: SearchDict }) {
  return (
    <div className="flex w-full items-center justify-between gap-3 text-xs">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <span className="min-w-0 text-right">
        {c === undefined ? (
          pending ? <span className="text-muted-foreground">{s.checking}</span> : <Shimmer w="w-24" />
        ) : (
          <CommuteSummary c={c} s={s} />
        )}
      </span>
    </div>
  );
}

function NearLine({ icon, label, n, s }: { icon: ReactNode; label: string; n: Nearby | undefined; s: SearchDict }) {
  return (
    <p className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
      <span className="shrink-0 text-foreground">{icon}</span>
      {n === undefined ? (
        <Shimmer w="w-32" />
      ) : n === null ? (
        `${label} · ${s.noData}`
      ) : (
        <span className="truncate">
          {label} · <span className="text-foreground">{n.name}</span> · {s.minWalk(n.walkMin)}
        </span>
      )}
    </p>
  );
}

/** Shown when listings fail to load. */
export function LoadError() {
  const { lang } = useI18n();
  const s = searchT[lang];
  return (
    <div className="border border-border p-10 text-center">
      <p className="font-serif text-2xl text-foreground">{s.loadError}</p>
      <button type="button" onClick={() => reloadListings()} className="btn-outline mt-8">
        {s.retry}
      </button>
    </div>
  );
}

export function RankBadge({ rank, s, className = "" }: { rank: number; s: SearchDict; className?: string }) {
  return (
    <span
      title={s.rankOf(rank)}
      aria-label={s.rankOf(rank)}
      className={`border border-foreground/60 bg-background/70 px-2.5 py-1 text-[11px] font-semibold tracking-wider text-foreground backdrop-blur ${className}`}
    >
      #{rank}
    </span>
  );
}

type Props = {
  l: Listing;
  rank: number | null;
  reasons: Reason[];
  pending: boolean;
  ins: Insights | undefined;
  c: Criteria;
  s: SearchDict;
  index: number;
};

export const ResultCard = forwardRef<HTMLDivElement, Props>(function ResultCard(
  { l, rank, reasons, pending, ins, c, s, index },
  outerRef,
) {
  const reduce = useReducedMotion();

  const have = c.amenities.map((a) => s.amen[a]);
  const why = reasons.map((r) => reasonText(r, s)).join(" · ") || s.reasons.fallback;

  return (
    <motion.div
      ref={outerRef}
      layout={!reduce}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.3 } }}
      transition={{ duration: 0.6, delay: Math.min(index, 8) * 0.05, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="group relative border border-border bg-card transition-colors duration-500 hover:border-foreground/40 focus-within:border-foreground/40">
        {/* The link covers the photo and title only; interactive controls are siblings. */}
        <Link
          to="/listing/$id"
          params={{ id: l.id }}
          className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
        >
          <div className="relative aspect-[16/10] overflow-hidden">
            <ListingPhoto
              l={l}
              className="h-full w-full"
              imgClassName="transition-transform duration-[1.2s] ease-out group-hover:scale-105"
              illustrativeLabel={s.illustrative}
            />
            {rank != null && <RankBadge rank={rank} s={s} className="absolute right-14 top-3" />}
          </div>
          <div className="flex items-start justify-between gap-4 px-5 pt-5">
            <div className="min-w-0">
              <p className="label truncate">{l.area}</p>
              <p className="mt-2 truncate text-sm text-foreground">{l.showAddress === false ? s.approx : l.address}</p>
            </div>
            <p className="shrink-0 font-serif text-2xl text-foreground">
              €{l.price.toLocaleString("en")}
              <span className="font-sans text-xs text-muted-foreground">{s.perMonth}</span>
            </p>
          </div>
        </Link>
        <HeartButton id={l.id} className="absolute right-3 top-2.5" />

        <div className="px-5 pb-5">
          <p className="mt-2 text-xs text-muted-foreground">{describeListing(l, s)}</p>
          <p className="mt-1 text-xs text-muted-foreground">{costOf(l).utilities === "included" ? s.utilIncluded : `${s.utilUnknown} · ${s.totalUnknown}`}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="inline-block border border-border px-2 py-0.5 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              {s.feel[l.feel]}
            </span>
            <FairBadge l={l} />
            <ScamMarker l={l} />
          </div>

          <div className="mt-4 border-t border-border pt-4">
            <p className="label mb-3 !text-[10px]">{s.toCampus}</p>
            <div className="space-y-2">
              <CampusRow label={s.campus.tower} c={ins?.commute?.tower} pending={pending} s={s} />
              <CampusRow label={s.campus.molina} c={ins?.commute?.molina} pending={pending} s={s} />
            </div>
          </div>

          <div className="mt-4 space-y-1.5 border-t border-border pt-4">
            <NearLine icon={<TrainFront size={12} />} label={s.metroNear} n={ins?.metro} s={s} />
            <NearLine icon={<Bus size={12} />} label={s.busNear} n={ins?.bus} s={s} />
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 pt-1">
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Dumbbell size={12} className="text-foreground" />
                {ins?.gym === undefined ? <Shimmer w="w-14" /> : ins.gym ? `${s.gym} ${s.minWalk(ins.gym.walkMin)}` : `${s.gym} · ${s.noData}`}
              </span>
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <ShoppingBasket size={12} className="text-foreground" />
                {ins?.supermarket === undefined ? (
                  <Shimmer w="w-14" />
                ) : ins.supermarket ? (
                  `${s.supermarket} ${s.minWalk(ins.supermarket.walkMin)}`
                ) : (
                  `${s.supermarket} · ${s.noData}`
                )}
              </span>
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-foreground">
            <span className="text-muted-foreground">{s.why}: </span>
            {why}
          </p>
          {have.length > 0 && <p className="mt-1.5 text-xs text-foreground">✓ {have.join(" · ")}</p>}
        </div>
      </div>
    </motion.div>
  );
});
