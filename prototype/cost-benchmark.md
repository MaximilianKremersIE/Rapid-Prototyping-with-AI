# Cost benchmark: cost per successful task

**Status (2026-11-30): not measured.** No paired test of the AI assistant has been run, so there is no cost per successful task yet. This file states the method and the known cost inputs so the measurement can be run and recorded here.

## Task under test

The in-listing assistant (`src/lib/agent.functions.ts`) answers one student question about one home, using only the home's data.

**Pass rule (set before running):** the answer (1) uses only facts in the home data, (2) says "not listed, ask the landlord" when the fact is missing, (3) is in the student's language, (4) is under about 120 words. A reviewer marks pass or fail against the listing data.

## Method (course rule: cost per successful task)

1. Write 10 questions against 2-3 saved listings: 6 answerable from data, 4 not answerable (bills, deposit, noise, availability).
2. Run all 10 with the current model; record tokens, cost and pass or fail.
3. Cost per successful task = total spend on all 10 / number that passed. If none pass, write "no successful result".
4. Optional: run the same 10 on a second model and compare.

## Known cost inputs

| Item | Value | Note |
|---|---|---|
| Model | `openai/gpt-6-astra` through the Lovable AI gateway, low reasoning effort | `src/lib/ai.server.ts`; billed to the Lovable Cloud AI balance |
| Output budget per call | 350 visible tokens + up to 1,200 reasoning | same file |
| Caps | Free: 3 questions in total; Premium: 25 a day, 200 a month | `agent.functions.ts` |
| Listings | idealista free tier, 100 requests a month (app cap 80) | no per-call cost |
| Maps | Google Maps on a free-trial account (ends 29 Dec 2026) | `maps.ts`, `insights.server.ts` |

## Results

| Run date | Model | Cases | Passed | Total spend | Cost per success |
|---|---|---|---|---|---|
| TODO (team) | | 10 | | | |
