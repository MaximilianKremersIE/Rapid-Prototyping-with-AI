---
name: desk-research-2026-12-01
description: Desk research on open gaps (AI cost estimate, payment fees, rental fee law, idealista terms, IE housing guidance, competitor fees) and the work that still needs people
sources: [web pages listed below, accessed 2026-12-01, ../../prototype/src/lib/agent.functions.ts, ../../prototype/src/lib/ai.server.ts]
aliases: [desk research]
---

# Desk research, 1 December 2026

Done by an AI agent (Claude) from public web pages and this repository. **No team member has checked it yet.** It is not user research, a measurement or legal advice. TODO (team): open the links, check them and record who did.

## 1. AI cost: list-price ESTIMATE (the benchmark is still not run)

Inputs:
- Model in code: `openai/gpt-6-astra` through the Lovable AI gateway ([ai.server.ts](../../prototype/src/lib/ai.server.ts)).
- OpenAI list price: USD 10 per million input tokens, USD 50 per million output tokens ([OpenRouter](https://openrouter.ai/openai/gpt-6-astra), [CloudZero](https://www.cloudzero.com/blog/gpt-6-pricing/); third-party pages, not OpenAI's own). **The Lovable gateway rate is unknown.**
- Tokens per answer are **assumed**, not counted: low case 900 in / 300 out; high case 2,000 in / 1,550 out (1,550 is the output cap in code).
- Payment fee: 1.5% + EUR 0.25 for standard EEA cards ([Stripe](https://stripe.com/es-fi/pricing)). Premium and non-EEA cards cost more.
- VAT: 21% if the EUR 14 includes it (assumption; the team has not decided).
- Exchange rate: 1 EUR = 1.0975 USD ([ECB, 26 Nov 2026](https://www.ecb.europa.eu/stats/exchange/eurofxref/shared/pdf/2026/11/20261126.pdf)).

| | Low case | High case |
|---|---|---|
| Cost per answer | USD 0.024 | USD 0.098 |
| 600 answers (three months at the 200 monthly cap) | USD 14.40 | USD 58.50 |
| Answers covered by EUR 11.11 (EUR 14 less VAT and fee) | about 500 | about 125 |
| Answers covered by EUR 13.54 (EUR 14 less fee only) | about 620 | about 150 |

Formula: cost = (input × 10 + output × 50) / 1,000,000. Excludes hosting, Maps, human review, conversation summaries (one extra call every third exchange), landlord drafts and arrival tasks.

**Reading (HYPOTHESIS):** a Premium user who reaches the monthly caps could cost more than the price. Typical use is unknown. Options to discuss: a lower cap or a cheaper model, then run [the benchmark](../../prototype/cost-benchmark.md).

## 2. Fees charged to tenants (not legal advice)

- Article 20.1 LAU, as amended by Ley 12/2023, puts property-management and contract-formalisation costs on the landlord ([Consumer ministry note, 23 Oct 2024](https://portal-cec.consumo.gob.es/sites/default/files/documentos/NI_AGENCIAS_INMOBILIARIAS_23_10_2024.pdf); [OCU](https://www.ocu.org/fincas-y-casas/gestion/alquiler/analisis/2020/06/reparto-gastos-alquiler)).
- The note also refers to unjustified conditions tied to services not requested. We found **nothing that says** whether an optional search tool fee is allowed.
- Open for the professor: question 4 of the [legal review brief](legal-review-brief.md).

## 3. idealista terms (open risk)

idealista's [General Terms](https://www.idealista.com/ayuda/articulos/legal-statement/?lang=en) (updated 30 April 2025):
- require written permission to copy content or to put it on another site (section 4);
- bar saving or displaying content for commercial activity without written authorisation, including to develop or test AI systems (section 8.1);
- say API services may have separate specific terms (section 7).

We have API access ([decision 5](../../evidence-log/decisions.md)) but have not seen its specific terms in this repo. The app stores listings and sends listing text to an AI assistant. TODO (team): read the terms issued with the API key and record whether storing, displaying and AI use are allowed.

## 4. IE's own housing guidance

[Landing in Madrid guide](https://docs.ie.edu/student-services/landing-guide-student-services.pdf) (undated):
- a decent apartment costs EUR 800 to 1,200 a month, above most of persona 01's EUR 600 to 900;
- utilities are usually not included (consistent with the PT1 finding);
- visit before signing if possible, and do not pay before a contract;
- agencies usually charge about one month's rent. This conflicts with section 2 and may be out of date.

An IE [student guide page](https://www.ie.edu/student-guide/mif-en-sep-2025/student-services/) says IE has no residential dorms in Madrid.

## 5. Competitor fees

- Uniplaces: one-time service fee that varies by booking ([Uniplaces help](https://www.uniplaces.com/help/tenants/what-is-the-uniplaces-service-fee/)).
- idealista rooms and HousingAnywhere figures are in [competitors.md](../market/competitors.md). Do not merge them into one range for all platforms.

## 6. Looked for and not found

- IE master's new intake by campus.
- Share of IE international students living with family or in residences.
- So the number needing a private rental has no sourced value. [Market sizing](../market/market-sizing.md) now gives an **estimate** of about 900 to 1,200 using an assumed 10–30% living with family or in residences.
- General aggregators such as Mitula exist and were not in the [competitor comparison](../market/competitors.md).

## 7. Cannot be done from a desk

| Open item | Who | How |
|---|---|---|
| Human labels for the ground truth | Two team members, separately | [blind worksheet](../../prototype/eval/fixtures/blind-review.txt), save dated answers before comparing |
| Check the PT2 and PT3 notes; run the retest | Moderator | [protocol](../../evidence-log/user-feedback.md) |
| Supply audit (2 weeks, landlord replies) | Supply lead | [Card 1](../../evidence-log/experiment-card.md), [template](supply-audit-template.csv) |
| Measured cost per successful task | Lovable billing owner | [ten cases](../../prototype/cost-benchmark.md) |
| Public access, signed-in checks, key rotation | Francisco | [security review](../../prototype/security-review.md) |
