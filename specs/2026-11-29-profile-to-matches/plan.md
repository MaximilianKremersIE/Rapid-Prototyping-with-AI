---
name: plan-profile-to-matches
description: Plan and task groups for sub-feature 1, test first
sources: [requirements.md]
aliases: []
---

# Plan: sub-feature 1

Test first; one reviewed commit per group.

1. **Group 1: tests for C5, C6, C7** in `prototype/eval/match.eval.test.ts` (or a `filter.test.ts`). They must fail or pass for a stated reason before any code change.
2. **Group 2: fix only what a failing test shows.** Do not change scoring (that is sub-feature 2).
3. **Group 3: wire the empty state** in the search UI to show the relax hint. Needs the full app export (not in the repo yet).

Brief per group: `briefs/task-group-N.md` (TODO (team): create when the agent starts a group).
