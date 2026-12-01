---
name: validation-ranking-and-commute
description: Validation of ranking against hand-labelled top 3 with current scores and the open disagreements
sources: [requirements.md, ../../prototype/eval/match.eval.test.ts]
aliases: []
---

# Validation: sub-feature 2

**Ground truth:** same fixtures as [sub-feature 1](../2026-11-29-profile-to-matches/validation.md). Same caveat: one labeller so far.

**Metric:** overlap between the algorithm's top 3 and the labelled top 3 (0–3). The proposed threshold is at least 2 of 3 separately for P1, P2 and P3. P4 is scored on returning an empty list.

**Result, 2026-11-29 (first run):**

| Profile | Algorithm top 3 | Labelled top 3 | Overlap |
|---|---|---|---|
| P1 | F01, F02, F10 | F01, F09, F02 | 2/3 |
| P2 | F01, F04, F05 | F04, F01, F11 | 2/3 |
| P3 | F04, F07, F11 | F04, F11, F07 | 3/3 |

**Reading:** the threshold is met, but with no margin. The labels were written before running the code. The two misses are not yet judged: they may be label errors, or weights that over-reward commute. Resolve with the second labeller, then rerun and log the change.

**Task group 2, 2026-11-30:** `prototype/eval/ranking.test.ts` adds K3-K6; all 4 pass (11/11 across the repo), tests written from the requirements before running.

**Review round, 2026-11-30:** reviewer agent found partial priority rankings had no effect (B5). Test B5a failed first; `weightsFromRank()` fixed; B5a-c pass. Ground-truth overlaps unchanged.

**Not yet covered:** the two label disagreements above (P1, P2); real listings; whether students agree with the ranking (that is user testing, [user-feedback.md](../../evidence-log/user-feedback.md)).

**Submission baseline, 30 Nov 2026, `5673857`.** The isolated fixture run reproduced P1 2/3, P2 2/3 and P3 3/3 against the existing single-reviewer labels. All 18 tests passed. The two human judgements remain open.

**User-test change, 2026-12-01 (R7, R8).** Round 1 participant PT1 (a real student) could not tell the monthly cost without a prompt and picked a "visual favourite" ([user-feedback.md](../../evidence-log/user-feedback.md)). Tests U1-U3 and N1-N2 were written from R7 and R8. Run against the code before the change (`b22b392`) they fail, because the cost and photo helpers do not exist (re-checked 2026-12-01). After the smallest change all 23 tests pass, `tsc` reports 0 errors and the build succeeds. Deployed to the live site on 2026-12-01 (Lovable commit `0b5c447`, footer `v2026.12.01-final`; all 10 changed files match this repo by SHA-256). Whether students now read the cost correctly is still open: the reported Round 2 retest did not ask anyone the monthly cost ([user-feedback.md](../../evidence-log/user-feedback.md)).

## Reconciling the two shortlists

**TODO (team).** Before the next run, date and confirm the proposed threshold of at least two of three homes in common for **each** of P1, P2 and P3. Give the reviewer only the [standalone worksheet](../../prototype/eval/fixtures/blind-review.txt) and save their dated response before showing either prior shortlist. P4 is the empty-result case in the [filter validation](../2026-11-29-profile-to-matches/validation.md).

After both human judgements are available, discuss the close calls in P1 and P2. For each, record which trade-off the reviewer made and whether the two labellers agree. P1 describes a budget-first student and P2 describes a student who values proximity. Neither fixture supplies an explicit ranking of priorities, so both runs use the default weights. Check whether each scenario expresses the intended preference before diagnosing a scoring error.

| Profile | Second reviewer's three IDs and rationale | Reconciled IDs or unresolved disagreement | Decision on label, profile, or ranking and reason |
|---|---|---|---|
| P1 | | | |
| P2 | | | |
| P3 | | | |

**TODO (team) after reconciliation.** Link the dated response and threshold decision. Update any agreed fixture labels. If the review supports a ranking change, amend the requirement and capture the failure in a test before editing the weights. Rerun the synthetic evaluation and record the date, evaluated commit, any local changes, and overlap for each profile alongside the original result.
