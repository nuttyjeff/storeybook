# Architecture rules

**For:** the architecture specialist in StoreyBook's AI assistant.
**Status:** Approved for use by the owner on 11 Dec 2026, open to change. Rules marked "Not read" are never used.
**Last checked at source:** 11 Dec 2026.

## How to edit this file

Each rule is one block that starts with a line like `#### ARC-07 · Title`. To change a rule, edit its **Rule** line and, if the source changed, its **Source** and **Quote** lines. Write why in **Owner note**, with your initials and the date. To stop a rule being used, change **Status** to `Not read` or delete the block. To add a rule, copy a block, give it the next free number, and fill every line. Keep the labels (**Rule:**, **Applies to:** and so on) exactly as they are: the app reads them. Then add one line to the Change log at the bottom. Your edit outranks what was read at source.

## Summary

| | Count |
|---|---|
| Rules in use | 97 |
| Not read (not used) | 1 |

## Rules

### Occupant load

#### ARC-04 · Occupant load from floor area

- **Rule:** Occupant load is the floor area available for occupation divided by the area allowed for each person: office 10 m2, shop 5 m2, restaurant 1.5 m2. More factors are in ARC-48.
- **Applies to:** All uses; sizes exits and toilets.
- **Source:** SCDF Fire Code 2023 (compiled PDF dated 18 Sep 2025), cl. 1.4 (occupant load) and Table 1.4B "Occupant load factors", PDF pp. 24 to 30; Table 1.4B last revised 3 Sep 2025 per the amendment log (PDF p. 32); same figures on the live Chapter 1 tables page · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-1-general/related-tables-and-diagrams-of-chapter-1
- **Quote:** "Business centre/ office 10"; "Shop 5"; "Restaurant 1.5".
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Sum room areas by use on each floor, divide by the factor, store as occupant load; skip non-simultaneous rooms.
- **Owner note:**

#### ARC-48 · More occupant load factors

- **Rule:** Use the area for each person in the table below to work out occupant load. In a dormitory the sleeping and the living area count, so a lounge inside it does. A room of a student or staff hostel or of staff quarters counts for 2 persons, or one to every 15 m2 where that is more. Toilets, corridors, lobbies, locker rooms and pantries are non-simultaneous and can be left out.
- **Applies to:** All uses.
- **Source:** SCDF Fire Code 2023, Table 1.4B, PDF pp. 24 to 30; cl. 2.2.4, PDF p. 35, for non-simultaneous areas; the live Chapter 1 tables page (marked "Updated 3 Sep 2026") for the dormitory and hostel lines as they stand since 1 Mar 2026; SCDF circular of 1 Sep 2025, 4th batch of amendments, item 17 and Annex C, effective 1 Mar 2026, which brought them in · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-1-general/related-tables-and-diagrams-of-chapter-1 · https://info.corenet.gov.sg/docs/default-source/scdf-circulars/20250901_circular-amendments-to-fire-code-2023---4th-batch-of-amendments.pdf?sfvrsn=ffc2b8db_1
- **Quote:** "Classroom ... Others 1.5", "Consultant room 5", "Gymnasium 3.5"; Dormitory 4.2: "or occupant load factor between 3.6m2/person and 4.2m2/person if permitted by the authority having jurisdiction (sleeping area & living area only, excluding toilet, etc.)"; "Hotel, Boarding house, Serviced apartment, Student hostel, Staff hostel/ quarter" 15: "min. 2 persons per room or 15m2/person, whichever OL is higher".
- **Checked:** Read at source, added. The dormitory and hostel lines read again on 27 Dec 2026 on the live page and in the circular, corrected: the dormitory line said "bedroom area only", and the hostel line was missing.
- **Status:** In use
- **App check:** Sum room areas by use on each floor, divide by the factor, store as occupant load; skip non-simultaneous rooms. A lounge, common room or other living room on a floor with a dormitory counts at 4.2. A bedroom of a building named as a hostel or quarters for students or staff counts as the hostel line, and never for fewer than the beds drawn in it. So do the rooms of a hotel, boarding house or serviced apartment (ARC-83). The factor of 3.6 m2 gives more people and may only be used where SCDF allows it: the app does not use it. How the app reads the name of a room: whole words, and the last words of the name say what it is (a training store is a store, a shop office an office). A room of two kinds counts as the one with more people. Everyone who waits in a clinic is an out-patient. A discussion, huddle or briefing room counts as a meeting room, a board room as a conference room, a training or tutorial room as a classroom, a doctor's room as a consultant room, a drawing office as a drafting area, a coffee shop as a cafeteria, a bookshop or minimart as a shop, a barrack or bunk room as a dormitory. Rooms that are not in this table are in ARC-83 to ARC-96. The words are in src/app/468-arch-occ-lines.js, and test/tools/occ-suite.mjs holds them to this table and to ARC-04.
- **Caution:** Barracks count as a dormitory, 4.2 m2, by the owner's decision of 27 Dec 2026: the table does not name them. SCDF's hostel line also names hotels, boarding houses and serviced apartments: see ARC-83.
- **Owner note:**

| Space | m2 for each person |
|---|---|
| Apartment or maisonette | 15 |
| Classroom | 1.5 |
| Conference, meeting and seminar room | 1.5 |
| Consultant room | 5 |
| Examination room | 5 |
| Treatment room | 5 |
| Out-patient waiting area | 1.5 |
| Waiting area | 3 |
| Reception area | 3 |
| General storage | 30 |
| Car parking area | 30 |
| Supermarket and department store | 5 |
| Canteen and cafeteria | 1.5 |
| Fast food outlet | 1 |
| Gymnasium | 3.5 |
| Dormitory | 4.2 (sleeping and living area, no toilets) |
| Student or staff hostel, staff quarters | 15, at least 2 to a room |
| Lecture room | 1.5 |
| Staff office | 10 |
| Director or manager room | 15 |
| Drafting area | 5 |

#### ARC-83 · Hotels, boarding houses and serviced apartments: 2 to a room at least

- **Rule:** Count 2 people for each room, or one for every 15 m2 where that is more.
- **Applies to:** Guest rooms and accommodation units of hotels, boarding houses and serviced apartments. Student and staff hostels have this line already.
- **Source:** SCDF Fire Code 2023, Table 1.4B, live page updated 3 September 2026, read with Cl. 1.4.77 · Set out by use in SCDF's circular of 1 September 2025, item 17 and Annex C, in force since 1 March 2026 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-1-general/related-tables-and-diagrams-of-chapter-1 · https://info.corenet.gov.sg/docs/default-source/scdf-circulars/20250901_circular-amendments-to-fire-code-2023---4th-batch-of-amendments.pdf?sfvrsn=ffc2b8db_1
- **Quote:** Table: "Hotel, Boarding house, Serviced apartment, Student hostel, Staff hostel/ quarter" 15, "min. 2 persons per room or 15m2/person, whichever OL is higher".
- **Checked:** Read at source, 27 December 2026, on a page marked "Updated 3 Sep 2026". Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-28.
- **Status:** In use
- **App check:** In a building of rooms to sleep in (use: hotel), each bedroom, guest room, suite or serviced apartment counts for the larger of 2 and its area over 15, rounded up; never fewer than the beds drawn in it. Not in barracks or a workers' dormitory, where a bedroom counts at 4.2 (ARC-48).
- **Caution:** The older table gave a serviced apartment 15 m2 "per unit". For a unit with several bedrooms, "per room" may mean the unit or each bedroom: counting each bedroom is the safe side. The beds are a reading of Cl. 1.4.77, not a line of the table.
- **Owner note:**

#### ARC-84 · Backpackers' hostels: 3 m2 a person, at most 20 to a room

- **Rule:** Count one person for every 3 m2 of the room, its living area included and toilets left out. A room holds at most 20.
- **Applies to:** Backpackers' hotels and hostels.
- **Source:** SCDF Fire Code 2023, Table 1.4B, live page updated 3 September 2026, read with Cl. 1.4.77 · Circular of 1 September 2025, Annex C · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-1-general/related-tables-and-diagrams-of-chapter-1 · https://info.corenet.gov.sg/docs/default-source/scdf-circulars/20250901_circular-amendments-to-fire-code-2023---4th-batch-of-amendments.pdf?sfvrsn=ffc2b8db_1
- **Quote:** Table: "Backpacker hotel/ hostel" 3, "max. 20 persons per room (including living area and excluding toilet, etc.)".
- **Checked:** Read at source, 27 December 2026, on a page marked "Updated 3 Sep 2026". Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-29.
- **Status:** In use
- **App check:** When the brief or the plan's name says backpackers: each room to sleep in counts at 3 m2 a person, whatever it is called. The review names a room that counts for more than 20 or has more than 20 beds.
- **Caution:** At 3 m2, 20 people is 60 m2. "Dormitory" in the name of a hostel room must not send it to the 4.2 line. A youth hostel is not named in the table.
- **Owner note:**

#### ARC-85 · Capsule hotels: 3 m2 a person, rooms of at most 60 m2 and 20 people

- **Rule:** Count one person for every 3 m2. A guest room is at most 60 m2 and holds at most 20.
- **Applies to:** Capsule hotels.
- **Source:** SCDF Fire Code 2023, Table 1.4B, live page updated 3 September 2026, read with Cl. 1.4.77 · The same limits are in Cl. 9.7.2f.(2) · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-1-general/related-tables-and-diagrams-of-chapter-1 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-9-additional-requirements-for-each-purpose-group/clause-9.7-purpose-group-vii-occupancy
- **Quote:** Table: "Capsule hotel" 3, "maximum AFA of not exceeding 60m2; and occupant load not exceeding 20 persons per guestroom".
- **Checked:** Read at source, 27 December 2026, on a page marked "Updated 3 Sep 2026". Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-30.
- **Status:** In use
- **App check:** When the brief or the plan's name says capsules: as ARC-84. The review also names a guest room over 60 m2.
- **Caution:** Cl. 9.7.2f also asks for sprinklers in the whole building, one in each capsule, a detector in each and at most two tiers. Not drafted here.
- **Owner note:**

#### ARC-86 · Lounges, common rooms and recreation rooms

- **Rule:** Count lounges and rooms for time off by the table below.
- **Applies to:** All buildings but dormitories, whose lounges count at 4.2 (ARC-48).
- **Source:** SCDF Fire Code 2023, Table 1.4B, live page updated 3 September 2026, read with Cl. 1.4.77 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-1-general/related-tables-and-diagrams-of-chapter-1
- **Quote:** Table: "Lounge" 2.5; "Staff lounge" 3; "Visitors lounge" 3; "Common room" 1.5; "Recreation room" 1.5.
- **Checked:** Read at source, 27 December 2026, on a page marked "Updated 3 Sep 2026". Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-31.
- **Status:** In use
- **App check:** By the name of the room. In a building with a dormitory, barracks among them, all of them count at 4.2 (ARC-48). Breakout and games areas are not in the table and go by the building.
- **Caution:** "Breakout" and "games area" are not in the table; taking them as these lines would be the app's reading. A pantry stays uncounted.
- **Owner note:**

| Space | m2 for each person | Remark in the table |
|---|---|---|
| Lounge | 2.5 |  |
| Staff lounge; visitors lounge | 3 |  |
| Common room, recreation room, hobby room, indoor games room, club room, society room | 1.5 |  |
| Billiards room | 5 |  |

#### ARC-87 · Halls and rooms for a crowd

- **Rule:** Count halls by the table below. Where seats are fixed, the number of seats may be used; for benches, one person for every 450 mm.
- **Applies to:** Function rooms, ballrooms, auditoriums, exhibition halls, multi-purpose halls, prayer halls.
- **Source:** SCDF Fire Code 2023, Table 1.4B, live page updated 3 September 2026, read with Cl. 1.4.77 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-1-general/related-tables-and-diagrams-of-chapter-1
- **Quote:** Table: "Function room" 1.5; "Multi-purpose hall/ room", "school/ colleges" 1, "others" 1.5; "With individual fixed seating" 1.5, "occupant load can be based on number of fixed seating"; "With fixed bench seating", "occupant load based on 450mm of length of the benches per person".
- **Checked:** Read at source, 27 December 2026, on a page marked "Updated 3 Sep 2026". Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-32.
- **Status:** In use
- **App check:** By the name of the room; the school figure only in a building planned as a school. A school, town, assembly or community hall is read as a multi-purpose hall, a cinema as a theatre, a banquet hall as a function room, a prayer room as a prayer hall. The larger of the area and the seats asked for or drawn, unless the brief says the seats are fixed: then the seats. Bench seating is counted by area, as its length is not known.
- **Caution:** Seats may replace the area only where they are fixed. The app cannot tell fixed seats from loose ones: it should take the larger number unless the person says they are fixed. Stages in theatres are not counted; dressing and back stage areas are counted by floor area.
- **Owner note:**

| Space | m2 for each person | Remark in the table |
|---|---|---|
| Function room, ball room, promotion area, exposition/ trade fair area | 1.5 |  |
| Auditorium/ theatre, with individual fixed seating | 1.5 | number of seats may be used |
| Auditorium/ theatre, with fixed bench seating | by length | 450 mm of bench a person |
| Multi-purpose hall/ room, school or college | 1 |  |
| Multi-purpose hall/ room, others | 1.5 |  |
| Prayer hall, crematoria, grandstand/ seating area, orchestral pit | 1.5 |  |
| Pre-function room | not counted | non-simultaneous |
| Stage, front/ back: schools, colleges | 3 |  |
| Stage, front/ back: theatres, cinemas, concert halls | not counted | non-simultaneous |
| Projection, lighting control and audio visual control rooms | 5 |  |
| Audio visual area | 3 |  |

#### ARC-88 · Bars, clubs and karaoke

- **Rule:** Count bars, pubs and discotheques at 1 m2 a person; night clubs and karaoke lounges at 1.5.
- **Applies to:** Entertainment places and the bars of hotels and clubs.
- **Source:** SCDF Fire Code 2023, Table 1.4B, live page updated 3 September 2026, read with Cl. 1.4.77 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-1-general/related-tables-and-diagrams-of-chapter-1
- **Quote:** Table: "Bar/ pub" 1; "Discotheque" 1, "including dine & dance area"; "Night club" 1.5; "Karaoke lounge" 1.5.
- **Checked:** Read at source, 27 December 2026, on a page marked "Updated 3 Sep 2026". Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-33.
- **Status:** In use
- **App check:** By the name of the room, whole words. A dining hall, mess hall, cookhouse or food court is read as a dining area. Dining rooms inside homes are not counted by it. Lanes and machine areas are not left out, which is the safe side.
- **Caution:** "Bar" is also part of other words (barracks, barber, bar store): the match must be exact.
- **Owner note:**

| Space | m2 for each person | Remark in the table |
|---|---|---|
| Bar/ pub; discotheque | 1 |  |
| Night club; karaoke lounge | 1.5 | dine and dance area included |
| Refreshment area; snack bar; hawker centre; other dining areas | 1.5 |  |
| Bowling alley | 1 | lanes left out |
| Amusement park | 1 | machine areas left out |

#### ARC-89 · Kitchens, laundries, filing and service rooms

- **Rule:** Count working rooms behind the scenes by the table below.
- **Applies to:** Restaurants, canteens, hotels, hospitals, offices.
- **Source:** SCDF Fire Code 2023, Table 1.4B, live page updated 3 September 2026, read with Cl. 1.4.77 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-1-general/related-tables-and-diagrams-of-chapter-1
- **Quote:** Table: "Kitchen/ service area" 10; "Laundry", "with machine operation" 15, "others" 10; "Filing room/ store" 10.
- **Checked:** Read at source, 27 December 2026, on a page marked "Updated 3 Sep 2026". Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-34.
- **Status:** In use
- **App check:** By the name of the room. A laundry counts at 15 only when its name says machines. A library is counted at 5 when its name does not say stacks, an archive at 10; a print or copy room is read as a printing room, a warehouse as goods storage. Kitchens and laundries inside homes are not counted by it.
- **Caution:** ARC-48 sends "stor(e/age)" to 30; a filing store is 10. The filing line must be tried first.
- **Owner note:**

| Space | m2 for each person | Remark in the table |
|---|---|---|
| Kitchen/ service area; service area; housekeeping | 10 |  |
| Laundry, with machine operation | 15 |  |
| Laundry, others | 10 |  |
| Filing room/ store; machine/ printing room; ticketing office | 10 |  |
| Archive or library, stack area | 10 |  |
| Archive or library, reading area; reading room | 5 |  |
| Deposit/strong room; goods storage; book storage | 30 |  |

#### ARC-90 · Workshops, production floors and laboratories

- **Rule:** Count factory workshops, production and packing areas at 10 m2 a person, workshops of schools and institutions at 5, laboratories at 5, and those of healthcare buildings at 20.
- **Applies to:** Factories, warehouses, schools, laboratories, hospitals.
- **Source:** SCDF Fire Code 2023, Table 1.4B, live page updated 3 September 2026, read with Cl. 1.4.77 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-1-general/related-tables-and-diagrams-of-chapter-1
- **Quote:** Table: "Production area" 10, "automated or non-automated"; "Packing/ distribution area" 10; "Workshop", "institutional" 5, "industrial" 10; "Laboratory", "healthcare occupancy" 20, "schools/ colleges/ tertiary institutions" 5, "others" 5.
- **Checked:** Read at source, 27 December 2026, on a page marked "Updated 3 Sep 2026". Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-35.
- **Status:** In use
- **App check:** By the name of the room and the use of the building. A workshop in a school, a camp, or any building that is not a factory, office or shop counts at 5. Four people for each loading bay drawn as a room.
- **Caution:** Which line the workshop of a military camp takes is not said. Camps stand with teaching and training in Table 1.4A, so "institutional", 5, is the safe side.
- **Owner note:**

| Space | m2 for each person | Remark in the table |
|---|---|---|
| Production area | 10 | automated or not |
| Packing/ distribution area | 10 |  |
| Workshop, industrial | 10 |  |
| Workshop, institutional | 5 |  |
| Laboratory, healthcare occupancy | 20 |  |
| Laboratory, schools and others | 5 |  |
| Loading/ unloading area | 4 people a bay | printed as "4 per bay" |

#### ARC-91 · Plant rooms and computer rooms

- **Rule:** Count mechanical plant rooms and server rooms at 30 m2 a person, computer rooms at 5.
- **Applies to:** Every building.
- **Source:** SCDF Fire Code 2023, Table 1.4B, live page updated 3 September 2026, read with Cl. 1.4.77 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-1-general/related-tables-and-diagrams-of-chapter-1
- **Quote:** Table: "Mechanical plant room" 30; "Server room" 30; "Computer room" 5.
- **Checked:** Read at source, 27 December 2026, on a page marked "Updated 3 Sep 2026". Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-36.
- **Status:** In use
- **App check:** Plant, AHU, pump, tank and M&E rooms and server and data rooms count at 30. Electrical, switch and comms rooms, risers and shafts are still left out: that is the app's own reading.
- **Caution:** Electrical rooms, switch rooms and comms rooms are not in the table: the app may go on leaving them out only as its own reading. A computer room with desks for a class is a classroom, 1.5.
- **Owner note:**

#### ARC-92 · Wards and other hospital rooms

- **Rule:** Count hospital rooms by the table below.
- **Applies to:** Hospitals, nursing homes, clinics.
- **Source:** SCDF Fire Code 2023, Table 1.4B, live page updated 3 September 2026, read with Cl. 1.4.77 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-1-general/related-tables-and-diagrams-of-chapter-1
- **Quote:** Table: "Patient accommodation", "intensive care" 20, "room" 10, "ward" 10; "Operation theatre" 7.5; "Nursing station" 10; "Therapy centre" 10; "Pharmacy", "staff area" 10, "public waiting area" 2.
- **Checked:** Read at source, 27 December 2026, on a page marked "Updated 3 Sep 2026". Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-37.
- **Status:** In use
- **App check:** By the name of the room. A sick bay is read as a ward. Areas of refuge are counted only in healthcare buildings: a hospital or nursing home by the second line, a clinic by the first.
- **Caution:** "Sick room" is not counted in the table; a ward is. Hospitals also have exit widths of their own (ARC-42).
- **Owner note:**

| Space | m2 for each person | Remark in the table |
|---|---|---|
| Patient accommodation, room or ward | 10 |  |
| Patient accommodation, intensive care | 20 |  |
| Operation theatre | 7.5 |  |
| Nursing station; therapy centre | 10 |  |
| Pharmacy, staff area | 10 |  |
| Pharmacy, public waiting area | 2 |  |
| Mortuary | 30 |  |
| Gallery, surgical viewing | 3 |  |
| Area of refuge, ambulatory care facility and custodian care facility | 1.4 |  |
| Area of refuge, hospital and nursing care facility | 2.8 | 0.56 without patient beds |
| Area of refuge, supervisory care facility | 0.56 |  |

#### ARC-93 · Sports, fitness and pools

- **Rule:** Count sports rooms by the table below. A gymnasium stays at 3.5 (ARC-48).
- **Applies to:** Sports halls, clubs, condominium clubhouses, schools.
- **Source:** SCDF Fire Code 2023, Table 1.4B, live page updated 3 September 2026, read with Cl. 1.4.77 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-1-general/related-tables-and-diagrams-of-chapter-1
- **Quote:** Table: "Fitness club/ centre" 5; "Dance studio" 5; "Indoor sport hall", "school with multi-purpose hall" 3, "school without multi-purpose hall" 1; "Squash court", "2 per court"; "Swimming pool", "condominium/ apartment" 5; "Swimming pool deck", "condominium/apartment" 10.
- **Checked:** Read at source, 27 December 2026, on a page marked "Updated 3 Sep 2026". Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-38.
- **Status:** In use
- **App check:** By the name of the room. For a school the app looks for a multi-purpose hall in the whole building. A pool counts by its line in homes and condominiums and in places of public resort; in a hotel or club the pool has no figure and only its deck is counted.
- **Caution:** Pools of hotels, private clubs and serviced apartments have no figure of their own in the table; their decks have 10.
- **Owner note:**

| Space | m2 for each person | Remark in the table |
|---|---|---|
| Fitness club/ centre; health club/ centre; spa; dance studio | 5 |  |
| Indoor sport hall, school with multi-purpose hall | 3 |  |
| Indoor sport hall, school without multi-purpose hall | 1 |  |
| Indoor sport hall, others; multi-purpose sports hall; training area of a sports or swimming complex or stadium | 3 |  |
| Squash court | 2 people a court | printed as "2 per court" |
| Swimming pool, condominium/ apartment | 5 |  |
| Swimming pool, public sports complex or public swimming complex | 2.5 |  |
| Swimming pool deck, condominium, hotel, private club, serviced apartment | 10 |  |
| Swimming pool deck, public sports complex or public swimming complex | 5 |  |
| Skating rink: rink area | 3 |  |
| Skating rink: spectator area | 1.5 |  |
| Children playground | 5 |  |

#### ARC-94 · Showrooms, banks, galleries and studios

- **Rule:** Count these by the table below.
- **Applies to:** Shops, banks, museums, design offices.
- **Source:** SCDF Fire Code 2023, Table 1.4B, live page updated 3 September 2026, read with Cl. 1.4.77 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-1-general/related-tables-and-diagrams-of-chapter-1
- **Quote:** Table: "Showroom" 5; "Banking hall" 3; "Trading floor" 2; "Design studio" 5; "Gallery", "exhibits" 2.5; "Detention room" 3.
- **Checked:** Read at source, 27 December 2026, on a page marked "Updated 3 Sep 2026". Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-39.
- **Status:** In use
- **App check:** By the name of the room. "Studio" alone does not match.
- **Caution:** A trading floor of 200 m2 is 100 people, not 20: this can add a stair. "Studio" alone must not match: a studio flat is a home.
- **Owner note:**

| Space | m2 for each person | Remark in the table |
|---|---|---|
| Showroom; bazaar; design studio | 5 |  |
| Banking hall; detention room | 3 |  |
| Trading floor | 2 |  |
| Gallery, exhibits | 2.5 |  |
| Gallery, choir, prayer, seating, trading or viewing | 1.5 |  |

#### ARC-95 · Atriums, concourses, roof gardens and linkways

- **Rule:** Count open public spaces by the table below.
- **Applies to:** Atrium floors, concourses, stations, public roof gardens, covered links.
- **Source:** SCDF Fire Code 2023, Table 1.4B, live page updated 3 September 2026, read with Cl. 1.4.77 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-1-general/related-tables-and-diagrams-of-chapter-1
- **Quote:** Table: "Atrium floor" 3; "Concourse" 3; "Roof garden/ roof terrace, public", "other areas" 1.5; "Roof", "access for maintenance only".
- **Checked:** Read at source, 27 December 2026, on a page marked "Updated 3 Sep 2026". Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-40.
- **Status:** In use
- **App check:** By the name of the space, when it is drawn as a room. A terrace that is not named as on the roof is not matched, nor is a foyer outside a station or terminal. A linkway counts as one from building to building unless its name says shops or station.
- **Caution:** Not every entrance hall is an atrium: a lobby is not counted, and the app should not turn one into the other. A private roof terrace of a home is not counted.
- **Owner note:**

| Space | m2 for each person | Remark in the table |
|---|---|---|
| Atrium floor; concourse | 3 |  |
| Foyer, passenger arrival/ departure areas of a bus, airport or ferry terminal or station | 1.5 |  |
| Roof garden/ roof terrace, public: other areas | 1.5 |  |
| ... health/ exercise corner | 5 | with exercise equipment |
| ... jogging track or foot path up to 3 m wide | 3 |  |
| ... planter box | 1.5, or not counted | by height and planting |
| ... sunken planting area | 1.5 turf; not counted | if fully covered with trees or shrubs |
| ... water feature, sunken/ elevated | 3 under 300 mm; else not counted |  |
| Roof garden/ roof terrace, private | not counted | part of one home |
| Roof | not counted | access for maintenance only |
| Pedestrian linkway, with commercial activities | 2 |  |
| Pedestrian linkway, building to station | 3.5 | without commercial activities |
| Pedestrian linkway, building to building | 5 | without commercial activities |
| Pedestrian linkway, standalone | not counted | without commercial activities |

#### ARC-96 · More rooms that need not be counted

- **Rule:** Besides toilets, corridors, lobbies, locker rooms and pantries, these need not be counted: bath rooms, changing rooms, restrooms and sick rooms.
- **Applies to:** All buildings.
- **Source:** SCDF Fire Code 2023, Table 1.4B, live page updated 3 September 2026, read with Cl. 1.4.77 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-1-general/related-tables-and-diagrams-of-chapter-1
- **Quote:** Table: "Bath room", "Changing room", "Restroom" and "Sick room", each "non-simultaneous".
- **Checked:** Read at source, 27 December 2026, on a page marked "Updated 3 Sep 2026". Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-41.
- **Status:** In use
- **App check:** These names count for nobody, and showers and first aid rooms with them. "Rest room" in two words is left to the building, as beds are often drawn in one.
- **Caution:** A sick room is not a ward (ARC-92). Risers, shafts and bin rooms are not in the table; the app leaves them out as its own reading.
- **Owner note:**

### Means of escape: travel distance

#### ARC-05 · Office travel distance

- **Rule:** On an office floor the walk to the nearest exit is at most 15 m one-way or 45 m two-way without sprinklers, and at most 30 m one-way or 75 m two-way with sprinklers. Measure from the most remote point, taken 400 mm in from the room's enclosing walls. Other uses are in ARC-41.
- **Applies to:** Office floors.
- **Source:** SCDF Fire Code 2023, Table 2.2A, "Offices" row, PDF p. 48; column order read from the table header, PDF p. 47 (one-way non-sprinklered, one-way sprinklered, two-way non-sprinklered, two-way sprinklered); the 400 mm rule is cl. 2.2.6c, PDF p. 35 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "Offices 15 30 45 75".
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Shortest walking path from the farthest occupied point (400 mm off the walls) to the nearest exit door; compare with the one-way or two-way limit for that use and sprinkler state.
- **Owner note:**

#### ARC-41 · Travel distance for every use

- **Rule:** The longest walk to an exit depends on the use and on sprinklers, as in the table below. A dead end is at most 15 m without sprinklers and 20 m with sprinklers, for every use except houses.
- **Applies to:** Every use.
- **Source:** SCDF Fire Code 2023, Table 2.2A, PDF pp. 47 to 48, and the live Chapter 2 tables page (updated 9 Oct 2026), which matches · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-2-means-of-escape/related-tables-and-diagrams-of-chapter-2
- **Quote:** "Shops, healthcare facility (outpatient) 15 25 45 60".
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Shortest walking path from the farthest occupied point (400 mm off the walls) to the nearest exit door; compare with the one-way or two-way limit for that use and sprinkler state.
- **Owner note:**

| Use | One-way, no sprinklers (m) | One-way, sprinklered (m) | Two-way, no sprinklers (m) | Two-way, sprinklered (m) |
|---|---|---|---|---|
| High hazard | 10 | 20 | 20 | 35 |
| Industrial (factories, workshops, godowns, warehouses) | 15 | 25 | 30 | 60 |
| Shops and outpatient healthcare | 15 | 25 | 45 | 60 |
| Offices | 15 | 30 | 45 | 75 |
| Places of public resort and car parks | 15 | 25 | 45 | 60 |
| Schools and educational buildings | 15 | 25 | 45 | 60 |
| Inpatient healthcare | 15 | 25 | 30 | 45 |
| Hotels, boarding houses, serviced apartments, hostels, backpackers' hotels, dormitories | 15 | 20 | 30 | 60 |
| Flats | see ARC-07 | | | |
| Houses | no requirement | | | |

#### ARC-07 · Travel distance in flats and maisonettes

- **Rule:** In flats and maisonettes, travel distance is measured from the unit entrance door to the exit staircase, with the limits in the table below. Inside a unit, no point is more than 20 m from the unit entrance door.
- **Applies to:** Purpose Group II (flats).
- **Source:** SCDF Fire Code 2023, Table 2.2A "Blocks of flats/maisonettes" row with notes (g), (j), (k), PDF p. 48; cl. 9.2.1a.(8)(a), (8)(b) and (5)(a), PDF p. 183 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "15(g) 20(j)", "30(g) 40(j)", "30 45(j)", "75"; "shall not exceed 20m, or 24m if the aggregate one-way travel distance within the unit and along the external corridor does not exceed 40m."; "the two-way travel distance can be extended to 45m if the means of escape is through an external corridor"; "shall not exceed 20m".
- **Checked:** Read at source, corrected: the first draft said "at most 15 m" as the single residential one-way limit.
- **Caution:** 15 m is only the non-sprinklered figure (and the single-stair figure for blocks over 24 m, ARC-03); the external-corridor limit is 20 m or 24 m.
- **Status:** In use
- **App check:** Shortest walking path from the unit entrance door to the exit staircase, and from the farthest point in the unit to the unit entrance door; compare with the one-way or two-way limit and sprinkler state.
- **Owner note:**

| Case | Limit |
|---|---|
| One-way, no sprinklers | 15 m |
| One-way, sprinklered | 30 m |
| One-way along an external corridor | 20 m, or 24 m where the total one-way distance inside the unit plus along the external corridor is at most 40 m |
| Two-way, no sprinklers | 30 m |
| Two-way through an external corridor | 45 m |
| Two-way, sprinklered | 75 m |

#### ARC-06 · Direct distance on open-plan floors

- **Rule:** On a large floor not yet divided into rooms and corridors, the straight-line distance to an exit is at most two thirds of the maximum travel distance for that use. Once the floor is divided, the full travel distance limits apply.
- **Applies to:** Open-plan floors with no fixed layout.
- **Source:** SCDF Fire Code 2023, cl. 2.2.6b, PDF p. 35 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "can adopt the "direct distance" concept as a guide and shall not exceed two-third of the maximum travel distance permitted under Table 2.2A."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Straight-line distance from the farthest point to the nearest exit on open-plan floors; compare with two thirds of the limit.
- **Owner note:**

#### ARC-08 · Dead-end corridor length

- **Rule:** A dead-end corridor is at most 15 m long without sprinklers, or 20 m with sprinklers. Detached, semi-detached and terrace houses have no limit.
- **Applies to:** Corridors.
- **Source:** SCDF Fire Code 2023, Table 2.2A, columns "Max Dead End (m), Corridors, Non-sprinklered / Sprinklered", PDF pp. 47 to 48 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** Every row ends "15 20" except houses "NR NR".
- **Checked:** Read at source, corrected: the first draft said "corridor or lift lobby", and its source was the 2002 handbook, now FC 2023.
- **Caution:** The table says "Corridors" only; lift lobbies are not named.
- **Status:** In use
- **App check:** Length of any corridor with an exit at one end only; flag over 15 m or 20 m.
- **Owner note:**

### Means of escape: exits, doors and exit stairs

#### ARC-02 · Two exits from every storey

- **Rule:** Every storey has at least two independent exit staircases or other exits, placed as far from each other as possible, unless a single-stair exception applies (ARC-03, ARC-46).
- **Applies to:** All buildings unless another clause allows fewer (see ARC-03, ARC-46).
- **Source:** SCDF Fire Code 2023, cl. 2.2.11, PDF p. 36; remoteness: cl. 2.2.12c and cl. 2.3.12a, PDF p. 42 (see ARC-45) · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "There shall be at least two independent exit staircases or other exits from every storey of a building, unless otherwise permitted under other subsequent provisions of the Code."
- **Checked:** Read at source, confirmed.
- **Caution:** The draft's quote "at least two exit staircases shall be provided to serve every upper storey" is from a car park clause (PDF p. 39), not the general rule.
- **Status:** In use
- **App check:** Count exit staircases reachable from each storey; flag fewer than two unless an exception applies.
- **Owner note:**

#### ARC-03 · Single exit stair in residential blocks

- **Rule:** A residential block or temporary workers' quarters may have one exit staircase only in the cases in the table below. A workers' dormitory always needs at least two exit staircases; small office and shop floors are in ARC-46.
- **Applies to:** Residential, temporary workers' quarters.
- **Source:** SCDF Fire Code 2023, cl. 9.2.1a.(3) and 9.2.1a.(4)(a), (b), (d), (e), PDF p. 183; cl. 9.3.4b.(1), PDF p. 188 (temporary workers' quarters); cl. 9.3.3c, PDF p. 187 (workers' dormitory) · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "not exceeding 24m in habitable height, one exit staircase can be allowed provided the one-way travel distance is complied with."; "shall not exceed 60m", "not more than four apartments or maisonettes at each storey", "shall not exceed 15m", openings "minimum width of 2m"; "occupant load does not exceed 20 persons on any storey"; "at least two independent exit staircases or other exits from every storey of a workers' dormitory."
- **Checked:** Read at source, corrected: the first draft said "a workers' dormitory has no more than 20 persons on any storey" (that exception is for temporary workers' quarters only) and did not have the 24 m to 60 m single-stair case.
- **Status:** In use
- **App check:** Count exit staircases reachable from each storey; flag fewer than two unless an exception applies.
- **Homes:** The openings are also at least 1.2 m high, on opposite sides, and clear from the parapet up. Several openings on a side count if each is at least 1 m wide by 1.2 m high and they add up to 2 m. See HOM-04.
- **Owner note:**

| Case | Conditions for one exit staircase |
|---|---|
| Block of flats or maisonettes, habitable height not over 24 m | One-way travel distance met |
| Residential block, habitable height over 24 m and not over 60 m | The stair serves no more than 4 units on each storey; travel distance from the most remote unit exit door to the stair at most 15 m; the approach is a cross-ventilated corridor or lobby at least 2 m wide |
| Temporary workers' quarters on a construction site, above ground | No more than 20 persons on any storey; one-way travel distance met |

#### ARC-46 · Single exit stair for small office and shop floors

- **Rule:** An above-ground office or shop floor may have one exit staircase only where its habitable height is at most 15 m, it is not above the 4th storey, and its accessible floor area is at most 200 m2.
- **Applies to:** Small office and shop buildings.
- **Source:** SCDF Fire Code 2023, cl. 9.4.1a.(1), PDF p. 190, and cl. 9.5.1a.(1), PDF p. 191 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "(a) the habitable height of the floor shall not exceed 15m; (b) the floor shall not be located above 4th storey; and (c) the AFA of the floor shall not exceed 200m²."
- **Checked:** Read at source, added.
- **Caution:** Basement versions (9 m depth, one storey, 200 m2) are in cl. 9.4.1a.(2) and 9.5.1a.(2).
- **Status:** In use
- **App check:** Count exit staircases reachable from each storey; flag fewer than two unless an exception applies.
- **Owner note:**

#### ARC-45 · Distance between two exits

- **Rule:** Where two exits are needed, they are at least half the maximum diagonal of the building or area apart, measured in a straight line between the furthest door edges, or one third of the diagonal where the building is fully sprinklered, and never less than 7 m. Closer than that, the arrangement counts as one-way escape; the separation may be measured along a protected (1-hour) connecting corridor.
- **Applies to:** All buildings with two or more exits.
- **Source:** SCDF Fire Code 2023, cl. 2.3.12b, c and d, PDF pp. 42 to 43 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "not less than half the length of the maximum overall diagonal dimension"; "not less than one third"; "shall not be less than 7m".
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Straight-line distance between the furthest door edges of two exits against half (or one third) of the floor diagonal, and 7 m.
- **Homes:** On a floor of flats, take half the diagonal of the protected lobby, corridor or external corridor, not of the whole building; still never less than 7 m (cl. 2.3.12b.(3)). See HOM-09.
- **Owner note:**

#### ARC-01 · Exit door clear width

- **Rule:** Every exit door and exit access opening is at least 850 mm clear. A door to a room for 2 persons or fewer may be narrower (ARC-44).
- **Applies to:** All buildings, every exit door.
- **Source:** SCDF Fire Code 2023, cl. 2.2.7a, PDF p. 35 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "The minimum clear width of an exit door/ exit access opening shall be not less than 850mm."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Measure clear opening of each door on an exit route; flag under 850 mm (610 mm for rooms of 2 persons or fewer); flag single-leaf swing doors over 1.25 m.
- **Owner note:**

#### ARC-44 · Stair width cap, door widths, doors into corridors

- **Rule:** An exit staircase counts at most 2 m of width; a wider stair is split by handrails into sections 1 m to 2 m wide, and width over 2 m is not counted. A single-leaf swing door on an escape route is at most 1.25 m clear, a door to a room for 2 persons or fewer may be 610 mm clear, and a door opening into a corridor leaves the corridor at least half its required width.
- **Applies to:** Stairs and doors.
- **Source:** SCDF Fire Code 2023, cl. 2.2.8a and b, cl. 2.2.7b and cl. 2.2.7c, PDF p. 35; cl. 2.3.9d.(2), PDF p. 41 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "The maximum width of exit staircases shall be not more than 2m."; "not be less than 610mm in clear width"; "shall not exceed 1.25m in clear width."; "the corridor's clear width shall be at least half of the required clear width".
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Measure clear opening of each door on an exit route; flag under 850 mm (610 mm for rooms of 2 persons or fewer); flag single-leaf swing doors over 1.25 m.
- **Owner note:**

#### ARC-09 · Exit width in 500 mm units

- **Rule:** Count exit width in units of 500 mm: ignore a remainder under 250 mm, and count a remainder of 250 mm or more on top of one or more full units as half a unit. Where a room needs two exits, each exit takes at least half the occupant load.
- **Applies to:** Sizing every exit, stair, door, corridor.
- **Source:** SCDF Fire Code 2023, cl. 2.2.5a, PDF p. 35; cl. 2.2.5b for the half-load rule · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "measured in units of half a metre's width ... fractions of a unit width less than 250mm shall not be factored in ... Where 250mm or more are added to one or more full units, half of a unit of width shall be factored in."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Divide each exit width into 500 mm units with the rounding rule; multiply by persons for each unit; compare with occupant load.
- **Owner note:**

#### ARC-10 · Office exit capacity

- **Rule:** On an office floor, each 500 mm unit of exit width serves 60 persons through a staircase, 80 through other exit and corridor doors, 100 through an exit door to outdoors at ground level, and 100 through ramps, corridors and exit passageways. Other uses are in ARC-42.
- **Applies to:** Office floors.
- **Source:** SCDF Fire Code 2023, Table 2.2A, "Offices" row, PDF pp. 47 to 48 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** Header "Capacity No of persons per unit of width: Door opening: Exit to outdoors at ground level / Other exit & corridor doors; Staircases; Ramps Corridors Exits Passageways"; row "100 80 60 100".
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Divide each exit width into 500 mm units with the rounding rule; multiply by persons for each unit; compare with occupant load.
- **Owner note:**

#### ARC-42 · Exit capacity for every use

- **Rule:** The number of persons each 500 mm unit of exit width serves depends on the use, as in the table below. Houses have no requirement.
- **Applies to:** Every use.
- **Source:** SCDF Fire Code 2023, Table 2.2A, PDF pp. 47 to 48 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "Healthcare facility (inpatient) ... 30 30 15 30".
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Divide each exit width into 500 mm units with the rounding rule; multiply by persons for each unit; compare with occupant load.
- **Owner note:**

| Use | Exit to outdoors at ground | Other exit and corridor doors | Staircases | Ramps, corridors, exit passageways |
|---|---|---|---|---|
| High hazard | 50 | 40 | 30 | 50 |
| Industrial, shops, outpatient, offices, public resort and car parks, schools | 100 | 80 | 60 | 100 |
| Inpatient healthcare | 30 | 30 | 15 | 30 |
| Hotels, hostels, dormitories | 60 | 50 | 45 | 50 |
| Flats | 50 | 40 | 30 | 50 |
| Houses | no requirement | | | |

#### ARC-11 · Rooms that need two doors

- **Rule:** A room whose occupant load is over the one-door limit has at least two door openings remote from each other. One-door limits and assembly room exits are in the tables below.
- **Applies to:** Rooms and assembly spaces.
- **Source:** SCDF Fire Code 2023, cl. 2.2.10 and Table 2.2.10 "Permissible occupant load for one door", PDF pp. 35 to 36; Table 9.7.3a "Minimum width of exits for assembly occupancies", PDF p. 202 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "High hazard 25", "Assembly 50"; "501 - 1000 3 1.25m", "exceeding 1000 4 1.25m".
- **Checked:** Read at source, confirmed.
- **Caution:** The input calls the 1.20 m and 1.25 m figures corridor widths; the source table is titled "Minimum width of exits for assembly occupancies". Check which width they set.
- **Status:** In use
- **App check:** Rooms over the one-door limit must have two doors; check the door-to-door distance.
- **Owner note:**

| Use | One-door limit (persons) |
|---|---|
| Assembly | 50 |
| Classrooms | 50 |
| Patient accommodation | 50 |
| Godowns, stores and non-high-hazard factories | 50 |
| High hazard | 25 |

| Assembly room occupants | Doors | Corridor width |
|---|---|---|
| 51 to 200 | 2 | 1.20 m |
| 201 to 500 | 2 | 1.25 m |
| 501 to 1,000 | 3 | 1.25 m |
| Over 1,000 | 4 | 1.25 m |

#### ARC-43 · Minimum stair and corridor widths

- **Rule:** Exit staircases and exit passageways are at least 1 m wide and corridors at least 1.2 m, except as in the table below. Under building control any staircase is at least 1000 mm clear.
- **Applies to:** All buildings.
- **Source:** SCDF Fire Code 2023, Table 2.2A, "Min Width (m): Staircases/ Exit Passageway; Corridors", notes (a), (b), (i), (l), PDF pp. 47 to 48 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf; BCA Approved Document v7.08, cl. E.3.3.1, p. 18 · https://isomer-user-content.by.gov.sg/338/9b829cff-5743-47b1-8fbf-b4c8f426d6df/approved-document-v7-07.pdf
- **Quote:** values "1 1.2"; "(a) = Applies to corridors serving classrooms. Other corridors shall have a minimum width of 1.2m"; "The clear width of every staircase shall not be less than 1000 mm."
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Narrowest clear width of each exit stair and corridor against the use's minimum.
- **Owner note:**

| Case | Minimum width |
|---|---|
| Corridors serving classrooms | 1.5 m |
| Corridors serving patients (inpatient) | 2 m |
| Houses, stairs and corridors | 0.9 m |
| Stair inside a maisonette used as internal access | 900 mm |
| Corridors solely serving areas exempt from accessibility (not classroom corridors, patient corridors or Purpose Group I) | 1 m |

#### ARC-47 · Exit staircase details

- **Rule:** In an exit staircase, risers are at most 175 mm and headroom is at least 2 m; winders are allowed only inside residential units, one for each 90 degree turn. Treads and handrails are in the table below.
- **Applies to:** Exit staircases.
- **Source:** SCDF Fire Code 2023, cl. 2.3.3d.(1), (4), (5), (6), PDF p. 39 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "The height of the riser for any exit staircase shall not be more than 175mm"; "For exit staircases with only 1.25m or less in width, a handrail can be provided only at one side".
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Riser and tread from stair geometry; landing spacing; headroom.
- **Owner note:**

| Item | Requirement |
|---|---|
| Tread inside residential units | At least 225 mm |
| Tread in common areas of residential buildings | At least 275 mm |
| Tread, Purpose Groups VI and VIII | At least 250 mm |
| Tread, all others | At least 275 mm |
| Handrails | Both sides; one side allowed if the stair is 1.25 m wide or less |

#### ARC-12 · Exit stair landings, doors and discharge

- **Rule:** Where an exit stair changes direction, the landing is at least as wide and as long as the stair's clear width. Doors opening into an exit stair must not impede escape when open, and at the stair discharge nothing, including a door swing, encroaches on the escape path, which is at least as wide as the stair.
- **Applies to:** All exit staircases.
- **Source:** SCDF Fire Code 2023, cl. 2.3.3d.(3) and cl. 2.3.3c.(5), PDF p. 39; cl. 2.3.9d.(1), PDF p. 41 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "The minimum clear width and length of a landing, where there is a change in direction, shall not be less than the clear width of the exit staircase."; "shall not impede the egress of occupants when such doors are swung open."; "no obstruction or any object encroaching, including any door swinging, onto the egress path at the discharge point".
- **Checked:** Read at source, corrected: the first draft said "A door swing must not encroach on the required landing width."
- **Caution:** The code does not say that for landings; it says the door must not impede egress. Treat a door swing across the landing width as a flag for review, not an automatic fail.
- **Status:** In use
- **App check:** Landing depth and width at each stair turn against stair width; flag a door swing across the landing for review.
- **Owner note:**

#### ARC-52 · Exit ramps in place of stairs

- **Rule:** An exit ramp is no steeper than 1:10 and straight, changing direction only at level landings (curves only at 1:12 or gentler). Level platforms at the top, the bottom and each door are at least the ramp width in width and length, but on a straight run the landing need not be longer than 1 m.
- **Applies to:** Exit ramps used in place of exit stairs.
- **Source:** SCDF Fire Code 2023, cl. 2.3.8a, b and c, PDF p. 40 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "The slope of such exit ramps shall not be steeper than 1 in 10."; "need not be more than 1m."
- **Checked:** Read at source, added.
- **Caution:** This is the fire rule only. The accessibility ramp rules are in ARC-24.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

### One stair: where it is allowed

#### ARC-67 · Offices: add the people and the walk to ARC-46

- **Rule:** An office floor may have one stair if its height is at most 15 m, it is not above the 4th storey and it is at most 200 m2. SCDF's explanation adds: fewer than 50 people on it, and a walk to the stair under 15 m, or under 30 m with sprinklers.
- **Applies to:** Office floors above ground.
- **Source:** SCDF Fire Code 2023, cl. 9.4.1a.(1), and its explanation, Figure 9.4.1a.(1); PDF p. 190 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-9-additional-requirements-for-each-purpose-group/clause-9.4-purpose-group-iv-occupancy
- **Quote:** Clause: "(a) the habitable height of the floor shall not exceed 15m; (b) the floor shall not be located above 4th storey; and (c) the AFA of the floor shall not exceed 200m²." Explanation: "OL < 50 persons" and "One-way travel distance AC or BC < 15m; or 30m (if sprinkler-protected)".
- **Checked:** Read at source, 27 December 2026. Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number ONE-01.
- **Status:** In use
- **App check:** Before one stair is planned: ARC-46, the people on the floor (ARC-04, ARC-48) under 50, and the one-way walk of ARC-05. The review names a one-stair floor that breaks them.
- **Caution:** The clause is in use as ARC-46; only the 50 people is new. It is in the explanation, not the clause. A meeting room counts 1.5 m2 a person, so 75 m2 of meeting rooms alone reaches 50.
- **Owner note:**

#### ARC-68 · Training and teaching floors: at most 30 people

- **Rule:** A floor used for teaching or training may have one stair only if it is at most 15 m up, not above the 4th storey, at most 200 m2, holds at most 30 people, and neither stair nor floor is of timber.
- **Applies to:** Schools, training centres and other training floors above ground.
- **Source:** SCDF Fire Code 2023, cl. 9.3.1a.(1), PDF p. 186 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-9-additional-requirements-for-each-purpose-group/clause-9.3-purpose-group-iii-occupancy
- **Quote:** Clause: "(d) the occupant load of the floor shall not exceed 30 persons; and (e) the exit staircase/ floor in the building shall not be of timber construction."
- **Checked:** Read at source, 27 December 2026. Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number ONE-02.
- **Status:** In use
- **App check:** The people on the floor from ARC-48 against 30. Over that the planner draws two stairs, or refuses with both numbers.
- **Caution:** Classrooms count 1.5 m2 a person (ARC-48), so one stair suits about 45 m2 of classroom on a floor. ARC-46 must not be used for a training floor.
- **Owner note:**

#### ARC-69 · Dining rooms, halls and clubs: at most 30 people

- **Rule:** A floor used as a place of public resort may have one stair on the same terms as ARC-68, with at most 30 people. Never where guests sleep.
- **Applies to:** Canteens, restaurants, halls, community and private clubs, gymnasiums, above ground.
- **Source:** SCDF Fire Code 2023, cl. 9.7.1a.(1), PDF p. 201; the uses are in Table 1.4A, PDF p. 24 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-9-additional-requirements-for-each-purpose-group/clause-9.7-purpose-group-vii-occupancy
- **Quote:** Clause: "One exit staircase is permitted to serve an aboveground floor used as places of public resort except for public accommodation purposes, provided: ... (d) the occupant load of the floor shall not exceed 30 persons".
- **Checked:** Read at source, 27 December 2026. Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number ONE-03.
- **Status:** In use
- **App check:** As ARC-68.
- **Caution:** Canteens count 1.5 m2 a person, so about 45 m2 of dining. A larger dining hall upstairs needs two stairs.
- **Owner note:**

#### ARC-70 · Workshops and stores

- **Rule:** A factory, workshop or warehouse floor may have one stair if it is at most 15 m up, not above the 4th storey and at most 200 m2. For factories, SCDF's explanation adds the same 50 people and walk as for offices.
- **Applies to:** Workshop and store floors above ground.
- **Source:** SCDF Fire Code 2023, cl. 9.6.1a.(1), PDF p. 193, and cl. 9.8.1a.(1), PDF p. 208 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-9-additional-requirements-for-each-purpose-group/clause-9.6-purpose-group-vi-occupancy · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-9-additional-requirements-for-each-purpose-group/clause-9.8-purpose-group-viii-occupancy
- **Quote:** Clause 9.6.1a.(1): "One exit staircase is permitted to serve an aboveground factory floor provided: (a) the habitable height of the floor shall not exceed 15m".
- **Checked:** Read at source, 27 December 2026. Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number ONE-04.
- **Status:** In use
- **App check:** As ARC-67, with the walks of ARC-41 for these uses.
- **Caution:** The explanation gives a 30 m walk with sprinklers, but Table 2.2A gives 25 m (ARC-41). Use the shorter.
- **Owner note:**

#### ARC-71 · Where people sleep: two stairs

- **Rule:** A floor where people sleep in a dormitory, hostel, boarding house or staff quarters has two stairs.
- **Applies to:** Workers' dormitories, hostels, hotels, staff quarters. Flats have their own exception (ARC-03).
- **Source:** SCDF Fire Code 2023, cl. 9.3.3c, PDF p. 187 (workers' dormitories); cl. 9.7.1a.(1), PDF p. 201, whose one-stair case leaves out accommodation, so cl. 2.2.11, PDF p. 36, applies · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "There shall be at least two independent exit staircases or other exits from every storey of a workers' dormitory."
- **Checked:** Read at source, 27 December 2026. Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number ONE-05.
- **Status:** In use
- **App check:** One stair is never planned on a floor with beds, whatever the room is called, nor in a building with a basement (ARC-46 speaks of floors above ground). The refusal gives the size there is and what is needed.
- **Caution:** For hostels this is read from two clauses together, not from one sentence. A third case, 20 people a storey, is for temporary quarters on a construction site only (ARC-03).
- **Owner note:**

#### ARC-81 · Small long-stay serviced apartments (SA2): one stair allowed

- **Rule:** A floor above ground of long-stay serviced apartments may have one stair if all of these hold: at most 15 m up; not above the 3rd storey; at most 200 m2; at most 8 people; stair and floor not of timber; at most 13 m to walk from the farthest point of any room to the stair door; and an automatic alarm with smoke detectors.
- **Applies to:** Serviced Apartments II (SA2) only. Not staff quarters, hostels, hotels, boarding houses, dormitories or ordinary serviced apartments.
- **Source:** SCDF Fire Code 2023, Cl. 9.7.2g.(3), new, in force since 2 September 2026 · SCDF circular of 2 March 2026, 5th batch, item 3 · What SA2 is: Urban Redevelopment Authority, circular of 4 December 2023 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-9-additional-requirements-for-each-purpose-group/clause-9.7-purpose-group-vii-occupancy · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/downloads/circulars/circular-amendments-to-fire-code-2023-5th-batch-of-amendments.pdf?sfvrsn=361c2e5c_3 · https://www.ura.gov.sg/guidelines/circulars/dc23-11/
- **Quote:** Clause: "One exit staircase is permitted to serve an aboveground SA2 floor provided:" ... "(b) the floor shall not be located above 3rd storey;" ... "(d) the occupant load of the floor shall not exceed 8 persons;" ... "(f) the one-way travel distance measured from the most remote point in any room or space to the exit staircase door shall not exceed 13m; and (g) automatic fire alarm system using smoke detectors are provided." URA: "SA2 units shall be rented out for lodging purposes for a minimum period of three months".
- **Checked:** Read at source, 27 December 2026, on a page marked "Updated 3 Sep 2026". Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-26.
- **Status:** In use
- **App check:** Only when the brief or the plan's name says SA2 (or "Serviced Apartments II"): the height, the storey, the area, the people and the walk are tested, and what fails is named. That no timber is used and that there are smoke detectors is said, not tested. Everyone else keeps two stairs (ARC-71).
- **Caution:** The app must never guess SA2 from "serviced apartment"; the ordinary kind has a minimum stay of days, not months. The same clause has other SA2 lines on travel distance, fire lifts and people with disabilities, not drafted here. Which projects fall under it by date is in the circular, paragraph 3.
- **Owner note:**

#### ARC-82 · High-hazard factories: one stair for fewer than 10 people, and only if SCDF allows

- **Rule:** Where a factory floor is high hazard, one stair is only for a floor of fewer than 10 people, with a walk under 10 m, or under 20 m with sprinklers, and only if SCDF allows it. The limits of ARC-70 on height, storey and area stay.
- **Applies to:** Factory floors with high-hazard contents or work: things that catch fire by themselves below 200 degrees C, give off poisonous or flammable vapour, may explode, or are highly combustible or flammable liquids.
- **Source:** SCDF Fire Code 2023, explanation to Cl. 9.6.1a.(1), under Figure 9.6.1a.(1) · What high hazard is: Cl. 1.4.68 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-9-additional-requirements-for-each-purpose-group/clause-9.6-purpose-group-vi-occupancy · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-1-general/clause-1.4-definitions
- **Quote:** Explanation: "OL < 50 persons (or 10* persons)"; "One-way travel distance AC or BC < 15m; or 30m (if sprinkler-protected) or < 10m or 20m respectively"; "* For high hazard building if allowed by the SCDF". ("OL" is occupant load, the number of people.)
- **Checked:** Read at source, 27 December 2026, on a page marked "Updated 3 Sep 2026". Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-27.
- **Status:** In use
- **App check:** A factory is high hazard when the brief, the plan's name or a room says so: high hazard, dangerous goods, explosives, ammunition, flammable, solvents. Two stairs then, unless the brief says that SCDF has allowed one; then fewer than 10 people and the shorter walk. The walks of ARC-41 for high hazard hold with two stairs too. The app never takes SCDF's leave for granted.
- **Caution:** The number is in the explanation, not in the clause, which sets no number of people. "< 10" means 9 at most. For recycling, Cl. 9.6 says its processes are high hazard and stand at grade level only. Chemical warehouses have a clause of their own (Cl. 9.8), not drafted.
- **Owner note:**

#### ARC-72 · Which rules a camp building falls under

- **Rule:** The Fire Code lists "military camp" with schools and training centres, in Purpose Group III. Each compartment of a building goes by its own main use: offices as offices, stores as stores.
- **Applies to:** Choosing between ARC-67 to ARC-71 for a building in a camp. It adds no military requirement.
- **Source:** SCDF Fire Code 2023, Table 1.4A, PDF p. 23, and cl. 1.4.87 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-1-general/related-tables-and-diagrams-of-chapter-1
- **Quote:** Table: "Establishments used for educational/ training purposes, such as: ... military camp". Clause: "Where a building is divided into compartments used for different purposes, the purpose group of each compartment shall be determined individually".
- **Checked:** Read at source, 27 December 2026. Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number ONE-06.
- **Status:** In use
- **App check:** The use the person or the AI gives for each floor decides. With only "military" given, 30 people. No military warning is shown.
- **Caution:** It is one line of a civilian table. Which group a given camp building falls in is for SCDF or a qualified person.
- **Owner note:**

#### ARC-73 · More than one use on a floor: the strictest wins

- **Rule:** Where a building or storey has more than one use at the same time, follow the use with the strictest rules for the way out, or work out each part on its own.
- **Applies to:** Mixed floors.
- **Source:** SCDF Fire Code 2023, cl. 2.2.2, PDF p. 35 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-2-means-of-escape/clause-2.2-determinations-of-exit-requirements
- **Quote:** "shall be determined on the basis of that type of occupancy or usage having the strictest exit requirements or the exit requirements for each building section shall be determined separately."
- **Checked:** Read at source, 27 December 2026. Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number ONE-07.
- **Status:** In use
- **App check:** An office floor with a training room or a canteen is held to 30 people as well as 50. The planner puts such a room on the ground floor, which has its two ways out.
- **Caution:** A small meeting or training room that only supports the office belongs to the office (cl. 1.4.5). Where it stops being small is not said.
- **Owner note:**

#### ARC-74 · What the 200 m2 counts

- **Rule:** The 200 m2 is everything covered on the floor: stairs, lift shafts, ducts and toilets too. Open areas people can use count as well.
- **Applies to:** ARC-67 to ARC-70.
- **Source:** SCDF Fire Code 2023, cl. 1.4.1, PDF p. 7; height, cl. 1.4.65, PDF p. 10 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "'Accessible floor area' refers to the total floor area of all covered spaces within a building, including service ducts, lift shafts, toilets, staircases, areas occupied by fixed/ moveable furniture/ equipment/ facilities, and any open-to-sky habitable areas above or below the first storey of the building."
- **Checked:** Read at source, 27 December 2026. Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number ONE-08.
- **Status:** In use
- **App check:** The whole floor plate is measured to the outside wall, not the rooms.
- **Caution:** This is where a small plan goes wrong: a floor of 210 m2 with 170 m2 of office needs two stairs.
- **Owner note:**

### One stair: the core

#### ARC-75 · The stair is a closed shaft of brick or concrete

- **Rule:** The one stair stands in its own fire-rated shaft. With only one stair shaft in the building, that shaft is brick or concrete, not drywall. No pipes, cables or ducts of the rest of the building run in it, and no toilet is in it. At most two doors open into it on each storey.
- **Applies to:** Every inside exit stair. The brick or concrete part: buildings with one stair shaft.
- **Source:** SCDF Fire Code 2023, cl. 3.8.7a and b.(5), PDF p. 65; cl. 3.8.1; cl. 2.3.3a.(1); "masonry" is cl. 1.4.71 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-2-means-of-escape/clause-2.3-means-of-escape-requirements
- **Quote:** On drywall: "the building shall have at least two independent exit staircase shafts (scissors exit staircases are considered single shaft)." On doors: "shall not have more than two exit doors opening into the exit staircase shaft at each storey."
- **Checked:** Read at source, 27 December 2026. Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number ONE-09.
- **Status:** In use
- **App check:** The stair is drawn as a closed shaft with concrete or brick walls and one door a floor; lift and risers stand beside it in their own shafts.
- **Caution:** The final way out is not counted among the two doors. A few things may be in the shaft: rising mains, the stair's own sprinkler, one small water pipe. The fire rating of the walls depends on Table 3.3A, which this draft does not copy; a door has at least half the rating of the wall (cl. 3.8.6a).
- **Owner note:**

#### ARC-76 · The stair is on an outside wall, or has a fan

- **Rule:** The stair has fixed openings in an outside wall of at least 10% of its floor area on each floor, or mechanical ventilation.
- **Applies to:** Every exit stair.
- **Source:** SCDF Fire Code 2023, cl. 2.3.3d.(7), PDF p. 39 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "All exit staircases shall be ventilated by fixed openings in the external walls, such openings being of area not less than 10% of the floor area per floor of the staircase, or mechanically ventilated to comply with the requirements in Chapter 7."
- **Checked:** Read at source, 27 December 2026. Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number ONE-10.
- **Status:** In use
- **App check:** The one stair stands on an outside wall, with a fixed opening of at least 10% of its floor area drawn on every floor. It is never put inside the building, where it would need a fan.
- **Caution:** Openings of rooms stay 1.5 m away sideways and 3 m below (cl. 2.3.3a.(3)). On a plot built up to its side walls, only the front and back are open.
- **Owner note:**

#### ARC-77 · The stair lets out straight to the open

- **Rule:** At ground level the one stair leads straight outside, or to an open-sided corridor. It does not end in the lobby.
- **Applies to:** Buildings with one stair.
- **Source:** SCDF Fire Code 2023, cl. 2.3.3c.(1), (2) and (4), PDF p. 39 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "All exit staircases shall discharge at ground level directly into: (a) an external space, or (b) an open-sided external corridor with no commercial activity and is not more than 5m from the building eave line". On the exception: "a maximum of 50% of the total number of exit staircase can be discharged directly to the ground level covered circulation space".
- **Checked:** Read at source, 27 December 2026. Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number ONE-11.
- **Status:** In use
- **App check:** The stair has its own outside door on the ground floor. The distance from it to the windows and doors of rooms (3 m, or 1.5 m on the same wall) is not checked.
- **Caution:** That one stair cannot use the 50% exception is arithmetic from the clause (half of one is none), not its own words.
- **Owner note:**

#### ARC-78 · No smoke-free lobby up to four storeys

- **Rule:** A stair serving more than four storeys above ground is entered through a smoke-free lobby or an open corridor. So the small one-stair building of ARC-67 to ARC-70 needs none.
- **Applies to:** Every exit stair. Flats have terms of their own.
- **Source:** SCDF Fire Code 2023, cl. 2.2.13 and b.(4), PDF p. 36 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-2-means-of-escape/clause-2.2-determinations-of-exit-requirements
- **Quote:** "Entry at every storey level (including 1st storey) to an exit staircase serving more than four storeys above ground level shall be through any one of the following". Lobby: "at least 3m² and with minimum clear width of 1.2m."
- **Checked:** Read at source, 27 December 2026. Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number ONE-12.
- **Status:** In use
- **App check:** No lobby is drawn in a core with one stair, which serves four storeys at most.
- **Caution:** That a four-storey building needs none is what the words leave out, not a sentence in them.
- **Owner note:**

#### ARC-79 · One waiting place for a wheelchair on each upper floor

- **Rule:** A building with a lift has a place on every storey but the first where a person in a wheelchair can wait for help: 900 x 1400 mm, clear of the way out. Two are needed with two stairs; the one-stair building is let off the second.
- **Applies to:** Buildings other than homes, hospitals and nursing homes, served by a lift.
- **Source:** SCDF Fire Code 2023, cl. 2.4.1a.(5), 2.4.2a and b, and 2.4.4a, PDF p. 44 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "There shall be at least two designated PWD Holding Points remotely positioned on every storey of a building except for a building designed with a single exit staircase allowed under this Code." and "at least 900mm X 1.4m".
- **Checked:** Read at source, 27 December 2026. Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number ONE-13.
- **Status:** In use
- **App check:** A place of 900 x 1400 mm is kept clear by the stair door on every upper floor of a building with a lift.
- **Caution:** The clause says "except" without saying "one instead"; one is read from cl. 2.4.2a, which asks for a place on all storeys.
- **Owner note:**

#### ARC-80 · A lift from five storeys, and what it means below that

- **Rule:** A building of five storeys or more, basements counted, has at least one passenger lift. All levels must also be usable by people with disabilities.
- **Applies to:** All buildings but landed houses.
- **Source:** BCA, Approved Document for Fixed Installations, version 1.0, October 2025, B.4.6, p. 6 · https://isomer-user-content.by.gov.sg/338/a3514351-1654-4fd2-a6a2-ff135f748a49/approved-document-for-fixed-installations_rev12416ec12d98847379570c6d3e39c14c8.pdf; BCA Code on Accessibility 2025, cl. 2.1.1, p. 18 · https://go.gov.sg/bca-coa2025
- **Quote:** "A building comprising 5 or more storeys (including the ground level and any basement level) must be provided with at least one passenger lift." and "All areas or levels must be made accessible for persons with disabilities and other intended users, including employees, visitors and the public".
- **Checked:** Read at source, 27 December 2026. Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number ONE-14.
- **Status:** In use
- **App check:** One wheelchair lift (ARC-21, ARC-22) is drawn in every building of two storeys or more that is not a house. If it is taken out, the plan says what the accessibility code asks.
- **Caution:** The two sources leave a gap at two to four storeys: the first asks for no lift, the second asks that every level can be reached. No exception for small buildings was found in either. A qualified person must say.
- **Owner note:**

### Staircases and headroom

#### ARC-36 · Staircase risers, treads, headroom, handrails

- **Rule:** Any staircase has risers of at most 175 mm, headroom of at least 2.0 m above the pitch line, and a handrail 800 to 1000 mm above the pitch line. Treads are at least 225 mm inside a residential unit, 250 mm in an industrial building and 275 mm elsewhere, including common stairs in residential buildings.
- **Applies to:** All staircases.
- **Source:** BCA Approved Document, Acceptable Solutions, Version 7.08 (Oct 2025), cl. E.3.4.1, p. 19; cl. E.3.4.2, p. 20; cl. C.3.2.1 and Note 3, p. 14; cl. E.3.6.2, p. 22 · https://isomer-user-content.by.gov.sg/338/9b829cff-5743-47b1-8fbf-b4c8f426d6df/approved-document-v7-07.pdf; SCDF Fire Code 2023, cl. 2.3.3d.(4) and (5), PDF p. 39, gives the same riser, treads (250 mm for Purpose Groups VI and VIII) and 2 m headroom for exit staircases · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "The height of a riser shall not be more than 175 mm."; "a) 225 mm ... b) 250 mm, if the staircase is in an industrial building; or c) 275 mm ... including common staircases in a residential building."; headroom "not be less than 2.0 metres", measured "between the pitch line and any point directly above"; "between 800 mm and 1000 mm above the pitch line."
- **Checked:** Read at source, confirmed.
- **Caution:** The edition is v7.08, not v7.07: the draft's v7.07 link now serves Version 7.08, October 2025. Figures unchanged.
- **Status:** In use
- **App check:** Riser and tread from stair geometry; landing spacing; headroom.
- **Owner note:**

#### ARC-50 · Staircase landings and uniform steps

- **Rule:** A staircase has a landing at every floor level and door opening, and an intermediate landing at least every 18 risers (except spiral stairs); landings are at least 1000 mm clear wide with no step or drop. Any flight of more than 5 steps has a handrail on at least one side, and risers and treads are uniform within a flight to within 5 mm.
- **Applies to:** All staircases.
- **Source:** BCA Approved Document v7.08, cl. E.3.5.1 to E.3.5.4, pp. 20 to 21; cl. E.3.6.1, p. 22; cl. E.3.4.4 and Note 1, p. 20 · https://isomer-user-content.by.gov.sg/338/9b829cff-5743-47b1-8fbf-b4c8f426d6df/approved-document-v7-07.pdf
- **Quote:** "intervals of not more than 18 risers"; "The clear width of any landing shall not be less than 1000 mm."; "more than 5 steps".
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Riser and tread from stair geometry; landing spacing; headroom.
- **Owner note:**

#### ARC-51 · Headroom in rooms and circulation

- **Rule:** Every room, access route and circulation space has at least 2.0 m headroom, measured to the underside of any beam, duct, pipe or fitting.
- **Applies to:** All buildings.
- **Source:** BCA Approved Document v7.08, cl. C.3.2.1, p. 14 · https://isomer-user-content.by.gov.sg/338/9b829cff-5743-47b1-8fbf-b4c8f426d6df/approved-document-v7-07.pdf
- **Quote:** "shall not be less than 2.0 metres."
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Riser and tread from stair geometry; landing spacing; headroom.
- **Homes:** Rooms also have a ceiling at least 2.4 m above the floor. Corridors, lobbies, bathrooms and dropped beams or ducts are let off, but keep the 2.0 m. See HOM-61.
- **Owner note:**

### Fire engine access

#### ARC-37 · Fire engine access road and accessway

- **Rule:** A fire engine access road is at least 4 m clear wide, with at least 4.5 m overhead clearance. The near edge of the fire engine accessway is 2 m to 10 m horizontally from the centre of the fire access opening (up to 13 m where that centre is no more than 20 m above the accessway), and a dead-end accessway or access road longer than 46 m needs a cul-de-sac turning facility (ARC-65); accessway width by height is in ARC-49.
- **Applies to:** Site layout.
- **Source:** SCDF Fire Code 2023, cl. 4.2.1c, PDF p. 113; cl. 4.2.2c and exception (1), cl. 4.2.2e.(1) and cl. 4.2.2f.(1), PDF p. 114 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "Fire engine access roads shall have a clear width of at least 4m."; "at least 2m or at most 10m from the centre position of the fire access opening"; "extended to at most 13m, provided the height ... is not more than 20m"; "shall not exceed 46m in length"; "the overhead clearance for passage of firefighting appliances shall be at least 4.5m".
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Width of fire engine road and accessway; horizontal distance from accessway edge to access openings; dead-end length.
- **Owner note:**

#### ARC-49 · Fire engine accessway width by height

- **Rule:** The fire engine accessway width depends on habitable height and use, as in the table below, and the access road is always at least 4 m wide. A residential accessway is at least 15 m long or a quarter of the perimeter, whichever is greater; the accessway is on level ground or no steeper than 1:15, and the access road no steeper than 1:8.3.
- **Applies to:** Site layout.
- **Source:** SCDF Fire Code 2023, Tables 4.2A, 4.2B and 4.2C, PDF pp. 123 to 124; cl. 4.2.2d, PDF p. 114 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "Width of fire engine accessway* Not required ≥ 6m ≥ 7m"; Table 4.2C "≥ 6m ≥ 6m ≥ 7m"; "the gradient shall not exceed 1:15 ... not exceeding a gradient of 1:8.3."
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Width of fire engine road and accessway; horizontal distance from accessway edge to access openings; dead-end length.
- **Owner note:**

| Use | Habitable height up to 10 m | Over 10 m up to 50 m | Over 50 m |
|---|---|---|---|
| Residential (Purpose Group II) and Purpose Groups III, IV, V and VII | Not required | At least 6 m | At least 7 m |
| Industrial and warehouse (Purpose Groups VI and VIII) | 6 m | 6 m | 7 m |

#### ARC-65 · Fire engine turning facility sizes

- **Rule:** The turning facility at the end of a dead-end fire engine accessway is sized by habitable height, using the dimensions R1 to L4 labelled in the Fire Code diagram, as in the table below. Purpose Group VI and VIII buildings up to 10 m use the middle column; Purpose Group I buildings always use the first.
- **Applies to:** Dead-end fire engine accessways over 46 m (ARC-37).
- **Source:** SCDF Fire Code 2023, cl. 4.2.2e.(1) and (2), PDF p. 114, and Diagram 4.2.2e "Turning facilities for firefighting appliances", table "Dimensions of Turning Facilities for Firefighting Appliances", PDF p. 118 (table text and drawing read; notes "*" and "#") · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "R1 4.0m 6.5m 7.5m"; "L3 15.0m 28.1m 33.5m".
- **Checked:** Read at source, added.
- **Caution:** The geometry of each R and L is only in the drawing; the app must draw from the diagram.
- **Status:** In use
- **App check:** Turning facility on dead-end fire accessways over 46 m.
- **Owner note:**

| Dimension | Up to 10 m | Over 10 m to 50 m | Over 50 m |
|---|---|---|---|
| R1 | 4.0 m | 6.5 m | 7.5 m |
| R2 | 8.0 m | 10.5 m | 12.0 m |
| R3 | 8.5 m | 12.0 m | 14.8 m |
| L1 | 4.0 m | 4.0 m | 4.5 m |
| L2 | 11.0 m | 16.0 m | 21.0 m |
| L3 | 15.0 m | 28.1 m | 33.5 m |
| L4 | 8.0 m | 10.5 m | 12.0 m |

### Accessibility

#### ARC-40 · Which accessibility code applies

- **Rule:** The Code on Accessibility 2025 applies where the first set of plans goes to BCA for regulatory approval on or after 1 Nov 2025; earlier projects may still be under the 2019 code. The specialist says which code it used.
- **Applies to:** All projects.
- **Source:** BCA, Annex A: Factsheet on BCA's initiatives for an accessible and inclusive Built Environment (media release, 7 Apr 2025), para 6, p. 2 · https://isomer-user-content.by.gov.sg/338/0697131a-697a-413d-a935-a06bd5e5f76f/bca-media-factsheet---code-on-accessibility-in-the-built-environment-2025.pdf
- **Quote:** "The Code's requirements will apply to buildings where the first set of plans are submitted to BCA for regulatory approval on or after 1 November 2025."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

#### ARC-13 · Primary accessible route width

- **Rule:** A primary accessible route is at least 1500 mm clear for the uses in the table below, with passing spaces (ARC-15), and at least 1800 mm for all other uses.
- **Applies to:** Main accessible route.
- **Source:** BCA Code on Accessibility in the Built Environment 2025 (Version 1.1), cl. 4.2.1.1(a) and Table 3 "Accessible Route Widths", p. 30 · https://go.gov.sg/bca-coa2025
- **Quote:** "Residential; Office buildings, including business parks; Hotels, boarding houses, chalets and backpacker hotels; Serviced apartments; Hostels, halls of residence or dormitories; Preschools, primary and secondary schools; Factories, workshops, industrial buildings, warehouses; Purpose-built workers' dormitories ... 1500 mm*"; "All other uses 1800 mm"; "*Passing spaces in accordance with clause 4.2.1.2 must be provided."
- **Checked:** Read at source, confirmed.
- **Caution:** Settles the first-pass contradiction: COA 2019 gave 1200 mm to unlisted building types; COA 2025 gives 1800 mm to "All other uses".
- **Status:** In use
- **App check:** Clear width of each accessible route against Table 3 by use; only for projects under COA 2025 (ARC-40).
- **Owner note:**

| Use | Minimum clear width |
|---|---|
| Residential | 1500 mm |
| Offices and business parks | 1500 mm |
| Hotels, boarding houses, chalets and backpacker hotels | 1500 mm |
| Serviced apartments | 1500 mm |
| Hostels, halls of residence and dormitories | 1500 mm |
| Preschools, primary and secondary schools | 1500 mm |
| Factories, workshops, industrial buildings and warehouses | 1500 mm |
| Purpose-built workers' dormitories | 1500 mm |
| All other uses | 1800 mm |

#### ARC-14 · Other accessible route width

- **Rule:** Accessible routes that are not primary routes are at least 1200 mm clear.
- **Applies to:** Secondary accessible routes.
- **Source:** BCA Code on Accessibility 2025, cl. 4.2.1.1(b), p. 30 · https://go.gov.sg/bca-coa2025
- **Quote:** "be at least 1200 mm for all other accessible routes."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Clear width of each accessible route (1200 mm for non-primary routes); only for projects under COA 2025 (ARC-40).
- **Owner note:**

#### ARC-15 · Passing spaces on narrow routes

- **Rule:** Where an accessible route is narrower than 1800 mm, provide at least one passing space of 1800 x 1800 mm, with further passing spaces no more than 25 m apart.
- **Applies to:** Accessible routes under 1800 mm.
- **Source:** BCA Code on Accessibility 2025, cl. 4.2.1.2, p. 31; Figure 16, p. 32 · https://go.gov.sg/bca-coa2025
- **Quote:** "Where the width of accessible routes is less than 1800 mm, at least one passing space must be provided ... (a) the passing space must have a minimum clear floor space of 1800 mm by 1800 mm; and (b) additional passing spaces must be provided at intervals of no more than 25 m."
- **Checked:** Read at source, confirmed.
- **Caution:** The COA 2019 50 m interval for parks is not in this clause.
- **Status:** In use
- **App check:** Passing spaces every 25 m on routes under 1800 mm; only for projects under COA 2025 (ARC-40).
- **Owner note:**

#### ARC-16 · Door clear opening on accessible routes

- **Rule:** A doorway on an accessible route has at least 850 mm clear opening, measured from the door face to the doorstop with the door open at 90 degrees. On a double-leaf door, at least one active leaf meets this.
- **Applies to:** Doors on accessible routes.
- **Source:** BCA Code on Accessibility 2025, cl. 4.4.2.1 and cl. 4.4.3.1, p. 37 · https://go.gov.sg/bca-coa2025
- **Quote:** "The clear opening of doorways must be at least 850 mm measured between the face of the door and the face of the doorstop with the door opened at 90°."; "at least one active leaf must be in accordance with clauses 4.4.2 and 4.4.6."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Door clear openings on accessible routes; only for projects under COA 2025 (ARC-40).
- **Owner note:**

#### ARC-18 · Wheelchair turning and clear floor spaces

- **Rule:** A wheelchair needs at least 1500 mm to turn within a confined space such as a toilet or small lobby, and at least 1800 x 1800 mm where it must turn freely. Related clear floor spaces are in the table below.
- **Applies to:** Toilets, lobbies, corridor ends.
- **Source:** BCA Code on Accessibility 2025, cl. 1.3.4.1 and 1.3.4.2, p. 12; Figure 2, p. 13; cl. 1.3.4.3, 1.3.4.4, 1.3.4.5 and 1.3.3.1 · https://go.gov.sg/bca-coa2025
- **Quote:** "The minimum clear floor space for a wheelchair to turn within a confined space is 1500 mm."; "The minimum clear floor space for a wheelchair to turn freely is 1800 mm, as shown in Figure 2"; Figure 2: "1800 min" both ways.
- **Checked:** Read at source, confirmed.
- **Caution:** Settles the first-pass contradiction: the COA 2019 1800 x 1800 mm figure is the "turn freely" space, which COA 2025 keeps; 1500 mm is the separate confined-space figure. Use 1800 x 1800 mm in open areas and lobbies.
- **Status:** In use
- **App check:** 1500 mm circles in confined spaces and 1800 x 1800 mm free-turning spaces; only for projects under COA 2025 (ARC-40).
- **Owner note:**

| Space | Minimum clear floor space |
|---|---|
| Turn within a confined space | 1500 mm |
| Turn freely | 1800 x 1800 mm |
| Straight path | 900 x 1200 mm |
| Side transfer | 900 x 1500 mm |
| Confined space with controls | 1200 x 1500 mm |
| Stationary wheelchair | 750 x 1200 mm |

#### ARC-19 · Turning space at a dead-end corridor

- **Rule:** A dead-end accessible corridor has a turning space at least 2000 mm long in the direction of travel and 1500 mm wide.
- **Applies to:** Dead-end accessible corridors.
- **Source:** BCA Code on Accessibility 2025, cl. 4.2.1.3, p. 31; Figure 16, p. 32 · https://go.gov.sg/bca-coa2025
- **Quote:** "Where there is a dead-end corridor, a turning space of at least 2000 mm in the direction of travel and not less than 1500 mm wide must be provided"; "Min 1500 x 2000 turning space at dead-end corridor".
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Dead-end turning space; only for projects under COA 2025 (ARC-40).
- **Owner note:**

#### ARC-17 · Accessible gate, gantry and checkout lane

- **Rule:** Where turnstiles or gantries are provided, at least one accessible gate or gantry is at least 900 mm wide. Where checkout lanes are provided, at least one accessible checkout lane is at least 900 mm wide.
- **Applies to:** Gantries, turnstiles, checkouts.
- **Source:** BCA Code on Accessibility 2025, cl. 4.2.2.1 and 4.2.2.2, p. 31; Figure 17, p. 33 · https://go.gov.sg/bca-coa2025
- **Quote:** "Where turnstiles or gantries are provided, at least one accessible gate or gantry with a minimum width of 900 mm must be available as shown in Figure 17."; "at least one accessible checkout lane with a minimum width of 900 mm must be provided".
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Clear width of the accessible gate, gantry or checkout lane; only for projects under COA 2025 (ARC-40).
- **Owner note:**

#### ARC-24 · Ramps on accessible routes

- **Rule:** A ramp's gradient sets its longest run between landings, as in the first table below, and the gradient stays the same between landings. Landings, width, handrails and curved ramps follow the second table.
- **Applies to:** Ramps on accessible routes.
- **Source:** BCA Code on Accessibility 2025, Table 5 "Gradient and Length of Ramps", p. 47; cl. 4.6.2.1, 4.6.3.1 and Note, and 4.6.5.1, p. 46; cl. 4.6.5.2(a), p. 47; cl. 4.6.6.1 and 4.6.8.1(b), p. 48 · https://go.gov.sg/bca-coa2025
- **Quote:** "1:12 6000 / 1:14 9000 / 1:16 12000 / 1:20 15000 / 1:24 18000 / 1:25 or gentler ... Non-mandatory"; "be consistent between landings"; "a level platform with clear space of minimum 1500 mm depth and the width of the ramp"; "in accordance with clause 4.2.1 and Table 3"; "may be reduced to 1200 mm if an alternative stepped approach is provided adjacent to the ramp and the total rise does not exceed 1200 mm"; "A ramp run with rise greater than 175 mm must have handrails ... between 800 mm and 900 mm"; "gradient equal to 1:16 or gentler".
- **Checked:** Read at source, confirmed.
- **Caution:** Changed from COA 2019 Table 5 (1:15 gave 11 m; 1:25 gave 18 m). 1:12 still gives 6 m.
- **Status:** In use
- **App check:** Ramp gradient against the run limit between landings; landing depth 1500 mm.
- **Owner note:**

| Gradient | Longest run between landings |
|---|---|
| 1:12 | 6 m |
| 1:14 | 9 m |
| 1:16 | 12 m |
| 1:20 | 15 m |
| 1:24 | 18 m |
| 1:25 or gentler | No limit stated (colour contrast, handrails and edge protection not mandatory) |

| Item | Requirement |
|---|---|
| Landings | Level, at the top, the bottom and every change of direction, at least 1500 mm deep and the ramp's width |
| Clear width | As for the route (ARC-13, ARC-14); may drop to 1200 mm only where a stepped approach is beside the ramp and the total rise is at most 1200 mm |
| Handrails | Both sides, 800 to 900 mm high, where a run rises more than 175 mm |
| Curved ramps | 1:16 or gentler |

#### ARC-61 · Small level changes

- **Rule:** A small change of level on an accessible route is no steeper than the gradient in the table below for its rise. Over 175 mm, the ramp rules apply (ARC-24).
- **Applies to:** Thresholds, kerbs, minor level changes.
- **Source:** BCA Code on Accessibility 2025, cl. 4.5.1 and Table 4 "Changes in Levels", p. 43 · https://go.gov.sg/bca-coa2025
- **Quote:** "0 to 15 1:2 / More than 15 to 50 1:5 / More than 50 to 175 1:10 / Exceeding 175 1:12".
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Small level changes against Table 4.
- **Owner note:**

| Rise | Steepest gradient |
|---|---|
| 0 to 15 mm | 1:2 |
| Over 15 to 50 mm | 1:5 |
| Over 50 to 175 mm | 1:10 |
| Over 175 mm | 1:12 |

#### ARC-21 · Wheelchair-accessible lift

- **Rule:** Where passenger lifts are provided, at least one is wheelchair accessible from the entrance level and serves every level meant for wheelchair users. All passenger lifts also carry provisions for people with ambulant and sensory impairment.
- **Applies to:** Buildings with passenger lifts.
- **Source:** BCA Code on Accessibility 2025, cl. 4.9.1.1 and 4.9.1.2, p. 56; cl. 4.8.1.1 and 4.8.1.2, p. 52 · https://go.gov.sg/bca-coa2025
- **Quote:** "Where passenger lifts are provided in a building, at least one lift must be made accessible for wheelchair users from the entrance level for vertical circulation."; "The lift must serve all levels intended for access by wheelchair users."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** At least one lift reaching every wheelchair level.
- **Owner note:**

#### ARC-22 · Wheelchair lift car size

- **Rule:** A wheelchair lift car is at least 1200 mm wide and 1500 mm deep inside, with a clear door opening of at least 900 mm.
- **Applies to:** Wheelchair-accessible lifts.
- **Source:** BCA Code on Accessibility 2025, cl. 4.9.2.1 and 4.9.3.1, p. 56 · https://go.gov.sg/bca-coa2025
- **Quote:** "The minimum internal lift car size must be 1200 mm wide by 1500 mm deep."; "The lift car must have a clear door opening of at least 900 mm."
- **Checked:** Read at source, confirmed.
- **Caution:** COA 2019 had 1400 mm deep; COA 2025 is 1500 mm.
- **Status:** In use
- **App check:** At least one lift 1200 x 1500 mm internal, 900 mm door.
- **Owner note:**

#### ARC-23 · Clear space in front of a wheelchair lift

- **Rule:** The clear floor space in front of a wheelchair lift door is at least 1500 x 1500 mm or 1800 x 1800 mm, following the building type and route width in ARC-13. It may overlap the space for the landing call button if neither is impeded.
- **Applies to:** Lift lobbies.
- **Source:** BCA Code on Accessibility 2025, cl. 4.9.1.3 and its Note, p. 56 · https://go.gov.sg/bca-coa2025
- **Quote:** "The minimum clear floor space must be either at least 1500 mm by 1500 mm or 1800 mm by 1800 mm based on the building types and the required clear width as prescribed in Table 3."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Lift-lobby clear space of 1500 x 1500 mm or 1800 x 1800 mm by use; only for projects under COA 2025 (ARC-40).
- **Owner note:**

#### ARC-20 · Accessible WC cubicle and washroom sizes

- **Rule:** An accessible WC cubicle inside a male or female toilet is at least 1500 x 1750 mm clear inside. An accessible individual washroom is at least 1750 x 1750 mm, and a larger accessible individual washroom at least 1800 mm wide x 2100 mm deep (ARC-60 says when each is needed).
- **Applies to:** Accessible WC cubicles and washrooms.
- **Source:** BCA Code on Accessibility 2025, cl. 5.6.1(a), p. 72; cl. 5.2.1, p. 63 · https://go.gov.sg/bca-coa2025
- **Quote:** "have clear internal dimensions of at least 1500 mm by 1750 mm"; "(a) at least 1750 mm by 1750 mm for accessible individual washrooms; and (b) at least 1800 mm wide by 2100 mm deep for larger accessible individual washrooms."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Cubicle and washroom internal sizes.
- **Owner note:**

#### ARC-60 · Where accessible toilets are needed

- **Rule:** Where toilets are provided, put one accessible individual washroom (ARC-20) at every toilet cluster, with the variations and extras in the table below. This does not apply to bathrooms inside homes, hotel and hostel rooms, wards or dormitory living quarters.
- **Applies to:** Buildings with toilets.
- **Source:** BCA Code on Accessibility 2025, cl. 5.1.1 and Note, p. 61; cl. 5.1.2 (replacement by accessible WC cubicles); cl. 5.1.3 (larger washroom, list (a) to (i)); cl. 5.1.4 (schools); cl. 5.1.5, p. 62; cl. 5.1.6 · https://go.gov.sg/bca-coa2025
- **Quote:** "Where toilets are provided, at least one accessible individual washroom in accordance with clause 5.2 must be provided at every toilet cluster."; "at least one accessible individual washroom must be provided at every level where toilets are provided"; "at least one water closet cubicle for persons with ambulant mobility impairment ... for every four numbers of water closet cubicles or part thereof".
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Accessible washroom for each toilet cluster.
- **Owner note:**

| Case | Provision |
|---|---|
| Factories, workshops, warehouses and industrial buildings | One accessible individual washroom on each level with toilets, instead of one at each cluster |
| A level with two or more toilet clusters | All but one washroom may be replaced by accessible WC cubicles in the male and female toilets, keeping at least one washroom on that level |
| Schools | One washroom within 50 m of each function area on the level |
| Malls, sports facilities and pools, places of public resort, places of worship, markets and food centres, transport terminals, colleges and universities, hospitals and polyclinics | A larger accessible individual washroom as well |
| WC cubicles | One ambulant WC cubicle for every 4 WC cubicles or part |
| Urinals | One ambulant urinal where urinals are provided |

### Parking and vehicle access

#### ARC-26 · Standard car lot size

- **Rule:** A car lot is at least 2.4 m wide and 4.8 m long, or 5.4 m long for parallel parking. Widen it to 2.7 m with an obstruction on one side or 3.0 m with obstructions on both sides, where the obstruction is within the middle 2800 mm of the lot length; any element over 175 mm, such as a column, wall or duct, is an obstruction.
- **Applies to:** All car parks.
- **Source:** LTA Code of Practice on Vehicle Parking Provision in Development Proposals, 2019 Revised Edition, Version 1.1 (content updated as of January 2024), cl. 2.1.1, pp. 14 to 15 · https://www.lta.gov.sg/content/dam/ltagov/industry_innovations/industry_matters/development_construction_resources/vehicle_parking/pdf/cop_on_vehicle_parking_provision_in_development_proposals_2019_edition.pdf
- **Quote:** "Width 2.4m / Length 4.8m / Length for parallel parking 5.4m"; "located within the middle 2800mm ... minimum lot width shall be 2700mm ... 3000mm. Any large element above 175mm such as columns, walls or ducts constitutes an obstruction."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Lot sizes, aisle widths, obstructions in the middle 2800 mm, ramp widths and gradients, headroom.
- **Owner note:**

#### ARC-27 · Aisle for 90 degree parking

- **Rule:** An aisle serving 90 degree lots is 6.0 m wide one-way (lots on one or both sides) and 6.6 m two-way, and runs 4.8 m (one lot length) past the last lot. A dead-end end lot is widened to 3.0 m.
- **Applies to:** All car parks.
- **Source:** LTA Code of Practice on Vehicle Parking Provision, 2019 Revised Edition, cl. 2.1.2 table, p. 19; Fig. 2.1.2a "Extent of parking aisle", p. 21 (the 4800mm dimension beyond the last lot is in the figure only, no text); cl. 2.1.1, p. 18 · https://www.lta.gov.sg/content/dam/ltagov/industry_innovations/industry_matters/development_construction_resources/vehicle_parking/pdf/cop_on_vehicle_parking_provision_in_development_proposals_2019_edition.pdf
- **Quote:** "90° 6000mm 6000mm 6600mm"; "the end-lot shall be widened to 3000mm".
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Lot sizes, aisle widths, obstructions in the middle 2800 mm, ramp widths and gradients, headroom.
- **Owner note:**

#### ARC-54 · Parallel lots, corner gaps, angled aisles

- **Rule:** A parallel lot is 7.2 m long where cars cannot reverse in and 6.0 m long next to an obstruction, and perpendicular lots meeting at a corner need 300 mm gaps both ways. Aisle widths for angled parking are in the table below.
- **Applies to:** Car parks.
- **Source:** LTA Code of Practice on Vehicle Parking Provision, 2019 Revised Edition, cl. 2.1.1, pp. 16 to 17; cl. 2.1.2 table, p. 19 · https://www.lta.gov.sg/content/dam/ltagov/industry_innovations/industry_matters/development_construction_resources/vehicle_parking/pdf/cop_on_vehicle_parking_provision_in_development_proposals_2019_edition.pdf
- **Quote:** "minimum lot length must be 7.2 m ... the minimum lot length must be 6.0 m"; "300mm gaps vertically and horizontally".
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Lot sizes, aisle widths, obstructions in the middle 2800 mm, ramp widths and gradients, headroom.
- **Owner note:**

| Parking angle | One-way, bays one side | One-way, bays both sides | Two-way |
|---|---|---|---|
| Parallel | 3.6 m | 3.6 m | 6.0 m |
| 30 degree | 3.6 m | 4.2 m | 6.3 m |
| 45 degree | 4.2 m | 4.8 m | 6.3 m |
| 60 degree | 4.8 m | 4.8 m | 6.6 m |

#### ARC-28 · Car park headroom and ramp gradients

- **Rule:** Car park headroom is at least 2.2 m clear to beams, signs, sprinklers and fittings. Parking ramps with lots alongside are preferably 1:25 (4%) and never steeper than 1:20 (5%); clearway ramps and accessways are preferably 1:10 (10%) and at most 1:8.3 (12%).
- **Applies to:** All car parks.
- **Source:** LTA Code of Practice on Vehicle Parking Provision, 2019 Revised Edition, cl. 2.1.5 and cl. 2.1.4, p. 28; cl. 2.1.3 table, p. 21 · https://www.lta.gov.sg/content/dam/ltagov/industry_innovations/industry_matters/development_construction_resources/vehicle_parking/pdf/cop_on_vehicle_parking_provision_in_development_proposals_2019_edition.pdf; BCA Approved Document v7.08, cl. C.3.2.2, p. 14 (sheltered car park headroom) · https://isomer-user-content.by.gov.sg/338/9b829cff-5743-47b1-8fbf-b4c8f426d6df/approved-document-v7-07.pdf
- **Quote:** "shall be 2200mm"; "preferably be 1:25 (4%) and the maximum gradient shall not be steeper than 1:20 (5%)"; "1:10 (10%) Preferred 1:8.3 (12%) Maximum"; "not be less than 2.2 metres".
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Lot sizes, aisle widths, obstructions in the middle 2800 mm, ramp widths and gradients, headroom.
- **Owner note:**

#### ARC-53 · Clearway ramp and accessway widths

- **Rule:** Clearway ramps and accessways have the widths in the table below, and the inside radius of a curved ramp is 4500 mm.
- **Applies to:** Car park ramps and driveways.
- **Source:** LTA Code of Practice on Vehicle Parking Provision, 2019 Revised Edition, cl. 2.1.3 table, p. 21 · https://www.lta.gov.sg/content/dam/ltagov/industry_innovations/industry_matters/development_construction_resources/vehicle_parking/pdf/cop_on_vehicle_parking_provision_in_development_proposals_2019_edition.pdf
- **Quote:** "Width of straight clearway ramp and accessway 3600mm 3000mm per lane"; "Inside radius of curved clearway ramp and accessway 4500mm".
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Lot sizes, aisle widths, obstructions in the middle 2800 mm, ramp widths and gradients, headroom.
- **Owner note:**

| Ramp or accessway | Width |
|---|---|
| Straight, single lane | 3600 mm |
| Straight, multi-lane | 3000 mm each lane |
| Curved, single lane | 4200 mm |
| Curved, multi-lane, inside lane | 3600 mm |
| Curved, multi-lane, outside lane | 3300 mm |

#### ARC-29 · Motorcycle lot size

- **Rule:** A motorcycle lot is at least 0.8 m x 2.4 m, preferably 1.0 m x 2.5 m. A 500 mm gap between car and motorcycle lots where they adjoin is recommended.
- **Applies to:** Car parks with motorcycle lots.
- **Source:** LTA Code of Practice on Vehicle Parking Provision, 2019 Revised Edition, cl. 2.3, p. 35 · https://www.lta.gov.sg/content/dam/ltagov/industry_innovations/industry_matters/development_construction_resources/vehicle_parking/pdf/cop_on_vehicle_parking_provision_in_development_proposals_2019_edition.pdf
- **Quote:** "Minimum Preferred / Width 800mm 1000mm / Length 2400mm 2500mm"; "a gap of 500mm be provided".
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Lot sizes, aisle widths, obstructions in the middle 2800 mm, ramp widths and gradients, headroom.
- **Owner note:**

#### ARC-55 · Number of car lots by zone

- **Rule:** Car parking is a range with a lower and an upper bound set by zone: Zone 1 is the city and Marina Bay, Zone 2 is within 400 m of a rail station outside Zone 1, Zone 3 is the rest, and Zone 4 is car-lite precincts. Residential and office rates are in the table below; accessible lots are on top of LTA's minimum, and other uses are in the same LTA table.
- **Applies to:** Developments.
- **Source:** LTA Code of Practice on Vehicle Parking Provision, 2019 Revised Edition, cl. 1.2, p. 7 (zone definitions); Appendix A, Table 1 "Range-Based Parking Provision Standards", p. 73; cl. 1.7, p. 9 · https://www.lta.gov.sg/content/dam/ltagov/industry_innovations/industry_matters/development_construction_resources/vehicle_parking/pdf/cop_on_vehicle_parking_provision_in_development_proposals_2019_edition.pdf
- **Quote:** "Residential Car 1 lot per 2 dwelling units / 1 lot per 1.25 dwelling units"; "Offices Car 1 lot per 950m² 530m² 260m²"; accessible lots "shall be over and above LTA's minimum parking requirements".
- **Checked:** Read at source, added.
- **Caution:** No Zone 4 rates are given in this file.
- **Status:** In use
- **App check:** Lots required from GFA or unit count, by zone; show lower and upper bounds. The app cannot tell the zone; ask the user.
- **Owner note:**

| Use and bound | Zone 1 | Zone 2 | Zone 3 |
|---|---|---|---|
| Residential, lower bound | 1 lot for every 2 units | 1 lot for every 1.25 units | 1 lot for every 1.25 units |
| Residential, upper bound | 1 lot for every 1.25 units | 1 lot for every unit | 1 lot for every unit |
| Offices, lower bound | 1 lot for every 950 m2 | 1 lot for every 530 m2 | 1 lot for every 260 m2 |
| Offices, upper bound | 1 lot for every 590 m2 | 1 lot for every 330 m2 | 1 lot for every 210 m2 |

#### ARC-25 · Accessible car lot size

- **Rule:** An accessible car lot is at least 4800 x 3600 mm for angled parking; for parallel parking 5400 x 3600 mm, or 7200 x 3600 mm where cars cannot reverse in or the ends are obstructed. It is firm and level with no aeration slabs and sits near an accessible entrance or lift lobby; the number of lots is in ARC-59.
- **Applies to:** Accessible parking.
- **Source:** BCA Code on Accessibility 2025, cl. 3.3.2.1, p. 26; cl. 3.3.3.1, p. 27 · https://go.gov.sg/bca-coa2025
- **Quote:** "(a) have a firm, level surface without aeration slabs; (b) have the minimum dimensions of: (i) 4800 mm by 3600 mm for angled parking ... (ii) 5400 mm by 3600 mm for parallel parking ... (iii) 7200 mm by 3600 mm for parallel parking where vehicles cannot be parked by reversing or where there are obstructions at the ends"; "located close to an accessible entrance and/or lift lobby."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Accessible lot size and count from the total lots.
- **Owner note:**

#### ARC-59 · Number of accessible car lots

- **Rule:** Accessible car lots are on top of LTA's requirement, in the numbers in the table below. With 10 or fewer lots, the one lot is built to the accessible size but need not carry the Symbol of Access.
- **Applies to:** Car parks.
- **Source:** BCA Code on Accessibility 2025, cl. 3.3.1.1 and Table 2 "Provision of Accessible Vehicle Parking Lots" and its Note, p. 26 · https://go.gov.sg/bca-coa2025
- **Quote:** "1 to 10 1 1 / 11 to 50 2 1 / 51 to 100 4 2 / Every subsequent 200 lots or any part thereof 1 additional lot 1 additional lot" (columns: hospitals, other buildings); "be over and above the Land Transport Authority's parking requirements"; "one lot must be designed and constructed in accordance with the requirements in this Code but without displaying the Symbol of Access."
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Accessible lot size and count from the total lots.
- **Owner note:**

| Lots provided | Hospitals | Other buildings |
|---|---|---|
| 1 to 10 | 1 | 1 |
| 11 to 50 | 2 | 1 |
| 51 to 100 | 4 | 2 |
| Each further 200 lots or part | 1 more | 1 more |

### Plot ratio, height and setbacks

#### ARC-32 · Gross plot ratio and GFA

- **Rule:** Gross plot ratio is GFA divided by site area, with the site measured between survey boundary lines. GFA is covered floor area including half the thickness of external walls and facade elements (windows, railings, curtain walls) and excluding voids; with a curtain wall fixed to the main structure, measure to the middle of the outermost vertical facade element, such as the glass panel.
- **Applies to:** All developments.
- **Source:** URA Development Control handbook, GFA, Introduction (last updated 2 Dec 2026) · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/gross-floor-area/; URA Development Control handbook, Curtain Wall (last updated 6 Jun 2026) · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/gross-floor-area/curtain-wall/; Circular URA/PB/2022/09-DCG, effective 1 Jun 2023
- **Quote:** "including the half thickness of external walls or other building facade elements (e.g. windows, railings, curtain walls), but excluding voids."; "measured up to the middle of the outermost vertical facade element (e.g. the glass panel)."; "All agencies' floor areas will be measured to the middle of the wall."
- **Checked:** Read at source, corrected: the first draft said "measure to the edge of the structural slab".
- **Status:** In use
- **App check:** Total GFA (half wall thickness, curtain wall to mid-glass, minus voids) divided by site area.
- **Homes:** Land to be given up for a road or a drain may still count in the site area for this sum, but not for site coverage or the least site area. The plot ratio is the most allowed, not a promise. See HOM-29, HOM-30 and HOM-47.
- **Owner note:**

#### ARC-58 · Bonus GFA cap

- **Rule:** Bonus GFA from URA incentive schemes is capped at 10% above the Master Plan gross plot ratio in total, and does not carry over on redevelopment.
- **Applies to:** All developments.
- **Source:** URA Development Control handbook, GFA, Introduction (last updated 2 Dec 2026) · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/gross-floor-area/
- **Quote:** "Bonus GFA is allowed over and above the MP GPR subject to a maximum of 10% of the MP GPR."
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Total GFA (half wall thickness, curtain wall to mid-glass, minus voids) divided by site area.
- **Owner note:**

#### ARC-56 · Storeys for flats and condominiums

- **Rule:** On Residential-only sites, the most storeys allowed for flats and condominiums depends on gross plot ratio, as in the table below; near the Botanic Gardens the figures are 4, 10, 20 and 30. A basement storey protruding more than 1.0 m above ground on any side counts as a storey.
- **Applies to:** Residential flats and condominiums.
- **Source:** URA Development Control handbook, Flats and Condominiums, Building Height, Tables 1 and 2 (last updated 7 Jun 2026) · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/building-height/
- **Quote:** "1.4 5 / 1.6 12 / 2.1 24 / 2.8 36".
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Floor-to-floor height per storey by use; storey count against gross plot ratio.
- **Owner note:**

| Gross plot ratio | Maximum storeys |
|---|---|
| 1.4 | 5 |
| 1.6 | 12 |
| 2.1 | 24 |
| 2.8 | 36 |
| Above 2.8 | More than 36 |

#### ARC-31 · Floor-to-floor height, flats and condominiums

- **Rule:** Floor-to-floor heights for flats and condominiums are in the table below. Individual storeys may vary if the total equals the sum of the prescribed heights.
- **Applies to:** Residential flats and condominiums.
- **Source:** URA Development Control handbook, Flats and Condominiums, Building Height, Table 3 (last updated 7 Jun 2026) · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/building-height/
- **Quote:** "1st storey 5.0m 5.0m / Top storey 3.6m 5.0m / Other storeys 3.6m 3.6m".
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Floor-to-floor height per storey by use; storey count against gross plot ratio.
- **Owner note:**

| Storey | GPR 1.4 | GPR 1.6 and above |
|---|---|---|
| 1st storey | 5.0 m | 5.0 m |
| Top storey | 3.6 m | 5.0 m |
| Other storeys | 3.6 m | 3.6 m |

#### ARC-30 · Floor-to-floor height, commercial

- **Rule:** Commercial floor-to-floor height is at most 5 m, including any mezzanine. Variations are judged by use and location, and the building must still stay within the height worked out from the permitted storeys.
- **Applies to:** Commercial.
- **Source:** URA Development Control handbook, Commercial, Building Height (last updated 9 Jun 2026) · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/non-residential/commercial/building-height/
- **Quote:** "The maximum floor-to-floor height for commercial developments is 5m, including mezzanine floor."
- **Checked:** Read at source, confirmed.
- **Caution:** The draft's "and hotel, 5.0 m" is not on this page and was removed; the hotel figure is now ARC-62.
- **Status:** In use
- **App check:** Floor-to-floor height per storey by use.
- **Owner note:**

#### ARC-62 · Floor-to-floor height, hotels

- **Rule:** Hotel floor-to-floor height is at most 5 m, including any mezzanine. Variations are judged by use and location, within the height worked out from the permitted storeys.
- **Applies to:** Hotels.
- **Source:** URA Development Control handbook, Hotel, Building Height (last updated 9 Jun 2026) · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/non-residential/hotel/building-height/
- **Quote:** "The maximum floor-to-floor height for hotel developments is 5m, including mezzanine floor."
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Floor-to-floor height by use.
- **Owner note:**

#### ARC-63 · Floor-to-floor height, industrial and civic

- **Rule:** Industrial (Business 1 and Business 2) floor-to-floor height is at least 4.0 m, and at most 6.0 m in Sindo Industrial Estate. Civic and community institution floor-to-floor height is at most 5.0 m.
- **Applies to:** Industrial and civic buildings.
- **Source:** URA Development Control handbook, Business 1 (Industrial), Building Height (last updated 6 Jun 2026) · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/non-residential/b1/building-height/; Business 2 page (same path with b2, last updated 6 Jun 2026); Civic and Community Institution page (path c-ci, last updated 6 Jun 2026)
- **Quote:** "The minimum floor-to-floor height of industrial buildings is 4.0m. For Sindo Industrial Estate where there is a storey height control, the maximum floor-to-floor height control is 6.0m."; "The maximum floor-to-floor height of C&CI developments is 5.0m."
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Floor-to-floor height by use.
- **Owner note:**

#### ARC-35 · Landed house height

- **Rule:** A landed house is at most 12 m high in a 2-storey landed housing area and 15.5 m in a 3-storey area, measured from the higher of the allowable external platform level and PUB's minimum platform level.
- **Applies to:** Landed houses.
- **Source:** URA, Clarifications on Landed Housing Guidelines · https://www.ura.gov.sg/guidelines/best-practices/clarifications-landed-housing-guidelines/
- **Quote:** "The maximum building height is 12m for a 2-storey landed housing area and 15.5m for a 3-storey landed housing area."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

#### ARC-33 · Road buffer, commercial

- **Rule:** A commercial building is set back from the road reserve line to its external wall by the road buffer in the table below, which includes a green buffer. In the Central Area urban design rules apply and the building may abut the road reserve.
- **Applies to:** Commercial sites.
- **Source:** URA Development Control handbook, Commercial, Building Setback from Boundary, Table 1 (last updated 2 Nov 2026) · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/non-residential/commercial/building-setback/
- **Quote:** "Category 1 15m (5m) / Category 2 7.5m (3m) / Category 3 5m (3m) / Category 4 - 5 and slip road 5m (3m)".
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Distance from road reserve line to external wall.
- **Owner note:**

| Road | Road buffer | Green buffer included |
|---|---|---|
| Category 1 | 15 m | 5 m |
| Category 2 | 7.5 m | 3 m |
| Category 3 | 5 m | 3 m |
| Category 4 to 5 and slip roads | 5 m | 3 m |

#### ARC-64 · Road buffer, flats and condominiums

- **Rule:** Flats and condominiums are set back from the road reserve line to the external wall by the road buffer in the table below (green buffer in brackets). In the Central Area urban design rules apply.
- **Applies to:** Residential flats and condominiums.
- **Source:** URA Development Control handbook, Flats and Condominiums, Setback, Table 1 (last updated 30 Nov 2026) · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/setback/
- **Quote:** "Category 1 Residential 6 storeys and above 30m (5m) Residential up to 5 storeys 24m (5m)"; "For roads that are not categorised, the minimum road buffer of 7.5m applies."
- **Checked:** Read at source, added.
- **Caution:** Common boundary setbacks rise with storey height (URA Table 2); not transcribed.
- **Status:** In use
- **App check:** Residential road buffer: distance from road reserve line to external wall.
- **Homes:** The setback from the neighbour's boundary is now read, with its whole table. See HOM-49, and HOM-50 beside a Good Class Bungalow Area.
- **Owner note:**

| Road and building height | Road buffer (green buffer) |
|---|---|
| Category 1, 6 storeys and above | 30 m (5 m) |
| Category 1, up to 5 storeys | 24 m (5 m) |
| Category 2, 6 storeys and above | 15 m (5 m) |
| Category 2, up to 5 storeys | 12 m (5 m) |
| Category 3, 6 storeys and above | 10 m (3 m) |
| Category 3, up to 5 storeys | 7.5 m (3 m) |
| Category 4 to 5 and slip roads | 7.5 m (3 m) |
| Uncategorised roads | 7.5 m minimum |
| River Valley, Newton and Orchard | 7.5 m (3 m) |

#### ARC-57 · Common boundary setback, commercial

- **Rule:** A commercial building is set back at least 3 m from a common boundary with another development, including a 2 m peripheral planting verge.
- **Applies to:** Commercial sites.
- **Source:** URA Development Control handbook, Commercial, Building Setback from Boundary, Table 2 (last updated 2 Nov 2026) · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/non-residential/commercial/building-setback/
- **Quote:** "Common boundary with other developments 3m (including 2m peripheral planting verge)".
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Distance from common boundary to external wall.
- **Owner note:**

#### ARC-34 · Multi-storey car park setback

- **Rule:** A multi-storey car park is set back from a common boundary at least 6 m where its facade has openings and at least 4.5 m where it has none. Its setback from the road follows the commercial road buffer (ARC-33).
- **Applies to:** Multi-storey car parks.
- **Source:** URA Development Control handbook, Commercial, Building Setback from Boundary, Table 4 (last updated 2 Nov 2026) · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/non-residential/commercial/building-setback/
- **Quote:** "MSCP façade with openings ... 6m (minimum)"; "MSCP façade with no openings 4.5m (minimum)".
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Distance from road reserve line or common boundary to external wall.
- **Homes:** A car park with flats or a condominium has its own road setback: 15 m from a Category 1 road and 7.5 m from a Category 2 road, 5 m of each green. On Category 3 to 5 roads and slip roads it follows the main use of the site, so the road buffer for homes (ARC-64), 3 m of it green. The 6 m and 4.5 m to a neighbour are the same. URA, Flats and Condominiums, Building Setback from Boundary, Tables 4 and 5 (last updated 30 November 2026) · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/setback/
- **Owner note:**

### Sanitary provision

#### ARC-38 · Toilet counts in public places

- **Rule:** NEA's sanitary counts apply only to public toilets in the places in the first table below, counted by floor area, seats, bus lots or capacity from NEA's tables, with the general provisions in the second table. Places not listed, such as offices, have no NEA count: provide "sufficient" facilities and ask the user.
- **Applies to:** Premises with public toilets, as listed.
- **Source:** NEA Code of Practice on Environmental Health, 2025 Edition, Appendix 2 (a), (b) and (e), p. 32 (PDF p. 38); tables pp. 33 to 36 (PDF pp. 39 to 42); scope: cl. 2.2.1, p. 10 (PDF p. 16) · https://assets.app.optical.gov.sg/nea/production/published/collections/content_resource/0853e061-c4b0-483c-9b6b-3067ee556178/5261e7ff-db8b-43fa-a7ff-fbdeacf25407.pdf
- **Quote:** "Premises can provide unisex toilets of up to 20% of the total numerical requirements of male and female WCs. There shall be at least one female WC and one male WC provided."; "1 WHB for every 2 count of WCs and/or URs, subject to a minimum of 1"; "These facilities are over and above the provisions of accessible toilet, family toilet and child-friendly water closet"; "Owners/occupiers should provide sufficient sanitary facilities ... for toilets that fall out of the categories of places mentioned in Appendix 2."; "WC can be used to replace UR."; shopping mall floor "351 sq m to 700 sq m 3 2 1 1 1" (female WC, WHB; male WC, UR, WHB).
- **Checked:** Read at source, corrected: the first draft said "All premises".
- **Caution:** The tables give "1*" (one unisex toilet) for the smallest mall, supermarket and food places (up to 350 or 250 m2), which sits uneasily with "at least one female WC and one male WC"; flag for the owner.
- **Status:** In use
- **App check:** Only where the user says the place is one of NEA's listed public-toilet categories; otherwise ask.
- **Owner note:**

| Places where NEA counts apply |
|---|
| Shopping malls (counted floor by floor) |
| Supermarkets and wet markets |
| Eating establishments and food centres |
| Bars and nightclubs |
| Conference halls, cinemas, theatres, convention and exhibition halls |
| Parks |
| Bus interchanges, MRT stations, petrol stations |
| Stadiums and public pools |
| Construction sites |

| Item | Provision in listed places |
|---|---|
| WCs | At least one female and one male WC |
| Unisex WCs | Up to 20% of the combined male and female WC count (1 if 20% is under 1) |
| Wash basins | 1 for every 2 WCs and/or urinals, minimum 1 |
| Urinals | A WC may replace a urinal |
| Accessible, family and child toilets | On top of these counts |
| Toilet cubicles | At least 900 mm wide x 1500 mm deep (ARC-66) |

#### ARC-66 · Public toilet cubicle size and lighting

- **Rule:** Every toilet cubicle in a public toilet is at least 900 mm wide and 1500 mm deep, and lighting is at least 300 lux. The main toilet entrance is preferably doorless, with a labyrinth entrance.
- **Applies to:** Public toilets (as listed in ARC-38).
- **Source:** NEA Code of Practice on Environmental Health, 2025 Edition, cl. 2.3(e), (c) and (d), p. 11 (PDF p. 17) · https://assets.app.optical.gov.sg/nea/production/published/collections/content_resource/0853e061-c4b0-483c-9b6b-3067ee556178/5261e7ff-db8b-43fa-a7ff-fbdeacf25407.pdf
- **Quote:** "All toilet cubicles shall be at least 900 mm wide and 1500 mm deep."; "should have no door and with a labyrinth entrance"; "The minimum lighting level shall be 300 lux".
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Cubicle internal sizes.
- **Owner note:**

#### ARC-97 · An accessible shower beside each group of showers

- **Rule:** Where a toilet block has showers, it also has one accessible shower room, at least 1500 x 1500 mm clear inside, on top of the other showers. Joined with an accessible washroom, the room is at least 2000 x 1750 mm clear. It has a shower seat and grab bars, and its door opens outward or slides.
- **Applies to:** All buildings with showers, but for what the code's own note leaves out: children's toilets, hospital wards, nursing homes, homes for the aged, welfare homes and the living quarters of workers' dormitories. Hostels and dormitories also have a rule for their rooms (cl. 7.6.2: 1 accessible room for every 100 or part), and a purpose-built workers' dormitory has at least one accessible room with such a shower (cl. 7.7.2).
- **Source:** BCA Code on Accessibility 2025, cl. 5.1.8, 5.1.9 and their Note, p. 62; cl. 5.7.1.1, 5.7.1.2 and 5.7.1.3, p. 74, Figures 51 and 52, pp. 75 and 76; door, cl. 5.8.1.1, p. 78; cl. 7.6.2 and 7.7.2 · https://go.gov.sg/bca-coa2025
- **Quote:** "Where shower facilities are provided, at least one accessible individual shower facility in accordance with clause 5.7 must be provided at every toilet cluster with shower facilities."; "must have clear internal dimensions of at least 1500 mm by 1500 mm"; "the minimum internal dimensions must be 2000 mm by 1750 mm"; "swing outwards ... or be designed as a sliding/folding door".
- **Checked:** Read at source, 27 December 2026, and once more on the day it was put in use. Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number TOI-11.
- **Status:** In use
- **App check:** The planner puts the shower in the accessible washroom of the core, which is large enough for both, or draws a room of its own where there is none. The review names a floor with showers and no accessible one, and one that is too small. Nothing is said of workers' dormitories, wards and the other places of the Note. How far from the showers it may stand is not in the code: the app's 30 m is a starting value.
- **Caution:** Confirm it with a qualified person for a barracks: the code names hostels, halls of residence and dormitories, not barracks. Cl. 5.1.9 allows an accessible cubicle in the men's and women's showers in its place where a level has two or more groups of showers and one accessible shower room stays. The app does not check seat heights, grab bars, taps, alarm or signs.
- **Owner note:**

#### ARC-98 · The door of an accessible toilet opens outward

- **Rule:** The door of an accessible toilet, washroom or shower room opens outward, or it slides or folds.
- **Applies to:** Every accessible toilet, washroom and shower room of a new building. In use for buildings StoreyBook plans from 29 December 2026; an older plan gets a note and is not changed.
- **Source:** BCA Code on Accessibility 2025, cl. 5.8.1.1, p. 78 · https://go.gov.sg/bca-coa2025
- **Quote:** "swing outwards ... or be designed as a sliding/folding door".
- **Checked:** Read at source, 27 December 2026, for ARC-97, and its clause and page kept from that reading. Approved by the owner, 29 December 2026; read by an AI, not by a professional.
- **Status:** In use
- **App check:** The planner turns these doors outward. The review names one that opens into the room. The way past the open door is measured by ARC-44, half the width the corridor has to have (ARC-43); where less is left, or a thing or another door stands in the way, the planner's reply and the review say so.
- **Caution:** The app does not check the lock, the handle or the pull bar.
- **Owner note:**

## Not read

#### ARC-39 · Preschool capacity and outdoor play area

- **Rule:** Preschool capacity factors for each child, and outdoor play area (draft figures).
- **Applies to:** Preschools.
- **Source:** ECDA Code of Practice · www.ecda.gov.sg
- **Checked:** Not read: www.ecda.gov.sg refused on 11 Dec 2026, second pass (proxy "connect_rejected, HTTP 403").
- **Caution:** The draft figures are not given in this file.
- **Status:** Not read
- **App check:** Do not check until the source is read.
- **Owner note:**

## Questions to ask the user

1. What is the building used for, floor by floor (office, shop, clinic, school, flats, mixed)? Use sets the occupant load factor, travel distances, exit capacity and corridor widths (ARC-04, ARC-41 to ARC-43, ARC-48).
2. How many people will use each floor, or how many staff, seats, beds or children? This sizes exits, stairs and toilets.
3. How many storeys above and below ground, and roughly what habitable height? This drives exit stair count (the 24 m and 60 m residential single-stair limits, the 15 m / 4th storey / 200 m2 office and shop limit), fire engine accessway width and URA height controls.
4. Will the building be sprinklered? Travel distances, dead ends and exit separation change with sprinklers.
5. What is the site: area, boundary shape, and the category of each road it fronts? This sets setbacks and the plot ratio check.
6. What is the allowed gross plot ratio and height control for the site (from the URA Master Plan)? The app cannot look this up.
7. Is the site in the Central Area or a conservation or special control area? Setbacks and frontage rules differ.
8. When will plans first go to BCA (before or after 1 Nov 2025)? This decides COA 2019 or COA 2025.
9. Which LTA parking zone is the site in (city, within 400 m of a rail station, elsewhere, car-lite)? How many car and motorcycle lots, and will parking be surface, basement or multi-storey?
10. Is any floor open plan without a fixed layout? If so the direct-distance rule (ARC-06) applies.
11. For flats: is escape through an external corridor or an internal lobby? The one-way limit differs (ARC-07).

## Library items

| Item | Typical size | Source |
|---|---|---|
| Exit door | 850 mm clear minimum | FC 2023, cl. 2.2.7a (ARC-01) |
| Car parking lot | 2400 x 4800 mm (2700 / 3000 mm wide beside obstructions) | LTA COP, cl. 2.1.1 (ARC-26) |
| Parallel car lot | 2400 x 5400 mm (7200 mm if no reversing in; 6000 mm next to an obstruction) | LTA COP, cl. 2.1.1 (ARC-26, ARC-54) |
| Motorcycle lot | 800 x 2400 mm (preferred 1000 x 2500 mm) | LTA COP, cl. 2.3 (ARC-29) |
| Exit staircase flight | 1000 mm clear minimum; riser 175 mm max; tread 275 mm (225 mm inside a home) | FC 2023 Table 2.2A; AD cl. E.3.3.1, E.3.4 (ARC-36, ARC-43) |
| Escape corridor | 1200 mm clear minimum (1500 classroom, 2000 patient) | FC 2023 Table 2.2A (ARC-43) |
| Accessible WC cubicle | 1500 x 1750 mm clear internal | COA 2025 cl. 5.6.1(a) (ARC-20) |
| Accessible individual washroom | 1750 x 1750 mm; larger 1800 x 2100 mm | COA 2025 cl. 5.2.1 (ARC-20) |
| Wheelchair turning space | 1500 mm in a confined space; 1800 x 1800 mm to turn freely | COA 2025 cl. 1.3.4.1, 1.3.4.2 (ARC-18) |
| Passing space | 1800 x 1800 mm | COA 2025 cl. 4.2.1.2 (ARC-15) |
| Wheelchair lift car | 1200 x 1500 mm internal, 900 mm door | COA 2025 cl. 4.9.2.1, 4.9.3.1 (ARC-22) |
| Accessible lift lobby clear space | 1500 x 1500 or 1800 x 1800 mm by Table 3 | COA 2025 cl. 4.9.1.3 (ARC-23) |
| Door on accessible route | 850 mm clear opening | COA 2025 cl. 4.4.2.1 (ARC-16) |
| Accessible gate or gantry, checkout lane | 900 mm | COA 2025 cl. 4.2.2.1, 4.2.2.2 (ARC-17) |
| Accessible car lot | 3600 x 4800 mm; parallel 3600 x 5400 or 7200 mm | COA 2025 cl. 3.3.2.1 (ARC-25) |
| Public toilet cubicle | 900 x 1500 mm minimum | NEA COPEH 2025 cl. 2.3(e) (ARC-66) |

## Gaps

- The least size of a core with one stair: no source gives one. The planner builds it from its parts.
- The two ways out of the ground floor of a building with one stair: the clauses speak of floors above ground, so ARC-02 stays.
Still not sourced. Do not let the AI fill these from general knowledge.

- ECDA preschool capacity factors. www.ecda.gov.sg still refused (second pass).
- NEA sanitary counts by row for each category (malls, food places, halls, stadiums, pools and so on) are in COPEH 2025 Appendix 2, pp. 33 to 36; only the general rules and one example row are transcribed in ARC-38.
- Office toilet counts: NEA has none (Appendix 2 (b): "sufficient"). No other Singapore public source searched.
- Flats and condominium common-boundary setbacks (URA Table 2 on the same Setback page): the web table has merged cells for 1 to 4 storeys and was not transcribed. Landed-house setbacks: not checked.
- Floor-to-floor heights for educational institutions and health and medical care: URA pages at .../non-residential/ei/building-height/ and .../hmc/building-height/ return 404; not found under another path in this pass.
- LTA parking rates for uses other than residential and offices are in Appendix A, Table 1, pp. 73 to 90 of the COP; not transcribed (source reachable).
- Office area per person as a planning norm (not the fire occupant load). No Singapore public source found.
- Classroom sizes (MOE) and school space norms. Not searched (www.moe.gov.sg not in the allowed hosts).
- Clinic consult room minimum size under the Healthcare Services Act. Not searched (www.moh.gov.sg not in the allowed hosts).

## Sources read

| Document | Edition | Where |
|---|---|---|
| FC 2023: SCDF, Code of Practice for Fire Precautions in Buildings 2023 (Fire Code 2023) | Compiled PDF dated 18 Sep 2025 (amendment log runs to 3 Sep 2025), 285 pages. Page numbers in this file are PDF page numbers. | https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf ; Table 2.2A and Table 1.4B also checked on the live web pages, which match the PDF: https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-2-means-of-escape/related-tables-and-diagrams-of-chapter-2 (page last updated 9 Oct 2026) and https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-1-general/related-tables-and-diagrams-of-chapter-1 |
| AD: BCA, Approved Document, Acceptable Solutions | Version 7.08, October 2025 (the draft's v7.07 link now serves v7.08). Page numbers are the document's own "Page x of 62". | https://isomer-user-content.by.gov.sg/338/9b829cff-5743-47b1-8fbf-b4c8f426d6df/approved-document-v7-07.pdf |
| LTA COP: LTA, Code of Practice on Vehicle Parking Provision in Development Proposals | 2019 Revised Edition, Version 1.1, content updated as of January 2024. The COP says the Parking Places (Provision of Parking Places and Parking Lots) Rules take precedence where they differ. | https://www.lta.gov.sg/content/dam/ltagov/industry_innovations/industry_matters/development_construction_resources/vehicle_parking/pdf/cop_on_vehicle_parking_provision_in_development_proposals_2019_edition.pdf |
| URA DC: URA Development Control handbook web pages | Each page's "last updated" date is given in the rule that cites it | www.ura.gov.sg, page links in each rule |
| BCA COA factsheet: BCA, Annex A: Factsheet on BCA's initiatives for an accessible and inclusive Built Environment | Media release, 7 Apr 2025 | https://isomer-user-content.by.gov.sg/338/0697131a-697a-413d-a935-a06bd5e5f76f/bca-media-factsheet---code-on-accessibility-in-the-built-environment-2025.pdf |
| BCA Q&A 2026: BCA, Consolidated questions and answers from the BCA annual sharing on BP/TOP regulatory updates 2026 | Dated 2 Jun 2026 | https://isomer-user-content.by.gov.sg/338/273f21d8-d6f7-4f36-a9b1-99861bd9ce98/consolidated-questions-answers-from-the-bca-annual-sharing-on-bptop-regulatory-updates-2026.pdf |
| COA 2019: BCA, Code on Accessibility in the Built Environment 2019 | Previous edition, still applies to plans first submitted before 1 Nov 2025. Read only to note differences; it does not confirm any COA 2025 figure. | https://isomer-user-content.by.gov.sg/338/57384a60-c5ce-4c3e-a621-1709f60ce428/accessibilitycode2019.pdf |
| COA 2025: BCA, Code on Accessibility in the Built Environment 2025 | Version 1.1 (1 March 2026, editorial amendments to Version 1.0 of 7 April 2025), 116 pages. PDF page numbers equal the printed page numbers. | https://go.gov.sg/bca-coa2025 redirects to https://file.go.gov.sg/bca-coa2025.pdf (read 11 Dec 2026, second pass) |
| NEA COPEH 2025: NEA, Code of Practice on Environmental Health | 2025 Edition (seventeenth edition, cover dated December 2025), 56 pages. Page numbers are printed page numbers, with the PDF page in brackets. | https://assets.app.optical.gov.sg/nea/production/published/collections/content_resource/0853e061-c4b0-483c-9b6b-3067ee556178/5261e7ff-db8b-43fa-a7ff-fbdeacf25407.pdf (linked from https://www.nea.gov.sg/resources/code-of-practice-on-environmental-health-copeh ; read 11 Dec 2026, second pass) |
| ECDA Code of Practice | Not read | www.ecda.gov.sg refused by the session's network in both passes on 11 Dec 2026 (agent proxy "connect_rejected, HTTP 403") |
| BCA BP annual sharing 2025 slides | 2025 | info.corenet.gov.sg; not needed, the gantry figure (ARC-17) is in COA 2025 itself |

## Change log

- 11 Dec 2026 · Drafted from public sources, checked at source in two passes, approved for use by the owner.
- 26 Dec 2026 · Homes only: a "Homes" line added to ARC-45, ARC-03, ARC-64, ARC-34, ARC-51, ARC-32, saying what flats and condominiums need instead (approved by the owner; read by an AI, see homes.md). The rule itself, and its owner note, are unchanged for every other building.
- 27 Dec 2026 · ARC-67 to ARC-80 added (one staircase: where it is allowed, and its core), approved by the owner for use; read by an AI, not by a professional. Drafts ONE-01 to ONE-14 in docs/rules-drafts/toilets-and-one-stair.md.
- 27 Dec 2026 · ARC-48: the dormitory line now counts sleeping and living areas, and student and staff hostels have a line of their own, as SCDF's table stands since 1 Mar 2026 (circular of 1 Sep 2025). Approved by the owner on 27 Dec 2026; barracks keep 4.2 m2 a person. Read by an AI, not by a professional.
- 27 Dec 2026 · App check lines of ARC-71, ARC-73, ARC-76, ARC-77 and ARC-80 made to say what the app does and does not check, after a second reading beside the drafts. No rule changed.
- 27 Dec 2026 · App check line of ARC-48: how the app reads the name of a room, after out-patient waiting, drafting areas, fast food, supermarkets, department stores, car parks and apartments were found to be counted by another line, and workshops as shops. No rule changed.
- 27 Dec 2026 · ARC-81 to ARC-96 added (one stair in long-stay serviced apartments and in high-hazard factories; how many people hotel rooms, lounges, halls, bars, kitchens, workshops, plant rooms, wards, sports rooms, showrooms and public spaces count for), approved by the owner for use; read by an AI, not by a professional. Barracks keep 4.2 m2 a person. Drafts FIR-26 to FIR-41 in docs/rules-drafts/fire-second.md.
- 27 Dec 2026 · ARC-97 added (an accessible shower beside each group of showers), approved by the owner for use; read by an AI, not by a professional. Draft TOI-11 in docs/rules-drafts/toilets-and-one-stair.md. Read again at source: the Note under cl. 5.1.9 leaves out wards, nursing homes and the living quarters of workers' dormitories, which the draft had missed. It was built as ARC-81 on a branch of its own; that number is now a rule for serviced apartments.
- 29 Dec 2026 · ARC-98 added (the door of an accessible toilet opens outward), approved by the owner for new buildings; read by an AI, not by a professional. Its clause is the one ARC-97 already quotes for the accessible shower. ARC-97 is unchanged.
