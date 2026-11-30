---
name: pricing-and-metrics
description: LookaHome pricing as built (Free / Premium EUR 14 a month), why it might fit, and the metrics we would track; all pricing and fit claims are UNTESTED
sources: [https://looka-home-design.lovable.app/pricing (read 2026-11-30), personas/ai-persona-01.md, personas/ai-persona-02.md, experiment-card.md, decisions.md]
aliases: [pricing, metrics, business model]
---

# Pricing and metrics

Labels as in [assumptions.md](assumptions.md#evidence-status-labels). **No student has been asked to pay and no price has been tested.**

## Pricing as built (live site, read 2026-11-30)

| | Free | Premium (EUR 14/month) |
|---|---|---|
| Questionnaire and ranked matches | all | all |
| Home detail views (address, photos, link, description) | 3 | unlimited |
| Favourites | 5 | unlimited |
| Ask the AI about a home | 3 questions in total | 25 a day, 200 a month |
| Landlord message helper (drafts only; the student sends) | shares the 3 questions | shares the daily limit |

The site labels this "prototype pricing for research purposes". Users cannot upgrade themselves; a demo code unlocks Premium for demos ([ARCHITECTURE.md](../prototype/ARCHITECTURE.md)).

## Why this price might fit (HYPOTHESIS, untested)

- Students pay no agency fee by law in many rentals (Ley 12/2023, pending legal review), so a small one-off or monthly fee is the only student-side revenue left.
- The free tier gives the whole ranked shortlist, so the core promise is testable without payment; Premium charges for the moment of decision (details, questions, landlord messages).
- EUR 14 was picked as a placeholder, not from evidence. Persona 02 (n=1) is the likeliest payer; persona 01 is price-sensitive.

## Fit with the current scope (observed)

On 2026-11-30 the live questionnaire reported **600 whole flats** in the database for EUR 500-4,000 and **30** at EUR 500-950 (about 5%). Persona 01 budgets about EUR 600-900, so most of them would see few or no matches. This follows from the 2026-11-30 decision to keep whole flats only ([decisions.md](decisions.md), row 1b).

## Metrics we would track

| Metric | Definition | Source in the app | Status |
|---|---|---|---|
| Activation | share of visitors who finish the questionnaire and create a profile | `events` table (server-logged) | not measured |
| Match coverage | share of profiles with at least 1 match | matching result per profile | not measured; see fit note above |
| Shortlist relevance | user agrees at least 2 of their top 3 are homes they would consider | user testing ([user-feedback.md](user-feedback.md)) | not measured |
| Outcome (north star) | share of students who sign at least 21 days before arrival | concierge pilot ([Card 2](experiment-card.md)) | not run |
| Free to Premium | share of profiles that hit the 3-view cap and then try Premium | `events` (`agent_cap_hit`, views) | not measured; no real payment exists |
| Cost per successful task | AI spend divided by questions answered correctly | [cost-benchmark.md](../prototype/cost-benchmark.md) | not measured |

TODO (team): pick the 2 metrics we report in the presentation and their target values.
