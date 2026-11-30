import type { Feel, Listing } from "@/data/listings";
import type { Insights } from "./maps";
import type { Amenity } from "./features";
export type { Amenity };

export type Near = "gym" | "supermarket" | "metro";
export type Campus = "tower" | "molina" | "both";

export type Criteria = {
  type: "room" | "flat" | "either";
  budget: [number, number];
  moveIn: string;
  months: number;
  bedrooms: number[]; // 0 studio .. 4 = 4+
  baths: number[]; // 1,2,3 = 3+
  feels: Feel[];
  near: Near[];
  amenities: Amenity[];
  campus: Campus;
  maxCommute: number;
};

export const MAX_COMMUTE = 60;
export const NEAR_LIMIT = 12;

export const defaultCriteria: Criteria = {
  type: "either",
  budget: [500, 4000],
  moveIn: "",
  months: 10,
  bedrooms: [],
  baths: [],
  feels: [],
  near: [],
  amenities: [],
  campus: "both",
  maxCommute: MAX_COMMUTE,
};

export type Reason =
  | { k: "budget"; under: number }
  | { k: "commute"; min: number; campus: "tower" | "molina" }
  | { k: "nearby"; what: "metro" | "gym" | "supermarket"; min: number }
  | { k: "space"; m2: number };

/** Minutes to the chosen campus. "Both" = the LONGER of the two. */
export function campusMinutes(ins: Insights | undefined, campus: Campus): number | undefined {
  const t = ins?.commute?.tower?.minutes;
  const m = ins?.commute?.molina?.minutes;
  if (campus === "tower") return t;
  if (campus === "molina") return m;
  if (t == null || m == null) return undefined;
  return Math.max(t, m);
}

function nearVal(ins: Insights | undefined, n: Near) {
  return n === "metro" ? ins?.metro : n === "gym" ? ins?.gym : ins?.supermarket;
}

export function passes(l: Listing, c: Criteria, ins: Insights | undefined) {
  if (c.type !== "either" && l.type !== c.type) return false;
  if (l.price < c.budget[0] || l.price > c.budget[1]) return false;
  if (c.feels.length && !c.feels.includes(l.feel)) return false;
  if (l.type === "flat" && c.bedrooms.length && !c.bedrooms.some((b) => (b === 4 ? l.bedrooms >= 4 : l.bedrooms === b)))
    return false;
  if (c.baths.length && (l.baths == null || !c.baths.some((b) => (b === 3 ? l.baths! >= 3 : l.baths === b)))) return false;
  // Required features: homes where the feature is not available (has=false) are excluded.
  for (const a of c.amenities) if (!l.features?.[a]?.has) return false;
  if (c.maxCommute < MAX_COMMUTE) {
    const m = campusMinutes(ins, c.campus);
    if (m != null && m > c.maxCommute) return false;
    // Commute computed but no route found to the chosen campus: it cannot meet a max commute.
    // (Not computed yet, ins.commute undefined, stays in and is shown as pending.)
    if (m == null && ins?.commute) return false;
  }
  for (const n of c.near) {
    const v = nearVal(ins, n);
    // null = nothing of that kind within reach; undefined = not computed yet (kept).
    if (v === null || (v && v.walkMin > NEAR_LIMIT)) return false;
  }
  return true;
}


const norm = (vals: (number | undefined)[], higherBetter: boolean) => {
  const known = vals.filter((v): v is number => v != null);
  const lo = Math.min(...known);
  const hi = Math.max(...known);
  return vals.map((v) => {
    if (v == null || !known.length) return 0.5;
    if (hi === lo) return 0.5;
    const x = (v - lo) / (hi - lo);
    return higherBetter ? x : 1 - x;
  });
};

export type Result = { l: Listing; score: number; reasons: Reason[]; pending: boolean };

export type Weights = { price: number; commute: number; area: number; space: number };
export const defaultWeights: Weights = { price: 0.3, commute: 0.35, area: 0.15, space: 0.2 };
const RANK_W = [0.4, 0.3, 0.2, 0.1];
export function weightsFromRank(rank: (keyof Weights)[] | undefined): Weights {
  if (!rank || rank.length === 0) return defaultWeights;
  const keys: (keyof Weights)[] = ["price", "commute", "area", "space"];
  const ranked = [...new Set(rank)].filter((k) => keys.includes(k)).slice(0, 4);
  const w = { price: 0, commute: 0, area: 0, space: 0 };
  ranked.forEach((k, i) => (w[k] = RANK_W[i] ?? 0));
  // Priorities the student did not rank share what is left equally, so ranking 1-3 still counts.
  const rest = keys.filter((k) => !ranked.includes(k));
  const left = 1 - ranked.reduce((a, k) => a + w[k], 0);
  rest.forEach((k) => (w[k] = left / rest.length));
  return w;
}

export function matches(
  list: Listing[],
  c: Criteria,
  get: (id: string) => Insights | undefined,
  wt: Weights = defaultWeights,
): Result[] {
  const pass = list.filter((l) => passes(l, c, get(l.id)));
  if (!pass.length) return [];
  const ins = pass.map((l) => get(l.id));
  const value = norm(pass.map((l) => c.budget[1] - l.price), true);
  const com = norm(ins.map((i) => campusMinutes(i, c.campus)), false);
  const walk = norm(
    ins.map((i) => {
      const v = [i?.metro, i?.gym, i?.supermarket].filter((x) => x).map((x) => x!.walkMin);
      return v.length ? v.reduce((a, b) => a + b, 0) / v.length : undefined;
    }),
    false,
  );
  const space = norm(pass.map((l) => (l.sizeM2 ? l.sizeM2 / l.price : undefined)), true);

  const raw = pass.map((_, i) => wt.price * value[i]! + wt.commute * com[i]! + wt.area * walk[i]! + wt.space * space[i]!);
  const lo = Math.min(...raw);
  const hi = Math.max(...raw);

  return pass.map((l, i) => {
    const s = hi === lo ? 90 : Math.round(55 + (43 * (raw[i]! - lo)) / (hi - lo));
    const info = ins[i];
    // candidate reasons with a "distinctiveness" strength
    const cands: { r: Reason; w: number }[] = [];
    const under = c.budget[1] - l.price;
    if (under > 0 && c.budget[1] < 4000) cands.push({ r: { k: "budget", under }, w: value[i]! });
    const t = info?.commute?.tower;
    const m = info?.commute?.molina;
    const pick: "tower" | "molina" | null =
      c.campus === "both" ? (t && m ? (t.minutes <= m.minutes ? "tower" : "molina") : t ? "tower" : m ? "molina" : null) : c.campus;
    const pc = pick === "tower" ? t : pick === "molina" ? m : null;
    if (pick && pc) cands.push({ r: { k: "commute", min: pc.minutes, campus: pick }, w: com[i]! + 0.05 });
    const best = (["metro", "gym", "supermarket"] as const)
      .map((w) => ({ w, v: info?.[w] }))
      .filter((x) => x.v && x.v.walkMin <= 10)
      .sort((a, b) => a.v!.walkMin - b.v!.walkMin)[0];
    if (best) cands.push({ r: { k: "nearby", what: best.w, min: best.v!.walkMin }, w: 1 - best.v!.walkMin / 12 });
    if (l.sizeM2) cands.push({ r: { k: "space", m2: l.sizeM2 }, w: space[i]! - 0.1 });
    const reasons = cands.sort((a, b) => b.w - a.w).slice(0, 2).map((x) => x.r);
    const pending = !info?.commute;
    return { l, score: s, reasons, pending };
  });
}

export type Relax = "type" | "budget" | "amenities" | "feel" | "rooms" | "near" | "commute";

export const relaxCriteria: Record<Relax, (c: Criteria) => Criteria> = {
  type: (c) => ({ ...c, type: "either" }),
  budget: (c) => ({ ...c, budget: [500, 4000] }),
  amenities: (c) => ({ ...c, amenities: [] }),
  feel: (c) => ({ ...c, feels: [] }),
  rooms: (c) => ({ ...c, bedrooms: [], baths: [] }),
  near: (c) => ({ ...c, near: [] }),
  commute: (c) => ({ ...c, maxCommute: MAX_COMMUTE }),
};

export function suggestRelax(list: Listing[], c: Criteria, get: (id: string) => Insights | undefined): Relax | null {
  let best: Relax | null = null;
  let bestN = list.filter((l) => passes(l, c, get(l.id))).length;
  for (const k of Object.keys(relaxCriteria) as Relax[]) {
    const v = relaxCriteria[k](c);
    const n = list.filter((l) => passes(l, v, get(l.id))).length;
    if (n > bestN) {
      bestN = n;
      best = k;
    }
  }
  return best;
}

/** Rank (1 = best match) of every passing home, by match score. */
export function ranksOf(r: { l: { id: string }; score: number }[]) {
  return new Map([...r].sort((a, b) => b.score - a.score).map((x, i) => [x.l.id, i + 1]));
}
