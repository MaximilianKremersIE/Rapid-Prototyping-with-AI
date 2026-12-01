---
name: market-sizing
description: Sourced count of new international bachelor's students per year at IE University, Madrid-campus scenarios, an estimated 900 to 1,200 private renters, what is still unconfirmed (master's intake, campus split, housing shares) and expansion to other Madrid universities
sources: [../../evidence-log/opportunity.md, ../../evidence-log/assumptions.md, ../../evidence-log/personas/ai-persona-01.md, Ministry of Science, Innovation and Universities SIIU tables accessed 2026-10-12, web research accessed 2026-10-12 and 2026-12-01]
aliases: [market size, IE funnel, ~9,570 replacement]
---

# Market sizing

How many international students a year arrive at IE University Madrid and need to rent privately. Replaces the previous unsourced figure "~9,570" in [opportunity.md](../../evidence-log/opportunity.md#target-user). Tests the Area 3 assumption "target universities have enough international students" ([assumptions.md](../../evidence-log/assumptions.md#area-3-vendor--market-viability)).

## Result

| Measure | Value | Status |
|---|---|---|
| New bachelor's students at IE, foreign nationality, both campuses, 2024-25 | **1,731** | SOURCED [M2] |
| …of whom on the Madrid campus | **~1,300 to ~1,370** | PROVISIONAL SCENARIOS: depends on an unconfirmed Segovia split |
| New master's students at IE, foreign nationality | Unresolved | No published per-university master's intake |
| **New foreign bachelor's students on the Madrid campus needing a private rental each year** | **~900 to ~1,200** | ESTIMATE added 2026-12-01: rests on the campus scenarios and an assumed 10–30% living with family or in residences. Master's students not included |

**Previous figure.** opportunity.md gave "~9,570 target students", described as about 10,000 new students plus 1,000 transfers, minus ~13% local students, with no source. We could not find where it came from. Ministry data does not support "10,000 new students": IE had 2,139 new bachelor's students in 2024-25 [M2]. Total official enrolment that year was 9,939 (7,658 bachelor's + 2,281 master's) [M3][M4], but we have no evidence the old figure was based on it.

## Definitions

- **New student (new entrant):** first enrolment in a degree at that university that year ("estudiantes de nuevo ingreso" [M2]). Not the same as **total enrolment**, which counts every year of study. The two are never added together here.
- **International:** **foreign nationality** in the Ministry data. Not the same as living abroad: some foreign nationals already live in Spain, and some Spaniards live abroad. Not adjusted.
- **Official degrees only.** IE's non-official programmes, exchange and visiting students, and summer school are not in the Ministry data.

## Funnel

### Sourced steps (bachelor's, IE, 2024-25)

Latest published Ministry data, academic year 2024-25 (files created December 2025).

| Step | Number | Source |
|---|---|---|
| A. New bachelor's students at IE | 2,139 | [M2] |
| B. Minus Spanish nationals (408) | **1,731** foreign (81%) | [M2] |

Trend: new IE bachelor's students rose from 1,627 (2021-22) to 2,139 (2024-25) [M2].

### Provisional step: remove the Segovia campus

IE describes Segovia as an undergraduate campus [M5]. **No source gives the number of new students by campus.** The only Segovia figure we found is total enrolment: a December 2025 news article reports more than 1,600 students on the Segovia campus, 90% of them foreign [M6]. IE had 5,770 foreign bachelor's students across all years in 2024-25 (7,658 total minus 1,888 Spanish) [M3].

Both scenarios **assume new students split between campuses the same way as all enrolled students**. That assumption is not confirmed.

| Scenario | Segovia share of foreign bachelor's students | New foreign bachelor's students, Madrid campus |
|---|---|---|
| A: the 90% foreign figure holds | 1,600 × 90% ÷ 5,770 = 25% | 1,731 × 75% = **1,298** |
| B: Segovia has IE's average foreign share | 1,600 ÷ 7,658 = 21% | 1,731 × 79% = **1,367** |

The Segovia count is from 2025-26 and the IE totals from 2024-25, so the shares are approximate. TODO (team): ask IE Admissions for new students by campus and nationality.

### Unresolved: master's students

The Ministry publishes master's **enrolment** per university, not master's new entrants. In 2024-25 IE had 2,281 official master's students, 1,633 of them foreign; 60% of IE master's students were full-time in 2023-24 (2024-25 not published) [M4]. That count covers every student enrolled that year, so we do not add it to new bachelor's students. Converting it to annual intake would need programme lengths we have not sourced.

TODO (team): ask IE Admissions for new master's students by campus, nationality and format (full-time, part-time, blended).

### Unresolved: students who won't need a private rental

Students living with family and students in residences must come out of the total. These are separate living arrangements, so subtract both as shares of the same total rather than one after the other.

| Step | What we found | Status |
|---|---|---|
| Living with family in Madrid | No source for IE or for foreign-nationality students in Madrid | TODO (team): add "Who do you live with?" to the [student survey](../research/student-survey.md); ask IE Student Services (ieustudentservices@ie.edu) whether they hold this data |
| Living in a student residence | No IE figure. Context only: purpose-built beds equal **7.8%** of on-site students in Madrid (all students, not only international) [M7]. In a 2023 survey of exchange students, **2%** of those in Spain lived in university-run housing [M8]. IE recommends residences and says they fill up quickly [M5] | TODO (team): ask IE Student Services how many new students book a residence through Beyond Campus or IE-recommended residences |

### Estimated step: private renters (added 2026-12-01, ESTIMATE)

No source gives the share of IE's foreign students who live with family or in a residence. We **assume 10% to 30%** do, so 70% to 90% need a private rental. The range is our choice, not a measurement.

| Case | Madrid-campus new foreign bachelor's students | Share renting privately | Result |
|---|---|---|---|
| Low | 1,298 (scenario A) | 70% | **909** |
| High | 1,367 (scenario B) | 90% | **1,230** |

Context for the assumption, none of it specific to IE's foreign students: 4.1% of Spanish higher-education students live in residences and 51.2% with parents (EUROSTUDENT 8, as reported by [University World News](https://www.universityworldnews.com/post.php?story=20261021121448767); the parents figure mostly reflects home students, so we do not apply it to arrivals); 2% of exchange students in Spain used university-run housing [M8]. An AI agent did this step and no team member has checked it.

IE's [2024-25 annual report](https://docs.ie.edu/university/Memorias-generales/MEMORIA-GENERAL-IE-UNIVERSIDAD-2024-2025.pdf) (section 8.1, accessed 2026-12-01) also gives 2,139 new bachelor's students. We found no master's intake or campus split in that section.

This is a count of people who may need to rent. It is not a count of customers.

## Expansion: other Madrid universities

New bachelor's students at universities in the Community of Madrid, on-site, 2024-25 [M9]. IE is counted under Castilla y León in this table, not Madrid, so it is not double counted: Castilla y León's private total (6,419) is exactly IE (2,139) plus the four other private universities based there (1,221 + 1,451 + 924 + 684) [M9][M2].

| Measure | Number | Type | Note |
|---|---|---|---|
| New bachelor's students, Madrid universities, on-site | 67,756 | New entrants, 2024-25 | [M9] |
| …foreign nationality | **8,328** | New entrants, 2024-25 | [M9]. Upper bound: at public universities many foreign nationals already live in Madrid |
| Bachelor's students at Madrid-region centres whose usual residence is abroad | 14,065 (2,724 public, 11,341 private) | **Total enrolment**, 2023-24 | [M10]. Closer to "moved here to study" than nationality. May include IE's Madrid students; not confirmed |
| Official master's students, Madrid universities, on-site, foreign nationality | 14,580 | **Total enrolment**, 2024-25 | [M11] |

The rows are different measures and are not added together.

Largest foreign-nationality intakes of new bachelor's students, 2024-25 [M2]:

| University | New bachelor's students | Foreign nationality |
|---|---|---|
| Universidad Europea de Madrid | 5,101 | 2,210 |
| Universidad Complutense de Madrid | 11,873 | 1,406 |
| IE University (both campuses) | 2,139 | 1,731 |
| Universidad Rey Juan Carlos | 9,058 | 692 |
| Universidad Alfonso X El Sabio | 3,103 | 603 |
| Universidad San Pablo-CEU | 2,498 | 544 |

Universidad Europea de Madrid takes in more new foreign-nationality bachelor's students than IE. TODO (team): check how many of them live abroad before arrival before treating it as the next market.

## Limits of this sizing

- Nationality is a proxy for "moving to Madrid to study"; it overstates the market at universities with many resident foreign nationals.
- IE's non-official programmes and exchange students are outside the Ministry data. TODO (team): ask IE Admissions for new intake by campus, programme type and country of residence.
- The Madrid-campus figures rest on one news article and an unconfirmed assumption about how new students split between campuses.

## Sources

Accessed dates are the dates we opened or downloaded each source (UTC).

| # | Source | Accessed |
|---|---|---|
| M1 | Fundación Consejo España India, "IE University begins the academic year with 90% international students", 10 Sep 2025 (patron news reproducing IE's announcement): https://www.spain-india.org/en/news_article/ie_university_begins_the_academic_year_with_90_international_students | 2026-10-12 |
| M2 | Ministry of Science, Innovation and Universities, SIIU, Estadística de Estudiantes Universitarios, "Estudiantes de nuevo ingreso en Grado por sexo, zona de nacionalidad y rama de enseñanza", results by university, 2015-16 to 2024-25. Index: https://estadisticas.ciencia.gob.es/dynPx/inebase/index.htm?type=pcaxis&path=%2FUniversitaria%2FAlumnado%2FEEU_2025%2FGradoCiclo%2FNuevoIngreso%2F&file=pcaxis&l=s0 · File: https://estadisticas.ciencia.gob.es/jaxiPx/files/_px/es/px/Universitaria/Alumnado/EEU_2025/GradoCiclo/NuevoIngreso/3_2_Mat_Sex_Nac_Rama_Univ.px | 2026-10-12 |
| M3 | Same statistic, "Matriculados por nivel académico, tipo de centro, sexo, zona de nacionalidad y rama de enseñanza", results by university. File: https://estadisticas.ciencia.gob.es/jaxiPx/files/_px/es/px/Universitaria/Alumnado/EEU_2025/GradoCiclo/Matriculados/3_2_Mat_Sex_Nac_Rama_Univ.px | 2026-10-12 |
| M4 | Same statistic, Máster, enrolment by nationality and by study dedication, results by university. Index: https://estadisticas.ciencia.gob.es/dynPx/inebase/index.htm?type=pcaxis&path=%2FUniversitaria%2FAlumnado%2FEEU_2025%2FMaster%2FMatriculados%2F&file=pcaxis&l=s0 · Files: https://estadisticas.ciencia.gob.es/jaxiPx/files/_px/es/px/Universitaria/Alumnado/EEU_2025/Master/Matriculados/3_2_Mat_Master_Sex_Nac_Rama_Univ.px and https://estadisticas.ciencia.gob.es/jaxiPx/files/_px/es/px/Universitaria/Alumnado/EEU_2025/Master/Matriculados/3_3_Mat_Master_Sex_Ded_Rama_Univ.px | 2026-10-12 |
| M5 | IE University, Our Spaces: https://www.ie.edu/our-spaces/ and Living in Madrid: https://www.ie.edu/student-services/living-in-madrid/ | 2026-10-12 |
| M6 | Nortes, "¿Qué pasa cuando una universidad privada atrae a pijos de todo el mundo a tu ciudad?", 15 Dec 2025: https://www.nortes.me/2025/12/15/que-pasa-cuando-una-universidad-privada-atrae-a-pijos-de-todo-el-mundo-a-tu-ciudad/ | 2026-10-12 |
| M7 | Savills Research, "Student Housing in Spain" (Spotlight, 2024), p. 6: https://pdf.euro.savills.co.uk/spain/nat-eng-2024/spotligh-pbsa-2024--eng.pdf | 2026-10-12 |
| M8 | ESU and ESN, "International student housing: How are exchange students in Europe navigating the housing crisis?" (2023), p. 7: https://files.eric.ed.gov/fulltext/ED642149.pdf | 2026-10-12 |
| M9 | Same statistic as M2, results by autonomous community, 2024-25. File: https://estadisticas.ciencia.gob.es/jaxiPx/files/_px/es/px/Universitaria/Alumnado/EEU_2025/GradoCiclo/NuevoIngreso/2_2_Mat_Sex_Nac_Rama_CA.px | 2026-10-12 |
| M10 | Same statistic as M3, enrolment by usual region of residence and region of centre, 2023-24 (latest year in this table). File: https://estadisticas.ciencia.gob.es/jaxiPx/files/_px/es/px/Universitaria/Alumnado/EEU_2025/GradoCiclo/Matriculados/2_10_Mat_Sex_Rama_CARes_CACentro.px | 2026-10-12 |
| M11 | Same statistic as M4, results by autonomous community, 2024-25. File: https://estadisticas.ciencia.gob.es/jaxiPx/files/_px/es/px/Universitaria/Alumnado/EEU_2025/Master/Matriculados/2_2_Mat_Master_Sex_Nac_Rama_CA.px | 2026-10-12 |

> **So what**
> The only sourced annual figure is 1,731 new international bachelor's students a year at IE across both campuses. The Madrid-campus share (~1,300–1,370) is a provisional scenario, and the ~900–1,200 who may need a private rental is an estimate resting on an assumed housing share. As a recruitment choice, pilot with new bachelor's students on the Madrid campus, the group closest to what we can count; its exact size remains provisional, quote 900–1,200 only with the word estimate until the team has IE's intake by campus and a real housing share; plan a second university early (Universidad Europea de Madrid and Complutense have the next-largest foreign intakes).
> Linked assumption: "target universities have enough international students" ([Area 3](../../evidence-log/assumptions.md#area-3-vendor--market-viability)).
