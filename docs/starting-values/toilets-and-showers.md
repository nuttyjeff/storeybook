# Toilets, urinals, basins and showers: starting values

**For:** the floor planner, the design review, the area schedule, the consultants' notes and an AI that is linked to StoreyBook.
**Status:** Starting values. Chosen by the owner on 27 December 2026 ("one set for every 10 people"). Open to change.
**These are not Singapore rules, not a legal minimum and not a requirement of any army.** No Singapore source was found that gives a number for offices, training buildings, hostels or barracks. What is a rule stays in `docs/rules/architecture.md` (ARC-20, ARC-38, ARC-60, ARC-66).
**Where the figures were worked out:** `docs/rules-drafts/toilet-norms.md`, read on 27 December 2026 by an AI on public pages. No professional has read it.

## How to edit this file

Change a number in a table, write why in **Owner note** with your initials and the date, and add a line to the Change log. The next build uses it. Keep the heading numbers (SAN-01 and so on), the labels in bold and the words in the first column of each table as they are: the app reads them. "Part" always counts as one more. A number that a person gives for a building comes before everything here.

## Figures

#### SAN-01 · Where people sleep, shared toilets and showers

- **Figure:** For every 10 people or part: 1 WC, 1 shower and 1 basin. For every 25 men or part: 1 urinal. Men and women are counted apart.
- **Applies to:** Barracks, hostels and other sleeping floors with shared toilets.
- **Source:** WC, shower and basin: Australia, National Construction Code 2022, Volume One, F4D2(2), pp. 316 to 323 · https://ncc.abcb.gov.au/sites/default/files/resources/2025/ncc2022-volume-one.pdf. Urinal: the same code gives 1 for each 25 men up to 50; United States, 29 CFR 1910.142(d) gives "for each 25 men" · https://www.law.cornell.edu/cfr/text/29/1910.142. The figure of 10 is also close to the middle of nine published sources (toilet-norms.md).
- **Quote:** "for each 10 residents for whom private facilities are not provided, provide (i) a bath or shower; and (ii) a closet pan; and (iii) a washbasin."
- **Short source:** Australia's National Construction Code 2022, F4D2, and close to the middle of nine published sources
- **Status:** Starting value, in use
- **Owner note:** 27 December 2026: "one set for every 10 people".

| Fitting | People for one |
|---|---|
| WC | 10 |
| Shower | 10 |
| Basin | 10 |
| Urinal, men only | 25 |

#### SAN-02 · Offices and training floors: WCs and basins

- **Figure:** WCs and basins by the number of people, from the table. Men and women are counted apart. For men the WCs come from SAN-03, and the basins from here.
- **Applies to:** Floors where people work or are taught. The people are those who have a desk or a place there. Where the brief says that the building is for more people than that, as in a workshop, the brief's number counts.
- **Source:** United Kingdom, Health and Safety Executive, Workplace health, safety and welfare, Approved Code of Practice L24, paragraphs 197 and 200, Table 1, pp. 39 and 40 · https://www.hse.gov.uk/pubns/priced/l24.pdf
- **Quote:** "An additional toilet and washbasin should be provided for every 25 people above a total of 100 (or fraction of 25)."
- **Short source:** the British code of practice L24, Table 1
- **Status:** Starting value, in use
- **Owner note:**

| People, up to | WCs | Basins |
|---|---|---|
| 5 | 1 | 1 |
| 25 | 2 | 2 |
| 50 | 3 | 3 |
| 75 | 4 | 4 |
| 100 | 5 | 5 |
| Each 25 more | 1 | 1 |

#### SAN-03 · Offices and training floors: men's WCs and urinals

- **Figure:** Men's WCs and urinals by the number of men, from the table.
- **Applies to:** Floors where people work or are taught.
- **Source:** the same code, L24, paragraphs 199 and 200, Table 2, pp. 39 and 40 · https://www.hse.gov.uk/pubns/priced/l24.pdf
- **Quote:** "For toilets only used by men, an additional cubicle for every 50 men (or fraction of 50) above 100 is sufficient, provided at least an equal number of additional urinals are provided."
- **Short source:** the British code of practice L24, Tables 1 and 2
- **Status:** Starting value, in use
- **Owner note:**

| Men, up to | WCs | Urinals |
|---|---|---|
| 15 | 1 | 1 |
| 30 | 2 | 1 |
| 45 | 2 | 2 |
| 60 | 3 | 2 |
| 75 | 3 | 3 |
| 90 | 4 | 3 |
| 100 | 4 | 4 |
| Each 50 more | 1 | 1 |

#### SAN-04 · Dining halls, by floor area

- **Figure:** From the table, by the floor area of the dining hall and its kitchen together. One set serves the whole hall: it is not counted by seats.
- **Applies to:** Dining halls and canteens. The table is a rule only for eating places open to the public (ARC-38). For a hall that only staff or trainees use it is a starting value.
- **Source:** National Environment Agency, Code of Practice on Environmental Health, 2025 Edition, Appendix 2, category (3), p. 34 · https://assets.app.optical.gov.sg/nea/production/published/collections/content_resource/0853e061-c4b0-483c-9b6b-3067ee556178/5261e7ff-db8b-43fa-a7ff-fbdeacf25407.pdf
- **Quote:** "251 sq m to 500 sq m": female WC 2, WHB 1; male WC 1, UR 1, WHB 1.
- **Short source:** NEA's Code of Practice on Environmental Health 2025, Appendix 2, category 3, which is written for eating places open to the public
- **Status:** Starting value, in use
- **Owner note:**

| m2, up to | Women's WCs | Women's basins | Men's WCs | Men's urinals | Men's basins |
|---|---|---|---|---|---|
| 250 | 1 | 1 | 1 | 0 | 1 |
| 500 | 2 | 1 | 1 | 1 | 1 |
| 750 | 3 | 2 | 1 | 2 | 2 |
| 1000 | 5 | 2 | 2 | 3 | 2 |
| 1500 | 6 | 3 | 2 | 4 | 3 |
| 2000 | 8 | 4 | 3 | 5 | 4 |
| 3000 | 9 | 5 | 3 | 6 | 4 |
| 4500 | 11 | 6 | 4 | 7 | 5 |
| Each 1500 more | 2 | 1 | 1 | 1 | 1 |

NEA gives one WC and one basin for all in a hall of up to 250 m2. StoreyBook draws a toilet for men and one for women on every floor, so each has one.

#### SAN-05 · A basin with every toilet

- **Figure:** 1 basin in each toilet room for every 2 WCs and urinals there, and never fewer than 1.
- **Applies to:** Every toilet room StoreyBook draws. Other basins of the count may stand in the shower room.
- **Source:** the same NEA code, Appendix 2(a), p. 32, which encourages it for toilets the public cannot walk into (cl. 2.2.1, p. 10).
- **Quote:** "1 WHB for every 2 count of WCs and/or URs, subject to a minimum of 1."
- **Short source:** NEA's Code of Practice on Environmental Health 2025, Appendix 2(a)
- **Status:** Starting value, in use
- **Owner note:**

| Fittings | For one basin |
|---|---|
| WCs and urinals | 2 |

#### SAN-06 · Workers' dormitories: the Ministry of Manpower's count

- **Figure:** Used only when the person or the brief says that the building is a dormitory for workers. A new one: 1 WC, 1 shower and 1 basin for every 6 people. An older one, with shared toilets: 1 of each for every 15 people, and 1 urinal for every 15 men.
- **Applies to:** Foreign employee dormitories.
- **Source:** Ministry of Manpower, Foreign Employee Dormitories Act Licence Conditions, revised 29 October 2026, LC 7.6, pp. 7, 21 and 34 (older), pp. 47, 61 and 75 (new) · https://file.go.gov.sg/fedalcs.pdf. The urinal: MOM press release of 11 October 2023 · https://www.mom.gov.sg/newsroom/press-releases/2023/1011-dts
- **Quote:** "The Licensee must provide each group of six bed spaces within each living unit with a minimum of one set of en-suite sanitary facilities"
- **Short source:** the Ministry of Manpower's licence conditions of 29 October 2026, LC 7.6
- **Status:** Starting value, in use
- **Caution:** In a new dormitory MOM asks for them inside the living unit. StoreyBook draws them off the corridor and says so. For a licensed dormitory this count is a condition of its licence, not only a starting value: the app says so, and that a qualified person must check it.
- **Owner note:**

| Dormitory | People for one set | Men for one urinal |
|---|---|---|
| New | 6 | 0 |
| Older | 15 | 15 |

#### SAN-07 · Men and women, when nothing is said

- **Figure:** Half and half, said as assumed. A room named for men or for women is counted as that. Where a floor is for men or for women who sleep there, up to 4 others who work on it are taken to use the same toilets.
- **Applies to:** Every floor.
- **Source:** StoreyBook's own starting value.
- **Quote:** none
- **Short source:** StoreyBook's own starting value
- **Status:** Starting value, in use
- **Owner note:**

| Who | Part |
|---|---|
| Men, of 100 | 50 |

## Not here

- **The accessible toilet** is drawn on every floor on top of these counts, as rules ARC-20 and ARC-60 ask.
- **An accessible shower** is drawn on every floor with showers on top of these counts, as rule ARC-97 asks.
- **Showers for people who cycle to work:** no source for a duty was found.
- **Sports halls:** the sources count players, which StoreyBook is not told.

## Change log

- 27 December 2026: first written, from `docs/rules-drafts/toilet-norms.md`. L24 was opened again and its Tables 1 and 2 and paragraphs 197 to 200 read word for word.
- 27 December 2026, on review: every figure compared again with its source. SAN-06 says that the ministry's count is a licence condition; SAN-07 says who uses the toilets of a floor where only men or only women sleep. No number changed.
- 27 December 2026: the accessible shower is a rule in use now (ARC-97), so it is no longer among what is not drawn.
- 29 December 2026: a building for more people than have a place in its rooms has toilets for the number in the brief. A workshop for 40 with 12 desks had them for 12. No figure of the tables changed.
- 29 December 2026: a toilet that an AI draws as an empty room in a place of work is fitted out with the same tables, for the people who sit or dine on that floor, or for the number in the brief. Where neither is known it gets the count of the largest number of people whose cubicles, basins and urinals all go in. No figure of the tables changed.
- 29 December 2026, on review: the same for a toilet by another name (Gents, Ladies, WCs, Lavatory, Bathroom in a place of work), for one whose door comes in a later change, and again when a later change puts a column or a door where the fittings stand. No figure of the tables changed.
