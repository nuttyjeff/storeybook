# How many passenger lifts? And may sleeping floors count beds for their stairs?

**The owner chose A on 27 December 2026** ("Usual office standard"). The figures in use are in `docs/starting-values/lifts.md`; this file is where they were worked out, and the app does not read it. Lines that say "today" mean the app before that day. Read on 27 December 2026 by an AI on public pages, not by an engineer. Singapore law fixes a few lifts (one passenger lift from 5 storeys, fire lifts over 24 m). It gives **no number of lifts for so many people**. Any such number is a **starting value** and the app must call it that. The real count comes from a lift consultant's traffic study.

## The answer in short

1. **The app's one lift for every 250 people is a real rule of thumb, at the lean end.** A lift traffic company prints "one passenger lift ... for every 250 to 300 office users". But the sources that set a service level ask for more: **about 3 lifts, not 2, for 8 storeys and 400 people; about 6, not 4, for 20 storeys and 1,000.**
2. **People alone is the wrong measure.** Storeys matter as much, because each lift takes longer to come back. The app counts only people, and never draws more than 6.
3. **Where people sleep, breakdown decides, not traffic.** One lift can carry 240 beds on 4 storeys. The second is there for the day the first one stops.
4. **Tall homes come out right today**, by luck: 3 lifts for 240 homes on 40 storeys.
5. **Recommended:** offices, one lift for every 175 people and one for every 4 storeys, whichever is more, never under 2. Hostels and homes have their own short lines below.
6. **Stairs by beds: no, not to get fewer.** SCDF's Fire Code counts a dormitory by floor area. Beds can only push the count up. The code's words also changed on 1 March 2026, and the app's rule ARC-48 is behind.

Words used. **Interval** = seconds between one lift leaving the ground floor and the next. **5-minute share** = the part of the building's people the lifts can carry in the busiest 5 minutes. **Storeys** include the ground floor.

## The four buildings, worked through each source

Each cell is the least number of passenger lifts that meets that source. Except for the lines that give a count themselves, **the sum is mine** (method below), so treat a cell as right to about one lift.

| Source and what it asks | Offices, 8 storeys, 400 people | Offices, 20 storeys, 1,000 people | Hostel or barracks, 4 storeys, 240 beds | Homes, 40 storeys, 240 homes, 720 people |
|---|---|---|---|---|
| British office guide (BCO): 12% in 5 minutes, about 30 s interval | 3 | 6 | - | - |
| British engineers' guide (CIBSE), as copied by Hong Kong University: offices 11 to 15%, 25 to 30 s; hotels 10 to 15%, 30 to 50 s; flats 5 to 7%, 40 to 90 s | 3 | 6 to 7 | 2 (hotel figure) | 3 to 4 |
| The same, prestige offices: 15 to 17%, 20 to 25 s | 4 | 8 | - | - |
| International standard ISO 8100-32, second hand: offices 12%, 30 s; homes 6%, 60 s | 3 | 6 | - | 3 |
| Australia, University of Queensland: offices 13%, under 30 s; student housing 8%, under 40 s | 3 | 7 (6 just miss, 33 s) | 2 | - |
| Canada, research council, 1977: offices 12 to 15%, 25 to 30 s; hostels 10 to 15%, 50 to 70 s; flats 5 to 8%, 50 to 80 s | 3 | 6 to 7 | 1 to 2 | 3 to 4 |
| US, veterans' department: offices 12%, under 45 s | 3 (2 just miss, 49 s) | 6 | - | - |
| India, IS 14665: shared offices 10 to 15%, "fair" up to 40 s; homes 7.5% | 3 | 5 to 7 | - | 4 |
| India, one company in the whole building: 15 to 25% | 3 or more | 7 or more | - | - |
| Rule of thumb: 1 for 250 to 300 office users; 1 for 40 to 90 homes | 2 | 4 | - | 3 to 6 |
| *US Navy housing guide, 2012: a flat count* | - | - | 1 | - |
| *US Marine Corps housing, same guide: 1 lift for 2 to 3 storeys, 2 for 4 to 5, 3 for 6 to 7, 4 from 8* | - | - | 2 | - |
| *London housing guide, 2010: at least 2 from the 8th storey* | - | - | - | 2 at least |
| **Middle** | **3** | **6** | **2** | **3** |
| **Range** | 2 to 4 | 4 to 8 | 1 to 2 | 2 to 6 |
| **StoreyBook today** | 2 | 4 | 1, or 2 where the largest floor is over 500 m2 | 3 by the same sum |

Notes.

- The US service housing lines are old, foreign, and **not a Singapore military requirement**.
- Homes: 6 on each floor and 3 people in each are my assumptions, so that there is something to count. With 8 homes a floor (320 homes) it is 4 lifts.
- Goods lifts, bed lifts and car park lifts are on top.

### How well the sources agree

- **Offices: closely.** Every service level read falls between 10 and 17% in 5 minutes and 20 to 45 seconds, but for India's figure for one company alone (up to 25%). Only the rule of thumb gives fewer lifts. India's standard works its own example: 1,400 people on 14 upper floors get 8.3% and 41 s from 4 lifts, and 12% and 27.6 s from 6. That is one large lift (20 people) for 233 people, and the app would draw 6 there too.
- **Sleeping: they do not.** The one hostel figure and the one student housing figure differ on the interval by nearly double. No Singapore figure was found.
- **Homes: they agree on the traffic** (5 to 8%), less on how long people may wait.

### What the present count means in use

| | Interval | 5-minute share | Usual aim |
|---|---|---|---|
| 8 storeys, 400 people: **2 lifts (today)** | 49 s | 15% | 30 s, 12% |
| 3 lifts | 23 s | 23% | |
| 20 storeys, 1,000 people: **4 lifts (today)** | 50 s | 8.6%: a queue every morning | 30 s, 12% |
| 6 lifts | 30 s | 13% | |
| 4 storeys, 240 beds: 1 lift | 52 s | 22% | 50 to 70 s, 10 to 15% |
| 40 storeys, 720 people: 3 lifts | 58 s | 6.6% | 60 s, 6% |

## What is binding in Singapore

| Lift | When | Source |
|---|---|---|
| At least one passenger lift | 5 or more storeys, counting ground and basements (HOM-66) | BCA Approved Document V7.08, K.2.1, p. 38: "A building comprising 5 or more storeys (including the ground level and any basement level) must be provided with at least one passenger lift." |
| At least one accessible lift, to every level meant for wheelchair users | Wherever there is a passenger lift (ARC-21) | BCA Code on Accessibility 2025, cl. 4.9.1.1, as quoted in the app's rules; not opened again today |
| Two fire lifts | Every building but houses and flats, once the top habitable floor is over 24 m (MEC-11) | SCDF Fire Code 2023, cl. 6.6.4b.(1): "at least two fire lifts if the habitable height exceeds 24m" |
| One fire lift, two above 40 storeys | Flats over 24 m | cl. 6.6.4b.(2) |
| Two fire lifts | Basement more than 9 m deep, all but houses | cl. 6.6.4b.(3) |
| Enough fire lifts that every part of a floor is within 60 m of a fire lift door | Where two fire lifts are needed | cl. 6.6.4c.(3): "any part of a storey of the building is within 60m coverage from the fire lift door" |
| An evacuation lift | Over 24 m, or open to people with disabilities, with exceptions; not houses or flats | cl. 6.6.5. One of two fire lifts may serve. |

What this means for the four buildings:

- **8-storey office:** at 4 m a storey its top floor is 28 m up, so two fire lifts. With 2 lifts in all, both would be fire lifts.
- **20-storey office:** two of its 6.
- **4-storey hostel:** the law asks for no lift by storeys. If it has one, it is accessible.
- **40-storey homes:** one fire lift. The 41st storey makes it two, with a larger car (1.7 x 1.5 m).

A fire lift may share the count: the code bars goods lifts from being fire lifts, not passenger lifts, and lets them share a shaft. That it may carry people every day is my reading and normal practice, not a sentence in the clause.

## The choices

The same in each: the brief always wins; the law's lifts are drawn first and count towards the total; the count is shown as "a starting value, to be checked by a lift consultant"; past 6 lifts the app says that the building needs a second group.

| | **A. Good (recommended)** | B. Leave as it is | C. Prestige |
|---|---|---|---|
| Offices, training | the more of 1 for 175 people and 1 for 4 storeys, at least 2 | 1 for 250 people, 2 to 6 | the more of 1 for 125 people and 1 for 4 storeys, at least 2 |
| Where people sleep | the more of 1 for 200 beds and 1 for 5 storeys, at least 2 from 4 storeys | the same 250 | as A |
| Homes | the more of 1 for 80 homes and 1 for 15 storeys, at least 2 from 8 storeys | the same 250 | 1 for 60 homes, at least 2 |
| 8 storeys, 400 people | 3 | 2 | 4 |
| 20 storeys, 1,000 people | 6 | 4 | 8, in two groups |
| 4 storeys, 240 beds | 2 | 1 or 2 | 2 |
| 40 storeys, 240 homes | 3 | 3 | 4 |
| **More floor than today, whole building** | 110 m2 / 560 m2 / 0 to 55 m2 / none | none | 225 m2 / 1,120 m2 / 0 to 55 m2 / 560 m2 |

**Floor for one more lift: about 14 m2 on every storey** in the app's own core: a shaft of 2.4 x 2.5 m (6 m2) and its strip of lobby (6 to 9 m2). In URA's count of gross floor area the shaft counts once only, at its lowest floor (QS-09); the lobby counts on every floor.

- **A** gives the ordinary office standard. In the 20-storey office the 560 m2 is roughly 4% of the building.
- **B** costs nothing and stands on a printed rule of thumb, but in a 20-storey office people queue each morning, and a consultant is likely to ask for two more shafts. A core is one of the hardest things to widen later.
- **C** is for a bank's headquarters. It is more than an ordinary office or a camp building needs.

**Why A:** it matches the middle of all the sources in all four buildings. I tried its office line on 24 sizes from 4 to 25 storeys against the full sum: it stays within one lift for up to 1,500 people, and runs lean above that. It misses by one on the low side at 10 storeys and 500 people (3 against 4). The numbers 175, 200, 80, 4, 5 and 15 are **mine, fitted to that sum**. No source prints them. It is one line to change later, and saved plans keep the core they were drawn with.

If the owner would rather not have fitted numbers, the app could do the sum itself: people, storeys, 12% and 30 seconds. It is exact and shows its reasons, but there are more figures to explain (car size, speed, doors).

## How the sum was done

The classic morning sum, as in India's standard: one lift's round trip = travel + stops + people getting in and out; interval = round trip / number of lifts; 5-minute share = 300 x people in a car / interval / people served.

- My assumptions: cars 80% full at most; 13-person cars, 17 in the 20-storey office; 1.0, 1.6, 2.5 and 4.0 m/s for 4, 8, 20 and 40 storeys; 4.0 m a storey in offices, 3.6 in the hostel, 3.15 in homes; 6 s for doors at each stop, plus slowing down; 1.2 s a person each way. People on the ground floor take no lift.
- Checked on two printed examples. India's: 183 s round trip against its 165. AdSimulo's 20 storeys of homes: 44 s interval against its 42. So my sum leans about 5 to 10% to the careful side. Six lifts in the 20-storey office only just make 30 s, and with 13-person cars it would be 7.
- It is not a simulation. It leaves out lunch hour, which can be harder than the morning, canteens, basements and "tell it your floor" lift panels, which do better.

---

# May stairs where people sleep be counted by beds?

**No, not in order to have fewer.** SCDF counts the people of a dormitory by floor area.

**The clause.** Fire Code 2023, cl. 1.4.77, PDF p. 11, and the same on SCDF's live page (updated 3 September 2026):

> "Occupant load" of a building, or part thereof, refers to the total number of persons that can occupy such a building, or part thereof, at any one time. The "occupant load" shall be determined by:
> a. multiplying the floor area(s) available for occupation with the appropriate areas per person as stated in Table 1.4B, unless prior approval is obtained from SCDF for any other occupancy load factors not stated in this table, or
> b. the number of fixed seating, if applicable, for assembly occupancies.

So there are three doors, and beds fit none: the table's factor; a factor SCDF has approved beforehand; or fixed seats in places of assembly. (It says "multiplying"; it can only mean dividing.)

**The table.** Table 1.4B as it now stands, on SCDF's live page, brought in by the circular of 1 September 2025, effective 1 March 2026:

| Guestroom / accommodation unit | m2 for each person | Remark, word for word |
|---|---|---|
| Dormitory | 4.2 | "or occupant load factor between 3.6m2/person and 4.2m2/person if permitted by the authority having jurisdiction (sleeping area & living area only, excluding toilet, etc.)" |
| Hotel, boarding house, serviced apartment, student hostel, staff hostel/quarter | 15 | "min. 2 persons per room or 15m2/person, whichever OL is higher" |
| Backpacker hotel/hostel | 3 | "max. 20 persons per room (including living area and excluding toilet, etc.)" |
| Capsule hotel | 3 | "maximum AFA of not exceeding 60m2; and occupant load not exceeding 20 persons per guestroom" |

The note under it: "Usage of other occupancy load factor is only allowed if permitted by SCDF". The range from 3.6 gives **more** people for the same room, not fewer.

**Workers' dormitories**, cl. 9.3.3b.: "The occupant load shall be based on 4.2m² per person in accordance with Table 1.4B."

**The one place an actual number appears** is temporary workers' quarters, cl. 9.3.4i., PDF p. 188: 4.2 m2 a person "or the actual number of occupants for which each occupied space of the floor is designed as shown on the plan, **whichever is greater**." It too can only raise the count.

## What to do

- **Recommended: count both, and use the larger.** Area by the table; and the beds drawn, if there are more of them. The second half is my reading of "the total number of persons that can occupy", and is the safe side.
- **It seldom matters.** The app starts a dormitory at 4.2 m2 a bed, so area and beds agree. With roomier rooms of 6 m2 a bed, 60 beds a floor count as 86 people. Two stairs with the app's 1 m doors take 200 (50 people for each 500 mm of door, 45 for each 500 mm of stair, Table 2.2A), and two are the least anyway. It changes the stairs only when a floor has over 840 m2 of sleeping and living area but fewer than 200 beds.
- To count fewer than the table, a Qualified Person must get SCDF's approval first. The app must not assume it.

## Three things found on the way, for the rule files

1. **ARC-48 is behind.** It says dormitory 4.2, "bedroom area only". Since 1 March 2026 the words are "sleeping area & living area only". A lounge inside a dormitory now counts; the app counts none for it. The PDF of the code dates from September 2025 and still prints the old words; the live page and the circular have the new.
2. **A student or staff hostel is not a dormitory** in the new table: 15 m2 a person, or 2 to a room. The app has only the dormitory line. Which line a barracks takes the code does not say: Table 1.4A lists "military camp" under places for teaching and training, and gives no factor for its bedrooms. That is a question for SCDF. Until then 4.2 gives more people, and so is the safe side.
3. **MEC-11 leaves out** the 60 m reach of fire lifts (cl. 6.6.4c.(3)) and the evacuation lift (cl. 6.6.5).

---

## The sources

"Read at source" means the page or PDF was opened and the figure read there.

1. **SCDF Fire Code 2023**, PDF of 18 September 2025, pp. 11, 26, 48, 143, 188 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf · live tables of Chapter 1 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-1-general/related-tables-and-diagrams-of-chapter-1 · live cl. 1.4 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-1-general/clause-1.4-definitions · live cl. 6.6 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.6-lifts. Read at source.
2. **SCDF circular**, 4th batch of amendments, 1 September 2025, item 17 and Annex C · https://info.corenet.gov.sg/docs/default-source/scdf-circulars/20250901_circular-amendments-to-fire-code-2023---4th-batch-of-amendments.pdf?sfvrsn=ffc2b8db_1. Read at source.
3. **BCA Approved Document** V7.08, para K.2.1 · https://isomer-user-content.by.gov.sg/338/9b829cff-5743-47b1-8fbf-b4c8f426d6df/approved-document-v7-07.pdf. Read at source.
4. **BCO Guide to Specification**, 2014 and 2019, from the summary card of the consultants Gardiner & Theobald · https://gt-website.files.svdcdn.com/production/publications/1906_BCO-Spec-Concertina.pdf?dm=1596206619. Read there; the guide itself is paid. "12% (85% up/10% down/5% interfloors)"; average wait "<25 seconds". The UK government's own office annex asks the same: "at least 12% of the design population in a five-minute period" · https://gpa.gov.uk/wp-content/uploads/2023/09/GPA_Architectural_Technical_Annex_V1.0_Document_uploaded_via_email._A_Accepted_as_Stage_Complete_6.pdf. I turned the 25 s wait into an interval of about 30 s, as source 5 does (wait is about 85% of it).
5. **CIBSE Guide D**, copied in a Hong Kong University lecture, S. Hui, September 2015 · http://ibse.hk/MECH3422/MECH3422_1516_13_lifts_escalators02.pdf. Read there. "Flats 5-7 / 40-90"; "Office (single tenancy) Regular 15 / 25-30". An older edition; 2025 is the newest. The lecture adds that Hong Kong buildings hold 10 to 20% more people.
6. **ISO 8100-32**, second hand, and the **rules of thumb**: AdSimulo, a lift traffic software company · https://adsimulo.com/support/adsimulo-university/lift-performance-criteria/ ("one passenger lift will be required for every 250 to 300 office users"; "one guest lift ... for every 100 guest rooms") · https://adsimulo.com/how-many-lifts-per-apartment/ ("one lift for every 40 to 90 apartments"; its own table: 40 floors, 240 homes, 3 lifts). Its own words: "Use these only for a first sketch".
7. **University of Queensland**, DS-11 Vertical Transportation, Revision 2, July 2023, p. 8 · https://coo.uq.edu.au/files/31545/DS-11_Vertical%20Transportation_R2.pdf. Read at source. One owner's standard, not Australia's code.
8. **Australia, National Construction Code 2022**, Volume One, Part E3 · https://ncc.abcb.gov.au/sites/default/files/resources/2025/ncc2022-volume-one.pdf. Read at source. **It sets no number by people**, only emergency lifts: at least one over 25 m, and two where two or more passenger lifts serve the same storeys.
9. **Canada**, Canadian Building Digest 190, October 1977, Table 1 · https://web.mit.edu/parmstr/Public/NRCan/CanBldgDigests/cbd190_e.html. Read on a copy. Old, but the only source with a line for "Hostels and dormitories".
10. **India**, IS 14665 (Part 2/Sec 1): 2000, cl. 7.2, which gives planning advice for lifts · https://law.resource.org/pub/in/bis/S05/is.14665.2.1-2.2000.pdf. Read on a scanned public copy. "For residential buildings, 7.5 percent is sufficient."
11. **US Department of Veterans Affairs**, Elevator Design Manual PG 18-10, July 2017, pp. 2 to 4 · https://www.wbdg.org/FFC/VA/VADEMAN/ARCHIVES/dmelev_2017.pdf. Read at source, an archived edition.
12. **US Navy and Marine Corps**, FC 4-721-10N, November 2012, change 4 of 2014, para 3-30.8 · https://www.wbdg.org/FFC/DOD/UFC/ARCHIVES/fc_4_721_10n_2012_c4.pdf. Read at source, an archived edition; a 2022 edition follows it and was not read. "Two elevators are required for buildings 4-5 stories".
13. **London Housing Design Guide**, interim edition, 2010, para 3.2 · https://london.gov.uk/sites/default/files/interim_london_housing_design_guide.pdf. Read at source: "To provide cover in the event of breakdown, at least two lifts per core are required for any dwellings on or above the seventh floor (eighth storey)". London's 2023 guidance gives no count: more than one evacuation lift "if indicated by a capacity assessment" · https://www.london.gov.uk/sites/default/files/2023-06/Housing%20design%20standards%20LPG.pdf.
14. **Olympic Park, London**, Inclusive Design Standards 2025 · https://www.queenelizabetholympicpark.co.uk/sites/default/files/attachments/IDS%20RGB%20Spreads.pdf. Read at source, student housing: "a minimum of two lifts should be provided in each core".
15. **StoreyBook today:** `src/app/468-arch-plan.js`, line 26 (`liftPeople: 250`) and line 613; the same sum in `src/app/486-options-a-make.js`, line 31. At least 2 lifts (1 where the largest floor is 500 m2 or less), at most 6, none in a building of one storey. If they do not go in, it draws one fewer and says so.

## Not read, or not found

- **CIBSE Guide D 2025, BCO 2023, ISO 8100-32, BS 5655-6 and Singapore's SS 550.** All paid. Their figures here are second hand, or missing.
- **India's IS 8861** was not found; IS 14665 holds the planning advice today. **India's National Building Code 2016** could not be opened. A summary of it (AdSimulo) gives offices 12 to 17%, homes 5 to 8%.
- **Neufert and the Metric Handbook.** Only unlicensed copies turned up, so they were not opened.
- **KONE's planning handbook** was opened: it lists what to think of, and gives no count. **TK Elevator's** paper is about method. **Schindler's** page has no count by people. Otis: nothing found.
- **Hong Kong.** No count by people was found in the government's lift energy code (2021) or its guide. A second Hong Kong University paper, with a rule by storeys, would not open.
- **HDB.** No ratio found. One company's page says HDB told Parliament it decides by homes, layout and storeys; I did not see that sentence at source.
- **Any Singapore figure for barracks or hostels**, and any SCDF ruling that let beds replace floor area.

## Change log

- 27 December 2026: first written.
- 27 December 2026: the owner chose A for the lifts, and had ARC-48 and MEC-11 brought up to date (`docs/rules/`).
