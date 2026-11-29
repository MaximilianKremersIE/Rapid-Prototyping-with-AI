---
name: validation-profile-to-matches
description: How sub-feature 1 is validated against hand-labelled ground truth, with current results
sources: [requirements.md, ../../prototype/eval/match.eval.test.ts]
aliases: []
---

# Validation: sub-feature 1

**Ground truth:** `prototype/eval/fixtures/` - 12 synthetic flats (not idealista data), 4 profiles with hand-labelled `mustExclude` and `expectedTop3`. **Status: first pass by one labeller. A second team member must label independently and reconcile before this counts as evidence** (TODO (team): name, date).

**Run:** `cd prototype && npm install && npm test`

**Result, 2026-11-29:** 4/4 pass. Every `mustExclude` home was excluded in P1-P3; P4 returned an empty list without error.

**Pass threshold (proposed):** 100% of `mustExclude` correct, because wrongly showing a home that breaks a must-have violates principle 3. Rerun after every change to `passes()`.

**Not yet covered:** C5, C6, C7; room listings; live data.
