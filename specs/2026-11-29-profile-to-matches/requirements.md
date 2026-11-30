---
name: requirements-profile-to-matches
description: Requirements for turning a student's profile into a hard-requirement filter over listings, with named cases including failures
sources: [../mission.md, ../../prototype/src/lib/match.ts, ../../evidence-log/personas/ai-persona-01.md]
aliases: [sub-feature 1]
---

# Sub-feature 1: profile to matches (hard-requirement filter)

Code under spec: `passes()`, `suggestRelax()`, `relaxCriteria` in `prototype/src/lib/match.ts`.

## Requirements

- R1. A home outside the student's budget range is excluded.
- R2. A home missing any required amenity (washer, AC, furnished, etc.) is excluded. An amenity not stated in the listing counts as not available (team decision, Oct 2026).
- R3. When a maximum commute is set (< 60 min), a home whose commute to the chosen campus is longer is excluded. "Both campuses" uses the longer of the two.
- R4. Bedroom and bathroom selections exclude homes that do not match ("4" and "3" mean 4+ and 3+).
- R5. When nothing passes, return an empty list and `suggestRelax()` names the single requirement whose removal gives the most results.
- R6. If commute is not computed yet for a home, it is not excluded for commute (shown as pending). HYPOTHESIS that this is the right default; see case C7. **Amended 2026-11-30 (review finding B4):** if the commute *was* computed but no route to the chosen campus exists, the home is excluded when a max commute is set.
- R7 (added 2026-11-30, finding B4). "Close to a metro/gym/supermarket" excludes homes where none was found within reach; homes whose nearby data is not computed yet stay in.

## Scenarios and named cases

| Case | Given | Expect |
|---|---|---|
| C1 budget-first | P1 in `eval/fixtures/profiles.fixture.ts` | all `mustExclude` homes absent |
| C2 amenity hard-filter | P2 (AC required) | homes without AC absent |
| C3 size filter | P3 (2-3 bed, 2 bath) | 1-bed and 1-bath homes absent |
| C4 **failure: nothing fits** | P4 (EUR 500-600 + washer) | empty list, no crash |
| C5 **failure: relax hint** | P4 criteria | `suggestRelax()` returns `budget` or `amenities`, not null |
| C6 boundary | price exactly at the budget edge | included |
| C7 pending commute | home with no commute data, maxCommute 30 | included, marked pending |

C4 is in `prototype/eval/match.eval.test.ts`; B4a-d (R6 amended, R7) are in `prototype/eval/review-fixes.test.ts`; C5-C7 are in `prototype/eval/filter.test.ts`, all passing (see [validation.md](validation.md)).

## Scope note

Whole flats only (rooms not brought back, decided 2026-11-30, [decisions.md](../../evidence-log/decisions.md) row 1b). P1-P4 test flats. Persona 01's budget mostly means rooms, so the empty-result path (C4, C5) is the experience many persona-01 students will see; user testing should check it.
