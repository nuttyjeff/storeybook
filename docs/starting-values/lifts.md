# Passenger lifts: starting values

**For:** the floor planner, the design review, the report, the Schedule, the consultants' notes and an AI that is linked to StoreyBook.
**Status:** Starting values. Chosen by the owner on 27 December 2026 ("Usual office standard"). Open to change.
**These are not Singapore rules, not a legal minimum and not a requirement of any army.** Singapore law gives no number of lifts for so many people. What it does ask for is in `docs/rules/`: fire lifts and an evacuation lift (MEC-11), a lift for wheelchair users (ARC-21). Those are drawn first and count towards the total.
**The real number comes from a lift consultant's traffic study.** The app says so wherever it tells the number.
**Where the figures were worked out:** `docs/rules-drafts/lift-norms.md`, read on 27 December 2026 by an AI on public pages. No professional has read it. The numbers in the tables are fitted to the published service levels; no source prints them.

## How to edit this file

Change a number in a table, write why in **Owner note** with your initials and the date, and add a line to the Change log. The next build uses it. Keep the heading numbers (LFT-01 and so on), the labels in bold and the words in the first column of each table as they are: the app reads them. Every count takes the larger of its two lines, and a part always counts as one more. Storeys are those above ground, the ground floor included. A building of one storey has no lift. A number that a person gives for a building comes before everything here, but never goes below what the law asks for.

## Figures

#### LFT-01 · Where people work or are taught

- **Figure:** One lift for every 175 people or one for every 4 storeys, whichever is more. At least 2, but for small, low buildings (LFT-05).
- **Applies to:** Offices, training buildings and every other building where nobody sleeps.
- **Source:** Fitted to the middle of the published service levels: the BCO Guide to Specification (12% of the people in 5 minutes, about 30 seconds between lifts), CIBSE Guide D as copied by Hong Kong University, the University of Queensland's lift standard DS-11 and India's IS 14665. All in `docs/rules-drafts/lift-norms.md`, sources 4 to 11.
- **Quote:** "12% (85% up/10% down/5% interfloors)"
- **Short source:** fitted to the usual office standard, 12% of the people in 5 minutes and about 30 seconds between lifts (BCO, CIBSE)
- **Status:** Starting value, in use
- **Owner note:** 27 December 2026: "Usual office standard".

| What | Figure |
|---|---|
| People for one lift | 175 |
| Storeys for one lift | 4 |
| At least | 2 |
| That least holds from this many storeys | 2 |

#### LFT-02 · Where people sleep

- **Figure:** One lift for every 200 beds or one for every 5 storeys, whichever is more. At least 2 from 4 storeys, so that one is left when the other stops.
- **Applies to:** Barracks, hostels and hotels. In such a building the beds are counted, and the desks of any offices in it. Classrooms, dining halls and lounges are for the same people.
- **Source:** Fitted to the student housing line of the University of Queensland's DS-11 and the hostel line of Canadian Building Digest 190. The second lift: the housing guide of the US Navy and Marine Corps, FC 4-721-10N, para 3-30.8, an old and foreign figure and no Singapore military requirement. `docs/rules-drafts/lift-norms.md`, sources 7, 9 and 12.
- **Quote:** "Two elevators are required for buildings 4-5 stories"
- **Short source:** fitted to published figures for student housing and hostels
- **Status:** Starting value, in use
- **Owner note:**

| What | Figure |
|---|---|
| Beds for one lift | 200 |
| Storeys for one lift | 5 |
| At least | 2 |
| That least holds from this many storeys | 4 |

#### LFT-03 · Homes

- **Figure:** One lift for every 80 homes or one for every 15 storeys, whichever is more. At least 2 from 8 storeys.
- **Applies to:** Flats and condominiums.
- **Source:** Fitted to the figures of AdSimulo, a lift traffic company (one lift for every 40 to 90 homes; its own table gives 3 lifts for 40 floors and 240 homes), and CIBSE Guide D. The second lift: the London Housing Design Guide, interim edition, 2010, para 3.2. `docs/rules-drafts/lift-norms.md`, sources 5, 6 and 13.
- **Quote:** "at least two lifts per core are required for any dwellings on or above the seventh floor (eighth storey)"
- **Short source:** fitted to published figures for blocks of homes
- **Status:** Starting value, in use
- **Owner note:**

| What | Figure |
|---|---|
| Homes for one lift | 80 |
| Storeys for one lift | 15 |
| At least | 2 |
| That least holds from this many storeys | 8 |

#### LFT-04 · One group of lifts

- **Figure:** StoreyBook draws one group, of 6 lifts at most. Where the count comes to more it draws 6, and says that the building needs a second group and a lift consultant.
- **Applies to:** Every building.
- **Source:** StoreyBook's own starting value.
- **Quote:** none
- **Short source:** StoreyBook's own starting value
- **Status:** Starting value, in use
- **Owner note:**

| What | Figure |
|---|---|
| Lifts in one group | 6 |

#### LFT-05 · Small, low buildings where people work or are taught

- **Figure:** One lift in a building of up to 3 storeys and up to 100 people. Above either limit LFT-01 holds.
- **Applies to:** The buildings of LFT-01. Where people sleep one lift is the least up to 3 storeys already (LFT-02), and in homes up to 7 (LFT-03).
- **Source:** StoreyBook's own starting value, chosen by the owner on 29 December 2026. Not from a code.
- **Quote:** none
- **Short source:** StoreyBook's own starting value for small, low buildings, not from a code
- **Status:** Starting value, in use
- **Owner note:** 29 December 2026: "One lift". While that lift is serviced people take the stairs, and a wheelchair user cannot go up.

| What | Figure |
|---|---|
| Storeys, up to | 3 |
| People, up to | 100 |
| Lifts in such a building | 1 |

## Not here

- **Goods lifts, bed lifts and car park lifts** are on top of these counts, and are not drawn.
- **The size and speed of the lifts.** Every lift is the same item of the library, a shaft of 2.4 x 2.5 m. The size of the car is for the lift consultant.
- **A small building with one staircase** has a core that holds one lift. The app draws that one and says what the count comes to.

## Change log

- 29 December 2026: LFT-05 added, one lift in a building of up to 3 storeys and 100 people, chosen by the owner. An office for 40 people had places for 10 desks beside two lifts, and for 38 with one stair and one lift.
- 27 December 2026: first written, from `docs/rules-drafts/lift-norms.md`.
