# Task group 1 (DONE 2026-11-30, 3/3 pass): tests for sub-feature 1 (cases C5, C6, C7)

**Spec:** [specs/2026-11-29-profile-to-matches/requirements.md](../specs/2026-11-29-profile-to-matches/requirements.md)
**Code:** `prototype/src/lib/match.ts`
**Tests go in:** `prototype/eval/filter.test.ts` (new)

## Do

1. Write three tests, using only synthetic fixtures:
   - **C5**: with the criteria of profile P4, `suggestRelax()` returns a non-null value (`budget` or `amenities`).
   - **C6**: a home priced exactly at the budget edge is included.
   - **C7**: a home with no commute data and `maxCommute` 30 is included (not excluded) and its result has `pending: true`.
2. Run `npm test` from `prototype/`. For each test, record whether it passes or fails and why.
3. If a test fails because the code contradicts a requirement, fix the smallest thing in `match.ts`. If the requirement looks wrong, do not change the code; write the question in `specs/2026-11-29-profile-to-matches/validation.md`.

## Do not

Change scoring weights, touch other files, or call any live API.

## Done when

All three cases have a test, results are written in `validation.md`, and one commit references `R5/C5`, `R1/C6`, `R6/C7`.
