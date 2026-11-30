# Deployment: run and undo

**Update 2026-12-01, 00:45:** the live site runs Lovable commit `3c7df56` (90-day Premium, with database migration 0011 applied first and checked; 10 changed files verified by SHA-256). Earlier the same night, 00:17: branch `feat/p1-feedback` (Lovable commit `0b5c447`) and the footer shows `v2026.12.01-final` (checked signed out on /pricing). All 10 changed files were verified by SHA-256 against `prototype/src` before the draft was accepted. To undo the code, restore an earlier Lovable commit (`0b5c447`, or `db80230` for the 30 Nov version) and republish. Migration 0011 can stay: with `premium_until` empty, the database treats Premium exactly as before.

**Update 2026-11-30, 15:05:** the live site now runs the reviewed code from this repo (verified file by file; one difference in `maps.ts`, see `security-review.md`) and shows `v2026.11.30-final` in the footer. It is still built and published from Lovable, not from GitHub.

**Earlier status (2026-11-30).** The live site, https://looka-home-design.lovable.app, is built and published from **Lovable**, not from this repo. This repo holds the full app code exported from Lovable, the database migrations and the tests. Since 2026-11-30 the full app code is in the repo and builds (`npm run build`); running it needs the environment values listed in `.env.example` and access to the Lovable Cloud database, so the repo version is not deployed separately. Deploying from the repo is the goal in [roadmap.md](../specs/roadmap.md), not something that exists today. The backend is Lovable Cloud (checked 2026-11-30), so hosting the repo version elsewhere would need a database the team owns.

## Run the tests (works today)

```
cd prototype
npm install
npm test
```

On 30 Nov the merged app at `5673857` passed 18 tests in four files on Node 26.5.0 and npm 11.17.0. Tests use synthetic fixtures and make no network calls.

Type-check and build with `npx tsc --noEmit` and `npm run build`. For a build-only check supply placeholder values for `VITE_SUPABASE_URL` (a valid URL) and `VITE_SUPABASE_PUBLISHABLE_KEY` through the process environment. The isolated check at `5673857` produced zero TypeScript errors and a Nitro production build.

## Publish the live site (Lovable)

1. Open the LookaHome project in Lovable (IE University workspace). If the app changed, apply the reviewed, locally tested diff to a draft and run the type check there.
2. Compare the draft's changed files with the repo by SHA-256. Account for the [documented Maps configuration difference](security-review.md#applied-to-the-live-site-2026-11-30-1505-madrid). Once the owner approves the draft, publish the update.
3. Check the home page in a signed-out browser, note the footer version and run one search with a test profile before announcing the deployment.

## Undo

1. In Lovable open the project's version history and restore the last version that worked, then Publish again.
2. For a database or admin-data change, the Lovable Cloud project owner should identify the affected records and verify a recovery point before restoring them with the project's database tools. Record the change and recovery in the security review.
3. Keep the [38-second recording](backup/demo-backup.mp4) or the [interactive offline demo](backup/demo-backup.html) on the presenting computer. Both show synthetic fixture results and the budget relaxation. Confirm the live deployment separately using the [access checks](security-review.md#submission-access-check-and-signed-in-checks-still-to-run).

## Secrets

Keys are never in git. Names are in `prototype/.env.example`. Rotate any key that has appeared in chat, code or screenshots (see [decisions.md](../evidence-log/decisions.md), row 6).

## Limits

- idealista free tier: 100 requests a month; the database caps our use at 80. Do not run live syncs during demos; use saved data.
- The terms for storing and showing idealista data are not yet checked ([assumptions.md](../evidence-log/assumptions.md)).
