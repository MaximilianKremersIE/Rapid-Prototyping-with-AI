// Decision 13 (evidence-log/decisions.md, 2026-12-01): Premium is one payment for 90 days.
// premium_until null = unlocked before the limit existed (no expiry), so earlier demo accounts keep working.
import { describe, it, expect } from "vitest";
import { premiumActive, premiumUntil, PREMIUM_DAYS } from "@/lib/plan";

const now = Date.parse("2026-12-01T12:00:00Z");

describe("Premium lasts 90 days", () => {
  it("E1: unlocking gives exactly 90 days", () => {
    expect(PREMIUM_DAYS).toBe(90);
    expect(Date.parse(premiumUntil(now)) - now).toBe(90 * 86_400_000);
  });
  it("E2: premium before the end date, free after it", () => {
    expect(premiumActive({ plan: "premium", premium_until: premiumUntil(now) }, now + 89 * 86_400_000)).toBe(true);
    expect(premiumActive({ plan: "premium", premium_until: premiumUntil(now) }, now + 91 * 86_400_000)).toBe(false);
  });
  it("E3 failure: free plan or no profile is never premium; a missing end date (older unlock) still counts", () => {
    expect(premiumActive({ plan: "free", premium_until: premiumUntil(now) }, now)).toBe(false);
    expect(premiumActive(null, now)).toBe(false);
    expect(premiumActive({ plan: "premium", premium_until: null }, now)).toBe(true);
  });
});
