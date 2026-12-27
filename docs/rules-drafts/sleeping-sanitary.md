# Draft for approval: toilets and showers where people sleep

**Status: a draft. Not in use.** Written on 27 Dec 2026 by an AI from public pages of the Ministry of Manpower. No professional has read it. StoreyBook's rules are the files in `docs/rules/`; this folder is not read by the app, the AI or any check.

**Why it came up.** No rule in use gives a number of toilets or showers for a dormitory, a hostel or a barracks. ARC-38 covers public toilets only. So a floor where 108 people sleep can get the toilets of an office floor, and nothing says so.

**Settled on 27 December 2026.** The owner chose one set for every 10 people as a starting value: `docs/starting-values/toilets-and-showers.md`. The planner draws them and says needed and drawn for each floor. The review gives a note where a floor has fewer, and "Should fix", as before, only under one of each for every 15 people (`FIN.beds` in `src/app/469-review-tools.js`). The draft rules below stay drafts.

## The draft rules

#### DRAFT-SLP-1 · One set of sanitary facilities for every 15 people, dormitory with shared toilets

- **Rule:** Where people sleep, provide at least one set of sanitary facilities for every 15 residents. A set is one water closet, one shower point and one wash basin.
- **Applies to:** At source: foreign employee dormitories whose permission was applied for before 18 September 2021 (licence condition sets A1, A2 and A3). For hostels, barracks and other dormitories it is a comparison only: no public Singapore source was found that sets a number for them.
- **Source:** Ministry of Manpower, Foreign Employee Dormitories Act Licence Conditions, revised edition 29 October 2026, Set A1 (Class 1), LC 7.6, p. 7; the same words in Set A2, p. 21, and Set A3, p. 34 · https://file.go.gov.sg/fedalcs.pdf
- **Quote:** "The Licensee must provide a minimum of one set of sanitary facilities per 15 residents. Each set of sanitary facilities must include a water closet (i.e. toilet bowl), a shower point and a hand wash basin."
- **Checked:** Read at source on 27 Dec 2026, by an AI.
- **Status:** Draft, not in use
- **App check:** Beds drawn on a floor against the WCs, showers and wash basins on it.
- **Caution:** This is the older standard. Most dormitories under it are to move to one set for every 6 residents by 2030 (MOM press release of 11 October 2023, below), so it suits an existing building better than a new one.
- **Owner note:**

#### DRAFT-SLP-2 · One set in the room for every 6 bed spaces, new foreign employee dormitory

- **Rule:** In each living unit provide, for each group of six bed spaces, at least one en-suite set of sanitary facilities: one water closet, one shower point and one wash basin.
- **Applies to:** Foreign employee dormitories whose permission was applied for on or after 18 September 2021 (sets B1, B2 and B3).
- **Source:** the same licence conditions, Set B1 (Class 1), LC 7.6, p. 47; Set B2, p. 61; Set B3, p. 75 · https://file.go.gov.sg/fedalcs.pdf. The ministry's page on the New Dormitory Standards gives the same ratio, with 1 set for 7 residents as a relaxation from 1 January 2027 to 31 January 2030 · https://www.mom.gov.sg/passes-and-permits/work-permit-for-foreign-worker/housing/requirements-for-dormitory-operators/new-dormitory-standards
- **Quote:** "The Licensee must provide each group of six bed spaces within each living unit with a minimum of one set of en-suite sanitary facilities, which must include a water closet (i.e. toilet bowl), a shower point and a hand wash basin."
- **Checked:** Read at source on 27 Dec 2026, by an AI.
- **Status:** Draft, not in use
- **App check:** Needs a toilet inside each sleeping room, which the planner does not draw today.
- **Caution:** It asks for the toilets inside the sleeping room. StoreyBook draws them shared, off the corridor.
- **Owner note:**

#### DRAFT-SLP-3 · Men and women apart

- **Rule:** Where men and women both live in a dormitory, each sleeping unit and its sanitary facilities are for one of them only, and the other cannot get to them.
- **Applies to:** Foreign employee dormitories.
- **Source:** the same licence conditions, Set A1, LC 7.9, p. 7 · https://file.go.gov.sg/fedalcs.pdf
- **Quote:** "If there are both male and female residents in the dormitory, each living unit and its sanitary facilities must be segregated for residents of different sex to ensure privacy."
- **Checked:** Read at source on 27 Dec 2026, by an AI.
- **Status:** Draft, not in use
- **App check:** Advice only.
- **Owner note:**

## What was looked at

| Source | What it gives |
|---|---|
| MOM, Foreign Employee Dormitories Act Licence Conditions, 29 October 2026 | the two ratios above |
| MOM, New Dormitory Standards, and the press release of 11 October 2023 · https://www.mom.gov.sg/newsroom/press-releases/2023/1011-dts | the same ratios, side by side: 15 before, 6 for the interim and the new standards |
| NEA, Code of Practice on Environmental Health 2025, Appendix 2 (already ARC-38) | public toilets only, and "sufficient" for places not listed |
| A search for hostels | no public Singapore source with a number was found |

No military requirement was looked for or is given here.

## What the owner is asked

1. Use DRAFT-SLP-1 for floors with shared toilets, as a check that says "Should fix"? *(recommended: it is the only public Singapore number for shared toilets. It can be changed at any time.)*
2. Or 1 for every 6 for new buildings too, though the source means toilets inside the room? The toilets of a floor of 108 people go from 8 sets to 18, and the floor grows.
3. Or no number: the review then says only how many there are, and the person decides.
