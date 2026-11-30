# Rapid-Prototyping-with-AI

IE University, Rapid Prototyping with AI, Group Project I. International students moving to Madrid have to find housing in an unfamiliar city, in a foreign language, across fragmented platforms that each show only part of the market. The process is arduous and opaque, so most only secure a place days or weeks before classes and arrive still searching, or settled into something worse than they wanted. We are building an AI housing-discovery platform around one question: how might we make housing discovery simple and straightforward enough that international students secure a verified place matching their criteria before they arrive, so they start university already settled?

## Repo map

| File | What it is |
|---|---|
| [downloads/](downloads/) | Course helper prompts that set the format of each evidence-log file |
| [evidence-log/opportunity.md](evidence-log/opportunity.md) | Target user, pain point, insight, How Might We, evidence base |
| [evidence-log/opportunity-v02.md](evidence-log/opportunity-v02.md) | Proposed successor to opportunity.md after the ERRC exercise; additions await team confirmation |
| [evidence-log/goals.md](evidence-log/goals.md) | Sprint goal, longer-term business goals and current status: prototype built, not yet tested |
| [evidence-log/jtbd.md](evidence-log/jtbd.md) | Job to Be Done: arrive at university already settled |
| [evidence-log/assumptions.md](evidence-log/assumptions.md) | All assumptions by risk area with evidence status, highest-risk hypothesis and blocking roadblocks |
| [evidence-log/experiment-card.md](evidence-log/experiment-card.md) | Experiment cards: supply audit, concierge pilot, landlord response test |
| [evidence-log/ERRC.md](evidence-log/ERRC.md) | Eliminate-Reduce-Raise-Create grid and the value-innovation hypothesis tested by the concierge pilot |
| [evidence-log/venture-skeleton.md](evidence-log/venture-skeleton.md) | Venture Skeleton v0.1: customer to stop criteria in one page, each element linked to its evidence |
| [evidence-log/recruitment.md](evidence-log/recruitment.md) | Recruitment, screening criteria, index of the 15 interviews and source check |
| [evidence-log/ai-usage-log.md](evidence-log/ai-usage-log.md) | Every AI tool used, what we accepted, changed or rejected, and which content is still an AI proposal |
| [evidence-log/personas/ai-persona-01.md](evidence-log/personas/ai-persona-01.md) | Selected persona 01, primary user: Deadline Panic Settler |
| [evidence-log/personas/ai-persona-02.md](evidence-log/personas/ai-persona-02.md) | Selected persona 02: Prepared Insider (n=1); premium or early-adopter role is HYPOTHESIS |
| [evidence-log/personas/ai-persona-03.md](evidence-log/personas/ai-persona-03.md) | Selected persona 03, supply side: Small Landlord or Agency |
| [evidence-log/personas/drafts/](evidence-log/personas/drafts/) | Persona hypotheses 01–06: Deadline Panic Settler, Prepared Insider, Paying Guarantor Parent, Small Landlord or Agency, One-Year Master's Student, One-Semester Exchange Student |
| [AGENTS.md](AGENTS.md) | Rules and next task for AI coding agents |
| [HANDOFF-FOR-AI.md](HANDOFF-FOR-AI.md) | Context file to give any team member's AI before working on open tasks |
| [agents/persona-agent.md](agents/persona-agent.md) | Persona-agent role file; a thinking aid, not evidence |
| [briefs/](briefs/) | One work order per task group |
| [specs/](specs/mission.md) | Constitution (mission, tech stack, roadmap) and feature specs |
| [evidence-log/decisions.md](evidence-log/decisions.md) | Phase 2 decisions, marked PROPOSED until confirmed |
| [evidence-log/user-feedback.md](evidence-log/user-feedback.md) | User testing protocol; no session recorded yet |
| [prototype/README.md](prototype/README.md) | Prototype v0 link (Lovable) and PDF export (TODO: team) |
| [supporting/verification.md](supporting/verification.md) | What "verified" means, verification levels, scam red flags, tests |
| [supporting/market/competitors.md](supporting/market/competitors.md) | Sourced competitor table: portals, booking platforms, residences, IE housing services, AI assistants |
| [supporting/market/market-sizing.md](supporting/market/market-sizing.md) | New international bachelor's students per year at IE (sourced), provisional Madrid-campus scenarios, unresolved steps, other Madrid universities |
| [supporting/value-curve/](supporting/value-curve/README.md) | Strategy canvas (SVG) and 0–5 score table: Idealista, Spotahome, HousingAnywhere, agent, our platform (target levels) |
| [supporting/presentation-outline.md](supporting/presentation-outline.md) | Slide-by-slide presentation outline linked to sources, with a pre-presentation checklist |
| [supporting/press-release.md](supporting/press-release.md) | Hypothetical Working Backwards press release for a September 2027 launch: arrive already settled |
| [supporting/research/](supporting/research/README.md) | Research tools: supply-audit CSV, student survey, landlord interview guide, legal review brief |

## Group Project II: submission map (2026-11-30)

| What | Where |
|---|---|
| Constitution | [specs/mission.md](specs/mission.md), [specs/tech-stack.md](specs/tech-stack.md), [specs/roadmap.md](specs/roadmap.md) |
| Feature specs | [profile to matches](specs/2026-11-29-profile-to-matches/requirements.md), [ranking and commute](specs/2026-11-29-ranking-and-commute/requirements.md) |
| Agent setup | [AGENTS.md](AGENTS.md), [agents/persona-agent.md](agents/persona-agent.md), [briefs/](briefs/) |
| Code and tests | [prototype/](prototype/README.md): full app exported from Lovable; 18 tests pass; `tsc` 0 errors; builds |
| Security and code review | [prototype/security-review.md](prototype/security-review.md) |
| Pricing and metrics | [evidence-log/pricing-and-metrics.md](evidence-log/pricing-and-metrics.md) (all untested) |
| Cost per successful task | [prototype/cost-benchmark.md](prototype/cost-benchmark.md): method only, not measured |
| Validation against ground truth | [first-labeller results](specs/2026-11-29-ranking-and-commute/validation.md); second labeller pending |
| Decisions | [evidence-log/decisions.md](evidence-log/decisions.md) |
| User testing | [evidence-log/user-feedback.md](evidence-log/user-feedback.md): **no session recorded yet** |
| Deployment | [prototype/DEPLOYMENT.md](prototype/DEPLOYMENT.md): live site https://looka-home-design.lovable.app runs the reviewed code (footer `v2026.11.30-final`), published from Lovable |
| Presentation | TODO (team): link the deck here |
| Backup demo | TODO (team): link the recording here |
| AI use | [evidence-log/ai-usage-log.md](evidence-log/ai-usage-log.md) |

**Known gaps:** user testing not done; one labeller only; whole flats only, so persona 01 is served only where a flat fits their budget; cost per task not measured; legal review not done; experiment Cards 1-3 not run.
