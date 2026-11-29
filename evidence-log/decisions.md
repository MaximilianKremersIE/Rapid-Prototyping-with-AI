---
name: decisions
description: Log of team decisions for Phase 2 (primary user, code location, critical feature, agent setup); each row says who decided and on what evidence
sources: [../specs/mission.md, ../specs/tech-stack.md, personas/ai-persona-01.md]
aliases: [decision log]
---

# Decisions

Entries marked PROPOSED were drafted with Claude on 2026-11-29 and are not team decisions until someone confirms them here.

| # | Decision | Status | Reason and evidence | Owner |
|---|---|---|---|---|
| 1 | Primary user is persona 01, Deadline Panic Settler | PROPOSED | 5 of 6 documented interviews ([recruitment.md](recruitment.md)); persona 02 is n=1 | TODO (team) |
| 1b | Resolve the scope conflict: flats-only EUR 500-4,000 excludes persona 01's budget | OPEN | Either bring rooms back or log a pivot with evidence | TODO (team) |
| 2 | Code lives in `prototype/`, copied from Lovable; secrets removed | IN PROGRESS | Partial export on branch `feat/phase2-prototype`; hard-coded Maps key removed | Francisco |
| 3 | Critical feature: profile to ranked shortlist with commute | PROPOSED | Core flow; scorable against labels ([roadmap.md](../specs/roadmap.md)) | TODO (team) |
| 4 | Agent setup: Claude Code lead, reviewer on each diff | PROPOSED | See [tech-stack.md](../specs/tech-stack.md#agent-setup-how-this-repo-is-built) | TODO (team) |
| 5 | idealista official API replaced scraping | REPORTED by Francisco | Access obtained (free tier); partly answers the legal assumption about listing access, but terms for storing and showing data are still unchecked ([assumptions.md](assumptions.md)) | Francisco |
