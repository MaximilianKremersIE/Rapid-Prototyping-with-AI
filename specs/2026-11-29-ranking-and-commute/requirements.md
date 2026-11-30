---
name: requirements-ranking-and-commute
description: Requirements for ranking passing homes, giving plain reasons, and scoring commute to both campuses
sources: [../mission.md, ../../prototype/src/lib/match.ts]
aliases: [sub-feature 2]
---

# Sub-feature 2: ranking, reasons and commute

Code under spec: `matches()`, `campusMinutes()`, `weightsFromRank()`, `ranksOf()` in `prototype/src/lib/match.ts`.

## Requirements

- R1. Passing homes are ranked by a weighted mix of price (cheaper than the top of the budget), commute, walking time to metro/gym/supermarket, and size per euro. Default weights: 0.30 / 0.35 / 0.15 / 0.20. The student may rank their priorities (weights 0.4/0.3/0.2/0.1). **Amended 2026-11-30 (finding B5):** if the student ranks only 1-3 priorities, the ranked ones get 0.4/0.3/0.2 in order and the unranked ones share the rest equally (before, a partial ranking was ignored).
- R2. The student sees a rank number (1 = best), not a percentage (team decision, Oct 2026).
- R3. Each result carries at most two reasons, chosen by how much that factor distinguishes the home from the others.
- R4. Missing data is neutral (0.5), never best or worst.
- R5. Same input, same ranking (deterministic).
- R6. For commute "both campuses", the longer commute is used, so a home 15 min from one and 50 from the other is not ranked as close.

## Named cases

| Case | Given | Expect |
|---|---|---|
| K1 | P3 | top 3 overlap the labelled top 3 by at least 2 |
| K2 | P1, P2 | top 3 overlap by at least 2 (currently 2/3 each) |
| K3 **failure** | all passing homes have identical data | no crash; scores equal; no invented difference |
| K4 **failure** | commute missing for all homes | ranking still returns; commute weight neutral |
| K5 | priorities ranked price first | cheapest passing home outranks the closest one when the price gap is large |
| K6 determinism | run twice | identical order |

K1-K2 are in `prototype/eval/match.eval.test.ts`; K3-K6 are in `prototype/eval/ranking.test.ts`, all passing.
