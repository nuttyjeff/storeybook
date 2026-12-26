# Homes rules

**For:** flats and condominiums only. Never an office, a camp, a school, a hotel or any other building.
**Status:** Approved for use by the owner on 26 Dec 2026, "for now", open to change. Rules marked "Not used" or "Not read" are never used.
**Who read them:** An AI, not a professional. It opened each document and quoted it. That is strong evidence, not a sign-off: the project's own architects and engineers decide.
**Last checked at source:** 26 Dec 2026.

**Where they are now:** in this file only. StoreyBook cannot yet be told that a building is homes, so the build keeps these rules out of the app and away from every AI. See "How homes rules are kept apart" in README.md.

## How to edit this file

Each rule is one block that starts with a line like `#### HOM-07 · Title`. To change a rule, edit its **Rule** line and, if the source changed, its **Source** and **Quote** lines. Write why in **Owner note**, with your initials and the date. To stop a rule being used, change **Status** to `Not used` and move the block under "Not read". To add a rule, copy a block, give it the next free number, and fill every line. Keep the labels (**Rule:**, **Applies to:** and so on) exactly as they are: the app reads them. Then add one line to the Change log at the bottom. Your edit outranks what was read at source.

A rule marked "Guide" under **Checked** comes from an official guide, not a mandatory code.

## Summary

| | Count |
|---|---|
| Rules in use | 83 |
| Not read (not used) | 7 |

The 7 not used were not read at source.

## Rules

### Escape: lobbies, corridors and stairs

#### HOM-01 · Smoke-free way in to each exit stair

- **Rule:** Where an exit stair serves more than four storeys above ground, the way into it on every storey, the 1st included, is through an external exit passageway, an open-sided (external) corridor, or a smoke-free or fire lift lobby.
- **Applies to:** Flats and any other building with such a stair.
- **Source:** SCDF Fire Code 2023 (compiled PDF dated 18 Sep 2025), cl. 2.2.13; for flats cl. 9.2.1a.(7), PDF p. 183, PDF p. 36 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "Entry at every storey level (including 1st storey) to an exit staircase serving more than four storeys above ground level shall be through any one of the following"; "a smoke-free approach to an exit staircase can be provided by means of an external corridor"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** For each exit stair door on each storey, find the space outside it: a lobby room or a corridor marked open-sided. Flag a stair opening straight off a home or a closed corridor. The app must know: which stairs are exit stairs; storeys served; which spaces are lobbies; which corridor edges are open.
- **Caution:** The lobby may be left out where the stair is an external stair with a 1-hour door, or on an open-sided car park floor (cl. 2.2.13c).
- **Owner note:**

#### HOM-02 · Open-sided (external) corridor

- **Rule:** An external corridor has a clear opening at least 1.2 m high above the parapet or railing, at least 6 m long and facing external space. If roofed, the covered depth is at most 3 m. The outer parapet is 1 m to 1.5 m high. Where homes line it, the wall of the home is 1-hour fire rated up to at least 1.1 m above the corridor floor.
- **Applies to:** Blocks using an external corridor as the smoke-free way to the stair.
- **Source:** SCDF Fire Code 2023 (compiled PDF dated 18 Sep 2025), cl. 2.3.10a to f, PDF p. 42 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "shall not be less than 1.2m"; "the depth of the covered area/ portion shall not exceed 3m"; "shall not be less than 6m and shall abut an external space"; "at least 1m in height and at most 1.5m in height along the outer side of the corridor"; "of height not less than 1.1m"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Corridor depth; open edge length; opening height from storey height less parapet and beam; window sills to the corridor at 1.1 m or more. The app must know: which edge is open; parapet height; beam depth; sill heights.
- **Owner note:**

#### HOM-03 · Smoke-free lobby size and air

- **Rule:** A smoke-free lobby is at least 3 m2 with 1.2 m clear width; if it is also the fire lift lobby, at least 6 m2 with 2 m clear width. Its walls are 1-hour rated with half-hour self-closing doors. In flats it is naturally ventilated: fixed openings of at least 15% of its floor area, each at least 1 m2, with no part more than 9 m from the outside; or cross-ventilated with openings on opposite sides of at least 50% of those walls and no part more than 12 m from an opening.
- **Applies to:** Flats with a lobby instead of an open-sided corridor.
- **Source:** SCDF Fire Code 2023 (compiled PDF dated 18 Sep 2025), cl. 2.2.13b.(1) to (7), PDF p. 36 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "The floor area of a smoke-free lobby shall be at least 3m² and with minimum clear width of 1.2m"; "the floor area shall be not smaller than 6m² and with"; "not less than 15% of the floor area of the lobby"; "Mechanical ventilation, except for PG II buildings"; "more than 12m from the ventilation openings"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Lobby area and narrowest width; opening area against 15%; furthest point to an opening. The app must know: which lobby holds a fire lift; size of lobby openings; whether they face outside or an air well.
- **Caution:** MEC-44 allows a mechanically ventilated lobby. For flats this clause does not. MEC-44 now says so on its Homes line.
- **Owner note:**

#### HOM-04 · Cross-ventilated lobby for a single stair above 24 m

- **Rule:** Where a block over 24 m and up to 60 m has one exit stair, the corridor or lobby to it has ventilation openings at least 2 m wide and 1.2 m high on opposite sides, clear from the parapet up. Several openings on a side may each be at least 1 m wide by 1.2 m high if they add up to 2 m. The corridor is clear and at least 2 m wide throughout.
- **Applies to:** Single-stair residential blocks, habitable height over 24 m up to 60 m, up to four homes a storey.
- **Source:** SCDF Fire Code 2023 (compiled PDF dated 18 Sep 2025), cl. 9.2.1a.(4)(e) and (f), PDF p. 183 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "minimum width of 2m and a minimum height"; "maintained at minimum 2m width throughout"; "shall not be less than 1m and 1.2m, respectively"; "aggregate width of the openings at each opposite side is not less than 2m"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** For single-stair blocks, openings on two opposite lobby sides; summed width; lobby width. The app must know: habitable height; number of stairs; opening sizes.
- **Caution:** Adds the opening height and the split-opening case that ARC-03 leaves out.
- **Owner note:**

#### HOM-05 · Closed corridor between homes

- **Rule:** A common internal corridor that is not part of the smoke-free way to the stair has ventilation openings of at least 15% of its floor area, no more than 9 m from any part of it, or is cross-ventilated.
- **Applies to:** Shared internal corridors in flats.
- **Source:** SCDF Fire Code 2023 (compiled PDF dated 18 Sep 2025), cl. 9.2.1a.(10)(b), PDF p. 183 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "shall have ventilation openings of not less than 15% of the floor area and located not more than 9m from any part of the"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Opening area against corridor area; furthest point to an opening. The app must know: corridor openings and sizes.
- **Owner note:**

#### HOM-06 · Exit stairs in flats have natural air

- **Rule:** All exit stairs in flats are naturally ventilated by fixed openings in outside walls of at least 10% of the stair floor area on each floor. Mechanical air is allowed only for a stair that is also a storey shelter, with the other stairs naturally ventilated.
- **Applies to:** Flats.
- **Source:** SCDF Fire Code 2023 (compiled PDF dated 18 Sep 2025), cl. 9.2.1a.(10)(a) and cl. 2.3.3d.(7), PDF p. 183, PDF p. 39, PDF p. 40 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "All exit staircases shall be naturally ventilated."; "not less than 10% of the floor area per floor of the staircase"; "Mechanical ventilation is not allowed for PG II buildings"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Each exit stair has an outside wall (or air well, HOM-08) with an opening of 10% or more. The app must know: stair opening sizes; whether a stair is a storey shelter.
- **Caution:** Conflicts with MEC-12 as written: it says stairs without natural air are pressurised. Cl. 2.3.3d.(8) leaves flats out of that, and cl. 9.2.1a.(10) asks for natural air. MEC-12 now says so on its Homes line.
- **Owner note:**

#### HOM-07 · Openings near an exit stair

- **Rule:** No unprotected opening is within 1.5 m horizontally or 3 m vertically below an opening of an internal exit stair. In flats this need not be met if the stair is cross-ventilated and smoke-free at all times and no opening of a home faces or vents into it.
- **Applies to:** Flats with internal exit stairs.
- **Source:** SCDF Fire Code 2023 (compiled PDF dated 18 Sep 2025), cl. 2.3.3a.(3) and cl. 9.2.1a.(9), PDF p. 183, PDF p. 38 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "within 1.5m horizontally or within 3m vertically below any opening"; "the exit staircases are cross ventilated and maintained under smoke-free conditions at all times"; "are not facing or ventilating into the exit staircase enclosures"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Distance from each stair opening to the nearest window on the same storey and the storey below. The app must know: stair openings; windows; fire-rated windows, if any.
- **Owner note:**

#### HOM-08 · Air well size for stairs and lobbies

- **Rule:** An air well that ventilates an exit stair has a clear width and length by building height, as in the table. One that ventilates a smoke-free lobby, external corridor or cross-ventilated corridor is at least 93 m2 clear and 6 m wide.
- **Applies to:** Blocks using an air well for escape ventilation.
- **Source:** SCDF Fire Code 2023 (compiled PDF dated 18 Sep 2025), Table 1.4.2; cl. 2.3.11a and b, PDF p. 42, PDF p. 7 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "An air well shall have a minimum clear area of 93m2 and minimum width of 6m"; "Min. Clear Width and Length of Air Well"
- **Checked:** Read at source. The table was read from the source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Width, length and area of the void next to a stair or lobby. The app must know: which voids are open to the sky; what each ventilates.
- **Caution:** Much larger than the 3 m wide air well BCA allows for rooms (HOM-64). Use the larger for escape routes.
- **Owner note:**

| Highest habitable height | Least clear width and length |
|---|---|
| 18 m | 10 m |
| 24 m | 11 m |
| 36 m | 12 m |
| 48 m | 13 m |
| 60 m and above | 14 m |

#### HOM-09 · Distance between two stairs in flats

- **Rule:** On a residential floor, two exits are apart by at least half the longest diagonal of the protected lobby, corridor or external corridor, and never less than 7 m.
- **Applies to:** Flats needing two exits.
- **Source:** SCDF Fire Code 2023 (compiled PDF dated 18 Sep 2025), cl. 2.3.12b.(2) and (3), PDF p. 42 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "for PG II buildings, the separation distance of the exits on the residential floor shall not be less than half the length of the maximum overall diagonal dimension of the protected lobby/corridor or external"; "shall not be less than 7m"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Straight distance between the furthest edges of the two stair doors against half the diagonal of the shared corridor. The app must know: which space is the shared corridor; stair door positions.
- **Caution:** Conflicts with ARC-45, which measures the diagonal of the whole building or area. For flats this clause is the right one and is easier to meet.
- **Owner note:**

#### HOM-10 · Where a stair comes out at ground level

- **Rule:** In flats without sprinklers, at least 50% of exit stairs discharge straight to external space. The rest may discharge to a covered ground floor area with no commercial activity, in sight of two ways out, no more than 10 m from the outside, cross-ventilated, with no more than four homes opening onto the route.
- **Applies to:** Flats without a sprinkler system.
- **Source:** SCDF Fire Code 2023 (compiled PDF dated 18 Sep 2025), cl. 2.3.3c.(3), PDF p. 39 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "at least 50% of the total number of exit staircases shall discharge to an external space"; "shall not exceed 10m"; "not be more than four residential units opening into the designated escape passageway"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** On the 1st storey, each stair door leads outside, or to a covered space with the outside within 10 m. The app must know: which 1st storey spaces are open; shops; sprinklers.
- **Owner note:**

#### HOM-11 · A usable roof counts as a habitable floor

- **Rule:** All floors, the roof included, are habitable unless the roof is used only for plant and equipment. Habitable height is measured to the highest habitable floor. An open-to-sky habitable roof garden with at least two exits may use the travel distances for sprinklered buildings.
- **Applies to:** Blocks with a roof garden, sky pool or terrace.
- **Source:** SCDF Fire Code 2023 (compiled PDF dated 18 Sep 2025), cl. 1.4.64, cl. 1.4.65, cl. 9.2.1a.(8)(c), PDF p. 10, PDF p. 183 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "refers to all floors in a building, including the roof level"; "to the finished floor level of the highest habitable floor"; "fully open-to-sky and provided with at least 2 exits"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** If the roof has any use other than plant, take the roof level as the habitable height; count roof exits. The app must know: roof use; level of the fire engine road.
- **Caution:** No other escape-to-roof requirement for flats was found in the Fire Code text searched. The refuge floor (HOM-19) is the tall-block measure.
- **Owner note:**

### Homes: walls, doors and alarms

#### HOM-12 · Walls and front door of a home

- **Rule:** Each home is separated from its neighbours and the rest of the building by 1-hour fire-rated construction, with a half-hour fire-rated entrance door that closes itself. A door onto a complying external corridor need not be fire rated. The bolted leaf of a two-leaf entrance door needs no closer.
- **Applies to:** Every flat.
- **Source:** SCDF Fire Code 2023 (compiled PDF dated 18 Sep 2025), cl. 9.2.1b.(1)(a); cl. 2.3.10d; cl. 3.9.2b, PDF p. 183, PDF p. 42, PDF p. 67 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "construction having at least 1-hr fire resistance rating and unit’s exit access door of ½-hr"; "the door opening into the external corridor need not be fire-rated"; "is acceptable if the door is the entrance door to a residential unit under PG II"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Walls between homes and to shared areas carry a 1-hour tag; entrance doors carry a half-hour tag unless on an external corridor. The app must know: which walls are party walls; which door is the entrance; corridor type.
- **Owner note:**

#### HOM-13 · Front door close to the shared corridor

- **Rule:** A home's exit door is no more than 500 mm from its strata-title line. Where the alcove leads into an open-sided common corridor that is a smoke-free approach, the alcove is at least 3 m from the nearest exit stair.
- **Applies to:** Every flat.
- **Source:** SCDF Fire Code 2023 (compiled PDF dated 18 Sep 2025), cl. 2.3.9g, PDF p. 41 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "shall be located at not more than 500mm from the strata-title line"; "nearest exit staircase shall not be less than 3m"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Distance from the entrance door to the face of the home on the corridor; alcove to stair distance. The app must know: strata boundary of each home.
- **Owner note:**

#### HOM-14 · Homes on two levels

- **Rule:** In a maisonette of up to two storeys with a single entrance door, the door is not on the upper storey, and the upper storey's floor area is at most 60 m2 unless a separate exit is given there.
- **Applies to:** Maisonettes and duplex penthouses of up to two storeys.
- **Source:** SCDF Fire Code 2023 (compiled PDF dated 18 Sep 2025), cl. 9.2.1a.(5)(b), PDF p. 183 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "the door shall not be located on the upper storey of the unit"; "the floor area of the upper storey shall not exceed 60m²"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Home spanning two storeys: level of the entrance door; upper floor area. The app must know: which spaces on two storeys form one home.
- **Owner note:**

#### HOM-15 · Way out within a home

- **Rule:** The escape route inside a home is kept accessible; a room that can be denied access is not part of it. Exits from homes have direct access to an exit stair, exit passageway or external space.
- **Applies to:** Every flat.
- **Source:** SCDF Fire Code 2023 (compiled PDF dated 18 Sep 2025), cl. 9.2.1a.(5)(c) and (d), PDF p. 183 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "any room denied of access shall not serve as part of the escape route"; "shall have direct access to an exit staircase, exit passageway or external space"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Walk from each room to the entrance; flag a route through another bedroom, a bath or a shelter. The app must know: room types; which doors lock (a bedroom door is assumed to).
- **Owner note:**

#### HOM-16 · Smoke alarm in each home

- **Rule:** A single-storey flat has at least one home fire alarm device along the circulation area or escape route. A multi-storey home has at least one on each storey, and at least two on a storey with more than 70 m2 of circulation area. Several devices are interconnected.
- **Applies to:** Every home.
- **Source:** SCDF Fire Code 2023 (compiled PDF dated 18 Sep 2025), cl. 6.3.6 and Table 6.3.6, PDF p. 137 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "states the minimum number of HFAD required for different home types"; "Minimum 1 smoke detector per storey"; "at least 2 smoke detectors need to be installed on that storey"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Count alarms on each storey of a home and check they sit in the living room, corridor or landing. The app must know: alarm symbols; circulation area.
- **Owner note:**

#### HOM-17 · Fire break between floors on the facade

- **Rule:** In residential buildings over 24 m habitable height, the facade of every home is separated from the next by a 1-hour spandrel at least 1.5 m high or a 1-hour horizontal projection of at least 600 mm. A balcony or air-conditioner ledge counts if it projects at least 600 mm and is 1-hour rated.
- **Applies to:** Residential buildings over 24 m habitable height.
- **Source:** SCDF Fire Code 2023 (compiled PDF dated 18 Sep 2025), cl. 9.2.1b.(3), PDF p. 109, PDF p. 184 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "spandrel of at least 1.5m in height"; "that extends at least 600mm from the building"; "if they protrude at least 600mm from the building facade"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** For each window, wall height to the window above, or the depth of the ledge or balcony between. The app must know: sill and head heights; projection depth; construction.
- **Owner note:**

#### HOM-18 · Private lifts

- **Rule:** A private lift for residents has a smoke detector at the lift landing, generator power to bring it to its designated floor, an alternate floor, and is not used as a fire lift.
- **Applies to:** Flats with private lifts.
- **Source:** SCDF Fire Code 2023 (compiled PDF dated 18 Sep 2025), cl. 3.8.8h, PDF p. 66 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "A smoke detector shall be provided at the lift landing area"; "Emergency power supply from a standby generating plant shall be provided to home the lift"; "The lift shall not serve as a fire lift."
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** If a lift opens into a home, tag it private, ask for a generator and check a separate fire lift exists. The app must know: which lifts are private.
- **Caution:** Any building over 24 m still needs a fire lift that serves every storey (MEC-11).
- **Owner note:**

### Tall blocks

#### HOM-19 · Refuge floor above 40 storeys

- **Rule:** A residential building with more than 40 storeys has at least one refuge floor at intervals of not more than 20 storeys. No home or part of a home is on it, and at least 50% of its accessible floor area is an evacuee holding area.
- **Applies to:** Super high-rise residential buildings (more than 40 storeys or levels).
- **Source:** SCDF Fire Code 2023 (compiled PDF dated 18 Sep 2025), cl. 1.4.101; cl. 9.2.2a.(2), PDF p. 12, PDF p. 184 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "refers to a residential building with more than 40 storeys/ levels"; "at an interval of not more than 20 storeys"; "At least 50% of the accessible floor area of the refuge floor"; "There shall be no residential unit or part of the unit on the refuge floor."
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Count storeys; above 40, look for a refuge floor in every 20 storeys and check no home is on it. The app must know: storey count and how it is counted.
- **Caution:** The definition says "storeys/ levels" and defines a storey to include mezzanines, attics and M&E floors. A tower marketed as 40 storeys can be over the line. Ask the fire safety engineer.
- **Owner note:**

#### HOM-20 · Size and openings of the refuge area

- **Rule:** The evacuee holding area holds the people of all storeys above it up to the next refuge floor at 0.3 m2 a person. It has 2-hour walls, permanent openings on at least two sides totalling at least 25% of its floor area, each at least 1.2 m high, and no part more than 9 m from an opening.
- **Applies to:** Refuge floors.
- **Source:** SCDF Fire Code 2023 (compiled PDF dated 18 Sep 2025), cl. 9.2.2a.(4) to (8), PDF p. 184 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "0.3m² per person"; "permanent openings on at least two sides of the external walls, with total area of at least 25%"; "shall be at least 1.2m"; "shall be within 9m of a ventilation opening"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** People above (floor area divided by 15 m2 a person, from Table 1.4B) times 0.3 m2 against holding area; opening area. The app must know: holding area outline; openings.
- **Owner note:**

#### HOM-21 · Fire lift size above 40 storeys

- **Rule:** In a super high-rise residential building the fire lift car is at least 1.7 m deep by 1.5 m wide clear, and there are at least two fire lifts.
- **Applies to:** Residential buildings of more than 40 storeys.
- **Source:** SCDF Fire Code 2023 (compiled PDF dated 18 Sep 2025), cl. 9.2.2b.(1) and (3), PDF p. 184 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "not less than 1.7m (depth) x 1.5m (width)"; "At least two fire lifts shall be provided for a super high-rise residential building"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Fire lift car inner size. The app must know: which lift is the fire lift; car size.
- **Caution:** Adds the car size to MEC-11, which gives the count only.
- **Owner note:**

#### HOM-22 · Generator for lifts in tall flats

- **Rule:** A standby generator is provided to home the lifts in flats with private lifts or over 60 m habitable height. Fire lifts also run on standby power.
- **Applies to:** Flats over 60 m, or with private lifts.
- **Source:** SCDF Fire Code 2023 (compiled PDF dated 18 Sep 2025), cl. 6.6.3b.(1)(a) and (2)(a), PDF p. 143 · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf
- **Quote:** "PG II buildings with private lifts or that which exceed the habitable height of 60m"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** If either case applies, check a generator room exists. The app must know: habitable height; private lifts; generator room.
- **Owner note:**

### Safety barriers

#### HOM-23 · When a barrier is needed

- **Rule:** Where there is a vertical drop of 1.0 m or more, people are protected from falling. The deemed way is a barrier to HOM-24 to HOM-27.
- **Applies to:** All buildings. Exempt: roofs and maintenance areas not easily reached, and edges where a barrier would stop the use, such as a stage or loading dock.
- **Source:** BCA Approved Document, Acceptable Solutions, Version 7.08 (Oct 2025), para H.2.1 and H.2.2, p. 30, PDF p. 53 · https://isomer-user-content.by.gov.sg/338/9b829cff-5743-47b1-8fbf-b4c8f426d6df/approved-document-v7-07.pdf
- **Quote:** "Where there is a vertical drop in level of 1.0 m or more"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Edges of balconies, decks, stairs, voids and roofs with a drop of 1 m or more have a railing or wall. The app must know: floor levels on both sides of an edge.
- **Caution:** Homes built for the owner's own use are let off the height, gap and climbing rules (H.2.3 to H.2.5). Flats and condominiums are not.
- **Owner note:**

#### HOM-24 · Barrier height

- **Rule:** A barrier is at least 1.0 m high, or 900 mm at the lower edge of a window. It is measured from the finished floor, or from the pitch line on a stair. Where a kerb, ledge or flat surface over 150 mm by 150 mm is next to it, measure from the top of that surface.
- **Applies to:** All buildings.
- **Source:** BCA Approved Document, Acceptable Solutions, Version 7.08 (Oct 2025), para H.3.2.1 and Notes, p. 31, PDF p. 11, PDF p. 19, PDF p. 54 · https://isomer-user-content.by.gov.sg/338/9b829cff-5743-47b1-8fbf-b4c8f426d6df/approved-document-v7-07.pdf
- **Quote:** "900 mm at the lower edge of the window"; "1.0 metre"; "shall be measured from the top of the kerb, protrusion or flat surface"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Railing height; window sill height where the drop outside is 1 m or more; planters or kerbs against the railing. The app must know: railing height; sill height; kerbs and planters near the edge.
- **Caution:** A 900 mm sill is also the point below which a window needs a guard. HOM-02 has its own 1 m to 1.5 m range for corridor parapets.
- **Owner note:**

#### HOM-25 · Gaps in a barrier

- **Rule:** In non-industrial buildings no opening in a barrier lets a 100 mm sphere pass, and there is no gap in the lowest 75 mm. On stairs, gaps between steps are under 100 mm and the triangle at a tread, riser and barrier does not pass a 150 mm sphere.
- **Applies to:** Homes and other non-industrial buildings.
- **Source:** BCA Approved Document, Acceptable Solutions, Version 7.08 (Oct 2025), para H.3.4.1, H.3.4.3 and H.3.4.4, p. 32, PDF p. 11, PDF p. 12 · https://isomer-user-content.by.gov.sg/338/9b829cff-5743-47b1-8fbf-b4c8f426d6df/approved-document-v7-07.pdf
- **Quote:** "to a height no less than"; "in the case of non-industrial buildings, a 100 mm diameter sphere"; "150 mm diameter sphere"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Baluster spacing and bottom gap when the app draws a railing. The app must know: railing type and spacing.
- **Owner note:**

#### HOM-26 · Barriers that cannot be climbed

- **Rule:** A barrier is at least 1.0 m high, or 850 mm above the last climbable toehold, whichever is higher. A toehold is climbable if it is within 600 mm of the floor, a step or another climbable toehold. A mesh opening over 50 mm wide and 30 mm high, or a ledge over 50 mm wide, is a toehold.
- **Applies to:** All buildings except industrial buildings, waterfront boardwalks, bay windows in homes and homes built for own use.
- **Source:** BCA Approved Document, Acceptable Solutions, Version 7.08 (Oct 2025), para H.3.4A.1 and Notes, p. 33 to 35, PDF p. 12, PDF p. 13 · https://isomer-user-content.by.gov.sg/338/9b829cff-5743-47b1-8fbf-b4c8f426d6df/approved-document-v7-07.pdf
- **Quote:** "850 mm when measured from the last climbable toehold"; "if it is located within 600 mm vertically"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Prefer railings with upright bars; flag horizontal rails with less than 850 mm above the last climbable one. The app must know: railing design; ledges and planters near it.
- **Owner note:**

#### HOM-27 · Glass barriers

- **Rule:** Where glass is part or all of a barrier it is laminated and complies with SS 341.
- **Applies to:** All buildings.
- **Source:** BCA Approved Document, Acceptable Solutions, Version 7.08 (Oct 2025), para H.3.5.1 and H.3.5.2, p. 35, PDF p. 58 · https://isomer-user-content.by.gov.sg/338/9b829cff-5743-47b1-8fbf-b4c8f426d6df/approved-document-v7-07.pdf
- **Quote:** "laminated glass shall be"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Glass railings carry the note "laminated glass". The app must know: railing material.
- **Caution:** SS 341 is a paid standard and was not read.
- **Owner note:**

#### HOM-28 · Raised and infinity pools

- **Rule:** The barrier rules apply to any part of a pool edge where the pool is more than 1 m above the floor. At a building edge, raise the pool edge above the water and put a barrier beyond the pool, and/or provide a catch area at least 600 mm wide. A pool wall giving a foothold of 150 mm or more has a barrier at least 1 m high on it.
- **Applies to:** Raised, roof and infinity pools.
- **Source:** BCA, Understanding the Approved Document, June 2024 (explains Version 7.06, one step older than 7.08), Additional clarifications to H.3.4A, printed p. 65 and 66, PDF p. 72, PDF p. 73 · https://isomer-user-content.by.gov.sg/338/b7cdd6b6-a3c6-402d-8609-cfd84edf0094/understanding-the-approved-document-v3-0.pdf
- **Quote:** "if the elevation of the pool is more than 1m above floor"; "Provide a catch area of at least 600mm width"; "barrier with a height of at least 1m shall be erected along the pool wall"
- **Checked:** Read at source. Guide, not a mandatory code. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Pool edge near a deck or roof edge: drop height, catch strip width, barrier. The app must know: pool water and deck levels; what is below.
- **Caution:** Written for the older Version 7.06 of the Approved Document.
- **Owner note:**

### Site, floor area and number of homes

#### HOM-29 · Plot ratio is a ceiling

- **Rule:** The Master Plan plot ratio is an upper bound and may not be reachable. Land set aside for a road or drainage reserve to be vested in the State may be included in the site area for the floor area sum.
- **Applies to:** Flats and condominiums.
- **Source:** URA Development Control handbook, Flats and Condominiums, Gross Plot Ratio (last updated 7 June 2026) · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/gross-plot-ratio/
- **Quote:** "The MP plot ratio is the upper bound as it may not always be achievable"; "may be included in the site area to compute the Gross Floor Area"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Floor area divided by site area against plot ratio, with a warning rather than a pass. The app must know: plot ratio; land to be vested.
- **Caution:** Adds to ARC-32. Site coverage and minimum site area leave the vested land out (HOM-30, HOM-47), so the app needs two site areas.
- **Owner note:**

#### HOM-30 · Smallest site

- **Rule:** The minimum net site area is 1,000 m2 for flats and 4,000 m2 for a condominium, leaving out land to be vested in the State.
- **Applies to:** Flats and condominiums.
- **Source:** URA Development Control handbook, Flats and Condominiums, Site Area (last updated 7 June 2026) · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/site-area/
- **Quote:** "The minimum site area for a flats and condominium development is 1,000sqm and 4,000sqm respectively"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Net site area against 1,000 or 4,000 m2. The app must know: whether the project is "flats" or "condominium"; vested land.
- **Owner note:**

#### HOM-31 · Most homes allowed outside the Central Area

- **Rule:** The most homes is Master Plan plot ratio times site area, divided by 85 m2. In the estates on URA Maps 2 to 10 the divisor is 100 m2. Leave out bonus floor area and strata landed homes. URA may allow fewer.
- **Applies to:** Flats and condominiums outside the Central Area. Not HDB flats or serviced apartments.
- **Source:** URA Development Control handbook, Flats and Condominiums, Dwelling Units in Non-Landed Residential Developments (last updated 7 June 2026), the two formula pictures and notes 2 and 3 · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/maximum-number-du/
- **Quote:** "The formula for calculating the maximum allowable number of DUs is intended to derive an upper bound figure"; "Excludes bonus GFA"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Homes drawn against the cap. The app must know: inside or outside the Central Area; whether on Maps 2 to 10; site area; plot ratio.
- **Caution:** The divisors are in pictures on the page: 85 sqm and 100 sqm, read by eye.
- **Owner note:**

#### HOM-32 · Mix of homes outside the Central Area

- **Rule:** At least 20% of homes have a nett internal area of 100 m2 or more, and no more than 20% have 50 m2 or less. Nett internal area leaves out voids, balconies and air-conditioner ledges.
- **Applies to:** Flats and condominiums outside the Central Area.
- **Source:** URA Development Control handbook, Flats and Condominiums, Dwelling Units in Non-Landed Residential Developments (last updated 7 June 2026), Mix of DUs · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/maximum-number-du/
- **Quote:** "A minimum of 20% of DUs with nett internal area4 of at least 100 sqm"; "A maximum of 20% of DUs with nett internal area4 of 50 sqm or less"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Count homes by nett internal area. The app must know: location; nett internal area of each home.
- **Caution:** Sales kits quote strata area, which includes the balcony and often the ledge. Do not use it for this check.
- **Owner note:**

#### HOM-33 · Homes in the Central Area

- **Rule:** There is no cap on the number of homes in the Central Area. At least 20% of homes have a nett internal area of 70 m2 or more.
- **Applies to:** Flats, condominiums and the homes in mixed developments in the Central Area.
- **Source:** URA Development Control handbook, Flats and Condominiums, Dwelling Units in Non-Landed Residential Developments (last updated 7 June 2026), For flats and condominiums within the Central Area · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/maximum-number-du/
- **Quote:** "There is no cap on the maximum number of DUs within the Central Area"; "a minimum of 20% of DUs with nett internal area4 of at least 70 sqm"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Share of homes at 70 m2 or more. The app must know: location; nett internal area.
- **Owner note:**

#### HOM-34 · Smallest home

- **Rule:** As a guide, every self-contained home island-wide has at least 35 m2 nett internal area, measured to the middle of its walls and leaving out voids, balconies and ledges.
- **Applies to:** All private flats and condominiums.
- **Source:** URA Development Control handbook, Flats and Condominiums, Dwelling Units in Non-Landed Residential Developments (last updated 7 June 2026) · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/maximum-number-du/
- **Quote:** "all self-contained DUs island-wide shall be at least 35sqm nett1 in internal area"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Flag any home under 35 m2. The app must know: nett internal area.
- **Owner note:**

### Balconies, terraces, ledges and windows

#### HOM-35 · Bonus floor area for balconies, garden terraces and roof terraces

- **Rule:** The floor area of qualifying balconies, private enclosed spaces (PES) and private roof terraces (PRT) may be counted over the Master Plan plot ratio, up to a cap of 7% of the development's proposed residential floor area.
- **Applies to:** Flats and condominiums.
- **Source:** URA Development Control handbook, Flats and Condominiums, Balconies, PES, PRT and Indoor Recreation Spaces (last updated 6 July 2026), Balconies; PES; PRT · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/balconies-pes-prt/
- **Quote:** "subject to a cap of 7% computed based on the proposed residential GFA of the development"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Sum of the three areas against 7% of residential GFA; the excess counts inside the plot ratio. The app must know: residential GFA; which outdoor spaces are private.
- **Caution:** The page states the 7% cap separately under each of the three. Whether it is one shared cap is not spelt out; the app should add them together, the safer reading. All bonuses together stay within ARC-58's 10%.
- **Owner note:**

#### HOM-36 · Balcony size for each home

- **Rule:** The total balcony area of a home is at most 15% of its nett internal area.
- **Applies to:** Balconies using the bonus.
- **Source:** URA Development Control handbook, Flats and Condominiums, Balconies, PES, PRT and Indoor Recreation Spaces (last updated 6 July 2026), Size · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/balconies-pes-prt/
- **Quote:** "Total balcony size for each dwelling unit is capped at 15% of the internal nett unit size"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Balcony area divided by nett internal area for each home. The app must know: nett internal area.
- **Owner note:**

#### HOM-37 · Balcony width and openness

- **Rule:** A balcony is at least 1.5 m wide from the outside wall, with a continuous opening of at least 40% of its perimeter. An edge facing a parapet of up to 1.3 m counts as open.
- **Applies to:** Balconies using the bonus.
- **Source:** URA Development Control handbook, Flats and Condominiums, Balconies, PES, PRT and Indoor Recreation Spaces (last updated 6 July 2026), Openness; Width · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/balconies-pes-prt/
- **Quote:** "Balconies shall have a continuous perimeter opening of at least 40%."; "Balconies shall have a minimum width of 1.5m as measured from the external building wall"; "not exceeding 1.3m in height are considered"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Balcony depth; open edge length over total perimeter. The app must know: heights of walls and railings around the balcony.
- **Owner note:**

#### HOM-38 · Balconies that do not earn the bonus

- **Rule:** Service balconies with access only from the kitchen, yard or utility, and balconies that are the only access to the home, do not qualify. Balconies are kept away from plant areas.
- **Applies to:** Balconies.
- **Source:** URA Development Control handbook, Flats and Condominiums, Balconies, PES, PRT and Indoor Recreation Spaces (last updated 6 July 2026), Location; Access · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/balconies-pes-prt/
- **Quote:** "are treated as service balconies and do not qualify for bonus GFA"; "Balconies which serve as the only access into a dwelling unit do not qualify for bonus GFA"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Look at the room each balcony door opens from. The app must know: room types.
- **Owner note:**

#### HOM-39 · Balcony screens

- **Rule:** Balconies are not enclosed with walls or glass. A screen must draw open or retract fully and let natural air through at all times, even when shut. Screens are approved with the development application. Safety grilles do not need URA approval.
- **Applies to:** All new homes with balconies.
- **Source:** URA Development Control handbook, Flats and Condominiums, Balconies, PES, PRT and Indoor Recreation Spaces (last updated 6 July 2026), Screen · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/balconies-pes-prt/
- **Quote:** "Balconies shall not be enclosed with walls or glass panels as balconies are meant to be semi-outdoor spaces"; "The balcony screens can be drawn open or retracted fully"; "even when the screens are fully drawn closed"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Flag glazing or walls on the open edge of a balcony. The app must know: screen type.
- **Owner note:**

#### HOM-40 · Private ground-floor terraces (PES)

- **Rule:** The developer installs a cover at least 2 m wide from the outside wall. Fencing is at most 1.3 m high; a screen wall of 1.8 m may stand between neighbouring PES. Covers stay out of the setback.
- **Applies to:** Ground-floor homes with a PES using the bonus.
- **Source:** URA Development Control handbook, Flats and Condominiums, Balconies, PES, PRT and Indoor Recreation Spaces (last updated 6 July 2026), Table 1 · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/balconies-pes-prt/
- **Quote:** "Developers shall install a 2m wide (minimum) cover from the external wall"; "shall not exceed 1.3m in height"; "A 1.8m screening wall may be proposed between PES"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Cover depth, fence height, position against the setback line. The app must know: fence and cover heights; setback line.
- **Owner note:**

#### HOM-41 · Private roof terraces (PRT)

- **Rule:** Private roof terraces are on the flat roof, not on top of an attic. Where the storey limit is used up, covers stay inside a 45-degree line from the roof edge and are at most 5 m high. Structures stay open-sided.
- **Applies to:** Penthouses with a PRT using the bonus.
- **Source:** URA Development Control handbook, Flats and Condominiums, Balconies, PES, PRT and Indoor Recreation Spaces (last updated 6 July 2026), Table 2 · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/balconies-pes-prt/
- **Quote:** "Private roof terraces may be allowed on the flat roof of a building"; "The structures shall not exceed 5m at any point"; "any structures shall remain open-sided"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Height and position of covers on a private roof. The app must know: storey limit; roof edge.
- **Owner note:**

#### HOM-42 · Air-conditioner ledges and floor area

- **Rule:** An air-conditioner ledge that is not strata area is left out of floor area up to 3.0 m from the outside wall; the part beyond counts. A ledge that is strata area counts.
- **Applies to:** All ledges.
- **Source:** URA Development Control handbook, GFA, Ledges (last updated 26 November 2026), Air-Conditioner Ledges · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/gross-floor-area/ledges/
- **Quote:** "Non-strata AC ledges not exceeding 3.0m in width (as measured perpendicularly from the external wall) are not computed as GFA"; "that are included as strata area will be computed as GFA"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Ledge depth from the wall; strata or common. The app must know: whether ledges are sold as strata area.
- **Caution:** Newer than QS-03 and agrees with it for strata ledges; QS-03 does not give the 3.0 m limit for common ledges.
- **Owner note:**

#### HOM-43 · Reaching and working on an air-conditioner ledge

- **Rule:** Reach the ledge by an opening at least 900 mm high by 600 mm wide with its bottom no higher than 1.1 m above the floor. The ledge has a barrier at least 1 m high. Clear space: 350 mm in front, 200 mm behind, 350 mm on the control side, 100 mm on the other. Units are not stacked. A 600 mm by 600 mm landing earns a point.
- **Applies to:** New residential buildings going for this Green Mark section; good practice for others.
- **Source:** BCA Green Mark 2021, Maintainability, Residential Buildings Technical Guide, Version 2.1 (12 Aug 2024), items 3.1.1 and 3.1.2, printed p. 83 and 84, PDF p. 83 · https://isomer-user-content.by.gov.sg/338/fb2d39ab-d920-4ce6-828e-0cd4f155267d/20240812_mt-section-rb-technical-guide_version-2-1743c643c0f76419093dc0716f4e2fa64.pdf
- **Quote:** "The outdoor units must not be stacked"; "Min clear space in front of the CU: 350 mm"; "Min clear space at the back of CU: 200 mm"; "minimum height of 1 meter"
- **Checked:** Read at source. Guide, not a mandatory code. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Ledge depth is at least unit depth plus 550 mm; a window or door opens to it. The app must know: condenser size and number.
- **Caution:** Voluntary scheme. URA says ledges "should continue to comply with" BCA maintainability guidelines, so it is a sensible default. BCA's residential Design for Maintainability Guide (A1.9 to A1.11) says "sufficient" space and a 1 m barrier with no clearances.
- **Owner note:**

#### HOM-44 · Concrete ledges

- **Rule:** A reinforced concrete ledge for sun-shading or firefighting is left out of floor area up to 3.0 m wide if it has no railing or parapet and is on the outside face.
- **Applies to:** All buildings.
- **Source:** URA Development Control handbook, GFA, Ledges (last updated 26 November 2026), Reinforced Concrete Ledge · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/gross-floor-area/ledges/
- **Quote:** "Does not exceed 3.0m in width"; "No railing or parapet wall"; "Located at the external façade"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Ledge depth; no railing drawn on it. The app must know: purpose of the ledge.
- **Caution:** Fits QS-11, which gives 3 m for roof eaves and sun shades.
- **Owner note:**

#### HOM-45 · Planters

- **Rule:** Private planter boxes in strata units count as floor area. Communal ones are left out if at most 1.0 m wide, at least 500 mm deep and on the outside of the building; if any test fails the whole planter counts.
- **Applies to:** All buildings.
- **Source:** URA Development Control handbook, GFA, Planter Boxes (last updated 6 June 2026) · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/gross-floor-area/planter-boxes/
- **Quote:** "Private planter boxes located within strata units of both residential and non-residential developments are included as GFA"; "Maximum width of 1.0m"; "Minimum depth of 500mm"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Planter width and owner. The app must know: common or private.
- **Owner note:**

#### HOM-46 · Bay windows and recessed windows

- **Rule:** A bay window is a raised window no wider than one structural bay that projects at least 0.5 m above the floor. It counts as floor area.
- **Applies to:** All homes.
- **Source:** URA Development Control handbook, GFA, Bay Windows (last updated 6 June 2026) · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/gross-floor-area/bay-windows/
- **Quote:** "cantilevered at least 0.5m high from the floor"; "except those approved before 1st January 2009, are included as GFA"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Add bay window area to GFA. The app must know: bay window sill height.
- **Caution:** URA's Recessed Windows page (last updated 6 June 2026) also counts the area under a recessed window whatever its height. The lowest 75 mm of a bay window may not open (Approved Document H.3.4.2).
- **Owner note:**

### Layout of the site

#### HOM-47 · Site coverage

- **Rule:** Site coverage is at most 50% of the net site area. It includes every structure more than 1 m above ground, seen from above.
- **Applies to:** Flats and condominiums.
- **Source:** URA Development Control handbook, Flats and Condominiums, Site Coverage (last updated 7 June 2026) · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/site-coverage/
- **Quote:** "The maximum site coverage for flats and condominiums is 50%."; "that protrude more than 1m from the ground"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Outline of all structures over 1 m high, divided by net site area. The app must know: net site area; ground level.
- **Owner note:**

#### HOM-48 · Greenery and shared landscape

- **Rule:** Outside the Strategic Areas a development provides the greenery in the table. It is planted, permanent and common property. In Strategic Areas the landscape equals the site area (70% in some places), with planting of at least 40% of the site.
- **Applies to:** Flats and condominiums, islandwide.
- **Source:** URA Development Control handbook, Flats and Condominiums, Greenery (last updated 7 June 2026), Table 4; Table 1 for Strategic Areas · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/greenery/
- **Quote:** "Overall Greenery Provision"; "The LRAs shall form part of the common property"
- **Checked:** Read at source. The table was read from the source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Planted area as a share of the site; ground-level share. The app must know: plot ratio; whether in a Strategic Area; planted areas.
- **Caution:** No separate figure for "communal open space" was found on the URA flats and condominium pages; this and the site coverage cap do that job.
- **Owner note:**

| | Plot ratio up to 1.4 | Over 1.4 and under 2.8 | 2.8 and over |
|---|---|---|---|
| All greenery, share of site | 30% | 35% | 40% |
| On the ground, share of site | 20% | 30% | 35% |
| Green Plot Ratio | 3 | 3.5 | 4 |

#### HOM-49 · Setback from the neighbour's boundary

- **Rule:** The setback from a common boundary depends on storeys and on whether the project is flats or a condominium, as in the table. A planting strip at least 2 m wide runs along every common boundary.
- **Applies to:** Flats and condominiums.
- **Source:** URA Development Control handbook, Flats and Condominiums, Building Setback from Boundary (last updated 30 November 2026), Table 2 · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/setback/
- **Quote:** "A 2m-wide (minimum) peripheral planting verge is to be provided along all common boundaries of the development site."; "Common Boundary Setback for Condominiums"
- **Checked:** Read at source. The table was read from the source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Nearest distance from the boundary to an outside wall against the table row. The app must know: storeys; flats or condominium; common or road boundary.
- **Caution:** Fills the gap noted in ARC-64. The page shows merged cells for flats up to 4 storeys; 3.0 m covers storeys 1 to 4, confirmed from the page's own table code on 26 Dec 2026.
- **Owner note:**

| Storeys | Flats, m | Condominium, m |
|---|---|---|
| 1 | 3.0 | 3.0 |
| 2 | 3.0 | 3.0 |
| 3 | 3.0 | 3.4 |
| 4 | 3.0 | 3.8 |
| 5 | 3.3 | 4.7 |
| 6 | 3.6 | 5.5 |
| 7 | 3.9 | 6.4 |
| 8 | 4.2 | 7.2 |
| 9 | 4.5 | 8.0 |
| 10 | 4.8 | 8.7 |
| 11 | 5.1 | 9.0 |
| 12 | 5.4 | 9.2 |
| 13 | 5.7 | 9.5 |
| 14 | 6.0 | 9.8 |
| 15 | 6.3 | 10.1 |
| 16 | 6.6 | 10.3 |
| 17 | 6.9 | 10.6 |
| 18 | 7.2 | 10.8 |
| 19 | 7.5 | 11.1 |
| 20 | 7.8 | 11.3 |
| 21 | 8.1 | 11.6 |
| 22 | 8.4 | 11.8 |
| 23 | 8.7 | 12.1 |
| 24 | 9.0 | 12.4 |
| 25 | 9.3 | 12.7 |
| 26 | 9.6 | 12.9 |
| 27 | 9.9 | 13.2 |
| 28 | 10.2 | 13.4 |
| 29 | 10.5 | 13.7 |
| 30 | 10.8 | 14.0 |
| 31 | 11.1 | 14.2 |
| 32 | 11.4 | 14.5 |
| 33 | 11.7 | 14.7 |
| 34 | 12.0 | 15.0 |
| 35 | 12.3 | 15.2 |
| 36 and above | 12.6 | 15.5 |

#### HOM-50 · Setback from bungalow areas

- **Rule:** Next to a Good Class Bungalow Area: 1 to 2 storeys, 3 m or the road buffer; 3 to 5 storeys, 25 m; 6 to 35 storeys, 1 m more for each storey (6 storeys, 26 m); 36 and above, 56 m.
- **Applies to:** Sites on the edge of a Good Class Bungalow Area.
- **Source:** URA Development Control handbook, Flats and Condominiums, Building Setback from Boundary (last updated 30 November 2026), Table 3 · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/setback/
- **Quote:** "Setback is increased by 1m beyond 25m for each storey height"; "a 6 storey flat shall set back 26m"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Distance to that boundary by storeys. The app must know: whether a boundary adjoins such an area.
- **Owner note:**

#### HOM-51 · Space between blocks

- **Rule:** Blocks are at least the distance in the table apart; the taller block sets it. Blocks closer than that are treated as a single block.
- **Applies to:** Two or more residential blocks on a site.
- **Source:** URA Development Control handbook, Flats and Condominiums, Building Length (last updated 7 June 2026), Table 1 · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/building-length/
- **Quote:** "If 2 or more blocks are unable to meet the minimum building spacing, the blocks shall be treated as a single block."; "the height of the taller block shall be used"
- **Checked:** Read at source. The table was read from the source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Nearest distance between block outlines. The app must know: block heights.
- **Owner note:**

| Storeys | Height | Least spacing |
|---|---|---|
| 1 to 18 | up to 68 m | 10 m |
| 19 to 24 | over 68 m to 90 m | 12 m |
| over 24 | over 90 m | 15 m |

#### HOM-52 · Longest block

- **Rule:** For blocks of 8 storeys or more, URA plots length against height in three zones: acceptable, intervention (reviewed in detail) and undesirable (not likely to be supported). Edges read from the chart are in the table.
- **Applies to:** Flats and condominiums of at least 8 storeys.
- **Source:** URA Development Control handbook, Flats and Condominiums, Building Length (last updated 7 June 2026), chart "Framework for Building Height and Building Length" · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/building-length/
- **Quote:** "of flats and condominium developments of at least 8 storeys"; "Such developments are not likely to be supported."
- **Checked:** Read at source. Read again twice on 26 Dec 2026 from the enlarged chart, each time from a different part of it. Both readings agree with each other and with the table: every step has its storeys and its length printed beside it, so nothing is judged by eye. Up to 12 storeys the chart shows no undesirable zone.
- **Status:** In use
- **App check:** Block length against the row for its storeys. The app must know: block length and storeys.
- **Caution:** Held back by the owner on 26 Dec 2026 until read again. It has been; it waits for their word. The acceptable zone has no upper length below 8 storeys. The chart is guidance: URA judges a block in the middle zone case by case.
- **Owner note:**

| Storeys | Acceptable up to | Undesirable beyond |
|---|---|---|
| 8 to 12 | 130 m | no edge on the chart |
| over 12 to 18 | 90 m | 175 m |
| over 18 to 24 | 75 m | 150 m |
| over 24 to 36 | 60 m | 125 m |
| over 36 | 60 m | 100 m |

#### HOM-53 · What may poke into a setback

- **Rule:** Bay windows, planters, air-conditioner ledges and similar features may project 0.5 m into the road buffer or the common boundary setback. Roof eaves may project if clear of the green buffer and the 2 m planting strip.
- **Applies to:** Flats and condominiums.
- **Source:** URA Development Control handbook, Flats and Condominiums, Building Setback from Boundary (last updated 30 November 2026), Table 6 · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/setback/
- **Quote:** "Allowed to protrude 0.5m into road buffer"; "Allowed to protrude 0.5m into setback from common boundary"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Projection of each feature past the setback line. The app must know: setback lines.
- **Caution:** In the web table, cells are merged. Balconies are not in the list, so treat a balcony as part of the building.
- **Owner note:**

#### HOM-54 · Pools, bin centres, substations and courts near the boundary

- **Rule:** Each kind of small structure has its own distance from the road and from other boundaries, and its own height limit, as in the table. Where the table says "case by case", URA gives no figure.
- **Applies to:** Pools, bin centres, substations, guardhouses and courts in a condominium.
- **Source:** URA Development Control handbook, Flats and Condominiums, Ancillary Structures (last updated 7 June 2026), Table 1 · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/ancillary-structures/
- **Quote:** "Sunken Swimming Pool"; "5m from Category 1 & 2 roads"; "3m from Category 3 – 5 roads"; "2.6m if located within the green buffer"
- **Checked:** Read at source, corrected: the draft said that all minor structures are at least 2 m from other boundaries. Read again twice on 26 Dec 2026: from the page's table drawn large with its merged cells, then from URA's own diagram on the page. Both agree: the 2 m covers raised pools, water tanks, sunken pools and substations only. A bin centre, bin point, meter compartment, guardhouse, generator and tennis court have no figure there.
- **Status:** In use
- **App check:** Distance from each structure to each boundary. The app must know: road category; which boundary is the road.
- **Caution:** Held back by the owner on 26 Dec 2026 until read again. It has been, and it was partly wrong; it waits for their word. The diagram adds that these structures are generally not allowed in the green buffer or the planting strip.
- **Owner note:**

| Structure | From the road | From other boundaries | Height |
|---|---|---|---|
| Raised swimming pool | the road buffer | 2 m | no limit given |
| Water tank and pump | the road buffer | 2 m | no limit given |
| Sunken swimming pool | 5 m, Category 1 and 2; 3 m, Category 3 to 5 | 2 m | no limit given |
| Electrical substation | 5 m, Category 1 and 2; 3 m, Category 3 to 5 | 2 m | 6 m |
| Bin centre | 5 m, Category 1 and 2; 3 m, Category 3 to 5 | case by case | 6 m |
| Bin point, meter compartment | case by case | case by case | 1.8 m in the green buffer |
| Guardhouse | case by case | case by case | 2.6 m in the green buffer |
| Generator set, tennis court | case by case | case by case | case by case |

#### HOM-55 · Basements near the boundary

- **Rule:** A basement that shows above ground stops at the road buffer and the building setback. A sunken one may go to the road reserve line and the lot boundary if it is at least 2 m below ground under the green buffer and the planting strip.
- **Applies to:** Basement car parks.
- **Source:** URA Development Control handbook, Flats and Condominiums, Basements (last updated 7 June 2026), Table 1 · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/basements/
- **Quote:** "Up to the site lot boundary, provided"; "is submerged at least 2m or more below the ground level"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Basement outline and top level against setback lines. The app must know: basement roof level; ground level.
- **Owner note:**

#### HOM-56 · Landscaped deck over a car park

- **Rule:** A landscape deck over parking needs a site of at least 4,000 m2, a plot ratio above 1.4, and no landed housing area beside it. Over 5 m it counts as a storey and in site coverage. At least 30% of the deck is planted with 500 mm of soil, and at least 50% of each side wall is hidden by planting or earth.
- **Applies to:** Condominiums with a raised landscaped car park.
- **Source:** URA Development Control handbook, Flats and Condominiums, Landscape Deck (last updated 7 June 2026), Table 1 · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/landscape-deck/
- **Quote:** "If the landscape deck exceeds 5m in height as measured from the platform level, it shall be counted as an additional storey"; "At least 30% (minimum) of the deck surfaces shall be provided with greenery"; "Minimum site area of 4,000sqm"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Deck height; planted share; site conditions. The app must know: platform level; neighbours; planted area.
- **Owner note:**

#### HOM-57 · Sky terraces

- **Rule:** A sky terrace is left out of floor area within a 45-degree line if at least 5.0 m deep, at least 40% open around the edge (60% for a predominant sky terrace), planted, and shared. Where it takes at least 60% of the floor plate, that storey may be 5.0 m high.
- **Applies to:** Communal sky terraces in flats and condominiums.
- **Source:** URA Development Control handbook, GFA, Sky Terraces (last updated 6 June 2026), Table 1; storey height from the Building Height page · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/gross-floor-area/sky-terraces/
- **Quote:** "The proposed depth of the sky terrace shall be minimally 5.0m throughout"; "At least 40% of the perimeter of the sky terrace is to remain open"; "shall serve a minimum of 2 strata units"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Depth, open edge share, floor share. The app must know: which spaces are communal; parapet height (up to 1.3 m counts as open).
- **Caution:** Adds to ARC-31, which has 3.6 m for typical storeys. Extra total height for these floors is in Table 4 of the Building Height page.
- **Owner note:**

#### HOM-58 · Clubhouse and gym bonus

- **Rule:** Communal indoor recreation spaces may be counted over the plot ratio, up to 1% of residential floor area, if they are more than 0.6% of it or 10 m2, whichever is higher. They stay common property.
- **Applies to:** Private flats and condominiums.
- **Source:** URA Development Control handbook, Flats and Condominiums, Balconies, PES, PRT and Indoor Recreation Spaces (last updated 6 July 2026), Indoor Recreation Spaces · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/balconies-pes-prt/
- **Quote:** "provided such spaces are more than 0.6% of the total proposed residential GFA"; "shall be capped at 1% of the total proposed residential GFA"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Area of shared indoor rooms against 0.6% and 1%. The app must know: which rooms are communal.
- **Owner note:**

#### HOM-59 · Pools and roof gardens as floor area

- **Rule:** A covered swimming pool counts as floor area. An open-to-sky communal roof terrace does not, but covered parts of it do (URA GFA, Communal Roof Terrace, last updated 6 June 2026).
- **Applies to:** Condominium facilities.
- **Source:** URA Development Control handbook, GFA, Swimming Pool (last updated 6 June 2026) · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/gross-floor-area/swimming-pool/
- **Quote:** "Covered swimming pool is included as GFA."
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Roof or floor above the pool. The app must know: what is above the pool.
- **Owner note:**

#### HOM-60 · Refuse chutes and chambers as floor area

- **Rule:** Refuse chutes are left out of floor area. Refuse and discharge valve chambers are left out in a fully sunken basement car park, or elsewhere with headroom up to 1.8 m.
- **Applies to:** Residential blocks.
- **Source:** URA Development Control handbook, GFA, Refuse Chambers and Refuse Chutes (last updated 6 June 2026) · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/gross-floor-area/refuse-chambers-and-refuse-chutes/
- **Quote:** "Refuse chutes are excluded from GFA."; "with headroom of up to 1.8m are excluded from GFA"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Chamber position and height. The app must know: chamber headroom.
- **Owner note:**

### Rooms: height, daylight and air

#### HOM-61 · Ceiling height

- **Rule:** Rooms and spaces have a ceiling at least 2.4 m above the finished floor, to the slab or false ceiling, whichever is lower. Corridors, lobbies, bathrooms, dropped beams or ducts and stores up to 6 m2 are let off, but keep 2.0 m headroom (stores excepted).
- **Applies to:** All buildings.
- **Source:** BCA Approved Document, Acceptable Solutions, Version 7.08 (Oct 2025), para C.2.2, C.2.3 and C.3.3.1, p. 13 and 15, PDF p. 36, PDF p. 38 · https://isomer-user-content.by.gov.sg/338/9b829cff-5743-47b1-8fbf-b4c8f426d6df/approved-document-v7-07.pdf
- **Quote:** "The ceiling height of rooms and spaces shall not be less than 2.4 metres."; "any corridor or lobby"; "any store room not exceeding an area of 6 square metres"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Storey height less slab and ceiling drop, room by room. The app must know: slab thickness; false ceiling level.
- **Caution:** Adds to ARC-51, which gives 2.0 m headroom only.
- **Owner note:**

#### HOM-62 · Daylight in every room

- **Rule:** Homes have natural light. Windows or openings give a light area of at least 10% of the floor area of the room. Toilets, bathrooms, store rooms, basements and civil defence shelters may use artificial light.
- **Applies to:** Homes, except those built by owners for their own use.
- **Source:** BCA Approved Document, Acceptable Solutions, Version 7.08 (Oct 2025), para F.2.2, F.2.3 and F.3.2.1, p. 25, PDF p. 48 · https://isomer-user-content.by.gov.sg/338/9b829cff-5743-47b1-8fbf-b4c8f426d6df/approved-document-v7-07.pdf
- **Quote:** "shall be provided with natural lighting"; "not less than 10% of the"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Window area divided by floor area for bedrooms, living, dining, study and kitchen. The app must know: window width and height; room area.
- **Caution:** An open plan is one room for the sum. A kitchen or study with no window of its own fails unless it is open to a lit space.
- **Owner note:**

#### HOM-63 · Fresh air in every room

- **Rule:** Homes are naturally ventilated, with openings of at least 5% of the floor area of each room. Mechanical air may serve toilets and bathrooms, shared gyms, clubhouses, basements and shelters. Stores, private lift lobbies and walk-in wardrobes up to 6 m2 need none.
- **Applies to:** Homes, except those built by owners for their own use.
- **Source:** BCA Approved Document, Acceptable Solutions, Version 7.08 (Oct 2025), para G.2.2 to G.2.4 and G.3.2.1, p. 26 and 27, PDF p. 18, PDF p. 49, PDF p. 50 · https://isomer-user-content.by.gov.sg/338/9b829cff-5743-47b1-8fbf-b4c8f426d6df/approved-document-v7-07.pdf
- **Quote:** "shall be provided with natural ventilation"; "any walk-in wardrobe"; "5% of the floor area of the room or space required to be ventilated"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Openable window area over floor area for each room; whole opening for a side-hung window, half for fixed louvres, half for a two-panel slider. The app must know: window type and openable part.
- **Caution:** SVC-D05 has the 5% or SS 553 choice for any building. For homes the choice is not free: air-conditioning does not replace windows. For restricted casements Version 7.08 uses width x height x sine of the angle; the 2024 handbook used 0% under 30 degrees and 50% above.
- **Owner note:**

#### HOM-64 · Where windows may open

- **Rule:** Windows for natural air open to the outside, to an air well at least 3.0 m wide, or to a recess at least 3.0 m wide where the window is more than 3.0 m in from the outside wall. An air well is at least 10 m2 up to 30 m high, plus 1 m2 for each further 3 m or part.
- **Applies to:** Rooms with natural air.
- **Source:** BCA Approved Document, Acceptable Solutions, Version 7.08 (Oct 2025), para G.3.2.2 and Table G.3.2.2(a), p. 28, PDF p. 11 · https://isomer-user-content.by.gov.sg/338/9b829cff-5743-47b1-8fbf-b4c8f426d6df/approved-document-v7-07.pdf
- **Quote:** "an airwell with a minimum width of 3.0m"; "a recess, exceeding 3.0m from the external building wall, and of minimum"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** For each window: is the space outside it open; width and depth of the recess; air well area by height. The app must know: outside line of the building; air well height.
- **Caution:** The 2024 handbook says yards and air-conditioner ledges are not counted when measuring the 3 m.
- **Owner note:**

#### HOM-65 · Depth of a naturally aired room

- **Rule:** No part of a naturally ventilated room is more than 12 m from a window or opening that ventilates it.
- **Applies to:** Rooms with natural air.
- **Source:** BCA Approved Document, Acceptable Solutions, Version 7.08 (Oct 2025), para G.3.2.3, p. 29, PDF p. 11 · https://isomer-user-content.by.gov.sg/338/9b829cff-5743-47b1-8fbf-b4c8f426d6df/approved-document-v7-07.pdf
- **Quote:** "shall be located more than 12 metres from any window or"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Furthest point of the room from its window. The app must know: room outline; windows.
- **Owner note:**

#### HOM-66 · When a lift is needed

- **Rule:** A building of 5 or more storeys, counting the ground level and basements, has at least one passenger lift.
- **Applies to:** All buildings.
- **Source:** BCA Approved Document, Acceptable Solutions, Version 7.08 (Oct 2025), para K.2.1, p. 38, PDF p. 61 · https://isomer-user-content.by.gov.sg/338/9b829cff-5743-47b1-8fbf-b4c8f426d6df/approved-document-v7-07.pdf
- **Quote:** "A building comprising 5 or more storeys (including the ground level and any"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Count storeys and basements; look for a lift. The app must know: storey count.
- **Owner note:**

### Access for everyone

#### HOM-67 · Sheltered drop-off to every block

- **Rule:** There is at least one accessible, sheltered alighting and boarding point with direct sheltered access to every block, and seats that leave room for wheelchairs.
- **Applies to:** Residential developments.
- **Source:** BCA Code on Accessibility in the Built Environment 2025, Version 1.1 (1 Mar 2026), cl. 7.1.1, p. 94, PDF p. 94 · https://go.gov.sg/bca-coa2025
- **Quote:** "with direct sheltered access to every block of the residential development"; "with seats that do not impede the movement of the wheelchair user"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** A covered path from the drop-off to each block lobby. The app must know: covered walkways; drop-off position.
- **Caution:** Applies to projects under the 2025 code (ARC-40).
- **Owner note:**

#### HOM-68 · Front door of a home for a wheelchair

- **Rule:** The entrance door of every home is at least 850 mm clear; one leaf of a double door meets this. Inside: a clear floor of 1250 mm wide by 1500 mm deep and 450 mm beside the leading edge. On the push side, 300 mm beside the leading edge.
- **Applies to:** At least one entrance of every home.
- **Source:** BCA Code on Accessibility in the Built Environment 2025, Version 1.1 (1 Mar 2026), cl. 7.1.5, 7.2.1 and 7.2.2, p. 94 and 95, PDF p. 95 · https://go.gov.sg/bca-coa2025
- **Quote:** "The doorway of the entrance must be at least 850 mm for a single leaf door"; "minimum clear floor space of 1250 mm wide by 1500 mm"; "on the push side, have a minimum space of 300 mm"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Clear width of the entrance door; free floor rectangle behind it; wall length beside the handle. The app must know: door leaf and frame sizes; built-in furniture near the door.
- **Owner note:**

#### HOM-69 · Step at the front door

- **Rule:** The level difference between the home and the shared corridor is at most 50 mm. Where it is over 25 mm the raised part is non-structural and easy to remove.
- **Applies to:** Every home.
- **Source:** BCA Code on Accessibility in the Built Environment 2025, Version 1.1 (1 Mar 2026), cl. 7.2.3, p. 95, PDF p. 95 · https://go.gov.sg/bca-coa2025
- **Quote:** "must not exceed 50 mm"; "exceeds 25 mm, the raised level fronting the entrance must consist of non-structural"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Floor levels on each side of the entrance. The app must know: finished floor levels.
- **Owner note:**

#### HOM-70 · One adaptable bathroom

- **Rule:** At least one bathroom with a WC, basin and shower is on the entrance level. It has a 1000 mm wide passage from the door to the WC and basin, a clear 1000 by 1000 mm in front of the WC, 450 mm from the WC centre to one side, and a step of at most 25 mm at the door.
- **Applies to:** Every home.
- **Source:** BCA Code on Accessibility in the Built Environment 2025, Version 1.1 (1 Mar 2026), cl. 7.1.6, 7.3.1, 7.3.2 and 7.3.4, p. 94 and 97, PDF p. 97 · https://go.gov.sg/bca-coa2025
- **Quote:** "at the same level as the entrance of the unit"; "1000 mm by 1000 mm at the front edge of"; "provide at least 450 mm clear space on one side of the water closet"; "no change in level of more than 25 mm"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** One bathroom in each home passes the clear spaces. The app must know: fixture positions; which level the entrance is on.
- **Owner note:**

#### HOM-71 · Way to the adaptable bathroom

- **Rule:** The route is at least 1000 mm clear. Outside a doorway where the route turns, the clear floor depends on the door, as in the table.
- **Applies to:** Every home.
- **Source:** BCA Code on Accessibility in the Built Environment 2025, Version 1.1 (1 Mar 2026), cl. 7.1.7, 7.3.3 and Table 7, p. 94 and 97, PDF p. 94 · https://go.gov.sg/bca-coa2025
- **Quote:** "must be at least 1000 mm and must be in accordance"
- **Checked:** Read at source. The table was read from the source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Corridor width in the home; free square centred on the doorway. The app must know: door clear widths.
- **Owner note:**

| Clear door width | Clear floor outside the door |
|---|---|
| 900 mm or wider | 1000 x 1000 mm |
| 850 mm | 1100 x 1100 mm |
| 800 mm | 1200 x 1200 mm |

#### HOM-72 · Switches and sockets in homes

- **Rule:** Switches and socket outlets in homes are between 450 mm and 1200 mm from the floor to their centre line. Sockets for dedicated uses are let off by the note to the clause.
- **Applies to:** Every home.
- **Source:** BCA Code on Accessibility in the Built Environment 2025, Version 1.1 (1 Mar 2026), cl. 7.4.1, p. 98, PDF p. 74 · https://go.gov.sg/bca-coa2025
- **Quote:** "between 450 mm"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Mounting height on the electrical plan. The app must know: symbol heights.
- **Owner note:**

### Household shelter: what was missing

#### HOM-73 · Shelter set in from the edge of the building

- **Rule:** Each shelter wall is set back from the edge of the ceiling slab above it (the External Building Line) by at least the table. Setbacks can be cut by beams along the edge or shielding walls (cl. 2.4.4 and 2.4.5).
- **Applies to:** Every household shelter.
- **Source:** SCDF Technical Requirements for Household Shelters 2023 (TRHS 2023), cl. 2.4.1a, 2.4.3a and Table 2.4.3(a), PDF p. 11, PDF p. 30, PDF p. 31 · https://www.scdf.gov.sg/docs/default-source/cd-shelter-(docs)/technical-requirements-for-household-shelters-2023.pdf
- **Quote:** "Distance from external face of a HS wall to the nearest EBL."; "The HS walls shall be located at minimum setback distances from the EBL."
- **Checked:** Read at source. The table was read from the source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Distance from each shelter wall to the edge of the slab above. The app must know: storey height; slab edge; down-hang beams.
- **Caution:** This decides where a shelter can go in a home: normally deep in the plan, not on the facade. The source runs to storey heights of 10 m. The table heading in the source says "SS"; the clause says HS.
- **Owner note:**

| Storey height | Wall with the door | Other walls |
|---|---|---|
| 2500 to 2800 mm | 2750 mm | 2000 mm |
| over 2800 to 3100 mm | 2900 mm | 2200 mm |
| over 3100 to 3200 mm | 2950 mm | 2300 mm |
| over 3200 to 3400 mm | 3050 mm | 2400 mm |
| over 3400 to 3500 mm | 3100 mm | 2500 mm |
| over 3500 to 4000 mm | 3300 mm | 2700 mm |

#### HOM-74 · Shelters stack

- **Rule:** In a building of more than one storey the shelters form a vertical tower with walls carried to the foundation. At most a third of storeys, or five, may have a larger shelter, with one wall moved.
- **Applies to:** Every household shelter in a block.
- **Source:** SCDF Technical Requirements for Household Shelters 2023 (TRHS 2023), cl. 2.4.2a and b, PDF p. 29 · https://www.scdf.gov.sg/docs/default-source/cd-shelter-(docs)/technical-requirements-for-household-shelters-2023.pdf
- **Quote:** "shall be located one on top of the other to form a vertical tower"; "capped at 5 larger HS, whichever is lesser"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Caution:** The source says "whichever is lesser": the smaller of a third of the storeys and five. The rule line above does not say so.
- **Status:** In use
- **App check:** Shelter outline is the same on every storey. The app must know: shelter position on each storey.
- **Owner note:**

#### HOM-75 · Shelter walls and slabs

- **Rule:** For non-landed homes with storeys up to 4 m, wall thickness follows clear height and setback, as in the table. The wall between two shelters is 200 mm. The top shelter's roof slab is 300 mm, slabs between shelters 175 mm, and the bottom floor slab 200 mm.
- **Applies to:** Household shelters in flats.
- **Source:** SCDF Technical Requirements for Household Shelters 2023 (TRHS 2023), cl. 2.3.1a and c, Table 2.3.1(b), cl. 2.3.2a to c, PDF p. 18, PDF p. 21, PDF p. 22 · https://www.scdf.gov.sg/docs/default-source/cd-shelter-(docs)/technical-requirements-for-household-shelters-2023.pdf
- **Quote:** "for non-landed and landed cluster housing developments shall be 200mm thick"; "Ceiling slab of top-most HS in non-landed development - 300mm"; "Slab between 2 HS - 175mm"
- **Checked:** Read at source. The table was read from the source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Wall thickness of the shelter by clear height and setback. The app must know: clear height; setback.
- **Caution:** The source's first row reads "2400 to 3400" clear height, which overlaps the next two; the matching rows for taller storeys read 2400 to 3000. The table below uses 3000. Confirm with SCDF.
- **Owner note:**

| Shelter clear height | Setback up to 6 m | Setback over 6 m |
|---|---|---|
| 2400 to 3000 mm | 250 mm | 200 mm |
| over 3000 to 3200 mm | 275 mm | 225 mm |
| over 3200 to 3900 mm | 300 mm | 250 mm |

#### HOM-76 · Shelter door

- **Rule:** The shelter door opening is 700 mm wide by 1900 mm high, with a reinforced concrete nib of at least 150 mm beside the frame.
- **Applies to:** Every household shelter.
- **Source:** SCDF Technical Requirements for Household Shelters 2023 (TRHS 2023), cl. 2.5.1a and 2.5.2a, PDF p. 56 · https://www.scdf.gov.sg/docs/default-source/cd-shelter-(docs)/technical-requirements-for-household-shelters-2023.pdf
- **Quote:** "700mm (W) x 1900mm (H)"; "minimum 150mm reinforced concrete nib"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Door width on a shelter is 700 mm; wall left beside it is 150 mm or more. The app must know: which room is the shelter.
- **Caution:** The door is too narrow for a wheelchair, so it must not be on the route to the adaptable bathroom.
- **Owner note:**

### Refuse and recycling: what was missing

#### HOM-77 · Recycling point for each block

- **Rule:** Each residential block has a designated recycling point. A main point, separate from the refuse system, is reachable by a collection vehicle.
- **Applies to:** Strata developments with homes.
- **Source:** NEA Code of Practice on Environmental Health, 2025 Edition, cl. 6.3 and 6.3(a), printed p. 26 and 27, PDF p. 33 · https://assets.app.optical.gov.sg/nea/production/published/collections/content_resource/0853e061-c4b0-483c-9b6b-3067ee556178/5261e7ff-db8b-43fa-a7ff-fbdeacf25407.pdf
- **Quote:** "All premises shall be provided with a designated recycling point for each residential"; "The main recycling point shall be separate and independent from"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** A recycling point in or near each block; a main point beside the access road. The app must know: block and road positions.
- **Caution:** Chutes, chambers, bin centre, trucks and pneumatic waste are already in MEC-24 to MEC-28.
- **Owner note:**

### Swimming pools

#### HOM-78 · Clear strip around a pool

- **Rule:** A pool deeper than 0.6 m has a continuous strip at least 1 m wide around its edge for cleaning. If not, circles of 7 m radius drawn from the 1 m strips that remain must cover the whole pool (depths up to 1.2 m); deeper pools use a worked-out radius.
- **Applies to:** Regulated pools, spa pools and water playgrounds.
- **Source:** NEA Code of Practice on Environmental Health, 2025 Edition, cl. 5.2.1(b)ii and Table 1, printed p. 20, PDF p. 26 · https://assets.app.optical.gov.sg/nea/production/published/collections/content_resource/0853e061-c4b0-483c-9b6b-3067ee556178/5261e7ff-db8b-43fa-a7ff-fbdeacf25407.pdf
- **Quote:** "A space of at least a continuous 1 metre buffer space along the perimeter"; "deeper than 0.6 metres"; "drawing circles with 7 metre radius along the perimeter"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Free strip around the pool; planters or walls within 1 m. The app must know: pool depth; deck obstacles.
- **Caution:** A rule about cleaning, not drowning. The code covers licensable pools; the environment ministry's written reply of 3 March 2025 says condominium pools are licensed ones.
- **Owner note:**

#### HOM-79 · Shower beside a pool

- **Rule:** At least one rinse shower stands next to each pool, and its water does not drain into the pool.
- **Applies to:** Regulated pools.
- **Source:** NEA Code of Practice on Environmental Health, 2025 Edition, cl. 5.2.1(d), printed p. 21, PDF p. 27 · https://assets.app.optical.gov.sg/nea/production/published/collections/content_resource/0853e061-c4b0-483c-9b6b-3067ee556178/5261e7ff-db8b-43fa-a7ff-fbdeacf25407.pdf
- **Quote:** "A minimum of one rinse shower"; "The rinse shower water shall not drain into the AF"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** A shower symbol near each pool. The app must know: shower positions.
- **Owner note:**

#### HOM-80 · Pool overflow and pump room

- **Rule:** A perimeter overflow covers at least 50% of the pool edge. Skimmers may be used where the water area is under 450 m2, one for every 13.5 m2. The filtration and pump room has at least 1.8 m clear headroom.
- **Applies to:** Regulated pools.
- **Source:** NEA Code of Practice on Environmental Health, 2025 Edition, cl. 5.2.1.1(c) and (d), cl. 5.2.1(k), printed p. 22 and 23, PDF p. 28, PDF p. 29 · https://assets.app.optical.gov.sg/nea/production/published/collections/content_resource/0853e061-c4b0-483c-9b6b-3067ee556178/5261e7ff-db8b-43fa-a7ff-fbdeacf25407.pdf
- **Quote:** "at least 50% of the perimeter"; "A minimum clear headroom of 1.8 metres"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Pump and filter room exists near the pool; its height. The app must know: plant room; pool area.
- **Caution:** The 1.8 m is lower than BCA's 2.0 m headroom (ARC-51), but plant rooms are let off that rule.
- **Owner note:**

### Parking: what was missing

#### HOM-81 · Bicycle lots

- **Rule:** Bicycle parking is at least 1 lot for every 4 homes in Zones 1 and 2 and 1 for every 6 in Zone 3, with no upper limit. Each location has at least 10 lots, away from car ramps where possible.
- **Applies to:** Residential developments.
- **Source:** LTA Code of Practice on Vehicle Parking Provision, 2019 Revised Edition, cl. 2.4; Appendix A, Table 1, item 1 (p. 73), PDF p. 36 · https://www.lta.gov.sg/content/dam/ltagov/industry_innovations/industry_matters/development_construction_resources/vehicle_parking/pdf/cop_on_vehicle_parking_provision_in_development_proposals_2019_edition.pdf
- **Quote:** "There should be, at least, 10 bicycle"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Lots drawn against homes and zone. The app must know: zone; number of homes.
- **Caution:** The table was read from the page picture. The motorcycle cell for homes is blank, so no motorcycle number is stated here.
- **Owner note:**

#### HOM-82 · Extra car lots count as floor area

- **Rule:** If LTA allows more lots than the upper bound, each surplus car lot counts as 35 m2 of floor area and each surplus motorcycle lot as 12 m2. A lot sold as part of a home also counts as floor area.
- **Applies to:** New residential and mixed-use developments.
- **Source:** URA Development Control handbook, Flats and Condominiums, Parking (last updated 16 October 2026), Provision of Surplus Parking in New Developments · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/parking/
- **Quote:** "each surplus car parking lot shall be computed as 35sqm GFA"; "Each surplus motor-cycle parking lot shall be computed as 12sqm GFA"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** Car lots above the ARC-55 upper bound times 35 m2, added to GFA. The app must know: zone; LTA waiver.
- **Owner note:**

#### HOM-83 · Space for moving house

- **Rule:** Residential developments need no loading and unloading bays, but the design leaves enough room for house moving and deliveries by heavy vehicles.
- **Applies to:** Residential developments.
- **Source:** LTA Code of Practice on Vehicle Parking Provision, 2019 Revised Edition, cl. 1.5, p. 8, PDF p. 8 · https://www.lta.gov.sg/content/dam/ltagov/industry_innovations/industry_matters/development_construction_resources/vehicle_parking/pdf/cop_on_vehicle_parking_provision_in_development_proposals_2019_edition.pdf
- **Quote:** "Although residential developments are not required to provide loading &"
- **Checked:** Read at source. Every figure checked a second time against the source, 26 Dec 2026.
- **Status:** In use
- **App check:** A lorry-sized space near each block lobby; advice only. The app must know: where lorries can stop.
- **Caution:** The clause gives no size.
- **Owner note:**

## Not read

### Read, and held back by the owner

### Not read

#### HOM-N01 · Pool depth marks and signs

- **Rule:** Not read. No figure is given.
- **Applies to:** Homes. Where depth figures and slope lines go on a pool. NEA's 2025 code does not set them; it points to two paid standards.
- **Source:** To open: SS 556 and SS 700 (paid Singapore Standards). The 2025 code names both at cl. 5.3(a) as references.
- **Checked:** Not read.
- **Status:** Not read
- **App check:** None.
- **Owner note:**

#### HOM-N02 · Barrier around a ground-level pool, lifeguards and rescue equipment

- **Rule:** Not read. No figure is given.
- **Applies to:** Homes. Whether a condominium pool needs a fence, gate or lifeguard. The BCA barrier rules read cover falling from a height, not falling into water. The ministry's answer on child safety at private pools opened as a page with no text.
- **Source:** To open: SS 700 (paid); Ministry of National Development oral answer on safety of children at private swimming pools, https://www.mnd.gov.sg/newsroom/speeches/view/oral-answer-by-ministry-of-national-development-on-safety-of-children-at-private-swimming-pools
- **Checked:** Not read.
- **Status:** Not read
- **App check:** None.
- **Owner note:**

#### HOM-N03 · Building Control Regulations 2003, the law itself

- **Rule:** Not read. No figure is given.
- **Applies to:** Homes. The Approved Document read here says how to meet the regulations. The regulations are the law behind it.
- **Source:** To open: https://sso.agc.gov.sg/SL/BCA1989-S666-2003 (the statutes site refuses automated reading; a person can open it)
- **Checked:** Not read.
- **Status:** Not read
- **App check:** None.
- **Owner note:**

#### HOM-N04 · Licensable Aquatic Facilities Regulations 2021

- **Rule:** Not read. No figure is given.
- **Applies to:** Homes. Which pools need a licence and who runs them. Only a ministry reply that mentions them was read.
- **Source:** To open: https://sso.agc.gov.sg/SL/EPHA1987-S644-2021 (same refusal)
- **Checked:** Not read.
- **Status:** Not read
- **App check:** None.
- **Owner note:**

#### HOM-N05 · Ventilation of car parks above ground

- **Rule:** Not read. No figure is given.
- **Applies to:** Homes. How open a multi-storey car park must be. The Approved Document points to a paid standard.
- **Source:** To open: SS 553 (paid)
- **Checked:** Not read.
- **Status:** Not read
- **App check:** None.
- **Owner note:**

#### HOM-N06 · Parking rates in car-lite areas (Zone 4)

- **Rule:** Not read. No figure is given.
- **Applies to:** Homes. LTA's 2019 table has no figures for them.
- **Source:** To open: LTA; ask for the site's own rate
- **Checked:** Not read.
- **Status:** Not read
- **App check:** None.
- **Owner note:**

#### HOM-N07 · Green buffer and roadside planting

- **Rule:** Not read. No figure is given.
- **Applies to:** Homes. NParks sets what may stand in the green buffer.
- **Source:** To open: NParks greenery provision guidelines
- **Checked:** Not read.
- **Status:** Not read
- **App check:** None.
- **Owner note:**

## Questions to ask the user

1. Is it flats, or a condominium with shared facilities? The setback and the least site area differ (HOM-30, HOM-49).
2. Is the site in the Central Area, in an estate on URA Maps 2 to 10, or in a Strategic Area? The number and mix of homes and the greenery differ (HOM-31 to HOM-33, HOM-48).
3. How many storeys, counting mezzanines, plant floors and refuge floors? Above 40 the refuge floor and fire lift rules start (HOM-19 to HOM-21).
4. What stands on each side: a road and its category, a neighbour, or a Good Class Bungalow Area (HOM-49, HOM-50)?
5. Is part of the site to be given up for a road or a drain (HOM-29, HOM-30, HOM-47)?
6. Do the homes have private lifts (HOM-18, HOM-22)?
7. Will the air-conditioner ledges be sold with the homes or stay common property (HOM-42)?
8. Is the roof used for a garden, pool or terrace (HOM-11, HOM-28)?
9. Which LTA parking zone is the site in (HOM-81)?

## Library items

| Item | Size | Source |
|---|---|---|
| Household shelter door opening | 700 x 1900 mm | TRHS 2023 cl. 2.5.1a (HOM-76) |
| Front door of a home | 850 mm clear minimum | COA 2025 cl. 7.2.1 (HOM-68) |
| Fire lift car above 40 storeys | 1700 deep x 1500 mm wide clear minimum | Fire Code 2023 cl. 9.2.2b.(1) (HOM-21) |
| Opening to an air-conditioner ledge | 900 high x 600 mm wide minimum | BCA Green Mark guide 3.1.1 (HOM-43), a guide |
| Clear space round an outdoor unit | 350 front, 200 back, 350 control side, 100 mm other side | BCA Green Mark guide 3.1.2 (HOM-43), a guide |

## Gaps

Still not sourced. Do not let the AI fill these from general knowledge.

- Pool depth marks, pool fences and lifeguards: the likely sources are paid standards (HOM-N01, HOM-N02).
- Whether the 7% bonus is shared by balconies, garden terraces and roof terraces, or allowed for each: the page does not say. Take the shared, safer reading (HOM-35).
- How storeys are counted at the 40-storey line: the code counts "storeys/ levels", so ask the fire safety engineer (HOM-19).
- Whether a site is in the Central Area, on URA Maps 2 to 10, in a Strategic Area, or in which parking zone: ask.
- Motorcycle lots for homes: the cell in LTA's table is blank (HOM-81).

### Already covered in the other rule files, not repeated here

| Subject | App rules |
|---|---|
| One stair or two; travel from the front door; 20 m inside a home; dead ends | ARC-02, ARC-03, ARC-07, ARC-08 |
| Stair and corridor widths, risers, treads, handrails, landings | ARC-36, ARC-43, ARC-44, ARC-47, ARC-50 |
| Fire engine road and accessway for flats | CNS-24 to CNS-32, CNS-64, CNS-65 |
| Rising mains, hose reels, fire lifts | MEC-01, MEC-02, MEC-10, MEC-11, MEC-43 |
| Sprinklers: flats are left out; shops and basements below them are not | MEC-04, MEC-06, MEC-07 |
| Exit and corridor emergency lighting | ELE-09, ELE-10 |
| Storeys by plot ratio, storey heights, road buffer, 10% bonus cap | ARC-31, ARC-56, ARC-58, ARC-64 |
| Shelter need, floor area, width and height | CNS-33 to CNS-39, CNS-67 to CNS-69 |
| Refuse chutes, chamber, bin centre, trucks, pneumatic waste | MEC-24 to MEC-28 |
| Car lot numbers and sizes, accessible lots | ARC-25 to ARC-29, ARC-53 to ARC-55, ARC-59 |

## Sources read

| Document | Address |
|---|---|
| SCDF Fire Code 2023 (compiled PDF dated 18 Sep 2025) | https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf |
| BCA Approved Document, Acceptable Solutions, Version 7.08 (Oct 2025) | https://isomer-user-content.by.gov.sg/338/9b829cff-5743-47b1-8fbf-b4c8f426d6df/approved-document-v7-07.pdf |
| BCA, Understanding the Approved Document, June 2024 (explains Version 7.06, one step older than 7.08) | https://isomer-user-content.by.gov.sg/338/b7cdd6b6-a3c6-402d-8609-cfd84edf0094/understanding-the-approved-document-v3-0.pdf |
| BCA Code on Accessibility in the Built Environment 2025, Version 1.1 (1 Mar 2026) | https://go.gov.sg/bca-coa2025 |
| SCDF Technical Requirements for Household Shelters 2023 (TRHS 2023) | https://www.scdf.gov.sg/docs/default-source/cd-shelter-(docs)/technical-requirements-for-household-shelters-2023.pdf |
| NEA Code of Practice on Environmental Health, 2025 Edition | https://assets.app.optical.gov.sg/nea/production/published/collections/content_resource/0853e061-c4b0-483c-9b6b-3067ee556178/5261e7ff-db8b-43fa-a7ff-fbdeacf25407.pdf |
| LTA Code of Practice on Vehicle Parking Provision, 2019 Revised Edition | https://www.lta.gov.sg/content/dam/ltagov/industry_innovations/industry_matters/development_construction_resources/vehicle_parking/pdf/cop_on_vehicle_parking_provision_in_development_proposals_2019_edition.pdf |
| BCA Green Mark 2021, Maintainability, Residential Buildings Technical Guide, Version 2.1 (12 Aug 2024) | https://isomer-user-content.by.gov.sg/338/fb2d39ab-d920-4ce6-828e-0cd4f155267d/20240812_mt-section-rb-technical-guide_version-2-1743c643c0f76419093dc0716f4e2fa64.pdf |
| URA Development Control handbook, Flats and Condominiums, Gross Plot Ratio (last updated 7 June 2026) | https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/gross-plot-ratio/ |
| URA Development Control handbook, Flats and Condominiums, Site Area (last updated 7 June 2026) | https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/site-area/ |
| URA Development Control handbook, Flats and Condominiums, Dwelling Units in Non-Landed Residential Developments (last updated 7 June 2026) | https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/maximum-number-du/ |
| URA Development Control handbook, Flats and Condominiums, Balconies, PES, PRT and Indoor Recreation Spaces (last updated 6 July 2026) | https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/balconies-pes-prt/ |
| URA Development Control handbook, Flats and Condominiums, Site Coverage (last updated 7 June 2026) | https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/site-coverage/ |
| URA Development Control handbook, Flats and Condominiums, Greenery (last updated 7 June 2026) | https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/greenery/ |
| URA Development Control handbook, Flats and Condominiums, Building Setback from Boundary (last updated 30 November 2026) | https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/setback/ |
| URA Development Control handbook, Flats and Condominiums, Building Length (last updated 7 June 2026) | https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/building-length/ |
| URA Development Control handbook, Flats and Condominiums, Ancillary Structures (last updated 7 June 2026) | https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/ancillary-structures/ |
| URA Development Control handbook, Flats and Condominiums, Basements (last updated 7 June 2026) | https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/basements/ |
| URA Development Control handbook, Flats and Condominiums, Landscape Deck (last updated 7 June 2026) | https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/landscape-deck/ |
| URA Development Control handbook, Flats and Condominiums, Building Height (last updated 7 June 2026) | https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/building-height/ |
| URA Development Control handbook, Flats and Condominiums, Parking (last updated 16 October 2026) | https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/residential/flats-condominiums/parking/ |
| URA Development Control handbook, GFA, Ledges (last updated 26 November 2026) | https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/gross-floor-area/ledges/ |
| URA Development Control handbook, GFA, Planter Boxes (last updated 6 June 2026) | https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/gross-floor-area/planter-boxes/ |
| URA Development Control handbook, GFA, Bay Windows (last updated 6 June 2026) | https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/gross-floor-area/bay-windows/ |
| URA Development Control handbook, GFA, Recessed Windows (last updated 6 June 2026) | https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/gross-floor-area/recessed-windows/ |
| URA Development Control handbook, GFA, Sky Terraces (last updated 6 June 2026) | https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/gross-floor-area/sky-terraces/ |
| URA Development Control handbook, GFA, Swimming Pool (last updated 6 June 2026) | https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/gross-floor-area/swimming-pool/ |
| URA Development Control handbook, GFA, Communal Roof Terrace (last updated 6 June 2026) | https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/gross-floor-area/communal-roof-terrace/ |
| URA Development Control handbook, GFA, Refuse Chambers and Refuse Chutes (last updated 6 June 2026) | https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/gross-floor-area/refuse-chambers-and-refuse-chutes/ |

## Change log

- 26 Dec 2026 · Drafted from public sources read at source: 83 rules read, 7 items not read. Approved for use by the owner the same day, "for now", homes only, except HOM-52 and HOM-54, held back to be read again.
- 26 Dec 2026 · All 83 checked a second time against the saved sources: every quote, and every row of the HOM-49 table by program. No figure in the 81 rules in use was found wrong. Two gaps: HOM-74 left out "whichever is lesser" (now in its Caution), HOM-73 did not name the page of its table (PDF p. 31, added).
- 26 Dec 2026 · HOM-52 read again twice: the table stands. HOM-54 read again twice: its rule was too wide and is corrected in its block. Both stay not used until the owner says so.
- 26 Dec 2026 · The owner: "yes use both". HOM-52 and HOM-54 (as corrected) are in use.
