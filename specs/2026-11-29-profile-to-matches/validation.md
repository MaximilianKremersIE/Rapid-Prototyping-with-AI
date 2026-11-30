---
name: validation-profile-to-matches
description: How sub-feature 1 is validated against hand-labelled ground truth, with current results
sources: [requirements.md, ../../prototype/eval/match.eval.test.ts]
aliases: []
---

# Validation: sub-feature 1

**Ground truth:** `prototype/eval/fixtures/` - 12 synthetic flats (not idealista data), 4 profiles with hand-labelled `mustExclude` and `expectedTop3`. **Status: first pass by one labeller. A second team member must label independently and reconcile before this counts as evidence** (TODO (team): name, date).

**Run:** `cd prototype && npm install && npm test`

**Result, 2026-11-30 (task group 1):** `prototype/eval/filter.test.ts` adds C5, C6 and C7; all 3 pass, as do the 4 original tests (7/7). The tests were written from the requirements before running.

**Earlier result, 2026-11-29:** 4/4 pass. Every `mustExclude` home was excluded in P1-P3; P4 returned an empty list without error.

**Pass threshold (proposed):** 100% of `mustExclude` correct, because wrongly showing a home that breaks a must-have violates principle 3. Rerun after every change to `passes()`.

**Review round, 2026-11-30:** an independent reviewer agent found that R6/R7 were not enforced for homes with no route or nothing nearby. Tests B4a-d were written first (2 failed), `passes()` was fixed, all pass (18/18 overall). Ground-truth overlaps unchanged (P1 2/3, P2 2/3, P3 3/3). Details: [security-review.md](../../prototype/security-review.md).

**Not yet covered:** live data; signed-in UI.

**Submission baseline, 30 Nov 2026, `5673857`.** The isolated four-file Vitest run passed 18/18, including every exclusion asserted against the first labeller's lists and the empty P4 case. This reproduces the earlier score. Independent labels and a run on the eventual `final` commit are pending.

## Independent review of the exclusions

**TODO (team).** Before the next evaluation run, date and confirm the proposed threshold of 100% of human-labelled must-exclude flats removed. Give the second team member only the [standalone worksheet](../../prototype/eval/fixtures/blind-review.txt). It includes all four profiles and all twelve flats. Keep the fixture labels, previous scores and this validation page with the coordinator until the reviewer has saved a dated response.

Compare the two lists of exclusions profile by profile. For each disagreement, record the flat ID, applicable must-have and reason for the final label. Preserve both sets of answers. Apply agreed corrections to `profiles.fixture.ts`, then run `npm test` from `prototype/`. Record the evaluated commit from `git rev-parse --short HEAD` and any uncommitted changes if applicable.

**Coordinator note for after the blind review.** Three flat/profile pairs illustrate a gap in the first exclusion labels. P1 omits F11 (€1,300 versus a €1,100 ceiling). P2 omits F06 (35 minutes to Tower) and F09 (40 minutes to Molina) despite a 30-minute cap for each campus. The passing baseline checks the labelled exclusions. Ask both reviewers to reconcile the full set before reporting exhaustive coverage.

| Independent reviewer and date | Threshold confirmed by and when | Link to saved response and reconciliation notes | Correctly excluded / labelled must-exclude per profile | P4 empty result? | Evaluated commit and run date |
|---|---|---|---|---|---|
| TODO (team) | | | | | |
