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
| 2 | Ranking, reasons and commute scoring | [specs/2026-11-29-ranking-and-commute/](2026-11-29-ranking-and-commute/) | Code exists (`matches()`); K1-K6 and U1-U3/N1-N2 passing (23 tests in the repo on 2026-12-01) |
| 3 (optional) | Agent explains the match or drafts first message | not specified | Exists in app, no spec or tests in repo |

Cards 1–3 are unrun. The [experiment cards](../evidence-log/experiment-card.md) give proposed deferrals, owner roles and conditions for restarting. Named owners need team confirmation.

**Export status (2026-11-30).** The full app is in `prototype/` (exported from Lovable commit `588a306`). At team-repo commit `5673857`, all 18 tests passed, TypeScript reported zero errors and the production build succeeded. Lovable publishes the live site.

## Current behaviour (live site, checked 2026-11-30; updated 2026-12-01)

- **Since 2026-12-01 (user test PT1, requirements R7-R8):** every result card and home page says whether utilities are included (only when the listing says so) or "not displayed: ask the landlord", and that the total monthly cost is not confirmed yet. Locked homes show a plain panel instead of a stock photo. Premium is one payment that lasts 90 days (decision 13; enforced in the app and the database; accounts unlocked earlier have no end date). Footer `v2026.12.01-final`.

- 10-step questionnaire (arrival date, campus, bedrooms, bathrooms, budget, neighbourhood feel, nearby places, amenities, commute, priorities) works for anonymous visitors; the budget step shows a live count of matching flats.
- After the questionnaire, a visitor must create a profile to see matches (gate works).
- Listing data sent before sign-in contains no street address, link, photo or description, and coordinates are rounded to 2 decimals (about 1 km), as designed.
- Database holds 600 whole flats (EUR 500-4,000); 30 at EUR 500-950.
- Not checked in this pass: signed-in flows (matches page, listing page, AI assistant, landlord helper, arrival project), because testing them needs a test account. TODO (team): run with a test account and record.

**Later submission check, 30 Nov at about 20:17 Madrid.** The published homepage, questionnaire and sign-in URL returned HTTP 401 to anonymous requests from the checking environment. A fresh-browser check by the Lovable owner and the signed-in flow checks are pending. Record the observed footer, test profile and results against the [live-check matrix](../prototype/security-review.md#submission-access-check-and-signed-in-checks-still-to-run).
