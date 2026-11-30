// DRAFT ground-truth set: 12 synthetic flats (NOT idealista data, so no API-terms issue).
// Labels (see profiles.fixture.ts) are a first pass by one labeller and MUST be reconciled
// by a second team member before they are cited as evidence (plan step 8).
import type { Listing } from "@/data/listings";
import type { Insights } from "@/lib/maps";

type Fx = { l: Listing; ins: Insights };
const f = (
  id: string, price: number, size: number, beds: number, baths: number, feel: Listing["feel"],
  tower: number, molina: number, metroWalk: number, gymWalk: number, marketWalk: number, washer: boolean, ac: boolean,
): Fx => ({
  l: {
    id, type: "flat", address: `fixture ${id}`, area: "Madrid", price, sizeM2: size, baths, feel, bedrooms: beds,
    features: { washer: { has: washer, source: "idealista" }, ac: { has: ac, source: "idealista" } },
  },
  ins: {
    commute: { tower: { minutes: tower }, molina: { minutes: molina } },
    metro: { name: "m", walkMin: metroWalk }, gym: { name: "g", walkMin: gymWalk }, supermarket: { name: "s", walkMin: marketWalk },
  },
});

export const FIXTURES: Fx[] = [
  f("F01", 950, 55, 1, 1, "student", 20, 25, 3, 6, 2, true, true),
  f("F02", 1100, 60, 2, 1, "quiet", 25, 22, 4, 8, 3, true, false),
  f("F03", 780, 45, 1, 1, "outer", 55, 50, 5, 10, 4, true, false),
  f("F04", 1400, 80, 2, 2, "upscale", 15, 18, 2, 5, 2, true, true),
  f("F05", 880, 50, 1, 1, "lively", 30, 28, 2, 4, 1, false, true),
  f("F06", 1250, 70, 2, 1, "quiet", 35, 30, 6, 9, 5, true, true),
  f("F07", 1900, 95, 3, 2, "upscale", 18, 20, 3, 7, 3, true, true),
  f("F08", 700, 40, 1, 1, "outer", 48, 52, 8, 14, 9, true, false),
  f("F09", 1050, 58, 2, 1, "student", 22, 40, 4, 6, 2, true, true),
  f("F10", 990, 52, 1, 1, "lively", 38, 34, 3, 5, 2, true, false),
  f("F11", 1300, 65, 2, 2, "student", 28, 26, 5, 8, 4, true, true),
  f("F12", 820, 48, 1, 1, "quiet", 42, 38, 7, 12, 6, true, true),
];
