---
name: pricing-and-metrics
description: LookaHome pricing as built (Free / Premium EUR 14, one payment for 90 days since 2026-12-01), why it might fit, and the metrics we would track; all pricing and fit claims are UNTESTED
sources: [https://looka-home-design.lovable.app/pricing (read 2026-11-30; one-time change deployed 2026-12-01), user-feedback.md, personas/ai-persona-01.md, personas/ai-persona-02.md, experiment-card.md, decisions.md]
aliases: [pricing, metrics, business model]
---

# Pricing and metrics

Labels as in [assumptions.md](assumptions.md#evidence-status-labels). **No student has been asked to pay and no price has been tested.** Update 2026-12-01: two test participants (PT2, PT3) each picked EUR 14 from four listed one-off prices. A stated preference with leading framing, not a payment or a price test ([user feedback](user-feedback.md#round-1)).

## Pricing as built (live site, updated 2026-12-01)

**Changed on 2026-12-01: Premium is a one-time payment, not a subscription** ([decision 10](decisions.md)). Reason: the value is tied to a deadline. A student needs Premium for one intense search window (from first look to signing), not month after month. Premium lasts 90 days from unlocking and does not renew ([decision 13](decisions.md)). The amount stays EUR 14 as a placeholder (Francisco, 2026-12-01). Neither the model, the 90 days nor the amount has been tested with students.

| | Free | Premium (EUR 14, one payment, 90 days) |
|---|---|---|
| Questionnaire and ranked matches | all | all |
| Home detail views (address, photos, link, description) | 3 | unlimited |
| Favourites | 5 | unlimited |
| Ask the AI about a home | 3 questions in total | 25 a day, 200 a month |
| Landlord message helper (drafts only; the student sends) | shares the 3 questions | shares the daily limit |

The site labels this "prototype pricing for research purposes". Users cannot upgrade themselves; a demo code unlocks Premium for demos ([ARCHITECTURE.md](../prototype/ARCHITECTURE.md)).

## Why this price might fit (HYPOTHESIS, untested)

- Students pay no agency fee by law in many rentals (Ley 12/2023, pending legal review), so a small fee is the only student-side revenue left.
- One payment fits the job better than a subscription: the search ends when the student signs, and a monthly charge would bill students after the job is done or push them to cancel mid-search. HYPOTHESIS, untested.
- The free tier gives the whole ranked shortlist, so the core promise is testable without payment; Premium charges for the moment of decision (details, questions, landlord messages).
- EUR 14 was picked as a placeholder, not from evidence. Persona 02 (n=1) is the likeliest payer; persona 01 is price-sensitive.

## Fit with the current scope (observed)

**Measured inventory snapshot.** On 2026-11-30 the live questionnaire reported **600 whole flats** at EUR 500–4,000 and **30** at EUR 500–950 (5%). The 30 flats clear a price screen only. [Whole-flat scope decision, row 1b](decisions.md)

**HYPOTHESIS.** Students in persona 01, whose budget is about EUR 600–900, may see few or no matches once their other requirements apply. The snapshot leaves both student-level match coverage and willingness to pay unmeasured.

## What price would cover costs?

**HYPOTHESIS for operating costs.** A break-even price in euros still needs billing and usage evidence. Use the same month and currency for these inputs.

| Input | Unit | How to obtain it |
|---|---|---|
| B | € per month | All AI charges for paid and free users, plus incremental hosting, Maps and support costs assigned to this service. Include charged failures and multi-turn summaries. |
| N | new paying students in that month | One-time Premium purchases, or an explicitly labelled scenario. The prototype has no checkout. |
| f | € per payment | Fixed collection fee per one-time payment. |
| r | fraction of the price | Percentage collection fees, expressed as a decimal below 1. |

With one payment per student and prices stated before tax, the **break-even floor** is **(B / N + f) / (1 − r)** in € per paying student, for N greater than zero, where B must cover everything those students use during their 90 days of Premium. At the €14 price, the cost allowance per paying student is at most €14 × (1 − r) − f, for the full 90 days, not per month. Record any omitted overhead before using this as a business-wide floor. With no paying students or measured operating spend, the current numerical floor is unknown.

For the AI line in a scenario, multiply successful first-turn questions per month by the measured € per successful first-turn answer. Budget separately for message drafts, summaries and other usage outside that benchmark. The deterministic shortlist uses no model calls. [Benchmark and scoring sheet](../prototype/cost-benchmark.md)

### Desk estimate, 1 December 2026 (not a measurement)

At OpenAI list prices and assumed token counts, one answer costs about USD 0.02 to 0.10, and EUR 14 less VAT and card fee covers about 125 to 500 answers. The monthly cap allows 600 over three months. Gateway rate and real usage are unknown. Assumptions and sources: [desk research](../supporting/research/desk-research-2026-12-01.md#1-ai-cost-list-price-estimate-the-benchmark-is-still-not-run).

## Presentation metric and three guardrails

These are **proposed targets**. The signing outcome uses Card 2's 5–10-person pilot. The guardrails can be observed in the initial usability round with at least three participants. Report counts alongside percentages.

| Role | Measure and denominator | Proposed target | Evidence today / collection method |
|---|---|---|---|
| Main outcome | Pilot students who confirm signing a home meeting every original must-have at least 21 days before arrival ÷ all enrolled pilot students | ≥60%, from Card 2 | Unmeasured. Use intake, arrival and signing dates. Report missing follow-up separately and keep those students in the denominator. [Concierge pilot](experiment-card.md#card-2-concierge-pilot) |
| Guardrail 1 · coverage | Persona-01 participants with at least one match on their original profile ÷ all persona-01 participants who submit a profile | At least two thirds in the initial usability round, a proposed threshold | Unmeasured. Record count of matches before anyone accepts a relaxation. The inventory snapshot alone cannot answer this. |
| Guardrail 2 · must-haves | Displayed homes with a **confirmed** violation of a participant's active hard requirements ÷ displayed homes checked | Zero confirmed violations | Unmeasured with real participants. Check each displayed shortlist against the saved profile and available listing facts. Count unknown facts separately, including commutes shown as pending. Report zero checked homes as no observation. |
| Guardrail 3 · relevance | Participants who say their initial top three match what they would pick ÷ all participants in the first test round | ≥2 of 3, from the proposed user-test threshold | Unmeasured. Capture the student's own answer and the number of homes shown. If fewer than three appear, record that and keep the participant in the denominator without a top-three endorsement. [User-test protocol](user-feedback.md) |

## Metrics we would track

| Metric | Definition | Source in the app | Status |
|---|---|---|---|
| Activation | share of visitors who finish the questionnaire and create a profile | `events` table (server-logged) | not measured |
| Match coverage | share of profiles with at least 1 match | matching result per profile | not measured; see fit note above |
| Shortlist relevance | user agrees at least 2 of their top 3 are homes they would consider | user testing ([user-feedback.md](user-feedback.md)) | not measured |
| Outcome (north star) | share of students who sign at least 21 days before arrival | concierge pilot ([Card 2](experiment-card.md)) | not run |
| Free to Premium | share of profiles that hit the 3-view cap and then try Premium | `events` (`agent_cap_hit`, views) | not measured; no real payment exists |
| Cost per successful task | AI spend divided by questions answered correctly | [cost-benchmark.md](../prototype/cost-benchmark.md) | not measured |

TODO (team): confirm the proposed presentation targets before collecting data, then record the dated observations and sample sizes.
