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
