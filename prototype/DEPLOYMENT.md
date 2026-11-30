# Deployment: run and undo

**Honest status (2026-11-30).** The live site, https://looka-home-design.lovable.app, is built and published from **Lovable**, not from this repo. This repo holds the core logic, the server-side logic exported so far, the database migrations still to be exported, and the tests. The remaining UI, routes and language files are **not exported yet**, so a fresh clone runs the tests (`npm test`) but not the full app. Deploying from the repo is the goal in [roadmap.md](../specs/roadmap.md), not something that exists today. TODO (team): confirm whether the backend is Lovable Cloud or our own Supabase project; it decides where the repo version can be hosted.

## Run the tests (works today)

```
cd prototype
npm install
npm test
```

Expected: 3 test files, 11 tests pass. Tests use synthetic fixtures and make no network calls.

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
