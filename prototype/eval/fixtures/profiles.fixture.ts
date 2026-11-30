// Test profiles with HAND-LABELLED expectations (first pass by one labeller, to be reconciled).
// Expectations are written from the student's point of view, not by running the code.
import { defaultCriteria, type Criteria } from "@/lib/match";

export type Profile = {
  name: string;
  criteria: Criteria;
  /** Homes that must NOT appear (violate a hard requirement). */
  mustExclude: string[];
  /** Homes a reasonable student would put in their top 3 (any order). */
  expectedTop3: string[];
  failureCase?: boolean;
};

export const PROFILES: Profile[] = [
  {
    name: "P1 budget-first, washer required, <=40 min both campuses",
    criteria: { ...defaultCriteria, type: "flat", budget: [700, 1100], maxCommute: 40, amenities: ["washer"] },
    // F03 (55 min), F08 (48 min, 700 but outside 40 min), F12 (42 min), F05 (no washer),
    // F04/F07/F06 over budget or over commute.
    mustExclude: ["F03", "F08", "F12", "F05", "F04", "F07", "F06"],
    expectedTop3: ["F01", "F09", "F02"],
  },
  {
    name: "P2 close to campus, AC required, up to 1,500",
    criteria: { ...defaultCriteria, type: "flat", budget: [800, 1500], maxCommute: 30, amenities: ["ac"] },
    mustExclude: ["F02", "F03", "F08", "F10", "F12", "F07"],
    expectedTop3: ["F04", "F01", "F11"],
  },
  {
    name: "P3 two bedrooms, two baths, premium budget",
    criteria: { ...defaultCriteria, type: "flat", budget: [1200, 2500], bedrooms: [2, 3], baths: [2] },
    mustExclude: ["F01", "F02", "F03", "F05", "F06", "F08", "F09", "F10", "F12"],
    expectedTop3: ["F04", "F11", "F07"],
  },
  {
    name: "P4 FAILURE CASE: nothing fits (budget 500-600, washer)",
    criteria: { ...defaultCriteria, type: "flat", budget: [500, 600], amenities: ["washer"] },
    mustExclude: ["F01", "F02", "F03", "F04", "F05", "F06", "F07", "F08", "F09", "F10", "F11", "F12"],
    expectedTop3: [],
    failureCase: true,
  },
];
