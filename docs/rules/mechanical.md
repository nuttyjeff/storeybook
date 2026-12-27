# Mechanical rules

**For:** the Mechanical specialist in StoreyBook's AI assistant.
**Status:** Approved for use by the owner on 11 Dec 2026, open to change. Rules marked "Not read" are never used.
**Last checked at source:** 11 Dec 2026.

## How to edit this file

Each rule is one block that starts with a line like `#### ARC-07 · Title`. To change a rule, edit its **Rule** line and, if the source changed, its **Source** and **Quote** lines. Write why in **Owner note**, with your initials and the date. To stop a rule being used, change **Status** to `Not read` or delete the block. To add a rule, copy a block, give it the next free number, and fill every line. Keep the labels (**Rule:**, **Applies to:** and so on) exactly as they are: the app reads them. Then add one line to the Change log at the bottom. Your edit outranks what was read at source.

## Summary

| | Count |
|---|---|
| Rules in use | 55 |
| Not read (not used) | 3 |

## Terms

- **Habitable height:** the SCDF Fire Code term: height to the floor of the highest habitable storey, measured from the fire engine accessway level.
- **PG:** the SCDF purpose group. PG I and II are residential; PG III to VIII are the other uses.
- **Fire Code 2023:** the SCDF Code of Practice for Fire Precautions in Buildings 2023, published as web pages at scdf.gov.sg. The pages read were marked "Updated 3 Sep 2026" and include all amendments to that date.

## Rules

### Fire engine access

#### MEC-03 · Height datum for Fire Code heights

- **Rule:** Measure height from the level of the fire engine accessway. Where there is no accessway, measure from the fire engine access road.
- **Applies to:** Buildings with access from more than one ground or road level.
- **Source:** Fire Code 2023, Cl.6.2.1c., page FC-6.2 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.2-rising-main-and-hose-reel-systems
- **Quote:** "the height measurements for the purpose of this Code shall be taken from the level of the fire engine accessway. Where there is no fire engine accessway, the height measurements shall be based on fire engine access road."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Measure habitable height from the accessway level.
- **Owner note:**

#### MEC-16 · Fire engine access road width

- **Rule:** A fire engine access road has a clear width of at least 4 m.
- **Applies to:** All buildings.
- **Source:** Fire Code 2023, Cl.4.2.1c., page FC-4.2 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-4-site-planning-external-firefighting-provision/clause-4.2-provision-for-external-access-to-building-for-firefighting-and-accessibility-of-site-to-firefighting-appliances
- **Quote:** "Fire engine access roads shall have a clear width of at least 4m."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** On the site layer, measure the access road width (at least 4 m).
- **Owner note:**

#### MEC-17 · Fire engine accessway width and length

- **Rule:** The fire engine accessway width depends on habitable height and purpose group, as below. For PG II, the accessway runs along at least a quarter of the perimeter, at least 15 m long, and 2 m to 10 m from the facade.
- **Applies to:** All buildings, by purpose group and habitable height.
- **Source:** Fire Code 2023, Tables 4.2A (PG II, last amended 1 Sep 2024), 4.2B (PG III, IV, V, VII) and 4.2C (PG VI, VIII), page FC-T4; Cl.4.2.2a.(3)(b), page FC-4.2 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-4-site-planning-external-firefighting-provision/related-tables-and-diagrams-of-chapter-4, https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-4-site-planning-external-firefighting-provision/clause-4.2-provision-for-external-access-to-building-for-firefighting-and-accessibility-of-site-to-firefighting-appliances
- **Quote:** "Width of fire engine accessway* | Not required | > 6m | > 7m"; "Length of fire engine accessway* | - | > 15m | > 15m"; "at least ¼ length of perimeter (minimum 15m) ... at least 2m and at most 10m away from the façade"
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** On the site layer, measure the accessway width (more than 6 m or 7 m by height).
- **Owner note:**

| Habitable height | Accessway width |
|---|---|
| 10 m or less, PG II and PG III, IV, V, VII | Not required |
| 10 m or less, PG VI and VIII (factories, warehouses) | More than 6 m |
| Over 10 m up to 50 m | More than 6 m |
| Above 50 m | More than 7 m |

#### MEC-18 · Fire access openings

- **Rule:** Provide one fire access opening for every 20 m of fire engine accessway or part of it, spaced at most 20 m apart centre to centre. Each opening is at least 850 mm wide by 1 m high, sill not more than 1.1 m, head at least 1.8 m above floor, placed against an occupied space (not plant rooms, stores, exit stairs or lobbies). Keep the path between accessway and openings clear of plants, trees and fixtures.
- **Applies to:** PG III to VIII. PG II follows the quarter-perimeter accessway rule in MEC-17.
- **Source:** Fire Code 2023, Cl.4.2.3d., 4.2.3e.(1) and (2), Cl.4.2.2h., page FC-4.2 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-4-site-planning-external-firefighting-provision/clause-4.2-provision-for-external-access-to-building-for-firefighting-and-accessibility-of-site-to-firefighting-appliances
- **Quote:** "For PG III to VIII, the number of fire access opening shall be based on the length of the fire engine accessway. Every 20m of fire engine accessway or part thereof shall be provided with an access panel."; "not less than 850mm wide by 1m high with sill height of not more than 1.1m"; "Plants, trees or other fixtures shall not obstruct the path between the fire engine accessway and fire access openings."
- **Checked:** Read at source, corrected: the first draft said the 20 m rule applied to all buildings.
- **Status:** In use
- **App check:** For PG III to VIII, count openings along the accessway face (one per 20 m).
- **Owner note:**

### Rising mains, hose reels and hydrants

#### MEC-01 · Dry rising main from 10 m to 60 m

- **Rule:** Provide a dry rising main where habitable height is more than 10 m and not more than 60 m. Every basement also needs a dry rising main, whatever its depth.
- **Applies to:** PG II to VIII buildings for the height rule; every basement except PG I.
- **Source:** Fire Code 2023, Cl.6.2.1a.(1) and Cl.6.2.1b., page FC-6.2 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.2-rising-main-and-hose-reel-systems
- **Quote:** "dry rising mains shall be installed in PG II to VIII buildings of habitable height more than 10m, but not more than 60m"; "dry rising mains conforming to SS 575 shall be provided to supply any part of a single or multiple level basement"
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Measure habitable height from the accessway level; if over 10 m, check a riser shaft on every storey.
- **Owner note:**

#### MEC-02 · Wet rising main above 60 m

- **Rule:** Provide a wet rising main where habitable height is more than 60 m. Wet riser pumps go in a fire-compartmented fire pump room (rating in MEC-48) with its floor not lower than the main floor level. A podium may have a dry riser while the tower above 60 m has a wet riser.
- **Applies to:** Buildings with habitable height more than 60 m.
- **Source:** Fire Code 2023, Cl.6.2.1a.(2), Cl.6.2.1a.(3) explanation, Cl.6.2.4f., page FC-6.2 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.2-rising-main-and-hose-reel-systems
- **Quote:** "wet rising mains shall be installed in buildings with habitable height exceeding 60m"; "Wet riser pumps shall be installed within a fire compartmented fire pump room, whose fire rating shall be in accordance with Table 6.4A. The fire pump room floor level shall not be lower than the main floor level."; "Podium block needs to be provided with dry rising main only."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Over 60 m, flag "wet riser, tanks and pump room"; check the pump room floor is not below the main floor level.
- **Owner note:**

#### MEC-10 · Landing valve coverage

- **Rule:** Every part of every floor is within 38 m of a landing valve (30 m hose plus 8 m jet), measured along a route suitable for hose lines, including up or down a staircase. Landing valves go, in order of priority, in the fire lift lobby; a smoke-free lobby or external corridor within 5 m of the exit staircase; or the exit staircase or a protected shaft within 5 m of it. Riser bore is at least 100 mm up to 45 m riser height with one landing valve per floor, and 150 mm above 45 m.
- **Applies to:** Buildings with rising mains.
- **Source:** Fire Code 2023, Cl.6.2.2 explanation and Cl.6.2.2b. and c., page FC-6.2 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.2-rising-main-and-hose-reel-systems
- **Quote:** "all parts of any floor are within 38m from a landing valve, measured along a route suitable for hose lines including any distance up or down a staircase"; "38m (30m hose line length and a jet throw of 8m)"
- **Checked:** Read at source, corrected: the first draft said one edition gives 68 m (two 30 m hoses plus 8 m jet).
- **Status:** In use
- **App check:** From each landing valve, every point on the floor within 38 m along a walking route.
- **Caution:** The current Fire Code uses 38 m throughout; 68 m does not appear on the page.
- **Owner note:**

#### MEC-43 · Hose reels

- **Rule:** Provide hose reels on every storey, and on a non-habitable roof to cover M&E plant. Each reel is within 5 m of an exit door but not inside the exit staircase. Coverage is 36 m (30 m hose path plus 6 m throw); add reels where any area is beyond that. Hose is 20 or 25 mm, not over 30 m long.
- **Applies to:** Every building regardless of height; small standalone buildings such as guardhouses and bin centres are exempt.
- **Source:** Fire Code 2023, Cl.6.2.8a.(1) and (2), 6.2.8b., 6.2.8d.(2), page FC-6.2 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.2-rising-main-and-hose-reel-systems
- **Quote:** "Hydraulic hose reel(s) conforming to the requirements in SS 575 shall be provided to every storey of every building regardless of building height."; "within a distance of 5m from the exit door but not inside exit staircases ... beyond the 36m coverage (30m hose path and 6m throw)"
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Hose reel within 5 m of each exit door; every point within 36 m.
- **Owner note:**

#### MEC-47 · Wet riser water storage

- **Rule:** Each wet rising main is fed from a tank able to supply 27 L/s for at least 30 minutes. A break tank (not used as storage) holds at least 11.5 m3 per wet rising main. Domestic tanks must not be used as wet riser suction tanks. System flow by number of stacks is below.
- **Applies to:** Buildings with wet rising mains.
- **Source:** Fire Code 2023, Cl.6.2.4a. explanations and Table 6.2.4g, page FC-6.2 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.2-rising-main-and-hose-reel-systems
- **Quote:** "minimum effective storage capacity capable of supplying water at the rate of 27 L/s for a period of at least 30 minutes"; "Break tanks not serving as storage tanks shall have an effective holding capacity of not less than 11.5m³ for each wet rising main."
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Advice only.
- **Caution:** Sprinkler tank sizes are in SS CP 52 (paid) and are not covered here.
- **Owner note:**

| Number of stacks | Non-residential | Residential |
|---|---|---|
| 1 | 38 L/s | 27 L/s |
| 2 | 57 L/s | 40.5 L/s |
| 3 | 76 L/s | 54 L/s |
| 4 or more | 95 L/s | 67.5 L/s |

#### MEC-19 · Breeching inlets

- **Rule:** A fire engine accessway or access road must be within 18 m of the breeching inlets, and the inlets must be visible from it. Only where a breeching inlet feeds a dry private hydrant (above RL 125 m) or a fire hydrant tank must it also be on an accessway or road at least 4 m wide and within 50 m of a wet fire hydrant.
- **Applies to:** Buildings with rising mains and sprinklers.
- **Source:** Fire Code 2023, Cl.4.3, page FC-4.3; Cl.6.2.3a., page FC-6.2; hydrant cases Cl.4.4.2b.(3)(b) and Cl.4.4.2c.(2), page FC-4.4 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-4-site-planning-external-firefighting-provision/clause-4.3-access-to-buildings-with-rising-mains, https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.2-rising-main-and-hose-reel-systems, https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-4-site-planning-external-firefighting-provision/clause-4.4-private-fire-hydrant
- **Quote:** "Buildings fitted with rising mains and automatic sprinkler system shall have fire engine accessway/ fire engine access road for firefighting appliances within 18m of breeching inlets. The breeching inlets shall be visible"; "within 18m from any fire engine accessway/fire engine access road having minimum 4m width and within 50m from any wet fire hydrant, private or public."
- **Checked:** Read at source, corrected: the first draft said the 4 m and 50 m conditions applied to all breeching inlets.
- **Status:** In use
- **App check:** Breeching inlet within 18 m of the accessway.
- **Owner note:**

#### MEC-20 · Fire hydrants

- **Rule:** Every part of a fire engine accessway or access road is within 50 m unobstructed distance of a fire hydrant, measured horizontally along the accessway. If no public hydrant qualifies, provide private hydrants.
- **Applies to:** All buildings.
- **Source:** Fire Code 2023, Cl.4.4.1a., page FC-4.4 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-4-site-planning-external-firefighting-provision/clause-4.4-private-fire-hydrant
- **Quote:** "Every part of a fire engine accessway and/ or fire engine access road shall be within an unobstructed distance of 50m from a fire hydrant."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Every point on the accessway within 50 m of a hydrant.
- **Owner note:**

#### MEC-55 · A landing valve on every floor

- **Rule:** Each rising main has a landing valve on every floor above the ground, on the first storey, on every basement, and on the roof for testing.
- **Applies to:** Every rising main. Homes (purpose group II) need none on the first storey.
- **Source:** SCDF Fire Code 2023, explanation to Cl. 6.2.2c · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.2-rising-main-and-hose-reel-systems
- **Quote:** Explanation: "shall be provided for each rising main on every floor above the ground, including the 1st storey, every basement floor and on the roof for"
- **Checked:** Read at source, 26 December 2026. The sentence goes on in the page as running text. Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-18.
- **Status:** In use
- **App check:** Each rising main has a landing valve on every storey it passes, and the review names a storey without one. The valve on the roof is said in the notes, not drawn.
- **Caution:** Cl. 6.2.2c.(1) asks for the first storey valve only where part of that storey is more than 38 m from the breeching inlet; the explanation is wider.
- **Owner note:**

#### MEC-56 · Breeching inlets on the outside wall

- **Rule:** The breeching inlets are on the outside wall, within 18 m of the fire engine accessway and seen from it. The pipe from the inlets to the main is as short as possible.
- **Applies to:** Every building with a rising main.
- **Source:** SCDF Fire Code 2023, Cl. 6.2.3a and b, with the explanation to Cl. 6.2.3a · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.2-rising-main-and-hose-reel-systems
- **Quote:** Clause: "Connecting pipes between the inlets and the vertical run of the rising mains, where applicable, shall be kept as short as possible." Explanation: "The breeching inlets would be located on the external wall of the building"
- **Checked:** Read at source, 26 December 2026. Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-19.
- **Status:** In use
- **App check:** One breeching inlet for each rising main, on the outside wall nearest to it, on the side of a road drawn within 18 m if there is one (MEC-19).
- **Caution:** Height and number of inlets are in SS 575, not read. The 18 m is rule MEC-19.
- **Owner note:**

#### MEC-57 · Which small buildings need no hose reel

- **Rule:** No hose reel in: single homes; one storey guard houses; bin centres; electrical substations of 22 kV or less; open-sided sheds up to 200 m2 (not factories or stores); water, rainwater and sewage pumping stations up to 300 m2; and a shop unit of up to 150 m2 on the first storey under homes, or standing alone on one storey, if it meets all the conditions of the clause.
- **Applies to:** As listed.
- **Source:** SCDF Fire Code 2023, Cl. 6.2.8a.(3) · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.2-rising-main-and-hose-reel-systems
- **Quote:** Clause: "AFA of the non-residential unit does not exceed 150m²."
- **Checked:** Read at source, 26 December 2026. Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-20.
- **Status:** In use
- **App check:** Hose reels are left out by the building's name and size where the plan shows it: single houses, guard houses, bin centres, substations, pumping stations and open sheds.
- **Caution:** The shop unit has more conditions: no eating place, no flammable store, no entertainment and nobody sleeping there. The app cannot know all of them, so it keeps the reels there.
- **Owner note:**

#### MEC-58 · Hose reel hose and pipe

- **Rule:** The hose is 20 mm or 25 mm across and not longer than 30 m. The pipe to the reels is at least 50 mm, and at least 25 mm to each reel.
- **Applies to:** Every hose reel.
- **Source:** SCDF Fire Code 2023, Cl. 6.2.8b, and the explanation to Cl. 6.2.8e · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.2-rising-main-and-hose-reel-systems
- **Quote:** Clause: "The hose shall be of 20mm or 25mm nominal diameter and conform to EN 694, shall not exceed 30m in length". Explanation: "Pipework for hose reel system shall not be less than 50mm nominal bore and feeds to individual hose reels shall be at least 25mm nominal bore."
- **Checked:** Read at source, 26 December 2026. Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-21.
- **Status:** In use
- **App check:** Said in the notes for the mechanical engineer. The app draws no hose reel pipe.
- **Caution:** Where only one reel is needed, 25 mm pipe is allowed if the flow and pressure are met (Cl. 6.2.8e).
- **Owner note:**

### Fire extinguishers

#### MEC-51 · Where fire extinguishers are needed

- **Rule:** Put portable fire extinguishers in every building, but not in single homes (purpose group I) and not on the residential floors of flats (purpose group II). Two sorts of roof with only solar panels, and green roofs used only for maintenance, are also left out.
- **Applies to:** All other buildings, every storey.
- **Source:** SCDF Fire Code 2023, Cl. 6.1.2a · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.1-portable-extinguishers
- **Quote:** Clause: "Fire extinguishers shall be provided in all buildings except the following: (1) PG I buildings; (2) residential floors of PG II buildings;"
- **Checked:** Read at source, 26 December 2026. Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-01.
- **Status:** In use
- **App check:** Fire protection, Lay out all, places extinguishers on every storey of a building that is not homes. The review names a storey with none.
- **Caution:** The explanation adds that plant rooms, switch rooms and stores in a block of flats should still have suitable extinguishers.
- **Owner note:**

#### MEC-52 · Nobody walks more than 15 m to an extinguisher

- **Rule:** Place extinguishers so that no person travels more than 15 m to reach one.
- **Applies to:** Every storey that needs extinguishers (MEC-51).
- **Source:** SCDF Fire Code 2023, explanation to Cl. 6.1.3 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.1-portable-extinguishers
- **Quote:** Explanation: "Fire extinguishers shall be located so that no person needs to travel more than 15m to reach an extinguisher."
- **Checked:** Read at source, 26 December 2026. Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-02.
- **Status:** In use
- **App check:** The walk from the farthest point of each floor to the nearest extinguisher is measured, and extinguishers are added until it is 15 m or less.
- **Caution:** This is in the explanation, not in the clause. The clause sends type, size, number and place to SS 578, which was not read. Class B, class F and other special risks may need a shorter distance there.
- **Owner note:**

#### MEC-53 · Extinguishers stand on the way out and in plain sight

- **Rule:** Put extinguishers where they are easily seen and reached, along the normal way from a room to an exit. For a special risk, put one near the risk but not so near that a fire there would block it.
- **Applies to:** Every extinguisher.
- **Source:** SCDF Fire Code 2023, explanation to Cl. 6.1.3 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.1-portable-extinguishers
- **Quote:** Explanation: "They shall be located along the normal paths of egress from a space to an exit."
- **Checked:** Read at source, 26 December 2026. Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-03.
- **Status:** In use
- **App check:** One is set beside each hose reel, then more along the corridors, and in a room only where the corridors do not reach, until MEC-52 is met.
- **Caution:** "Beside the hose reel" is the app's way of meeting the rule, not the rule.
- **Owner note:**

#### MEC-54 · Extinguishers for plant on the roof

- **Rule:** Where the roof is not for people to use, still put extinguishers there to cover the plant and equipment.
- **Applies to:** Roofs with mechanical or electrical plant.
- **Source:** SCDF Fire Code 2023, Cl. 6.1.2b · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.1-portable-extinguishers
- **Quote:** Clause: "Where the roof level is a non-habitable floor, fire extinguishers shall be provided to cover the M&E plants/ equipment."
- **Checked:** Read at source, 26 December 2026. Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-04.
- **Status:** In use
- **App check:** A roof with plant drawn on it and no extinguisher is named by the review; the layout places one by the plant.
- **Caution:** The distance and type are in SS 578, not read.
- **Owner note:**

### Sprinklers and compartments

#### MEC-04 · Sprinklers above 24 m

- **Rule:** Every storey of a building with habitable height over 24 m has an automatic sprinkler system, whether or not the compartment limits are met.
- **Applies to:** Buildings over 24 m habitable height, except PG I and PG II.
- **Source:** Fire Code 2023, Cl.6.4.1b., page FC-6.4 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.4-fire-sprinkler-installation
- **Quote:** "Every storey of buildings of more than 24m in habitable height, except for PG I and II, regardless of whether the compartmentation requirements are complied with."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** If habitable height is over 24 m and use is not residential, flag sprinklers on every floor; check a sprinkler tank room and pump room exist.
- **Owner note:**

#### MEC-05 · Sprinklers where compartment limits are exceeded

- **Rule:** Provide sprinklers whenever the compartment floor area or volume limits cannot be met. The limits are in MEC-42.
- **Applies to:** All buildings.
- **Source:** Fire Code 2023, Cl.6.4.1a., page FC-6.4 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.4-fire-sprinkler-installation
- **Quote:** "Whenever compartmentation requirements under Table 3.2A of Chapter 3 of this Code cannot be complied with."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Compare each compartment's area and volume with the limits for its level (MEC-42); flag sprinklers when exceeded.
- **Owner note:**

#### MEC-42 · Compartment size limits

- **Rule:** Compartment floor area, volume and storeys are limited by level as below. Beyond these, sprinklers are required (MEC-05).
- **Applies to:** All buildings.
- **Source:** Fire Code 2023, Table 3.2A "Size limitation of building and compartment", page FC-T3 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-3-structural-fire-precautions/related-tables-of-chapter-3
- **Quote:** "Compartments between average ground level and a height of 24m (No compartment shall comprise more than 3 storeys) | 4000m2 | 15000m³"
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Compare each compartment's area and volume with these limits by its level; flag sprinklers when exceeded.
- **Owner note:**

| Level | Floor area | Volume | Storeys per compartment |
|---|---|---|---|
| Below ground | 2000 m2 | 7500 m3 | One |
| Average ground level to 24 m | 4000 m2 | 15000 m3 | At most 3 |
| Above 24 m | 2000 m2 | 7500 m3 | One |

#### MEC-06 · Sprinklers in basements

- **Rule:** All basement storeys have sprinklers regardless of compartment size. A basement that is effectively cross-ventilated can be exempted. For a residential development over a single-level basement car park, sprinklers and smoke purging can be relaxed if every condition below is met.
- **Applies to:** All basements, except basements used as PG I or PG II.
- **Source:** Fire Code 2023, Cl.6.4.1d.(1) and (2), page FC-6.4 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.4-fire-sprinkler-installation
- **Quote:** "All basement storeys irrespective of compartment size, except for those used as PG I or II, shall be provided with an automatic sprinkler system."; "(iii) The total aggregate area of these voids and vertical openings shall be not less than 20% of the total basement floor area."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Any storey below ground that is not residential: flag sprinklers.
- **Owner note:**

| Condition for the residential car park relaxation | Figure |
|---|---|
| Basement levels | One only |
| Distance from any point to an opening or void | Not more than 12 m (6 m where ventilated from one side only) |
| Opening height | At least 600 mm |
| Openings and voids in total | At least 20 percent of the basement floor area |
| Fire alarm | Automatic fire alarm fitted |

#### MEC-07 · Mixed residential buildings above 24 m

- **Rule:** The non-residential parts need sprinklers if they are more than one storey or sit above the first storey. At any height, non-residential parts need sprinklers if they are not compartmented from the basement storeys.
- **Applies to:** PG II mixed-occupancy buildings over 24 m habitable height; the basement condition applies at any height.
- **Source:** Fire Code 2023, Cl.6.4.1c.(1) and (2), page FC-6.4 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.4-fire-sprinkler-installation
- **Quote:** "the non-residential parts shall be protected by an automatic sprinkler system if they: (a) comprise more than one storey, or (b) are located above the first storey."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** If habitable height is over 24 m and use is not residential, flag sprinklers on every floor; check a sprinkler tank room and pump room exist.
- **Owner note:**

#### MEC-08 · Atria

- **Rule:** Sprinkler an atrium up to 18 m high. For the part of an atrium above 18 m, provide water monitors, deluge or extended-throw sprinklers.
- **Applies to:** Buildings with an atrium.
- **Source:** Fire Code 2023, Cl.6.4.1e., page FC-6.4 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.4-fire-sprinkler-installation
- **Quote:** "A fire sprinkler system shall be provided for an atrium space not exceeding 18m in height. Water monitor, deluge and/ or extended-throw sprinkler systems shall be provided to cover the portion of atrium space that exceeds 18m."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Measure atrium void height; flag above 18 m.
- **Owner note:**

#### MEC-09 · Sprinkler pump room

- **Rule:** Sprinkler pumps go in a fire-compartmented fire pump room with its floor not lower than the main floor level. Its walls and door are rated "B": not less than the fire resistance of the elements of structure of the building where the room is. Pumps comply with SS CP 52.
- **Applies to:** Sprinkler-protected buildings.
- **Source:** Fire Code 2023, Cl.6.4.3b., page FC-6.4; Table 6.4A (amended 1 Mar 2023), page FC-T6, row "Fire pump room": B, B, B, B, S · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.4-fire-sprinkler-installation, https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/related-tables-and-diagrams-of-chapter-6
- **Quote:** "Sprinkler pumps shall be installed within a fire compartmented fire pump room, whose fire rating shall be in accordance with Table 6.4A. The sprinkler pump room floor level shall not be lower than the main floor level."; "B - compartmentation and door rating of the special purpose room shall not be less than the fire resistance of the elements of structure of the building where the room is located"
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Sprinkler and wet riser pump room present; its floor level not below the main floor level.
- **Caution:** The first draft's "CPFPRTS 2022 (2 hours)" figure was not seen in any current SCDF document. One Fire Code explanatory figure for wet risers is titled "Example of pump room in basement" and says pump rooms need "min 2-hr fire resistance rating"; it sits beside the clause that the floor must not be below the main floor level. The clause text is the rule; whether "main floor level" ever allows a basement pump room is queued for the owner.
- **Owner note:**

#### MEC-49 · Sprinkler control valve location

- **Rule:** Sprinkler control valves go in one of: facing an external space within 10 m travel of the FCC entrance; a fire lift lobby or smoke-free lobby; the sprinkler pump room; or a 1-hour enclosure within 10 m travel of an exit staircase entrance. A plan of the sprinkler tank room, pump room, breeching inlets and control valves is displayed in the FCC.
- **Applies to:** Sprinkler-protected buildings.
- **Source:** Fire Code 2023, Cl.6.4.3c. and d., page FC-6.4 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.4-fire-sprinkler-installation
- **Quote:** "(3) Within a sprinkler pump room. (4) Within a 1-hr fire-rated enclosure, located at most 10m travel distance from the entrance to the exit staircase."
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

### Fire lifts, smoke control and fire command centre

#### MEC-11 · Fire lifts

- **Rule:** The number of fire lifts depends on use, height and basement depth, as below. The travel distance from the fire lift landing door to the exit staircase door is not more than 5 m (up to 10 m at the ground-level final discharge). At each storey the exit staircase is approached through a fire lift lobby, or a corridor at least 1.2 m wide connected directly to one. Where at least two fire lifts are needed, by height or by basement depth, there are enough of them that every part of a storey is within 60 m of a fire lift door, with sprinklers or without. An evacuation lift is needed in a building over 24 m habitable height, and in one that people with disabilities can use: one of two fire lifts may serve as it, and a building with no fire lift names one of its passenger lifts for it. The exceptions are under the table.
- **Applies to:** Buildings over 24 m habitable height, or with a basement more than 9 m below average grade; not PG I.
- **Source:** Fire Code 2023, Cl.6.6.4b.(1) to (3), Cl.6.6.4c.(1) and (3), Cl.6.6.5a., b. and f., page FC-6.6 (marked "Updated 3 Sep 2026"); Cl.2.4.1a., page FC-2.4, for the exceptions · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.6-lifts · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-2-means-of-escape/clause-2.4-special-requirements-for-persons-with-disabilities-pwds
- **Quote:** "all other buildings shall be provided with at least two fire lifts if the habitable height exceeds 24m"; "For PG II buildings, at least one fire lift shall be provided if the habitable height exceeds 24m. In the case of super high-rise (above 40 storeys) residential buildings, at least two fire lifts shall be provided."; "at least two fire lift if the depth of the basement exceeds 9m below the average grade level"; "travel distance between the nearest edges of the lift landing door and exit staircase door is not more than 5m"; "Regardless of whether the building is installed with an automatic sprinkler system, the number of fire lifts required shall be such that any part of a storey of the building is within 60m coverage from the fire lift door, subject to the provision of at least two fire lifts in accordance with Cl.6.6.4b.(1) & (3)."; "Evacuation lifts shall be provided for evacuation of occupants requiring assistance during an emergency. The requirements stipulated herein shall be applicable to all, except PG I and II, buildings: (1) exceeding 24m in habitable height, or (2) accessible to PWDs, except those stipulated under Cl.2.4.1a.."; "For buildings provided with at least two fire lifts, one of the fire lifts can be used for the evacuation of occupants, including PWDs."; "For buildings without a fire lift, at least one of the passenger lifts shall be designated as a PWD evacuation lift."
- **Checked:** Read at source, corrected: the first draft said one fire lift for all PG II, and missed the 40-storey, basement and 5 m rules. The 60 m reach and the evacuation lift read on 27 Dec 2026 on the live page, added.
- **Status:** In use
- **App check:** Over 24 m, count fire lifts (1 for PG II up to 40 storeys, 2 above 40 storeys and for others; 2 where basement deeper than 9 m); fire lift door within 5 m of an exit stair door. The farthest part of each floor from the nearest lift door: over 60 m in a straight line is a fault, over 60 m on foot only is a note, because the clause says "coverage" and not how it is measured. The lift that is to serve as evacuation lift is a note.
- **Owner note:**

| Case | Fire lifts |
|---|---|
| PG II, habitable height over 24 m | At least one |
| PG II super high-rise (above 40 storeys) | At least two |
| All other buildings except PG I, habitable height over 24 m | At least two |
| All buildings except PG I, basement more than 9 m below average grade | At least two |

| Exceptions, and what goes with the evacuation lift | |
|---|---|
| Houses and flats (PG I and II) | No evacuation lift is asked for, whatever the height (Cl.6.6.5a.) |
| 24 m or less | None is asked for in hospitals and nursing care facilities, where barrier-free access is not asked for, in small buildings that belong to homes (car parks, clubhouses, gardens), or in a building that no lift serves (Cl.2.4.1a.) |
| Car of a fire lift that is also the evacuation lift | At least 1.2 x 1.4 m clear; in flats of more than 40 storeys at least 1.7 x 1.5 m (Cl.6.6.5b.(2)) |
| Where the evacuation lift opens | To a protected lobby, an external exit passageway or an external corridor. A building of up to 4 storeys needs none, but its lifts have an evacuation switch (Cl.6.6.5f.) |
| Every passenger lift of a building over 24 m | Works together with the fire lifts (Cl.6.6.5b.(4)) |
| Two fire lifts beside each other | One of them keeps the 5 m to the stair door, the other need not (Cl.6.6.4c.(1)(b)) |

#### MEC-12 · Staircase pressurisation

- **Rule:** Internal exit staircases without adequate natural ventilation are pressurised.
- **Applies to:** Buildings over 24 m habitable height.
- **Source:** Fire Code 2023, Cl.7.2.1a., page FC-7.2 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-7-mechanical-ventilation-smoke-control-systems/clause-7.2-pressurisation-for-exit-staircases
- **Quote:** "In any building of which the habitable height exceeds 24m, any internal exit staircases without adequate provision for natural ventilation shall be pressurised"
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Over 24 m, flag each internal stair without an external wall opening as "pressurised, with smoke-stop lobby".
- **Homes:** Not for flats. The Fire Code leaves residential blocks out of this rule (cl. 2.3.3d.(8)). Every exit stair in flats has natural air from fixed openings; fans are allowed only for a stair that is also a storey shelter. See HOM-06.
- **Owner note:**

#### MEC-44 · Smoke-stop lobby above 24 m

- **Rule:** Internal exit staircases without natural ventilation need a smoke-stop lobby as well as pressurisation. A mechanically ventilated lobby gets supply air of at least 10 air changes per hour in fire mode, with no exhaust duct from the lobby.
- **Applies to:** Buildings over 24 m habitable height.
- **Source:** Fire Code 2023, Cl.7.2.1a. explanations, page FC-7.2 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-7-mechanical-ventilation-smoke-control-systems/clause-7.2-pressurisation-for-exit-staircases
- **Quote:** "smoke-stop lobby is required to be provided to all internal staircases, without provision for natural ventilation, serving building exceeding the habitable height of 24m"; "Smoke-stop lobby, if mechanically ventilated, is to be provided with supply air of at least 10 air changes per hour during fire mode."
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Over 24 m, flag each internal stair without an external wall opening as "pressurised, with smoke-stop lobby".
- **Caution:** Read in the Fire Code's explanatory notes to Cl.7.2.1a., not the clause text itself. Owner to decide if an explanatory note is enough for the app to flag.
- **Homes:** Flats may not use a lobby aired by fans (cl. 2.2.13b.(7)(b)). The lobby has natural air or is cross-ventilated. See HOM-03, and HOM-04 for a single stair above 24 m.
- **Owner note:**

#### MEC-13 · Basement smoke control

- **Rule:** Provide an engineered smoke control system where the total floor area of all basement storeys exceeds 2000 m2, unless one of the exceptions below applies. Where all basements total not more than 2000 m2, smoke vents are enough (except PG I). Zone and reservoir limits are in the second table.
- **Applies to:** Basements; also any compartment over 5000 m2, and atria relaxed under Cl.3.2.6.
- **Source:** Fire Code 2023, Cl.7.4.1a.(2) and (3), Cl.7.4.1b., Cl.7.4.4, Cl.7.4.5f.(2), page FC-7.4 (consolidated clause last amended 3 Mar 2025) · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-7-mechanical-ventilation-smoke-control-systems/clause-7.4-smoke-control-system
- **Quote:** "the total aggregate floor area of all basement storeys exceeds 2000m², except in any of the following situations"; "All car park spaces shall be divided into smoke control zones with each zone not larger than 2000m2"; "(a) 2000m² for a natural smoke ventilation system; and (b) 2600m² for a mechanical smoke ventilation system."
- **Checked:** Read at source, corrected: the first draft said "Zones in an engineered system are not more than 2000 m2".
- **Status:** In use
- **App check:** Sum basement floor areas; over 2000 m2 flag engineered smoke control (car park compartment may use purging) and an FCC for non-residential.
- **Owner note:**

| Exception | Condition |
|---|---|
| (a) Basement car park compartmented from the rest of the basement | May use smoke purging instead (MEC-14), at least 9 air changes per hour |
| (b) Compartmented plant room | Not more than 250 m2, two remote doors (or one door if no point is more than 8 m from it) |
| (c) Plant room | Not more than 2000 m2, with smoke vents or smoke purging |
| (d) Compartmented staff-only service areas | With smoke vents or purging |
| (e) One ancillary office in a residential basement car park | Not more than 40 m2 |

| Limit | Figure |
|---|---|
| Car park smoke control zone, ductless jet fan system | Not more than 2000 m2 |
| Smoke reservoir in an engineered system, natural ventilation | Not more than 2000 m2 |
| Smoke reservoir in an engineered system, mechanical ventilation | Not more than 2600 m2 |

#### MEC-14 · Basement car park smoke purging

- **Rule:** Provide a smoke purging system of at least 9 air changes per hour, independent of systems serving other parts of the building, started automatically by the fire alarm, with a manual start-stop at the FCC. Supply air intake is at least 5 m from any exhaust discharge; natural openings of at least 2.5 percent of the floor area can replace the supply part. The car park is also sprinklered (MEC-06; for jet fan systems, to SS CP 52).
- **Applies to:** Basement car parks compartmented from the rest of the basement.
- **Source:** Fire Code 2023, Cl.7.4.1a.(3)(a), Cl.7.4.3a. to e., Cl.7.4.4b.(1), page FC-7.4 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-7-mechanical-ventilation-smoke-control-systems/clause-7.4-smoke-control-system
- **Quote:** "The purging system's purge rate shall be at least 9 air changes per hour."; "The smoke purging system shall be independent of any other system serving other parts of the building."; "The basement car park shall be sprinkler-protected in accordance with the SS CP 52."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Sum basement floor areas; over 2000 m2 flag engineered smoke control (car park compartment may use purging).
- **Owner note:**

#### MEC-15 · Fire command centre and voice communication

- **Rule:** Provide a one-way emergency voice communication system and a fire command centre (FCC) in the cases below. Hotels or healthcare buildings under 24 m with accessible floor area not over 5000 m2 and occupant load not over 1000 use an ordinary public address system and need no FCC. In PG II mixed-use buildings the residential part, if compartmented, needs neither. See also MEC-40 and MEC-41.
- **Applies to:** PG III to VIII buildings and mixed-use buildings, as below.
- **Source:** Fire Code 2023, Cl.8.2.1a. to d., page FC-8.2 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-8-emergency-lighting-voice-communication-systems/clause-8.2-emergency-voice-communication-system-and-fire-command-centre-fcc
- **Quote:** "For all buildings belonging to PG III, IV, V, VI, VII, and VIII of more than 24m in habitable height"; "For mixed-use buildings where the habitable height of the non-residential usage is more than 24m."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** When an FCC is needed, check it is on the accessway level, within 5 m travel of the fire lift lobby, at least 6 m2 free and 2 m wide.
- **Owner note:**

| Case | Voice communication and FCC |
|---|---|
| PG III to VIII over 24 m habitable height | Required |
| PG III to VIII with accessible floor area (AFA) over 5000 m2 or occupant load over 1000 (car parks excluded; not schools up to junior college) | Required |
| Mixed-use buildings where the non-residential use is over 24 m | Required |

#### MEC-40 · Fire command centre location, size and rating

- **Rule:** The FCC is on the same level as the fire engine accessway or access road. The travel distance from the FCC door to the fire lift lobby door at the designated storey is not more than 5 m; with no fire lift lobby, the FCC is near the accessway and within 5 m travel of a protected stair serving all storeys. Free working space at least 6 m2 (not counting door swing), minimum clear width 2 m, walls and door 2-hour. Its ACMV has independent ductwork and secondary power, and only listed equipment may share the room.
- **Applies to:** Every building that needs an FCC (MEC-15, MEC-41).
- **Source:** Fire Code 2023, Cl.8.2.4b. to f. (location clause amended 1 Mar 2023), page FC-8.2; Table 6.4A, page FC-T6 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-8-emergency-lighting-voice-communication-systems/clause-8.2-emergency-voice-communication-system-and-fire-command-centre-fcc, https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/related-tables-and-diagrams-of-chapter-6
- **Quote:** "The FCC shall be located at the same level as the fire engine accessway or fire engine access road"; "The travel distance between the nearest edges of the FCC door and fire lift lobby door at the designated storey of the building shall not exceed 5m."; "a free working space (unobstructed by door swing) of at least 6m2 and minimum clear width of 2m"; "Fire Command Centre | 2 hr | 2 hr | 2 hr | 2 hr | S"
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** When an FCC is needed, check it is on the accessway level, within 5 m travel of the fire lift lobby, at least 6 m2 free and 2 m wide.
- **Owner note:**

#### MEC-41 · Other fire command centre triggers

- **Rule:** A building needs an FCC if it needs a fire lift, an emergency voice communication system, or an engineered smoke control system. This catches, for example, a non-residential building with a basement over 2000 m2 (MEC-13) or deeper than 9 m (MEC-11).
- **Applies to:** Any building except PG I and PG II (PG II with up to two car-park-only basements).
- **Source:** Fire Code 2023, Cl.8.2.4a., page FC-8.2 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-8-emergency-lighting-voice-communication-systems/clause-8.2-emergency-voice-communication-system-and-fire-command-centre-fcc
- **Quote:** "A FCC shall be provided in any building, with the exception of buildings under PG I and II (PG II building having not more than two basement storeys used solely for car parking), which requires any of the following installations: (1) Fire lift. (2) Emergency voice communication system. (3) Engineered smoke control system."
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Sum basement floor areas; over 2000 m2 flag an FCC for non-residential; when an FCC is needed, check its location and size as in MEC-40.
- **Owner note:**

### Plant rooms and ventilation

#### MEC-48 · Plant room fire ratings

- **Rule:** In a sprinkler-protected building, plant room walls and doors are rated as below. "B" means not less than the elements of structure where the room sits. In a non-sprinklered building most of these rise to 2 hr walls and 2 hr door. Stacked AHU rooms need a compartment floor at every level.
- **Applies to:** All buildings with these rooms.
- **Source:** Fire Code 2023, Table 6.4A "Compartmentation requirements for special purpose rooms in buildings" (amended 1 Mar 2023), page FC-T6; Cl.6.4.4a. and b., page FC-6.4 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/related-tables-and-diagrams-of-chapter-6, https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.4-fire-sprinkler-installation
- **Quote:** "B - compartmentation and door rating of the special purpose room shall not be less than the fire resistance of the elements of structure of the building where the room is located"; "Fire Command Centre | 2 hr | 2 hr | 2 hr | 2 hr | S"
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Advice only.
- **Caution:** The input gave no quote under this rule. The two quotes above are the Table 6.4A wording the input records under MEC-09 and MEC-40.
- **Owner note:**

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

#### MEC-29 · Cooling tower setback

- **Rule:** Every edge of a cooling tower is at least 5 m from the items below, measured from the nearest edge or structure of the tower: base, basin or sump, packing or infill, the fan exhaust outlet, and any exhaust extension hood. Doors into the 5 m zone are restricted to trained maintenance staff and signed. Each tower has a drift eliminator with drift loss not over 0.01 percent (0.002 percent recommended).
- **Applies to:** All buildings with cooling towers.
- **Source:** COPEH 2025, Section 4, Cl.4.2.1(a) to (d), PDF pages 23 and 24 (printed 17 and 18); Appendix 4 "Illustration of setback measurement of a cooling tower and acceptable structural measures", PDF pages 45 to 48 (printed 39 to 42) · https://assets.app.optical.gov.sg/nea/production/published/collections/content_resource/0853e061-c4b0-483c-9b6b-3067ee556178/5261e7ff-db8b-43fa-a7ff-fbdeacf25407.pdf
- **Quote:** "All edges of a cooling tower shall be located at least 5 metres from any of the following"; "v. boundary of development"; "A structural barrier such as a wall or fence of minimum height of 1.8 metres will need to be built around the CT, at a distance of at least 5 metres from the CT"; "A structure used to elevate the cooling tower such that its base is 6.8 metres high (5 metres setback + 1.8 metres adult height)"; "Each cooling tower shall be equipped with an effective drift eliminator with maximum drift loss not exceeding 0.01%."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Draw a 5 m zone round each cooling tower; flag occupied areas, openable windows, air intakes, kitchen exhaust outlets and the site boundary inside it.
- **Caution:** The NEA clarification circular the first draft cited (CORENET media link) was not opened; the Code itself now carries the rule.
- **Owner note:**

| Keep at least 5 m from | |
|---|---|
| Areas open to people other than trained maintenance staff | Occupied spaces, trafficable areas |
| Building facades with openings into such areas | Including openable windows |
| Outdoor air supply inlets | |
| Exhaust outlets or vents that could carry nutrients for Legionella | Including kitchen exhaust outlets |
| Development boundary | |

| Acceptable ways to keep people out of the 5 m zone |
|---|
| A wall or fence at least 1.8 m high, placed at least 5 m from the tower |
| Raising the tower so its base is 6.8 m up (5 m plus 1.8 m) |
| A non-porous wall with a non-porous canopy reaching 5 m from the tower |
| A non-porous wall whose top edge is at least 5 m from the tower (no door in it) |

#### MEC-30 · Kitchen exhaust discharge and separation

- **Rule:** Kitchen exhaust fumes discharge above the roof. Where that is not practical, the discharge point may be elsewhere outdoors but must not face adjacent buildings (separation measured horizontally from the nearest edge of the outlet to the facade it faces). Exhaust outlets need aesthetic screening from neighbours and the public, especially near homes, and are more than 5 m from all edges or structures of cooling towers. Fumes from the cooking range are extracted and treated by an air cleaning system before discharge.
- **Applies to:** Food shops.
- **Source:** COPEH 2025, Section 3 "Ventilation, ducting and kitchen exhaust systems for food shop", Cl.3.2(a) to (c) and Cl.3.3(a) and (b), PDF pages 21 and 22 (printed 15 and 16); Appendix 3, PDF page 44 (printed 38) · https://assets.app.optical.gov.sg/nea/production/published/collections/content_resource/0853e061-c4b0-483c-9b6b-3067ee556178/5261e7ff-db8b-43fa-a7ff-fbdeacf25407.pdf
- **Quote:** "The fumes from the kitchen exhaust system shall be exhausted above the roof. Where it is not practical to exhaust the fumes at roof, an alternate location of the discharge point in the outdoors may be selected and not face in the direction of adjacent buildings"; "Kitchen exhaust outlets shall be sited more than 5 m from all edges or structures of cooling towers."; "The separation distance should be measured in a horizontal direction from the nearest edge of the KE outlet to the facade of the building that the kitchen exhaust outlet is facing."
- **Checked:** Read at source, corrected: the first draft said 20 m from buildings with immuno-compromised occupants.
- **Status:** In use
- **App check:** Draw a 5 m zone round each cooling tower; flag kitchen exhaust outlets inside it.
- **Caution:** No 20 m distance and no rule on immuno-compromised occupants appears in COPEH 2025 Section 3 or anywhere in the Code (the only mention of "immuno-deficient" is about paper towels in public toilets). The NEA clarification circular the first draft drew the 20 m from was not opened (its old CORENET media link now returns "Page Not Found" on info.corenet.gov.sg), so whether NEA still applies a 20 m figure case by case is unknown; queued for the owner rather than used.
- **Caution:** Cl.3.4 points to SS 553 (paid) for kitchen ventilation rates and to the Fire Code for yearly duct cleaning.
- **Owner note:**

#### MEC-50 · Public toilet ventilation

- **Rule:** Public toilets should be mechanically ventilated; where mechanical, at least 20 air changes per hour. Natural ventilation only if it removes odours effectively, through openable windows or openings totalling at least 5 percent of the toilet floor area. Enclosed service ducts connect to the mechanical ventilation, and exhaust goes directly outdoors without nuisance to neighbours. NEA encourages the same for toilets not open to the public (for example condominiums).
- **Applies to:** Public toilets: toilets the general public can use freely, in malls and floors of commercial buildings with shops, supermarkets and markets, eating places, halls and cinemas, parks, bus interchanges, petrol stations, MRT stations, stadiums and public pools.
- **Source:** COPEH 2025, Cl.2.2.1 (definition), PDF page 16 (printed 10), and Cl.2.6(a) and (b), PDF page 20 (printed 14) · https://assets.app.optical.gov.sg/nea/production/published/collections/content_resource/0853e061-c4b0-483c-9b6b-3067ee556178/5261e7ff-db8b-43fa-a7ff-fbdeacf25407.pdf
- **Quote:** "Where mechanical means are used (i.e. extractor/exhaust fan), the air exchange rate shall have a minimum of 20 air changes per hour."; "Ventilation for toilets with natural ventilation shall be provided by means of one or more openable windows or other openings with an aggregate area of not less than 5 % of the floor area of the toilet."
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Advice only.
- **Caution:** Kitchen, car park and other ventilation rates remain in SS 553 (paid) and are not covered here.
- **Owner note:**

### Water supply and sanitary

#### MEC-46 · Domestic water supply mode and storage

- **Rule:** The supply mode depends on the height of the highest fitting above mean sea level (AMSL), as below. High-level tanks hold one day's water requirement and are compartmented for cleaning. A low-level tank holds at least one fifth of daily demand where its inlet is 25 m to 30 m AMSL, and one third above 30 m; its inlet must not exceed 37 m AMSL.
- **Applies to:** All buildings on PUB water supply.
- **Source:** PUB Handbook on Application for Water Supply (2022), Cl.2.2.1 to 2.2.3, PDF pages 6 to 7 (printed 2 to 3) · https://www.pub.gov.sg/-/media/PUB/PDF/Handbook_on_Application_for_Water_Supply_2022.pdf
- **Quote:** "Not exceeding 25 m | Direct supply to fittings from PUB mains."; "The high level water storage tanks should be sized to be equivalent to the one day's water requirements."
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** From site level plus top fitting height, flag "tank on roof" above 25 m AMSL and "transfer tank plus pumps" above 37 m.
- **Caution:** Per-person demand figures are on a PUB web page that was not opened.
- **Owner note:**

| Highest fitting above mean sea level | Supply mode |
|---|---|
| Up to 25 m | Direct supply from PUB mains |
| Above 25 m up to 37 m (tank inlet) | High-level storage tank |
| Above 37 m | Low-level transfer tank with duplicate pumps to a high-level tank |

#### MEC-45 · Building near public sewers

- **Rule:** No structure goes over or across a sewer or manhole without PUB approval. Structures, including footings and overhangs, keep back from the sewer centreline by the distances below. No manhole goes inside a building or under a structure. Other utilities keep 1 m clear of sewers.
- **Applies to:** Sites with a public sewer.
- **Source:** PUB Code of Practice on Sewerage and Sanitary Works, 3rd Edition, Mar 2025, Cl.1.2.4a., b. (Table 1), d., Cl.1.2.5a., PDF page 11 (printed page 3) · https://www.pub.gov.sg/-/media/PUB/PDF/Code-of-Practice-on-Sewerage-and-Sanitary-Works-3rd-Edition--Mar-2025.pdf
- **Quote:** "No structure, object or buildings shall be placed over or across any sewer/manhole without the approval of PUB."; "No manhole shall be built inside any building or under any structures."
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Draw sewer setback zones from any sewer on the site layer; flag structures or manholes inside them.
- **Owner note:**

| Sewer | Setback from sewer centreline |
|---|---|
| Up to 600 mm diameter, depth up to 3 m | 1.0 m |
| Up to 600 mm diameter, depth over 3 m to 5 m | 1.5 m |
| Up to 600 mm diameter, depth over 5 m | 2.0 m |
| 600 to 1500 mm diameter | 0.5D + 2.5 m |
| 1500 to 2500 mm diameter | 0.5D + 3 m |
| Over 2500 mm diameter | 0.5D + 4 m |
| DTSS | 0.5D + 6 m |

#### MEC-31 · Grease traps

- **Rule:** Fit grease traps (PUB may waive where there is no dine-in). Only culinary water from the kitchen goes to the trap; toilet water must not. Size by "nominal size" to BS EN 1825, or use a PUB standard circular trap, treated as NS 4. Owners need NEA and PUB approval before installing, and the trap is sited where it can be reached for cleaning. PUB recommends cleaning the trap at least once every 2 weeks and flushing the private sewer at least once every 6 months.
- **Applies to:** All food shops and food processing establishments.
- **Source:** PUB Code of Practice on Sewerage and Sanitary Works, 3rd Edition, Mar 2025, Cl.4.2.2a. to d., PDF page 26 · https://www.pub.gov.sg/-/media/PUB/PDF/Code-of-Practice-on-Sewerage-and-Sanitary-Works-3rd-Edition--Mar-2025.pdf; PUB Grease Trap page (last updated 2025) · https://www.pub.gov.sg/Professionals/Requirements/Used-Water/Grease-Trap
- **Quote:** "All food shops and food processing establishments shall have grease traps installed"; "Grease trap capacity shall be based on "nominal size" specified in BS-EN1825."; "Owners are required to seek NEA's and PUB's approval before installation of grease traps."; private sewer flushing "At least once every 6 months" under "Recommended Frequency".
- **Checked:** Read at source, corrected: the first draft said the private sewer is cleaned at least every 6 months, stated as a requirement.
- **Status:** In use
- **App check:** Advice only.
- **Caution:** The cleaning and flushing frequencies are PUB's "Recommended Frequency", not requirements.
- **Owner note:**

### Refuse

#### MEC-24 · Refuse chutes

- **Rule:** Provide refuse chutes, so occupants need not take refuse into lifts or down the stairs. Put a recyclables chute next to every refuse chute.
- **Applies to:** Residential buildings, and buildings with a residential component, taller than four storeys.
- **Source:** COPEH 2025, Cl.1.3, PDF page 7 (printed 1); Cl.6.4(a), PDF page 33 (printed 27) · https://assets.app.optical.gov.sg/nea/production/published/collections/content_resource/0853e061-c4b0-483c-9b6b-3067ee556178/5261e7ff-db8b-43fa-a7ff-fbdeacf25407.pdf
- **Quote:** "Refuse chutes shall be provided for residential buildings and buildings with residential component taller than four (4) storeys so that occupants need not have to bring their refuse into lifts or walk down the stairs with it."; "A recyclables chute shall be provided next to every refuse chute in the premises."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Residential or mixed building over four storeys: check a refuse chute shaft of at least 0.3 m2 running to the roof, with a chute chamber at the bottom.
- **Caution:** The first draft said "residential buildings" only; the Code also covers mixed-use buildings with a residential component. The first draft cited COPEH 2024; the current edition is the 2025 (17th) edition.
- **Owner note:**

#### MEC-25 · Refuse chute size and chamber

- **Rule:** A refuse chute is reinforced concrete with a cross-section of at least 0.3 m2, runs up to and ends at the roof, and is vented at the top. A chamber at the bottom holds one bin with at least one day's refuse; the details are below.
- **Applies to:** Every refuse chute (see MEC-24).
- **Source:** COPEH 2025, Cl.1.3(a) to (c) and Cl.1.4(a) to (e), PDF pages 7 and 8 (printed 1 and 2) · https://assets.app.optical.gov.sg/nea/production/published/collections/content_resource/0853e061-c4b0-483c-9b6b-3067ee556178/5261e7ff-db8b-43fa-a7ff-fbdeacf25407.pdf
- **Quote:** "The refuse chute shall be made of reinforced concrete with cross-sectional area of at least 0.3 sq m."; "The chute shall terminate at the roof of a building. The chute shall be ventilated at the top with at least two openings of effective area not less than 0.1 sq m each."; "The refuse bin shall have a maximum capacity of 660 litres."; "the total daily refuse output from all the premises connected to the chute shall not exceed 1,980 L."
- **Checked:** Read at source, corrected: the first draft said round at least 600 mm.
- **Status:** In use
- **App check:** Residential or mixed building over four storeys: check a refuse chute shaft of at least 0.3 m2 running to the roof, with a chute chamber at the bottom.
- **Caution:** The Code gives no diameter; the size rule is the 0.3 m2 cross-section only. The first draft also lacked the reinforced concrete, top vent and chamber requirements.
- **Owner note:**

| Item | Requirement |
|---|---|
| Chute | Reinforced concrete, cross-section at least 0.3 m2, running up to and ending at the roof |
| Top vents | At least two openings of at least 0.1 m2 each; at least 2.1 m above roof level where the roof is a terrace or garden |
| Chamber bin | One SS EN-840 wheeled bin of at most 660 litres, holding at least one day's refuse of the premises it serves |
| Daily refuse output on one chute | Not more than 1,980 litres |
| Chamber floor | Recessed at least 100 mm below the apron |
| Gap from chute end to bin top | At most 200 mm |
| Flap door | Airtight, non-corrosive |

#### MEC-26 · Bin centre

- **Rule:** A development not using a refuse room system has a bin point or a bin centre within the premises; a bin centre is required where refuse output exceeds 1,000 litres a day. Storage (bin centre or bin point plus all chute chambers) holds at least two days' refuse output. Refuse output figures and bin centre requirements are below.
- **Applies to:** All developments.
- **Source:** COPEH 2025, Cl.1.2(a), PDF page 7 (printed 1); Cl.1.4(f) and Cl.1.6(a) to (j), PDF pages 8 to 11 (printed 2 to 5); Appendix 1A (typical bin centre layout), PDF page 36; refuse room alternative Cl.1.5 · https://assets.app.optical.gov.sg/nea/production/published/collections/content_resource/0853e061-c4b0-483c-9b6b-3067ee556178/5261e7ff-db8b-43fa-a7ff-fbdeacf25407.pdf
- **Quote:** "A bin centre shall be provided if refuse output exceeds 1,000 litres/day."; "the combined refuse storage capacity of the bin centre or bin point and the refuse chute chambers shall be sufficient for at least two (2) days of refuse output of the development."; "The required roller shutter opening of the bin centre shall be 4 m (clear width) by 5 m (clear height)."; "An access walkway of at least 1 m clear width around all items in the bin centre shall be provided."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Estimate refuse output from use and GFA (COPEH Cl.1.2); over 1,000 litres a day flag a bin centre; at 4,000 litres a day or more check a 4 m x 5 m shutter, 13 m setback in front and 5 m clear height.
- **Caution:** The input gives the retail (30) and restaurant or food shop (200) refuse figures without a unit; they follow the office figure of 15 litres per 100 m2 GFA, but the unit is not stated for them. Check Cl.1.2 before relying on them.
- **Owner note:**

| Use (examples of refuse output) | Refuse output |
|---|---|
| Residential | 20 litres per dwelling a day |
| Office | 15 litres per 100 m2 GFA |
| Retail | 30 |
| Restaurant or food shop | 200 |

| Case | Requirement |
|---|---|
| Below 4,000 litres a day | SS EN-840 wheeled bins |
| 4,000 litres a day or more | Enclosed roll-on roll-off (RORO) compactor, dust screw compactor or rotary drum; roller shutter opening 4 m clear width by 5 m clear height; 5 m clear height in front; setback at least 13 m for the refuse vehicle; swept path with 9 m minimum turning radius; floor level with the access road |
| Every bin centre | 1 m clear walkway around all items; walls lined with smooth impervious material; floor graded to a gully connected to the sewer; roof with no gutters; entrance and vents facing away from homes nearby |
| Refuse room alternative | Holds the full two days' output itself; 13 m level setback; 9 m turning radius; roller shutter 3.4 m wide by 4 m high |

#### MEC-27 · Refuse vehicle access

- **Rule:** Bins are transferred and refuse trucks collect only from within the premises. Provide at least 4 m clear height at the development's ingress and egress for the refuse vehicle. Where a RORO compactor or other haulage system is used, provide 5 m clear height in front of the bin centre.
- **Applies to:** All developments.
- **Source:** COPEH 2025, Cl.1.6 (opening paragraph) and Cl.1.6(j)(ii), PDF pages 9 and 10 (printed 3 and 4) · https://assets.app.optical.gov.sg/nea/production/published/collections/content_resource/0853e061-c4b0-483c-9b6b-3067ee556178/5261e7ff-db8b-43fa-a7ff-fbdeacf25407.pdf
- **Quote:** "Transferring of bins and refuse truck collections shall be carried out only from within the premises. A minimum clear height of 4m shall be provided at development ingress and egress for refuse collection vehicle access."; "A 5 m clear height shall also be provided in front of the entrance when a RORO compactor/container or any other refuse storage system that requires haulage is provided."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Check 4 m clear height at the site entrance; 5 m clear height in front of a RORO bin centre.
- **Owner note:**

#### MEC-28 · Pneumatic waste conveyance

- **Rule:** Provide a pneumatic waste conveyance system (PWCS) designed to SS 642. Its exhaust air discharge is as high as possible and pointed away from homes and shops, and its bin centre meets the bin centre rules (MEC-26) and holds at least two days' refuse. Inside gazetted district PWCS (DPWCS) areas, refuse and recyclables chutes connect to the DPWCS, with temporary storage for at least 15 percent of daily output, plus a bin point of at least 3 m x 2 m for bulky refuse.
- **Applies to:** All new strata-titled properties with 500 or more residential dwelling units, with development applications to URA from 1 April 2018. DPWCS part: residential, office, hotel and civic buildings taller than four storeys in gazetted DPWCS areas.
- **Source:** COPEH 2025, Cl.1.7 and Cl.1.7.1(a) and (d), PDF pages 11 and 12 (printed 5 and 6) · https://assets.app.optical.gov.sg/nea/production/published/collections/content_resource/0853e061-c4b0-483c-9b6b-3067ee556178/5261e7ff-db8b-43fa-a7ff-fbdeacf25407.pdf
- **Quote:** "All new strata-titled properties with 500 or more residential dwelling units for which development applications are submitted to URA from 1 April 2018 onwards shall be provided with a PWCS."; "The design of the PWCS shall comply with the latest Singapore Standard SS 642"
- **Checked:** Read at source, corrected: the first draft said private non-landed residential of 500 units or more.
- **Status:** In use
- **App check:** Advice only.
- **Caution:** SS 642 is a paid standard and was not read. The DPWCS part was added in the second check.
- **Owner note:**

### Gas

#### MEC-21 · LPG cylinders outdoors

- **Rule:** LPG cylinder installations go outdoors at ground level. Indoors they are allowed only in a compartment meeting every condition below. Inside a home, at most 30 kg (2 x 15 kg).
- **Applies to:** Commercial and industrial buildings; homes for the 30 kg limit.
- **Source:** Fire Code 2023, Cl.10.1.1b. and c., Cl.10.1.4, page FC-10.1 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-10-requirements-for-special-installations/clause-10.1-liquefied-petroleum-gas-lpg-cylinder-installations
- **Quote:** "All LPG cylinder installations shall be located outdoors and on the ground levels for all commercial and industrial buildings. Locating LPG cylinders indoors shall comply to the requirements of Cl.10.1.4."; "A maximum of 400kg of LPG is allowed to be installed using a single manifold system inside a compartment."
- **Checked:** Read at source, corrected: the first draft said indoor placement needs special SCDF approval.
- **Status:** In use
- **App check:** LPG store on ground level, outdoors.
- **Owner note:**

| Indoor LPG compartment | Requirement |
|---|---|
| Location | Separate ground-floor compartment with at least one external wall |
| Access | No access into the building |
| Walls to the building | 2-hour masonry |
| Manifold | Single manifold |
| Quantity | At most 400 kg and 8 cylinders (200 kg if not sprinklered) |
| Door sill | 250 mm |

#### MEC-22 · LPG cylinder quantities and spacing

- **Rule:** Outdoor LPG cylinders keep the distances below, and manifolds and cabinets are limited by use as below.
- **Applies to:** Outdoor LPG cylinder installations.
- **Source:** Fire Code 2023, Cl.10.1.3a.(2) to (9), Cl.10.1.3c.(6), Cl.10.1.3d.(1) and (2), page FC-10.1 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-10-requirements-for-special-installations/clause-10.1-liquefied-petroleum-gas-lpg-cylinder-installations
- **Quote:** "LPG cylinders shall be located at least 10m away from any fire hydrant."; "each cabinet is allowed to house a maximum of 6 x 50kg LPG cylinders"; "each cabinet is allowed to house a maximum of 10 x 50kg LPG cylinders"; "The distance between two separate manifold systems shall be at least 3m. If a 2-hr fire-rated wall is constructed, the distance between the two nearest cylinders can be halved."
- **Checked:** Read at source, corrected: the first draft said groups of at most 10 x 50 kg, separated by a 2-hour wall or 3 m.
- **Status:** In use
- **App check:** LPG store at least 10 m from a hydrant and 3 m from boundary and accessway.
- **Caution:** The 10 x 50 kg cabinet applies to industrial use only; eating outlets are 6 x 50 kg per cabinet. The licence statement was not checked (gobusiness.gov.sg not opened); SCDF does state that P&FM storage is licensed under the Fire Safety (P&FM) Regulations 2020.
- **Owner note:**

| Item | Requirement |
|---|---|
| From any fire hydrant | At least 10 m |
| From any boundary and any fire engine accessway | At least 3 m |
| From a vehicle parking lot | 3 m |
| From building openings | 1.5 m, or a 2-hour wall 1.8 m high |
| Between two separate manifold systems | At least 3 m (halved with a 2-hour wall) |
| Eating outlets | Up to 600 kg per manifold; at most two steel cabinets of 6 x 50 kg each; at most two manifolds per building |
| Industrial | Over 600 kg up to 1000 kg per manifold; cabinets of at most 10 x 50 kg |

### Energy and building envelope

#### MEC-34 · Environmental sustainability threshold

- **Rule:** New buildings, additions that add 5000 m2 GFA or more, and major retrofitting of buildings of 5000 m2 GFA or more must meet the Building Control (Environmental Sustainability) Regulations 2008, now including the (Amendment) Regulations 2025. The code edition depends on the date of first URA planning submission, as below.
- **Applies to:** New buildings, additions of 5000 m2 GFA or more, major retrofitting of buildings of 5000 m2 GFA or more.
- **Source:** BCA, "Regulatory Requirements for New Buildings and Existing Buildings undergoing Major Additions and Alterations" · https://www1.bca.gov.sg/sustainability/legislation-on-environmental-sustainability-for-buildings/new-buildings-and-existing-buildings-undergoing-major-additions-and-alterations/
- **Quote:** "All new buildings with a gross floor area of 5,000m2 or more"; "Applicable for projects with 1st submission date for planning permission from 1 Dec 2021 onwards"; "From 1 June 2027 onwards | Code for Environmental Sustainability of Buildings, Edition 4.1, Dec 2026"
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Caution:** Edition 4.1 (from 1 June 2027): the PDF itself does not state its start date; the 1 June 2027 date comes from the BCA page above. A word-by-word comparison of Sections 3 and 4.1 (scope and base requirements) against Edition 4.0 found no change to who must comply. Changes that touch this file are noted under MEC-35 to 39.
- **Caution:** Other Edition 4.1 changes in the base requirements: the reference list adds TR 102 (passive displacement cooling) and TR 141 (hybrid cooling); lighting for common areas and interior spaces moves from "at least 40% more energy efficient" to "at least 10% more energy efficient" than the SS 530 lighting power budget (Table 4.1(a) RB02-2, page 10; Table 4.1(b) NRB03-2(b), page 15), outside this file's scope; VRF instrumentation (NRB04-2, page 16) is now triggered by "total installed cooling capacity is 500 RT or more" instead of an aggregate conditioned floor area of 2000 m2 or more. ES Code 4.1 · https://file.go.gov.sg/es-code-ed4-1.pdf
- **Owner note:**

| First URA planning submission | Code that applies |
|---|---|
| 1 Dec 2021 to 31 May 2027 | Code for Environmental Sustainability of Buildings, Edition 4.0 (Sep 2021) |
| From 1 Jun 2027 | Code for Environmental Sustainability of Buildings, Edition 4.1 (Dec 2026) |

#### MEC-35 · ETTV for non-residential buildings

- **Rule:** The building envelope has an ETTV of not more than 45 W/m2, or meets the deemed-to-satisfy table of window-to-wall ratio (WWR) against glass shading coefficient (SC): for example WWR below 0.20 with SC up to 0.51; WWR 0.40 to 0.50 with SC up to 0.22.
- **Applies to:** Non-residential buildings with an aggregate air-conditioned area of more than 500 m2.
- **Source:** Code for Environmental Sustainability of Buildings, Edition 4.0, Sep 2021, Table 4.1(b), NRB01-1(a) and (b), PDF page 11 (printed page 7); repeated in NRB01-1 guidance, PDF page 66 · https://isomer-user-content.by.gov.sg/338/e10c055b-7b54-4405-852b-fa3f661af697/es-code_reg-2008_edition-4-0.pdf
- **Quote:** "The building envelope is to be designed with Envelope Thermal Transfer Value (ETTV) of not more than 45 W/m2"; "Buildings with an aggregate air-conditioning area of more than 500 m2"
- **Checked:** Read at source, corrected: the first draft said 50 W/m2.
- **Status:** In use
- **App check:** Report window-to-wall ratio per facade and flag the matching glass shading coefficient limit.
- **Caution:** The 50 W/m2 figure came from a superseded Green Mark submission form ("COP V2_Nov 2010_GM_V4", for the Edition 2 period, 1 Dec 2010 to 14 Jan 2013). 50 W/m2 in the current code is the roof RTTV limit (MEC-38).
- **Caution:** Edition 4.1 (applies to projects from 1 Jun 2027): the ETTV limit stays 45 W/m2 and the WWR/SC deemed-to-satisfy table is unchanged. The one change: underground building structures and facilities are now excluded. ES Code 4.1, Table 4.1(b) NRB01-1, page 11 · https://file.go.gov.sg/es-code-ed4-1.pdf. Quote: "Buildings with an aggregate air-conditioning area of more than 500 m2, except for underground building structures or facilities."
- **Owner note:**

#### MEC-37 · RETV for residential buildings

- **Rule:** The residential envelope has an RETV of not more than 22 W/m2, or meets the deemed-to-satisfy table: for example WWR below 0.30 with glass SC up to 0.67; WWR 0.45 to 0.50 with SC up to 0.43. For several blocks, the weighted average meets 22 W/m2 and each block should stay below 25 W/m2. 20 W/m2 earns an enhanced-envelope credit only.
- **Applies to:** Residential buildings.
- **Source:** Code for Environmental Sustainability of Buildings, Edition 4.0, Sep 2021, Table 4.1(a) RB01-1, PDF page 9 (printed 5); guidance RB01-1, PDF page 34 · https://isomer-user-content.by.gov.sg/338/e10c055b-7b54-4405-852b-fa3f661af697/es-code_reg-2008_edition-4-0.pdf
- **Quote:** "Residential Envelope Transmittance Value (RETV) of not more than 22 W/m2"; "the RETV of each block to be of reasonable range (i.e. less than 25 W/m2)"
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Report window-to-wall ratio per facade and flag the matching glass shading coefficient limit.
- **Caution:** Edition 4.1 (applies from 1 Jun 2027): no change. RETV not more than 22 W/m2 and the same WWR/SC table (WWR below 0.30, SC up to 0.67, down to WWR 0.45 to 0.50, SC up to 0.43). ES Code 4.1, Table 4.1(a) RB01-1, page 9 · https://file.go.gov.sg/es-code-ed4-1.pdf. Quote: "Residential Envelope Transmittance Value (RETV) of not more than 22 W/m2". The 20 W/m2 enhanced-envelope credit is also kept (RBE01-1(a), page 20).
- **Owner note:**

#### MEC-38 · Roof thermal limits, non-residential

- **Rule:** A roof with skylights has an RTTV of not more than 50 W/m2. A roof without skylights keeps its average U-value within the limits below.
- **Applies to:** Non-residential buildings.
- **Source:** ES Code Edition 4.0, Table 4.1(b) NRB01-2(a) and (b), PDF page 11 · https://isomer-user-content.by.gov.sg/338/e10c055b-7b54-4405-852b-fa3f661af697/es-code_reg-2008_edition-4-0.pdf
- **Quote:** "The roof with skylights is to be designed with Roof Thermal Transfer Value (RTTV) of not more than 50 W/m2"
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Report window-to-wall ratio per facade and flag the matching glass shading coefficient limit.
- **Caution:** Edition 4.1 (applies from 1 Jun 2027): limits unchanged (RTTV 50 W/m2; U-values 0.5, 0.8, 1.2). What changes is the split: RTTV now applies only to skylit roofs of buildings with more than 500 m2 air-conditioned area, and every other roof (including skylit roofs of smaller buildings) uses the U-value limits. ES Code 4.1, Table 4.1(b) NRB01-2(a) and (b), page 11 · https://file.go.gov.sg/es-code-ed4-1.pdf. Quotes: "Roofs with skylights for building with an aggregate air-conditioned area of more than 500 m² is to be designed with Roof Thermal Transfer Value (RTTV) of not more than 50 W/m2"; "For all roofs not requiring RTTV computation, the average thermal transmittance (U-Value) of roof shall not exceed the prescribed limits". Edition 4.0 said "For roof without skylights".
- **Owner note:**

| Roof weight group | Average U-value, not more than |
|---|---|
| Light, under 50 kg/m2 | 0.5 W/m2K |
| Medium, 50 to 230 kg/m2 | 0.8 W/m2K |
| Heavy, over 230 kg/m2 | 1.2 W/m2K |

#### MEC-39 · Roof thermal limits, residential

- **Rule:** The roof keeps its average U-value within the limits below, using the same weight groups as MEC-38.
- **Applies to:** Residential buildings.
- **Source:** ES Code Edition 4.0, Table 4.1(a) RB01-2, PDF page 9 · https://isomer-user-content.by.gov.sg/338/e10c055b-7b54-4405-852b-fa3f661af697/es-code_reg-2008_edition-4-0.pdf
- **Quote:** "The average thermal transmittance (U-Value) of roof shall not exceed the prescribed limits"
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Report window-to-wall ratio per facade and flag the matching glass shading coefficient limit.
- **Caution:** Edition 4.1 (applies from 1 Jun 2027): no change. Light under 50 kg/m2: 0.8; medium 50 to 230: 1.1; heavy over 230: 1.5 W/m2K. ES Code 4.1, Table 4.1(a) RB01-2, page 9 · https://file.go.gov.sg/es-code-ed4-1.pdf
- **Owner note:**

| Roof weight group | Average U-value, not more than |
|---|---|
| Light | 0.8 W/m2K |
| Medium | 1.1 W/m2K |
| Heavy | 1.5 W/m2K |

#### MEC-36 · Air-conditioning plant efficiency

- **Rule:** Air-conditioning plant meets the efficiency limits below. It does not change the layout.
- **Applies to:** Non-residential buildings with an aggregate air-conditioned area over 500 m2 (mandatory); residential buildings for the residential rows.
- **Source:** Code for Environmental Sustainability of Buildings, Edition 4.0, Sep 2021, Table 4.1(b) NRB03-2(a), PDF pages 13 to 14 (printed 9 to 10); Table 4.1(a) RB02-1, PDF page 10 · https://isomer-user-content.by.gov.sg/338/e10c055b-7b54-4405-852b-fa3f661af697/es-code_reg-2008_edition-4-0.pdf
- **Quote:** "New Buildings ... 0.85 kW/RT"; "For new commercial buildings, the limit set on the water-side component system efficiency is 0.63 kW/RT."; "centralised cooling systems (CCS) provided are to be designed to meet the minimum energy performance standard of 0.67 kW/RT."
- **Checked:** Read at source, corrected: the first draft said 0.70 kW/RT (500 RT or more), 0.80 kW/RT below, a 0.85 tier for some sizes.
- **Status:** In use
- **App check:** Advice only.
- **Caution:** The first draft's figures are real but come from the superseded 2010 Green Mark form (it shows water-cooled 0.70 and 0.80; air-cooled or unitary 0.80 and 0.90) · https://isomer-user-content.by.gov.sg/338/e9dfa7b1-5e33-464e-88e8-cd6b36d33965/form-nonres_v4.pdf
- **Caution:** Edition 4.1 (applies to projects from 1 Jun 2027): the non-residential plant figures are unchanged: 0.85 kW/RT (new) and 0.9 kW/RT (major retrofit) total system efficiency, 0.63 kW/RT water-side for new commercial buildings, air-side 0.25 kW/RT, air-cooled 1.0 kW/RT, unitary 0.78 kW/RT (ES Code 4.1, Table 4.1(b) NRB03-2(a), pages 13 and 14). The residential split and VRF requirement now states efficiency figures as well as tick ratings: single or multi-split "Weighted COP ≥ 5.50 (for inverter AC units)" or "COP100% ≥ 5.50 (for other AC units)", "5-tick rated or equivalent"; VRF "5.25 ≤ IEER < 5.70", "3-tick rated or equivalent"; centralised cooling still 0.67 kW/RT (Table 4.1(a) RB02-1, page 10). So from June 2027 a non-labelled unit can comply by meeting the COP or IEER figure. · https://file.go.gov.sg/es-code-ed4-1.pdf
- **Owner note:**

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

## Not read

#### MEC-23 · Piped gas

- **Rule:** Gas installations downstream of the service isolation valve comply with SS 608; SS 608:2024 is required from 1 Sep 2025.
- **Applies to:** Piped gas installations downstream of the service isolation valve.
- **Source:** SS 608 (paid standard); EMA circular RD/G02/2025 · https://elise.ema.gov.sg/eguides/Circular_RD_G02_2025_ELISE.pdf
- **Checked:** Not read: paid standard SS 608; EMA circular host refused.
- **Status:** Not read
- **App check:** Advice only.
- **Caution:** Draft text kept as a lead only. Both sources are on ema.gov.sg and elise.ema.gov.sg. In the second check the proxy still refused elise.ema.gov.sg (HTTP 403); www.ema.gov.sg answers but serves only a bot-check page (no content) for its circulars page. A search-result summary of the circular repeats the 1 Sep 2025 date, but that is not a reading of the document.
- **Owner note:**

#### MEC-32 · Water tank and pump room

- **Rule:** In non-landed developments, tanks are in a secured, locked, dedicated tank or pump room, segregated from telecom, lift, firefighting and ACMV equipment.
- **Applies to:** Non-landed developments.
- **Source:** SS 636 (paid standard); PUB circular on SS 636 Amendment No. 4 · https://www.corenet.gov.sg/media/2330777/singapore-standard-ss-636-%E2%80%93-code-of-practice-for-water-services-%E2%80%93-amendment-no-4.pdf
- **Checked:** Not read: paid standard SS 636; PUB circular link returns "Page Not Found".
- **Status:** Not read
- **App check:** Do not check until verified.
- **Caution:** Lead only. Read at source: PUB Handbook on Application for Water Supply (2022), Cl.3.12.2 and 3.12.4: tanks and the premises where they are "are kept properly locked at all times", and for non-landed developments "all security measures stipulated in "Storage" in Singapore Standard 636 are complied with" · https://www.pub.gov.sg/-/media/PUB/PDF/Handbook_on_Application_for_Water_Supply_2022.pdf. The "dedicated" and "segregated" parts were not seen.
- **Caution:** The old CORENET link redirects to info.corenet.gov.sg and returns a "Page Not Found" page; no current copy was found on PUB's circulars page. A search-result summary describes the clause 7.1.19(a) wording, but that is not a reading of the document.
- **Owner note:**

#### MEC-33 · Outdoor air rates

- **Rule:** Design ACMV to the SS 553 minimum outdoor air rates.
- **Applies to:** All buildings.
- **Source:** SS 553, Code of Practice for Air-Conditioning and Mechanical Ventilation (paid standard) · www.singaporestandardseshop.sg; JTC annex · www.jtc.gov.sg
- **Checked:** Not read: paid standard SS 553.
- **Status:** Not read
- **App check:** Advice only.
- **Caution:** Lead only. www.singaporestandardseshop.sg is blocked and www.jtc.gov.sg was not reachable. ES Code Edition 4.0 refers to "SS 553 : Code of Practice for Air-Conditioning and Mechanical Ventilation" (Table 4.1(b), NRB03-2 note 1) but quotes no rates. ES Code Edition 4.1 (Dec 2026) and COPEH 2025 also refer to SS 553 (ES 4.1 Cl.3.2 f. and NRB03-2(c): mechanical ventilation for normally occupied spaces "at least 10% more energy efficient than the prescribed standard stated in SS 553"; COPEH 2025 Cl.3.4(b) for kitchen ventilation) but neither quotes outdoor air rates. The only ventilation rate found in a reachable official document is the public toilet rate in MEC-50.
- **Owner note:**

## Questions to ask the user

1. What is the building used for, storey by storey (residential, office, retail, hotel, healthcare, industrial, car park)? This sets the purpose group.
2. How tall is it to the highest habitable floor, measured from where the fire engine will park? (10 m, 24 m, 50 m, 60 m are the key steps; 40 storeys for residential fire lifts.)
3. Is there a basement, what is its total floor area, and how deep is it (9 m triggers two fire lifts)? Is there a basement car park, and is it compartmented from the rest?
4. Total gross floor area, and air-conditioned area? (5000 m2 GFA triggers the sustainability regulations; 500 m2 air-conditioned triggers ETTV and plant efficiency.)
5. Air-conditioning: central chilled water with cooling towers, or split or VRF units? Is the roof available for plant? Are there skylights?
6. How many dwelling units, how many storeys, and is it strata-titled? (Refuse chute above four storeys, MEC-24; PWCS at 500 strata units, MEC-28.)
7. Any commercial kitchen or food outlet? (Grease trap, gas, kitchen exhaust at roof and more than 5 m from cooling towers, MEC-30.)
8. Gas supply: piped town gas, LPG cylinders, or all-electric?
9. Is there an atrium, and how tall?
10. Where are the site entrances, roads and public sewers? (Fire engine access, hydrants, sewer setback.)
11. What is the site level above mean sea level, and the height of the top water fitting? (Water supply mode.)

## Library items

| Item | Typical size | Source |
|---|---|---|
| Fire engine access road | At least 4 m wide | MEC-16 |
| Fire engine accessway | More than 6 m wide (over 10 m to 50 m) or more than 7 m (above 50 m); PG II length at least quarter perimeter, minimum 15 m | MEC-17 |
| Fire access opening | At least 850 mm by 1 m, sill not over 1.1 m, head at least 1.8 m | MEC-18 |
| Fire command centre | At least 6 m2 free working space, 2 m clear width, 2-hour walls and door | MEC-40 |
| Fire pump room, fire tank room | Walls and door not less than the structure rating ("B") | MEC-09, MEC-48 |
| Wet riser break tank | At least 11.5 m3 per wet rising main | MEC-47 |
| LPG cabinet | Eating outlet at most 6 x 50 kg; industrial at most 10 x 50 kg; cabinets 600 mm apart | MEC-22 |
| Indoor LPG compartment | Ground floor, external wall, 2-hour masonry walls, 250 mm door sill, at most 400 kg | MEC-21 |
| Hose reel | Within 5 m of exit door, 36 m coverage | MEC-43 |
| Sewer setback | 1.0 m to 2.0 m for sewers up to 600 mm, by depth | MEC-45 |
| Refuse chute shaft | Reinforced concrete, at least 0.3 m2 cross-section, to roof, two top vents of at least 0.1 m2 | MEC-25 |
| Refuse chute chamber | Holds one SS EN-840 bin of at most 660 litres; floor 100 mm below apron | MEC-25 |
| Bin centre (4,000 litres a day or more) | Roller shutter 4 m wide by 5 m high clear, 13 m setback, 1 m walkway round all items | MEC-26 |
| Refuse vehicle route | 4 m clear height at site entrance and exit; 5 m in front of a RORO bin centre | MEC-27 |
| Cooling tower clear zone | 5 m from every edge; or 1.8 m fence at 5 m, or base raised to 6.8 m | MEC-29 |
| DPWCS bulky refuse bin point | At least 3 m x 2 m | MEC-28 |

## Gaps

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

## Sources read

| Document | Edition | Where |
|---|---|---|
| SCDF Code of Practice for Fire Precautions in Buildings 2023 ("Fire Code 2023"), web pages | 2023, pages marked "Updated 3 Sep 2026", all amendments to that date | https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/ (page addresses under each rule) |
| NEA Code of Practice on Environmental Health ("COPEH 2025"), 56-page PDF | 2025, 17th edition (Amended in Dec 2025); page numbers are PDF pages, printed page in brackets | https://assets.app.optical.gov.sg/nea/production/published/collections/content_resource/0853e061-c4b0-483c-9b6b-3067ee556178/5261e7ff-db8b-43fa-a7ff-fbdeacf25407.pdf, linked from https://www.nea.gov.sg/resources/code-of-practice-on-environmental-health-copeh |
| BCA Code for Environmental Sustainability of Buildings | Edition 4.0, Sep 2021 | https://isomer-user-content.by.gov.sg/338/e10c055b-7b54-4405-852b-fa3f661af697/es-code_reg-2008_edition-4-0.pdf |
| BCA Code for Environmental Sustainability of Buildings, 183-page PDF | Edition 4.1, Dec 2026; page numbers are the "Page n of 183" footers | https://file.go.gov.sg/es-code-ed4-1.pdf (BCA's link https://go.gov.sg/ES-code-ed4-1 redirects there) |
| BCA, Regulatory Requirements for New Buildings and Existing Buildings undergoing Major Additions and Alterations | Web page | https://www1.bca.gov.sg/sustainability/legislation-on-environmental-sustainability-for-buildings/new-buildings-and-existing-buildings-undergoing-major-additions-and-alterations/ |
| PUB Code of Practice on Sewerage and Sanitary Works | 3rd Edition, Mar 2025 | https://www.pub.gov.sg/-/media/PUB/PDF/Code-of-Practice-on-Sewerage-and-Sanitary-Works-3rd-Edition--Mar-2025.pdf |
| PUB Grease Trap page | Last updated 2025 | https://www.pub.gov.sg/Professionals/Requirements/Used-Water/Grease-Trap |
| PUB Handbook on Application for Water Supply | 2022 | https://www.pub.gov.sg/-/media/PUB/PDF/Handbook_on_Application_for_Water_Supply_2022.pdf |
| Green Mark submission form (superseded; read only to trace the first draft's figures) | "COP V2_Nov 2010_GM_V4" | https://isomer-user-content.by.gov.sg/338/e9dfa7b1-5e33-464e-88e8-cd6b36d33965/form-nonres_v4.pdf |

## Change log

- 11 Dec 2026 · Drafted from public sources, checked at source in two passes, approved for use by the owner.
- 26 Dec 2026 · Homes only: a "Homes" line added to MEC-12, MEC-44, saying what flats and condominiums need instead (approved by the owner; read by an AI, see homes.md). The rule itself, and its owner note, are unchanged for every other building.
- 27 Dec 2026 · MEC-51 to MEC-58 added (extinguishers, landing valves, breeching inlets, hose reels), approved by the owner for use; read by an AI, not by a professional. Drafts FIR-01 to 04 and FIR-18 to 21 in docs/rules-drafts/fire.md.
- 27 Dec 2026 · MEC-11: every part of a storey within 60 m of a fire lift door (Cl.6.6.4c.(3)) and the evacuation lift with its exceptions (Cl.6.6.5) added, as SCDF's page stands. Approved by the owner on 27 Dec 2026. Read by an AI, not by a professional.
