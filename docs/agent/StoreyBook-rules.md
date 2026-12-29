# StoreyBook rules (Singapore)

Knowledge file for the StoreyBook agent. Made for StoreyBook 6.0.0 from StoreyBook's own rule files.

How to use it:
- Quote a rule by its code and its source, for example "ARC-04, SCDF Fire Code 2023, cl. 1.4".
- Use a rule only where its "For" line fits the building.
- If no rule here covers the point, say so. Do not fill the gap from memory.
- Each rule was read in the public document named beside it. That is not a professional sign-off, and codes change: the project's own engineers and architects decide.
- Several standards are paid and were not read (sprinkler spacing SS CP 52, ventilation SS 553, lighting SS 531). Nothing here covers them.
- No cost rules are included.

## Architecture and fire exits

- **ARC-04 Occupant load from floor area.** Occupant load is the floor area available for occupation divided by the area allowed for each person: office 10 m2, shop 5 m2, restaurant 1.5 m2. More factors are in ARC-48. *For:* All uses; sizes exits and toilets. *Source:* SCDF Fire Code 2023 (compiled PDF dated 18 Sep 2025), cl. 1.4 (occupant load) and Table 1.4B "Occupant load factors", PDF pp. 24 to 30; Table 1.4B last revised 3 Sep 2025 per the amendment log (PDF p. 32); same figures on the live Chapter 1 tables page
- **ARC-48 More occupant load factors.** Use the area for each person in the table below to work out occupant load. In a dormitory the sleeping and the living area count, so a lounge inside it does. A room of a student or staff hostel or of staff quarters counts for 2 persons, or one to every 15 m2 where that is more. Toilets, corridors, lobbies, locker rooms and pantries are non-simultaneous and can be left out. *For:* All uses. *Caution:* Barracks count as a dormitory, 4.2 m2, by the owner's decision of 27 Dec 2026: the table does not name them. SCDF's hostel line also names hotels, boarding houses and serviced apartments: see ARC-83. *Source:* SCDF Fire Code 2023, Table 1.4B, PDF pp. 24 to 30; cl. 2.2.4, PDF p. 35, for non-simultaneous areas; the live Chapter 1 tables page (marked "Updated 3 Sep 2026") for the dormitory and hostel lines as they stand since 1 Mar 2026; SCDF circular of 1 Sep 2025, 4th batch of amendments, item 17 and Annex C, effective 1 Mar 2026, which brought them in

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

- **ARC-83 Hotels, boarding houses and serviced apartments: 2 to a room at least.** Count 2 people for each room, or one for every 15 m2 where that is more. *For:* Guest rooms and accommodation units of hotels, boarding houses and serviced apartments. Student and staff hostels have this line already. *Caution:* The older table gave a serviced apartment 15 m2 "per unit". For a unit with several bedrooms, "per room" may mean the unit or each bedroom: counting each bedroom is the safe side. The beds are a reading of Cl. 1.4.77, not a line of the table. *Source:* SCDF Fire Code 2023, Table 1.4B, live page updated 3 September 2026, read with Cl. 1.4.77 · Set out by use in SCDF's circular of 1 September 2025, item 17 and Annex C, in force since 1 March 2026
- **ARC-84 Backpackers' hostels: 3 m2 a person, at most 20 to a room.** Count one person for every 3 m2 of the room, its living area included and toilets left out. A room holds at most 20. *For:* Backpackers' hotels and hostels. *Caution:* At 3 m2, 20 people is 60 m2. "Dormitory" in the name of a hostel room must not send it to the 4.2 line. A youth hostel is not named in the table. *Source:* SCDF Fire Code 2023, Table 1.4B, live page updated 3 September 2026, read with Cl. 1.4.77 · Circular of 1 September 2025, Annex C
- **ARC-85 Capsule hotels: 3 m2 a person, rooms of at most 60 m2 and 20 people.** Count one person for every 3 m2. A guest room is at most 60 m2 and holds at most 20. *For:* Capsule hotels. *Caution:* Cl. 9.7.2f also asks for sprinklers in the whole building, one in each capsule, a detector in each and at most two tiers. Not drafted here. *Source:* SCDF Fire Code 2023, Table 1.4B, live page updated 3 September 2026, read with Cl. 1.4.77 · The same limits are in Cl. 9.7.2f.(2)
- **ARC-86 Lounges, common rooms and recreation rooms.** Count lounges and rooms for time off by the table below. *For:* All buildings but dormitories, whose lounges count at 4.2 (ARC-48). *Caution:* "Breakout" and "games area" are not in the table; taking them as these lines would be the app's reading. A pantry stays uncounted. *Source:* SCDF Fire Code 2023, Table 1.4B, live page updated 3 September 2026, read with Cl. 1.4.77

| Space | m2 for each person | Remark in the table |
|---|---|---|
| Lounge | 2.5 |  |
| Staff lounge; visitors lounge | 3 |  |
| Common room, recreation room, hobby room, indoor games room, club room, society room | 1.5 |  |
| Billiards room | 5 |  |

- **ARC-87 Halls and rooms for a crowd.** Count halls by the table below. Where seats are fixed, the number of seats may be used; for benches, one person for every 450 mm. *For:* Function rooms, ballrooms, auditoriums, exhibition halls, multi-purpose halls, prayer halls. *Caution:* Seats may replace the area only where they are fixed. The app cannot tell fixed seats from loose ones: it should take the larger number unless the person says they are fixed. Stages in theatres are not counted; dressing and back stage areas are counted by floor area. *Source:* SCDF Fire Code 2023, Table 1.4B, live page updated 3 September 2026, read with Cl. 1.4.77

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

- **ARC-88 Bars, clubs and karaoke.** Count bars, pubs and discotheques at 1 m2 a person; night clubs and karaoke lounges at 1.5. *For:* Entertainment places and the bars of hotels and clubs. *Caution:* "Bar" is also part of other words (barracks, barber, bar store): the match must be exact. *Source:* SCDF Fire Code 2023, Table 1.4B, live page updated 3 September 2026, read with Cl. 1.4.77

| Space | m2 for each person | Remark in the table |
|---|---|---|
| Bar/ pub; discotheque | 1 |  |
| Night club; karaoke lounge | 1.5 | dine and dance area included |
| Refreshment area; snack bar; hawker centre; other dining areas | 1.5 |  |
| Bowling alley | 1 | lanes left out |
| Amusement park | 1 | machine areas left out |

- **ARC-89 Kitchens, laundries, filing and service rooms.** Count working rooms behind the scenes by the table below. *For:* Restaurants, canteens, hotels, hospitals, offices. *Caution:* ARC-48 sends "stor(e/age)" to 30; a filing store is 10. The filing line must be tried first. *Source:* SCDF Fire Code 2023, Table 1.4B, live page updated 3 September 2026, read with Cl. 1.4.77

| Space | m2 for each person | Remark in the table |
|---|---|---|
| Kitchen/ service area; service area; housekeeping | 10 |  |
| Laundry, with machine operation | 15 |  |
| Laundry, others | 10 |  |
| Filing room/ store; machine/ printing room; ticketing office | 10 |  |
| Archive or library, stack area | 10 |  |
| Archive or library, reading area; reading room | 5 |  |
| Deposit/strong room; goods storage; book storage | 30 |  |

- **ARC-90 Workshops, production floors and laboratories.** Count factory workshops, production and packing areas at 10 m2 a person, workshops of schools and institutions at 5, laboratories at 5, and those of healthcare buildings at 20. *For:* Factories, warehouses, schools, laboratories, hospitals. *Caution:* Which line the workshop of a military camp takes is not said. Camps stand with teaching and training in Table 1.4A, so "institutional", 5, is the safe side. *Source:* SCDF Fire Code 2023, Table 1.4B, live page updated 3 September 2026, read with Cl. 1.4.77

| Space | m2 for each person | Remark in the table |
|---|---|---|
| Production area | 10 | automated or not |
| Packing/ distribution area | 10 |  |
| Workshop, industrial | 10 |  |
| Workshop, institutional | 5 |  |
| Laboratory, healthcare occupancy | 20 |  |
| Laboratory, schools and others | 5 |  |
| Loading/ unloading area | 4 people a bay | printed as "4 per bay" |

- **ARC-91 Plant rooms and computer rooms.** Count mechanical plant rooms and server rooms at 30 m2 a person, computer rooms at 5. *For:* Every building. *Caution:* Electrical rooms, switch rooms and comms rooms are not in the table: the app may go on leaving them out only as its own reading. A computer room with desks for a class is a classroom, 1.5. *Source:* SCDF Fire Code 2023, Table 1.4B, live page updated 3 September 2026, read with Cl. 1.4.77
- **ARC-92 Wards and other hospital rooms.** Count hospital rooms by the table below. *For:* Hospitals, nursing homes, clinics. *Caution:* "Sick room" is not counted in the table; a ward is. Hospitals also have exit widths of their own (ARC-42). *Source:* SCDF Fire Code 2023, Table 1.4B, live page updated 3 September 2026, read with Cl. 1.4.77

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

- **ARC-93 Sports, fitness and pools.** Count sports rooms by the table below. A gymnasium stays at 3.5 (ARC-48). *For:* Sports halls, clubs, condominium clubhouses, schools. *Caution:* Pools of hotels, private clubs and serviced apartments have no figure of their own in the table; their decks have 10. *Source:* SCDF Fire Code 2023, Table 1.4B, live page updated 3 September 2026, read with Cl. 1.4.77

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

- **ARC-94 Showrooms, banks, galleries and studios.** Count these by the table below. *For:* Shops, banks, museums, design offices. *Caution:* A trading floor of 200 m2 is 100 people, not 20: this can add a stair. "Studio" alone must not match: a studio flat is a home. *Source:* SCDF Fire Code 2023, Table 1.4B, live page updated 3 September 2026, read with Cl. 1.4.77

| Space | m2 for each person | Remark in the table |
|---|---|---|
| Showroom; bazaar; design studio | 5 |  |
| Banking hall; detention room | 3 |  |
| Trading floor | 2 |  |
| Gallery, exhibits | 2.5 |  |
| Gallery, choir, prayer, seating, trading or viewing | 1.5 |  |

- **ARC-95 Atriums, concourses, roof gardens and linkways.** Count open public spaces by the table below. *For:* Atrium floors, concourses, stations, public roof gardens, covered links. *Caution:* Not every entrance hall is an atrium: a lobby is not counted, and the app should not turn one into the other. A private roof terrace of a home is not counted. *Source:* SCDF Fire Code 2023, Table 1.4B, live page updated 3 September 2026, read with Cl. 1.4.77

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

- **ARC-96 More rooms that need not be counted.** Besides toilets, corridors, lobbies, locker rooms and pantries, these need not be counted: bath rooms, changing rooms, restrooms and sick rooms. *For:* All buildings. *Caution:* A sick room is not a ward (ARC-92). Risers, shafts and bin rooms are not in the table; the app leaves them out as its own reading. *Source:* SCDF Fire Code 2023, Table 1.4B, live page updated 3 September 2026, read with Cl. 1.4.77
- **ARC-05 Office travel distance.** On an office floor the walk to the nearest exit is at most 15 m one-way or 45 m two-way without sprinklers, and at most 30 m one-way or 75 m two-way with sprinklers. Measure from the most remote point, taken 400 mm in from the room's enclosing walls. Other uses are in ARC-41. *For:* Office floors. *Source:* SCDF Fire Code 2023, Table 2.2A, "Offices" row, PDF p. 48; column order read from the table header, PDF p. 47 (one-way non-sprinklered, one-way sprinklered, two-way non-sprinklered, two-way sprinklered); the 400 mm rule is cl. 2.2.6c, PDF p. 35
- **ARC-41 Travel distance for every use.** The longest walk to an exit depends on the use and on sprinklers, as in the table below. A dead end is at most 15 m without sprinklers and 20 m with sprinklers, for every use except houses. *For:* Every use. *Source:* SCDF Fire Code 2023, Table 2.2A, PDF pp. 47 to 48, and the live Chapter 2 tables page (updated 9 Oct 2026), which matches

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
| Flats | see ARC-07 |  |  |  |
| Houses | no requirement |  |  |  |

- **ARC-07 Travel distance in flats and maisonettes.** In flats and maisonettes, travel distance is measured from the unit entrance door to the exit staircase, with the limits in the table below. Inside a unit, no point is more than 20 m from the unit entrance door. *For:* Purpose Group II (flats). *Caution:* 15 m is only the non-sprinklered figure (and the single-stair figure for blocks over 24 m, ARC-03); the external-corridor limit is 20 m or 24 m. *Source:* SCDF Fire Code 2023, Table 2.2A "Blocks of flats/maisonettes" row with notes (g), (j), (k), PDF p. 48; cl. 9.2.1a.(8)(a), (8)(b) and (5)(a), PDF p. 183

| Case | Limit |
|---|---|
| One-way, no sprinklers | 15 m |
| One-way, sprinklered | 30 m |
| One-way along an external corridor | 20 m, or 24 m where the total one-way distance inside the unit plus along the external corridor is at most 40 m |
| Two-way, no sprinklers | 30 m |
| Two-way through an external corridor | 45 m |
| Two-way, sprinklered | 75 m |

- **ARC-06 Direct distance on open-plan floors.** On a large floor not yet divided into rooms and corridors, the straight-line distance to an exit is at most two thirds of the maximum travel distance for that use. Once the floor is divided, the full travel distance limits apply. *For:* Open-plan floors with no fixed layout. *Source:* SCDF Fire Code 2023, cl. 2.2.6b, PDF p. 35
- **ARC-08 Dead-end corridor length.** A dead-end corridor is at most 15 m long without sprinklers, or 20 m with sprinklers. Detached, semi-detached and terrace houses have no limit. *For:* Corridors. *Caution:* The table says "Corridors" only; lift lobbies are not named. *Source:* SCDF Fire Code 2023, Table 2.2A, columns "Max Dead End (m), Corridors, Non-sprinklered / Sprinklered", PDF pp. 47 to 48
- **ARC-02 Two exits from every storey.** Every storey has at least two independent exit staircases or other exits, placed as far from each other as possible, unless a single-stair exception applies (ARC-03, ARC-46). *For:* All buildings unless another clause allows fewer (see ARC-03, ARC-46). *Caution:* The draft's quote "at least two exit staircases shall be provided to serve every upper storey" is from a car park clause (PDF p. 39), not the general rule. *Source:* SCDF Fire Code 2023, cl. 2.2.11, PDF p. 36; remoteness: cl. 2.2.12c and cl. 2.3.12a, PDF p. 42 (see ARC-45)
- **ARC-03 Single exit stair in residential blocks.** A residential block or temporary workers' quarters may have one exit staircase only in the cases in the table below. A workers' dormitory always needs at least two exit staircases; small office and shop floors are in ARC-46. *For:* Residential, temporary workers' quarters. *Source:* SCDF Fire Code 2023, cl. 9.2.1a.(3) and 9.2.1a.(4)(a), (b), (d), (e), PDF p. 183; cl. 9.3.4b.(1), PDF p. 188 (temporary workers' quarters); cl. 9.3.3c, PDF p. 187 (workers' dormitory)

| Case | Conditions for one exit staircase |
|---|---|
| Block of flats or maisonettes, habitable height not over 24 m | One-way travel distance met |
| Residential block, habitable height over 24 m and not over 60 m | The stair serves no more than 4 units on each storey; travel distance from the most remote unit exit door to the stair at most 15 m; the approach is a cross-ventilated corridor or lobby at least 2 m wide |
| Temporary workers' quarters on a construction site, above ground | No more than 20 persons on any storey; one-way travel distance met |

- **ARC-46 Single exit stair for small office and shop floors.** An above-ground office or shop floor may have one exit staircase only where its habitable height is at most 15 m, it is not above the 4th storey, and its accessible floor area is at most 200 m2. *For:* Small office and shop buildings. *Caution:* Basement versions (9 m depth, one storey, 200 m2) are in cl. 9.4.1a.(2) and 9.5.1a.(2). *Source:* SCDF Fire Code 2023, cl. 9.4.1a.(1), PDF p. 190, and cl. 9.5.1a.(1), PDF p. 191
- **ARC-45 Distance between two exits.** Where two exits are needed, they are at least half the maximum diagonal of the building or area apart, measured in a straight line between the furthest door edges, or one third of the diagonal where the building is fully sprinklered, and never less than 7 m. Closer than that, the arrangement counts as one-way escape; the separation may be measured along a protected (1-hour) connecting corridor. *For:* All buildings with two or more exits. *Source:* SCDF Fire Code 2023, cl. 2.3.12b, c and d, PDF pp. 42 to 43
- **ARC-01 Exit door clear width.** Every exit door and exit access opening is at least 850 mm clear. A door to a room for 2 persons or fewer may be narrower (ARC-44). *For:* All buildings, every exit door. *Source:* SCDF Fire Code 2023, cl. 2.2.7a, PDF p. 35
- **ARC-44 Stair width cap, door widths, doors into corridors.** An exit staircase counts at most 2 m of width; a wider stair is split by handrails into sections 1 m to 2 m wide, and width over 2 m is not counted. A single-leaf swing door on an escape route is at most 1.25 m clear, a door to a room for 2 persons or fewer may be 610 mm clear, and a door opening into a corridor leaves the corridor at least half its required width. *For:* Stairs and doors. *Source:* SCDF Fire Code 2023, cl. 2.2.8a and b, cl. 2.2.7b and cl. 2.2.7c, PDF p. 35; cl. 2.3.9d.(2), PDF p. 41
- **ARC-09 Exit width in 500 mm units.** Count exit width in units of 500 mm: ignore a remainder under 250 mm, and count a remainder of 250 mm or more on top of one or more full units as half a unit. Where a room needs two exits, each exit takes at least half the occupant load. *For:* Sizing every exit, stair, door, corridor. *Source:* SCDF Fire Code 2023, cl. 2.2.5a, PDF p. 35; cl. 2.2.5b for the half-load rule
- **ARC-10 Office exit capacity.** On an office floor, each 500 mm unit of exit width serves 60 persons through a staircase, 80 through other exit and corridor doors, 100 through an exit door to outdoors at ground level, and 100 through ramps, corridors and exit passageways. Other uses are in ARC-42. *For:* Office floors. *Source:* SCDF Fire Code 2023, Table 2.2A, "Offices" row, PDF pp. 47 to 48
- **ARC-42 Exit capacity for every use.** The number of persons each 500 mm unit of exit width serves depends on the use, as in the table below. Houses have no requirement. *For:* Every use. *Source:* SCDF Fire Code 2023, Table 2.2A, PDF pp. 47 to 48

| Use | Exit to outdoors at ground | Other exit and corridor doors | Staircases | Ramps, corridors, exit passageways |
|---|---|---|---|---|
| High hazard | 50 | 40 | 30 | 50 |
| Industrial, shops, outpatient, offices, public resort and car parks, schools | 100 | 80 | 60 | 100 |
| Inpatient healthcare | 30 | 30 | 15 | 30 |
| Hotels, hostels, dormitories | 60 | 50 | 45 | 50 |
| Flats | 50 | 40 | 30 | 50 |
| Houses | no requirement |  |  |  |

- **ARC-11 Rooms that need two doors.** A room whose occupant load is over the one-door limit has at least two door openings remote from each other. One-door limits and assembly room exits are in the tables below. *For:* Rooms and assembly spaces. *Caution:* The input calls the 1.20 m and 1.25 m figures corridor widths; the source table is titled "Minimum width of exits for assembly occupancies". Check which width they set. *Source:* SCDF Fire Code 2023, cl. 2.2.10 and Table 2.2.10 "Permissible occupant load for one door", PDF pp. 35 to 36; Table 9.7.3a "Minimum width of exits for assembly occupancies", PDF p. 202

| Use | One-door limit (persons) |
|---|---|
| Assembly | 50 |
| Classrooms | 50 |
| Patient accommodation | 50 |
| Godowns, stores and non-high-hazard factories | 50 |
| High hazard | 25 |
| Assembly room occupants | Doors | Corridor width |
| 51 to 200 | 2 | 1.20 m |
| 201 to 500 | 2 | 1.25 m |
| 501 to 1,000 | 3 | 1.25 m |
| Over 1,000 | 4 | 1.25 m |

- **ARC-43 Minimum stair and corridor widths.** Exit staircases and exit passageways are at least 1 m wide and corridors at least 1.2 m, except as in the table below. Under building control any staircase is at least 1000 mm clear. *For:* All buildings. *Source:* SCDF Fire Code 2023, Table 2.2A, "Min Width (m): Staircases/ Exit Passageway; Corridors", notes (a), (b), (i), (l), PDF pp. 47 to 48; BCA Approved Document v7.08, cl. E.3.3.1, p. 18

| Case | Minimum width |
|---|---|
| Corridors serving classrooms | 1.5 m |
| Corridors serving patients (inpatient) | 2 m |
| Houses, stairs and corridors | 0.9 m |
| Stair inside a maisonette used as internal access | 900 mm |
| Corridors solely serving areas exempt from accessibility (not classroom corridors, patient corridors or Purpose Group I) | 1 m |

- **ARC-47 Exit staircase details.** In an exit staircase, risers are at most 175 mm and headroom is at least 2 m; winders are allowed only inside residential units, one for each 90 degree turn. Treads and handrails are in the table below. *For:* Exit staircases. *Source:* SCDF Fire Code 2023, cl. 2.3.3d.(1), (4), (5), (6), PDF p. 39

| Item | Requirement |
|---|---|
| Tread inside residential units | At least 225 mm |
| Tread in common areas of residential buildings | At least 275 mm |
| Tread, Purpose Groups VI and VIII | At least 250 mm |
| Tread, all others | At least 275 mm |
| Handrails | Both sides; one side allowed if the stair is 1.25 m wide or less |

- **ARC-12 Exit stair landings, doors and discharge.** Where an exit stair changes direction, the landing is at least as wide and as long as the stair's clear width. Doors opening into an exit stair must not impede escape when open, and at the stair discharge nothing, including a door swing, encroaches on the escape path, which is at least as wide as the stair. *For:* All exit staircases. *Caution:* The code does not say that for landings; it says the door must not impede egress. Treat a door swing across the landing width as a flag for review, not an automatic fail. *Source:* SCDF Fire Code 2023, cl. 2.3.3d.(3) and cl. 2.3.3c.(5), PDF p. 39; cl. 2.3.9d.(1), PDF p. 41
- **ARC-52 Exit ramps in place of stairs.** An exit ramp is no steeper than 1:10 and straight, changing direction only at level landings (curves only at 1:12 or gentler). Level platforms at the top, the bottom and each door are at least the ramp width in width and length, but on a straight run the landing need not be longer than 1 m. *For:* Exit ramps used in place of exit stairs. *Caution:* This is the fire rule only. The accessibility ramp rules are in ARC-24. *Source:* SCDF Fire Code 2023, cl. 2.3.8a, b and c, PDF p. 40
- **ARC-67 Offices: add the people and the walk to ARC-46.** An office floor may have one stair if its height is at most 15 m, it is not above the 4th storey and it is at most 200 m2. SCDF's explanation adds: fewer than 50 people on it, and a walk to the stair under 15 m, or under 30 m with sprinklers. *For:* Office floors above ground. *Caution:* The clause is in use as ARC-46; only the 50 people is new. It is in the explanation, not the clause. A meeting room counts 1.5 m2 a person, so 75 m2 of meeting rooms alone reaches 50. *Source:* SCDF Fire Code 2023, cl. 9.4.1a.(1), and its explanation, Figure 9.4.1a.(1); PDF p. 190
- **ARC-68 Training and teaching floors: at most 30 people.** A floor used for teaching or training may have one stair only if it is at most 15 m up, not above the 4th storey, at most 200 m2, holds at most 30 people, and neither stair nor floor is of timber. *For:* Schools, training centres and other training floors above ground. *Caution:* Classrooms count 1.5 m2 a person (ARC-48), so one stair suits about 45 m2 of classroom on a floor. ARC-46 must not be used for a training floor. *Source:* SCDF Fire Code 2023, cl. 9.3.1a.(1), PDF p. 186
- **ARC-69 Dining rooms, halls and clubs: at most 30 people.** A floor used as a place of public resort may have one stair on the same terms as ARC-68, with at most 30 people. Never where guests sleep. *For:* Canteens, restaurants, halls, community and private clubs, gymnasiums, above ground. *Caution:* Canteens count 1.5 m2 a person, so about 45 m2 of dining. A larger dining hall upstairs needs two stairs. *Source:* SCDF Fire Code 2023, cl. 9.7.1a.(1), PDF p. 201; the uses are in Table 1.4A, PDF p. 24
- **ARC-70 Workshops and stores.** A factory, workshop or warehouse floor may have one stair if it is at most 15 m up, not above the 4th storey and at most 200 m2. For factories, SCDF's explanation adds the same 50 people and walk as for offices. *For:* Workshop and store floors above ground. *Caution:* The explanation gives a 30 m walk with sprinklers, but Table 2.2A gives 25 m (ARC-41). Use the shorter. *Source:* SCDF Fire Code 2023, cl. 9.6.1a.(1), PDF p. 193, and cl. 9.8.1a.(1), PDF p. 208
- **ARC-71 Where people sleep: two stairs.** A floor where people sleep in a dormitory, hostel, boarding house or staff quarters has two stairs. *For:* Workers' dormitories, hostels, hotels, staff quarters. Flats have their own exception (ARC-03). *Caution:* For hostels this is read from two clauses together, not from one sentence. A third case, 20 people a storey, is for temporary quarters on a construction site only (ARC-03). *Source:* SCDF Fire Code 2023, cl. 9.3.3c, PDF p. 187 (workers' dormitories); cl. 9.7.1a.(1), PDF p. 201, whose one-stair case leaves out accommodation, so cl. 2.2.11, PDF p. 36, applies
- **ARC-81 Small long-stay serviced apartments (SA2): one stair allowed.** A floor above ground of long-stay serviced apartments may have one stair if all of these hold: at most 15 m up; not above the 3rd storey; at most 200 m2; at most 8 people; stair and floor not of timber; at most 13 m to walk from the farthest point of any room to the stair door; and an automatic alarm with smoke detectors. *For:* Serviced Apartments II (SA2) only. Not staff quarters, hostels, hotels, boarding houses, dormitories or ordinary serviced apartments. *Caution:* The app must never guess SA2 from "serviced apartment"; the ordinary kind has a minimum stay of days, not months. The same clause has other SA2 lines on travel distance, fire lifts and people with disabilities, not drafted here. Which projects fall under it by date is in the circular, paragraph 3. *Source:* SCDF Fire Code 2023, Cl. 9.7.2g.(3), new, in force since 2 September 2026 · SCDF circular of 2 March 2026, 5th batch, item 3 · What SA2 is: Urban Redevelopment Authority, circular of 4 December 2023
- **ARC-82 High-hazard factories: one stair for fewer than 10 people, and only if SCDF allows.** Where a factory floor is high hazard, one stair is only for a floor of fewer than 10 people, with a walk under 10 m, or under 20 m with sprinklers, and only if SCDF allows it. The limits of ARC-70 on height, storey and area stay. *For:* Factory floors with high-hazard contents or work: things that catch fire by themselves below 200 degrees C, give off poisonous or flammable vapour, may explode, or are highly combustible or flammable liquids. *Caution:* The number is in the explanation, not in the clause, which sets no number of people. "< 10" means 9 at most. For recycling, Cl. 9.6 says its processes are high hazard and stand at grade level only. Chemical warehouses have a clause of their own (Cl. 9.8), not drafted. *Source:* SCDF Fire Code 2023, explanation to Cl. 9.6.1a.(1), under Figure 9.6.1a.(1) · What high hazard is: Cl. 1.4.68
- **ARC-72 Which rules a camp building falls under.** The Fire Code lists "military camp" with schools and training centres, in Purpose Group III. Each compartment of a building goes by its own main use: offices as offices, stores as stores. *For:* Choosing between ARC-67 to ARC-71 for a building in a camp. It adds no military requirement. *Caution:* It is one line of a civilian table. Which group a given camp building falls in is for SCDF or a qualified person. *Source:* SCDF Fire Code 2023, Table 1.4A, PDF p. 23, and cl. 1.4.87
- **ARC-73 More than one use on a floor: the strictest wins.** Where a building or storey has more than one use at the same time, follow the use with the strictest rules for the way out, or work out each part on its own. *For:* Mixed floors. *Caution:* A small meeting or training room that only supports the office belongs to the office (cl. 1.4.5). Where it stops being small is not said. *Source:* SCDF Fire Code 2023, cl. 2.2.2, PDF p. 35
- **ARC-74 What the 200 m2 counts.** The 200 m2 is everything covered on the floor: stairs, lift shafts, ducts and toilets too. Open areas people can use count as well. *For:* ARC-67 to ARC-70. *Caution:* This is where a small plan goes wrong: a floor of 210 m2 with 170 m2 of office needs two stairs. *Source:* SCDF Fire Code 2023, cl. 1.4.1, PDF p. 7; height, cl. 1.4.65, PDF p. 10
- **ARC-75 The stair is a closed shaft of brick or concrete.** The one stair stands in its own fire-rated shaft. With only one stair shaft in the building, that shaft is brick or concrete, not drywall. No pipes, cables or ducts of the rest of the building run in it, and no toilet is in it. At most two doors open into it on each storey. *For:* Every inside exit stair. The brick or concrete part: buildings with one stair shaft. *Caution:* The final way out is not counted among the two doors. A few things may be in the shaft: rising mains, the stair's own sprinkler, one small water pipe. The fire rating of the walls depends on Table 3.3A, which this draft does not copy; a door has at least half the rating of the wall (cl. 3.8.6a). *Source:* SCDF Fire Code 2023, cl. 3.8.7a and b.(5), PDF p. 65; cl. 3.8.1; cl. 2.3.3a.(1); "masonry" is cl. 1.4.71
- **ARC-76 The stair is on an outside wall, or has a fan.** The stair has fixed openings in an outside wall of at least 10% of its floor area on each floor, or mechanical ventilation. *For:* Every exit stair. *Caution:* Openings of rooms stay 1.5 m away sideways and 3 m below (cl. 2.3.3a.(3)). On a plot built up to its side walls, only the front and back are open. *Source:* SCDF Fire Code 2023, cl. 2.3.3d.(7), PDF p. 39
- **ARC-77 The stair lets out straight to the open.** At ground level the one stair leads straight outside, or to an open-sided corridor. It does not end in the lobby. *For:* Buildings with one stair. *Caution:* That one stair cannot use the 50% exception is arithmetic from the clause (half of one is none), not its own words. *Source:* SCDF Fire Code 2023, cl. 2.3.3c.(1), (2) and (4), PDF p. 39
- **ARC-78 No smoke-free lobby up to four storeys.** A stair serving more than four storeys above ground is entered through a smoke-free lobby or an open corridor. So the small one-stair building of ARC-67 to ARC-70 needs none. *For:* Every exit stair. Flats have terms of their own. *Caution:* That a four-storey building needs none is what the words leave out, not a sentence in them. *Source:* SCDF Fire Code 2023, cl. 2.2.13 and b.(4), PDF p. 36
- **ARC-79 One waiting place for a wheelchair on each upper floor.** A building with a lift has a place on every storey but the first where a person in a wheelchair can wait for help: 900 x 1400 mm, clear of the way out. Two are needed with two stairs; the one-stair building is let off the second. *For:* Buildings other than homes, hospitals and nursing homes, served by a lift. *Caution:* The clause says "except" without saying "one instead"; one is read from cl. 2.4.2a, which asks for a place on all storeys. *Source:* SCDF Fire Code 2023, cl. 2.4.1a.(5), 2.4.2a and b, and 2.4.4a, PDF p. 44
- **ARC-80 A lift from five storeys, and what it means below that.** A building of five storeys or more, basements counted, has at least one passenger lift. All levels must also be usable by people with disabilities. *For:* All buildings but landed houses. *Caution:* The two sources leave a gap at two to four storeys: the first asks for no lift, the second asks that every level can be reached. No exception for small buildings was found in either. A qualified person must say. *Source:* BCA, Approved Document for Fixed Installations, version 1.0, October 2025, B.4.6, p. 6; BCA Code on Accessibility 2025, cl. 2.1.1, p. 18
- **ARC-36 Staircase risers, treads, headroom, handrails.** Any staircase has risers of at most 175 mm, headroom of at least 2.0 m above the pitch line, and a handrail 800 to 1000 mm above the pitch line. Treads are at least 225 mm inside a residential unit, 250 mm in an industrial building and 275 mm elsewhere, including common stairs in residential buildings. *For:* All staircases. *Caution:* The edition is v7.08, not v7.07: the draft's v7.07 link now serves Version 7.08, October 2025. Figures unchanged. *Source:* BCA Approved Document, Acceptable Solutions, Version 7.08 (Oct 2025), cl. E.3.4.1, p. 19; cl. E.3.4.2, p. 20; cl. C.3.2.1 and Note 3, p. 14; cl. E.3.6.2, p. 22; SCDF Fire Code 2023, cl. 2.3.3d.(4) and (5), PDF p. 39, gives the same riser, treads (250 mm for Purpose Groups VI and VIII) and 2 m headroom for exit staircases
- **ARC-50 Staircase landings and uniform steps.** A staircase has a landing at every floor level and door opening, and an intermediate landing at least every 18 risers (except spiral stairs); landings are at least 1000 mm clear wide with no step or drop. Any flight of more than 5 steps has a handrail on at least one side, and risers and treads are uniform within a flight to within 5 mm. *For:* All staircases. *Source:* BCA Approved Document v7.08, cl. E.3.5.1 to E.3.5.4, pp. 20 to 21; cl. E.3.6.1, p. 22; cl. E.3.4.4 and Note 1, p. 20
- **ARC-51 Headroom in rooms and circulation.** Every room, access route and circulation space has at least 2.0 m headroom, measured to the underside of any beam, duct, pipe or fitting. *For:* All buildings. *Source:* BCA Approved Document v7.08, cl. C.3.2.1, p. 14
- **ARC-37 Fire engine access road and accessway.** A fire engine access road is at least 4 m clear wide, with at least 4.5 m overhead clearance. The near edge of the fire engine accessway is 2 m to 10 m horizontally from the centre of the fire access opening (up to 13 m where that centre is no more than 20 m above the accessway), and a dead-end accessway or access road longer than 46 m needs a cul-de-sac turning facility (ARC-65); accessway width by height is in ARC-49. *For:* Site layout. *Source:* SCDF Fire Code 2023, cl. 4.2.1c, PDF p. 113; cl. 4.2.2c and exception (1), cl. 4.2.2e.(1) and cl. 4.2.2f.(1), PDF p. 114
- **ARC-49 Fire engine accessway width by height.** The fire engine accessway width depends on habitable height and use, as in the table below, and the access road is always at least 4 m wide. A residential accessway is at least 15 m long or a quarter of the perimeter, whichever is greater; the accessway is on level ground or no steeper than 1:15, and the access road no steeper than 1:8.3. *For:* Site layout. *Source:* SCDF Fire Code 2023, Tables 4.2A, 4.2B and 4.2C, PDF pp. 123 to 124; cl. 4.2.2d, PDF p. 114

| Use | Habitable height up to 10 m | Over 10 m up to 50 m | Over 50 m |
|---|---|---|---|
| Residential (Purpose Group II) and Purpose Groups III, IV, V and VII | Not required | At least 6 m | At least 7 m |
| Industrial and warehouse (Purpose Groups VI and VIII) | 6 m | 6 m | 7 m |

- **ARC-65 Fire engine turning facility sizes.** The turning facility at the end of a dead-end fire engine accessway is sized by habitable height, using the dimensions R1 to L4 labelled in the Fire Code diagram, as in the table below. Purpose Group VI and VIII buildings up to 10 m use the middle column; Purpose Group I buildings always use the first. *For:* Dead-end fire engine accessways over 46 m (ARC-37). *Caution:* The geometry of each R and L is only in the drawing; the app must draw from the diagram. *Source:* SCDF Fire Code 2023, cl. 4.2.2e.(1) and (2), PDF p. 114, and Diagram 4.2.2e "Turning facilities for firefighting appliances", table "Dimensions of Turning Facilities for Firefighting Appliances", PDF p. 118 (table text and drawing read; notes "*" and "#")

| Dimension | Up to 10 m | Over 10 m to 50 m | Over 50 m |
|---|---|---|---|
| R1 | 4.0 m | 6.5 m | 7.5 m |
| R2 | 8.0 m | 10.5 m | 12.0 m |
| R3 | 8.5 m | 12.0 m | 14.8 m |
| L1 | 4.0 m | 4.0 m | 4.5 m |
| L2 | 11.0 m | 16.0 m | 21.0 m |
| L3 | 15.0 m | 28.1 m | 33.5 m |
| L4 | 8.0 m | 10.5 m | 12.0 m |

- **ARC-40 Which accessibility code applies.** The Code on Accessibility 2025 applies where the first set of plans goes to BCA for regulatory approval on or after 1 Nov 2025; earlier projects may still be under the 2019 code. The specialist says which code it used. *For:* All projects. *Source:* BCA, Annex A: Factsheet on BCA's initiatives for an accessible and inclusive Built Environment (media release, 7 Apr 2025), para 6, p. 2
- **ARC-13 Primary accessible route width.** A primary accessible route is at least 1500 mm clear for the uses in the table below, with passing spaces (ARC-15), and at least 1800 mm for all other uses. *For:* Main accessible route. *Caution:* Settles the first-pass contradiction: COA 2019 gave 1200 mm to unlisted building types; COA 2025 gives 1800 mm to "All other uses". *Source:* BCA Code on Accessibility in the Built Environment 2025 (Version 1.1), cl. 4.2.1.1(a) and Table 3 "Accessible Route Widths", p. 30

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

- **ARC-14 Other accessible route width.** Accessible routes that are not primary routes are at least 1200 mm clear. *For:* Secondary accessible routes. *Source:* BCA Code on Accessibility 2025, cl. 4.2.1.1(b), p. 30
- **ARC-15 Passing spaces on narrow routes.** Where an accessible route is narrower than 1800 mm, provide at least one passing space of 1800 x 1800 mm, with further passing spaces no more than 25 m apart. *For:* Accessible routes under 1800 mm. *Caution:* The COA 2019 50 m interval for parks is not in this clause. *Source:* BCA Code on Accessibility 2025, cl. 4.2.1.2, p. 31; Figure 16, p. 32
- **ARC-16 Door clear opening on accessible routes.** A doorway on an accessible route has at least 850 mm clear opening, measured from the door face to the doorstop with the door open at 90 degrees. On a double-leaf door, at least one active leaf meets this. *For:* Doors on accessible routes. *Source:* BCA Code on Accessibility 2025, cl. 4.4.2.1 and cl. 4.4.3.1, p. 37
- **ARC-18 Wheelchair turning and clear floor spaces.** A wheelchair needs at least 1500 mm to turn within a confined space such as a toilet or small lobby, and at least 1800 x 1800 mm where it must turn freely. Related clear floor spaces are in the table below. *For:* Toilets, lobbies, corridor ends. *Caution:* Settles the first-pass contradiction: the COA 2019 1800 x 1800 mm figure is the "turn freely" space, which COA 2025 keeps; 1500 mm is the separate confined-space figure. Use 1800 x 1800 mm in open areas and lobbies. *Source:* BCA Code on Accessibility 2025, cl. 1.3.4.1 and 1.3.4.2, p. 12; Figure 2, p. 13; cl. 1.3.4.3, 1.3.4.4, 1.3.4.5 and 1.3.3.1

| Space | Minimum clear floor space |
|---|---|
| Turn within a confined space | 1500 mm |
| Turn freely | 1800 x 1800 mm |
| Straight path | 900 x 1200 mm |
| Side transfer | 900 x 1500 mm |
| Confined space with controls | 1200 x 1500 mm |
| Stationary wheelchair | 750 x 1200 mm |

- **ARC-19 Turning space at a dead-end corridor.** A dead-end accessible corridor has a turning space at least 2000 mm long in the direction of travel and 1500 mm wide. *For:* Dead-end accessible corridors. *Source:* BCA Code on Accessibility 2025, cl. 4.2.1.3, p. 31; Figure 16, p. 32
- **ARC-17 Accessible gate, gantry and checkout lane.** Where turnstiles or gantries are provided, at least one accessible gate or gantry is at least 900 mm wide. Where checkout lanes are provided, at least one accessible checkout lane is at least 900 mm wide. *For:* Gantries, turnstiles, checkouts. *Source:* BCA Code on Accessibility 2025, cl. 4.2.2.1 and 4.2.2.2, p. 31; Figure 17, p. 33
- **ARC-24 Ramps on accessible routes.** A ramp's gradient sets its longest run between landings, as in the first table below, and the gradient stays the same between landings. Landings, width, handrails and curved ramps follow the second table. *For:* Ramps on accessible routes. *Caution:* Changed from COA 2019 Table 5 (1:15 gave 11 m; 1:25 gave 18 m). 1:12 still gives 6 m. *Source:* BCA Code on Accessibility 2025, Table 5 "Gradient and Length of Ramps", p. 47; cl. 4.6.2.1, 4.6.3.1 and Note, and 4.6.5.1, p. 46; cl. 4.6.5.2(a), p. 47; cl. 4.6.6.1 and 4.6.8.1(b), p. 48

| Gradient | Longest run between landings |
|---|---|
| 1:12 | 6 m |
| 1:14 | 9 m |
| 1:16 | 12 m |
| 1:20 | 15 m |
| 1:24 | 18 m |
| 1:25 or gentler | No limit stated (colour contrast, handrails and edge protection not mandatory) |
| Item | Requirement |
| Landings | Level, at the top, the bottom and every change of direction, at least 1500 mm deep and the ramp's width |
| Clear width | As for the route (ARC-13, ARC-14); may drop to 1200 mm only where a stepped approach is beside the ramp and the total rise is at most 1200 mm |
| Handrails | Both sides, 800 to 900 mm high, where a run rises more than 175 mm |
| Curved ramps | 1:16 or gentler |

- **ARC-61 Small level changes.** A small change of level on an accessible route is no steeper than the gradient in the table below for its rise. Over 175 mm, the ramp rules apply (ARC-24). *For:* Thresholds, kerbs, minor level changes. *Source:* BCA Code on Accessibility 2025, cl. 4.5.1 and Table 4 "Changes in Levels", p. 43

| Rise | Steepest gradient |
|---|---|
| 0 to 15 mm | 1:2 |
| Over 15 to 50 mm | 1:5 |
| Over 50 to 175 mm | 1:10 |
| Over 175 mm | 1:12 |

- **ARC-21 Wheelchair-accessible lift.** Where passenger lifts are provided, at least one is wheelchair accessible from the entrance level and serves every level meant for wheelchair users. All passenger lifts also carry provisions for people with ambulant and sensory impairment. *For:* Buildings with passenger lifts. *Source:* BCA Code on Accessibility 2025, cl. 4.9.1.1 and 4.9.1.2, p. 56; cl. 4.8.1.1 and 4.8.1.2, p. 52
- **ARC-22 Wheelchair lift car size.** A wheelchair lift car is at least 1200 mm wide and 1500 mm deep inside, with a clear door opening of at least 900 mm. *For:* Wheelchair-accessible lifts. *Caution:* COA 2019 had 1400 mm deep; COA 2025 is 1500 mm. *Source:* BCA Code on Accessibility 2025, cl. 4.9.2.1 and 4.9.3.1, p. 56
- **ARC-23 Clear space in front of a wheelchair lift.** The clear floor space in front of a wheelchair lift door is at least 1500 x 1500 mm or 1800 x 1800 mm, following the building type and route width in ARC-13. It may overlap the space for the landing call button if neither is impeded. *For:* Lift lobbies. *Source:* BCA Code on Accessibility 2025, cl. 4.9.1.3 and its Note, p. 56
- **ARC-20 Accessible WC cubicle and washroom sizes.** An accessible WC cubicle inside a male or female toilet is at least 1500 x 1750 mm clear inside. An accessible individual washroom is at least 1750 x 1750 mm, and a larger accessible individual washroom at least 1800 mm wide x 2100 mm deep (ARC-60 says when each is needed). *For:* Accessible WC cubicles and washrooms. *Source:* BCA Code on Accessibility 2025, cl. 5.6.1(a), p. 72; cl. 5.2.1, p. 63
- **ARC-60 Where accessible toilets are needed.** Where toilets are provided, put one accessible individual washroom (ARC-20) at every toilet cluster, with the variations and extras in the table below. This does not apply to bathrooms inside homes, hotel and hostel rooms, wards or dormitory living quarters. *For:* Buildings with toilets. *Source:* BCA Code on Accessibility 2025, cl. 5.1.1 and Note, p. 61; cl. 5.1.2 (replacement by accessible WC cubicles); cl. 5.1.3 (larger washroom, list (a) to (i)); cl. 5.1.4 (schools); cl. 5.1.5, p. 62; cl. 5.1.6

| Case | Provision |
|---|---|
| Factories, workshops, warehouses and industrial buildings | One accessible individual washroom on each level with toilets, instead of one at each cluster |
| A level with two or more toilet clusters | All but one washroom may be replaced by accessible WC cubicles in the male and female toilets, keeping at least one washroom on that level |
| Schools | One washroom within 50 m of each function area on the level |
| Malls, sports facilities and pools, places of public resort, places of worship, markets and food centres, transport terminals, colleges and universities, hospitals and polyclinics | A larger accessible individual washroom as well |
| WC cubicles | One ambulant WC cubicle for every 4 WC cubicles or part |
| Urinals | One ambulant urinal where urinals are provided |

- **ARC-26 Standard car lot size.** A car lot is at least 2.4 m wide and 4.8 m long, or 5.4 m long for parallel parking. Widen it to 2.7 m with an obstruction on one side or 3.0 m with obstructions on both sides, where the obstruction is within the middle 2800 mm of the lot length; any element over 175 mm, such as a column, wall or duct, is an obstruction. *For:* All car parks. *Source:* LTA Code of Practice on Vehicle Parking Provision in Development Proposals, 2019 Revised Edition, Version 1.1 (content updated as of January 2024), cl. 2.1.1, pp. 14 to 15
- **ARC-27 Aisle for 90 degree parking.** An aisle serving 90 degree lots is 6.0 m wide one-way (lots on one or both sides) and 6.6 m two-way, and runs 4.8 m (one lot length) past the last lot. A dead-end end lot is widened to 3.0 m. *For:* All car parks. *Source:* LTA Code of Practice on Vehicle Parking Provision, 2019 Revised Edition, cl. 2.1.2 table, p. 19; Fig. 2.1.2a "Extent of parking aisle", p. 21 (the 4800mm dimension beyond the last lot is in the figure only, no text); cl. 2.1.1, p. 18
- **ARC-54 Parallel lots, corner gaps, angled aisles.** A parallel lot is 7.2 m long where cars cannot reverse in and 6.0 m long next to an obstruction, and perpendicular lots meeting at a corner need 300 mm gaps both ways. Aisle widths for angled parking are in the table below. *For:* Car parks. *Source:* LTA Code of Practice on Vehicle Parking Provision, 2019 Revised Edition, cl. 2.1.1, pp. 16 to 17; cl. 2.1.2 table, p. 19

| Parking angle | One-way, bays one side | One-way, bays both sides | Two-way |
|---|---|---|---|
| Parallel | 3.6 m | 3.6 m | 6.0 m |
| 30 degree | 3.6 m | 4.2 m | 6.3 m |
| 45 degree | 4.2 m | 4.8 m | 6.3 m |
| 60 degree | 4.8 m | 4.8 m | 6.6 m |

- **ARC-28 Car park headroom and ramp gradients.** Car park headroom is at least 2.2 m clear to beams, signs, sprinklers and fittings. Parking ramps with lots alongside are preferably 1:25 (4%) and never steeper than 1:20 (5%); clearway ramps and accessways are preferably 1:10 (10%) and at most 1:8.3 (12%). *For:* All car parks. *Source:* LTA Code of Practice on Vehicle Parking Provision, 2019 Revised Edition, cl. 2.1.5 and cl. 2.1.4, p. 28; cl. 2.1.3 table, p. 21; BCA Approved Document v7.08, cl. C.3.2.2, p. 14 (sheltered car park headroom)
- **ARC-53 Clearway ramp and accessway widths.** Clearway ramps and accessways have the widths in the table below, and the inside radius of a curved ramp is 4500 mm. *For:* Car park ramps and driveways. *Source:* LTA Code of Practice on Vehicle Parking Provision, 2019 Revised Edition, cl. 2.1.3 table, p. 21

| Ramp or accessway | Width |
|---|---|
| Straight, single lane | 3600 mm |
| Straight, multi-lane | 3000 mm each lane |
| Curved, single lane | 4200 mm |
| Curved, multi-lane, inside lane | 3600 mm |
| Curved, multi-lane, outside lane | 3300 mm |

- **ARC-29 Motorcycle lot size.** A motorcycle lot is at least 0.8 m x 2.4 m, preferably 1.0 m x 2.5 m. A 500 mm gap between car and motorcycle lots where they adjoin is recommended. *For:* Car parks with motorcycle lots. *Source:* LTA Code of Practice on Vehicle Parking Provision, 2019 Revised Edition, cl. 2.3, p. 35
- **ARC-55 Number of car lots by zone.** Car parking is a range with a lower and an upper bound set by zone: Zone 1 is the city and Marina Bay, Zone 2 is within 400 m of a rail station outside Zone 1, Zone 3 is the rest, and Zone 4 is car-lite precincts. Residential and office rates are in the table below; accessible lots are on top of LTA's minimum, and other uses are in the same LTA table. *For:* Developments. *Caution:* No Zone 4 rates are given in this file. *Source:* LTA Code of Practice on Vehicle Parking Provision, 2019 Revised Edition, cl. 1.2, p. 7 (zone definitions); Appendix A, Table 1 "Range-Based Parking Provision Standards", p. 73; cl. 1.7, p. 9

| Use and bound | Zone 1 | Zone 2 | Zone 3 |
|---|---|---|---|
| Residential, lower bound | 1 lot for every 2 units | 1 lot for every 1.25 units | 1 lot for every 1.25 units |
| Residential, upper bound | 1 lot for every 1.25 units | 1 lot for every unit | 1 lot for every unit |
| Offices, lower bound | 1 lot for every 950 m2 | 1 lot for every 530 m2 | 1 lot for every 260 m2 |
| Offices, upper bound | 1 lot for every 590 m2 | 1 lot for every 330 m2 | 1 lot for every 210 m2 |

- **ARC-25 Accessible car lot size.** An accessible car lot is at least 4800 x 3600 mm for angled parking; for parallel parking 5400 x 3600 mm, or 7200 x 3600 mm where cars cannot reverse in or the ends are obstructed. It is firm and level with no aeration slabs and sits near an accessible entrance or lift lobby; the number of lots is in ARC-59. *For:* Accessible parking. *Source:* BCA Code on Accessibility 2025, cl. 3.3.2.1, p. 26; cl. 3.3.3.1, p. 27
- **ARC-59 Number of accessible car lots.** Accessible car lots are on top of LTA's requirement, in the numbers in the table below. With 10 or fewer lots, the one lot is built to the accessible size but need not carry the Symbol of Access. *For:* Car parks. *Source:* BCA Code on Accessibility 2025, cl. 3.3.1.1 and Table 2 "Provision of Accessible Vehicle Parking Lots" and its Note, p. 26

| Lots provided | Hospitals | Other buildings |
|---|---|---|
| 1 to 10 | 1 | 1 |
| 11 to 50 | 2 | 1 |
| 51 to 100 | 4 | 2 |
| Each further 200 lots or part | 1 more | 1 more |

- **ARC-32 Gross plot ratio and GFA.** Gross plot ratio is GFA divided by site area, with the site measured between survey boundary lines. GFA is covered floor area including half the thickness of external walls and facade elements (windows, railings, curtain walls) and excluding voids; with a curtain wall fixed to the main structure, measure to the middle of the outermost vertical facade element, such as the glass panel. *For:* All developments. *Source:* URA Development Control handbook, GFA, Introduction (last updated 2 Dec 2026); URA Development Control handbook, Curtain Wall (last updated 6 Jun 2026); Circular URA/PB/2022/09-DCG, effective 1 Jun 2023
- **ARC-58 Bonus GFA cap.** Bonus GFA from URA incentive schemes is capped at 10% above the Master Plan gross plot ratio in total, and does not carry over on redevelopment. *For:* All developments. *Source:* URA Development Control handbook, GFA, Introduction (last updated 2 Dec 2026)
- **ARC-56 Storeys for flats and condominiums.** On Residential-only sites, the most storeys allowed for flats and condominiums depends on gross plot ratio, as in the table below; near the Botanic Gardens the figures are 4, 10, 20 and 30. A basement storey protruding more than 1.0 m above ground on any side counts as a storey. *For:* Residential flats and condominiums. *Source:* URA Development Control handbook, Flats and Condominiums, Building Height, Tables 1 and 2 (last updated 7 Jun 2026)

| Gross plot ratio | Maximum storeys |
|---|---|
| 1.4 | 5 |
| 1.6 | 12 |
| 2.1 | 24 |
| 2.8 | 36 |
| Above 2.8 | More than 36 |

- **ARC-31 Floor-to-floor height, flats and condominiums.** Floor-to-floor heights for flats and condominiums are in the table below. Individual storeys may vary if the total equals the sum of the prescribed heights. *For:* Residential flats and condominiums. *Source:* URA Development Control handbook, Flats and Condominiums, Building Height, Table 3 (last updated 7 Jun 2026)

| Storey | GPR 1.4 | GPR 1.6 and above |
|---|---|---|
| 1st storey | 5.0 m | 5.0 m |
| Top storey | 3.6 m | 5.0 m |
| Other storeys | 3.6 m | 3.6 m |

- **ARC-30 Floor-to-floor height, commercial.** Commercial floor-to-floor height is at most 5 m, including any mezzanine. Variations are judged by use and location, and the building must still stay within the height worked out from the permitted storeys. *For:* Commercial. *Caution:* The draft's "and hotel, 5.0 m" is not on this page and was removed; the hotel figure is now ARC-62. *Source:* URA Development Control handbook, Commercial, Building Height (last updated 9 Jun 2026)
- **ARC-62 Floor-to-floor height, hotels.** Hotel floor-to-floor height is at most 5 m, including any mezzanine. Variations are judged by use and location, within the height worked out from the permitted storeys. *For:* Hotels. *Source:* URA Development Control handbook, Hotel, Building Height (last updated 9 Jun 2026)
- **ARC-63 Floor-to-floor height, industrial and civic.** Industrial (Business 1 and Business 2) floor-to-floor height is at least 4.0 m, and at most 6.0 m in Sindo Industrial Estate. Civic and community institution floor-to-floor height is at most 5.0 m. *For:* Industrial and civic buildings. *Source:* URA Development Control handbook, Business 1 (Industrial), Building Height (last updated 6 Jun 2026); Business 2 page (same path with b2, last updated 6 Jun 2026); Civic and Community Institution page (path c-ci, last updated 6 Jun 2026)
- **ARC-35 Landed house height.** A landed house is at most 12 m high in a 2-storey landed housing area and 15.5 m in a 3-storey area, measured from the higher of the allowable external platform level and PUB's minimum platform level. *For:* Landed houses. *Source:* URA, Clarifications on Landed Housing Guidelines
- **ARC-33 Road buffer, commercial.** A commercial building is set back from the road reserve line to its external wall by the road buffer in the table below, which includes a green buffer. In the Central Area urban design rules apply and the building may abut the road reserve. *For:* Commercial sites. *Source:* URA Development Control handbook, Commercial, Building Setback from Boundary, Table 1 (last updated 2 Nov 2026)

| Road | Road buffer | Green buffer included |
|---|---|---|
| Category 1 | 15 m | 5 m |
| Category 2 | 7.5 m | 3 m |
| Category 3 | 5 m | 3 m |
| Category 4 to 5 and slip roads | 5 m | 3 m |

- **ARC-64 Road buffer, flats and condominiums.** Flats and condominiums are set back from the road reserve line to the external wall by the road buffer in the table below (green buffer in brackets). In the Central Area urban design rules apply. *For:* Residential flats and condominiums. *Caution:* Common boundary setbacks rise with storey height (URA Table 2); not transcribed. *Source:* URA Development Control handbook, Flats and Condominiums, Setback, Table 1 (last updated 30 Nov 2026)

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

- **ARC-57 Common boundary setback, commercial.** A commercial building is set back at least 3 m from a common boundary with another development, including a 2 m peripheral planting verge. *For:* Commercial sites. *Source:* URA Development Control handbook, Commercial, Building Setback from Boundary, Table 2 (last updated 2 Nov 2026)
- **ARC-34 Multi-storey car park setback.** A multi-storey car park is set back from a common boundary at least 6 m where its facade has openings and at least 4.5 m where it has none. Its setback from the road follows the commercial road buffer (ARC-33). *For:* Multi-storey car parks. *Source:* URA Development Control handbook, Commercial, Building Setback from Boundary, Table 4 (last updated 2 Nov 2026)
- **ARC-38 Toilet counts in public places.** NEA's sanitary counts apply only to public toilets in the places in the first table below, counted by floor area, seats, bus lots or capacity from NEA's tables, with the general provisions in the second table. Places not listed, such as offices, have no NEA count: provide "sufficient" facilities and ask the user. *For:* Premises with public toilets, as listed. *Caution:* The tables give "1*" (one unisex toilet) for the smallest mall, supermarket and food places (up to 350 or 250 m2), which sits uneasily with "at least one female WC and one male WC"; flag for the owner. *Source:* NEA Code of Practice on Environmental Health, 2025 Edition, Appendix 2 (a), (b) and (e), p. 32 (PDF p. 38); tables pp. 33 to 36 (PDF pp. 39 to 42); scope: cl. 2.2.1, p. 10 (PDF p. 16)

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
| WCs | At least one female and one male WC |
| Unisex WCs | Up to 20% of the combined male and female WC count (1 if 20% is under 1) |
| Wash basins | 1 for every 2 WCs and/or urinals, minimum 1 |
| Urinals | A WC may replace a urinal |
| Accessible, family and child toilets | On top of these counts |
| Toilet cubicles | At least 900 mm wide x 1500 mm deep (ARC-66) |

- **ARC-66 Public toilet cubicle size and lighting.** Every toilet cubicle in a public toilet is at least 900 mm wide and 1500 mm deep, and lighting is at least 300 lux. The main toilet entrance is preferably doorless, with a labyrinth entrance. *For:* Public toilets (as listed in ARC-38). *Source:* NEA Code of Practice on Environmental Health, 2025 Edition, cl. 2.3(e), (c) and (d), p. 11 (PDF p. 17)
- **ARC-97 An accessible shower beside each group of showers.** Where a toilet block has showers, it also has one accessible shower room, at least 1500 x 1500 mm clear inside, on top of the other showers. Joined with an accessible washroom, the room is at least 2000 x 1750 mm clear. It has a shower seat and grab bars, and its door opens outward or slides. *For:* All buildings with showers, but for what the code's own note leaves out: children's toilets, hospital wards, nursing homes, homes for the aged, welfare homes and the living quarters of workers' dormitories. Hostels and dormitories also have a rule for their rooms (cl. 7.6.2: 1 accessible room for every 100 or part), and a purpose-built workers' dormitory has at least one accessible room with such a shower (cl. 7.7.2). *Caution:* Confirm it with a qualified person for a barracks: the code names hostels, halls of residence and dormitories, not barracks. Cl. 5.1.9 allows an accessible cubicle in the men's and women's showers in its place where a level has two or more groups of showers and one accessible shower room stays. The app does not check seat heights, grab bars, taps, alarm or signs. *Source:* BCA Code on Accessibility 2025, cl. 5.1.8, 5.1.9 and their Note, p. 62; cl. 5.7.1.1, 5.7.1.2 and 5.7.1.3, p. 74, Figures 51 and 52, pp. 75 and 76; door, cl. 5.8.1.1, p. 78; cl. 7.6.2 and 7.7.2
- **ARC-98 The door of an accessible toilet opens outward.** The door of an accessible toilet, washroom or shower room opens outward, or it slides or folds. *For:* Every accessible toilet, washroom and shower room of a new building. In use for buildings StoreyBook plans from 29 December 2026; an older plan gets a note and is not changed. *Caution:* The app does not check the lock, the handle or the pull bar. *Source:* BCA Code on Accessibility 2025, cl. 5.8.1.1, p. 78

Not covered (no rule was sourced for these: say so and give no figure):
- The least size of a core with one stair: no source gives one. The planner builds it from its parts.
- The two ways out of the ground floor of a building with one stair: the clauses speak of floors above ground, so ARC-02 stays.
- ECDA preschool capacity factors. www.ecda.gov.sg still refused (second pass).
- NEA sanitary counts by row for each category (malls, food places, halls, stadiums, pools and so on) are in COPEH 2025 Appendix 2, pp. 33 to 36; only the general rules and one example row are transcribed in ARC-38.
- Office toilet counts: NEA has none (Appendix 2 (b): "sufficient"). No other Singapore public source searched.
- Flats and condominium common-boundary setbacks (URA Table 2 on the same Setback page): the web table has merged cells for 1 to 4 storeys and was not transcribed. Landed-house setbacks: not checked.
- Floor-to-floor heights for educational institutions and health and medical care: URA pages at .../non-residential/ei/building-height/ and .../hmc/building-height/ return 404; not found under another path in this pass.
- LTA parking rates for uses other than residential and offices are in Appendix A, Table 1, pp. 73 to 90 of the COP; not transcribed (source reachable).
- Office area per person as a planning norm (not the fire occupant load). No Singapore public source found.
- Classroom sizes (MOE) and school space norms. Not searched (www.moe.gov.sg not in the allowed hosts).
- Clinic consult room minimum size under the Healthcare Services Act. Not searched (www.moh.gov.sg not in the allowed hosts).

## Civil and structural

- **CNS-01 Eurocodes with Singapore National Annexes.** Design structures to the Eurocodes as adopted in Singapore (prefix "SS EN") with their Singapore National Annexes. Where there is no Singapore National Annex, use the UK National Annex. The Eurocodes took effect in Singapore on 1 April 2013. *For:* All new building structural design. *Caution:* 1 April 2013 is the revision date of Approved Document Ver 5.0, which first added the Eurocodes "as part of the acceptable solutions" with transition provisions for the older standards. The current text makes the Eurocodes the only route. BCA's link is named "v7-07" but the file is v7.08. *Source:* BCA, Approved Document, Version 7.08 (October 2025), Section B, paragraphs B.3.1a and B.3.1b, PDF page 26; History of Amendments, S/N 13 "Ver 5.0", PDF page 4
- **CNS-02 No mixing of Eurocodes with old standards.** Do not mix the Eurocode design standards with the older Singapore or British design standards within the same building design. *For:* All building structural design. *Caution:* Version 7.07 applies to projects whose first plans go to the Commissioner of Building Control on or after 1 September 2025. Version 7.08 (circular APPBCA-2025-22, 1 Oct 2025) changed Section B only editorially and applies immediately. *Source:* BCA circular APPBCA-2025-03, "Updates to the Approved Document (1 March 2025)", Annex A, clause B.3.1a, PDF page 2
- **CNS-03 Seismic check for buildings over 20 m.** New buildings above 20 m in height, and existing buildings undergoing very major addition or alteration works, must be checked for seismic actions only where they stand on the ground types in the table below; otherwise seismic action need not be considered. Ductility Class Low (DCL) design and detailing may be used, and seismic loads are designed to SS EN 1998-1. *For:* New buildings taller than 20 m; very major A&A; only on the ground types below (ground type comes from site investigation, so the app can only flag "check ground type"). *Caution:* BCA calls the check an "enhanced robustness consideration". BC3:2013 is a BCA guidebook, not the Approved Document itself; the Approved Document names SS EN 1998-1 for seismic loads but does not state the 20 m trigger. BCA still links BC3:2013 as current guidance. *Source:* BCA, BC3:2013 Guidebook for Design of Buildings in Singapore to Requirements in SS EN 1998-1 (25 Apr 2013), Clause 1.1, 1.2 and footnotes A to D, PDF page 7 (printed "Page 6 of 26"); Figure 1 flowchart, PDF page 8; Clause 2.1, PDF page 9; BCA, Approved Document v7.08, B.3.2.1(g), PDF page 27;

| Item | Detail |
|---|---|
| Special buildings (hospitals, fire stations, civil defence installations, Government Ministry offices and institutional buildings) | Check on Ground Type C, D or S1 |
| Ordinary buildings | Check on Ground Type D or S1 |
| Height H | From the foundation, or the top of a rigid basement, to the topmost habitable structural floor |
| Very major A&A | Adding floors so the building goes above 20 m; structural works affecting key elements supporting more than 60% of the structural floor area of a building over 20 m; or adding new structural floor area of more than 60% of the existing area of a building over 20 m |

- **CNS-04 Imposed roof loads to SS EN 1991-1-1.** Take imposed roof loads from SS EN 1991-1-1 (Actions on structures, densities, self-weight and imposed loads for buildings). Do not quote kN/m2 values until the owner supplies them from the purchased National Annex. *For:* All floors and roofs. *Caution:* Confirmed as a code reference only. The draft's edition years "SS EN 1991-1-1:2008 (2017)" and "NA ... (2017)" were removed because they were not seen in any open document. The Singapore Standards eShop, which lists them, was not tried (blocked host). *Source:* BCA circular APPBCA-2025-03, Annex A, Approved Document v7.07 clause B.3.2.1(d), PDF page 2
- **CNS-05 Buildability scores from 5,000 m2 GFA.** Projects with a gross floor area of 5,000 m2 or more must meet the minimum Buildable Design Score (B-Score) and Constructability Score (C-Score). This also covers A&A where new or reconstructed floor area totals 5,000 m2 or more. *For:* New building works, GFA at least 5,000 m2. Also A&A where new or reconstructed floor area totals 5,000 m2 or more. *Caution:* The 2,000 m2 figure from the BCA Academy page is not supported by BCA's own pages. The draft's "below 5,000 m2 is exempt" is implied, not stated, and has been left out. *Source:* BCA, "Buildability and Constructability Framework" web page; BCA Guide to BDAS for COP 2022 (March 2026), FAQ 8, PDF page 47;
- **CNS-44 Minimum B-Score by category and GFA.** The minimum Buildable Design Score for superstructure depends on the building category and whether GFA is below or at least 25,000 m2, as in the table, for planning applications to URA from 30 April 2022. *For:* Projects of 5,000 m2 GFA or more choosing the minimum B-Score route. *Caution:* This is from the circular that introduced COP 2022, not the Code's own table. The main Code text was later read for the C-Scores (CNS-70), but its own B-Score table and Annex A were not re-compared with this circular. *Source:* BCA circular APPBCA-2022-01, 1 Mar 2022, Annex A "New Minimum Buildable Design Score for Projects with GFA ≥ 25,000m2", PDF page 8

| Category | 5,000 m2 ≤ GFA < 25,000 m2 | GFA ≥ 25,000 m2 |
|---|---|---|
| Public residential (non-landed) | 68 | 80 |
| Private residential (non-landed) | 68 | 80 |
| Commercial | 60 | 70 |
| Industrial | 65 | 70 |
| Institutional, school and others | 60 | 66 |
| MRT station | 60 | 60 |

- **CNS-70 Minimum C-Score.** The minimum Constructability Score is the same for every category and depends on the number of storeys and the GFA, as in the table, for planning applications to URA on or after 30 April 2022. It applies to new building works of 5,000 m2 GFA or more and to A&A where new or reconstructed floor area totals 5,000 m2 or more, and the builder is responsible for meeting it. *For:* Projects of 5,000 m2 GFA or more (public and private residential non-landed, commercial, industrial, institutional, school and others, and MRT stations). *Caution:* Projects adopting outcome-based solutions use the default C-Scores in CNS-45 instead. Addenda No. 1 (effective 30 June 2022, GLS Section 7), No. 2 (effective 1 April 2023, PBU and PPVC) and No. 3 (Annex C, Section 9.2 and clarifications) were checked: none amends Table J or Table K. *Source:* BCA, Code of Practice on Buildability, 2022 Edition (April 2022), Clauses 7.2.1, 7.2.2, 7.3.1 to 7.3.3, Table J and Table K, PDF pages 20 to 22 (printed 17 to 19); Clause 3.2.3

| Building | 5,000 m2 ≤ GFA < 25,000 m2 | GFA ≥ 25,000 m2 |
|---|---|---|
| More than 6 storeys, and MRT stations | 50 points (at least 35 from Structural System) | 60 points (at least 45 from Structural System) |
| 6 storeys and below | 50 points (at least 32 from Structural System) | 60 points (at least 42 from Structural System) |

- **CNS-46 Repeated floor-to-floor heights.** At least 80% of typical floor-to-floor heights must be repeated, and the repeated height must be a multiple of 150 mm (1.5M) or 175 mm (1.75M). This is a prerequisite for all developments. Top and ground floors may be left out, leaving at least two floors. *For:* Projects of 5,000 m2 GFA or more under the 2022 Code. *Source:* BCA Guide to BDAS for COP 2022 (March 2026), Part 1 clause 1.2, PDF page 11
- **CNS-47 Common column sizes for buildability points.** For buildability points (not a prerequisite), the three most common column sizes, in multiples of 50 mm (0.5M), should make up at least 65% of all columns, not counting stumps. An element longer than 4 times its width is a wall, not a column. *For:* B-Score computation. *Source:* BCA Guide to BDAS for COP 2022, clause 2.8.5, PDF page 23
- **CNS-12 Basic module of 100 mm.** The basic module M is 100 mm. Buildability uses it for typical floor-to-floor heights in multiples of 1.5M (150 mm) or 1.75M (175 mm), a prerequisite (CNS-46), and for column sizes in multiples of 0.5M (50 mm), a points item (CNS-47). *For:* Layouts that must meet the Buildability Code. *Caution:* No 100 mm grid rule was seen in the documents read. BCA's "Modular Co-ordination" booklet (old link) returns 404 and was not found elsewhere. The 100 mm basic module is confirmed; a 100 mm grid rule is not. *Source:* BCA Guide to BDAS for COP 2022 (March 2026), Part 1 clause 1.2 and footnote 1, PDF page 11
- **CNS-06 Higher B-Scores from 25,000 m2 GFA.** Large commercial, industrial and institutional projects with a GFA of 25,000 m2 or more must meet higher minimum B-Scores than smaller projects (values in CNS-44). *For:* Commercial, industrial, institutional; GFA at least 25,000 m2; planning application to URA on or after 30 April 2022. *Source:* BCA circular APPBCA-2022-01, 1 Mar 2022, para 1(I), para 6 and Annex A, PDF pages 1 and 8
- **CNS-45 Default scores for outcome-based solutions.** Developments adopting outcome-based (deemed acceptable) solutions take the default B-Score and C-Score for superstructure works in the table, by category and by prefabrication or PPVC route. *For:* Projects using outcome-based solutions. *Source:* COP on Buildability 2022 Addendum No. 3, Annex C Table 5 (revision from 30 Apr 2026), PDF page 7

| Category | Prefabrication route (B-Score / C-Score) | PPVC route (B-Score / C-Score) |
|---|---|---|
| Public or private residential non-landed | 80 / 60 | 82 / 62 |
| Commercial | 70 / 60 | 72 / 62 |
| Industrial | 70 / 60 | 72 / 62 |
| Institutional, school and others | 66 / 60 | 68 / 62 |

- **CNS-07 Addendum No. 3 changes to outcome-based solutions.** For projects that submit Planning or Design Gateway applications to URA from 30 April 2026, deemed acceptable outcome-based solutions are no longer limited to projects of 25,000 m2 GFA or more, but the "open solution" still is. A new Buildability Type Approval pathway lets a developer's programme-level Design Standardisation Plan and component catalogue (Kit-of-Parts) become a deemed acceptable solution. A Deemed Acceptable Proposal must show the extent of DfMA or prefabrication and system formwork that meets the minimum requirements in Annex A. *For:* Projects choosing an outcome-based option, Planning or Design Gateway application to URA from 30 April 2026. *Caution:* The "GFA ≥ 25,000 m2" limit is removed from the Annex C introduction, the deemed acceptable solutions in Table 1 and the default scores in Table 5. The Deemed Acceptable Proposal sentence was in the Code before Addendum 3; the real change is the removal of the 25,000 m2 limit for deemed acceptable solutions and the new Kit-of-Parts pathway. *Source:* BCA, Code of Practice on Buildability 2022 Edition, Addendum No. 3, list of amendments (PDF page 2) and items 1 to 3 (PDF pages 3 to 8)
- **CNS-08 Default B-Score for basements.** Where basements are part of a project adopting any outcome-based solution, the default Buildable Design Score for the basement works is 42 points. *For:* Projects with basements using outcome-based buildability options. *Source:* COP on Buildability 2022, Addendum No. 3, Annex C Section 3, note under Table 5, PDF pages 6 and 7
- **CNS-09 PPVC on selected GLS sites.** PPVC has been required on selected non-landed residential Government Land Sales (GLS) sites since 1 November 2014. Selected residential non-landed and hotel GLS sites must meet all of: PPVC at least 65%, prefabricated MEP system at least 65%, system formwork at least 70%. *For:* GLS sites whose sale conditions stipulate these productivity requirements. *Source:* BCA "Prefabricated Prefinished Volumetric Construction (PPVC)" web page; COP on Buildability 2022 Addendum No. 3, item 6, Section 7 Table 1 (clarified), PDF pages 14 and 15; hotels also in circular APPBCA-2023-01 para 4(b);;
- **CNS-10 PBUs on GLS sites.** On GLS sites, non-landed residential developments and the non-landed residential part of mixed-use developments must use Prefabricated Bathroom Units (PBUs) for at least 65% of all bathroom units. *For:* Non-landed residential on GLS land. *Caution:* Circular APPBCA-2022-01 Table 1 (PDF page 4) also lists "65% PBUs (of which 60% PBUs are of standard sizes)" from 30 April 2022 under "Mandatory adoption of industry standard components for RNL developments"; the table layout does not make clear whether that extends PBUs beyond GLS sites. A lead from the second pass, not applied to this rule: Addendum No. 2 (effective 1 April 2023), replacing note (c) of the Explanatory Notes to Table 2, reads "All residential non-landed projects are required to adopt a minimum of 65% Prefabricated Bathroom Units (PBU), of which 60% shall be of the industry standard sizes". Owner to decide whether to revise this rule. *Source:* COP on Buildability 2022 Addendum No. 3, item 6, Section 7 Table 1, PDF page 14
- **CNS-48 Precast household shelters in non-landed residential.** Non-landed residential developments, and the non-landed residential part of mixed-use developments, must use precast household shelters for at least 65% of household shelters, of which 60% must be of standard sizes, for planning applications from 30 April 2022. *For:* Residential non-landed (RNL) with household shelters. *Source:* BCA circular APPBCA-2022-01, para 8 and Table 1 "Mandatory adoption of industry standard components for RNL developments and RNL component of mixed-use developments", PDF page 4
- **CNS-11 No Building Innovation Panel acceptance for PBU and PPVC.** For projects submitted to URA for Planning Permission on or after 1 April 2023, PBU and PPVC systems no longer need In-Principle Acceptance from the Building Innovation Panel. PBU and PPVC fabrication facilities must still be accredited under the PBU and PPVC Manufacturer Accreditation Schemes. *For:* PBU or PPVC projects, planning application on or after 1 April 2023. *Source:* BCA circular APPBCA-2023-01, 31 Jan 2023, paras 1, 4, 5 and 6, PDF pages 1 and 2
- **CNS-13 Excavation over 1.5 m up to 4 m.** Excavation or an earth retaining and stabilising structure (ERSS) deeper than 1.5 m and up to 4 m needs a QP(ST); no Accredited Checker is needed. Excavation or ERSS up to 1.5 m deep needs no plan approval. *For:* Any basement, sunken area, pit or cut. *Source:* BCA, "ERSS - Submission Requirements" (Attachment A), Building Engineering Group, June 2026, table "Submission Requirement for ERSS", PDF page 5
- **CNS-14 Excavation over 4 m up to 6 m.** Excavation or ERSS deeper than 4 m and up to 6 m needs a QP(ST) and an Accredited Checker (AC). *For:* Any basement, sunken area, pit or cut. *Source:* BCA, "ERSS - Submission Requirements" (Attachment A), June 2026, PDF page 5
- **CNS-15 Excavation over 6 m and Geotechnical Building Works.** Excavation deeper than 6 m that counts as Geotechnical Building Works (GBW), such as basement excavation, needs a QP(ST), an AC, a QP(Geo) and an AC(Geo). Excavation deeper than 6 m that is not GBW (for example a sewer manhole for a pipe of 2 m diameter or less) needs a QP(ST) and an AC. A slope, or a retaining wall with a constructed retained height over 6 m, is GBW. *For:* Basements roughly two storeys or deeper; tall retaining walls and slopes. *Caution:* Not checked: BCA "determining H for GBW" (old link, not retried after other old BCA links returned 404). *Source:* BCA, "ERSS - Submission Requirements" (Attachment A), June 2026, PDF page 5; BCA, "Geotechnical Building Works (GBW) - Submission Requirements" (Attachment B), June 2026, general definitions and retaining wall example, PDF pages 6 and 24;
- **CNS-63 Non-RC retaining structures and small pits.** If the earth-retaining structure is not reinforced concrete or steel, the 1.5 m threshold in CNS-13 becomes 1 m. Localised excavation for a pile cap, footing, sump, lift pit or trench of no more than 10 m2 in area needs plan approval only if deeper than 2 m. *For:* Small pits and non-RC retaining structures. *Source:* BCA ERSS Submission Requirements (Attachment A), June 2026, notes to table (PDF page 5) and "Submission requirement for excavation works within a building worksite" (PDF page 6)
- **CNS-16 Small shafts and trenches exempt from GBW.** Excavation for shafts and trenches with a plan area of no more than 10 m2 is exempt from GBW, but still needs an ERSS submission. *For:* Lift pits, sump pits, small shafts deeper than 6 m. *Source:* BCA, "Geotechnical Building Works (GBW) - Submission Requirements" (Attachment B), June 2026, "Examples of Non-Geotechnical Building Works", PDF page 38
- **CNS-62 Tall-building foundations and tunnels are GBW.** Geotechnical Building Works also include foundations for buildings of 30 or more storeys, and tunnels with a diameter, width or height of more than 2 m. *For:* Tall buildings; tunnels and underpasses. *Source:* BCA GBW Submission Requirements (Attachment B), June 2026, General Definitions, PDF page 6
- **CNS-17 Current PUB drainage code.** Use the PUB Code of Practice on Surface Water Drainage, Seventh Edition (Dec 2018) with Addendum No. 3 (April 2025). Minimum platform level is in Clause 2.1 and crest level in Clause 2.2. *For:* All developments. *Caution:* Addendum No. 3 did not change Clauses 2.1 or 2.2 (its list of amendments starts at Terminology and Clause 4.4.3). The draft's info.pub.gov.sg link could not be reached (proxy 502); use the www.pub.gov.sg link. *Source:* PUB, Code of Practice on Surface Water Drainage, Seventh Edition, Dec 2018, with amendments under Addendum No. 3, April 2025, cover (PDF page 1), Addendum No. 3 preamble (PDF page 2), Clause 2.1 (PDF page 25), Clause 2.2 (PDF page 28)
- **CNS-18 Platform level for General Developments.** For General Developments (in practice single landed houses), the minimum platform level is the highest of: 4.0 m above Singapore Height Datum (SHD) on the southern coast or 4.5 m above SHD on the northern coast; 300 mm above the adjacent road or ground level; or any other level PUB specifies. *For:* General Developments (developments other than industrial, institutional, commercial, multi-unit residential and special facilities), including single-dwelling landed houses. *Caution:* The draft's source (PUB landed residential submission guideline on info.pub.gov.sg) could not be reached; the Code itself is the primary source. *Source:* PUB COP on Surface Water Drainage, Seventh Edition with Addendum No. 3, Clause 2.1.1(a), PDF page 25; definition of "General Developments" in Terminology, PDF page 21 (printed page 2)
- **CNS-49 Platform level for multi-unit, commercial and similar.** For industrial, institutional, commercial and multi-unit residential developments (any building with more than one dwelling unit, including condominiums), the minimum platform level is the highest of: 4.0 m above SHD (southern coast) or 4.5 m above SHD (northern coast); 600 mm above the adjacent road or ground level; 300 mm above modelled flood levels if Critical or Key Infrastructure; or any other level PUB specifies. *For:* All non-landed and non-residential developments not linked to underground facilities. *Caution:* This is the source of the "600 mm" figure the draft could not place. It is 600 mm above adjacent road or ground, not above highest flood level. *Source:* PUB COP on Surface Water Drainage, Seventh Edition with Addendum No. 3, Clause 2.1.1(b), PDF page 25
- **CNS-19 Platform level for Special Facilities and underground links.** For Special Facilities and developments with direct or indirect links to underground special facilities (including underground Rapid Transit Systems, vehicular underpasses and road tunnels), the minimum platform level is the highest of: 4.0 m above SHD (southern coast) or 4.5 m above SHD (northern coast); 1 m above the adjacent road or ground level; 300 mm above modelled flood levels (as advised by PUB) if the development is Critical or Key Infrastructure; or any other level PUB specifies. *For:* Special facilities and developments linked to underground facilities, including MRT stations. *Caution:* "1 m above the highest recorded flood level" is not in the current Code; it is 300 mm above modelled flood levels, and only for CI or KI. The current coastal datum is 4.0 m south and 4.5 m north. The old 104.0 mRL / 104.5 mRL wording does not appear in the current Code. *Source:* PUB COP on Surface Water Drainage, Seventh Edition with Addendum No. 3, Clause 2.1.1(c), PDF pages 25 and 26; Clause 3.2, PDF page 30
- **CNS-50 Minimum crest level for basement openings.** Every entrance, exit and opening to a basement must have a crest level at least 150 mm above the minimum platform level for General Developments, and at least 300 mm above it for industrial, institutional, commercial and multi-unit residential developments and for Special Facilities and developments linked to them. *For:* Any basement or underground space. *Source:* PUB COP on Surface Water Drainage, Seventh Edition with Addendum No. 3, Clause 2.2(a) to (c), PDF page 28
- **CNS-20 What crest level means.** Crest level is the bottom of any opening (including ventilation and services openings), or the summit of a ramp or accessway, leading into or away from a basement or underground structure, including the summit of any exit from an underground facility. Every entrance, exit or opening to a basement or underground structure needs a crest level (figures in CNS-50). *For:* Any basement or underground space. *Source:* PUB COP on Surface Water Drainage, Seventh Edition with Addendum No. 3, Terminology "Crest Level" (PDF page 21) and Clause 2.2 (PDF page 28)
- **CNS-51 Exceptions to the minimum platform level.** If PUB approves an exception to the minimum platform level, the building's platform level must still be at least 3.5 m above SHD (southern coast) or 4.0 m above SHD (northern coast), and flood protection giving at least the same protection must be designed in. Entrance driveways, bin centres, turfed compound areas and car porches of single-unit developments may be approved below the minimum platform level as "ancillary areas". *For:* Constrained sites. *Source:* PUB COP on Surface Water Drainage, Seventh Edition with Addendum No. 3, Clause 2.1.2(a) and (b) (PDF page 26) and Clause 2.1.4 (PDF page 27)
- **CNS-23 Advice when platform levels cannot be met.** If the minimum platform levels cannot be met (with PUB approval), the QP must advise the developer or owner to raise the platform level and crest level as high as possible before considering flood protection measures, and that the site may still face flood risks. *For:* Sites where platform or crest level is constrained. *Caution:* The draft cited Addendum No. 1 to the 6th Edition; the same advice is in the current 7th Edition text. *Source:* PUB COP on Surface Water Drainage, Seventh Edition, Clause 2.1.2(b), PDF page 26
- **CNS-21 No direct basement drain connection.** Internal drains or pumped drainage inside a basement or underground facility must not connect directly to a roadside or outlet drain. Runoff collected inside goes to the internal drainage system at ground level through a swan-neck connection that meets the crest level. *For:* Basements with sump pumps. *Caution:* Source changed to the Code: the draft cited the PUB landed submission guideline, which could not be reached. *Source:* PUB COP on Surface Water Drainage, Seventh Edition with Addendum No. 3, Clause 4.9.1(b) and (b)(iii), PDF page 33
- **CNS-55 Runoff to drains and 600 mm boundary wall.** All runoff must go to a roadside or outlet drain, not to neighbouring premises. A solid wall at least 600 mm high is needed along the site boundary next to neighbouring premises. *For:* All developments. *Source:* PUB COP on Surface Water Drainage, Seventh Edition with Addendum No. 3, Clause 4.2.1, PDF page 31
- **CNS-22 Structures near a drainage reserve.** No structure may be built within a drain or drainage reserve; embankments and structures must be set outside it. Structural and stability calculations for an embankment or structure within 2 m of the edge of a drainage reserve must be endorsed by a PE and submitted to PUB for record. Where PUB allows a structure within or over a drainage reserve, keep at least 100 mm vertical clearance between its base and the drain cope and its independent supports at least 300 mm from the drainage structure; anything less needs a deviation application. *For:* Sites next to a drainage reserve or public drain. *Caution:* The 2 m figure triggers PE-endorsed calculations, not a plan annotation. The "3D BIM / 2D Plan Submission" document (info.pub.gov.sg) could not be reached, so a plan-display rule was not checked. *Source:* PUB COP on Surface Water Drainage, Seventh Edition with Addendum No. 3, Clauses 5.1 and 5.3 (PDF page 35), 5.3.1 (PDF page 35), 5.4(b) (PDF page 36); PUB "Guide to Deviation Application", Version 1, April 2025;
- **CNS-52 Drainage reserve width.** The minimum drainage reserve width D depends on the internal drain width W and whether the drain is open or closed, as in the table. *For:* Sites with a drain or drainage reserve. *Source:* PUB COP on Surface Water Drainage, Seventh Edition with Addendum No. 3, Clause 1.1.1 and Appendix 1 "Drainage Reserve Requirements", PDF page 64 (printed page 45; a drawing, read visually)

| Internal drain width W | Open drain | Closed drain |
|---|---|---|
| 1.0 m to 1.2 m | 3.0 m | W + 0.6 m |
| over 1.2 m to 3.0 m | W + 2.6 m | W + 1.6 m |
| over 3.0 m to 4.5 m | W + 3.5 m | W + 1.6 m |
| over 4.5 m to 6.0 m | W + 4.5 m | W + 3.0 m |
| over 6.0 m to 9.0 m | W + 6.0 m | W + 3.0 m |
| over 9.0 m to 25.0 m | W + 7.5 m | W + 3.0 m |
| over 25.0 m | W + 12.0 m | W + 3.0 m |

- **CNS-53 Stability of structures beside a drain.** Embankments and structures near a drain or drainage reserve must not rely on passive resistance from the drainage structures, and must stay stable when excavation is carried out to 1.0 m below the invert of the adjacent drain. Foundations within or near a drainage reserve must be independent of the drainage structures. *For:* Structures and retaining walls beside a drain. *Source:* PUB COP on Surface Water Drainage, Seventh Edition with Addendum No. 3, Clause 5.3 (PDF page 35) and 5.4(b) (PDF page 36)
- **CNS-54 Clearance under structures over a drainage reserve.** An elevated structure (viaduct, overhead bridge or building) over a drain or drainage reserve that PUB allows needs at least 5.4 m vertical clearance between its base and the vehicle maintenance access in the reserve. *For:* Links, bridges or buildings spanning a drainage reserve. *Source:* PUB COP on Surface Water Drainage, Seventh Edition with Addendum No. 3, Clause 5.4(c)(i), PDF page 37
- **CNS-24 Fire engine access road width.** A fire engine access road must have a clear width of at least 4 m. *For:* All buildings needing fire engine access. *Source:* SCDF, Fire Code 2023 (web edition, read 11 Dec 2026 with its amendment history), Clause 4.2.1c; Tables 4.2A, 4.2B, 4.2C ("Width of fire engine access road > 4m");
- **CNS-25 Fire engine accessway for residential buildings.** PG I buildings, PG II buildings with habitable height up to 10 m, and cluster housing do not need a fire engine accessway. For PG II (residential) buildings the accessway must be at least 6 m wide for habitable height over 10 m up to 50 m, and at least 7 m wide above 50 m. *For:* PG II; other purpose groups in CNS-66. *Caution:* The web table prints the symbol ">" (not "≥") before 6m and 7m, while Clause 4.2.1c says "at least 4m" for roads. Treat the widths as minimums; owner may want SCDF to confirm whether exactly 6.0 m passes. *Source:* SCDF, Fire Code 2023, Clause 4.2.2a.(1) and Table 4.2A (revised 1 Sep 2021, effective 1 Mar 2022; relaxation 1 Sep 2024);
- **CNS-26 Accessway and access road loading.** A fire engine accessway must carry more than 30 tonnes for habitable height over 10 m up to 50 m, and more than 50 tonnes above 50 m. A fire engine access road must carry more than 24 tonnes for habitable height up to 10 m. These are characteristic values, and accessways and access roads, including those on suspended slabs, must be designed for the stationary and axle loads of firefighting appliances (Tables 4.2D and 4.2E). *For:* As CNS-25; any slab or podium carrying the accessway. *Caution:* The rule text gives the access road figure only for habitable height up to 10 m; the quoted Table 4.2A row also lists "> 30 tonnes" and "> 50 tonnes" for the road in the higher bands. *Source:* SCDF, Fire Code 2023, Table 4.2A and its note; Clause 4.2.2j.(2);
- **CNS-27 Length of accessway along the facade.** For PG II buildings over 10 m habitable height, a fire engine accessway at least one quarter of the perimeter length, or 15 m if greater, must serve at least one facade of each block. Count only the external facade perimeters of residential units; common areas (corridors, lobbies, lift and service shafts, exit staircases, landscape areas) can be left out. *For:* As CNS-25. *Source:* SCDF, Fire Code 2023, Clause 4.2.2a.(3)(b) (relaxation dated 1 Sep 2024) and Table 4.2A footnote;
- **CNS-64 Accessway distance from fire access openings.** The nearer edge of the fire engine accessway must be at least 2 m and at most 10 m, measured horizontally, from the centre of the fire access opening. This may go up to 13 m if the height between the accessway and the centre of the fire access openings (or PG II unit windows) is not more than 20 m. *For:* Siting the accessway against the facade. *Caution:* The 2 m to 10 m offset is in the Fire Code, not only in the rapid transit code. *Source:* SCDF, Fire Code 2023, Clause 4.2.2c (relaxation 1 Sep 2024)
- **CNS-65 Travel distance to fire engine access.** For PG I buildings, PG II buildings up to 10 m habitable height and cluster housing, a fire engine access road must reach within 60 m travel distance of every point on the projected plan area. For PG II buildings over 10 m, an accessway or access road must be within 18 m travel distance of the entrance of every exit staircase with landing valves (dry or wet riser). *For:* Site layout of residential schemes. *Source:* SCDF, Fire Code 2023, Clauses 4.2.2a.(1) and 4.2.2a.(3)(a)
- **CNS-28 Access road gradient.** A fire engine access road must not be steeper than 1:8.3. *For:* All fire engine access roads. *Source:* SCDF, Fire Code 2023, Clause 4.2.2d
- **CNS-29 Accessway gradient.** A fire engine accessway must be laid on a level platform; if it is on an incline, the gradient must not exceed 1:15. *For:* All fire engine accessways. *Source:* SCDF, Fire Code 2023, Clause 4.2.2d
- **CNS-30 Dead-end access length.** A dead-end fire engine accessway or access road must not be longer than 46 m. A longer dead end needs a cul-de-sac turning facility to Diagram 4.2.2e. *For:* All buildings. *Source:* SCDF, Fire Code 2023, Clause 4.2.2e.(1)
- **CNS-32 Turning facility dimensions.** Size a fire engine turning facility from the table by habitable height. PG I buildings always use the up-to-10 m column; PG VI and VIII buildings up to 10 m use the over 10 m to 50 m column. *For:* Turning facilities to Diagram 4.2.2e. *Caution:* The draft cited "Diagram 4.2.2i"; the turning facility is Diagram 4.2.2e. *Source:* SCDF, Fire Code 2023, Diagram 4.2.2e "Dimensions of Turning Facilities for Firefighting Appliances" (revised 1 Sep 2021, effective 1 Mar 2022)

| Dimension | Habitable height up to 10 m | Over 10 m up to 50 m | Above 50 m |
|---|---|---|---|
| R1 (inner radius) | 4.0 m | 6.5 m | 7.5 m |
| R2 | 8.0 m | 10.5 m | 12.0 m |
| R3 | 8.5 m | 12.0 m | 14.8 m |
| L1 | 4.0 m | 4.0 m | 4.5 m |
| L2 | 11.0 m | 16.0 m | 21.0 m |
| L3 | 15.0 m | 28.1 m | 33.5 m |
| L4 | 8.0 m | 10.5 m | 12.0 m |

- **CNS-31 Overhead structures over fire engine access.** An overhead structure over a fire engine accessway or access road is allowed only if the overhead clearance is at least 4.5 m, the structure is no wider than 10 m, neighbouring overhead structures are at least 20 m apart, and the end stretch of at least 20 m has no overhead structure. The stretch under the structure does not count toward the required accessway length. *For:* Any overhang, canopy or link over a fire engine access path. *Source:* SCDF, Fire Code 2023, Clause 4.2.2f.(1) to (5) and Diagram 4.2.2f
- **CNS-66 Accessway for other purpose groups.** For non-residential purpose groups, take accessway and access road widths and loads from the table. Accessway length for PG III, IV, V and VII follows Clause 4.2.2a.(6), and for PG VI and VIII Clause 4.2.2a.(7). *For:* Non-residential buildings. *Caution:* Not read: Clauses 4.2.2a.(4) to (7) (accessway length for these groups). *Source:* SCDF, Fire Code 2023, Tables 4.2B and 4.2C (4.2C revised 1 Sep 2021, effective 1 Mar 2022)

| Purpose group | Habitable height up to 10 m | Over 10 m up to 50 m | Above 50 m |
|---|---|---|---|
| PG III, IV, V and VII (Table 4.2B): accessway | Not required | 6 m, 30 t | 7 m, 50 t |
| PG III, IV, V and VII (Table 4.2B): access road | 4 m, 24 t |  |  |
| PG VI and VIII (Table 4.2C): accessway | 6 m, 30 t | 6 m, 30 t | 7 m, 50 t |
| PG VI and VIII (Table 4.2C): access road | 30 t | 30 t |  |

- **CNS-33 When a household or storey shelter is needed.** Every new residential house or building, on vacant land or replacing demolished buildings, and every reconstruction project must have household shelters (HS) or storey shelters (SS). Hotels, serviced apartments, staff quarters, dormitories, welfare and nursing homes, hostels in educational institutions, temporary buildings, holiday resorts, guest houses, campsites and chalets are exempt. Reconstruction of existing buildings with only minor A&A needs no HS or SS, but written SCDF confirmation must be obtained before plans go to BCA; since 1 April 2023 shelter plans are part of the Building Plan and Structural Plan submissions. *For:* New residential buildings and houses. *Caution:* The written confirmation is for the minor-A&A reconstruction case; the listed non-residential types are simply exempt. The rule is made under the Civil Defence Shelter Act, but the Act itself (sso.agc.gov.sg) was not read. BCA also says that from 1 Jan 2027, landed owner-occupier BP applications must include the HS Compliance Checklist and Declaration. *Source:* BCA, "Household and Storey Shelters" web page; SCDF, Technical Requirements for Household Shelters, 2023 Edition (TRHS 2023), Clause 1.2, PDF page 8;
- **CNS-34 TRHS 2023 start date.** TRHS 2023 applies to residential projects whose first plans go to the Commissioner of Building Control on or after 1 October 2023. Developers or QPs may adopt any specific TRHS 2023 requirement earlier. *For:* New residential. *Caution:* If shelter plans were already approved, adopting a TRHS 2023 requirement early needs an "amendment to approved shelter plans" to BCA. The draft's second half (shelter plans part of BP and ST submissions since 1 April 2023) is confirmed and sits in CNS-33. *Source:* SCDF circular "Technical Requirements for Household Shelters 2023", 01 March 2023, ref CD/VCPD/12/02/03/01, paras 3 and 4, PDF page 2 (on listed on SCDF's Acts, Codes and Regulations page)
- **CNS-35 Household shelter minimum size by house GFA.** A household shelter's minimum internal floor area and volume depend on the GFA of the house, as in the table. Trapezoidal or L-shaped shelters are sized in 0.6 m x 0.6 m square units instead. *For:* Every HS. GFA is the GFA of the house under URA guidelines. *Source:* SCDF TRHS 2023, Clause 2.2.1(b) and (c), Tables 2.2.1(b) and 2.2.1(c), PDF pages 14 and 15

| GFA of house (m2) | Min HS floor area (m2) | Min HS volume (m3) | Square units (0.6 m x 0.6 m) for trapezoidal or L-shaped HS, Table 2.2.1(c) |
|---|---|---|---|
| GFA ≤ 40 | 1.44 | 3.6 | 3 |
| 40 < GFA ≤ 45 | 1.6 | 3.6 | 3 |
| 45 < GFA ≤ 75 | 2.2 | 5.4 | 4 |
| 75 < GFA ≤ 140 | 2.8 | 7.2 | 5 |
| GFA > 140 | 3.4 | 9.0 | 6 |

- **CNS-36 Household shelter maximum area.** A household shelter's internal floor area must not exceed 4.8 m2 unless the relevant authority approves more. *For:* Every HS. *Source:* SCDF TRHS 2023, Clause 2.2.1(d), PDF page 15
- **CNS-68 Household shelter dimensions.** A household shelter needs a clear height of at least 2,400 mm and at most 3,900 mm, an internal width of at least 1,200 mm, and no floor or roof slab longer than 4,000 mm inside. Internal length and width go in 50 mm steps. *For:* Every HS. *Source:* SCDF TRHS 2023, Clauses 2.2.1(a) and 2.2.2(a), PDF pages 14 and 15
- **CNS-37 Measuring house GFA for shelter sizing.** The dwelling GFA used to pick the household shelter size is measured to the middle of the wall, while the shelter's own area and volume are net. The URA measuring cases are in the table. *For:* Every HS. *Caution:* URA's rule is written for a development's GFA. It does not say where the line falls on the wall between two dwelling units in the same block; the app should treat that wall as split at its middle only as an assumption, and say so. *Source:* URA, Development Control Handbook, Gross Floor Area, "GFA Related Matters", section "Computation to the Middle of External Walls" (last updated 6 June 2026); URA GFA handbook main page; SCDF TRHS 2023, Table 2.2.1(b) note, PDF page 14;;

| Case | Where the GFA line falls |
|---|---|
| External wall | Middle of the wall, excluding wall finishes |
| Window or door in an external wall | Middle of the window or door |
| Railings, parapets or curtain walls in place of the wall | Middle of the outermost vertical element |
| No wall | Edge of the covered area |
| Wall between GFA space and non-GFA space (for example a unit and a common car park) | Middle of the wall |
| Wall thickness changes | A 50 mm offset joins the lines |
| Party wall on the common boundary of two separate developments (exception) | The thickness that is part of the building is included |

- **CNS-38 Household shelter under a staircase.** For a household shelter under an internal staircase, only the part with clear height of at least 1,500 mm counts toward the minimum floor area, but the whole enclosed space may count toward volume. The shelter ceiling slab and the staircase waist must be at least 300 mm thick. *For:* HS under stairs (typical in landed houses). *Source:* SCDF TRHS 2023, Clause 2.10(a), (b), (c), PDF pages 71 and 72
- **CNS-39 Storey shelter location and maximum area.** A storey shelter sits in a common property area of a storey and serves the residents of the dwelling units on that storey. Its minimum internal floor area and volume depend on dwelling unit GFA and nominal occupancy (CNS-67), and its internal floor area must not exceed 32 m2. *For:* Residential blocks using storey shelters. *Caution:* Corrected in wording only; the 32 m2 figure was confirmed. TRSS 2021 is still the current edition listed on SCDF's Acts and Requirements page. *Source:* SCDF, Technical Requirements for Storey Shelters 2021 (TRSS 2021), Clause 1.1 (PDF page 14) and Clause 2.2.1(a) and (b) (PDF page 16)
- **CNS-67 Storey shelter size by occupancy.** A storey shelter needs at least 0.6 m2 of floor area and 1.8 m3 of volume for each person of total nominal occupancy (TNO). Nominal occupancy for each dwelling unit depends on its GFA, as in the table; dwelling GFA leaves out balconies open on at least two sides, following URA guidelines. *For:* Storey shelters. *Caution:* The comparison sign before "TNO" did not survive text extraction; from context it is "at least". *Source:* SCDF TRSS 2021, Table 2.2.1 "Minimum Internal SS Floor Area and Volume", PDF page 30 (printed page 17)

| Dwelling unit GFA | Nominal occupancy (persons) |
|---|---|
| Up to 45 m2 | 2 |
| Over 45 to 75 m2 | 3 |
| Over 75 to 140 m2 | 4 |
| Over 140 m2 | 5 |

- **CNS-69 Storey shelter dimensions.** A storey shelter must be rectangular or square on plan, with no internal slab longer than 10,000 mm, an internal width of at least 1,200 mm, a length to width ratio of no more than 3:1 and a clear height of at least 2,400 mm. *For:* Storey shelters. *Source:* SCDF TRSS 2021, Clauses 2.1, 2.2.1(e), (g) and 2.2.2(a), PDF page 16
- **CNS-58 Parking lot and aisle sizes.** A car parking lot must be at least 2.4 m wide by 4.8 m long (5.4 m long for parallel parking). Aisle widths depend on parking angle and traffic flow, as in the table. In a dead-end aisle the end lot is widened to 3.0 m. *For:* Car parks. *Source:* LTA, Code of Practice on Vehicle Parking Provision in Development Proposals, 2019 Edition, Clauses 2.1.1 (PDF page 14) and 2.1.2 (PDF page 19); LTA Quick Guide for Development Proposals, Issue 17, July 2025, item 1, PDF page 2;

| Parking angle | Minimum aisle width |
|---|---|
| 90° | 6.0 m (one-way, bays on one or two sides) or 6.6 m (two-way) |
| 60° | 4.8 m / 6.6 m |
| 45° | 4.2 m (one side, one-way), 4.8 m (two sides, one-way), 6.3 m (two-way) |
| 30° | 3.6 m / 4.2 m / 6.3 m |
| Parallel | 3.6 m (one-way) / 6.0 m (two-way) |

- **CNS-56 Car park headroom.** Car park headroom must be at least 2.2 m from floor level to the underside of any projection (beams, signs, sprinkler heads, light fittings). *For:* All car parks. *Source:* LTA COP on Vehicle Parking Provision 2019, Clause 2.1.5, PDF page 28; LTA Quick Guide 8, March 2022, PDF page 4;
- **CNS-40 Parking ramp gradient and ramp transitions.** A ramp that is part of a car parking aisle (parking ramp or sloping floor) should be 1:25 and must not be steeper than 1:20. LTA no longer mandates transitions at the ends of vehicle ramps, but recommends a transition 1 m to 1.5 m long at 1:20 as a general guide. *For:* Car parks with sloping parking aisles; ramp ends. *Source:* LTA COP on Vehicle Parking Provision in Development Proposals, 2019 Edition, Clause 2.1.4, PDF page 28; LTA Quick Guide for Development Proposals, Issue 17, July 2025, items 9 and 10, PDF page 7;
- **CNS-41 Single-lane car ramp width.** A single-lane car ramp or accessway needs a clear width of at least 3.6 m on a straight and 4.2 m on a curve. *For:* Car park ramps and accessways. *Source:* LTA Quick Guide 17, item 8, PDF page 6; LTA COP on Vehicle Parking Provision 2019, Clause 2.1.3, PDF page 21;
- **CNS-57 Clearway ramps and accessways.** Clearway ramps and accessways (no parking along them) should be 1:10 and must not be steeper than 1:8.3, measured on multi-lane ramps along the centre line of the inner lane. Single-lane width is 3.6 m straight and 4.2 m on curves (inside and outside lanes); multi-lane width is 3.0 m for each lane straight, and 3.6 m inside lane and 3.3 m outside lane on curves. The inside radius of a curved ramp must be at least 4.5 m. *For:* Car park ramps and accessways. *Source:* LTA COP on Vehicle Parking Provision 2019, Clause 2.1.3 and Fig 2.1.3b, PDF page 21
- **CNS-42 Mechanised parking and car lifts.** Mechanised car parking systems (fully automated, and stack and puzzle) and car lifts need at least 2.2 m clear headroom. The platform must be at least 5.4 m long by 2.4 m wide. *For:* Mechanised car parks and car lifts. *Caution:* Source changed to the LTA COP. The URA circular DC11-04 cited in the draft was not reopened; the LTA COP is the governing document. *Source:* LTA COP on Vehicle Parking Provision 2019, Tables 3.2.1 (PDF page 42) and 3.2.2 (PDF page 44), Clause 3.3.1
- **CNS-59 Heavy vehicle ramps and accessways.** Heavy vehicle ramps must not be steeper than 1:12 straight and 1:15 curved for rigid-framed vehicles, or 1:15 straight and 1:20 curved for articulated vehicles. Rigid-framed vehicles need 4.2 m headroom. Curves need an inner turning radius of 6.0 m, and accessways are 4.5 m wide one-way on a straight and 7.4 m two-way. *For:* Loading bays, lorry routes. *Source:* LTA COP on Vehicle Parking Provision 2019, Clause 2.2.1(c) to (f), PDF page 30
- **CNS-43 Headroom for articulated vehicles.** Articulated heavy vehicles (prime movers, 20 ft, 40 ft and 45 ft trailers) need headroom of at least 4.5 m on flat ground and 4.75 m on a ramp, measured from floor level to the underside of any projection. *For:* Loading bays and routes for articulated vehicles. *Source:* LTA COP on Vehicle Parking Provision 2019, Clause 2.2.1(f) and Fig 2.2.1a, PDF page 30; LTA Quick Guide 8, March 2022, PDF page 5;
- **CNS-60 Access points from the public road.** A development is normally served by one access point only. Access points must be at a safe distance, at least 30 m, from road junctions, bends, pedestrian crossings, bus stops and opposite access points, and there is no direct access from expressways, major arterials or slip roads. Landed house accesses must be at least 6 m apart or paired, and the entrance driveway must not be steeper than 1:10. *For:* Site layout and driveway design. *Source:* LTA, Code of Practice for Street Works Proposals relating to Development Works, V2.0, April 2019 Edition, Chapter 4, PDF pages 137, 138 and 140 (printed P137 to P139)
- **CNS-61 Recommended driveway width and kerb radius.** LTA recommends the driveway clear widths and kerb radii in the table. These are recommendations, not minimums. *For:* Driveway layout. *Source:* LTA Street Works COP V2.0, Table 4.1 "Recommended Width and Turning Kerb Radius", PDF pages 142 and 143

| Development | Driveway clear width | Kerb radius |
|---|---|---|
| Terrace houses, frontage under 8.0 m | 3.0 m to 4.5 m | 1.5 m to 3.0 m |
| Terrace houses, frontage 8.0 m or more | 3.0 m to 5.5 m | 1.5 m to 3.0 m |
| Condominium, flats and public housing | 11.0 m to 13.0 m with a 3.0 m island | 3.0 m to 5.0 m |
| Commercial | 6.0 m to 10.0 m | 3.0 m to 5.0 m (car) or 5.0 m to 6.0 m (lorry) |
| Fire engine access | 4.0 m |  |


Not covered (no rule was sourced for these: say so and give no figure):
- Imposed loads by use from the National Annex to SS EN 1991-1-1: sold, not public. No reachable official document tabulates them. Owner to supply from a purchased copy.
- The main text of the Code of Practice on Buildability 2022 was read only for the C-Score tables; its own B-Score table and Annex A were not re-compared with CNS-44.
- Whether 65% PBUs apply to all non-landed residential projects or only GLS sites (CNS-10). Lead from the second pass, not applied to CNS-10: Addendum No. 2 (effective 1 April 2023), replacing note (c) of the Explanatory Notes to Table 2, reads "All residential non-landed projects are required to adopt a minimum of 65% Prefabricated Bathroom Units (PBU), of which 60% shall be of the industry standard sizes". Owner to decide whether to revise CNS-10.
- PPVC module and PBU sizes, and the minimum off-site finishing percentage.
- No sourced sizes were found for beams, slabs, transfer girders, retaining walls, PPVC modules or PBUs.
- Where the GFA line falls on the wall between two dwelling units in one block (CNS-37 limit): URA's handbook does not say.
- Fire Code Clauses 4.2.2a.(4) to (7): accessway length for non-residential purpose groups.
- Typical structural grids, span ranges and member size rules of thumb: no Singapore source seen.
- Movement joint spacing and transfer structure rules: no Singapore source found.
- BCA "Modular Co-ordination" booklet: old link returns 404 and it was not looked for again in the second pass.
- Not read: the Civil Defence Shelter Act (sso.agc.gov.sg, not tried) and the Eurocode National Annexes (www.singaporestandardseshop.sg, not tried).
- Not reached: PUB's landed residential submission guideline and 3D BIM / 2D plan submission guide on info.pub.gov.sg (the proxy returned 502 on every try).
- info.corenet.gov.sg now answers, but old www.corenet.gov.sg/media links redirect to a "Page Not Found" page there, and its circulars list is loaded by script. go.gov.sg now answers (it redirects to file.go.gov.sg). www.bca.gov.sg only redirects to www1.bca.gov.sg; old www1.bca.gov.sg/docs/default-source/... links return 404.

## Mechanical, plumbing and fire protection

- **MEC-03 Height datum for Fire Code heights.** Measure height from the level of the fire engine accessway. Where there is no accessway, measure from the fire engine access road. *For:* Buildings with access from more than one ground or road level. *Source:* Fire Code 2023, Cl.6.2.1c., page FC-6.2
- **MEC-16 Fire engine access road width.** A fire engine access road has a clear width of at least 4 m. *For:* All buildings. *Source:* Fire Code 2023, Cl.4.2.1c., page FC-4.2
- **MEC-17 Fire engine accessway width and length.** The fire engine accessway width depends on habitable height and purpose group, as below. For PG II, the accessway runs along at least a quarter of the perimeter, at least 15 m long, and 2 m to 10 m from the facade. *For:* All buildings, by purpose group and habitable height. *Source:* Fire Code 2023, Tables 4.2A (PG II, last amended 1 Sep 2024), 4.2B (PG III, IV, V, VII) and 4.2C (PG VI, VIII), page FC-T4; Cl.4.2.2a.(3)(b), page FC-4.2

| Habitable height | Accessway width |
|---|---|
| 10 m or less, PG II and PG III, IV, V, VII | Not required |
| 10 m or less, PG VI and VIII (factories, warehouses) | More than 6 m |
| Over 10 m up to 50 m | More than 6 m |
| Above 50 m | More than 7 m |

- **MEC-18 Fire access openings.** Provide one fire access opening for every 20 m of fire engine accessway or part of it, spaced at most 20 m apart centre to centre. Each opening is at least 850 mm wide by 1 m high, sill not more than 1.1 m, head at least 1.8 m above floor, placed against an occupied space (not plant rooms, stores, exit stairs or lobbies). Keep the path between accessway and openings clear of plants, trees and fixtures. *For:* PG III to VIII. PG II follows the quarter-perimeter accessway rule in MEC-17. *Source:* Fire Code 2023, Cl.4.2.3d., 4.2.3e.(1) and (2), Cl.4.2.2h., page FC-4.2
- **MEC-01 Dry rising main from 10 m to 60 m.** Provide a dry rising main where habitable height is more than 10 m and not more than 60 m. Every basement also needs a dry rising main, whatever its depth. *For:* PG II to VIII buildings for the height rule; every basement except PG I. *Source:* Fire Code 2023, Cl.6.2.1a.(1) and Cl.6.2.1b., page FC-6.2
- **MEC-02 Wet rising main above 60 m.** Provide a wet rising main where habitable height is more than 60 m. Wet riser pumps go in a fire-compartmented fire pump room (rating in MEC-48) with its floor not lower than the main floor level. A podium may have a dry riser while the tower above 60 m has a wet riser. *For:* Buildings with habitable height more than 60 m. *Source:* Fire Code 2023, Cl.6.2.1a.(2), Cl.6.2.1a.(3) explanation, Cl.6.2.4f., page FC-6.2
- **MEC-10 Landing valve coverage.** Every part of every floor is within 38 m of a landing valve (30 m hose plus 8 m jet), measured along a route suitable for hose lines, including up or down a staircase. Landing valves go, in order of priority, in the fire lift lobby; a smoke-free lobby or external corridor within 5 m of the exit staircase; or the exit staircase or a protected shaft within 5 m of it. Riser bore is at least 100 mm up to 45 m riser height with one landing valve per floor, and 150 mm above 45 m. *For:* Buildings with rising mains. *Caution:* The current Fire Code uses 38 m throughout; 68 m does not appear on the page. *Source:* Fire Code 2023, Cl.6.2.2 explanation and Cl.6.2.2b. and c., page FC-6.2
- **MEC-43 Hose reels.** Provide hose reels on every storey, and on a non-habitable roof to cover M&E plant. Each reel is within 5 m of an exit door but not inside the exit staircase. Coverage is 36 m (30 m hose path plus 6 m throw); add reels where any area is beyond that. Hose is 20 or 25 mm, not over 30 m long. *For:* Every building regardless of height; small standalone buildings such as guardhouses and bin centres are exempt. *Source:* Fire Code 2023, Cl.6.2.8a.(1) and (2), 6.2.8b., 6.2.8d.(2), page FC-6.2
- **MEC-47 Wet riser water storage.** Each wet rising main is fed from a tank able to supply 27 L/s for at least 30 minutes. A break tank (not used as storage) holds at least 11.5 m3 per wet rising main. Domestic tanks must not be used as wet riser suction tanks. System flow by number of stacks is below. *For:* Buildings with wet rising mains. *Caution:* Sprinkler tank sizes are in SS CP 52 (paid) and are not covered here. *Source:* Fire Code 2023, Cl.6.2.4a. explanations and Table 6.2.4g, page FC-6.2

| Number of stacks | Non-residential | Residential |
|---|---|---|
| 1 | 38 L/s | 27 L/s |
| 2 | 57 L/s | 40.5 L/s |
| 3 | 76 L/s | 54 L/s |
| 4 or more | 95 L/s | 67.5 L/s |

- **MEC-19 Breeching inlets.** A fire engine accessway or access road must be within 18 m of the breeching inlets, and the inlets must be visible from it. Only where a breeching inlet feeds a dry private hydrant (above RL 125 m) or a fire hydrant tank must it also be on an accessway or road at least 4 m wide and within 50 m of a wet fire hydrant. *For:* Buildings with rising mains and sprinklers. *Source:* Fire Code 2023, Cl.4.3, page FC-4.3; Cl.6.2.3a., page FC-6.2; hydrant cases Cl.4.4.2b.(3)(b) and Cl.4.4.2c.(2), page FC-4.4
- **MEC-20 Fire hydrants.** Every part of a fire engine accessway or access road is within 50 m unobstructed distance of a fire hydrant, measured horizontally along the accessway. If no public hydrant qualifies, provide private hydrants. *For:* All buildings. *Source:* Fire Code 2023, Cl.4.4.1a., page FC-4.4
- **MEC-55 A landing valve on every floor.** Each rising main has a landing valve on every floor above the ground, on the first storey, on every basement, and on the roof for testing. *For:* Every rising main. Homes (purpose group II) need none on the first storey. *Caution:* Cl. 6.2.2c.(1) asks for the first storey valve only where part of that storey is more than 38 m from the breeching inlet; the explanation is wider. *Source:* SCDF Fire Code 2023, explanation to Cl. 6.2.2c
- **MEC-56 Breeching inlets on the outside wall.** The breeching inlets are on the outside wall, within 18 m of the fire engine accessway and seen from it. The pipe from the inlets to the main is as short as possible. *For:* Every building with a rising main. *Caution:* Height and number of inlets are in SS 575, not read. The 18 m is rule MEC-19. *Source:* SCDF Fire Code 2023, Cl. 6.2.3a and b, with the explanation to Cl. 6.2.3a
- **MEC-57 Which small buildings need no hose reel.** No hose reel in: single homes; one storey guard houses; bin centres; electrical substations of 22 kV or less; open-sided sheds up to 200 m2 (not factories or stores); water, rainwater and sewage pumping stations up to 300 m2; and a shop unit of up to 150 m2 on the first storey under homes, or standing alone on one storey, if it meets all the conditions of the clause. *For:* As listed. *Caution:* The shop unit has more conditions: no eating place, no flammable store, no entertainment and nobody sleeping there. The app cannot know all of them, so it keeps the reels there. *Source:* SCDF Fire Code 2023, Cl. 6.2.8a.(3)
- **MEC-58 Hose reel hose and pipe.** The hose is 20 mm or 25 mm across and not longer than 30 m. The pipe to the reels is at least 50 mm, and at least 25 mm to each reel. *For:* Every hose reel. *Caution:* Where only one reel is needed, 25 mm pipe is allowed if the flow and pressure are met (Cl. 6.2.8e). *Source:* SCDF Fire Code 2023, Cl. 6.2.8b, and the explanation to Cl. 6.2.8e
- **MEC-51 Where fire extinguishers are needed.** Put portable fire extinguishers in every building, but not in single homes (purpose group I) and not on the residential floors of flats (purpose group II). Two sorts of roof with only solar panels, and green roofs used only for maintenance, are also left out. *For:* All other buildings, every storey. *Caution:* The explanation adds that plant rooms, switch rooms and stores in a block of flats should still have suitable extinguishers. *Source:* SCDF Fire Code 2023, Cl. 6.1.2a
- **MEC-52 Nobody walks more than 15 m to an extinguisher.** Place extinguishers so that no person travels more than 15 m to reach one. *For:* Every storey that needs extinguishers (MEC-51). *Caution:* This is in the explanation, not in the clause. The clause sends type, size, number and place to SS 578, which was not read. Class B, class F and other special risks may need a shorter distance there. *Source:* SCDF Fire Code 2023, explanation to Cl. 6.1.3
- **MEC-53 Extinguishers stand on the way out and in plain sight.** Put extinguishers where they are easily seen and reached, along the normal way from a room to an exit. For a special risk, put one near the risk but not so near that a fire there would block it. *For:* Every extinguisher. *Caution:* "Beside the hose reel" is the app's way of meeting the rule, not the rule. *Source:* SCDF Fire Code 2023, explanation to Cl. 6.1.3
- **MEC-54 Extinguishers for plant on the roof.** Where the roof is not for people to use, still put extinguishers there to cover the plant and equipment. *For:* Roofs with mechanical or electrical plant. *Caution:* The distance and type are in SS 578, not read. *Source:* SCDF Fire Code 2023, Cl. 6.1.2b
- **MEC-04 Sprinklers above 24 m.** Every storey of a building with habitable height over 24 m has an automatic sprinkler system, whether or not the compartment limits are met. *For:* Buildings over 24 m habitable height, except PG I and PG II. *Source:* Fire Code 2023, Cl.6.4.1b., page FC-6.4
- **MEC-05 Sprinklers where compartment limits are exceeded.** Provide sprinklers whenever the compartment floor area or volume limits cannot be met. The limits are in MEC-42. *For:* All buildings. *Source:* Fire Code 2023, Cl.6.4.1a., page FC-6.4
- **MEC-42 Compartment size limits.** Compartment floor area, volume and storeys are limited by level as below. Beyond these, sprinklers are required (MEC-05). *For:* All buildings. *Source:* Fire Code 2023, Table 3.2A "Size limitation of building and compartment", page FC-T3

| Level | Floor area | Volume | Storeys per compartment |
|---|---|---|---|
| Below ground | 2000 m2 | 7500 m3 | One |
| Average ground level to 24 m | 4000 m2 | 15000 m3 | At most 3 |
| Above 24 m | 2000 m2 | 7500 m3 | One |

- **MEC-06 Sprinklers in basements.** All basement storeys have sprinklers regardless of compartment size. A basement that is effectively cross-ventilated can be exempted. For a residential development over a single-level basement car park, sprinklers and smoke purging can be relaxed if every condition below is met. *For:* All basements, except basements used as PG I or PG II. *Source:* Fire Code 2023, Cl.6.4.1d.(1) and (2), page FC-6.4

| Condition for the residential car park relaxation | Figure |
|---|---|
| Basement levels | One only |
| Distance from any point to an opening or void | Not more than 12 m (6 m where ventilated from one side only) |
| Opening height | At least 600 mm |
| Openings and voids in total | At least 20 percent of the basement floor area |
| Fire alarm | Automatic fire alarm fitted |

- **MEC-07 Mixed residential buildings above 24 m.** The non-residential parts need sprinklers if they are more than one storey or sit above the first storey. At any height, non-residential parts need sprinklers if they are not compartmented from the basement storeys. *For:* PG II mixed-occupancy buildings over 24 m habitable height; the basement condition applies at any height. *Source:* Fire Code 2023, Cl.6.4.1c.(1) and (2), page FC-6.4
- **MEC-08 Atria.** Sprinkler an atrium up to 18 m high. For the part of an atrium above 18 m, provide water monitors, deluge or extended-throw sprinklers. *For:* Buildings with an atrium. *Source:* Fire Code 2023, Cl.6.4.1e., page FC-6.4
- **MEC-09 Sprinkler pump room.** Sprinkler pumps go in a fire-compartmented fire pump room with its floor not lower than the main floor level. Its walls and door are rated "B": not less than the fire resistance of the elements of structure of the building where the room is. Pumps comply with SS CP 52. *For:* Sprinkler-protected buildings. *Caution:* The first draft's "CPFPRTS 2022 (2 hours)" figure was not seen in any current SCDF document. One Fire Code explanatory figure for wet risers is titled "Example of pump room in basement" and says pump rooms need "min 2-hr fire resistance rating"; it sits beside the clause that the floor must not be below the main floor level. The clause text is the rule; whether "main floor level" ever allows a basement pump room is queued for the owner. *Source:* Fire Code 2023, Cl.6.4.3b., page FC-6.4; Table 6.4A (amended 1 Mar 2023), page FC-T6, row "Fire pump room": B, B, B, B, S
- **MEC-49 Sprinkler control valve location.** Sprinkler control valves go in one of: facing an external space within 10 m travel of the FCC entrance; a fire lift lobby or smoke-free lobby; the sprinkler pump room; or a 1-hour enclosure within 10 m travel of an exit staircase entrance. A plan of the sprinkler tank room, pump room, breeching inlets and control valves is displayed in the FCC. *For:* Sprinkler-protected buildings. *Source:* Fire Code 2023, Cl.6.4.3c. and d., page FC-6.4
- **MEC-11 Fire lifts.** The number of fire lifts depends on use, height and basement depth, as below. The travel distance from the fire lift landing door to the exit staircase door is not more than 5 m (up to 10 m at the ground-level final discharge). At each storey the exit staircase is approached through a fire lift lobby, or a corridor at least 1.2 m wide connected directly to one. Where two fire lifts are needed, every part of a storey is within 60 m of a fire lift door, with sprinklers or without. An evacuation lift is needed over 24 m habitable height, and in a building open to people with disabilities: one of two fire lifts may serve as it, else one passenger lift is named for it. Exceptions below. *For:* Buildings over 24 m habitable height, or with a basement more than 9 m below average grade; not PG I. *Source:* Fire Code 2023, Cl.6.6.4b.(1) to (3), Cl.6.6.4c.(1) and (3), Cl.6.6.5a., b. and f., page FC-6.6 (marked "Updated 3 Sep 2026"); Cl.2.4.1a., page FC-2.4, for the exceptions

| Case | Fire lifts |
|---|---|
| PG II, habitable height over 24 m | At least one |
| PG II super high-rise (above 40 storeys) | At least two |
| All other buildings except PG I, habitable height over 24 m | At least two |
| All buildings except PG I, basement more than 9 m below average grade | At least two |
| Evacuation lift |  |
| Not asked for | Houses and flats of any height. At 24 m or less: hospitals and nursing homes, places exempt from barrier-free access, car parks and clubhouses of homes, a building no lift serves (Cl.6.6.5a., 2.4.1a.) |
| Opens to | A protected lobby or external corridor; up to 4 storeys none is needed (Cl.6.6.5f.) |
| Its car, where a fire lift serves as it | 1.2 x 1.4 m clear; flats over 40 storeys 1.7 x 1.5 m (Cl.6.6.5b.(2)) |

- **MEC-12 Staircase pressurisation.** Internal exit staircases without adequate natural ventilation are pressurised. *For:* Buildings over 24 m habitable height. *Source:* Fire Code 2023, Cl.7.2.1a., page FC-7.2
- **MEC-44 Smoke-stop lobby above 24 m.** Internal exit staircases without natural ventilation need a smoke-stop lobby as well as pressurisation. A mechanically ventilated lobby gets supply air of at least 10 air changes per hour in fire mode, with no exhaust duct from the lobby. *For:* Buildings over 24 m habitable height. *Caution:* Read in the Fire Code's explanatory notes to Cl.7.2.1a., not the clause text itself. Owner to decide if an explanatory note is enough for the app to flag. *Source:* Fire Code 2023, Cl.7.2.1a. explanations, page FC-7.2
- **MEC-13 Basement smoke control.** Provide an engineered smoke control system where the total floor area of all basement storeys exceeds 2000 m2, unless one of the exceptions below applies. Where all basements total not more than 2000 m2, smoke vents are enough (except PG I). Zone and reservoir limits are in the second table. *For:* Basements; also any compartment over 5000 m2, and atria relaxed under Cl.3.2.6. *Source:* Fire Code 2023, Cl.7.4.1a.(2) and (3), Cl.7.4.1b., Cl.7.4.4, Cl.7.4.5f.(2), page FC-7.4 (consolidated clause last amended 3 Mar 2025)

| Exception | Condition |
|---|---|
| (a) Basement car park compartmented from the rest of the basement | May use smoke purging instead (MEC-14), at least 9 air changes per hour |
| (b) Compartmented plant room | Not more than 250 m2, two remote doors (or one door if no point is more than 8 m from it) |
| (c) Plant room | Not more than 2000 m2, with smoke vents or smoke purging |
| (d) Compartmented staff-only service areas | With smoke vents or purging |
| (e) One ancillary office in a residential basement car park | Not more than 40 m2 |
| Limit | Figure |
| Car park smoke control zone, ductless jet fan system | Not more than 2000 m2 |
| Smoke reservoir in an engineered system, natural ventilation | Not more than 2000 m2 |
| Smoke reservoir in an engineered system, mechanical ventilation | Not more than 2600 m2 |

- **MEC-14 Basement car park smoke purging.** Provide a smoke purging system of at least 9 air changes per hour, independent of systems serving other parts of the building, started automatically by the fire alarm, with a manual start-stop at the FCC. Supply air intake is at least 5 m from any exhaust discharge; natural openings of at least 2.5 percent of the floor area can replace the supply part. The car park is also sprinklered (MEC-06; for jet fan systems, to SS CP 52). *For:* Basement car parks compartmented from the rest of the basement. *Source:* Fire Code 2023, Cl.7.4.1a.(3)(a), Cl.7.4.3a. to e., Cl.7.4.4b.(1), page FC-7.4
- **MEC-15 Fire command centre and voice communication.** Provide a one-way emergency voice communication system and a fire command centre (FCC) in the cases below. Hotels or healthcare buildings under 24 m with accessible floor area not over 5000 m2 and occupant load not over 1000 use an ordinary public address system and need no FCC. In PG II mixed-use buildings the residential part, if compartmented, needs neither. See also MEC-40 and MEC-41. *For:* PG III to VIII buildings and mixed-use buildings, as below. *Source:* Fire Code 2023, Cl.8.2.1a. to d., page FC-8.2

| Case | Voice communication and FCC |
|---|---|
| PG III to VIII over 24 m habitable height | Required |
| PG III to VIII with accessible floor area (AFA) over 5000 m2 or occupant load over 1000 (car parks excluded; not schools up to junior college) | Required |
| Mixed-use buildings where the non-residential use is over 24 m | Required |

- **MEC-40 Fire command centre location, size and rating.** The FCC is on the same level as the fire engine accessway or access road. The travel distance from the FCC door to the fire lift lobby door at the designated storey is not more than 5 m; with no fire lift lobby, the FCC is near the accessway and within 5 m travel of a protected stair serving all storeys. Free working space at least 6 m2 (not counting door swing), minimum clear width 2 m, walls and door 2-hour. Its ACMV has independent ductwork and secondary power, and only listed equipment may share the room. *For:* Every building that needs an FCC (MEC-15, MEC-41). *Source:* Fire Code 2023, Cl.8.2.4b. to f. (location clause amended 1 Mar 2023), page FC-8.2; Table 6.4A, page FC-T6
- **MEC-41 Other fire command centre triggers.** A building needs an FCC if it needs a fire lift, an emergency voice communication system, or an engineered smoke control system. This catches, for example, a non-residential building with a basement over 2000 m2 (MEC-13) or deeper than 9 m (MEC-11). *For:* Any building except PG I and PG II (PG II with up to two car-park-only basements). *Source:* Fire Code 2023, Cl.8.2.4a., page FC-8.2
- **MEC-48 Plant room fire ratings.** In a sprinkler-protected building, plant room walls and doors are rated as below. "B" means not less than the elements of structure where the room sits. In a non-sprinklered building most of these rise to 2 hr walls and 2 hr door. Stacked AHU rooms need a compartment floor at every level. *For:* All buildings with these rooms. *Caution:* The input gave no quote under this rule. The two quotes above are the Table 6.4A wording the input records under MEC-09 and MEC-40. *Source:* Fire Code 2023, Table 6.4A "Compartmentation requirements for special purpose rooms in buildings" (amended 1 Mar 2023), page FC-T6; Cl.6.4.4a. and b., page FC-6.4

| Room (sprinkler-protected building) | Walls | Door |
|---|---|---|
| Fire pump room; sprinkler or wet riser tank room | B | B |
| Electric lift motor room | 2 hr | 2 hr |
| Electrical room | 2 hr | 2 hr |
| Battery room | 2 hr | 2 hr |
| Generator room, transformer room, A/C plant room, boiler room, oil tank room, essential fan room | 1 hr | 1 hr |
| Kitchen | 1 hr | Half hour |
| Fire command centre | 2 hr | 2 hr |
| AHU room, store | No specific rating | No specific rating |

- **MEC-29 Cooling tower setback.** Every edge of a cooling tower is at least 5 m from the items below, measured from the nearest edge or structure of the tower: base, basin or sump, packing or infill, the fan exhaust outlet, and any exhaust extension hood. Doors into the 5 m zone are restricted to trained maintenance staff and signed. Each tower has a drift eliminator with drift loss not over 0.01 percent (0.002 percent recommended). *For:* All buildings with cooling towers. *Caution:* The NEA clarification circular the first draft cited (CORENET media link) was not opened; the Code itself now carries the rule. *Source:* COPEH 2025, Section 4, Cl.4.2.1(a) to (d), PDF pages 23 and 24 (printed 17 and 18); Appendix 4 "Illustration of setback measurement of a cooling tower and acceptable structural measures", PDF pages 45 to 48 (printed 39 to 42)

| Keep at least 5 m from |  |
|---|---|
| Areas open to people other than trained maintenance staff | Occupied spaces, trafficable areas |
| Building facades with openings into such areas | Including openable windows |
| Outdoor air supply inlets |  |
| Exhaust outlets or vents that could carry nutrients for Legionella | Including kitchen exhaust outlets |
| Development boundary |  |
| Acceptable ways to keep people out of the 5 m zone |
| A wall or fence at least 1.8 m high, placed at least 5 m from the tower |
| Raising the tower so its base is 6.8 m up (5 m plus 1.8 m) |
| A non-porous wall with a non-porous canopy reaching 5 m from the tower |
| A non-porous wall whose top edge is at least 5 m from the tower (no door in it) |

- **MEC-30 Kitchen exhaust discharge and separation.** Kitchen exhaust fumes discharge above the roof. Where that is not practical, the discharge point may be elsewhere outdoors but must not face adjacent buildings (separation measured horizontally from the nearest edge of the outlet to the facade it faces). Exhaust outlets need aesthetic screening from neighbours and the public, especially near homes, and are more than 5 m from all edges or structures of cooling towers. Fumes from the cooking range are extracted and treated by an air cleaning system before discharge. *For:* Food shops. *Caution:* Cl.3.4 points to SS 553 (paid) for kitchen ventilation rates and to the Fire Code for yearly duct cleaning. *Source:* COPEH 2025, Section 3 "Ventilation, ducting and kitchen exhaust systems for food shop", Cl.3.2(a) to (c) and Cl.3.3(a) and (b), PDF pages 21 and 22 (printed 15 and 16); Appendix 3, PDF page 44 (printed 38)
- **MEC-50 Public toilet ventilation.** Public toilets should be mechanically ventilated; where mechanical, at least 20 air changes per hour. Natural ventilation only if it removes odours effectively, through openable windows or openings totalling at least 5 percent of the toilet floor area. Enclosed service ducts connect to the mechanical ventilation, and exhaust goes directly outdoors without nuisance to neighbours. NEA encourages the same for toilets not open to the public (for example condominiums). *For:* Public toilets: toilets the general public can use freely, in malls and floors of commercial buildings with shops, supermarkets and markets, eating places, halls and cinemas, parks, bus interchanges, petrol stations, MRT stations, stadiums and public pools. *Caution:* Kitchen, car park and other ventilation rates remain in SS 553 (paid) and are not covered here. *Source:* COPEH 2025, Cl.2.2.1 (definition), PDF page 16 (printed 10), and Cl.2.6(a) and (b), PDF page 20 (printed 14)
- **MEC-46 Domestic water supply mode and storage.** The supply mode depends on the height of the highest fitting above mean sea level (AMSL), as below. High-level tanks hold one day's water requirement and are compartmented for cleaning. A low-level tank holds at least one fifth of daily demand where its inlet is 25 m to 30 m AMSL, and one third above 30 m; its inlet must not exceed 37 m AMSL. *For:* All buildings on PUB water supply. *Caution:* Per-person demand figures are on a PUB web page that was not opened. *Source:* PUB Handbook on Application for Water Supply (2022), Cl.2.2.1 to 2.2.3, PDF pages 6 to 7 (printed 2 to 3)

| Highest fitting above mean sea level | Supply mode |
|---|---|
| Up to 25 m | Direct supply from PUB mains |
| Above 25 m up to 37 m (tank inlet) | High-level storage tank |
| Above 37 m | Low-level transfer tank with duplicate pumps to a high-level tank |

- **MEC-45 Building near public sewers.** No structure goes over or across a sewer or manhole without PUB approval. Structures, including footings and overhangs, keep back from the sewer centreline by the distances below. No manhole goes inside a building or under a structure. Other utilities keep 1 m clear of sewers. *For:* Sites with a public sewer. *Source:* PUB Code of Practice on Sewerage and Sanitary Works, 3rd Edition, Mar 2025, Cl.1.2.4a., b. (Table 1), d., Cl.1.2.5a., PDF page 11 (printed page 3)

| Sewer | Setback from sewer centreline |
|---|---|
| Up to 600 mm diameter, depth up to 3 m | 1.0 m |
| Up to 600 mm diameter, depth over 3 m to 5 m | 1.5 m |
| Up to 600 mm diameter, depth over 5 m | 2.0 m |
| 600 to 1500 mm diameter | 0.5D + 2.5 m |
| 1500 to 2500 mm diameter | 0.5D + 3 m |
| Over 2500 mm diameter | 0.5D + 4 m |
| DTSS | 0.5D + 6 m |

- **MEC-31 Grease traps.** Fit grease traps (PUB may waive where there is no dine-in). Only culinary water from the kitchen goes to the trap; toilet water must not. Size by "nominal size" to BS EN 1825, or use a PUB standard circular trap, treated as NS 4. Owners need NEA and PUB approval before installing, and the trap is sited where it can be reached for cleaning. PUB recommends cleaning the trap at least once every 2 weeks and flushing the private sewer at least once every 6 months. *For:* All food shops and food processing establishments. *Caution:* The cleaning and flushing frequencies are PUB's "Recommended Frequency", not requirements. *Source:* PUB Code of Practice on Sewerage and Sanitary Works, 3rd Edition, Mar 2025, Cl.4.2.2a. to d., PDF page 26; PUB Grease Trap page (last updated 2025)
- **MEC-24 Refuse chutes.** Provide refuse chutes, so occupants need not take refuse into lifts or down the stairs. Put a recyclables chute next to every refuse chute. *For:* Residential buildings, and buildings with a residential component, taller than four storeys. *Caution:* The first draft said "residential buildings" only; the Code also covers mixed-use buildings with a residential component. The first draft cited COPEH 2024; the current edition is the 2025 (17th) edition. *Source:* COPEH 2025, Cl.1.3, PDF page 7 (printed 1); Cl.6.4(a), PDF page 33 (printed 27)
- **MEC-25 Refuse chute size and chamber.** A refuse chute is reinforced concrete with a cross-section of at least 0.3 m2, runs up to and ends at the roof, and is vented at the top. A chamber at the bottom holds one bin with at least one day's refuse; the details are below. *For:* Every refuse chute (see MEC-24). *Caution:* The Code gives no diameter; the size rule is the 0.3 m2 cross-section only. The first draft also lacked the reinforced concrete, top vent and chamber requirements. *Source:* COPEH 2025, Cl.1.3(a) to (c) and Cl.1.4(a) to (e), PDF pages 7 and 8 (printed 1 and 2)

| Item | Requirement |
|---|---|
| Chute | Reinforced concrete, cross-section at least 0.3 m2, running up to and ending at the roof |
| Top vents | At least two openings of at least 0.1 m2 each; at least 2.1 m above roof level where the roof is a terrace or garden |
| Chamber bin | One SS EN-840 wheeled bin of at most 660 litres, holding at least one day's refuse of the premises it serves |
| Daily refuse output on one chute | Not more than 1,980 litres |
| Chamber floor | Recessed at least 100 mm below the apron |
| Gap from chute end to bin top | At most 200 mm |
| Flap door | Airtight, non-corrosive |

- **MEC-26 Bin centre.** A development not using a refuse room system has a bin point or a bin centre within the premises; a bin centre is required where refuse output exceeds 1,000 litres a day. Storage (bin centre or bin point plus all chute chambers) holds at least two days' refuse output. Refuse output figures and bin centre requirements are below. *For:* All developments. *Caution:* The input gives the retail (30) and restaurant or food shop (200) refuse figures without a unit; they follow the office figure of 15 litres per 100 m2 GFA, but the unit is not stated for them. Check Cl.1.2 before relying on them. *Source:* COPEH 2025, Cl.1.2(a), PDF page 7 (printed 1); Cl.1.4(f) and Cl.1.6(a) to (j), PDF pages 8 to 11 (printed 2 to 5); Appendix 1A (typical bin centre layout), PDF page 36; refuse room alternative Cl.1.5

| Use (examples of refuse output) | Refuse output |
|---|---|
| Residential | 20 litres per dwelling a day |
| Office | 15 litres per 100 m2 GFA |
| Retail | 30 |
| Restaurant or food shop | 200 |
| Case | Requirement |
| Below 4,000 litres a day | SS EN-840 wheeled bins |
| 4,000 litres a day or more | Enclosed roll-on roll-off (RORO) compactor, dust screw compactor or rotary drum; roller shutter opening 4 m clear width by 5 m clear height; 5 m clear height in front; setback at least 13 m for the refuse vehicle; swept path with 9 m minimum turning radius; floor level with the access road |
| Every bin centre | 1 m clear walkway around all items; walls lined with smooth impervious material; floor graded to a gully connected to the sewer; roof with no gutters; entrance and vents facing away from homes nearby |
| Refuse room alternative | Holds the full two days' output itself; 13 m level setback; 9 m turning radius; roller shutter 3.4 m wide by 4 m high |

- **MEC-27 Refuse vehicle access.** Bins are transferred and refuse trucks collect only from within the premises. Provide at least 4 m clear height at the development's ingress and egress for the refuse vehicle. Where a RORO compactor or other haulage system is used, provide 5 m clear height in front of the bin centre. *For:* All developments. *Source:* COPEH 2025, Cl.1.6 (opening paragraph) and Cl.1.6(j)(ii), PDF pages 9 and 10 (printed 3 and 4)
- **MEC-28 Pneumatic waste conveyance.** Provide a pneumatic waste conveyance system (PWCS) designed to SS 642. Its exhaust air discharge is as high as possible and pointed away from homes and shops, and its bin centre meets the bin centre rules (MEC-26) and holds at least two days' refuse. Inside gazetted district PWCS (DPWCS) areas, refuse and recyclables chutes connect to the DPWCS, with temporary storage for at least 15 percent of daily output, plus a bin point of at least 3 m x 2 m for bulky refuse. *For:* All new strata-titled properties with 500 or more residential dwelling units, with development applications to URA from 1 April 2018. DPWCS part: residential, office, hotel and civic buildings taller than four storeys in gazetted DPWCS areas. *Caution:* SS 642 is a paid standard and was not read. The DPWCS part was added in the second check. *Source:* COPEH 2025, Cl.1.7 and Cl.1.7.1(a) and (d), PDF pages 11 and 12 (printed 5 and 6)
- **MEC-21 LPG cylinders outdoors.** LPG cylinder installations go outdoors at ground level. Indoors they are allowed only in a compartment meeting every condition below. Inside a home, at most 30 kg (2 x 15 kg). *For:* Commercial and industrial buildings; homes for the 30 kg limit. *Source:* Fire Code 2023, Cl.10.1.1b. and c., Cl.10.1.4, page FC-10.1

| Indoor LPG compartment | Requirement |
|---|---|
| Location | Separate ground-floor compartment with at least one external wall |
| Access | No access into the building |
| Walls to the building | 2-hour masonry |
| Manifold | Single manifold |
| Quantity | At most 400 kg and 8 cylinders (200 kg if not sprinklered) |
| Door sill | 250 mm |

- **MEC-22 LPG cylinder quantities and spacing.** Outdoor LPG cylinders keep the distances below, and manifolds and cabinets are limited by use as below. *For:* Outdoor LPG cylinder installations. *Caution:* The 10 x 50 kg cabinet applies to industrial use only; eating outlets are 6 x 50 kg per cabinet. The licence statement was not checked (gobusiness.gov.sg not opened); SCDF does state that P&FM storage is licensed under the Fire Safety (P&FM) Regulations 2020. *Source:* Fire Code 2023, Cl.10.1.3a.(2) to (9), Cl.10.1.3c.(6), Cl.10.1.3d.(1) and (2), page FC-10.1

| Item | Requirement |
|---|---|
| From any fire hydrant | At least 10 m |
| From any boundary and any fire engine accessway | At least 3 m |
| From a vehicle parking lot | 3 m |
| From building openings | 1.5 m, or a 2-hour wall 1.8 m high |
| Between two separate manifold systems | At least 3 m (halved with a 2-hour wall) |
| Eating outlets | Up to 600 kg per manifold; at most two steel cabinets of 6 x 50 kg each; at most two manifolds per building |
| Industrial | Over 600 kg up to 1000 kg per manifold; cabinets of at most 10 x 50 kg |

- **MEC-34 Environmental sustainability threshold.** New buildings, additions that add 5000 m2 GFA or more, and major retrofitting of buildings of 5000 m2 GFA or more must meet the Building Control (Environmental Sustainability) Regulations 2008, now including the (Amendment) Regulations 2025. The code edition depends on the date of first URA planning submission, as below. *For:* New buildings, additions of 5000 m2 GFA or more, major retrofitting of buildings of 5000 m2 GFA or more. *Caution:* Other Edition 4.1 changes in the base requirements: the reference list adds TR 102 (passive displacement cooling) and TR 141 (hybrid cooling); lighting for common areas and interior spaces moves from "at least 40% more energy efficient" to "at least 10% more energy efficient" than the SS 530 lighting power budget (Table 4.1(a) RB02-2, page 10; Table 4.1(b) NRB03-2(b), page 15), outside this file's scope; VRF instrumentation (NRB04-2, page 16) is now triggered by "total installed cooling capacity is 500 RT or more" instead of an aggregate conditioned floor area of 2000 m2 or more. ES Code 4.1 · https://file.go.gov.sg/es-code-ed4-1.pdf *Source:* BCA, "Regulatory Requirements for New Buildings and Existing Buildings undergoing Major Additions and Alterations"

| First URA planning submission | Code that applies |
|---|---|
| 1 Dec 2021 to 31 May 2027 | Code for Environmental Sustainability of Buildings, Edition 4.0 (Sep 2021) |
| From 1 Jun 2027 | Code for Environmental Sustainability of Buildings, Edition 4.1 (Dec 2026) |

- **MEC-35 ETTV for non-residential buildings.** The building envelope has an ETTV of not more than 45 W/m2, or meets the deemed-to-satisfy table of window-to-wall ratio (WWR) against glass shading coefficient (SC): for example WWR below 0.20 with SC up to 0.51; WWR 0.40 to 0.50 with SC up to 0.22. *For:* Non-residential buildings with an aggregate air-conditioned area of more than 500 m2. *Caution:* Edition 4.1 (applies to projects from 1 Jun 2027): the ETTV limit stays 45 W/m2 and the WWR/SC deemed-to-satisfy table is unchanged. The one change: underground building structures and facilities are now excluded. ES Code 4.1, Table 4.1(b) NRB01-1, page 11 · https://file.go.gov.sg/es-code-ed4-1.pdf. Quote: "Buildings with an aggregate air-conditioning area of more than 500 m2, except for underground building structures or facilities." *Source:* Code for Environmental Sustainability of Buildings, Edition 4.0, Sep 2021, Table 4.1(b), NRB01-1(a) and (b), PDF page 11 (printed page 7); repeated in NRB01-1 guidance, PDF page 66
- **MEC-37 RETV for residential buildings.** The residential envelope has an RETV of not more than 22 W/m2, or meets the deemed-to-satisfy table: for example WWR below 0.30 with glass SC up to 0.67; WWR 0.45 to 0.50 with SC up to 0.43. For several blocks, the weighted average meets 22 W/m2 and each block should stay below 25 W/m2. 20 W/m2 earns an enhanced-envelope credit only. *For:* Residential buildings. *Caution:* Edition 4.1 (applies from 1 Jun 2027): no change. RETV not more than 22 W/m2 and the same WWR/SC table (WWR below 0.30, SC up to 0.67, down to WWR 0.45 to 0.50, SC up to 0.43). ES Code 4.1, Table 4.1(a) RB01-1, page 9 · https://file.go.gov.sg/es-code-ed4-1.pdf. Quote: "Residential Envelope Transmittance Value (RETV) of not more than 22 W/m2". The 20 W/m2 enhanced-envelope credit is also kept (RBE01-1(a), page 20). *Source:* Code for Environmental Sustainability of Buildings, Edition 4.0, Sep 2021, Table 4.1(a) RB01-1, PDF page 9 (printed 5); guidance RB01-1, PDF page 34
- **MEC-38 Roof thermal limits, non-residential.** A roof with skylights has an RTTV of not more than 50 W/m2. A roof without skylights keeps its average U-value within the limits below. *For:* Non-residential buildings. *Caution:* Edition 4.1 (applies from 1 Jun 2027): limits unchanged (RTTV 50 W/m2; U-values 0.5, 0.8, 1.2). What changes is the split: RTTV now applies only to skylit roofs of buildings with more than 500 m2 air-conditioned area, and every other roof (including skylit roofs of smaller buildings) uses the U-value limits. ES Code 4.1, Table 4.1(b) NRB01-2(a) and (b), page 11 · https://file.go.gov.sg/es-code-ed4-1.pdf. Quotes: "Roofs with skylights for building with an aggregate air-conditioned area of more than 500 m² is to be designed with Roof Thermal Transfer Value (RTTV) of not more than 50 W/m2"; "For all roofs not requiring RTTV computation, the average thermal transmittance (U-Value) of roof shall not exceed the prescribed limits". Edition 4.0 said "For roof without skylights". *Source:* ES Code Edition 4.0, Table 4.1(b) NRB01-2(a) and (b), PDF page 11

| Roof weight group | Average U-value, not more than |
|---|---|
| Light, under 50 kg/m2 | 0.5 W/m2K |
| Medium, 50 to 230 kg/m2 | 0.8 W/m2K |
| Heavy, over 230 kg/m2 | 1.2 W/m2K |

- **MEC-39 Roof thermal limits, residential.** The roof keeps its average U-value within the limits below, using the same weight groups as MEC-38. *For:* Residential buildings. *Caution:* Edition 4.1 (applies from 1 Jun 2027): no change. Light under 50 kg/m2: 0.8; medium 50 to 230: 1.1; heavy over 230: 1.5 W/m2K. ES Code 4.1, Table 4.1(a) RB01-2, page 9 · https://file.go.gov.sg/es-code-ed4-1.pdf *Source:* ES Code Edition 4.0, Table 4.1(a) RB01-2, PDF page 9

| Roof weight group | Average U-value, not more than |
|---|---|
| Light | 0.8 W/m2K |
| Medium | 1.1 W/m2K |
| Heavy | 1.5 W/m2K |

- **MEC-36 Air-conditioning plant efficiency.** Air-conditioning plant meets the efficiency limits below. It does not change the layout. *For:* Non-residential buildings with an aggregate air-conditioned area over 500 m2 (mandatory); residential buildings for the residential rows. *Caution:* Edition 4.1 (applies to projects from 1 Jun 2027): the non-residential plant figures are unchanged: 0.85 kW/RT (new) and 0.9 kW/RT (major retrofit) total system efficiency, 0.63 kW/RT water-side for new commercial buildings, air-side 0.25 kW/RT, air-cooled 1.0 kW/RT, unitary 0.78 kW/RT (ES Code 4.1, Table 4.1(b) NRB03-2(a), pages 13 and 14). The residential split and VRF requirement now states efficiency figures as well as tick ratings: single or multi-split "Weighted COP ≥ 5.50 (for inverter AC units)" or "COP100% ≥ 5.50 (for other AC units)", "5-tick rated or equivalent"; VRF "5.25 ≤ IEER < 5.70", "3-tick rated or equivalent"; centralised cooling still 0.67 kW/RT (Table 4.1(a) RB02-1, page 10). So from June 2027 a non-labelled unit can comply by meeting the COP or IEER figure. · https://file.go.gov.sg/es-code-ed4-1.pdf *Source:* Code for Environmental Sustainability of Buildings, Edition 4.0, Sep 2021, Table 4.1(b) NRB03-2(a), PDF pages 13 to 14 (printed 9 to 10); Table 4.1(a) RB02-1, PDF page 10

| System | Limit |
|---|---|
| Water-cooled building cooling system, total system efficiency (chiller plant plus air distribution), new buildings | Not more than 0.85 kW/RT |
| Water-cooled building cooling system, total system efficiency, major retrofits | 0.9 kW/RT |
| Water-side component, new commercial buildings | Not more than 0.63 kW/RT |
| Air-cooled systems, total | 1.0 kW/RT |
| Unitary condensing units | 0.78 kW/RT |
| Air-cooled chilled water plants | Only for existing buildings with peak load not over 500 RT |
| Residential split units | 5-tick |
| Residential VRF | 3-tick |
| Residential centralised cooling | 0.67 kW/RT |


Not covered (no rule was sourced for these: say so and give no figure):
- Type, size and rating of a fire extinguisher, and a shorter distance for special risks: SS 578 (paid, not read).
- Height of a landing valve, a hose reel and a breeching inlet, and the number of inlets: SS 575 (paid, not read). The heights the app draws are starting values.
- No sourced size (generic boxes, sized by the engineer): sprinkler tank room, domestic water tank and pump room, AHU room, chiller plant room, bin centre below 4,000 litres a day (sized for two days' refuse, MEC-26), gas meter room, PWCS inlet and collection station, grease trap. The current app library has "Riser 600 x 600" (lib.js).
- SS 553 outdoor air rates, kitchen exhaust rates, car park ventilation; SS 553 and SS 554 indoor conditions. Paid standards, no reachable official document quotes them (ES Code 4.1 and COPEH 2025 refer to SS 553 without figures).
- Kitchen exhaust 20 m from buildings with immuno-compromised occupants (old draft MEC-30): not in COPEH 2025; the NEA clarification circular it came from was not found. Owner decision whether to drop it.
- Green Mark 2021 energy targets.
- Sprinkler tank capacities (SS CP 52, paid).
- Lift provision for accessibility (Code on Accessibility in the Built Environment 2025), SS 550 lift sizes. Not checked.
- Domestic water demand per person or per unit (PUB web page referred to in the Handbook, not opened).
- Gas meter room and SS 608:2024 start date (SS 608 paid; elise.ema.gov.sg refused; www.ema.gov.sg serves only a bot-check page).
- AHU and chiller plant room sizes: no public Singapore source expected.
- Hosts still blocked or unhelpful: elise.ema.gov.sg refused by the proxy (HTTP 403) and www.ema.gov.sg returns a bot-check page with no content (MEC-23); www.singaporestandardseshop.sg holds SS 553, SS 554, SS 636, SS 608, SS 642, SS CP 52 and SS 575 (paid); www.jtc.gov.sg not tried (MEC-33 annex); info.corenet.gov.sg answers, but the old www.corenet.gov.sg/media links that redirect there return "Page Not Found" (SS 636 amendment circular, NEA cooling tower and kitchen exhaust clarification). isomer-mewrzerowaste-prod.netlify.com was not tried and is no longer needed (MEC-28 settled from COPEH 2025).

## Electrical, telecom and security

- **ELE-01 Substation needed above 280 kVA.** If the development's load exceeds 280 kVA (400 A), the owner must provide a substation for SP to install its equipment. At or below 280 kVA a direct low-tension connection is available, but only if SP's local network has capacity; if not, a substation is needed anyway. The same 280 kVA figure is also an EV charging trigger (ELE-16). *For:* All developments taking supply from SP. *Source:* SP Group, "How to Apply For Electricity Connection", Nov 2026, para 1.4.2 and para 1.4.1, page 3
- **ELE-06 Licence needed above 45 kVA (non-domestic).** An EMA electrical installation licence is needed to use or operate any installation in a hazardous trade (any load), any non-domestic installation with approved load over 45 kVA (equal to 63 A three-phase at 400 V), and any non-domestic supply installation regardless of load. Installations used only for domestic purposes are exempt. *For:* Non-domestic installations, hazardous trades and non-domestic supply installations. *Caution:* The handbook is dated January 2010. It is the copy EMA links today, but its fees and procedures may be dated; the 45 kVA threshold matches SP's handbook heading "Domestic Premises and Load Requirement not exceeding 45kVA" (SP handbook para 1.5, page 3). *Source:* EMA, "Handbook for Application of Electrical Installation Licence", January 2010 (the copy on EMA's site), para 5.1, page 4; footnote 4; para 5.2
- **ELE-02 Owner builds the substation and agrees the site with SP first.** Where a substation is needed, the customer provides the site and builds the substation at its own cost. Before building it, the customer's Licensed Electrical Worker (LEW) submits the substation site and layout plans to SP for vetting and SP returns endorsed plans; SP's supply agreement follows endorsement. The customer may choose a dedicated or non-dedicated substation (non-dedicated is assumed unless stated at application). *For:* Developments that need a substation (ELE-01). *Source:* SP Group, "How to Apply For Electricity Connection", Nov 2026, para 2.9.1 and 2.9.2, page 10; Appendix 10, page 57; para 2.5.2, page 8
- **ELE-03 Substation needs vehicle access from the main road.** Site the substation inconspicuously, away from the main entrance and major public roads, but with continuous, unobstructed vehicle access to it and its lead-in pipes at all times, and 24/7 access for SP staff and vehicles. Show the vehicle access from the main road on the plans, keep parking lots clear of the access, and put the substation on flood-free ground above PUB's minimum platform level. Driveway and delivery area: *For:* Developments that need a substation (ELE-01). *Source:* SP Group, "How to Apply For Electricity Connection", Nov 2026, para 2.9.3 and 2.9.4, page 11; Appendix 14 (Checklist for Substation Building Plan Submission), item 7, page 73; Appendix 15 ("Substation Salient Layout Requirements to be Incorporated in the Architectural Plans"), page 74

| Item | Requirement |
|---|---|
| Driveway width | at least 4.0 m, paved (grasscrete not accepted) |
| Driveway loading | 40-tonne laden vehicles, for 22 kV and 6.6 kV substations |
| Clear headroom along the whole route | 4.5 m |
| Headroom at the delivery area in front of a 1½-storey substation's switch room | 5.5 m |
| Gradient at the delivery area in front of the switch room | not steeper than 1:15 |

- **ELE-05 Substation room size depends on load and SP drawing type.** SP gives these room sizes as a guide; SP fixes the substation type for each application. The substation may form part of the main building if layout and access suit. Room sizes, length x width x height (m): *For:* Developments that need a substation (ELE-01). *Caution:* Appendix 9 gives switchroom height 5.6 m; Appendix 15 gives clear headroom at least 3.1 m. The handbook does not say how the two relate (for example whether 5.6 m includes the cable chamber); ask the user's electrical engineer. *Source:* SP Group, "How to Apply For Electricity Connection", Nov 2026, Appendix 9 "Types and Layout of Substation", page 56; Appendix 15, pages 75 and 76

| Load requirement | Primary distribution voltage | Room size (L x W x H, m) |
|---|---|---|
| Up to 1,000 kVA at 400/230 V | 22 kV | Switchroom 6.0 x 5.7 x 5.6; transformer room 4.0 x 4.5 x 3.6 |
| Up to 2,000 kVA at 400/230 V | 22 kV | Switchroom 7.0 x 6.7 x 5.6; transformer room 6.7 x 4.5 x 3.6 |
| Up to 4,250 kW at 22 kV | 22 kV | Switchroom 6.0 x 6.2 x 5.6 |
| Up to 12,750 kW at 22 kV | 22 kV | Switchroom 9.3 x 6.2 x 5.6 |
| Item | Requirement |
| Switch room and transformer room clear headroom | at least 3.1 m, no free-standing column |
| Switch room floor loading | 1,600 kg/m2 |
| Switch room door | 2.9 m high x 1.8 m wide |
| Transformer room door | 2.7 m x 2.7 m for each transformer |
| Transformer plinth | 6 tonnes dead load each |
| Cable chamber below the switch room | at least 2 m floor-to-floor |

- **ELE-04 Consumer LV switchroom next to the SP substation, same level.** For new customers in the Central Business District (from 1 Oct 2020) taking supply through their own intake substation and LT switchroom, and for buildings housing critical infrastructure, put the consumer LT switchroom on the same level as, and next to, the SP substation, so SP can bring in a 1 MVA mobile generator during a local outage. For everyone else the switchroom may go elsewhere, but if it does not abut SP's switchroom or is on a different level from the substation, the customer must supply, install and maintain the service cable. Requirements for the mandatory cases: *For:* Mandatory for new CBD customers (from 1 Oct 2020) with their own intake substation and LT switchroom, and for buildings housing critical infrastructure (physical or info-comm). Other customers may opt in. For all others it decides who supplies the service cable. *Source:* SP Group, "How to Apply For Electricity Connection", Nov 2026, para 5.1.4.2 and 5.1.4.4(a) to (c), page 30; 5.1.4.4(d), page 31; para 2.10.1, page 11

| Item | Requirement |
|---|---|
| Consumer LT switchroom | same level as, and next to, the SP substation |
| Access road | 4 m wide, 4.5 m headroom, 13 m turning radius, able to carry 35 tonnes |
| Mobile generator parking space | at least 14 m x 3.7 m x 4.5 m high, within 20 m of the switchroom, at no more than 1:15 gradient |

- **ELE-08 Fire separation of generator, switch and other plant rooms.** Separate special purpose rooms with at least the wall and door fire ratings below, which depend on whether the building is sprinklered. "B" means not less than the fire resistance of the elements of structure of the building. *For:* All buildings with these rooms. *Source:* SCDF Fire Code 2023, Table 6.4A "Compartmentation requirements for special purpose rooms in buildings" (revised 1 Mar 2023)

| Room | Non-sprinklered building: wall / door | Sprinklered building: wall / door | Sprinkler in room |
|---|---|---|---|
| Generator room | 2 hr / 2 hr | 1 hr / 1 hr | required |
| Transformer room | 2 hr / 2 hr | 1 hr / 1 hr | required |
| Low voltage switch room | B / B | B / B | exempt if fire alarm to SS 645 |
| High voltage switch room | B / B | B / B | exempt if fire alarm to SS 645 |
| Electrical room | 2 hr / 2 hr | 2 hr / 2 hr | exempt if fire alarm to SS 645 |
| Battery room | 2 hr / 2 hr | 2 hr / 2 hr | required (water mist allowed) |
| Fire Command Centre | 2 hr / 2 hr | 2 hr / 2 hr | required |
| Telecom / MDF / non-essential equipment room | none / none | B / B | exempt if fire alarm to SS 645 |

- **ELE-07 Emergency generator and fire-resistant cables.** Where an emergency generator is the secondary power source, it must comply with SS 535. Power cables to equipment that must run during a fire must be fire resistant to SS 299. The mechanical ventilation that supplies air to an emergency generator (or engine-driven fire pump) must have a secondary power supply. *For:* Buildings with an emergency generator or equipment that must run during a fire. *Source:* SCDF Fire Code 2023, Clause 5.2.4a, Clause 5.2.2, Clause 5.2.1h
- **ELE-09 Emergency lighting on escape routes.** Exits of all buildings except Purpose Group I need artificial exit lighting. Minimum illuminance, luminaire spacing and the duration of the secondary power supply follow SS 563; the Fire Code does not set the figures itself. *For:* All buildings except Purpose Group I. *Source:* SCDF Fire Code 2023, Clause 8.1.1a, 8.1.1b, 8.1.5b
- **ELE-10 Escape-route emergency lighting: 0.5 lux for 1 hour.** Horizontal illuminance on the centre line of any escape route is at least 0.5 lux at floor level, for at least 1 hour. The same 0.5 lux for 1 hour applies to corridors and lobbies, including smoke-stop and common lobbies. *For:* All buildings that need exit lighting (ELE-09). *Caution:* The SS 563 edition is not named on the page. The SS 563 text is on the Singapore Standards shop (blocked). *Source:* SCDF Fire Code 2023, explanatory note to Clause 8.1.1b; explanatory note to Clause 8.1.2; Clause 8.1.5 note 2
- **ELE-30 Changeover times for exit and emergency lighting.** Exit lighting must come on within 1 second of normal supply failing. Emergency lighting for firefighting facilities must come on within 15 seconds. Position the lights so that the failure of any single lighting unit does not leave an area in darkness. *For:* All buildings that need exit lighting (ELE-09). *Source:* SCDF Fire Code 2023, Clause 8.1.1c; Clause 8.1.4c; rationale to 8.1.1
- **ELE-11 Exit and directional signs follow SS 563.** The legends, dimensions, design and installation of electrically powered exit and directional signs must comply with SS 563. Graphic or text format is allowed. *For:* All buildings with electrically powered exit and directional signs. *Source:* SCDF Fire Code 2023, Clause 8.1.7e(1)
- **ELE-32 Exit sign mounting height exemption.** Exit signs (other than low-level signs) may be mounted more than 2.5 m and at most 3.5 m above finished floor if, with engineered smoke control, the top edge is below the design smoke layer, or, without it, there is at least 500 mm between the top of the sign and the ceiling or roof soffit. *For:* All buildings with exit signs. *Source:* SCDF Fire Code 2023, Clause 8.1.7e(2)(a)
- **ELE-31 Low-level exit signs in hotels.** Hotel accommodation floors, including boarding houses, need extra low-level or floor-mounted exit and directional signs. The bottom of the sign is 150 to 200 mm above floor, signs are at most 10 m apart, and at exit doors the sign is on or next to the door with the near edge within 100 mm of the frame. *For:* Hotel accommodation floors, including boarding houses. *Source:* SCDF Fire Code 2023, Clause 8.1.7c and explanatory note 3
- **ELE-13 Green Mark points to SS 531 for lighting levels.** Green Mark for Existing Non-Residential Buildings 2017 checks that measured indoor lighting levels meet the recommended average lux in SS 531:2006 Part 1 (or CP 38:1999) over at least 90% of occupied areas. It uses SS 531 Clause 5 for minimum colour rendering index, and scores lighting power against the baseline in its own Annex A. *For:* Existing non-residential buildings going for Green Mark (ENRB 2017). *Caution:* This is the existing-buildings scheme from 2017. The current Green Mark 2021 for new buildings was not checked. *Source:* BCA Green Mark ENRB 2017 (updated 16 Jan 2020), section 4.5 Lighting Quality, page 19; section 2.4
- **ELE-37 Exit sign over every exit.** An exit sign goes over every exit door on every floor, over all the doors of a room that has more than one door, and over the last door out of an exit stair where another door opens into it on that floor. *For:* Every building but homes (purpose groups I and II), with small rooms left out in Cl. 8.1.7a.(4). *Caution:* Signs set 2.5 m to 3.5 m up have conditions of their own (Cl. 8.1.7e). *Source:* SCDF Fire Code 2023, Cl. 8.1.7a.(1) to (4)
- **ELE-38 Arrow signs to the exit.** In long corridors, open floors and wherever the exit cannot be seen at once, put arrow signs so that no point on the way out is more than 30 m from the nearest sign it can see. *For:* As ELE-37. *Caution:* The 30 m is in the explanation. *Source:* SCDF Fire Code 2023, Cl. 8.1.7b.(1) and its explanation
- **ELE-14 Lightning protection to SS 555, at least Class III.** Design and install the lightning protection system to SS 555 Parts 1, 2 and 3, at least Class III; this is deemed to comply with the Building Control Regulations (Fifth Schedule, Section L). Plans for building works submitted on or after 1 Dec 2021 must meet SS 555:2018 Amendment No. 1. *For:* All buildings. *Caution:* Note for the owner, not yet applied to this rule. BCA circular APPBCA-2025-14, 1 Sep 2025, "Submission of Lightning Protection System Plans" (https://isomer-user-content.by.gov.sg/338/95c59b3e-c98b-44aa-904b-e5669f2eb453/circular-on-submission-of-lightning-protection-system-plans.pdf), para 7, requires CBC approval of LPS plans before LPS works, from 1 April 2026, for developments of 30,000 m2 GFA or more whose planning permission was not submitted at Design Gateway before 1 April 2026; and para 11 requires Form BPD_CSC03 "Certificate of Supervision of Lightning Protection System" at TOP/CSC. This rule says CSC03 was not seen; it is in this circular. Owner to decide whether to add it here. *Source:* BCA Approved Document (Acceptable Solutions), Version 7.08, October 2025, paragraph L.3.1, page 39 of 62 · (file name says v7-07; the cover says Version 7.08); BCA circular APPBCA-2021-09, 1 June 2021, para 2
- **ELE-15 Side protection on tall buildings down to 45 m.** For a tall building, the lightning protection as-built elevation plans must show the air-termination system against flashes to the sides of the building down to a height of 45 m. The minimum Class III system corresponds to a 45 m rolling sphere radius. SS 555:2018 Annex ZA (Singapore national deviations) adds clause 8.6, "Protection of corners and edges of flat roofs and parapet walls of tall buildings". *For:* Tall buildings; building plans submitted on or after 1 May 2019. *Caution:* The design rule itself sits in SS 555 Part 3 (paid standard), which was not read. The 2025 circular gives no height figure. *Source:* BCA circular APPBCA-2018-09, 31 Oct 2018, "Adoption of new Singapore Standard SS 555:2018 – Code of Practice for Protection against Lightning", Appendix A item (3)(ii), page 4; Table 1, page 2; para 4, page 2; para 2, page 1 · (linked from; later circular APPBCA-2025-14, 1 Sep 2025, "Submission of Lightning Protection System Plans", Annex A (c)(i)
- **ELE-16 EV passive provision: 1.3 kVA for each lot.** Provide electrical capacity of at least 1.3 kVA for every car and motorcycle lot, at the consumer switch room or substation, supplying EV charging only. *For:* Developments carrying out specified works: building works that erect or re-erect a building, or increase approved GFA by at least 50%; or electrical works that take the approved load above 280 kVA. Applies to planning applications to URA, and load applications to SP Services, made on or after 8 Dec 2023. Not covered: Government works on State land, public authority works on their own land, and developments in Part 4 of the Schedule to the Parking Places (Provision of Parking Places and Parking Lots) Rules 2018. *Source:* LTA, "Transitioning to EVs" (last updated 17 Sep 2026); OneMotoring, "Minimum EV Charging Provisions"; LTA factsheet, commencement of the EV Charging Act 2022 on 8 Dec 2023
- **ELE-17 EV active provision: 20% of passive.** The total power of installed, fully wired chargers must be at least 20% (one-fifth) of the required passive provision; a mix of charger ratings is allowed. LTA's example is 7.4 kW smart chargers at about 1 in 25 lots (the passive capacity alone supports 7.4 kW chargers at about 1 in 5 lots). *For:* Developments covered by ELE-16, except works that would result in fewer than 8 parking lots (total parking lots in the development, as the LTA page reads). *Source:* LTA factsheet, Introduction of EV Charging Bill, Nov 2022, paras 8 and 9; LTA, "Transitioning to EVs"
- **ELE-18 URA incentive-scheme sites have their own EV condition.** At least 15% of car park lots must be able to support 3-phase AC Type 2 chargers of 7 kW each (passive), and at least 1% must have chargers installed (active). *For:* Only applications under URA's CBD Incentive (CBDI) and Strategic Development Incentive (SDI) schemes. Ask the user. *Caution:* The appendix sits on URA's content server; the current schemes run 7 Feb 2025 to 6 Feb 2030 under circular URA/PB/2025/02-CUDG (https://www.ura.gov.sg/guidelines/circulars/dc25-02/), which does not link this appendix directly. *Source:* URA, Appendix 1-4 "Electric Vehicles (EVs) Charging Infrastructure Provision", file dated Feb 2025, para 2
- **ELE-19 COPIF spaces are required.** Provide space and facilities for telecom licensees: MDF room, telecom equipment room (TER, residential), mobile installation space (MIS), telecom risers, and lead-in and underground pipes. The COPIF Guidelines 2018 give details. *For:* All buildings. COPIF 2018 is still the current edition on IMDA's page. *Source:* IMDA, Code of Practice for Info-communication Facilities in Buildings (COPIF 2018), page; COPIF 2018 text (contents, chapters 7 to 9)
- **ELE-20 Telecom risers.** Provide telecom risers in every residential multi-storey building, in every non-residential building in developments over 2,000 m2 usable floor area, and in every non-residential multi-storey building in developments up to 2,000 m2. In non-residential developments over 2,000 m2, run 2-way air-blown fibre microducts (5/3.5 mm) from the riser to each unit. Chapter 13 of COPIF gives riser details. *For:* Residential multi-storey buildings; all non-residential buildings in developments over 2,000 m2; non-residential multi-storey buildings in developments up to 2,000 m2. *Source:* COPIF 2018, cl 8.5.1, page 65; cl 9.4.1, page 76; cl 7.6.1, page 51; cl 8.7.2, page 67
- **ELE-21 Telecom riser minimum size.** Size each telecom riser to at least the clear width x depth and door width below. Door height is at least 2.1 m in all cases. *For:* Buildings that need risers (ELE-20). *Caution:* IMDA's 2026 consultation (para 34) proposes keeping the 600 x 450 mm riser for small single-user non-residential developments. See ELE-26. *Source:* COPIF 2018, Table 7.6.4 and 7.6.5, page 51; Table 8.5.4 and 8.5.5, page 66; cl 9.4.4 and 9.4.5, page 76

| Building | Basis | Minimum riser (width x depth) | Door width |
|---|---|---|---|
| Residential multi-storey | up to 30 units served by the riser | 600 x 450 mm | 500 mm |
| Residential multi-storey | more than 30 units served | 800 x 600 mm | 600 mm |
| Non-residential, development over 2,000 m2 | building usable floor area up to 75,000 m2 | 1100 x 800 mm | 900 mm |
| Non-residential, development over 2,000 m2 | over 75,000 m2 | 1600 x 800 mm | double leaf, 1400 mm total |
| Non-residential, development up to 2,000 m2 | any | 600 x 450 mm | 500 mm |

- **ELE-34 Telecom riser layout.** Each riser serves a radius of at most 40 m, is labelled "Telecom Riser" and numbered, runs in a direct vertical line through the building, and has a lockable door opening fully outwards, at least 2.1 m high. *For:* Buildings that need risers (ELE-20). *Source:* COPIF 2018, cl 7.6.2, 7.6.3, 7.6.5, 7.6.6, page 51; same in 8.5.2 to 8.5.6 and 9.4.2 to 9.4.6
- **ELE-23 Non-residential MDF room minimum size.** For non-residential developments of up to 2,000 m2 usable floor area, the MDF room is at least 3 m long x 2 m wide x 3.5 m high. Over 2,000 m2, the minimum total MDF floor area steps up with usable floor area as below, all at 3.5 m minimum height. Over 50,000 m2, provide 2 or more MDF rooms, each at least 12 m2, with the combined area meeting the table. Over 200,000 m2, consult IMDA. *For:* Non-residential developments. *Source:* COPIF 2018, cl 9.2.3, page 74; Table 8.2.3 and cl 8.2.4, page 60; cl 8.1.2, page 59

| Usable floor area of development | Minimum total MDF floor area |
|---|---|
| up to 2,000 m2 | 3 m x 2 m x 3.5 m high |
| over 2,000 to 5,000 m2 | 12 m2 |
| over 5,000 to 12,000 m2 | 20 m2 |
| over 12,000 to 25,000 m2 | 30 m2 |
| over 25,000 to 50,000 m2 | 40 m2 |
| over 50,000 to 75,000 m2 | 60 m2 |
| over 75,000 to 100,000 m2 | 80 m2 |
| over 100,000 to 125,000 m2 | 100 m2 |
| over 125,000 to 150,000 m2 | 120 m2 |
| over 150,000 to 175,000 m2 | 140 m2 |
| over 175,000 to 200,000 m2 | 160 m2 |
| over 200,000 m2 | consult IMDA |

- **ELE-33 Residential MDF room size by unit count.** Size the residential MDF room by total residential units in the development as below, at least 3.5 m high. At 6 m2 or less, the minimum width is 2 m; above 6 m2, length to width is between 1:1 and 2:1. Over 1,500 units, consult IMDA. *For:* Residential developments. *Source:* COPIF 2018, Table 7.2.3 and cl 7.2.4, page 42; cl 7.1.2, page 41

| Residential units in development | Minimum MDF floor area |
|---|---|
| 2-10 | 4 m2 |
| 11-20 | 5 m2 |
| 21-30 | 6 m2 |
| 31-60 | 8 m2 |
| 61-120 | 12 m2 |
| 121-200 | 16 m2 |
| 201-400 | 20 m2 |
| 401-600 | 30 m2 |
| 601-800 | 42 m2 |
| 801-1000 | 49 m2 |
| 1001-1500 | 56 m2 |
| over 1,500 | consult IMDA |

- **ELE-22 Residential TER size grows with unit count.** Provide a telecom equipment room in every multi-storey residential building in a development of more than 10 units, unless that building already houses the MDF room. Size it by units in the building as below, at least 3.5 m high; at 6 m2 or less, the minimum width is 2 m. *For:* Multi-storey residential buildings in developments of more than 10 units, unless the building houses the MDF room. *Source:* COPIF 2018, cl 7.5.1, page 47; Table 7.5.3, page 48; cl 7.5.4, page 48

| Units in the building | Minimum TER floor area |
|---|---|
| 11-30 | 4 m2 |
| 31-60 | 5 m2 |
| 61-120 | 6 m2 |
| 121-300 | 8 m2 |
| 301-600 | 10 m2 |

- **ELE-24 MDF room on the 1st or 2nd storey.** With no basement or one basement, put the MDF room on the first or second storey. With more than one basement, it may instead go on the uppermost basement, but if it floods the owner bears the licensees' restoration and replacement costs and must relocate it to the first or second storey at the owner's cost. The same applies to the residential TER. *For:* All developments with an MDF room or residential TER. *Source:* COPIF 2018, cl 7.2.2 (page 41), 8.2.2 (page 59), 9.2.2 (page 73), 7.5.2 (page 47 for the TER)
- **ELE-25 Second set of telecom infrastructure for vital services.** Unless IMDA exempts it, provide an additional set of telecom infrastructure at a different location: separate lead-in pipes or cable trays in separate MDF rooms, and separate cable distribution in separate risers. The second set need not match the first in size. *For:* Developments with buildings used for vital services: hospitals; ports of entry (land, air, sea) including immigration checkpoints; police and fire stations; utilities plants; data centres (not those for a business's own use); key financial centres such as the Stock Exchange. *Source:* COPIF 2018, cl 1.4.4, page 8
- **ELE-26 Pending change: small single-user non-residential.** IMDA proposes that single-user non-residential developments under 2,000 m2 usable floor area no longer need an MDF room, and that lead-in and underground pipes drop from 6 to 4; the 600 x 450 mm telecom riser would be kept. Tell the user; do not apply it. *For:* Single-user non-residential developments under 2,000 m2 usable floor area. Inform the user only; do not apply. *Caution:* This is a proposal, not law. Comments closed 18 May 2026; IMDA's page still lists COPIF 2018 as current. *Source:* IMDA, Public Consultation on the Review of the COPIF, 18 March 2026, paras 33 to 34, pages 11 to 12; para 46
- **ELE-35 Telecommunication cables and power cables.** Keep telecommunication cables clear of power cables: 460 mm from single-core cables over 400 V, with no exception; 300 mm from multi-core cables over 400 V, less only where it cannot be had, and with a concrete slab between them under 150 mm; 50 mm from cables under 400 V, or 40 mm of non-combustible insulation between them. Trays alongside or across electrical cables follow the same figures for their whole length. *For:* All buildings; for trays, paragraph 5.2(h)(i)(G) (non-residential) and 5.3(c)(ii)(G) (residential). *Caution:* The text does not say which figure applies at exactly 400 V: the app uses none there and lists it as a point for the engineer. The app measures between the trays, not the cables in them, and does not see insulation or a slab between them. *Source:* IMDA, Guidelines for Info-communication Facilities in Buildings, issued 28 November 2018, effective 15 December 2018, paragraph 2.2(b)(i) to (iii), page 3; paragraph 5.2(h)(i)(G), page 29; paragraph 5.3(c)(ii)(G), page 34
- **ELE-36 Telecommunication tray in a stack of trays.** Where trays for several services are stacked, the lowest carries telecommunication cables, with at least 100 mm between it and the next tray. *For:* Stacked cable trays in all buildings. *Caution:* The app reads a stack as trays that run along each other, one over the other. Where they only cross, it checks ELE-35 and not this rule. *Source:* IMDA, Guidelines for Info-communication Facilities in Buildings, issued 28 November 2018, effective 15 December 2018, paragraph 2.2(c), page 4
- **ELE-27 When a Fire Command Centre is needed (floor area and occupants).** Provide a one-way emergency voice communication system and a Fire Command Centre (FCC) in large buildings with accessible floor area over 5,000 m2 or total occupant load over 1,000 persons. Leave car parks, above or below ground, out of both figures. ELE-29 gives the other triggers. *For:* Purpose Groups III (not primary schools, secondary schools or junior colleges), IV, V, VI, VII and VIII. *Source:* SCDF Fire Code 2023, Clause 8.2.1a, page updated 3 Sep 2026
- **ELE-29 Other Fire Command Centre triggers.** Besides ELE-27, a one-way emergency voice communication system and an FCC are required in all Purpose Group III to VIII buildings over 24 m habitable height, and in mixed-use buildings where the habitable height of the non-residential part exceeds 24 m. Separately, an FCC is required in any building that has a fire lift, an emergency voice communication system, or an engineered smoke control system. Hotels and healthcare buildings under 24 m, with accessible floor area up to 5,000 m2 and occupant load up to 1,000, need only an ordinary PA system and no FCC. *For:* Purpose Groups III to VIII and mixed-use buildings as stated; the fire lift, voice communication and smoke control trigger applies to all buildings except Purpose Groups I and II (Purpose Group II with not more than two basement storeys used only for car parking). *Source:* SCDF Fire Code 2023, Clause 8.2.1b, 8.2.1c, 8.2.1d(1) (revised 2 Sep 2026), 8.2.4a
- **ELE-28 Fire Command Centre size and location.** The FCC holds all fire system terminals and panels plus a free working space of at least 6 m2, excluding equipment and furniture, with a minimum clear width of 2 m not obstructed by the door swing. Put it on the same level as the fire engine accessway or access road, with no more than 5 m travel between the nearest edges of the FCC door and the fire lift lobby door at the designated storey. Where there is no fire lift lobby, put it near the fire engine accessway or access road, with no more than 5 m travel from its door to the entrance of a protected stair serving all storeys. ACMV for the FCC needs secondary power and ductwork independent of the rest of the building. *For:* Buildings that need an FCC (ELE-27, ELE-29). *Source:* SCDF Fire Code 2023, Clause 8.2.4c (size) and explanatory note, Clause 8.2.4d (location, revised 1 Mar 2023), Clause 8.2.4d(1)(b), Clause 8.2.4f (ACMV)
- **SEC-01 When Security-by-Design is mandatory.** A new development is automatically a Special Development, and needs Security-by-Design, when URA grants provisional or written permission for it on or after 1 January 2020, that permission authorises at least 100,000 m2 of floor area for commercial use, hotel use, or both together, and the site is in one of 12 Master Plan planning areas. Other buildings can still be designated individually by the Minister (SEC-02). *For:* New developments in these planning areas: Changi, Downtown Core, Jurong East, Marina East, Marina South, Museum, Orchard, Rochor, Singapore River, Southern Islands, Straits View, Tanglin. Only commercial and hotel floor area counts; residential, industrial and other uses do not count towards the 100,000 m2. Floor area is as defined in rule 2 of the Planning (Development) Rules 2008: the gross area of all covered floor space, measured to the middle of the external walls (plus certain open commercial areas, approved balconies, private enclosed spaces and roof terraces, and strata areas). *Caution:* The first pass's reading of the SPF Guide ("start/proposed to start construction on or after 1 January 2020") is not what the Order says, and the Order governs. The 2022 amendment (S 581/2022) changed only cross-references: the Planning Act citation became "Planning Act 1998" (w.e.f. 31 Dec 2021) and the floor area definition moved from rule 2(1) of the Planning (Development Charges) Rules to rule 2 of the Planning (Development) Rules 2008 (w.e.f. 1 Aug 2022). The original 17 Dec 2018 version was read and has the same figure, date, uses and areas. *Source:* Infrastructure Protection (Designation of Special Developments) Order 2018, S 819/2018, made 12 Dec 2018 under section 34(1)(b) of the Infrastructure Protection Act 2017, current version as at 11 Dec 2026 (amended by S 581/2022), paragraphs 2 and 3 · (original version:; Planning (Development) Rules 2008, rule 2; also read: SPF, IPA Guide for Responsible Person (as at Sep 2025), paras 42 and 45, pages 14 to 15
- **SEC-02 The Minister can also designate other buildings.** Critical infrastructure that delivers essential services, and large and iconic developments, can be designated Special Developments or Special Infrastructures. Developments that do not meet the footfall criteria may still be designated if iconic, for example of symbolic significance to Singapore. *For:* Any building the Minister designates. Ask the user. *Source:* SPF, "Special Developments and Special Infrastructures"; SPF Guide for Responsible Person (Sep 2025), paras 44 and 47, page 15
- **SEC-03 Security-by-Design process and timing.** For a designated building, a Competent Person approved by the Commissioner of Infrastructure Protection prepares a Security Plan: a Threat, Vulnerability and Risk Assessment (TVRA), a Blast Effect Analysis (BEA) and Structural Resiliency Study (SRS), and a Security Protection Plan (SPP). Specified works may start only after the Commissioner approves the plan. Preparation and approval generally take about 9 to 12 months, in parallel with design; CPS takes about 15 working days for each round of submissions. *For:* Designated Special Developments and Special Infrastructures (SEC-01, SEC-02). *Source:* SPF Guide for Responsible Person (Sep 2025), para 65 and para 66, page 19; para 49, page 16; Annexes C, D, E
- **SEC-04 Security plans show these items on the drawings.** The Security Protection Plan drawings show the site layout with adjacent roads; the building footprint including perimeter line; vehicular, staff and public accesses; locations of critical assets and mass congregation areas; key facilities supporting security measures; staff and public car parks and loading bays; security control rooms; and restricted areas within the building. *For:* Designated Special Developments and Special Infrastructures (SEC-01, SEC-02). *Source:* SPF Guide for Responsible Person (Sep 2025), Annex E para 3.2, page 57
- **SEC-05 Building security guidelines are a menu, not a mandate.** The Guidelines for Enhancing Building Security in Singapore (GEBSS) offer a menu of good security practices and do not assume maximum protection as a standard. They use layered protection: Deter, Detect, Delay, Deny and Response. *For:* All buildings. *Caution:* The draft's "first issued 2010" was not seen; the current copy carries no edition date (it cites events up to March 2023). The bca.gov.sg copy was not opened; www.bca.gov.sg is blocked. *Source:* MHA, GEBSS, current copy on police.gov.sg, PDF page 6 and PDF page 26
- **SEC-06 Three security zones.** Zone the building as unrestricted, controlled and restricted. Unrestricted: lobbies, reception, snack bars, public meeting rooms. Controlled: administrative offices, staff pantry, security offices, office working areas, loading docks. Restricted: limited to designated staff, with extra access control for particularly sensitive areas inside restricted zones. *For:* All buildings. *Caution:* GEBSS itself has no zone list; it says only that separate zones "can limit exposure" (PDF page 26). *Source:* SPF Guide for Responsible Person (Sep 2025), Annex E para 3.3.2, page 58
- **SEC-08 Stand-off distance is the main defence against vehicle bombs.** Stand-off distance is the single most important factor against vehicle-borne explosives. Site drop-off points, car parks and loading bays away from the building. There is no fixed distance. *For:* All buildings. *Source:* GEBSS, PDF page 14 and PDF page 34
- **SEC-07 Keep public car parks out of the tower footprint.** Where possible, split underground car parks into public and private, with public car parks outside the main building's footprint. Site drop-off points, car parks and loading bays away from the building; if that is not possible, away from the footprint of the tower blocks. Where a large stand-off is not feasible, put mass congregation areas and critical assets away from the facade, towards the centre of the building. *For:* All buildings. *Source:* GEBSS, PDF page 17 and PDF page 14; SPF Guide for Responsible Person (Sep 2025), annex para 2.2.2, page 35; para 3.4.2, page 37
- **SEC-09 Car park and loading bay entries: anti-ram barrier plus control.** Car park ingress needs checkpoints, automated or staffed by trained security, and ingress and egress points need anti-ramming barriers. The loading bay entrance needs an anti-ramming barrier plus access control or security staff. Barrier guidance is based on ISO IWA 14. Cameras at vehicle entrances and exits should capture number plates. *For:* All buildings with car parks or loading bays. *Source:* GEBSS, PDF pages 17, 19 and 35; SPF VSS Standard v2.0, cl 4.2.2, page 18
- **SEC-17 Vehicle security barrier height and test standards.** Keep the anti-ramming perimeter line continuous around the site, with barriers at least 65 cm high. For designated developments, barriers must be crash tested to ISO 22343-1, IWA 14-1, ASTM F2656 or PAS 68 by an accredited centre. *For:* All buildings; crash testing for designated developments. *Source:* GEBSS, PDF page 35; SPF Guide for Responsible Person (Sep 2025), Annex E table, page 61
- **SEC-10 No parking lots against columns, load-bearing walls or the FCC.** Avoid parking lots next to columns or load-bearing walls, or adjoining critical areas such as the FCC or water tanks. If unavoidable, limit parking to screened vehicles. In all cases a physical barrier must keep a distance between the vulnerable element and the lots. *For:* All buildings with car parks. *Source:* GEBSS, PDF page 17
- **SEC-13 Cameras cover all common areas and the perimeter.** Put cameras at strategic locations throughout the building and its perimeter. All general access areas (main entrance lobbies, street areas, pavements, car parks, loading bays, taxi stands and bus stops within the site) need comprehensive coverage at "Observation" level or better. Fenced sites need continuous coverage of the fence line. *For:* All buildings. *Source:* SPF VSS Standard for Buildings v2.0, March 2022, Foreword, page III; cl 4.2.1, page 17
- **SEC-11 Entrances, exits and lobbies.** Entrances, exits and lobbies are the most vulnerable parts of a building. Every emergency exit door needs a detector linked to an alarm. Cameras should cover all external public access doors, emergency exits (both directions) and vehicle entrances; frontal views of people at main entrances should reach "Identification" level, and along passageways, walkways or MRT links, "Observation" level. *For:* All buildings. *Source:* GEBSS, PDF pages 17 to 18; SPF VSS Standard v2.0, cl 4.2.2, page 18
- **SEC-12 CCTV image levels at lifts and checkpoints.** Where lifts or staircases are alternate entry points, cover the lift doors (frontal view), lift lobbies and staircases at "Observation" level. Cover checkpoints and counters where people are checked or registered at "Recognition" level. Image levels as a share of screen height: *For:* Buildings with lifts or staircases that are alternate entry points, and with checkpoints or registration counters. *Source:* SPF VSS Standard for Buildings v2.0, March 2022, cl 4.2.3 and cl 4.2.4, page 18; Table 3, page 16

| Image level | PAL | 1080p |
|---|---|---|
| Observe | 25% | 10% |
| Recognise | 50% | 20% |

- **SEC-14 Recording frame rate.** Record at a minimum of 6 frames per second indoors, and 12 frames per second outdoors for slow-moving traffic such as driveways. *For:* All buildings with CCTV. *Source:* SPF VSS Standard v2.0, March 2022, cl 3.5.2, page 9
- **SEC-16 CCTV resolution and retention.** Record at HD 1080p (1920 x 1080) or better. Provide enough storage for continuous 24-hour recording of all cameras, keeping one full set for the past 31 days or more, plus at least 20% reserve. *For:* All buildings with CCTV. *Source:* SPF VSS Standard v2.0, cl 3.5.3 and 3.5.4, page 10
- **SEC-15 Security workstations may sit in the FCC; a staffed security room is not listed.** The FCC is dedicated to fire systems. Among the few other items allowed inside are a workstation or server rack for security card access and CCTV, a car park access control workstation, a BMS workstation, and a UPS with sealed batteries up to 750 Ah. A staffed security room is not listed. *For:* Buildings with an FCC (ELE-27, ELE-29). *Source:* SCDF Fire Code 2023, Clause 8.2.4b

Not covered (no rule was sourced for these: say so and give no figure):
- SS 563 text itself (spacing, exit sign size and viewing distance). Only SCDF's quote of the 0.5 lux, 1 hour figure. Paid standard on the Singapore Standards shop; not tried in the second pass (host not on the reachable list).
- SS 531 lux tables (ELE-12). Paid standard, same shop.
- SS 555 Part 3 design rule for side-flash protection (ELE-15 gives BCA's 45 m drawing requirement only). Paid standard.
- Consumer (customer-owned) main switchroom, electrical riser and sub-distribution room sizes. Still no public Singapore norm found. SP's handbook covers only SP's own substation rooms (ELE-05) and the consumer switchroom's position (ELE-04).
- Generator room size and flue location. Not found. (Outdoor generator fuel limits were found; see the item below.)
- Green Mark 2021 Energy Efficiency technical guide itself: the BCA URLs found (www1.bca.gov.sg .../20240101_energy_simplified_ver2.pdf and .../20210909_energy-technical-guide_r1.pdf) return 404; not opened. The Super Low Energy part that was read is in the item below.
- Read at source but not yet a numbered rule: COPIF mobile installation space, residential (cl 7.12.3, page 54; Table 7.12.3, page 55; URL as ELE-19). Developments of 80 or more units provide mobile installation space when a mobile licensee asks: 80-200 units 24 m2; 201-600 units 36 m2; 601-1500 units 54 m2; over 1500 consult IMDA; minimum height 3 m. Cl 7.12.3: "If the relevant development consists of 80 or more residential units, the developer or owner shall, where required and notified by any mobile telecommunication licensee, provide ... mobile installation space".
- Read at source but not yet a numbered rule: COPIF mobile installation space, non-residential over 2,000 m2 (Table 8.8.3, page 68) and up to 2,000 m2 developments (Table 9.7.3, page 78), by total mobile coverage area (based on GFA): over 2,000 to 6,000 m2: 24 m2; over 6,000 to 20,000: 36 m2; over 20,000 to 100,000: 54 m2; over 100,000 to 200,000: 72 m2; over 200,000 consult IMDA; minimum height 3 m. Cl 8.8.3: "If the relevant development consists of 1 or more non-residential buildings with a total mobile coverage area of more than 2,000m2".
- Read at source but not yet a numbered rule: COPIF lead-in and underground pipes. Residential with no basement (Table 7.3.2, page 44): up to 60 units 6; 61-200: 8; 201-400: 10; 401-600: 12; 601-800: 14; 801-1000: 16; 1001-1500: 18. Non-residential over 2,000 m2 with no basement (Table 8.3.2, page 62), by MDF room size: under 30 m2: 8; 30 to under 40: 10; 40 to under 60: 14; 60 to under 80: 20; 80 to under 100: 24; 100 to under 120: 28; 120 to under 140: 32; 140 to under 160: 40; 160 or more: 48. Non-residential up to 2,000 m2 (cl 9.3.1, page 75): "A minimum of 6 continuous lead-in pipes and underground pipes", uPVC 110 mm nominal diameter to SS 272 (cl 9.3.2). Developments with basements follow cl 7.4 and 8.4 (not transcribed).
- Read at source but not yet a numbered rule (candidate for the owner): SPF "Guidelines on Forced Entry Protection", published June 2026 (https://www.police.gov.sg/-/media/SPF/Knowledge-Hub/Infrastructure-Protection/Guidelines-on-Forced-Entry-Protection.pdf). Advisory guidance for high-risk facilities (Annex C, pages 17 to 18): "An effective perimeter fence should have a minimum height of 2.4m which includes the top guard and a minimum footing depth of 300mm"; "Provide only one personnel entry control point and one vehicle entry control point"; "Door of CA rooms should be minimally certified to LPS 1175, EN 1627 or equivalent"; "Adjacent wall(s) should meet the minimum requirements for 150 mm thick reinforced concrete wall for CA rooms". Worded as "should"; not a statutory requirement.
- Read at source but not yet a numbered rule: outdoor emergency generator fuel. SCDF Fire Code 2023, Clause 5.2.4b(3): "The maximum quantity of diesel permitted in the day tank is 1000 litres." The day tank must be double-skin steel or have an internal bund holding 100% of its contents (5.2.4b(1), (2)). Applies to outdoor emergency generators only. URL as ELE-07.
- Read at source but not yet a numbered rule: Green Mark 2021 lighting. BCA Green Mark for Super Low Energy Buildings, R3 effective 1 Nov 2021 ("Fully integrated as part of GM 2021 EE"), Table 2A "Lighting Power Budget", page 34: for example offices SLE target 5 W/m2 against a reference budget of 12 W/m2; corridors 3 against 7; car parks 2 against 5; M&E rooms 4 against 10. Lighting controls "in accordance with SS 530: 2014". Voluntary scheme. https://isomer-user-content.by.gov.sg/338/c77287b4-5932-4ea6-9801-5c51e1e5182d/20210916_gm-sle_r307f8adcf2fad4e00b62c4c8dfc93ec15.pdf
- Hosts still not reached that hold needed documents: www.singaporestandardseshop.sg (SS 563, SS 531, SS 555 for ELE-10, ELE-12, ELE-15; paid standards, not tried); mha.gov.sg ("Protecting infrastructure" page, SEC-02; not tried, SPF page used instead); www.onemotoring.lta.gov.sg with "www." (LTA "Minimum_EV_Charging_Provisions.pdf"; refused in the first pass; not needed, LTA pages cover it).
- Host notes from the second pass: info.corenet.gov.sg is reachable, but its copy of the SS 555 circular (/media/2187049/circular-ss555-2018.pdf) returns 404; the same circular was found on BCA's content server. corenet.gov.sg (bare host) was refused by the proxy; not needed. www.bca.gov.sg is reachable but /Circular.html returned 503; www1.bca.gov.sg lists the circulars. On www1.bca.gov.sg the old Green Mark 2021 document paths (/docs/default-source/docs-corp-buildsg/sustainability/...) return 404.

## Sizing and spacing of services

- **SVC-D01 Sprinkler installation follows SS CP 52.** Where sprinklers are provided, the sprinkler system, its water supply, controls and testing comply with SS CP 52. The Fire Code itself gives no head spacing, coverage area, wall distance, hazard class for offices or pipe sizes for a new building. Pumps, pump room, control valves and the FCC plan are already covered by MEC-09 and MEC-49. *For:* Any building with an automatic sprinkler system, required or voluntary. *Source:* SCDF Fire Code 2023, Cl.6.4.2 "Standard" (web page marked "Updated 3 Sep 2026")
- **SVC-D03 Fire protection pipes, conduits and trays are banded red.** Fire protection pipework, conduits, trunking and cable trays that are not painted red carry red colour bands at least 20 mm wide, with labelling, at not more than 6 m apart. Rising main pipes, sprinkler control valves, fire pumps and their panels, breeching inlets and fire alarm panels and call points are painted red. *For:* All buildings with fire protection systems. *Source:* SCDF Fire Code 2023, Cl.6.7.1 and Cl.6.7.2 (web page marked "Updated 3 Sep 2026")
- **SVC-D04 Fire alarm for a two to four storey office.** A shop or office building of 2 to 4 storeys with more than 200 m2 on a storey needs a manual fire alarm system (break glass), not required to be connected to a monitoring company. Above 4 storeys it needs both automatic (smoke or heat) and manual systems. A shop or office of one storey needs none up to 400 m2 unless SCDF asks, and a manual system with more than 400 m2. Manual call points go on exit routes, preferably next to hose reels, on stair landings and at exits to the street, 800 mm to 1.2 m above floor. Detector type, spacing and zoning follow SS 645 (paid, not read). A required sprinkler system is separately monitored and signals the fire station on any head operating (Fire Code Cl.6.4.3a.). *For:* Purpose groups III to VIII; offices and shops as stated. *Caution:* Clause sub-letters for the call point text (b. and c.) were read in the page body; confirm the clause number when approving. *Source:* SCDF Fire Code 2023, Cl.6.3.1a.(1) and its explanation "Office/Shop"; Cl.6.3.3 b. and c. (manual call points); Cl.6.3 explanation on detectors (web page marked "Updated 3 Sep 2026")· Table 6.3A (one storey):
- **SVC-D42 Dormitories.** One storey: a manual alarm (call points). More than one storey: both automatic (detectors) and manual. *For:* Dormitories, workers' dormitories among them. *Caution:* Whether other shared sleeping quarters count as a dormitory is for SCDF or a qualified person to say. *Source:* SCDF Fire Code 2023, Cl. 6.3.1c
- **SVC-D43 Factories.** One storey up to 400 m2: none, unless SCDF asks. One storey with more than 400 m2: manual (call points). 2 to 4 storeys with more than 200 m2 on a storey: manual. Above 4 storeys: automatic. *For:* Factories. *Caution:* The page's explanation does not say in words what a single storey factory above 400 m2 needs; the line comes from Table 6.3A. A qualified person should confirm it. *Source:* SCDF Fire Code 2023, explanation to Cl. 6.3.1a.(1)· Table 6.3A (one storey):
- **SVC-D44 Warehouses.** One storey with more than 400 m2: manual (call points). 2 to 4 storeys with more than 200 m2 on a storey: manual. Above 4 storeys: automatic (detectors) and manual. Smaller: none, unless SCDF asks. *For:* Warehouses. *Caution:* SCDF's explanation to Cl. 6.3.1a.(1) asks later: over 2,000 m2 on one storey and over 1,000 m2 on 2 to 4. The owner chose the table, 27 December 2026 (it asks sooner). A qualified person should confirm which one holds. *Source:* SCDF Fire Code 2023, Table 6.3A, the lines for buildings nobody stays in
- **SVC-D45 Schools.** Nobody sleeping there: one storey with more than 400 m2: manual; 2 to 4 storeys with more than 200 m2 on a storey: manual, and with more than 400 m2 automatic too; above 4 storeys: automatic and manual. With people sleeping: one storey, manual; 2 storeys or more, automatic and manual. *For:* Schools. *Caution:* The owner chose the table over SCDF's explanation, 27 December 2026, as it asks sooner: the explanation has none in a school of one storey, and none up to 400 m2 on 2 to 4. In one place the explanation asks for more, detectors on 2 to 4 storeys with more than 400 m2, and that is kept. SVC-D50 also asks for call points wherever there is an automatic alarm. A qualified person should confirm it. *Source:* SCDF Fire Code 2023, Table 6.3A, and for detectors over 400 m2 the explanation to Cl. 6.3.1a.(1)
- **SVC-D46 Hospitals, clinics and care homes.** With people staying in: one storey needs a manual alarm, and a ward needs detectors too; 2 storeys or more need automatic and manual. With nobody staying in: one storey with more than 400 m2 needs manual; 2 to 4 storeys with more than 200 m2 on a storey need manual; above 4 storeys automatic and manual. *For:* Healthcare buildings. *Caution:* SCDF's explanation to Cl. 6.3.1a.(1) asks for none in one storey where nobody stays in, and for manual only where they do. The owner chose the table, 27 December 2026. A qualified person should confirm which one holds. SS 645 is not read. *Source:* SCDF Fire Code 2023, Table 6.3A and its note on wards
- **SVC-D47 Places of public resort.** With guests staying in (a hotel): one storey needs a manual alarm; 2 storeys or more need automatic and manual. With nobody staying in: one storey up to 400 m2 needs none, and with more than 400 m2 manual (call points); 2 to 4 storeys with more than 200 m2 on a storey need manual; above 4 storeys automatic and manual. *For:* Hotels, restaurants, halls, sports and entertainment buildings. *Caution:* As SVC-D43 for one storey above 400 m2: the words of the explanation do not say, the table does. A qualified person should confirm it. *Source:* SCDF Fire Code 2023, explanation to Cl. 6.3.1a.(1)· Table 6.3A (one storey):
- **SVC-D48 More than one use in a building.** Where a building has more than one use, the strictest alarm rule among them covers the whole building. *For:* Mixed buildings. *Caution:* Homes above shops have rules of their own (Cl. 6.3.1b): sounders go to the shops, their common areas and the common areas of the two residential floors above. *Source:* SCDF Fire Code 2023, explanation to Cl. 6.3.1a.(1)
- **SVC-D49 Nobody walks more than 30 m to a call point.** Put manual call points on every storey so that no person travels more than 30 m from anywhere in the building to reach one. *For:* Every building with a manual alarm. Car parks are left out, and roof gardens open to the sky if a sounder is near the exit stair. *Source:* SCDF Fire Code 2023, Cl. 6.3.3a and 6.3.3d
- **SVC-D50 Sprinklers or detectors also need call points.** A building with automatic sprinklers or an automatic fire alarm has manual call points as well. *For:* Every such building. *Caution:* So call points go in more buildings than SVC-D04 asks for. *Source:* SCDF Fire Code 2023, Cl. 6.3.3e
- **SVC-D51 Where the fire alarm panel goes.** Put the fire alarm panel near the main entrance, in the fire command centre, in the guardhouse or in the fire lift lobby. *For:* Every building with a fire alarm. *Caution:* "Near" has no distance in the clause. *Source:* SCDF Fire Code 2023, Cl. 6.3.2d
- **SVC-D52 Where a sub panel goes.** Where there are sub panels, put them in the fire lift lobby, else the smoke-free lobby, else the protected stair, or at the main way into the area the alarm zone covers. *For:* Buildings with sub alarm panels. *Caution:* As above. *Source:* SCDF Fire Code 2023, Cl. 6.3.2e
- **SVC-D53 How loud the alarm must be.** The bells or sounders give at least 65 dBA, or 5 dBA above any noise that lasts more than 30 seconds, whichever is more, in every part of the building where people normally are. *For:* Every building with a fire alarm. *Caution:* No spacing can be drawn from this alone. *Source:* SCDF Fire Code 2023, explanation to Cl. 6.3.5; Cl. 6.3.1b.(1) says the same for shops under homes, and not more than 120 dBA
- **SVC-D54 Flashing alarms.** Flashing alarms go with the sounders, not instead of them, 2 m to 3 m above the floor. They are also needed where a person who cannot hear may be alone: closed toilet rooms, car park floors, lift lobbies. *For:* Every building with a fire alarm. *Source:* SCDF Fire Code 2023, Cl. 6.3.5c.(1) to (3)
- **SVC-D55 Large floors in low buildings need detectors.** A building of 2 to 4 storeys with more than 4,000 m2 on a storey needs an automatic fire alarm (detectors). Splitting the floor into fire compartments does not take this away. With SVC-D50, it then needs call points too. *For:* Offices, shops, factories, warehouses, clinics, schools and places of public resort (purpose groups III to VIII), 2 to 4 storeys. Not buildings of one storey. Not homes. *Caution:* Table 3.2A has three figures: 4,000 m2 up to 24 m high, and 2,000 m2 for compartments below ground or above 24 m. SCDF's explanation uses 4,000 only. A 4 storey building over 24 m high is a question for a qualified person. Detector spacing is in SS 645, not read, so the app would say detectors are needed and not place them. *Source:* SCDF Fire Code 2023, Cl. 6.3.1a.(2) and its explanation · The 4,000 m2 is column (2) of Table 3.2A
- **SVC-D56 Flashing alarms: inside closed cubicles, and in places of entertainment.** Besides the places in SVC-D54, put flashing alarms inside toilet cubicles whose partitions go up to full height, and in places of entertainment: dance halls, gaming outlets, internet cafes, arcades where headgear covers the ears, and wherever there are special sound or light effects. *For:* Every building with a fire alarm that has such cubicles or rooms. *Caution:* Ordinary cubicles with a gap at the top are not named. The clause names examples of entertainment, not a closed list; cinemas and theatres are my reading of "areas where sound and/ or special effects lighting systems are installed". *Source:* SCDF Fire Code 2023, Cl. 6.3.5c.(1)(a)(i) and (iv)
- **SVC-D05 Ventilation is deemed satisfied by 5 % openings or SS 553 rates.** Ventilation for a room is deemed adequate if it has (a) natural ventilation through openable windows or openings with an effective open area of at least 5 % of the room's floor area, or (b) mechanical ventilation at the SS 553 rates, or (c) air-conditioning that meets the SS 553 ventilation rates and, for new non-residential buildings, the SS 553 MERV filter rating. Fixed louvres count as 50 % of their area; a sliding window counts as its fully open area. *For:* All buildings under the Building Control Regulations. Store rooms, private lift lobbies and walk-in wardrobes up to 6 m2 are exempt (G.2.3). *Caution:* The SS 553 rates themselves are in MEC-33 (Not read) and SVC-D06. *Source:* BCA Approved Document, Acceptable Solutions V7.08, cl. G.2.1, G.2.3, G.3.1, G.3.2.1 and its Note, pp. 25 to 26 of 62
- **SVC-D07 Internal loads for a cooling and fresh air estimate.** For a first estimate of cooling load and outdoor air, take the office's occupants from ARC-04 and ARC-48 (office 10 m2 per person; meeting room 1.5 m2 per person). Take equipment (receptacle) load as 16 W/m2 for general offices and 22 W/m2 for computer-intensive offices, the reference figures BCA uses in energy models. Toilets and lobbies count no occupants; plant rooms and stores 30 m2 per person. *For:* Offices. Good practice (energy model reference values), not a design minimum. *Caution:* Heat gain per person, lighting load (SS 530, paid) and solar gain are not in this file. A cooling load from these figures is an estimate for the agent, not an engineer's calculation. *Source:* BCA Green Mark 2021 Energy Modelling Guideline R2 (effective 1 Jan 2024), item 3.1 Receptacle and Process Loads, p. 9; item 3.2 and Table 1 "Occupancy Load for Office Building", p. 22
- **SVC-D09 Thermal control zones of not more than 100 m2.** For Green Mark points on thermal comfort, each temperature and air-speed control zone is not more than 100 m2, with controls that adjust the VAV box, fan coil, coil temperature or ceiling fan for that zone, covering at least 50 % (0.5 point) or 90 % (1 point) of regularly occupied spaces. *For:* Air-conditioned non-residential buildings seeking Green Mark. Good practice otherwise. *Source:* BCA Green Mark 2021, Health and Wellbeing Technical Guide R2, HW1.3a(i) Thermal Comfort, printed page 11
- **SVC-D10 Chilled water at 7 °C supply and 12 °C return (rating condition).** For chiller efficiency in the energy model, BCA uses the AHRI rating conditions: chilled water supply 7.0 °C, return 12.0 °C; condenser water entering 30.0 °C, leaving 35.0 °C. An agent may use this 5 K chilled water temperature difference as a stated assumption when estimating chilled water flow to an AHU. *For:* Water-cooled chilled water plants. Energy model reference value, not a design requirement. *Caution:* The engineer chooses the real design temperatures. Pipe sizes from this flow still need a velocity or pressure-drop limit, which no public source gives (SVC-D12). *Source:* BCA Code for Environmental Sustainability of Buildings, Edition 4.1 (Dec 2026), Appendix D, D5 "(ii) Default Chiller Efficiency Curve", page 147 of 183
- **SVC-D13 Fan power limits in the energy model.** In BCA's energy model reference, an air-conditioning fan system with motor under 4 kW uses not more than 0.6 kW per m3/s of supply air; a constant volume system not more than 1.5 kW per m3/s; a variable volume system not more than 2.1 kW per m3/s (each plus a filter pressure-drop allowance from SS 553). Fans of 4 kW and over use SS 553's limits. A duct system with high pressure losses will fail these limits, so they cap duct resistance indirectly. *For:* Projects using the ES Code energy modelling route (NRB03-1). Good practice otherwise. *Source:* BCA ES Code Edition 4.1 (Dec 2026), Appendix D, D5, item 2.5 Air Conditioning Fan Systems, page 141 of 183
- **SVC-D14 Fire damper where a duct crosses a compartment wall or floor.** A ventilation duct that passes through a compartment wall or compartment floor has a fire damper there, rated not less than the wall or floor. A duct inside a protected shaft has fire dampers at the shaft inlets and outlets. Fire dampers are not fitted in smoke extract shafts, kitchen exhaust shafts, fume hood exhaust shafts or pressurisation systems. Each damper has an inspection access door 450 mm x 450 mm (narrower ducts: the duct width). Keep ducting, flexible connections, coverings and linings clear of the closed damper's plane by not less than 1 m (parts that fuse below 1000 °C), not less than 3 times the damper's diagonal or diameter, and not less than 2 m (combustible parts). *For:* All air-conditioning and mechanical ventilation ducts. *Caution:* Reading (a), (b) and (c) together as "the largest of the three that applies" is this draft's reading; the clause joins them with "and". *Source:* SCDF Fire Code 2023, Cl.7.1.5, 7.1.5a., 7.1.5b.(7) and (8), 7.1.5c. (web page marked "Updated 3 Sep 2026")
- **SVC-D15 Duct and pipe insulation materials, flexible lengths.** Ducts and their framing are steel, aluminium, glass fibre batt, mineral wool batt or other approved material, adequately supported. Duct linings and coverings are non-combustible; if combustible, they are at least Class 1 flame spread (Class 0 where the ceiling must be Class 0) and kept at least 1 m from a fire damper. Flexible connections to terminals, extract units and grilles are not more than 4 m long; flexible joints for thermal movement not more than 250 mm. Air-conditioning pipe insulation is at least Class 1; plastic or foam rubber of lower class only if self-extinguishing and sheathed in metal or other non-combustible cladding, with fire stopping where it passes through walls and floors. *For:* All air-conditioning and mechanical ventilation ducts and pipework. *Caution:* The Fire Code states the fire class of insulation, not its thickness. Thickness is not in any public source found (SVC-D35). *Source:* SCDF Fire Code 2023, Cl.7.1.2a. to d. and Cl.7.1.3a. and b. (web page marked "Updated 3 Sep 2026")
- **SVC-D16 Duct routes to avoid: lobbies, separating walls, over fire-rated ducts.** Ventilation ducts should not pass through smoke-free or fire lift lobbies; where unavoidable, the duct inside the lobby is enclosed in masonry rated at least as the structure (or another fire-resisting enclosure with a damper where the duct enters the lobby). No air-conditioning or ventilation duct penetrates a separating wall. Avoid running non-fire-rated ducts or other services above a proprietary fire-rated duct; where unavoidable, strengthen their supports so tensile stress is not more than 10 N/mm2 and protect them from collapsing onto it. *For:* All buildings with ducted air-conditioning or ventilation. *Source:* SCDF Fire Code 2023, Cl.7.1.2f., 7.1.2g., 7.1.2h.(3) (web page marked "Updated 3 Sep 2026")
- **SVC-D17 Which sanitary plumbing system a small office may use.** Three systems are approved. A "single stack system" (no separate vent pipes) is allowed for landed housing and non-residential buildings up to 6 storeys; each discharge pipe has at most 2 connections and is not more than 2.5 m long, and the stack has no offset. A "fully ventilated system" (every WC and floor trap has its own vent pipe to a ventilating stack) suits any height and is the code's example for "common toilets in office buildings". A "ventilated stack system" (single stack plus a ventilating stack with cross-vents every 3 storeys) suits any height. *For:* All buildings discharging to the public sewer. *Source:* PUB COP Sewerage and Sanitary Works 3rd ed., Cl.4.3.1a.(i) to (iii) and 4.3.1b., page 19
- **SVC-D18 Minimum sizes and gradient of discharge pipes and stacks.** Size discharge pipes and stacks by discharge units (BS EN 12056-2 Table 2 System 1, not read), but never below: discharge pipe 100 mm, laid at 1:20 to 1:60; discharge stack 100 mm (fully ventilated), 100 mm up to 4 storeys or 150 mm up to 6 storeys (single stack), 150 mm main and 100 mm secondary (ventilated stack). A branch serving one ultra-low-flow WC (under 3.5 L per flush) may be 75 mm if not over 10 m (fully ventilated). Pipe size never reduces in the direction of flow. All junctions are 45 degree or sweep. Where several stacks join one common discharge pipe, it is at least 200 mm. *For:* All sanitary plumbing for domestic wastewater. *Source:* PUB COP Sewerage and Sanitary Works 3rd ed., Cl.4.3.3a. to d. and Table 7, page 20; Cl.4.3.8a., page 23
- **SVC-D19 Ground-level discharge pipes, drain lines and inspection chambers.** At ground level each WC, floor trap and urinal trap runs by its own straight discharge pipe to an inspection chamber (IC), not deeper than 1.5 m: WC 3.5 to 4.0 L at least 100 mm, up to 15 m, at least 1:50; ultra-low WC 75 mm up to 10 m at 1:50; floor trap with appliances 100 mm up to 15 m at 1:20 to 1:60. Drain lines are straight, sized by discharge units but at least 150 mm, not over 50 m. ICs go at every bend, junction and change of size, material or gradient, at least 750 mm deep, inside the property; the last IC not more than 2.5 m from the boundary; drain line to a public sewer manhole at least 200 mm and not uPVC. *For:* Ground-level and below-ground sanitary drainage. *Source:* PUB COP Sewerage and Sanitary Works 3rd ed., Cl.4.2.1a. and Table 6, page 16; Cl.4.2.1b., d. and e., page 17
- **SVC-D20 Vent pipes and ventilating stacks.** In a fully ventilated system each trap's vent pipe is at least 50 mm, fixed at the trap crown or not more than 300 mm from it, rises to join the ventilating stack at 45 degrees above the fitting's spill-over level. An air admittance valve to EN 12380 may replace a vent pipe. The ventilating stack is at least 75 mm, rises to open air at the highest roof (or joins the discharge stack at least 150 mm above the highest fitting), not within 3 m of any window or opening, and not on a private roof. Cross-vents go 300 mm above ground floor, 225 mm below the lowest connection, at the top, and at mid-height for buildings up to 20 storeys. A common header vent is one size larger than the stacks. *For:* Fully ventilated and ventilated stack systems. *Source:* PUB COP Sewerage and Sanitary Works 3rd ed., Cl.4.3.5b. to d., pages 21 to 22; Cl.4.3.6a. and b., page 22
- **SVC-D21 Where sanitary pipes may and may not run.** No sanitary pipe runs above a potable water storage tank, an electrical transformer or switchgear, or a swimming pool. In non-residential buildings no pipe from a WC is placed at the ceiling of a commercial unit, and no stack or overhead sanitary pipe runs where food is cooked, prepared, stored or served. A common stack serving toilets sits in the toilet, in a service courtyard or outside the unit, exposed or in a vertical shaft. Stacks avoid offsets; any unavoidable offset is inside the toilets or outside the unit, same size as the stack, with bends of at least 2D radius, cross-vents above and below, and no connection within 500 mm of the bends or within 2.5 m on the horizontal offset. The bend at the stack foot is not more than 1.5 m below floor, large radius (2D) or two 45 degree bends. *For:* All buildings; the WC-pipe and food-area limits apply to non-residential buildings. *Caution:* "Commercial unit" is not defined in the part read. Whether an owner-occupied office floor counts as a "commercial unit" is for the owner or PUB to confirm. Reading it strictly, the first-storey office ceiling of the test building must carry no WC pipes from the second-storey toilets; those must drop in the toilet stack position. *Source:* PUB COP Sewerage and Sanitary Works 3rd ed., Cl.4.3.2a., page 19; Cl.4.3.2c., Cl.4.3.4a., b., d., page 20 to 21; Cl.4.3.7c., page 23
- **SVC-D37 How the building gets its water, by height.** The highest water fitting up to 25 m above mean sea level can be fed straight from the public main. Above 25 m and up to 37 m it is fed from a high level storage tank. Above 37 m, a low level tank and pumps lift the water to a high level tank. A high level tank holds about one day's use. *For:* All buildings with water fittings. *Caution:* The source measures the 37 m to the inlet pipe of the high level tank, not to the fitting. Where a tank on the roof would be above 37 m though the fittings are not, the app says so and leaves it to the plumbing engineer. *Source:* PUB Handbook on Application for Water Supply (2022), Cl.2.2.1 to 2.2.3, pages 2 to 3 (which cites SS 636)
- **SVC-D38 A second drainage stack for the 2nd and 3rd storeys.** In a fully ventilated or a ventilated stack system, a secondary discharge stack of at least 100 mm is provided. The pipes of the 2nd and 3rd storeys go to it (or of the next two storeys up if those have none), and it carries on up as the ventilating stack of the storeys above. *For:* Fully ventilated and ventilated stack systems (SVC-D17). Not the single stack system. *Source:* PUB COP Sewerage and Sanitary Works 3rd ed., Cl.4.3.3e., pages 20 to 21
- **SVC-D39 Drains never shrink towards the stack, and join on a slant.** A discharge pipe is not reduced in the direction of flow. Every junction is 45 degrees or a sweep. *For:* All discharge pipes and stacks. SVC-D18 quotes the same clause with the minimum sizes; this block is the one the app checks. *Source:* PUB COP Sewerage and Sanitary Works 3rd ed., Cl.4.3.3c. and d., page 20
- **SVC-D40 Kitchen sink floor traps kept off toilet drains.** A floor trap serving a kitchen sink does not connect to a stack or pipe that takes flow from a toilet. *For:* Pantries and kitchens. The app tells them by the room's name. *Source:* PUB COP Sewerage and Sanitary Works 3rd ed., Cl.4.3.3g., page 21
- **SVC-D41 First storey drains keep off the main and second stacks.** No drain joins the main or the second drain stack anywhere from just below the 2nd storey's drain connection down to the inspection chamber. That covers the stack through the first storey, its foot, and the pipe from the foot to the chamber. First storey toilets and floor traps drain to an inspection chamber by pipes of their own. *For:* Fully ventilated, single stack and ventilated stack systems (SVC-D17), in all buildings. *Caution:* The drawings show a first storey on the ground, not over a basement, and say nothing of basement toilets. The clause names the main and second stacks only, so a first storey pantry sink on the sinks' own stack is left to the plumbing engineer. The app does not draw the inspection chamber or the pipe to it. *Source:* PUB COP Sewerage and Sanitary Works 3rd ed., Cl.4.3.3f., page 21; with PUB Sanitary Standard Drawings No. 3-15d, 3-16d, 3-17e and 3-18e (one page each, last reviewed Sep 2024)
- **SVC-D22 Access for rodding and concealed pipes.** Provide inspection openings or cleaning eyes at junctions and bends, and access for rodding and testing at or near the foot of every stack and at junctions; avoid access covers on the pipe invert. Pipes may be concealed only where their inspection openings stay accessible; stacks may be boxed in enclosures with access openings, and the enclosure drains to a floor trap. Only vent pipes, basin, sink and shower discharge pipes, and shallow floor trap pipes may be cast into building elements without PUB permission. *For:* All sanitary plumbing. *Source:* PUB COP Sewerage and Sanitary Works 3rd ed., Cl.4.3.3h., page 21; Cl.4.3.9a. to d., pages 23 to 24
- **SVC-D23 AHU condensate drains fall at 1:100.** Horizontal condensate drain pipes from AHUs fall at least 1:100. Each AHU drain ends directly above a floor trap; where several AHUs share a condensate stack, each has a T-joint for cleaning before it joins. In buildings with food outlets the condensate drain is not linked to kitchen waste pipes. *For:* Buildings with AHUs. Green Mark Maintainability prerequisite; good practice otherwise. *Source:* BCA Green Mark 2021, Maintainability Section, New Non-Residential Buildings Technical Guide, Version 2.1 (12 Aug 2024), 3.3.2a., page 105; 3.3.3a. and b., page 106; 3.5.2a., page 112
- **SVC-D24 Water fittings flow rates (for demand and WC choice).** Only fittings labelled under PUB's Mandatory Water Efficiency Labelling Scheme, 2-tick or better, may be installed. 2-tick limits: basin taps more than 2 to 4 L/min; sink taps more than 4 to 6 L/min; shower more than 5 to 7 L/min; WC flush valve and dual-flush cistern full flush more than 3.5 to 4.0 L; urinal more than 0.5 to 1 L per flush. Public sector premises need 3-tick basin taps. A 4.0 L WC is a "low capacity WC" under SVC-D19 (100 mm pipe). *For:* All premises. *Source:* PUB Handbook on Application for Water Supply (2022), Cl.7.2.1 and 7.2.2, page 24
- **SVC-D25 Water meter size by monthly consumption.** Recommended water meter size by maximum monthly consumption: 15 mm up to 130 m3; 25 mm up to 700 m3; 50 mm up to 5,000 m3; 100 mm up to 20,000 m3; 150 mm up to 45,000 m3. Meters are installed above ground where they can be reached for reading and maintenance; PUB's Water Supply (Network) Department sets the position. Supply mode by height is MEC-46. *For:* All premises taking PUB supply. *Source:* PUB Handbook on Application for Water Supply (2022), Cl.6.3, page 22; Cl.6.4, page 22
- **SVC-D28 Electricity meter position and space.** The service board with SP's service breaker and meters is near where the service cable ends, easily accessible to SP at all times, outside the unit in an enclosed space (waiver needed otherwise), dry, clean and away from traffic. Meter registers are 0.8 m to 1.8 m above floor. In an enclosure, the meter board to the inside of the door is 200 mm to 300 mm. Door openings are at least 600 mm (meter room), 500 mm (meter riser duct), 450 mm (meter compartment or cupboard). Keep at least 600 mm standing space in front of a meter panel, or 600 mm all round a free-standing panel; a meter room is not a store. A meter above 1.8 m or on a roof or basement needs a permanent staircase. *For:* All premises taking supply from SP. Load thresholds are ELE-01 and ELE-06. *Source:* SP Group, "How to Apply For Electricity Connection", Nov 2026, para 6.1.11 and 6.1.13, page 37; para 6.2.1 to 6.2.5, page 38; para 6.3.4(f) and 6.3.5(a) to (e), page 40
- **SVC-D29 Electrical room raised 100 mm.** The electrical room floor is at least 100 mm above the outside passageway, and floor-mounted switchboards stand on a plinth of at least 100 mm. *For:* Non-residential buildings seeking Green Mark (Maintainability prerequisite). Good practice otherwise. *Source:* BCA Green Mark 2021, Maintainability Section, New Non-Residential Buildings Technical Guide v2.1, 4.2.1a., page 120
- **SVC-D31 Access to fan coil units and controls in the ceiling.** Where fan coil units (FCUs) are used: a ceiling access panel at least 600 mm x 600 mm to reach the filter, coil and fan; at least 450 mm clear beyond the coil pipe connections; at least 200 mm at the side from any obstacle; the FCU, control valve actuator and local control panel within 600 mm of the access panel. FCUs at height (atrium, lobby) less than 3 m above floor, or with a platform or a clear route for a lifting platform. Sensors and actuators above a false ceiling within 600 mm of a 600 mm x 600 mm panel. *For:* Buildings with FCUs or ceiling-mounted controls seeking Green Mark (prerequisite). Good practice otherwise. The test building uses AHUs and open ceilings, so this applies only if FCUs are added. *Source:* BCA Green Mark 2021, Maintainability Section, New Non-Residential Buildings Technical Guide v2.1, 3.3.1a. and b.(iv), pages 103 to 104; 3.7.1a. and b., page 115
- **SVC-D32 Clear routes to plant rooms and over roof services.** Provide a clear access route at least 1.2 m wide from the nearest lift lobby or staircase to M&E plant rooms (pump room, chiller plant room, cooling towers), able to carry major plant and lifting devices. Provide a clear walkway at least 1.2 m wide to water tanks from the nearest stair or lift. On roofs, a metal step-over platform at least 600 mm wide with handrails at least 1 m high where the main access crosses major ducts, pipes over 100 mm or trunking over 200 mm wide. *For:* Non-residential buildings seeking Green Mark (the tank walkway is a prerequisite; the plant route and step-over earn points). Good practice otherwise. *Source:* BCA Green Mark 2021, Maintainability Section, New Non-Residential Buildings Technical Guide v2.1, 3.1.2c., page 87; 3.1.2d., page 88; 3.4.1a., page 110
- **SVC-D33 Control panels reachable from the floor.** The top of a BMS or other control panel is not more than 1.8 m above finished floor; a panel mounted higher has access by scaffold or ladder and at least 800 mm clear space in front. Smoke control panels are mounted 1.5 m to 1.8 m above floor in a readily accessible common area. *For:* Buildings with a building management system seeking Green Mark (prerequisite); smoke control panels in all buildings. *Source:* BCA Green Mark 2021, Maintainability Section, New Non-Residential Buildings Technical Guide v2.1, 3.7.2a., page 116; SCDF Fire Code 2023, Cl.7.1.2h.(5)
- **SVC-D34 Headroom under services.** Already covered: ARC-51 (every room, access route and circulation space has at least 2.0 m headroom to the underside of any beam, duct, pipe or fitting). Restated here only so the services agents apply it: with the 3,600 mm floor to soffit height of new plans, every service and its supports must sit within the top 1,600 mm, less any beam depth, over occupied areas and routes. *For:* All buildings. *Caution:* This is not a new rule; approve it only as an instruction to the services agents. *Source:* ARC-51 (BCA Approved Document V7.08, cl. C.3.2.1, p. 14). Green Mark Maintainability guide v2.1 footnote 42 (page 141) quotes the same clause.
