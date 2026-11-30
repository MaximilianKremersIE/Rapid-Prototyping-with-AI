# Architecture notes (from the Lovable project)

Carried over from the Lovable project's agent notes on 2026-11-29. They describe the full app; only part of it is in this repo so far (see `specs/roadmap.md`).

- `src/lib/store.ts` is the single client state: anonymous visitors persist to localStorage; signed-in users write through to profiles/favourites (RLS own-rows); answers/favourites migrate on first sign-in, never plan or views.
- Entitlements are server-decided: `profiles.plan/plan_source` cannot be changed by the authenticated role and change only through server functions (`src/lib/entitlements.functions.ts`). `listing_views` and `listings` are server-only, so the free cap and hidden listing data cannot be bypassed from the browser.
- Listings reach the browser only through `src/lib/listings.functions.ts`, projected by `src/lib/listings.server.ts` (card fields unless entitled) and cached per latest successful sync. Exact location, photos, URL and description are never sent for non-entitled homes.
- Events go to the `events` table only via server code; rate-limited secrets (admin passcode, demo code) use `auth_attempts` with constant-time comparison.
- Matches, listing pages, favourites, /profile and /plan live under `src/routes/_authenticated`; a profile is required before seeing matches.
- Fair-price and warning-sign verdicts are computed server-side (`src/lib/fair.ts`) from active listings.
- Neighbourhood feel rules live in `src/lib/feel.ts`.
- Listings come from the `listings` table, filled only by the idealista sync (`src/lib/idealista.server.ts`); `src/data/listings.ts` holds types and an illustrative-photo helper. Nothing user-facing may call idealista.
- idealista calls go through the `reserve_idealista_request` DB function (hard cap 80/month, 1.2 s spacing).
- The browser only ever sees `listings.public_id`; `property_code` stays server-side.
- Listing features are computed in the database by `listing_features()` / `refresh_listing_features()`.
- Neighbourhood data (nearest places via Overpass, transit commute via Google Routes) is computed server-side once per listing into `listing_insights` and sent with card data.
- The idealista sync searches whole flats only, one centre between the campuses, pages 1-6, upserting after each page.
