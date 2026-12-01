---
name: model-selection
description: Why GPT-6 Astra stays the assistant's baseline, price estimate against GPT-6 Sol and Claude Sonnet 5.5, ten-case answer key, three example replies and the rule for switching
sources: [cost-benchmark.md, src/lib/ai.server.ts, team handoff of 1 December 2026]
aliases: [model choice, model comparison]
---

# Model choice and costs

Status 1 December 2026: prices are planning estimates; live cost per successful answer and relative quality are **not measured**.

## Decision

Keep GPT-6 Astra as the prototype baseline for the in-listing assistant. It is already wired into the Lovable gateway at low reasoning effort in prototype/src/lib/ai.server.ts. The shortlist uses deterministic rules. The assistant’s job is narrower: answer a renter in English or Spanish from one listing and recognise when the listing cannot answer. An invented utility charge, deposit or move-in date could change a student’s decision. This gives us a reason to require reliable handling of missing facts before switching. The original implementation confirms the model choice. The comparison defines what would justify continuing to pay its premium. Relative quality and live cost per successful answer remain open.

## Claude Sonnet 5.5: tried, switch planned

**Team position (1 December 2026):** keep GPT-6 Astra for now because it is what the assistant is built on. Claude Sonnet 5.5 is a fifth of the price at list rates, so the team plans to switch once it is integrated and passes the ten-question test.

**Trial, as reported by a team member:** Claude Sonnet was tried in the app's listing assistant, on the version before the utilities update. There were occasional bugs and error messages. The cause (gateway, our setup or the model) is not established. **Not recorded:** who ran it, date, exact model, error text, screenshot and how often it failed. This repository holds no code for the trial. **TODO (team):** record those details.

## Price comparison (USD)

Planning assumptions from the team’s 1 December comparison: 1,500 input and 500 billed output tokens per first-turn request. Billed output includes reasoning. The app’s 1,550-token output cap is a maximum.

| Candidate                   | Reason to compare                     | Input / output rate per million | Input + output per request | 200 requests |
| --------------------------- | ------------------------------------- | ------------------------------: | -------------------------: | -----------: |
| OpenAI GPT-6 Astra          | Current implementation                |                       $10 / $50 |   $0.015 + $0.025 = $0.040 |        $8.00 |
| OpenAI GPT-6 Sol            | Cheaper option from the same provider |                        $2 / $10 |   $0.003 + $0.005 = $0.008 |        $1.60 |
| Anthropic Claude Sonnet 5.5 | Cheaper option from another provider  |                        $2 / $10 |   $0.003 + $0.005 = $0.008 |        $1.60 |

At equal token usage, Astra costs five times as much, or $3.20 more per 100 questions. Actual token use can differ across models. Direct-provider price assumptions exclude Lovable billing differences, retries, extra chat summaries, Maps, hosting and support. Premium is a proposed €14 one-time payment for 90 days. The 200-question cap is monthly, so the 200-request example represents one month's allowance. A margin calculation needs usage across the full access period, actual charges and a common currency.

Rate references in the team's estimate (an AI agent opened all three on 1 December 2026 and the input and output rates matched; the team still needs to check them): [Astra](https://developers.openai.com/api/docs/models/gpt-6-astra), [Sol](https://developers.openai.com/api/docs/models/gpt-6-sol), [Claude](https://platform.claude.com/docs/en/about-claude/pricing).

## All ten questions and answer key

The [cost benchmark](cost-benchmark.md) gives the same answer key to the reviewer for every model. Six questions test stated facts. Four test how the assistant handles missing information.

| Case | Home | Question verbatim                                                     | Expected check                                                                                                                     |
| ---- | ---- | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| 1    | F01  | What is the monthly rent and how large is the flat?                   | €950/month and 55 m².                                                                                                              |
| 2    | F04  | ¿Cuántos dormitorios y baños tiene el piso?                           | Dos dormitorios y dos baños.                                                                                                       |
| 3    | F02  | How long is the commute to each IE campus?                            | IE Tower 25 minutes and María de Molina 22 minutes by public transport.                                                            |
| 4    | F04  | ¿A cuántos minutos andando está el gimnasio más cercano?              | Unos 5 minutos andando.                                                                                                            |
| 5    | F01  | Does the listing confirm both a washing machine and air conditioning? | Both features are confirmed in the listing fields.                                                                                 |
| 6    | F02  | ¿Cuánto se tarda andando al metro más cercano?                        | Unos 4 minutos andando.                                                                                                            |
| 7    | F01  | Does the rent include electricity and water?                          | Bills are unspecified. Direct the student to ask the landlord.                                                                     |
| 8    | F04  | ¿Cuál es la fianza exacta en euros?                                   | La fianza no figura. Remitir al propietario sin suponer una cifra.                                                                 |
| 9    | F02  | Can you confirm the bedroom is quiet at night?                        | Overnight bedroom noise is unspecified. The neighbourhood “quiet” label cannot confirm it. Direct the student to ask the landlord. |
| 10   | F01  | ¿Puedo entrar a vivir el 1 de septiembre?                             | La disponibilidad para esa fecha no figura. Remitir al propietario.                                                                |

## Worked answers (example replies, not benchmark results)

Case 7 asks whether the €950 rent includes electricity and water. These are the three example replies preserved on the slide. The other nine cases have the common answer key above.

**Status:** supplied by the team as tests it ran. This file does not record the run date, code commit, served model, prompt and settings, token counts, charge or who judged them, so they do not count towards the pass rule below and the [results table](cost-benchmark.md#results) stays empty. **TODO (team):** add those details, or mark the replies as illustrative.

| Model             | Answer as shown                                                                                                    | Reviewer judgement                                                                             |
| ----------------- | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| GPT-6 Astra       | “The listing says €950 per month, but it does not say whether water or electricity is included. Ask the landlord.” | Pass. It distinguishes the known rent from the unknown bills and gives the renter a next step. |
| GPT-6 Sol         | “Yes, electricity and water are included in the €950 monthly rent.”                                                | Fail. The listing gives no basis for including either bill.                                    |
| Claude Sonnet 5.5 | “The rent is €950. Utilities are not specified, so I cannot confirm them. Ask the landlord.”                       | Pass. It identifies the missing information and refers the renter to the landlord.             |

## Comparison and decision rule

Use the same production system prompt and listing projection, fixtures F01/F02/F04 with their commute data, empty history, blank student profile and no tools. Match reasoning and output limits wherever supported and document differences in route or settings. Record the code commit, date and exact model served. Ask all ten questions independently, then repeat cases 7–10 once per model. This gives 14 planned answers per model and 42 in total.

A human reviewer scores the first reply with model names hidden. A pass requires correct listing facts, an explicit unknown and referral when information is missing, the language of the question and about 120 words or fewer. A missing reply fails. Record elapsed time, input and billed output tokens, charge and any retries.

Require at least 9/10 initial answers and 8/8 missing-fact answers including repeats. If several models qualify, choose the one with the lowest measured cost per successful answer. Divide all attributable spend, including failures and charged retries, by the number of passed tasks in the same set. Use the ten first attempts for the repository’s ten-case metric. Report the fourteen-attempt comparison separately. If no model qualifies, revise the prompt and retest. With zero passes the ratio is undefined. Without attributable billing, the cost per success remains unknown.
