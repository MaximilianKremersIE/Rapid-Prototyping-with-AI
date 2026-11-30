import { describe, it, expect } from "vitest";
import { matches } from "@/lib/match";
import { FIXTURES } from "./fixtures/listings.fixture";
import { PROFILES } from "./fixtures/profiles.fixture";

const listings = FIXTURES.map((x) => x.l);
const insById = new Map(FIXTURES.map((x) => [x.l.id, x.ins]));
const get = (id: string) => insById.get(id);

describe("matching vs hand-labelled ground truth", () => {
  for (const p of PROFILES) {
    it(p.name, () => {
      const res = matches(listings, p.criteria, get).sort((a, b) => b.score - a.score);
      const ids = res.map((r) => r.l.id);
      for (const bad of p.mustExclude) expect(ids, `${bad} should be excluded`).not.toContain(bad);
      if (p.failureCase) {
        expect(ids).toHaveLength(0); // safe failure: empty result, no crash
        return;
      }
      const top3 = ids.slice(0, 3);
      const overlap = p.expectedTop3.filter((x) => top3.includes(x)).length;
      console.log(`${p.name}: top3=${top3.join(",")} expected=${p.expectedTop3.join(",")} overlap=${overlap}/3`);
      expect(overlap).toBeGreaterThanOrEqual(2);
    });
  }
});
