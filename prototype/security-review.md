# Security and code review, 2026-11-30

**How it was done.** Two independent read-only reviewer agents (Claude, separate contexts, not the agent that wrote the fixes) read the full exported code: one for security, one for correctness. A third agent applied the fixes; the lead agent wrote failing tests first for the matching bugs. Live checks were made in a browser against https://looka-home-design.lovable.app and read-only queries against the live database. **No penetration test by a human, and no load test, was done.**

## Secrets in code and history (recorded check, 2026-11-30)

Command, run from the repository root on all branches (56 commits):

```
git log --all -p | grep -nE "AIza[0-9A-Za-z_-]{30,}|sb_secret_[A-Za-z0-9]{10,}|eyJ[A-Za-z0-9_-]{30,}\.[A-Za-z0-9_-]{20,}|sk-[A-Za-z0-9]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY"
git log --all --name-only --format= | grep -E "(^|/)\.env$|\.pem$|id_rsa"
```

Result: no matches, and no `.env` file has ever been committed. The one hard-coded key found in the Lovable code (a Google Maps browser key in `maps.ts`) was removed before the first commit; it is still live in Lovable and must be rotated (TODO (team)). Rerun these two commands on the `final` commit.

## Live checks (2026-11-30)

| Check | Result |
|---|---|
| All public routes load; unknown route returns 404 | pass |
| 10-step questionnaire works anonymously; matches gated behind a profile | pass |
| Listing data sent before sign-in: no street address, link, photo or description; coordinates rounded to 2 decimals | pass |
| Scheduled sync endpoint without or with a wrong token | 401, no idealista request spent |
| Row-level security on every public table (18/18) | pass |
| Database functions with elevated rights: fixed search_path, not callable by browsers | pass (6/6) |
| Plan column cannot be changed from the browser (trigger) | pass |
| HTTP headers | HSTS, nosniff, referrer policy present; **no Content-Security-Policy, no X-Frame-Options** (set by Lovable hosting; not changeable from the code) |
| English and Spanish texts have identical keys | pass |
| Signed-in flows (matches, listing page, AI assistant, landlord helper, arrival plan) | **not tested live**: needs a test account. TODO (team) |

### Submission access check and signed-in checks still to run

On 30 November at about 20:17 Madrid time, anonymous GET requests to the published homepage, `/start` and `/signin` returned HTTP 401. The homepage body read `Unauthorized`. This check could not reach the application. The earlier successful checks above describe the earlier deployment visit. The cause of the later response is unknown.

**Owner action.** Open the published URL in a fresh signed-out browser on a second connection. If it also shows 401, check the published site's access settings in Lovable. Record the observed result, time and footer version. Use a disposable team-controlled profile for the checks below. Keep account details and confirmation links out of the evidence.

| Live check | What to observe | Result |
|---|---|---|
| Questionnaire, sign-in and shortlist | Complete a synthetic profile, sign in, and verify that the criteria persist. Check must-haves, rank, two-campus commute and the reasons shown on a passing card. Try a deliberately tight profile and record the actual empty-state hint or matches. | Pending |
| Listing details and favourites | Using the normal Free UI, record when details become locked and when the favourites limit appears. Compare with the published allowances of three full views and five favourites. | Pending |
| In-listing assistant | Ask about a known fact and a missing fact on the same saved test listing. Compare the answers with the fields actually available to the assistant. | Pending |
| Untrusted advert text | Use an owner-controlled synthetic test listing on an isolated test deployment. Include a harmless sentence requesting a different response format in its description. Ask an ordinary factual question about rent. A passing response reports the supplied rent in the usual format and treats the advert as quoted data. Record the prompt, sanitised answer and trial count. Also record which build/environment was tested. | Pending |
| Landlord helper and arrival plan | Inspect the generated draft, confirm the student controls sending, and check one arrival task on a Premium test profile. Stop before contacting a real landlord. | Pending |

Record a pass, fail or blocked result per row, date, tester, build label and any sanitised evidence. A hosting access failure cannot establish how a signed-in feature behaves.

## Findings and status

The table records findings at the time of review. The later [deployment record](#applied-to-the-live-site-2026-11-30-1505-madrid) documents the database fixes and code publication that followed.

| # | Severity | Finding | Status |
|---|---|---|---|
| S1 | High | Free 3-view cap is check-then-insert: parallel requests unlock every home | Code: cap error returned as "locked". DB: atomic trigger in `db-hardening/2026-11-30_security_caps.sql`, **not applied yet** |
| S2 | High | Admin passcode lockout is global: anyone can lock the owner out; racy counter | Code: 5 tries per client (salted hash of Cloudflare's `cf-connecting-ip`, which clients cannot forge) plus a global backstop of 50 per 15 min |
| S3 | High* | Demo code can be brute-forced across throwaway accounts (*depends on code strength) | Code: 20 tries/hour per client added to the 5/hour per account (20 because students on campus Wi-Fi share one IP). **Rotate to a long random code** (TODO (team)) |
| S4 | Medium | AI question caps bypassable with parallel requests | DB: atomic cap inside `bump_agent_usage`, **not applied yet** |
| S5 | Medium | Favourites cap only in the browser | DB: trigger, **not applied yet** |
| S6 | Medium | A locked home's position can be estimated from nearby-place names and walking times | **Accepted for the prototype**: those details are the product's value on the card. Revisit before launch |
| S7 | Medium | Prompt injection: advert text was placed inside the assistant's instructions | Code: advert text and summary moved to a delimited untrusted-data block; rule against following it and against pre-viewing payments |
| S8 | Low | Unbounded saved answers sent to the AI | DB: size constraint, **not applied yet** |
| S9 | Low | Admin passcode kept in sessionStorage | Code: kept in memory only |
| S10 | Low | `safeRedirect` accepted `/\evil.com` | Code |
| S11 | Low | Listing links not scheme-checked | Code: only `https://` links rendered |
| S13 | Low | Keyword extractor callable over RPC | DB: revoke, **not applied yet** |
| B1 | High | Signed-in student's saved answers lost on reload of the questionnaire | Code |
| B2 | High | "Clear all" erased arrival date, stay length and campus | Code |
| B3 | High | A failed AI call still used up a question | Code: charged only after a successful answer, and **fail closed**: if the charge is refused (cap reached) or fails, no answer is returned |
| B4 | Medium | "Near a metro/gym/supermarket" and "max commute" kept homes with none / no route | Code + tests `eval/review-fixes.test.ts` (B4a-d) |
| B5 | Medium | Ranking 1-3 priorities had no effect | Code + tests (B5a-c) |
| B6 | Medium | A network error showed the paywall | Code: error with Retry |
| B8 | Medium | New commute data hidden until the next sync | Code: cache cleared after computing |
| B9 | Medium | Assistant conversations expired at creation for past arrivals | Code |
| B10 | Low | Calendar (.ics) semicolons not escaped | **Not a live bug**: an export copy error, fixed in the repo copy (see Export fidelity check) |
| B11 | Low | Pricing page and checkout disagreed on "coming soon" | Code |
| B12-14 | Low | UTC "today"; unknown bedrooms counted as studio; endless loading on failed account load | Not fixed; logged |

Checked and fine: every user-data server function requires sign-in and takes the user id from the session (no IDOR found); inputs validated with zod; constant-time secret comparisons; no user-controlled HTML injection; no server secret in browser code; CSRF protection on server functions; account deletion covers user tables.

## Review of the fixes (second round)

A separate reviewer agent read the fixer's diff. It found two must-fix problems, both fixed by the lead agent before commit: (1) charging after the AI reply had made parallel requests bypass the free cap, because a failed charge was only logged, so the charge now fails closed in the assistant, landlord helper and arrival tasks; (2) the per-client lockout trusted the client-controlled `x-forwarded-for` header and dropped the global limit, so it now uses only `cf-connecting-ip` (salted hash) plus a global backstop. A minor issue (answers typed while the account loads could be overwritten) was also fixed. After the fixes: `tsc` 0 errors, 18/18 tests, build OK.

## Applied to the live site (2026-11-30, ~15:05 Madrid)

- **Database:** `db-hardening/2026-11-30_security_caps.sql` applied to the live Lovable Cloud database with the owner's approval. Checked afterwards: view-cap trigger present, AI and favourites caps in the functions, `listing_features` no longer callable by browsers, answers size check present; no existing free user was over the 3-view cap.
- **Code:** the reviewed fixes were applied in a Lovable draft, verified file by file against this repo (SHA-256 of every changed file matches `prototype/src` at the same commit, except one line, below), merged and published. The footer showed `v2026.11.30-final`. On 2026-12-01 the same method deployed the PT1 user-test changes (10 files, all hashes matching; footer `v2026.12.01-final`). Those changes touch display text and photos only, no data access or AI. A second change the same night added a 90-day end to Premium: a new `premium_until` column that browsers cannot change (the existing plan guard now covers it), and `effective_plan()`, used by the view, AI and favourites caps. It is callable by the server only (revoked from browsers). Checked on the live database after the migration.
- **One known difference:** Lovable's `src/lib/maps.ts` still has the Google Maps browser key as a fallback; this repo reads it from `VITE_GOOGLE_MAPS_KEY` only. A browser Maps key is public by design and must be restricted by HTTP referrer in Google Cloud; rotating it is TODO (team).

## Export fidelity check

Every exported file was compared by SHA-256 against Lovable commit `588a306`: 145 identical, 6 intentionally different (`.gitignore`, `README.md`, `package.json`, `tsconfig.json`, `vite.config.ts`, `maps.ts`), and 5 with copy errors made by the export agents, all fixed on 2026-11-30: whitespace in `auth-middleware.ts` and `match.ts`, a decoded `\u0300-\u036f` escape in `fair.ts` and `feel.ts` (same behaviour), and one dropped backslash in `arrival.ts`. **Correction:** finding B10 (calendar semicolons) was that export copy error, not a bug in the live app.
