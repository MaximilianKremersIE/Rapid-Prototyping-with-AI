---
name: mission
description: LookaHome constitution, mission, user, scope and non-goals; every claim links to evidence or is marked TBD
sources: [../evidence-log/opportunity.md, ../evidence-log/jtbd.md, ../evidence-log/personas/ai-persona-01.md, ../evidence-log/assumptions.md, ../evidence-log/goals.md]
aliases: [constitution, mission]
---

# Mission

**Status:** v0.1, 2026-11-29; decisions confirmed 2026-11-30 ([decisions.md](../evidence-log/decisions.md)). Drafted with Claude. Labels as in [assumptions.md](../evidence-log/assumptions.md#evidence-status-labels).

## What LookaHome is for

Help an international student renting in Madrid for the first time end up with a home that meets their must-haves, found early enough to sign before arrival, instead of panic-settling near the deadline ([jtbd.md](../evidence-log/jtbd.md), [opportunity.md](../evidence-log/opportunity.md#pain-point)). Status: working hypothesis; REPORTED by 5 students, source verification pending ([recruitment.md](../evidence-log/recruitment.md#source-check)).

## Primary user (confirmed by the team, 2026-11-30)

[Persona 01, Deadline Panic Settler](../evidence-log/personas/ai-persona-01.md): budget about €600-900/month, basic-to-functional Spanish, starts late. Reason: 5 of 6 documented interviews. A pivot to [persona 02](../evidence-log/personas/ai-persona-02.md) (n=1) would need its own evidence and a logged decision, see [decisions.md](../evidence-log/decisions.md).

**Known limit (decided 2026-11-30):** shared rooms are not coming back; the product covers whole flats only (EUR 500-4,000). Persona 01's budget (about EUR 600-900) mostly buys rooms, so today the product serves them only where a whole flat fits that budget. See [decisions.md](../evidence-log/decisions.md) row 1b. User testing must check whether persona-01 students find any match.

## Scope for this build

In: profile questions, a hard-requirement filter, a ranked shortlist with plain-language reasons, commute to both IE campuses (IE Tower and Maria de Molina), a visible empty-result path.
Out for this build: scraping, automated landlord contact, payments, any claim about legal operability.

## Principles (how we build)

1. **Evidence before code.** Every requirement links to an evidence file or is marked HYPOTHESIS.
2. **No data we cannot show we may use.** Listings come only through the official idealista API (access obtained, free tier 100 requests/month, our DB caps at 80). Tests use synthetic fixtures, never live calls.
3. **Hard requirements are never traded away silently.** A home missing a must-have is excluded, not ranked lower.
4. **Safe failure.** When nothing fits, say so and offer which single requirement to relax, never invent or pad results.
5. **No secrets in git.** Keys live in the environment; see [tech-stack.md](tech-stack.md#security).
6. **Honest limits.** The legal review (GDPR, listing terms, Ley 12/2023) has not happened ([legal-review-brief.md](../supporting/research/legal-review-brief.md)); we say so wherever it matters.

## Non-goals

Replacing idealista; covering other cities; verifying landlords (proposed in [verification.md](../supporting/verification.md), not built).
