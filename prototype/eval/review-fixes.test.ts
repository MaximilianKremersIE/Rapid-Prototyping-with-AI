// Bugs found by the 2026-11-30 agent code review (specs/security-review-2026-11-30.md), written as
// failing tests first, then fixed in src/lib/match.ts.
import { describe, it, expect } from "vitest";
import { defaultCriteria, defaultWeights, matches, passes, weightsFromRank } from "@/lib/match";
import type { Listing } from "@/data/listings";
import type { Insights } from "@/lib/maps";

const home: Listing = { id: "H", type: "flat", address: "H", area: "Madrid", price: 900, sizeM2: 50, baths: 1, feel: "student", bedrooms: 1 };
const c = { ...defaultCriteria, type: "flat" as const };

describe("review fixes: hard requirements (R2/R3 of profile-to-matches)", () => {
  it("B4a: 'near a metro' excludes a home with no metro within reach (null)", () => {
    const ins: Insights = { metro: null, commute: { tower: { minutes: 20 }, molina: { minutes: 20 } } };
    expect(passes(home, { ...c, near: ["metro"] }, ins)).toBe(false);
  });
  it("B4b: 'near a metro' still keeps a home whose nearby data is not computed yet (undefined)", () => {
    expect(passes(home, { ...c, near: ["metro"] }, {})).toBe(true);
  });
  it("B4c: a max commute excludes a home where the commute was computed but no route was found", () => {
    const ins: Insights = { commute: { tower: null, molina: { minutes: 20 } } };
    expect(passes(home, { ...c, maxCommute: 30, campus: "tower" }, ins)).toBe(false);
  });
  it("B4d: a max commute keeps a home whose commute is not computed yet (pending)", () => {
    expect(passes(home, { ...c, maxCommute: 30, campus: "tower" }, {})).toBe(true);
  });
});

describe("review fixes: priorities (R1 of ranking-and-commute)", () => {
  it("B5a: ranking only one priority changes the weights", () => {
    const w = weightsFromRank(["price"]);
    expect(w.price).toBeGreaterThan(defaultWeights.price);
    expect(w.price + w.commute + w.area + w.space).toBeCloseTo(1, 5);
  });
  it("B5b: price-first with one priority makes the much cheaper home win", () => {
    const cheap = { ...home, id: "CHEAP", price: 700 };
    const near = { ...home, id: "NEAR", price: 1800 };
    const ins = new Map<string, Insights>([
      ["CHEAP", { commute: { tower: { minutes: 45 }, molina: { minutes: 45 } } }],
      ["NEAR", { commute: { tower: { minutes: 10 }, molina: { minutes: 10 } } }],
    ]);
    const res = matches([cheap, near], { ...c, budget: [500, 2000] }, (id) => ins.get(id), weightsFromRank(["price"])).sort(
      (a, b) => b.score - a.score,
    );
    expect(res[0]!.l.id).toBe("CHEAP");
  });
  it("B5c: four ranked priorities keep the 0.4/0.3/0.2/0.1 split", () => {
    expect(weightsFromRank(["commute", "price", "area", "space"])).toEqual({ commute: 0.4, price: 0.3, area: 0.2, space: 0.1 });
  });
});
