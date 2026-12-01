---
name: decisions
description: Log of team decisions for Phase 2 (primary user, code location, critical feature, agent setup); each row says who decided and on what evidence
sources: [../specs/mission.md, ../specs/tech-stack.md, personas/ai-persona-01.md]
aliases: [decision log]
---

# Decisions

Drafted with Claude on 2026-11-29 and put to the team on a yes/no page. On 2026-11-30 Francisco reported that no team member objected to any of the eight decisions, so the rows below are marked CONFIRMED. Individual votes were not recorded in the repo; the rooms question (1b) was not answered explicitly, so it stays OPEN.

| # | Decision | Status | Reason and evidence | Owner |
|---|---|---|---|---|
| 1 | Primary user is persona 01, Deadline Panic Settler | CONFIRMED 2026-11-30 | 5 of 6 documented interviews ([recruitment.md](recruitment.md)); persona 02 is n=1 | TODO (team) |
| 1b | Shared rooms are **not** brought back: the product stays whole flats only (EUR 500-4,000) | CONFIRMED 2026-11-30 (Francisco, for the team) | Keeps the scope that is built and tested. **Consequence:** persona 01 (budget about EUR 600-900) is only served where a whole flat fits that budget, which is rare in central Madrid. This narrows who the product serves today; it must be stated as a limit in the presentation and checked in user testing (does a persona-01 student find any match?). A full pivot to persona 02 was not decided | Francisco |
| 2 | Code lives in `prototype/`, copied from Lovable; secrets removed; merged by pull request with a teammate reviewing | CONFIRMED 2026-11-30 | Partial export on branch `feat/phase2-prototype`; hard-coded Maps key removed | Francisco |
| 3 | Critical feature: profile to ranked shortlist with commute | CONFIRMED 2026-11-30 | Core flow; scorable against labels ([roadmap.md](../specs/roadmap.md)) | TODO (team) |
| 4 | Agent setup: Claude Code lead, reviewer on each diff | CONFIRMED 2026-11-30 | See [tech-stack.md](../specs/tech-stack.md#agent-setup-how-this-repo-is-built) | TODO (team) |
| 5 | idealista official API replaced scraping | REPORTED by Francisco | Access obtained (free tier); partly answers the legal assumption about listing access, but terms for storing and showing data are still unchecked ([assumptions.md](assumptions.md)) | Francisco |
| 6 | Rotate the exposed keys (Google Maps key from the old code, admin passcode, demo code) before the final tag | CONFIRMED 2026-11-30; DONE? TODO (team): record date | Secrets were in the Lovable project and chat | Francisco |
| 7 | Run user testing with at least 3 IE international students who fit persona 01 | CONFIRMED 2026-11-30; 3 Round 1 sessions recorded (PT1-PT3). Only PT1 is near persona 01's budget (about €900–950 each when split); PT2 and PT3 are above it | Largest repo grading line; never invent sessions ([user-feedback.md](user-feedback.md)) | TODO (team): who brings students |
| 8 | A second person labels the ground-truth set independently | CONFIRMED 2026-11-30; not done yet | One labeller so far ([validation.md](../specs/2026-11-29-ranking-and-commute/validation.md)) | TODO (team): name |
| 9 | Apply the database hardening and publish the reviewed code fixes to the live site | DONE 2026-11-30 (Francisco approved; done by Claude through the Lovable connector) | Security review findings S1, S4, S5, S8, S13 and the code fixes ([security-review.md](../prototype/security-review.md)) | Francisco |
| 10 | Premium becomes a **one-time payment per search** (still €14 placeholder), not a monthly subscription | DONE 2026-12-01 (Francisco decided; deployed by Claude) | The value is tied to a deadline: a student needs help for one search window, until they sign. Untested with students ([pricing-and-metrics.md](pricing-and-metrics.md)) | Francisco |
| 11 | Show the utilities status on every home: "included" only when the listing says so, otherwise "not displayed: ask the landlord" and "total not confirmed" | DONE 2026-12-01; Round 2 retest pending | Participant PT1 could not tell the monthly cost without help ([user-feedback.md](user-feedback.md)). Live data, 2026-11-30: 6 of 600 flats say bills are included and none states a utilities amount, so an estimate would be invented | Francisco |
| 12 | No stand-in (stock) photos for locked homes; a plain panel instead | DONE 2026-12-01 | Locked homes showed Unsplash stock photos with a small "Illustrative photo" tag. They were not AI images, but a student could take them for the real flat. PT1 picked a "visual favourite" | Francisco |
| 13 | Premium lasts **90 days** from unlocking (still one payment, €14 placeholder); it does not renew | DONE 2026-12-01 (Francisco decided; built and deployed by Claude) | The copy promised "until you secure a home", but the app has no such step. 90 days gives a clear, checkable end. Enforced in the app and in the database (`prototype/drizzle/migrations/0011_premium_90_days.sql`, added by Lovable and mirrored here); accounts unlocked before this keep Premium with no end date | Francisco |
| 14 | Pets stay a strict filter: with "pets allowed" on, only flats whose listing says pets are allowed are shown | CONFIRMED 2026-12-01 (Francisco) | Hard requirements are never traded away. Live data, 2026-11-30: 19 of 600 flats confirm pets. Whether PT1 had the filter on is unknown | Francisco |
