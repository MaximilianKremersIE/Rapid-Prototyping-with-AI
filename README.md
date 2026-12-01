# Rapid-Prototyping-with-AI

IE University, Rapid Prototyping with AI, Group Projects I and II (final submission: tag `final`). International students moving to Madrid have to find housing in an unfamiliar city, in a foreign language, across fragmented platforms that each show only part of the market. The process is arduous and opaque, so most only secure a place days or weeks before classes and arrive still searching, or settled into something worse than they wanted. We are building an AI housing-discovery platform around one question: how might we make housing discovery simple and straightforward enough that international students secure a verified place matching their criteria before they arrive, so they start university already settled?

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
| [evidence-log/user-feedback.md](evidence-log/user-feedback.md) | User testing protocol; Round 1 has three recorded sessions (PT1-PT3; PT3 eligibility unconfirmed) and the change PT1 led to |
| [prototype/README.md](prototype/README.md) | Prototype v0 link (Lovable) and PDF export (TODO: team) |
| [prototype/backup/](prototype/backup/) | Backup demo: 38-second recording and offline interactive version |
| [supporting/verification.md](supporting/verification.md) | What "verified" means, verification levels, scam red flags, tests |
| [supporting/market/competitors.md](supporting/market/competitors.md) | Sourced competitor table: portals, booking platforms, residences, IE housing services, AI assistants |
| [supporting/market/market-sizing.md](supporting/market/market-sizing.md) | New international bachelor's students per year at IE (sourced), Madrid-campus scenarios, estimated private renters, other Madrid universities |
| [supporting/value-curve/](supporting/value-curve/README.md) | Strategy canvas (SVG) and 0–5 score table: Idealista, Spotahome, HousingAnywhere, agent, our platform (target levels) |
| [supporting/presentation-outline.md](supporting/presentation-outline.md) | Slide-by-slide presentation outline linked to sources, with a pre-presentation checklist |
| [supporting/press-release.md](supporting/press-release.md) | Hypothetical Working Backwards press release for a September 2027 launch: arrive already settled |
| [supporting/research/](supporting/research/README.md) | Research tools: supply-audit CSV, student survey, landlord interview guide, legal review brief |

## Group Project II: submission map (updated 2026-12-01)

| What | Where |
|---|---|
| Team repository | [Rapid-Prototyping-with-AI](https://github.com/MaximilianKremersIE/Rapid-Prototyping-with-AI) · opened signed out on 30 Nov |
| Submission tag | [`final` on GitHub](https://github.com/MaximilianKremersIE/Rapid-Prototyping-with-AI/tree/final) · tags the merged `main` commit that the live site runs (footer `v2026.12.01-final`). Tagged on 1 Dec after the 30 Nov deadline, with Francisco's approval. |
| Deployed build | [Open LookaHome](https://looka-home-design.lovable.app/) · anonymous homepage, questionnaire and sign-in requests returned 401 during the evening check. Lovable owner to verify access. [Check details](prototype/security-review.md#submission-access-check-and-signed-in-checks-still-to-run) |
| Constitution | [specs/mission.md](specs/mission.md), [specs/tech-stack.md](specs/tech-stack.md), [specs/roadmap.md](specs/roadmap.md) |
| Feature specs | [profile to matches](specs/2026-11-29-profile-to-matches/requirements.md), [ranking and commute](specs/2026-11-29-ranking-and-commute/requirements.md) |
| Agent setup | [AGENTS.md](AGENTS.md), [agents/persona-agent.md](agents/persona-agent.md), [briefs/](briefs/) |
| Code and tests | [Full app](prototype/) · 26/26 fixture tests passed, TypeScript reported zero errors and the production build succeeded on 1 Dec (18/18 at `5673857` on 30 Nov). [Run instructions](prototype/DEPLOYMENT.md#run-the-tests-works-today) |
| Security and code review | [prototype/security-review.md](prototype/security-review.md) |
| Pricing and metrics | [€14 one payment for 90 days (hypothesis), price-floor calculation, main metric and three guardrails](evidence-log/pricing-and-metrics.md) |
| Cost per successful task | [Ten fixed questions, reviewer key and billing sheet](prototype/cost-benchmark.md) · cost remains unmeasured |
| Validation against ground truth | [first-labeller results](specs/2026-11-29-ranking-and-commute/validation.md); second labeller pending |
| Decisions | [evidence-log/decisions.md](evidence-log/decisions.md) |
| User testing | [evidence-log/user-feedback.md](evidence-log/user-feedback.md): Round 1, **3 sessions recorded** (PT1-PT3; PT2 and PT3 notes unchecked, PT3 eligibility unconfirmed). Change made and live (utilities line, no stock photos); Round 2 retest not run |
| Deployment | [Run, publish and undo](prototype/DEPLOYMENT.md) · footer `v2026.12.01-final` checked on the live site on 1 Dec. The live site runs Lovable commit `3c7df56`, whose app files match `prototype/src` (one known difference in `maps.ts`). |
| Presentation | [Group Presentation II · download the PowerPoint](supporting/LookaHome-Group-Presentation-II.pptx) |
| Desk research (unchecked) | [1 December: cost estimate, fee law, listing terms, open work](supporting/research/desk-research-2026-12-01.md) · [revised deck draft](supporting/LookaHome-Group-Presentation-II-v5.pptx) |
| Backup demo | [38-second MP4 recording](prototype/backup/demo-backup.mp4) · [Interactive version · download and open locally](prototype/backup/demo-backup.html). Both show a condensed questionnaire and real matching outputs on twelve synthetic flats. |
| AI use | [evidence-log/ai-usage-log.md](evidence-log/ai-usage-log.md) |

**Known gaps:** user testing has two unchecked session notes, one unconfirmed eligibility and no Round 2 retest yet; one labeller only; whole flats only, so persona 01 is served only where a flat fits their budget; cost per task not measured; legal review not done; experiment Cards 1-3 not run.

### Team checklist for hand-in and rehearsal

- **Lovable owner / Francisco.** Check public access from a signed-out browser and complete the [test-account checks](prototype/security-review.md#submission-access-check-and-signed-in-checks-still-to-run). Rotate and restrict the Maps key and replace both Lovable codes. Record the date in [decision 6](evidence-log/decisions.md) after verification.
- **Research moderator and a second labeller.** Agree the proposed targets before seeing responses. Run [round 1 with at least three eligible students](evidence-log/user-feedback.md), trace one real finding to a requirement and a test, then retest the change. Give the independent reviewer only the [blind worksheet](prototype/eval/fixtures/blind-review.txt). Preserve their dated answers before comparing the two shortlists.
- **Economics and experiments.** Have the billing owner run the [ten cases](prototype/cost-benchmark.md) and a reviewer score them. Record actual spend and passes. Confirm the price-floor inputs, metric targets and named owners for the [three experiment cards](evidence-log/experiment-card.md). Update the deck if evidence arrives.
- **Team lead.** Confirm A2 against the team's assumptions email and send the agreed draft to the professor. Keep that correspondence outside the repo.
- **Maximilian / reviewer.** Review and merge the hand-in PR. Verify the app source and recorded Lovable build match, including the documented Maps configuration difference. If the app changes, republish and verify its version. Run the fixture evaluation on the merged commit, retain the score and SHA, check the history for secrets, then tag that verified commit `final`. **Done 1 Dec** by Claude with Francisco's approval (deadline was 30 Nov, 23:59 Madrid). Open the five submission links above from a fresh signed-out session.

**Rehearsal.** Open the build, deck and downloaded backup before the slot. One presenter uses a synthetic profile to show the shortlist, two campus commutes and one reason for a match. A teammate interrupts with “What did the ranking miss?” and opens the [two disputed cases](specs/2026-11-29-ranking-and-commute/validation.md). Switch presenters for the empty-result case and its single relaxation. Practise losing connectivity mid-demo and continuing in the labelled offline walkthrough. Rotate who answers questions about inventory coverage, the price floor and the [reviewed AI allowance change](prototype/security-review.md#review-of-the-fixes-second-round). Close with the decision the next real-user round will inform. [Professor’s checklist and question bank](https://phidesigner.github.io/rapid-prototyping-with-ai/media/socratic_ai/final-project-guide.md)
