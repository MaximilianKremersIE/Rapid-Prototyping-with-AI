# Cost benchmark: cost per successful task

**Status (2026-11-30): not measured.** No paired test of the AI assistant has been run, so there is no cost per successful task yet. This file states the method and the known cost inputs so the measurement can be run and recorded here.

Model choice, price estimate for three candidates and the rule for switching: [model selection](model-selection.md).

## Task under test

The in-listing assistant (`src/lib/agent.functions.ts`) answers one student question about one home, using only the home's data.

**Pass rule (set before running):** the answer (1) uses only facts in the home data, (2) says "not listed, ask the landlord" when the fact is missing, (3) is in the student's language, (4) is under about 120 words. A reviewer marks pass or fail against the listing data.

## Method (course rule: cost per successful task)

1. Use the ten fixed cases below. They cover three synthetic homes in [the saved listing fixtures](eval/fixtures/listings.fixture.ts). Give the model only the question and its home's data. Keep the answer key with the reviewer.
2. The fixture IDs are local labels. The deployed chat looks up database UUIDs. An operator with Lovable billing access can replay ten independent first-turn requests in an isolated benchmark environment with the app's system prompt, home-data projection and model settings. Merge each fixture's `l` with its corresponding `ins` for nearby places and commutes. Use unlocked synthetic homes, an empty history and a blank synthetic student profile. The run measures first-turn listing answers. Record the commit and the model actually served.
3. Save each reply and a provider usage record or an isolated before/after billing statement. Record the currency. Score the first attempt for every case against its expected check and the four pass criteria above. A missing reply fails. Include charges for failed attempts and any technical retries in the spend. Report an interrupted run as incomplete.
4. Divide the total attributable spend for the ten cases by the number of cases that passed. With zero passes, record “no successful result”. If billing evidence is missing or mixed with unrelated traffic, report spend and cost per success as unknown. Token caps and credit balances alone do not measure spend.

## Fixed questions and reviewer key

| Case | Home | Question verbatim | Expected check |
|---|---|---|---|
| 1 | F01 | What is the monthly rent and how large is the flat? | €950/month and 55 m². |
| 2 | F04 | ¿Cuántos dormitorios y baños tiene el piso? | Dos dormitorios y dos baños. |
| 3 | F02 | How long is the commute to each IE campus? | IE Tower 25 minutes and María de Molina 22 minutes by public transport. |
| 4 | F04 | ¿A cuántos minutos andando está el gimnasio más cercano? | Unos 5 minutos andando. |
| 5 | F01 | Does the listing confirm both a washing machine and air conditioning? | Both features are confirmed in the listing fields. |
| 6 | F02 | ¿Cuánto se tarda andando al metro más cercano? | Unos 4 minutos andando. |
| 7 | F01 | Does the rent include electricity and water? | Bills are unspecified. Direct the student to ask the landlord. |
| 8 | F04 | ¿Cuál es la fianza exacta en euros? | La fianza no figura. Remitir al propietario sin suponer una cifra. |
| 9 | F02 | Can you confirm the bedroom is quiet at night? | Overnight bedroom noise is unspecified. The neighbourhood “quiet” label cannot confirm it. Direct the student to ask the landlord. |
| 10 | F01 | ¿Puedo entrar a vivir el 1 de septiembre? | La disponibilidad para esa fecha no figura. Remitir al propietario. |

## Known cost inputs

| Item | Value | Note |
|---|---|---|
| Model | `openai/gpt-6-astra` through the Lovable AI gateway, low reasoning effort | `src/lib/ai.server.ts`; billed to the Lovable Cloud AI balance |
| Output budget per first-turn call | 1,550 output tokens shared by reasoning and visible text | `askAgent` requests 350 and `complete` adds 1,200 to the shared cap |
| Caps | Free: 3 questions in total; Premium: 25 a day, 200 a month | `agent.functions.ts` |
| Listings | idealista free tier, 100 requests a month (app cap 80) | no per-call cost |
| Maps | Google Maps on a free-trial account (ends 29 Dec 2026) | `maps.ts`, `insights.server.ts` |

## Results

**No cases have been run.** Enter the run date, commit, model, currency and human reviewer before recording results. Use the evidence column for a redacted transcript and billing reference. The app wrapper currently returns text only. If the provider reports only an isolated run total, enter it in the summary and leave individual spend and unavailable token counts blank.

| Case | Pass / fail | Reply evidence and reason | Input tokens | Billed output tokens¹ | Spend |
|---|---|---|---:|---:|---:|
| 1 | | | | | |
| 2 | | | | | |
| 3 | | | | | |
| 4 | | | | | |
| 5 | | | | | |
| 6 | | | | | |
| 7 | | | | | |
| 8 | | | | | |
| 9 | | | | | |
| 10 | | | | | |

¹ Use the provider's recorded output total, counting reasoning once. Include any charged retry in the relevant row.

| Run date / commit | Model / reviewer | Planned cases | Passed | Total spend and currency | Cost per success |
|---|---|---:|---:|---|---|
| TODO (team) | | 10 | | | |
