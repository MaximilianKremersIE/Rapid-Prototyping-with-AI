// Task group 2 (briefs/task-group-2.md): cases K3-K6 of specs/2026-11-29-ranking-and-commute.
import { describe, it, expect } from "vitest";
import { defaultCriteria, matches, weightsFromRank } from "@/lib/match";
import type { Listing } from "@/data/listings";
import type { Insights } from "@/lib/maps";

const mk = (id: string, price: number, size = 50): Listing => ({
  id, type: "flat", address: id, area: "Madrid", price, sizeM2: size, baths: 1, feel: "student", bedrooms: 1,
});
const crit = { ...defaultCriteria, type: "flat" as const, budget: [500, 2000] as [number, number] };

describe("sub-feature 2: ranking", () => {
  it("K3: identical homes give equal scores and no crash", () => {
    const l = [mk("A", 900), mk("B", 900)];
    const ins: Insights = { commute: { tower: { minutes: 20 }, molina: { minutes: 20 } }, metro: { name: "m", walkMin: 3 } };
    const res = matches(l, crit, () => ins);
    expect(res).toHaveLength(2);
    expect(res[0]!.score).toBe(res[1]!.score);
  });

  it("K4: commute missing everywhere still ranks; commute is neutral", () => {
    const l = [mk("A", 800), mk("B", 1500)];
    const res = matches(l, crit, () => ({})).sort((a, b) => b.score - a.score);
    expect(res).toHaveLength(2);
    expect(res.every((r) => r.pending)).toBe(true);
    expect(res[0]!.l.id).toBe("A"); // cheaper wins when nothing else differs
  });

  it("K5: price-first priorities favour the much cheaper home over the closer one", () => {
    const cheapFar = mk("CHEAP", 700);
    const dearNear = mk("NEAR", 1800);
    const ins = new Map<string, Insights>([
      ["CHEAP", { commute: { tower: { minutes: 40 }, molina: { minutes: 40 } } }],
      ["NEAR", { commute: { tower: { minutes: 10 }, molina: { minutes: 10 } } }],
    ]);
    const w = weightsFromRank(["price", "commute", "area", "space"]);
    const res = matches([cheapFar, dearNear], crit, (id) => ins.get(id), w).sort((a, b) => b.score - a.score);
    expect(res[0]!.l.id).toBe("CHEAP");
  });

  it("K6: same input twice gives the same order", () => {
    const l = [mk("A", 900), mk("B", 1100, 60), mk("C", 700, 40)];
    const ins: Insights = { commute: { tower: { minutes: 25 }, molina: { minutes: 30 } } };
    const a = matches(l, crit, () => ins).map((r) => `${r.l.id}:${r.score}`);
    const b = matches(l, crit, () => ins).map((r) => `${r.l.id}:${r.score}`);
    expect(a).toEqual(b);
  });
});
