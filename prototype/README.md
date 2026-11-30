---
name: prototype
description: Prototype v0 of the housing discovery platform, built in Lovable; live link and PDF export of the main screens
sources: [https://looka-home-design.lovable.app/, ../evidence-log/opportunity.md, ../evidence-log/assumptions.md]
aliases: [prototype v0, lovable prototype, websiteproto, lookahome]
---

# Prototype

## Prototype v0

- **Live prototype (LookaHome, built in Lovable):** https://looka-home-design.lovable.app/
- **PDF export:** `prototype-v0.pdf`

TODO (team): export the PDF from Lovable. Save screenshots of the main screens as one file, `prototype/prototype-v0.pdf`. The automated export could not run because this environment's network policy blocks `looka-home-design.lovable.app`.

## Code in this repo (added 2026-11-30)

- `src/lib/` and `src/data/`: matching (`match.ts`), fair price, neighbourhood feel, features, and the server-side agent, admin, account and arrival logic exported from Lovable. Since 2026-11-30 the **full app** is exported: routes, UI, language files, Supabase integration and the 11 database migrations. It type-checks, builds and passes the tests; it still needs the environment values in `.env.example` and a database to run.
- `eval/`: ground-truth fixtures and tests (`npm test`, 11 pass). See [specs/](../specs/roadmap.md).
- `DEPLOYMENT.md`: run, undo, secrets. `ARCHITECTURE.md`: notes carried over from Lovable.
