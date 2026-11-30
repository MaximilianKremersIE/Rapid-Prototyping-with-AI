import { getListings } from "./listings-source";
import type { AppDict } from "@/i18n/app";
import { defaultCriteria, type Criteria } from "./match";
import type { Answers } from "./store";
import { FILTER_FEATURES } from "./features";

export const defaultAnswers: Answers = { ...defaultCriteria, rank: [], notes: "", surprise: false, done: false };

export function criteriaOf(a: Answers | null): Criteria {
  if (!a) return defaultCriteria;
  const { rank: _r, notes: _n, surprise: _s, done: _d, ...c } = a;
  // Whole flats only now; older saved answers may still say "room".
  return { ...c, type: "either", amenities: (c.amenities ?? []).filter((x) => (FILTER_FEATURES as readonly string[]).includes(x)) };
}

const district = (area: string) => area.split(",").pop()!.trim();

function joinList(xs: string[], and: string) {
  if (xs.length <= 1) return xs.join("");
  return `${xs.slice(0, -1).join(", ")} ${and} ${xs[xs.length - 1]}`;
}

/** Live line under the budget slider, based on the real listings. */
export function budgetLine(budget: [number, number], _type: Criteria["type"], q: AppDict["q"]) {
  const inRange = getListings().filter((l) => l.price >= budget[0] && l.price <= budget[1]);
  if (!inRange.length) return q.budgetNone;
  const counts = new Map<string, number>();
  inRange.forEach((l) => counts.set(district(l.area), (counts.get(district(l.area)) ?? 0) + 1));
  const top = joinList(
    [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2).map((x) => x[0]),
    q.and,
  );
  return q.budgetFlats(inRange.length, top);
}

export type SumPart = { text: string; step: number };

/** Personal summary sentence, split into clickable parts that reopen the matching step. */
export function summaryParts(a: Answers, t: AppDict): SumPart[] {
  const s = t.sum;
  const parts: SumPart[] = [];
  parts.push({ text: s.flatBeds(a.bedrooms), step: 2 });
  parts.push({ text: a.campus === "both" ? s.nearBoth : s.near(t.q.campusOpts[a.campus]), step: 1 });
  if (a.budget[1] < 4000) parts.push({ text: s.under(a.budget[1]), step: 4 });
  if (a.feels.length) parts.push({ text: `${joinList(a.feels.map((f) => s.feels[f]), t.q.and)} ${s.neigh}`, step: 5 });
  if (a.near.length) parts.push({ text: s.close(a.near.map((n) => t.q.nearOpts[n].toLowerCase())), step: 6 });
  if (a.rank.length) parts.push({ text: s.rankedBy(s.rankWord[a.rank[0]!]), step: 8 });
  return parts;
}
