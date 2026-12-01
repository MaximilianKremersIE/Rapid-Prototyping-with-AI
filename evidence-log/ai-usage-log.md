---
name: ai-usage-log
description: Log of every AI tool used on the project (Claude in Cowork, Claude Code, Codex, Lovable), with date, purpose, what the team accepted, what it changed or rejected, and the files affected; separates AI-proposed content from confirmed team decisions
sources: [team statement on Codex use 2026-10-13, git history and pull requests #1–#16 of MaximilianKremersIE/Rapid-Prototyping-with-AI (commit trailers name the Claude Code session), team task briefs for Claude Code, ../prototype/README.md, venture-skeleton.md]
aliases: [AI log, AI usage, AI disclosure]
---

# AI Usage Log

Dates are Europe/Madrid. Each row says how we know it happened:

| Basis | Meaning |
|---|---|
| Git | Commit or pull request in this repo shows it (date, author, `Co-Authored-By: Claude` and `Claude-Session` trailers) |
| Team brief | Stated in a team task brief or message to Claude Code; no other trace in the repo. TODO (team): confirm where marked |
| TODO (team) | Not recorded anywhere yet |

**Merged means accepted into the repo, not confirmed by the team.** Merged documentation is accepted repository content. It does not prove that every proposed strategy or assumption in it is a team decision: content labelled proposed, HYPOTHESIS or TODO (team) stays a proposal until a team member confirms it in the file. See [below](#accepted-repository-content-vs-confirmed-team-decisions).

## Log

| Date | Tool | Purpose | What we accepted | What we changed or rejected | Files affected | Basis |
|---|---|---|---|---|---|---|
| 2026-09-14 to 2026-09-22 | TODO (team) | First versions of opportunity, personas, goals, JTBD; these files cite "chat" as their source | Merged ([#1](https://github.com/MaximilianKremersIE/Rapid-Prototyping-with-AI/pull/1)–[#6](https://github.com/MaximilianKremersIE/Rapid-Prototyping-with-AI/pull/6)) | TODO (team) | opportunity.md, personas (now persona-hypothesis-01/02), goals.md, jtbd.md, prototype/README.md | TODO (team): say whether "chat" was an AI chat, which tool, and what it wrote |
| 2026-10-06 | Claude (Cowork per team brief; commit links session [01LTRAqp](https://claude.ai/code/session_01LTRAqpPbuazZe4r6V8bYJC)) | Review the repo; reframe the problem statements around arriving already settled | "Discovery" framing, merged 2026-10-08 ([#7](https://github.com/MaximilianKremersIE/Rapid-Prototyping-with-AI/pull/7), commit `7e317dc`, Itai) | TODO (team) | README.md, opportunity.md | Git |
| 2026-10-06 (team brief); committed 2026-10-12 | Claude (Cowork) | Write the verification proposal and the riskiest-assumption change | Discovery value as riskiest assumption; legal as a parallel roadblock ([#8](https://github.com/MaximilianKremersIE/Rapid-Prototyping-with-AI/pull/8), [#9](https://github.com/MaximilianKremersIE/Rapid-Prototyping-with-AI/pull/9), merged 2026-10-12) | Revenue-model change dropped. No such pull request exists on GitHub, so it was never opened | verification.md, riskiest-assumption.md (now assumptions.md), opportunity.md, goals.md | Team brief. Commits have no AI trailer; TODO (team): confirm the writing date and tool |
| 2026-10-12 | Claude (Cowork) | Map the Group Project I brief to the repo; write the Claude Code task prompts | The task list and folder structure used from #10 onwards | TODO (team) | None directly (prompts only) | Team brief |
| 2026-10-12 to 2026-10-13 | Codex (one chat) | GitHub setup guidance; review of Claude Code task summaries; suggested evidence and market-sizing corrections; retrieval of the seven original course helper prompts | Guidance and review only: Codex did not edit the repo. The team committed the seven prompts in [#11](https://github.com/MaximilianKremersIE/Rapid-Prototyping-with-AI/pull/11) (2026-10-13 00:22) | Suggested corrections were applied through later Claude Code sessions. TODO (team): name which commits they led to | downloads/ai-prompt-*.md (committed by the team); others indirectly via Claude Code | Team statement, 2026-10-13; commit for #11 |
| 2026-10-13 00:02 | Claude Code (session [015DPBWP](https://claude.ai/code/session_015DPBWPGDSh78EbMSnCx2p6)) | Move files into the course folder structure; split personas; merge assumptions; fix links; rewrite README | Merged ([#10](https://github.com/MaximilianKremersIE/Rapid-Prototyping-with-AI/pull/10)) | None recorded | README.md, downloads/README.md, evidence-log/*, prototype/README.md, supporting/verification.md | Git |
| 2026-10-13 00:39 | Claude Code (session [01CYmD76](https://claude.ai/code/session_01CYmD76M6B3oAd3LGfbiSWh)) | Assumptions in course format; experiment cards 1–3; recruitment index; research tools | Merged ([#12](https://github.com/MaximilianKremersIE/Rapid-Prototyping-with-AI/pull/12)). Thresholds stay proposals | Changed before merge: supply audit stays inconclusive below minimum coverage; unopened legal sources marked unverified (`52d400b`) | assumptions.md, experiment-card.md, recruitment.md, goals.md, opportunity.md, supporting/research/* | Git |
| 2026-10-13 01:00 | Claude Code (session [01VR79fc](https://claude.ai/code/session_01VR79fcrbFQBvdiRR1q6KdD)) | Refine persona hypotheses 01–02; add hypotheses 03–06 and selected personas 01–03 | Merged ([#13](https://github.com/MaximilianKremersIE/Rapid-Prototyping-with-AI/pull/13)). Persona picks await team confirmation | None recorded | personas/*, recruitment.md, README.md | Git |
| 2026-10-13 01:36 | Claude Code (session [01Vi78AS](https://claude.ai/code/session_01Vi78AS6vWLpJJrDbHxYTZ2)) | Web research: competitor table and market sizing, sources accessed 2026-10-12 | Merged ([#14](https://github.com/MaximilianKremersIE/Rapid-Prototyping-with-AI/pull/14)) | Rejected the unsourced ~9,570 student figure; replaced by 1,731 (sourced) | supporting/market/*, opportunity.md, assumptions.md, goals.md, README.md | Git |
| 2026-10-13 01:47 | Claude Code (session [017H4dm9](https://claude.ai/code/session_017H4dm9Kz1Kwob2NfadbDxx)) | ERRC grid, value curve, proposed opportunity-v02 | Merged ([#15](https://github.com/MaximilianKremersIE/Rapid-Prototyping-with-AI/pull/15)). ERRC moves and v02 additions await team confirmation | Changed before merge: "market scarcity, not search inefficiency" relabelled from SUPPORTED to HYPOTHESIS (`d8fd204`) | ERRC.md, opportunity-v02.md, experiment-card.md, assumptions.md, ai-persona-01.md, supporting/value-curve/* | Git |
| 2026-10-13 01:56 | Claude Code (session [01Q7JjG8](https://claude.ai/code/session_01Q7JjG8GJniVaVJZPjcJANA)) | Hypothetical press release; Venture Skeleton v0.1 | Merged ([#16](https://github.com/MaximilianKremersIE/Rapid-Prototyping-with-AI/pull/16)). Product name and link left TODO (team) | None recorded | supporting/press-release.md, venture-skeleton.md, README.md | Git |
| 2026-10-13 | Claude Code (session [01AYxwml](https://claude.ai/code/session_01AYxwmjLediqGN1arPE9f5H)) | This log; NIE, guarantor and deposit hypothesis; goals status; presentation outline | TODO (team): fill when the pull request is merged | TODO (team) | ai-usage-log.md, opportunity.md, opportunity-v02.md, goals.md, supporting/presentation-outline.md, README.md | Git once merged |
| 2026-11-29 | Claude Code (session [01L3mMp5](https://claude.ai/code/session_01L3mMp5DZEqPYyaWHnshXsg)) | Phase 2 start: exported core logic from Lovable to `prototype/`, first ground-truth eval, constitution, two feature specs, decision log, AGENTS.md, persona-agent role file, task brief | Pending team review; nothing here is a confirmed team decision | One hard-coded Google Maps key removed during export (key still to rotate); decisions marked PROPOSED; no user-testing content written | `prototype/**`, `specs/**`, `evidence-log/decisions.md`, `evidence-log/user-feedback.md`, `AGENTS.md`, `agents/`, `briefs/`, `README.md` | Git (this branch) |
| 2026-11-30 | Claude Code (session [01L3mMp5](https://claude.ai/code/session_01L3mMp5DZEqPYyaWHnshXsg)), lead agent plus subagents | (1) four copy agents exported the full app from Lovable; (2) two independent read-only reviewer agents (security, correctness) audited it; (3) one fixer agent applied the code fixes; (4) one reviewer agent checked the fixer's diff; lead agent wrote failing tests first for the matching bugs, ran live browser checks and read-only database checks | Fixes and new tests, pending team review of the PR | Location-estimate finding accepted as a prototype risk; database hardening SQL written but **not applied** to the live database (needs owner approval); no live signed-in testing | `prototype/**`, `prototype/security-review.md`, `prototype/db-hardening/`, `specs/**`, `evidence-log/pricing-and-metrics.md`, `prototype/cost-benchmark.md` | Git (branch `feat/phase2-qa`) |
| 2026-12-01 | Claude Code (session [01L3mMp5](https://claude.ai/code/session_01L3mMp5DZEqPYyaWHnshXsg)) | Acted on the Round 1 participant PT1 summary (written by the team from William's recording with AI help): read-only live database counts (pets, bills), requirements R7-R8, tests first, the smallest code change, deployed through the Lovable connector after a SHA-256 check of every changed file; one-time Premium for 90 days at Francisco's request (app and database, DB change applied before the code); renamed the participant to PT1 to avoid clashing with fixture profiles P1-P4 and security findings S1-S13; updated the evidence, specs, deck slide 7 and handoff | Code, tests and doc edits, pending team review of the PR | No utilities amount estimated (no listing gives one); pets behaviour and price amount left to the team; the participant summary itself is not AI evidence and still needs the human check against the recording | `prototype/src/**`, `prototype/eval/pt1-feedback.test.ts`, `specs/2026-11-29-ranking-and-commute/**`, `evidence-log/user-feedback.md`, `evidence-log/decisions.md`, `evidence-log/pricing-and-metrics.md`, `supporting/LookaHome-Group-Presentation-II.pptx`, `HANDOFF-FOR-AI.md`, `README.md`, `prototype/DEPLOYMENT.md` | Git (branch `feat/p1-feedback`) |
| 2026-12-01 | Claude (session [01JZ2ya1](https://claude.ai/code/session_01JZ2ya1pZTrgk8VaAeCfgSd)) with a local Whisper model | Transcribed two user test recordings (PT2, PT3) in its own workspace and wrote anonymised notes; added dates, moderator and PT3 eligibility as reported by a team member | Pending team check against the recordings | Names, audio and transcripts kept out of the repository; no quotes recorded | `evidence-log/user-feedback.md` | Git (branch `research/desk-research-2026-12-01`) |

| 2026-12-01 | Claude (session [01JZ2ya1](https://claude.ai/code/session_01JZ2ya1pZTrgk8VaAeCfgSd)) | Added the team's model choice, price estimate, answer key and three example replies from its handoff document; opened the three rate pages; added the team's reported Claude trial and planned switch | Pending review. TODO (team): record what the human reviewer checked | Example replies not entered as benchmark results | `prototype/model-selection.md`, `prototype/cost-benchmark.md`, `evidence-log/pricing-and-metrics.md` | Git (branch `docs/model-selection`) |
| 2026-12-01 | Claude (session [01JZ2ya1](https://claude.ai/code/session_01JZ2ya1pZTrgk8VaAeCfgSd)) | Wrote up the Round 2 retest as reported by a team member | Pending team check | Not recorded as a pass; no quotes or task results added | `evidence-log/user-feedback.md` | Git (branch `evidence/round2-retest`) |
| 2026-12-01 | Claude Code (session [01L3mMp5](https://claude.ai/code/session_01L3mMp5DZEqPYyaWHnshXsg)) | Morning consistency check of `main` after PRs #24-#26: synced README, handoff, decision 7, pricing and AGENTS with the three Round 1 sessions and the reported retest; flagged the retest date and wording | Doc edits only | Session dates left as TODO (team): not guessed | `README.md`, `HANDOFF-FOR-AI.md`, `AGENTS.md`, `evidence-log/decisions.md`, `evidence-log/pricing-and-metrics.md`, `evidence-log/user-feedback.md`, `specs/2026-11-29-ranking-and-commute/validation.md` | Git (branch `docs/sync-after-round2`) |
| TODO (team) | Lovable | Build prototype v0 ([live](https://ie-pad-finder.lovable.app/)) | Prototype v0 with 24 sample homes labelled "illustrative sample data, not live market data" | TODO (team) | [prototype/README.md](../prototype/README.md) | TODO (team): build dates and the prompts used |
| TODO (team) | TODO (team) | Any AI used for personas, interview guides, interview analysis or transcription | TODO (team) | TODO (team) | TODO (team) | TODO (team) |

## Accepted repository content vs confirmed team decisions

**Accepted repository content:** every file merged into `main` (pull requests #1–#16).

**Confirmed team decisions** (a team member made the change and the team brief states it was accepted):

- The problem is discovery, framed as arriving already settled ([#7](https://github.com/MaximilianKremersIE/Rapid-Prototyping-with-AI/pull/7), written by a team member with Claude)
- Riskiest assumption is discovery value; legal operability is a parallel blocking roadblock ([#9](https://github.com/MaximilianKremersIE/Rapid-Prototyping-with-AI/pull/9), committed by a team member)

**Accepted content still awaiting team confirmation** (AI-proposed; each is marked TODO (team) or proposed in its file):

- Experiment-card thresholds, dates and owners ([experiment-card.md](experiment-card.md))
- Critical assumptions per area ([assumptions.md](assumptions.md))
- Persona picks ([personas/](personas/)) and persona hypotheses 03–06
- ERRC moves, including no tenant fee, and the value-curve target levels ([ERRC.md](ERRC.md), [value curve](../supporting/value-curve/README.md))
- opportunity-v02 additions ([opportunity-v02.md](opportunity-v02.md))
- Replacing the ~9,570 figure with the sourced 1,731 and its provisional Madrid-campus scenarios ([market-sizing.md](../supporting/market/market-sizing.md))
- Press release wording ([press-release.md](../supporting/press-release.md))
- The NIE, guarantor and deposit pain point ([opportunity.md](opportunity.md#possible-pain-point-to-check-nie-guarantor-and-deposit))

## How we use AI

### Hand-in preparation, 30 Nov 2026

| Tool and task | Output and check | Human review |
|---|---|---|
| Codex and read-only review · student sessions and independent labels | Prepared the two-round protocol and the blind worksheet for four profiles and twelve synthetic flats. Checked worksheet fields against fixtures. Review found three missing first-pass exclusion labels and clarified how partial shortlists are scored. Logged the earlier baseline again at app commit `5673857`: 18/18 fixture tests, no TypeScript errors, production build successful. | TODO (team): confirm thresholds, run the sessions, supply independent dated labels and reconcile disagreements. |
| Codex · economics and experiments | Wrote ten fixed benchmark questions, checked the answer key against three synthetic listings and reviewed the model settings. Defined the break-even calculation, one pilot outcome and three guardrails. Proposed owners and restart conditions for the three unrun experiment cards. | TODO (team): run and score the benchmark, verify attributable billing, agree targets and name experiment owners. |
| Codex · presentation, backup and submission | Prepared eight slides with speaker notes, a local walkthrough from the actual matching functions and a 38-second recording of that walkthrough on synthetic flats. Inspected slide renders, exercised seven navigation transitions offline and decoded the recording. Checked the public submission URLs, documented the later HTTP 401 on the deployed build, and prepared an unsent assumptions-email draft outside the repo. | TODO (team): verify public access and signed-in behaviour, confirm email assumption A2, approve the merge and rehearse. |

### Project practice

- AI output is a proposal until a team member confirms it in the file, with the date.
- Interview quotes, user feedback and test results come from people, never from AI. Persona content is a thinking aid, not evidence ([recruitment.md](recruitment.md#source-check)).
- Web research by AI carries a source link and an access date.
