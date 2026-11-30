# Task group 2 (DONE 2026-11-30, 4/4 pass): tests for sub-feature 2 (cases K3-K6)

**Spec:** [specs/2026-11-29-ranking-and-commute/requirements.md](../specs/2026-11-29-ranking-and-commute/requirements.md)
**Code:** `prototype/src/lib/match.ts` (`matches()`, `weightsFromRank()`)
**Tests go in:** `prototype/eval/ranking.test.ts` (new)

## Do
1. Write tests for K3 (identical data: no crash, equal scores), K4 (commute missing everywhere: still ranks), K5 (price-first weights favour the cheapest passing home when the gap is large), K6 (same input twice gives the same order). Synthetic fixtures only.
2. Run `npm test`. Record pass/fail and why for each.
3. If a test fails because the code contradicts a requirement, make the smallest fix. If the requirement looks wrong, write the question in `validation.md` instead.

## Do not
Change default weights, touch the UI, or call any live API.

## Done when
K3-K6 each have a test, results are in `validation.md`, and one commit references `R4/K4`, `R5/K6` and so on.
