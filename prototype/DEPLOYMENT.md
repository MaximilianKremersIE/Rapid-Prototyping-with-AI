# Deployment: run and undo

**Update 2026-11-30, 15:05:** the live site now runs the reviewed code from this repo (verified file by file; one difference in `maps.ts`, see `security-review.md`) and shows `v2026.11.30-final` in the footer. It is still built and published from Lovable, not from GitHub.

**Earlier status (2026-11-30).** The live site, https://looka-home-design.lovable.app, is built and published from **Lovable**, not from this repo. This repo holds the full app code exported from Lovable, the database migrations and the tests. Since 2026-11-30 the full app code is in the repo and builds (`npm run build`); running it needs the environment values listed in `.env.example` and access to the Lovable Cloud database, so the repo version is not deployed separately. Deploying from the repo is the goal in [roadmap.md](../specs/roadmap.md), not something that exists today. The backend is Lovable Cloud (checked 2026-11-30), so hosting the repo version elsewhere would need a database the team owns.

## Run the tests (works today)

```
cd prototype
npm install
npm test
```

Expected: 3 test files, 11 tests pass. Tests use synthetic fixtures and make no network calls.

Type-check and build: `npx tsc --noEmit` (0 errors) and `npm run build`.

## Publish the live site (Lovable)

1. Open the LookaHome project in Lovable (IE University workspace).
2. Press Publish / Update. The site at the URL above updates.
3. Check the home page and one search before telling anyone it is live.

## Undo

1. In Lovable open the project's version history and restore the last version that worked, then Publish again.
2. If a bad value was entered in the admin page or database, restore it from the Supabase dashboard. TODO (team): confirm who has access.
3. Keep a backup of the demo flow (screen recording or PDF) so a failed deploy does not stop the presentation. TODO (team): record it.

## Secrets

Keys are never in git. Names are in `prototype/.env.example`. Rotate any key that has appeared in chat, code or screenshots (see [decisions.md](../evidence-log/decisions.md), row 6).

## Limits

- idealista free tier: 100 requests a month; the database caps our use at 80. Do not run live syncs during demos; use saved data.
- The terms for storing and showing idealista data are not yet checked ([assumptions.md](../evidence-log/assumptions.md)).
