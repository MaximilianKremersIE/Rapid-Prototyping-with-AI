// What a student can know about the monthly cost of a home (user test PT1, 30 Nov 2026).
// idealista gives the rent; utilities are only "included" when the listing says so. Otherwise
// their amount is not displayed and the total monthly cost cannot be confirmed yet.
import type { Listing } from "@/data/listings";

export type Cost = { rent: number; utilities: "included" | "unknown"; totalKnown: boolean; total: number | null };

export function costOf(l: Listing): Cost {
  const included = l.features?.bills?.has === true;
  return { rent: l.price, utilities: included ? "included" : "unknown", totalKnown: included, total: included ? l.price : null };
}
