// Task group 1 (briefs/task-group-1.md): cases C5, C6, C7 of specs/2026-11-29-profile-to-matches.
import { describe, it, expect } from "vitest";
import { defaultCriteria, matches, passes, suggestRelax } from "@/lib/match";
import type { Listing } from "@/data/listings";
import type { Insights } from "@/lib/maps";
import { FIXTURES } from "./fixtures/listings.fixture";
import { PROFILES } from "./fixtures/profiles.fixture";

const listings = FIXTURES.map((x) => x.l);
const insById = new Map(FIXTURES.map((x) => [x.l.id, x.ins]));
const get = (id: string) => insById.get(id);

describe("sub-feature 1: hard-requirement filter", () => {
  it("C5 (R5): when nothing fits, suggestRelax names a requirement to relax", () => {
    const p4 = PROFILES.find((p) => p.failureCase)!;
    expect(matches(listings, p4.criteria, get)).toHaveLength(0);
    const hint = suggestRelax(listings, p4.criteria, get);
    expect(hint).not.toBeNull();
    expect(["budget", "amenities"]).toContain(hint);
  });

  it("C6 (R1): a home priced exactly at either budget edge is included", () => {
    const f02 = listings.find((l) => l.id === "F02")!; // price 1100
    const f08 = listings.find((l) => l.id === "F08")!; // price 700
    const c = { ...defaultCriteria, type: "flat" as const, budget: [700, 1100] as [number, number] };
    expect(passes(f02, c, get("F02"))).toBe(true);
    expect(passes(f08, c, get("F08"))).toBe(true);
    expect(passes({ ...f02, price: 1101 } as Listing, c, get("F02"))).toBe(false);
  });

  it("C7 (R6): a home with no commute data is not excluded and is marked pending", () => {
    const noCommute: Listing = {
      id: "X1", type: "flat", address: "fixture X1", area: "Madrid", price: 900, sizeM2: 50, baths: 1,
      feel: "student", bedrooms: 1,
    };
    const ins: Insights = { metro: { name: "m", walkMin: 3 } }; // no commute computed yet
    const c = { ...defaultCriteria, type: "flat" as const, maxCommute: 30 };
    expect(passes(noCommute, c, ins)).toBe(true);
    const res = matches([noCommute], c, () => ins);
    expect(res).toHaveLength(1);
    expect(res[0]!.pending).toBe(true);
  });
});
