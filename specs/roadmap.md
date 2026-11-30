---
name: roadmap
description: Roadmap for the LookaHome build; critical feature split into sub-features with status
sources: [mission.md, tech-stack.md, ../evidence-log/experiment-card.md]
aliases: [roadmap]
---

# Roadmap

**Critical feature:** profile to ranked shortlist with commute to both campuses. Chosen because it sits on the core flow and can be scored against hand-labelled answers. Confirmed by the team 2026-11-30.

| # | Sub-feature | Spec | Status (2026-11-29) |
|---|---|---|---|
| 1 | Profile to hard-requirement filter | [specs/2026-11-29-profile-to-matches/](2026-11-29-profile-to-matches/) | Code exists (`passes()`); 7 tests passing (C1-C7) |
| 2 | Ranking, reasons and commute scoring | [specs/2026-11-29-ranking-and-commute/](2026-11-29-ranking-and-commute/) | Code exists (`matches()`); 11 tests passing (K1-K6, C1-C7) |
| 3 (optional) | Agent explains the match or drafts first message | not specified | Exists in app, no spec or tests in repo |

Experiments ([experiment-card.md](../evidence-log/experiment-card.md)): Cards 1-3 not run. Next move and owner: TODO (team).

**Export status (2026-11-30):** core logic and server-side agent/admin/account/arrival code are in `prototype/src/lib`; routes, UI, i18n, Supabase integration files and migrations are not yet.
