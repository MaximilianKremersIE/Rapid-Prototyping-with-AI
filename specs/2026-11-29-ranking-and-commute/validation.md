---
name: validation-ranking-and-commute
description: Validation of ranking against hand-labelled top 3 with current scores and the open disagreements
sources: [requirements.md, ../../prototype/eval/match.eval.test.ts]
aliases: []
---

# Validation: sub-feature 2

**Ground truth:** same fixtures as [sub-feature 1](../2026-11-29-profile-to-matches/validation.md). Same caveat: one labeller so far.

**Metric:** overlap between the algorithm's top 3 and the labelled top 3 (0-3), per profile. Proposed threshold: at least 2 of 3 on every profile.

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
