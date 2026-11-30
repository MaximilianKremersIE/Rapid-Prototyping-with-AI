---
name: user-feedback
description: User testing log for LookaHome; rounds, participants, tasks, pass threshold and what changed. Round 1 has one session (participant PT1, 30 Nov 2026); Round 2 not run.
sources: [../specs/mission.md]
aliases: [user testing, feedback]
---

# User feedback

**Status 2026-12-01: one Round 1 session recorded (participant PT1, 30 Nov 2026, moderated by William). Two more Round 1 participants and the Round 2 retest are still to run.** Do not fill this file with anything that did not happen. "PT1" is a real participant. The ranking tests use synthetic profiles named P1-P4, which are not people.

## Moderator's guide

Recruit at least three international IE students renting in Madrid for the first time. Record how each fits persona 01, including approximate budget and search timing. Use the same prompts across sessions. [Recruitment criteria](recruitment.md#screening-criteria)

1. “Use your own preferences to look for a whole flat in Madrid.” Observe whether the student finishes the profile.
2. “Which home would you choose and why?” Let the student act before giving help. Record how many homes appeared and which must-have or trade-off they used to explain their choice. If the shortlist is empty, record that outcome and what the student does with the relax hint. Keep this student in the denominator.
3. Before the student changes any criteria, ask “Which of these homes would you actually consider?” If three are shown, also ask “Are these the three you would pick?” Record the student's answer, including disagreement or uncertainty. Then ask “What would you do next?” Record any choice to relax a criterion separately.

**Proposed targets for the first three eligible participants** are 3/3 choosing a home and explaining why without help, and at least 2/3 endorsing the initial top three. Score the original profile before any relaxation. Keep participants with fewer than three results in the denominator and count them as having no top-three endorsement. Report how many homes each student could consider so a supply shortage is visible. Record any additional sessions individually and give the total sample size.

## Round 1

**TODO (team) before the first session.** Enter the moderator, build or footer version, and how consent for anonymised notes will be obtained. Confirm the two targets above and date the decision before observing the first session.

Copy this row for each completed session. Leave the placeholder empty until then.

| Date and pseudonym | Eligibility, persona fit and consent | Profile completed? Matches shown? | Chosen home, reason and help given | Homes considered / shown, agrees with shortlist? | Next step, observed difficulty and limitations |
|---|---|---|---|---|---|
| 30 Nov 2026 · PT1 | International IE student, first Madrid rental, for two people from September next year. Rent budget about €1,800–1,900 before bills (preferably under €2,000); all-in budget not given. Has a cat, so pets are a must-have. **Eligible (Francisco, 2026-12-01):** the flat is for two people, so the rent budget is about €900–950 each, at the top of persona 01's range (€600–900). Persona fit is borderline, not a clean persona-01 case Agreed to recording and AI-assisted summary | Profile completed with PT1's own preferences. Number of matches and on-screen settings (including whether the pets filter was on) not established | First chose the 2nd-ranked flat (07:25–08:22). Read its price as €1,300 and said it was lower than expected; unsure whether utilities were included when asked (09:22–09:32). Later found on idealista that water and electricity were extra, amounts unknown (10:17–10:46). Needed a prompt and an outside check to understand the cost | Liked the ranking and summaries (06:36–07:25), but ended with no flat to pursue: the chosen flat did not allow pets according to PT1 (10:35–11:25). No clear endorsement of the top three; the moderator's closing question was leading | Next step unclear (no qualifying choice). Limitations: audio summary with approximate timestamps; listing ID, number of matches and settings unknown; pet restriction is participant-reported until the team checks the listing. **TODO (team):** compare the utilities discussion and the shortlist verdict with the private recording before submission |

**Round 1 so far (1 of 3 participants).** Target 1 (choose a home and explain why without help): 0/1. Target 2 (endorse the initial top three): 0/1, indirect. One participant cannot show how common either issue is.

**TODO (team) after the sessions.** Record the numerator and denominator for each target, count students who saw no matches, and give the observation that best explains each missed target. Link anonymised session notes where available.

### Change selected for retest

| Round 1 pseudonym(s) and observation | How the finding affected the task | Feature requirement and named case | Failing test, change commit and retest build | Expected observable improvement |
|---|---|---|---|---|
| PT1: read €1,300 as the price, did not know utilities were extra until a prompt and an idealista check. Also picked a "visual favourite" | PT1 could not say what the flat costs per month or whether it fits the budget, so the choice was not informed | [R7, R8](../specs/2026-11-29-ranking-and-commute/requirements.md), cases U1-U3, N1-N2 | `prototype/eval/pt1-feedback.test.ts` fails on `b22b392`, passes after commit `ee2ec02`. Retest build: live site footer `v2026.12.01-final` (Lovable `0b5c447`) | Unaided, PT1 names the known rent, says utilities are not shown and must be asked, and says affordability cannot be confirmed yet |

**Also changed, not a retest target:** locked homes no longer show a stock "illustrative" photo (R8). These were Unsplash stock photos, not AI images, with a small label. PT1 picked a "visual favourite"; the recording does not show whether that photo was real or stock. **Not changed:** pets. PT1's flat reportedly did not allow pets. The app's pets filter only keeps flats whose listing says pets are allowed, but whether PT1 turned it on is unknown. TODO (team): check the listing and PT1's settings.

**Round 2 plan (from the session summary).** Retest the cost display on the same flat with PT1. First verify the source listing. Before any hint, ask what the flat would cost each month, how that fits the budget, and what still needs checking. Pass = PT1 names the known rent, the unknown extras, and why affordability cannot yet be confirmed, unaided. Record the implemented change and the retest outcome separately.

Select a change supported by a recorded session. Update the linked requirement, write and run a test that captures the failure, then make the smallest change and rerun the test. Record any decision to defer, including its reason.

## Round 2

**TODO (team) before the retest.** Identify the round 1 finding and changed build above. Record the affected task, success threshold and confirmation date. Repeat the same task and prompts with eligible students, recording whether anyone took part in round 1.

| Date, pseudonym, eligibility and consent | Returning or new? | Task outcome and help given | Matches shown, shortlist judgment and next step | Did the original difficulty recur? Evidence and limitations |
|---|---|---|---|---|
| | | | | |

**TODO (team) after the retest.** Report the round 1 and round 2 counts, each with its denominator. Identify what improved, persisted or became harder. Note changes in participants, criteria, inventory or assistance that limit the comparison, and record the next decision.
