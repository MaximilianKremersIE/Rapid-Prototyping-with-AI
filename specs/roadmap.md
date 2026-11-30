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

**Export status (2026-11-30):** the full app is in `prototype/` (exported from Lovable commit `588a306`). `tsc` passes with 0 errors, `vite build` succeeds, 11 tests pass. The live site is still published from Lovable.

## Current behaviour (live site, checked 2026-11-30)

- 10-step questionnaire (arrival date, campus, bedrooms, bathrooms, budget, neighbourhood feel, nearby places, amenities, commute, priorities) works for anonymous visitors; the budget step shows a live count of matching flats.
- After the questionnaire, a visitor must create a profile to see matches (gate works).
- Listing data sent before sign-in contains no street address, link, photo or description, and coordinates are rounded to 2 decimals (about 1 km), as designed.
- Database holds 600 whole flats (EUR 500-4,000); 30 at EUR 500-950.
- Not checked in this pass: signed-in flows (matches page, listing page, AI assistant, landlord helper, arrival project), because testing them needs a test account. TODO (team): run with a test account and record.
