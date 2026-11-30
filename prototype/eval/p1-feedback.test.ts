// Round 1 user test (participant P1, not fixture profile P1; 30 Nov 2026, evidence-log/user-feedback.md): P1 could not tell the monthly
// cost without help (utilities unknown), and chose a "visual favourite" from a card photo.
// Requirements: specs/2026-11-29-ranking-and-commute/requirements.md R7 (cost line) and R8 (no stand-in photos).
import { describe, it, expect } from "vitest";
import { costOf } from "@/lib/cost";
import { photoSrc } from "@/lib/photo";
import type { Listing } from "@/data/listings";

const base: Listing = { id: "T1", type: "flat", address: "x", area: "Madrid", price: 1300, sizeM2: 60, baths: 1, feel: "quiet", bedrooms: 2 };

describe("Round 1 participant P1 fixes", () => {
  it("U1 (R7): rent is shown and utilities are 'not displayed' when the listing does not state them", () => {
    const c = costOf(base);
    expect(c.rent).toBe(1300);
    expect(c.utilities).toBe("unknown");
    expect(c.totalKnown).toBe(false);
  });
  it("U2 (R7): utilities 'included' only when the listing says so, and then the total is the rent", () => {
    const c = costOf({ ...base, features: { bills: { has: true, source: "description" } } });
    expect(c.utilities).toBe("included");
    expect(c.totalKnown).toBe(true);
    expect(c.total).toBe(1300);
  });
  it("U3 (R7): a listing with bills marked not found is still 'unknown', never 'included'", () => {
    expect(costOf({ ...base, features: { bills: { has: false, source: "none" } } }).utilities).toBe("unknown");
  });
  it("N1 (R8): a locked home with no real photo gets no stand-in photo", () => {
    expect(photoSrc(base)).toBeNull();
  });
  it("N2 (R8): a home with its real idealista photo uses that photo", () => {
    expect(photoSrc({ ...base, thumbnail: "https://img.idealista.com/x.jpg" })).toContain("img.idealista.com");
  });
});
