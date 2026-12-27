# Fire protection rules: the draft, approved 27 December 2026

**All 23 are approved** by the owner, 27 December 2026, and are in use from docs/rules: FIR-01 to 04 are MEC-51 to 54, FIR-05 to 17 are SVC-D42 to D54, FIR-18 to 21 are MEC-55 to 58, FIR-22 and 23 are ELE-37 and ELE-38. This draft is kept as the record. StoreyBook does not read it: edit the rule files.

- **Read on:** 26 December 2026, on the open pages of the Singapore Civil Defence Force (SCDF), Fire Code 2023. Each page says "Updated 3 Sep 2026".
- **Not read:** SS 575 (rising mains and hose reels), SS 578 (portable fire extinguishers), SS 645 (fire alarm systems), SS 563 (exit lighting). They are paid standards. Where the Fire Code only points at one of them, the block says so and gives no figure of its own.
- **Not legal advice.** A qualified person must check every one of these before it is relied on.
- Two sorts of text are on an SCDF page: the **clause**, which binds, and the **explanation** under it, which helps to read the clause. Each quote says which it is.

The numbers FIR-01 onwards are for this draft only.

## What the app did before these were approved

It has the symbols, so a person can place each device by hand. It places by itself only what a rule in use covers: rising mains and landing valves (MEC-01, MEC-02, MEC-10), hose reels (MEC-43), call points in offices and shops (SVC-D04), and exit signs and emergency lights (ELE rules). For the rest it says "not checked".

---

## 1 · Fire extinguishers

Goes to: `docs/rules/mechanical.md`

#### FIR-01 · Where fire extinguishers are needed

- **Rule:** Put portable fire extinguishers in every building, but not in single homes (purpose group I) and not on the residential floors of flats (purpose group II). Two sorts of roof with only solar panels, and green roofs used only for maintenance, are also left out.
- **Applies to:** All other buildings, every storey.
- **Source:** SCDF Fire Code 2023, Cl. 6.1.2a. https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.1-portable-extinguishers
- **Quote:** Clause: "Fire extinguishers shall be provided in all buildings except the following: (1) PG I buildings; (2) residential floors of PG II buildings;"
- **Checked:** Read at source, 26 December 2026.
- **Status:** In use since 27 December 2026 as MEC-51 in docs/rules, approved by the owner. The rule file is the one to edit.
- **App check:** Every storey of a building that is not homes has at least one item with the Library code FEXT.
- **Caution:** The explanation adds that plant rooms, switch rooms and stores in a block of flats should still have suitable extinguishers.
- **Owner note:**

#### FIR-02 · Nobody walks more than 15 m to an extinguisher

- **Rule:** Place extinguishers so that no person travels more than 15 m to reach one.
- **Applies to:** Every storey that needs extinguishers (FIR-01).
- **Source:** SCDF Fire Code 2023, explanation to Cl. 6.1.3. Same page as FIR-01.
- **Quote:** Explanation: "Fire extinguishers shall be located so that no person needs to travel more than 15m to reach an extinguisher."
- **Checked:** Read at source, 26 December 2026.
- **Status:** In use since 27 December 2026 as MEC-52 in docs/rules, approved by the owner. The rule file is the one to edit.
- **App check:** Walk from the farthest point of each floor to the nearest extinguisher. The app can measure this now.
- **Caution:** This is in the explanation, not in the clause. The clause sends type, size, number and place to SS 578, which was not read. Class B, class F and other special risks may need a shorter distance there.
- **Owner note:**

#### FIR-03 · Extinguishers stand on the way out and in plain sight

- **Rule:** Put extinguishers where they are easily seen and reached, along the normal way from a room to an exit. For a special risk, put one near the risk but not so near that a fire there would block it.
- **Applies to:** Every extinguisher.
- **Source:** SCDF Fire Code 2023, explanation to Cl. 6.1.3. Same page as FIR-01.
- **Quote:** Explanation: "They shall be located along the normal paths of egress from a space to an exit."
- **Checked:** Read at source, 26 December 2026.
- **Status:** In use since 27 December 2026 as MEC-53 in docs/rules, approved by the owner. The rule file is the one to edit.
- **App check:** The automatic placing would set one beside each hose reel, then add more along the corridors until FIR-02 is met.
- **Caution:** "Beside the hose reel" is the app's way of meeting the rule, not the rule.
- **Owner note:**

#### FIR-04 · Extinguishers for plant on the roof

- **Rule:** Where the roof is not for people to use, still put extinguishers there to cover the plant and equipment.
- **Applies to:** Roofs with mechanical or electrical plant.
- **Source:** SCDF Fire Code 2023, Cl. 6.1.2b. Same page as FIR-01.
- **Quote:** Clause: "Where the roof level is a non-habitable floor, fire extinguishers shall be provided to cover the M&E plants/ equipment."
- **Checked:** Read at source, 26 December 2026.
- **Status:** In use since 27 December 2026 as MEC-54 in docs/rules, approved by the owner. The rule file is the one to edit.
- **App check:** A roof with plant drawn on it has an extinguisher.
- **Caution:** The distance and type are in SS 578, not read.
- **Owner note:**

**Type, size and rating of an extinguisher:** no rule can be drafted. Cl. 6.1.3 sends them to SS 578 (paid, not read). The app draws "fire extinguisher" with no type.

---

## 2 · Fire alarm: which buildings

Goes to: `docs/rules/services.md`, beside SVC-D04, which covers offices and shops.

Table 6.3A itself is a picture on the page and was not read. These blocks come from the written explanations under Cl. 6.3.1a.(1), and from the clause for dormitories.

#### FIR-05 · Dormitories

- **Rule:** One storey: a manual alarm (call points). More than one storey: both automatic (detectors) and manual.
- **Applies to:** Dormitories, workers' dormitories among them.
- **Source:** SCDF Fire Code 2023, Cl. 6.3.1c. https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.3-electrical-fire-alarm-system
- **Quote:** Clause: "For dormitories exceeding one storey, both automatic and manual fire alarm systems shall be provided to comply with SS 645."
- **Checked:** Read at source, 26 December 2026.
- **Status:** In use since 27 December 2026 as SVC-D42 in docs/rules, approved by the owner. The rule file is the one to edit.
- **App check:** A dormitory has call points on every storey; above one storey the notes also ask for detectors.
- **Caution:** Whether other shared sleeping quarters count as a dormitory is for SCDF or a qualified person to say.
- **Owner note:**

#### FIR-06 · Factories

- **Rule:** One storey up to 400 m2: none, unless SCDF asks. 2 to 4 storeys with more than 200 m2 on a storey: manual. Above 4 storeys: automatic.
- **Applies to:** Factories.
- **Source:** SCDF Fire Code 2023, explanation to Cl. 6.3.1a.(1). Same page as FIR-05.
- **Quote:** Explanation: "Factory building of 2 to 4 storeys and having a total floor area (per storey) of greater than 200m² is required to be provided with manual type of fire alarm system."
- **Checked:** Read at source, 26 December 2026.
- **Status:** In use since 27 December 2026 as SVC-D43 in docs/rules, approved by the owner. The rule file is the one to edit.
- **App check:** By storeys and area, as SVC-D04 does for offices.
- **Caution:** The page does not say in words what a single storey factory above 400 m2 needs. Table 6.3A does; it was not read.
- **Owner note:**

#### FIR-07 · Warehouses

- **Rule:** One storey up to 2,000 m2: none, unless SCDF asks. 2 to 4 storeys with more than 1,000 m2 on a storey: manual. Above 4 storeys: automatic.
- **Applies to:** Warehouses.
- **Source:** SCDF Fire Code 2023, explanation to Cl. 6.3.1a.(1). Same page as FIR-05.
- **Quote:** Explanation: "Warehouse building of 2 to 4 storeys and having a total floor area (per storey) of greater than 1000m² is required to provide manual type of fire alarm system."
- **Checked:** Read at source, 26 December 2026.
- **Status:** In use since 27 December 2026 as SVC-D44 in docs/rules, approved by the owner. The rule file is the one to edit.
- **App check:** By storeys and area.
- **Caution:** As FIR-06.
- **Owner note:**

#### FIR-08 · Schools

- **Rule:** One storey: none. 2 to 4 storeys, nobody sleeping there, more than 400 m2 on a storey: automatic; more than 4,000 m2 on a storey: automatic and manual. With people sleeping, 2 storeys or more: automatic and manual. Above 4 storeys and under 24 m, nobody sleeping: automatic.
- **Applies to:** Schools.
- **Source:** SCDF Fire Code 2023, explanation to Cl. 6.3.1a.(1). Same page as FIR-05.
- **Quote:** Explanation: "Building of 2 to 4 storeys without sleeping accommodation and having a total floor area (per storey) of greater than 400m2 is required to be provided with automatic type of fire alarm system."
- **Checked:** Read at source, 26 December 2026.
- **Status:** In use since 27 December 2026 as SVC-D45 in docs/rules, approved by the owner. The rule file is the one to edit.
- **App check:** By storeys, area, and whether anyone sleeps there (asked, as the plan may not say).
- **Caution:** FIR-13 also asks for call points wherever there is an automatic alarm.
- **Owner note:**

#### FIR-09 · Hospitals, clinics and care homes

- **Rule:** With people staying in: one storey needs a manual alarm; 2 storeys or more need automatic and manual. With nobody staying in: one storey needs none; 2 to 4 storeys with more than 200 m2 on a storey need manual; above 4 storeys automatic and manual.
- **Applies to:** Healthcare buildings.
- **Source:** SCDF Fire Code 2023, explanation to Cl. 6.3.1a.(1). Same page as FIR-05.
- **Quote:** Explanation: "Building of 2 or more storeys shall be provided with both automatic fire alarm system such as smoke or heat detector system and manual fire alarm system, regardless of the floor area per storey."
- **Checked:** Read at source, 26 December 2026.
- **Status:** In use since 27 December 2026 as SVC-D46 in docs/rules, approved by the owner. The rule file is the one to edit.
- **App check:** By storeys, area and whether anyone stays in.
- **Caution:** None beyond SS 645 not being read.
- **Owner note:**

#### FIR-10 · Places of public resort

- **Rule:** With guests staying in (a hotel): one storey needs a manual alarm; 2 storeys or more need automatic and manual. With nobody staying in: one storey up to 400 m2 needs none; 2 to 4 storeys with more than 200 m2 on a storey need manual; above 4 storeys automatic and manual.
- **Applies to:** Hotels, restaurants, halls, sports and entertainment buildings.
- **Source:** SCDF Fire Code 2023, explanation to Cl. 6.3.1a.(1). Same page as FIR-05.
- **Quote:** Explanation: "Single storey building used as a place of public resort with stay-in facilities shall be provided with manual type of fire alarm system, regardless of the floor area."
- **Checked:** Read at source, 26 December 2026.
- **Status:** In use since 27 December 2026 as SVC-D47 in docs/rules, approved by the owner. The rule file is the one to edit.
- **App check:** By storeys, area and whether guests stay.
- **Caution:** As FIR-06 for one storey above 400 m2.
- **Owner note:**

#### FIR-11 · More than one use in a building

- **Rule:** Where a building has more than one use, the strictest alarm rule among them covers the whole building.
- **Applies to:** Mixed buildings.
- **Source:** SCDF Fire Code 2023, explanation to Cl. 6.3.1a.(1). Same page as FIR-05.
- **Quote:** Explanation: "the strictest requirement for any one of the purpose groups shall be applicable to the whole building."
- **Checked:** Read at source, 26 December 2026.
- **Status:** In use since 27 December 2026 as SVC-D48 in docs/rules, approved by the owner. The rule file is the one to edit.
- **App check:** Take the highest result over the uses in the building.
- **Caution:** Homes above shops have rules of their own (Cl. 6.3.1b): sounders go to the shops, their common areas and the common areas of the two residential floors above.
- **Owner note:**

---

## 3 · Fire alarm: where each part goes

Goes to: `docs/rules/services.md`

#### FIR-12 · Nobody walks more than 30 m to a call point

- **Rule:** Put manual call points on every storey so that no person travels more than 30 m from anywhere in the building to reach one.
- **Applies to:** Every building with a manual alarm. Car parks are left out, and roof gardens open to the sky if a sounder is near the exit stair.
- **Source:** SCDF Fire Code 2023, Cl. 6.3.3a and 6.3.3d. Same page as FIR-05.
- **Quote:** Clause: "shall be so located that no person need travel more than 30m from any position within the building to activate the alarm."
- **Checked:** Read at source, 26 December 2026.
- **Status:** In use since 27 December 2026 as SVC-D49 in docs/rules, approved by the owner. The rule file is the one to edit.
- **App check:** Walk from the farthest point of each floor to the nearest call point. The app can measure this now; until this is approved it places call points beside hose reels, on stair landings and at exits (SVC-D04) and does not check the distance.
- **Caution:** None.
- **Owner note:**

#### FIR-13 · Sprinklers or detectors also need call points

- **Rule:** A building with automatic sprinklers or an automatic fire alarm has manual call points as well.
- **Applies to:** Every such building.
- **Source:** SCDF Fire Code 2023, Cl. 6.3.3e. Same page as FIR-05.
- **Quote:** Clause: "Manual call point shall be provided for buildings protected with an automatic fire sprinkler system or automatic fire alarm system."
- **Checked:** Read at source, 26 December 2026.
- **Status:** In use since 27 December 2026 as SVC-D50 in docs/rules, approved by the owner. The rule file is the one to edit.
- **App check:** A plan with sprinklers drawn has call points on every storey.
- **Caution:** This would make the app place call points in more buildings than SVC-D04 does.
- **Owner note:**

#### FIR-14 · Where the fire alarm panel goes

- **Rule:** Put the fire alarm panel near the main entrance, in the fire command centre, in the guardhouse or in the fire lift lobby.
- **Applies to:** Every building with a fire alarm.
- **Source:** SCDF Fire Code 2023, Cl. 6.3.2d. Same page as FIR-05.
- **Quote:** Clause: "The fire alarm panel shall be located near the main entrance of the building, in the Fire Command Centre (FCC), in the guardhouse or in the fire lift lobby."
- **Checked:** Read at source, 26 December 2026.
- **Status:** In use since 27 December 2026 as SVC-D51 in docs/rules, approved by the owner. The rule file is the one to edit.
- **App check:** Place one panel on the wall inside the main entrance on the first storey. Check that a building with call points or detectors has a panel.
- **Caution:** "Near" has no distance in the clause.
- **Owner note:**

#### FIR-15 · Where a sub panel goes

- **Rule:** Where there are sub panels, put them in the fire lift lobby, else the smoke-free lobby, else the protected stair, or at the main way into the area the alarm zone covers.
- **Applies to:** Buildings with sub alarm panels.
- **Source:** SCDF Fire Code 2023, Cl. 6.3.2e. Same page as FIR-05.
- **Quote:** Clause: "be located at the fire lift lobby, smoke-free lobby, or protected staircase, in that order of priority, or at the main point of entry into the area covered by the alarm zone."
- **Checked:** Read at source, 26 December 2026.
- **Status:** In use since 27 December 2026 as SVC-D52 in docs/rules, approved by the owner. The rule file is the one to edit.
- **App check:** None planned. When sub panels are needed is in SS 645, not read.
- **Caution:** As above.
- **Owner note:**

#### FIR-16 · How loud the alarm must be

- **Rule:** The bells or sounders give at least 65 dBA, or 5 dBA above any noise that lasts more than 30 seconds, whichever is more, in every part of the building where people normally are.
- **Applies to:** Every building with a fire alarm.
- **Source:** SCDF Fire Code 2023, explanation to Cl. 6.3.5. Same page as FIR-05. Cl. 6.3.1b.(1) says the same for shops under homes, and not more than 120 dBA.
- **Quote:** Explanation: "sufficient to produce a minimum sound level of either 65 dBA, or 5 dBA above any other noise likely to persist for a period longer than 30 seconds, whichever is greater, in all parts of the buildings which are normally occupied."
- **Checked:** Read at source, 26 December 2026.
- **Status:** In use since 27 December 2026 as SVC-D53 in docs/rules, approved by the owner. The rule file is the one to edit.
- **App check:** None. The app cannot work out sound through walls, and the number and place of sounders is in SS 645 (not read). The note would state the level for the engineer.
- **Caution:** No spacing can be drawn from this alone.
- **Owner note:**

#### FIR-17 · Flashing alarms

- **Rule:** Flashing alarms go with the sounders, not instead of them, 2 m to 3 m above the floor. They are also needed where a person who cannot hear may be alone: closed toilet rooms, car park floors, lift lobbies.
- **Applies to:** Every building with a fire alarm.
- **Source:** SCDF Fire Code 2023, Cl. 6.3.5c.(1) to (3). Same page as FIR-05.
- **Quote:** Clause: "Visual alarms shall be located together with fire alarm sounder." and "The height of the visual alarms shall be between 2m to 3m above finished floor level."
- **Checked:** Read at source, 26 December 2026.
- **Status:** In use since 27 December 2026 as SVC-D54 in docs/rules, approved by the owner. The rule file is the one to edit.
- **App check:** A flashing alarm placed by hand is 2,000 to 3,000 mm up. Automatic placing in toilets and lift lobbies could follow.
- **Caution:** None.
- **Owner note:**

**Detectors: type, spacing and place.** No rule can be drafted. Cl. 6.3.4 says "the type, location, spacing and installation of the detectors shall comply with the requirements in SS 645" (paid, not read). The app must not space detectors by itself.

---

## 4 · Rising mains and hose reels: what is missing beside MEC-01, 02, 10, 19 and 43

Goes to: `docs/rules/mechanical.md`

#### FIR-18 · A landing valve on every floor

- **Rule:** Each rising main has a landing valve on every floor above the ground, on the first storey, on every basement, and on the roof for testing.
- **Applies to:** Every rising main. Homes (purpose group II) need none on the first storey.
- **Source:** SCDF Fire Code 2023, explanation to Cl. 6.2.2c. https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.2-rising-main-and-hose-reel-systems
- **Quote:** Explanation: "shall be provided for each rising main on every floor above the ground, including the 1st storey, every basement floor and on the roof for"
- **Checked:** Read at source, 26 December 2026. The sentence goes on in the page as running text.
- **Status:** In use since 27 December 2026 as MEC-55 in docs/rules, approved by the owner. The rule file is the one to edit.
- **App check:** Each rising main has a landing valve on every storey it passes.
- **Caution:** Cl. 6.2.2c.(1) asks for the first storey valve only where part of that storey is more than 38 m from the breeching inlet; the explanation is wider.
- **Owner note:**

#### FIR-19 · Breeching inlets on the outside wall

- **Rule:** The breeching inlets are on the outside wall, within 18 m of the fire engine accessway and seen from it. The pipe from the inlets to the main is as short as possible.
- **Applies to:** Every building with a rising main.
- **Source:** SCDF Fire Code 2023, Cl. 6.2.3a and b, with the explanation to Cl. 6.2.3a. Same page as FIR-18.
- **Quote:** Clause: "Connecting pipes between the inlets and the vertical run of the rising mains, where applicable, shall be kept as short as possible." Explanation: "The breeching inlets would be located on the external wall of the building"
- **Checked:** Read at source, 26 December 2026.
- **Status:** In use since 27 December 2026 as MEC-56 in docs/rules, approved by the owner. The rule file is the one to edit. The 18 m is in use already as MEC-19.
- **App check:** Place the inlet on the outside wall nearest to the main, on the side of the accessway if one is drawn.
- **Caution:** Height and number of inlets are in SS 575, not read.
- **Owner note:**

#### FIR-20 · Which small buildings need no hose reel

- **Rule:** No hose reel in: single homes; one storey guard houses; bin centres; electrical substations of 22 kV or less; open-sided sheds up to 200 m2 (not factories or stores); water, rainwater and sewage pumping stations up to 300 m2; and a shop unit of up to 150 m2 on the first storey under homes, or standing alone on one storey, if it meets all the conditions of the clause.
- **Applies to:** As listed.
- **Source:** SCDF Fire Code 2023, Cl. 6.2.8a.(3). Same page as FIR-18.
- **Quote:** Clause: "AFA of the non-residential unit does not exceed 150m²."
- **Checked:** Read at source, 26 December 2026.
- **Status:** In use since 27 December 2026 as MEC-57 in docs/rules, approved by the owner. The rule file is the one to edit. MEC-43 already leaves out guard houses and bin centres.
- **App check:** Leave hose reels out by the building's name and size.
- **Caution:** Conditions (ii) to (vi) include no eating place, no flammable store, no entertainment and nobody sleeping there. The app cannot know all of them.
- **Owner note:**

#### FIR-21 · Hose reel hose and pipe

- **Rule:** The hose is 20 mm or 25 mm across and not longer than 30 m. The pipe to the reels is at least 50 mm, and at least 25 mm to each reel.
- **Applies to:** Every hose reel.
- **Source:** SCDF Fire Code 2023, Cl. 6.2.8b, and the explanation to Cl. 6.2.8e. Same page as FIR-18.
- **Quote:** Clause: "The hose shall be of 20mm or 25mm nominal diameter and conform to EN 694, shall not exceed 30m in length". Explanation: "Pipework for hose reel system shall not be less than 50mm nominal bore and feeds to individual hose reels shall be at least 25mm nominal bore."
- **Checked:** Read at source, 26 December 2026.
- **Status:** In use since 27 December 2026 as MEC-58 in docs/rules, approved by the owner. The rule file is the one to edit.
- **App check:** For the mechanical note. The app draws no hose reel pipe yet.
- **Caution:** Where only one reel is needed, 25 mm pipe is allowed if the flow and pressure are met (Cl. 6.2.8e).
- **Owner note:**

**Height of a landing valve and of a hose reel:** no rule can be drafted. The Fire Code sends both to SS 575 (paid, not read). The app's heights are starting values and are called so.

---

## 5 · Exit signs

Goes to: `docs/rules/electrical-security.md`

#### FIR-22 · Exit sign over every exit

- **Rule:** An exit sign goes over every exit door on every floor, over all the doors of a room that has more than one door, and over the last door out of an exit stair where another door opens into it on that floor.
- **Applies to:** Every building but homes (purpose groups I and II), with small rooms left out in Cl. 8.1.7a.(4).
- **Source:** SCDF Fire Code 2023, Cl. 8.1.7a.(1) to (4). https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-8-emergency-lighting-voice-communication-systems/clause-8.1-exit-lighting-and-exit-sign
- **Quote:** Clause: "The entrance to every exit on every floor shall be clearly indicated by an exit sign placed over the exit door."
- **Checked:** Read at source, 26 December 2026.
- **Status:** In use since 27 December 2026 as ELE-37 in docs/rules, approved by the owner. The rule file is the one to edit. The app already puts a sign at each exit door.
- **App check:** Add signs to rooms with two or more doors.
- **Caution:** Signs set 2.5 m to 3.5 m up have conditions of their own (Cl. 8.1.7e).
- **Owner note:**

#### FIR-23 · Arrow signs to the exit

- **Rule:** In long corridors, open floors and wherever the exit cannot be seen at once, put arrow signs so that no point on the way out is more than 30 m from the nearest sign it can see.
- **Applies to:** As FIR-22.
- **Source:** SCDF Fire Code 2023, Cl. 8.1.7b.(1) and its explanation. Same page as FIR-22.
- **Quote:** Clause: "directional signs shall be provided to serve as guides from all portions of the corridors or floors."
- **Checked:** Read at source, 26 December 2026.
- **Status:** In use since 27 December 2026 as ELE-38 in docs/rules, approved by the owner. The rule file is the one to edit.
- **App check:** Walk the way out and look for a sign in sight within 30 m.
- **Caution:** The 30 m is in the explanation.
- **Owner note:**

---

## If the owner approves only a few

1. **FIR-01 to FIR-03** let the app place fire extinguishers by itself.
2. **FIR-12 and FIR-14** let it finish the call points and place the alarm panel.
3. **FIR-05** covers dormitories.

Detectors and sounders need SS 645. Someone who holds the standard could give the few figures the app needs, in their own words.

## Change log

- 26 December 2026: first draft.
- 27 December 2026: all 23 approved by the owner and moved to docs/rules.
