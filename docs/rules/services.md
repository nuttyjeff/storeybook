<!-- Approved by the owner on 20 Dec 2026: the criteria read at source are in use "for now with options to change later"; the rest are kept for reference and not used. Owner edits outrank the source reading; record changes in the change log. -->
# Services design criteria (draft)

**For:** the Mechanical, Electrical and Plumbing/Fire specialists in StoreyBook, for sizing and spacing the services of a small office.
**Status:** Draft, awaiting owner approval. Nothing in this file is used by the app until the owner approves it. Blocks marked "Not read" are never used, even after approval.
**Drafted:** 20 Dec 2026, from public Singapore sources read at source on that day.
**Test case kept in mind:** a two-storey sprinklered office in Singapore, chilled-water air handling units (AHUs), open ceilings (no false ceiling), 3,600 mm from floor to slab soffit (owner, 20 Dec 2026; was 3,000).

## How to read this file

Each block has a draft id (SVC-D01 and on). The labels follow `docs/rules/README.md`. "Read at source" means the document was opened on 20 Dec 2026 and the quote was copied from it. It is not a professional sign-off; the owner's approval is. Where an existing approved rule already covers a point, this file cites it by id (for example ARC-51, MEC-50) and does not repeat it.

Three cautions apply to the whole file:

1. **Several sources are voluntary.** Green Mark 2021 (Health and Wellbeing; Maintainability) only binds a project that seeks Green Mark. The BCA ES Code energy-model figures (Appendix D) only bind a project that uses the energy-modelling route, and the ES Code itself applies only from 5,000 m2 GFA (MEC-34). A small two-storey office is likely below that. These are marked "good practice" in **Applies to**.
2. **The numbers an M&E engineer sizes with are mostly in paid standards**: SS CP 52 (sprinklers), SS 553 (air-conditioning and ventilation), SS 554 (indoor air quality), SS 636 (water services), SS 638 (electrical installations), BS EN 12056-2 (drainage discharge units). None of these was read. Their blocks say "Not read" and carry no number.
3. **No public Singapore source gives minimum gaps between services, insulation thickness, duct velocity or cable tray fill.** The soft-clash rules the owner asked to draft "later, with the agents" therefore still have no citable public number.

## Summary

| # | Criterion asked for | Citable public number? | Draft blocks | What the app could check with it |
|---|---|---|---|---|
| 1 | Sprinklers: spacing, coverage per head, wall distance, hazard class, pipe sizes | **No.** The Fire Code sends all of it to SS CP 52 (paid). The only Fire Code figures (tank sizes for Ordinary Hazard 1 to 3) are for existing buildings only. Fire alarm and pipe colour banding are public. | D01, D02 (Not read), D03, D04 | Red bands on fire pipes and trays (advice); fire alarm type for a 2 to 4 storey office. Head spacing cannot be checked. |
| 2 | Outdoor air per person or per m2; design temperature; occupancy density | **Partly.** Office 0.6 L/s per m2 (lobby 0.3) appears only as "SS553 table 1" in a Green Mark worked example, so second-hand. Occupancy density is public (ARC-04, and the same table in the Green Mark energy guideline). Indoor design temperature: SS 554, not read. | D05, D06, D07, D08 (Not read), D09, D10 | Outdoor air for each AHU zone = area x rate; occupants = area / 10 m2; control zones not over 100 m2 (Green Mark). |
| 3 | Office (non-public) toilet exhaust | **No.** MEC-50 (20 air changes per hour) is for public toilets only. For other toilets the Approved Document allows 5 % openable area or SS 553 rates (paid). | D11 (Not read) | Openable area of a toilet window at least 5 % of its floor (already in D05). |
| 4 | Duct sizing: velocity, pressure drop | **No.** Not in any public Singapore source. Related public numbers: fan power limits in the ES Code energy model, and Fire Code duct construction and fire damper rules. | D12 (Not read), D13, D14, D15, D16 | Fire damper wherever a duct crosses a compartment wall or floor; no duct through a fire lift or smoke-free lobby; flexible duct not over 4 m. |
| 5 | Water and drainage: pipe sizes, stacks, gradients | **Yes for minimum sizes and gradients** (PUB Code of Practice on Sewerage and Sanitary Works, 3rd ed. 2025). Sizing above the minimum uses BS EN 12056-2 discharge units (not read); water pipe sizing uses SS 636 (not read). | D17 to D27 (D26, D27 Not read) | Discharge pipe 100 mm minimum at 1:20 to 1:60; stack 100 mm; vent 50 mm and vent stack 75 mm; no WC pipe in the ceiling of the office below; no sanitary pipe over a water tank or switchgear; condensate 1:100. |
| 6 | Electrical: containment sizing, small office board | **No** for tray or trunking sizing (SS 638, paid). **Yes** for SP's meter position and space. | D28, D29, D30 (Not read) | Meter board height and standing space; electrical room raised 100 mm (Green Mark). |
| 7 | Clearances: gaps between services, access in front of plant, insulation | **Access spaces, yes** (Green Mark Maintainability, Fire Code, SP). **Gaps between services and insulation thickness, no.** | D31 to D36 (D35, D36 Not read) | 1.2 m route to plant rooms; 800 mm in front of control panels; 600 mm in front of meters; 1 m or more clear each side of a fire damper; no services hung over a fire-rated duct. |

**Count:** 36 draft blocks: 27 read at source, 9 not read (D02, D08, D11, D12, D26, D27, D30, D35, D36).

Since then SVC-D37 to SVC-D41 (22 Dec 2026) and SVC-D42 to SVC-D54, the fire alarm (27 Dec 2026), were added.

## Rules

### Sprinklers and fire alarm

#### SVC-D01 · Sprinkler installation follows SS CP 52

- **Rule:** Where sprinklers are provided, the sprinkler system, its water supply, controls and testing comply with SS CP 52. The Fire Code itself gives no head spacing, coverage area, wall distance, hazard class for offices or pipe sizes for a new building. Pumps, pump room, control valves and the FCC plan are already covered by MEC-09 and MEC-49.
- **Applies to:** Any building with an automatic sprinkler system, required or voluntary.
- **Source:** SCDF Fire Code 2023, Cl.6.4.2 "Standard" (web page marked "Updated 3 Sep 2026") · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.4-fire-sprinkler-installation
- **Quote:** "Installation of the sprinkler system and its associated water supply, and control and testing requirements shall comply with the SS CP 52."
- **Checked:** Read at source. The whole of clause 6.4 (6.4.1 to 6.4.7 and its tables) was read; no spacing, coverage or wall-distance figure appears.
- **Status:** In use (approved by the owner 20 Dec 2026, "for now with options to change later")
- **App check:** Advice only.
- **Owner note:**

#### SVC-D02 · Sprinkler head spacing, coverage and hazard class for an office

- **Rule:** Not read. The maximum spacing between heads, maximum area covered by each head, maximum and minimum distance from walls, distance below the soffit, obstruction rules (ducts and trays wider than a set width need heads below them) and the hazard class of an office are all in SS CP 52.
- **Applies to:** Sprinklered offices.
- **Source:** SS CP 52, Code of Practice for Automatic Fire Sprinkler System (paid Singapore Standard; Green Mark Maintainability guide v2.1 footnote 28 cites "CP 52: 2004")
- **Quote:** none (not read).
- **Checked:** Not read: paid standard, not reachable (www.singaporestandardseshop.sg is not on the allowed network and is paid).
- **Status:** Not used (not read at source)
- **App check:** Do not check until verified.
- **Caution:** The Fire Code's only sprinkler water figures, Table 6.4.7a.(2) and (3) (Ordinary Hazard groups OH1 540 L/min, OH2 1000 L/min, OH3 1350 L/min; tanks 12.5 to 40.5 m3; incoming main not less than 150 mm), are stated to be "only applicable to existing buildings of habitable height not exceeding 60m ... It shall not apply to new buildings". Do not use them for a new design. They do show that SS CP 52 classes ordinary-hazard occupancies as OH1 to OH3, but the Fire Code does not say which class an office is. The general Wikipedia article on sprinklers describes US NFPA 13 practice only and is not a Singapore source.
- **Owner note:**

#### SVC-D03 · Fire protection pipes, conduits and trays are banded red

- **Rule:** Fire protection pipework, conduits, trunking and cable trays that are not painted red carry red colour bands at least 20 mm wide, with labelling, at not more than 6 m apart. Rising main pipes, sprinkler control valves, fire pumps and their panels, breeching inlets and fire alarm panels and call points are painted red.
- **Applies to:** All buildings with fire protection systems.
- **Source:** SCDF Fire Code 2023, Cl.6.7.1 and Cl.6.7.2 (web page marked "Updated 3 Sep 2026") · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.7-colour-scheme-of-fire-protection-systems
- **Quote:** "For fire protection systems pipework, conduits, trunkings and cable trays which are not required to be painted in red, red colour bands of width not less than 20mm and labelling shall be provided at an interval of not more than 6m apart."
- **Checked:** Read at source, added.
- **Status:** In use (approved by the owner 20 Dec 2026, "for now with options to change later")
- **App check:** Advice only. In 3D, sprinkler mains and branches (SPM, SPB) could show red bands at 6 m.
- **Owner note:**

#### SVC-D04 · Fire alarm for a two to four storey office

- **Rule:** A shop or office building of 2 to 4 storeys with more than 200 m2 on a storey needs a manual fire alarm system (break glass), not required to be connected to a monitoring company. Above 4 storeys it needs both automatic (smoke or heat) and manual systems. A shop or office of one storey needs none up to 400 m2 unless SCDF asks, and a manual system with more than 400 m2. Manual call points go on exit routes, preferably next to hose reels, on stair landings and at exits to the street, 800 mm to 1.2 m above floor. Detector type, spacing and zoning follow SS 645 (paid, not read). A required sprinkler system is separately monitored and signals the fire station on any head operating (Fire Code Cl.6.4.3a.).
- **Applies to:** Purpose groups III to VIII; offices and shops as stated.
- **Source:** SCDF Fire Code 2023, Cl.6.3.1a.(1) and its explanation "Office/Shop"; Cl.6.3.3 b. and c. (manual call points); Cl.6.3 explanation on detectors (web page marked "Updated 3 Sep 2026") · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.3-electrical-fire-alarm-system · Table 6.3A (one storey): https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/related-tables-and-diagrams-of-chapter-6
- **Quote:** "Building of 2 to 4 storeys and having a total floor area (per storey) of greater than 200m 2 is required to be provided with manual type of fire alarm system. This manual fire alarm system (break glass type) is not required to be connected to an approved alarm monitoring company."; "Manual call points shall be located between 800mm and 1.2m above the finished floor level"; "the type, location, spacing and installation of the detectors shall comply with the requirements in SS 645."; Table 6.3A, purpose groups III to VIII, nobody stays in: one storey, "400" m2, manual.
- **Checked:** Read at source, added. The office figures are in the clause's explanation text, which applies Table 6.3A column (3) and (4); the table itself was not re-read then. The line for one storey above 400 m2 follows the table, read 27 December 2026. Approved by the owner, 29 December 2026 (AL2); read by an AI, not by a fire engineer.
- **Status:** In use (approved by the owner 20 Dec 2026, "for now with options to change later")
- **App check:** From storeys and floor area per storey, state the fire alarm type needed. Call point height on the Library item.
- **Caution:** Clause sub-letters for the call point text (b. and c.) were read in the page body; confirm the clause number when approving.
- **Owner note:**

### Fire alarm: which buildings, and where each part goes

#### SVC-D42 · Dormitories

- **Rule:** One storey: a manual alarm (call points). More than one storey: both automatic (detectors) and manual.
- **Applies to:** Dormitories, workers' dormitories among them.
- **Source:** SCDF Fire Code 2023, Cl. 6.3.1c · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.3-electrical-fire-alarm-system
- **Quote:** Clause: "For dormitories exceeding one storey, both automatic and manual fire alarm systems shall be provided to comply with SS 645."
- **Checked:** Read at source, 26 December 2026. Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-05.
- **Status:** In use (approved by the owner 27 Dec 2026; read by an AI, not by a professional)
- **App check:** A building with a dormitory (bedrooms of homes are not one) has call points on every storey; above one storey the notes also ask for detectors.
- **Caution:** Whether other shared sleeping quarters count as a dormitory is for SCDF or a qualified person to say.
- **Owner note:**

#### SVC-D43 · Factories

- **Rule:** One storey up to 400 m2: none, unless SCDF asks. One storey with more than 400 m2: manual (call points). 2 to 4 storeys with more than 200 m2 on a storey: manual. Above 4 storeys: automatic.
- **Applies to:** Factories.
- **Source:** SCDF Fire Code 2023, explanation to Cl. 6.3.1a.(1) · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.3-electrical-fire-alarm-system · Table 6.3A (one storey): https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/related-tables-and-diagrams-of-chapter-6
- **Quote:** Explanation: "Factory building of 2 to 4 storeys and having a total floor area (per storey) of greater than 200m² is required to be provided with manual type of fire alarm system." Table 6.3A, purpose groups III to VIII, nobody stays in: one storey, "400" m2, manual.
- **Checked:** Read at source, 26 December 2026. Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-06. The line for one storey above 400 m2 follows Table 6.3A, read 27 December 2026. Approved by the owner, 29 December 2026 (AL2); read by an AI, not by a fire engineer.
- **Status:** In use (approved by the owner 27 Dec 2026; read by an AI, not by a professional)
- **App check:** By storeys and area, as SVC-D04 does for offices.
- **Caution:** The page's explanation does not say in words what a single storey factory above 400 m2 needs; the line comes from Table 6.3A. A qualified person should confirm it.
- **Owner note:**

#### SVC-D44 · Warehouses

- **Rule:** One storey with more than 400 m2: manual (call points). 2 to 4 storeys with more than 200 m2 on a storey: manual. Above 4 storeys: automatic (detectors) and manual. Smaller: none, unless SCDF asks.
- **Applies to:** Warehouses.
- **Source:** SCDF Fire Code 2023, Table 6.3A, the lines for buildings nobody stays in · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/related-tables-and-diagrams-of-chapter-6
- **Quote:** Table 6.3A, purpose groups III to VIII, nobody stays in: one storey, "400" m2, manual; 2 to 4 storeys, "200" m2, manual; above 4 storeys, any size, automatic and manual.
- **Checked:** Read at source, 26 December 2026; made to follow Table 6.3A, read 27 December 2026. Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-07.
- **Status:** In use (approved by the owner 27 Dec 2026; read by an AI, not by a professional)
- **App check:** By storeys and area.
- **Caution:** SCDF's explanation to Cl. 6.3.1a.(1) asks later: over 2,000 m2 on one storey and over 1,000 m2 on 2 to 4. The owner chose the table, 27 December 2026 (it asks sooner). A qualified person should confirm which one holds.
- **Owner note:**

#### SVC-D45 · Schools

- **Rule:** Nobody sleeping there: one storey with more than 400 m2: manual; 2 to 4 storeys with more than 200 m2 on a storey: manual, and with more than 400 m2 automatic too; above 4 storeys: automatic and manual. With people sleeping: one storey, manual; 2 storeys or more, automatic and manual.
- **Applies to:** Schools.
- **Source:** SCDF Fire Code 2023, Table 6.3A, and for detectors over 400 m2 the explanation to Cl. 6.3.1a.(1) · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/related-tables-and-diagrams-of-chapter-6 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.3-electrical-fire-alarm-system
- **Quote:** Explanation: "Building of 2 to 4 storeys without sleeping accommodation and having a total floor area (per storey) of greater than 400m2 is required to be provided with automatic type of fire alarm system."
- **Checked:** Read at source, 26 December 2026; made to follow Table 6.3A, read 27 December 2026. Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-08.
- **Status:** In use (approved by the owner 27 Dec 2026; read by an AI, not by a professional)
- **App check:** By storeys, area, and whether a room with beds is drawn.
- **Caution:** The owner chose the table over SCDF's explanation, 27 December 2026, as it asks sooner: the explanation has none in a school of one storey, and none up to 400 m2 on 2 to 4. In one place the explanation asks for more, detectors on 2 to 4 storeys with more than 400 m2, and that is kept. SVC-D50 also asks for call points wherever there is an automatic alarm. A qualified person should confirm it.
- **Owner note:**

#### SVC-D46 · Hospitals, clinics and care homes

- **Rule:** With people staying in: one storey needs a manual alarm, and a ward needs detectors too; 2 storeys or more need automatic and manual. With nobody staying in: one storey with more than 400 m2 needs manual; 2 to 4 storeys with more than 200 m2 on a storey need manual; above 4 storeys automatic and manual.
- **Applies to:** Healthcare buildings.
- **Source:** SCDF Fire Code 2023, Table 6.3A and its note on wards · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/related-tables-and-diagrams-of-chapter-6
- **Quote:** Note to Table 6.3A: "Healthcare occupancy with patient accommodation ward shall be provided with both automatic fire alarm system and manual fire alarm system."
- **Checked:** Read at source, 26 December 2026; made to follow Table 6.3A, read 27 December 2026. Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-09.
- **Status:** In use (approved by the owner 27 Dec 2026; read by an AI, not by a professional)
- **App check:** By storeys, area, and whether a room with beds or a ward is drawn.
- **Caution:** SCDF's explanation to Cl. 6.3.1a.(1) asks for none in one storey where nobody stays in, and for manual only where they do. The owner chose the table, 27 December 2026. A qualified person should confirm which one holds. SS 645 is not read.
- **Owner note:**

#### SVC-D47 · Places of public resort

- **Rule:** With guests staying in (a hotel): one storey needs a manual alarm; 2 storeys or more need automatic and manual. With nobody staying in: one storey up to 400 m2 needs none, and with more than 400 m2 manual (call points); 2 to 4 storeys with more than 200 m2 on a storey need manual; above 4 storeys automatic and manual.
- **Applies to:** Hotels, restaurants, halls, sports and entertainment buildings.
- **Source:** SCDF Fire Code 2023, explanation to Cl. 6.3.1a.(1) · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.3-electrical-fire-alarm-system · Table 6.3A (one storey): https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/related-tables-and-diagrams-of-chapter-6
- **Quote:** Explanation: "Single storey building used as a place of public resort with stay-in facilities shall be provided with manual type of fire alarm system, regardless of the floor area." Table 6.3A, purpose groups III to VIII, nobody stays in: one storey, "400" m2, manual.
- **Checked:** Read at source, 26 December 2026. Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-10. The line for one storey above 400 m2 follows Table 6.3A, read 27 December 2026. Approved by the owner, 29 December 2026 (AL2); read by an AI, not by a fire engineer.
- **Status:** In use (approved by the owner 27 Dec 2026; read by an AI, not by a professional)
- **App check:** By storeys, area, and whether a room with beds is drawn.
- **Caution:** As SVC-D43 for one storey above 400 m2: the words of the explanation do not say, the table does. A qualified person should confirm it.
- **Owner note:**

#### SVC-D48 · More than one use in a building

- **Rule:** Where a building has more than one use, the strictest alarm rule among them covers the whole building.
- **Applies to:** Mixed buildings.
- **Source:** SCDF Fire Code 2023, explanation to Cl. 6.3.1a.(1) · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.3-electrical-fire-alarm-system
- **Quote:** Explanation: "the strictest requirement for any one of the purpose groups shall be applicable to the whole building."
- **Checked:** Read at source, 26 December 2026. Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-11.
- **Status:** In use (approved by the owner 27 Dec 2026; read by an AI, not by a professional)
- **App check:** The strictest result over the uses known from the plan: the building's use and its rooms with beds.
- **Caution:** Homes above shops have rules of their own (Cl. 6.3.1b): sounders go to the shops, their common areas and the common areas of the two residential floors above.
- **Owner note:**

#### SVC-D49 · Nobody walks more than 30 m to a call point

- **Rule:** Put manual call points on every storey so that no person travels more than 30 m from anywhere in the building to reach one.
- **Applies to:** Every building with a manual alarm. Car parks are left out, and roof gardens open to the sky if a sounder is near the exit stair.
- **Source:** SCDF Fire Code 2023, Cl. 6.3.3a and 6.3.3d · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.3-electrical-fire-alarm-system
- **Quote:** Clause: "shall be so located that no person need travel more than 30m from any position within the building to activate the alarm."
- **Checked:** Read at source, 26 December 2026. Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-12.
- **Status:** In use (approved by the owner 27 Dec 2026; read by an AI, not by a professional)
- **App check:** The walk from the farthest point of each floor to the nearest call point is measured, and call points are added until it is 30 m or less.
- **Owner note:**

#### SVC-D50 · Sprinklers or detectors also need call points

- **Rule:** A building with automatic sprinklers or an automatic fire alarm has manual call points as well.
- **Applies to:** Every such building.
- **Source:** SCDF Fire Code 2023, Cl. 6.3.3e · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.3-electrical-fire-alarm-system
- **Quote:** Clause: "Manual call point shall be provided for buildings protected with an automatic fire sprinkler system or automatic fire alarm system."
- **Checked:** Read at source, 26 December 2026. Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-13.
- **Status:** In use (approved by the owner 27 Dec 2026; read by an AI, not by a professional)
- **App check:** A plan with sprinklers drawn, or whose alarm is automatic, gets call points on every storey.
- **Caution:** So call points go in more buildings than SVC-D04 asks for.
- **Owner note:**

#### SVC-D51 · Where the fire alarm panel goes

- **Rule:** Put the fire alarm panel near the main entrance, in the fire command centre, in the guardhouse or in the fire lift lobby.
- **Applies to:** Every building with a fire alarm.
- **Source:** SCDF Fire Code 2023, Cl. 6.3.2d · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.3-electrical-fire-alarm-system
- **Quote:** Clause: "The fire alarm panel shall be located near the main entrance of the building, in the Fire Command Centre (FCC), in the guardhouse or in the fire lift lobby."
- **Checked:** Read at source, 26 December 2026. Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-14.
- **Status:** In use (approved by the owner 27 Dec 2026; read by an AI, not by a professional)
- **App check:** One panel on the wall inside the main entrance on the first storey, or in a room named as the fire command centre. The review names a building with call points or detectors and no panel.
- **Caution:** "Near" has no distance in the clause.
- **Owner note:**

#### SVC-D52 · Where a sub panel goes

- **Rule:** Where there are sub panels, put them in the fire lift lobby, else the smoke-free lobby, else the protected stair, or at the main way into the area the alarm zone covers.
- **Applies to:** Buildings with sub alarm panels.
- **Source:** SCDF Fire Code 2023, Cl. 6.3.2e · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.3-electrical-fire-alarm-system
- **Quote:** Clause: "be located at the fire lift lobby, smoke-free lobby, or protected staircase, in that order of priority, or at the main point of entry into the area covered by the alarm zone."
- **Checked:** Read at source, 26 December 2026. Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-15.
- **Status:** In use (approved by the owner 27 Dec 2026; read by an AI, not by a professional)
- **App check:** None. When sub panels are needed is in SS 645, not read.
- **Caution:** As above.
- **Owner note:**

#### SVC-D53 · How loud the alarm must be

- **Rule:** The bells or sounders give at least 65 dBA, or 5 dBA above any noise that lasts more than 30 seconds, whichever is more, in every part of the building where people normally are.
- **Applies to:** Every building with a fire alarm.
- **Source:** SCDF Fire Code 2023, explanation to Cl. 6.3.5; Cl. 6.3.1b.(1) says the same for shops under homes, and not more than 120 dBA · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.3-electrical-fire-alarm-system
- **Quote:** Explanation: "sufficient to produce a minimum sound level of either 65 dBA, or 5 dBA above any other noise likely to persist for a period longer than 30 seconds, whichever is greater, in all parts of the buildings which are normally occupied."
- **Checked:** Read at source, 26 December 2026. Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-16.
- **Status:** In use (approved by the owner 27 Dec 2026; read by an AI, not by a professional)
- **App check:** Said in the notes. The app cannot work out sound through walls, and the number of sounders is in SS 645, not read.
- **Caution:** No spacing can be drawn from this alone.
- **Owner note:**

#### SVC-D54 · Flashing alarms

- **Rule:** Flashing alarms go with the sounders, not instead of them, 2 m to 3 m above the floor. They are also needed where a person who cannot hear may be alone: closed toilet rooms, car park floors, lift lobbies.
- **Applies to:** Every building with a fire alarm.
- **Source:** SCDF Fire Code 2023, Cl. 6.3.5c.(1) to (3) · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.3-electrical-fire-alarm-system
- **Quote:** Clause: "Visual alarms shall be located together with fire alarm sounder." and "The height of the visual alarms shall be between 2m to 3m above finished floor level."
- **Checked:** Read at source, 26 December 2026. Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-17.
- **Status:** In use (approved by the owner 27 Dec 2026; read by an AI, not by a professional)
- **App check:** A sounder with a flashing light in each toilet room, lift lobby and car park floor, 2,000 to 3,000 mm up. The review names those without one, and one at the wrong height.
- **Owner note:**

#### SVC-D55 · Large floors in low buildings need detectors

- **Rule:** A building of 2 to 4 storeys with more than 4,000 m2 on a storey needs an automatic fire alarm (detectors). Splitting the floor into fire compartments does not take this away. With SVC-D50, it then needs call points too.
- **Applies to:** Offices, shops, factories, warehouses, clinics, schools and places of public resort (purpose groups III to VIII), 2 to 4 storeys. Not buildings of one storey. Not homes.
- **Source:** SCDF Fire Code 2023, Cl. 6.3.1a.(2) and its explanation · The 4,000 m2 is column (2) of Table 3.2A · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.3-electrical-fire-alarm-system · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-3-structural-fire-precautions/related-tables-of-chapter-3
- **Quote:** Clause: "if the total floor area per storey of a 2 to 4 storey building of any of the PG III to VIII exceeds the sizes as stipulated in column (2) of Table 3.2A, the building shall be provided with an automatic fire alarm system." Explanation: "This requirement will not apply to a single storey building."
- **Checked:** Read at source, 27 December 2026, on a page marked "Updated 3 Sep 2026". Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-24.
- **Status:** In use (approved by the owner 27 Dec 2026; read by an AI, not by a professional)
- **App check:** By storeys and the largest floor: 2 to 4 storeys and over 4,000 m2 on one gives call points, and the notes say that detectors are needed too. A building of 4 storeys over 24 m high is held to 4,000 m2 as well, and the notes say nothing of the 2,000 m2.
- **Caution:** Table 3.2A has three figures: 4,000 m2 up to 24 m high, and 2,000 m2 for compartments below ground or above 24 m. SCDF's explanation uses 4,000 only. A 4 storey building over 24 m high is a question for a qualified person. Detector spacing is in SS 645, not read, so the app would say detectors are needed and not place them.
- **Owner note:**

#### SVC-D56 · Flashing alarms: inside closed cubicles, and in places of entertainment

- **Rule:** Besides the places in SVC-D54, put flashing alarms inside toilet cubicles whose partitions go up to full height, and in places of entertainment: dance halls, gaming outlets, internet cafes, arcades where headgear covers the ears, and wherever there are special sound or light effects.
- **Applies to:** Every building with a fire alarm that has such cubicles or rooms.
- **Source:** SCDF Fire Code 2023, Cl. 6.3.5c.(1)(a)(i) and (iv) · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/clause-6.3-electrical-fire-alarm-system
- **Quote:** Clause: "(i) in toilets and inside full-height partitioned cubicles;" and "(iv) in places of entertainment, e.g., dance halls, gaming outlets, internet games cafes, arcades where users use headgear that affect hearing or areas where sound and/ or special effects lighting systems are installed."
- **Checked:** Read at source, 27 December 2026, on a page marked "Updated 3 Sep 2026". Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-25.
- **Status:** In use (approved by the owner 27 Dec 2026; read by an AI, not by a professional)
- **App check:** A room named as a place of entertainment (night club, discotheque, karaoke, dance hall, arcade, gaming, internet cafe, cinema, theatre) gets a sounder with a flashing light, and so does a toilet cubicle drawn as a room of its own. How high the partitions of Library cubicles go is not known: the notes say so.
- **Caution:** Ordinary cubicles with a gap at the top are not named. The clause names examples of entertainment, not a closed list; cinemas and theatres are my reading of "areas where sound and/ or special effects lighting systems are installed".
- **Owner note:**

### Ventilation and air-conditioning

#### SVC-D05 · Ventilation is deemed satisfied by 5 % openings or SS 553 rates

- **Rule:** Ventilation for a room is deemed adequate if it has (a) natural ventilation through openable windows or openings with an effective open area of at least 5 % of the room's floor area, or (b) mechanical ventilation at the SS 553 rates, or (c) air-conditioning that meets the SS 553 ventilation rates and, for new non-residential buildings, the SS 553 MERV filter rating. Fixed louvres count as 50 % of their area; a sliding window counts as its fully open area.
- **Applies to:** All buildings under the Building Control Regulations. Store rooms, private lift lobbies and walk-in wardrobes up to 6 m2 are exempt (G.2.3).
- **Source:** BCA Approved Document, Acceptable Solutions V7.08, cl. G.2.1, G.2.3, G.3.1, G.3.2.1 and its Note, pp. 25 to 26 of 62 · https://isomer-user-content.by.gov.sg/338/9b829cff-5743-47b1-8fbf-b4c8f426d6df/approved-document-v7-07.pdf
- **Quote:** "mechanical ventilation that complies with the ventilation rates given in SS 553"; "(for new erections of non-residential buildings) (i) the ventilation rates given in SS 553 ... and (ii) the Minimum Efficiency Reporting Value (MERV) for cleaning the air given in SS 553"; "an aggregate effective open area of not less than – (a) 5% of the floor area of the room or space required to be ventilated"; "The effective open area of any opening installed with fixed louvers shall be assumed to be 50% of the area of the opening."
- **Checked:** Read at source, added. The file name says v7-07; the document inside is V7.08, the same copy ARC-51 cites.
- **Status:** In use (approved by the owner 20 Dec 2026, "for now with options to change later")
- **App check:** For a room with no AHU or exhaust serving it, openable window area at least 5 % of floor area. Otherwise, mark it as served by an AHU or fan.
- **Caution:** The SS 553 rates themselves are in MEC-33 (Not read) and SVC-D06.
- **Homes:** Homes have no free choice between (a), (b) and (c): every room has opening windows of at least 5% of its floor area. Only toilets, bathrooms, basements, shelters, clubhouses and shared fitness rooms may use fans instead. See HOM-63.
- **Owner note:**

#### SVC-D06 · Office outdoor air 0.6 L/s per m2 (second-hand from SS 553)

- **Rule:** For a first estimate of outdoor (fresh) air, use 0.6 L/s for each m2 of office and 0.3 L/s for each m2 of lobby, the figures a BCA worked example gives as "SS553 table 1". Outdoor air for an AHU = floor area served x rate. Green Mark awards points for 1.5 times or 2 times that minimum, with outdoor airflow measured at each AHU or floor and CO2 kept below 800 ppm or 600 ppm.
- **Applies to:** Air-conditioned offices and lobbies. Good practice (Green Mark guide), pending a reading of SS 553.
- **Source:** BCA Green Mark 2021, Health and Wellbeing Technical Guide, R2 (2nd edition, effective 1 Jan 2024), HW1.3b(i) Enhanced Outdoor Air Provision, PDF page 15 (criteria) and PDF page 17 (worked example) · https://isomer-user-content.by.gov.sg/338/11e6b7cf-25d1-4c34-8853-83324fa405a8/20240101_healthwellbeing_technical_guide_r2.pdf
- **Quote:** Worked example table, columns "Area type / Area served (m2) / SS553 table 1 (l/s/m2) / Min. OA amount (l/s)": "AHU 1-1 Lobby 300 0.3 90"; "AHU 1-2 Office 500 0.6 300". Criteria: "greater than the minimum ventilation rate required within SS553 Table 1 (air-conditioned spaces) or Table 5 (mechanically ventilated spaces"; "CO2 levels should not exceed; For (a) 800ppm or For (b) 600ppm".
- **Checked:** Read at source (the Green Mark guide). The figure belongs to SS 553, which was not read; it was seen only in BCA's worked example.
- **Status:** Not used (second-hand figure: check against SS 553 first)
- **App check:** Outdoor air in L/s for each AHU zone from zone floor area and room use; show it on the AHU's label. Advice only until SS 553 is read.
- **Caution:** SS 553 may also give a per-person component, other room types, and minimums the example does not show. The owner should check this figure against a copy of SS 553 before approval. MEC-33 (Not read) stays as it is until then.
- **Owner note:**

#### SVC-D07 · Internal loads for a cooling and fresh air estimate

- **Rule:** For a first estimate of cooling load and outdoor air, take the office's occupants from ARC-04 and ARC-48 (office 10 m2 per person; meeting room 1.5 m2 per person). Take equipment (receptacle) load as 16 W/m2 for general offices and 22 W/m2 for computer-intensive offices, the reference figures BCA uses in energy models. Toilets and lobbies count no occupants; plant rooms and stores 30 m2 per person.
- **Applies to:** Offices. Good practice (energy model reference values), not a design minimum.
- **Source:** BCA Green Mark 2021 Energy Modelling Guideline R2 (effective 1 Jan 2024), item 3.1 Receptacle and Process Loads, p. 9; item 3.2 and Table 1 "Occupancy Load for Office Building", p. 22 · https://isomer-user-content.by.gov.sg/338/1631faa3-e215-478c-8016-4076f3ffd65b/20240101_energymodellingguideline_r2.pdf
- **Quote:** "a. Computer intensive offices 22.0 W/m2"; "b. General office areas ... 16.0 W/m2"; Table 1: "Admin Office 10", "Meeting/ Seminar Room 1.5", "Toilets 0", "Mechanical Plant Room 30"; "(i) Occupancy load reference from Singapore Fire Code Chapter 1 – Schedule 4".
- **Checked:** Read at source, added. The occupancy values match ARC-04 and ARC-48, as the guideline itself says they come from the Fire Code.
- **Status:** In use (approved by the owner 20 Dec 2026, "for now with options to change later")
- **App check:** Advice only. Lets the Mechanical agent state an estimated cooling load for each AHU with its assumptions.
- **Caution:** Heat gain per person, lighting load (SS 530, paid) and solar gain are not in this file. A cooling load from these figures is an estimate for the agent, not an engineer's calculation.
- **Owner note:**

#### SVC-D08 · Indoor design temperature and humidity

- **Rule:** Not read. Indoor design conditions (dry bulb temperature, relative humidity, air speed) are in SS 554 and SS 553.
- **Applies to:** Air-conditioned buildings.
- **Source:** SS 554:2016 Code of Practice for Indoor Air Quality for Air-Conditioned Buildings; SS 553 (both paid). BCA Energy Modelling Guideline R2 item 3.4 names SS 554 for "Indoor Thermal Comfort Conditions" and says only "Same as proposed design".
- **Quote:** none (not read).
- **Checked:** Not read: paid standards. The Green Mark energy guideline, ES Code 4.1 and the Health and Wellbeing guide were searched; none states a design temperature. The Health and Wellbeing guide uses comfort criteria only (PMV between -0.5 and 0.5 for non-air-conditioned spaces).
- **Status:** Not used (not read at source)
- **App check:** Do not check until verified.
- **Owner note:**

#### SVC-D09 · Thermal control zones of not more than 100 m2

- **Rule:** For Green Mark points on thermal comfort, each temperature and air-speed control zone is not more than 100 m2, with controls that adjust the VAV box, fan coil, coil temperature or ceiling fan for that zone, covering at least 50 % (0.5 point) or 90 % (1 point) of regularly occupied spaces.
- **Applies to:** Air-conditioned non-residential buildings seeking Green Mark. Good practice otherwise.
- **Source:** BCA Green Mark 2021, Health and Wellbeing Technical Guide R2, HW1.3a(i) Thermal Comfort, printed page 11 · https://isomer-user-content.by.gov.sg/338/11e6b7cf-25d1-4c34-8853-83324fa405a8/20240101_healthwellbeing_technical_guide_r2.pdf
- **Quote:** "Control zones shall not exceed 100m2"
- **Checked:** Read at source, added.
- **Status:** In use (approved by the owner 20 Dec 2026, "for now with options to change later")
- **App check:** Count the air terminals or VAV zones on a floor against floor area / 100 m2. Advice only.
- **Owner note:**

#### SVC-D10 · Chilled water at 7 °C supply and 12 °C return (rating condition)

- **Rule:** For chiller efficiency in the energy model, BCA uses the AHRI rating conditions: chilled water supply 7.0 °C, return 12.0 °C; condenser water entering 30.0 °C, leaving 35.0 °C. An agent may use this 5 K chilled water temperature difference as a stated assumption when estimating chilled water flow to an AHU.
- **Applies to:** Water-cooled chilled water plants. Energy model reference value, not a design requirement.
- **Source:** BCA Code for Environmental Sustainability of Buildings, Edition 4.1 (Dec 2026), Appendix D, D5 "(ii) Default Chiller Efficiency Curve", page 147 of 183 · https://file.go.gov.sg/es-code-ed4-1.pdf
- **Quote:** "The standard rating conditions are to be based on chilled water supply temperature at 7.0°C, chilled water return temperature at 12.0°C, condenser water entering temperature at 30.0°C and condenser water leaving temperature at 35.0°C as stipulated in AHRI 551/591."
- **Checked:** Read at source, added.
- **Status:** In use (approved by the owner 20 Dec 2026, "for now with options to change later")
- **App check:** Advice only.
- **Caution:** The engineer chooses the real design temperatures. Pipe sizes from this flow still need a velocity or pressure-drop limit, which no public source gives (SVC-D12).
- **Owner note:**

### Toilet exhaust

#### SVC-D11 · Office (non-public) toilet exhaust rate

- **Rule:** Not read. No public figure was found for the mechanical exhaust rate of a toilet that is not a public toilet. MEC-50's 20 air changes per hour applies to public toilets; NEA only "encourages" the same elsewhere (MEC-50). Under SVC-D05 an office toilet is ventilated either by openable area of at least 5 % of its floor or mechanically at the SS 553 rate.
- **Applies to:** Toilets in offices not open to the public.
- **Source:** SS 553 (paid), via BCA Approved Document V7.08 cl. G.3.1(b) (SVC-D05); MEC-50 (COPEH 2025 Cl.2.2.1 and 2.6)
- **Quote:** none for the rate (not read).
- **Checked:** Not read: paid standard SS 553. COPEH 2025's figure is limited to public toilets by its own definition (MEC-50).
- **Status:** Not used (not read at source)
- **App check:** Do not check until verified. The app may say "20 air changes per hour if this toilet is open to the public (MEC-50)".
- **Caution:** Owner decision: whether to adopt MEC-50's 20 air changes per hour for all office toilets as a house rule. That would be the owner's choice, not a code figure.
- **Owner note:**

### Ducts

#### SVC-D12 · Duct air velocity and pressure drop

- **Rule:** Not read. No Singapore public source gives duct air velocity limits, friction rates or pressure drop for sizing ducts. These come from SS 553 (paid) and from engineering handbooks. Duct sizes stay the engineer's.
- **Applies to:** All ducted systems.
- **Source:** SS 553 (paid). ES Code 4.1 Appendix D refers to SS 553 Table 2b for "fan power limitation pressure drop adjustment" without quoting it.
- **Quote:** none (not read).
- **Checked:** Not read: paid standard. Searched ES Code 4.1, the Green Mark Energy Modelling Guideline R2, the Green Mark Health and Wellbeing and Maintainability guides, Fire Code chapter 7. The only pressure figure found is "2Pa/m run" for duct pressure adjustment in transit stations and underground spaces with horizontal ducts of 70 m or more (ES Code 4.1, Appendix D, p. 141), which does not apply to an office.
- **Status:** Not used (not read at source)
- **App check:** Do not check until verified.
- **Owner note:**

#### SVC-D13 · Fan power limits in the energy model

- **Rule:** In BCA's energy model reference, an air-conditioning fan system with motor under 4 kW uses not more than 0.6 kW per m3/s of supply air; a constant volume system not more than 1.5 kW per m3/s; a variable volume system not more than 2.1 kW per m3/s (each plus a filter pressure-drop allowance from SS 553). Fans of 4 kW and over use SS 553's limits. A duct system with high pressure losses will fail these limits, so they cap duct resistance indirectly.
- **Applies to:** Projects using the ES Code energy modelling route (NRB03-1). Good practice otherwise.
- **Source:** BCA ES Code Edition 4.1 (Dec 2026), Appendix D, D5, item 2.5 Air Conditioning Fan Systems, page 141 of 183 · https://file.go.gov.sg/es-code-ed4-1.pdf
- **Quote:** "(b) For fan system having a motor nameplate power < 4 kW, the allowable fan system input power shall be ≤ 0.6 kW/m3/s (0.17 W/CMH) of supply air."; "(c) Constant volume shall not exceed 1.5 kW/m3/s (or 0.42 W/CMH + A) of supply air."; "(d) Variable volume shall not exceed 2.1 kW/m3/s (or 0.58 W/CMH + A) of supply air."
- **Checked:** Read at source, added.
- **Status:** In use (approved by the owner 20 Dec 2026, "for now with options to change later")
- **App check:** Advice only.
- **Owner note:**

#### SVC-D14 · Fire damper where a duct crosses a compartment wall or floor

- **Rule:** A ventilation duct that passes through a compartment wall or compartment floor has a fire damper there, rated not less than the wall or floor. A duct inside a protected shaft has fire dampers at the shaft inlets and outlets. Fire dampers are not fitted in smoke extract shafts, kitchen exhaust shafts, fume hood exhaust shafts or pressurisation systems. Each damper has an inspection access door 450 mm x 450 mm (narrower ducts: the duct width). Keep ducting, flexible connections, coverings and linings clear of the closed damper's plane by not less than 1 m (parts that fuse below 1000 °C), not less than 3 times the damper's diagonal or diameter, and not less than 2 m (combustible parts).
- **Applies to:** All air-conditioning and mechanical ventilation ducts.
- **Source:** SCDF Fire Code 2023, Cl.7.1.5, 7.1.5a., 7.1.5b.(7) and (8), 7.1.5c. (web page marked "Updated 3 Sep 2026") · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-7-mechanical-ventilation-smoke-control-systems/clause-7.1-air-conditioning-and-mechanical-ventilation-systems
- **Quote:** "where the ventilation duct does not form a protected shaft or is not contained within a protecting structure, the duct shall be fitted with a fire damper where it passes through the compartment wall or compartment floor"; "(a) not less than 1m when such parts are made of materials with fusing temperatures less than 1000oC; (b) not less than three times the diagonal or diameter of the damper; and (c) not less than 2m when such parts are made of materials that are combustible"; "The access door dimension shall measure 450mm (length) X 450mm (width)".
- **Checked:** Read at source, added.
- **Status:** In use (approved by the owner 20 Dec 2026, "for now with options to change later")
- **App check:** Flag any duct run that crosses a compartment wall or floor (plant room walls in MEC-48, exit stair walls) without a damper marked at the crossing. Flag a fitting, flexible joint or other service within 1 m of a damper on the same duct.
- **Caution:** Reading (a), (b) and (c) together as "the largest of the three that applies" is this draft's reading; the clause joins them with "and".
- **Owner note:**

#### SVC-D15 · Duct and pipe insulation materials, flexible lengths

- **Rule:** Ducts and their framing are steel, aluminium, glass fibre batt, mineral wool batt or other approved material, adequately supported. Duct linings and coverings are non-combustible; if combustible, they are at least Class 1 flame spread (Class 0 where the ceiling must be Class 0) and kept at least 1 m from a fire damper. Flexible connections to terminals, extract units and grilles are not more than 4 m long; flexible joints for thermal movement not more than 250 mm. Air-conditioning pipe insulation is at least Class 1; plastic or foam rubber of lower class only if self-extinguishing and sheathed in metal or other non-combustible cladding, with fire stopping where it passes through walls and floors.
- **Applies to:** All air-conditioning and mechanical ventilation ducts and pipework.
- **Source:** SCDF Fire Code 2023, Cl.7.1.2a. to d. and Cl.7.1.3a. and b. (web page marked "Updated 3 Sep 2026") · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-7-mechanical-ventilation-smoke-control-systems/clause-7.1-air-conditioning-and-mechanical-ventilation-systems
- **Quote:** "Flexible connections at the ends of ventilation ductwork connecting terminal units, extract units and ventilation grilles shall not exceed 4m."; "Flexible joints, which are normally provided to prevent and/or allow for thermal movements in the duct system, shall not exceed 250mm in length."; "be at least 1m away from a fire damper."
- **Checked:** Read at source, added.
- **Status:** In use (approved by the owner 20 Dec 2026, "for now with options to change later")
- **App check:** Flexible duct pieces longer than 4 m. Otherwise advice only.
- **Caution:** The Fire Code states the fire class of insulation, not its thickness. Thickness is not in any public source found (SVC-D35).
- **Owner note:**

#### SVC-D16 · Duct routes to avoid: lobbies, separating walls, over fire-rated ducts

- **Rule:** Ventilation ducts should not pass through smoke-free or fire lift lobbies; where unavoidable, the duct inside the lobby is enclosed in masonry rated at least as the structure (or another fire-resisting enclosure with a damper where the duct enters the lobby). No air-conditioning or ventilation duct penetrates a separating wall. Avoid running non-fire-rated ducts or other services above a proprietary fire-rated duct; where unavoidable, strengthen their supports so tensile stress is not more than 10 N/mm2 and protect them from collapsing onto it.
- **Applies to:** All buildings with ducted air-conditioning or ventilation.
- **Source:** SCDF Fire Code 2023, Cl.7.1.2f., 7.1.2g., 7.1.2h.(3) (web page marked "Updated 3 Sep 2026") · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-7-mechanical-ventilation-smoke-control-systems/clause-7.1-air-conditioning-and-mechanical-ventilation-systems
- **Quote:** "Ventilation ducts should not pass through smoke-free or fire lift lobbies."; "No air-conditioning or ventilation duct shall penetrate separating walls."; "Running of non-fire-rated duct and/ or other building services above the proprietary fire-rated duct should be avoided. When unavoidable ... the tensile stress generated on the supports shall not exceed 10N/mm 2".
- **Checked:** Read at source, added.
- **Status:** In use (approved by the owner 20 Dec 2026, "for now with options to change later")
- **App check:** Flag a duct drawn through a room marked fire lift lobby or smoke-free lobby, or across a separating wall. Flag any service run drawn directly above a duct marked fire-rated.
- **Owner note:**

### Sanitary plumbing and drainage

All blocks in this section come from: **PUB Code of Practice on Sewerage and Sanitary Works, 3rd Edition, Mar 2025** (printed page numbers "n | Page") · https://www.pub.gov.sg/-/media/PUB/PDF/Code-of-Practice-on-Sewerage-and-Sanitary-Works-3rd-Edition--Mar-2025.pdf. MEC-45 (sewer setbacks) and MEC-31 (grease traps) already come from the same code.

#### SVC-D17 · Which sanitary plumbing system a small office may use

- **Rule:** Three systems are approved. A "single stack system" (no separate vent pipes) is allowed for landed housing and non-residential buildings up to 6 storeys; each discharge pipe has at most 2 connections and is not more than 2.5 m long, and the stack has no offset. A "fully ventilated system" (every WC and floor trap has its own vent pipe to a ventilating stack) suits any height and is the code's example for "common toilets in office buildings". A "ventilated stack system" (single stack plus a ventilating stack with cross-vents every 3 storeys) suits any height.
- **Applies to:** All buildings discharging to the public sewer.
- **Source:** PUB COP Sewerage and Sanitary Works 3rd ed., Cl.4.3.1a.(i) to (iii) and 4.3.1b., page 19
- **Quote:** "“Fully Ventilated System” for all building heights ... e.g. common toilets in office buildings or malls."; "“Single Stack System” for landed housing or non-residential buildings up to 6 storey."; "Only 2 connections are allowed per discharge pipe. The length of the discharge pipe shall not be more than 2.5m."
- **Checked:** Read at source, added.
- **Status:** In use (approved by the owner 20 Dec 2026, "for now with options to change later")
- **App check:** The Plumbing agent states which system it chose. For a single stack: each WC or floor trap branch not over 2.5 m to the stack and not more than 2 connections on it.
- **Owner note:**

#### SVC-D18 · Minimum sizes and gradient of discharge pipes and stacks

- **Rule:** Size discharge pipes and stacks by discharge units (BS EN 12056-2 Table 2 System 1, not read), but never below: discharge pipe 100 mm, laid at 1:20 to 1:60; discharge stack 100 mm (fully ventilated), 100 mm up to 4 storeys or 150 mm up to 6 storeys (single stack), 150 mm main and 100 mm secondary (ventilated stack). A branch serving one ultra-low-flow WC (under 3.5 L per flush) may be 75 mm if not over 10 m (fully ventilated). Pipe size never reduces in the direction of flow. All junctions are 45 degree or sweep. Where several stacks join one common discharge pipe, it is at least 200 mm.
- **Applies to:** All sanitary plumbing for domestic wastewater.
- **Source:** PUB COP Sewerage and Sanitary Works 3rd ed., Cl.4.3.3a. to d. and Table 7, page 20; Cl.4.3.8a., page 23
- **Quote:** Table 7: "Fully ventilated plumbing system ... 100"; "Single stack plumbing system 100 / 100 (up to 4 storeys high) 150 (up to 6 storeys high) / 1:20 to 1:60"; "Ventilated stack plumbing system 150 (Main stack) 100 (Secondary stack)"; "The size of the pipe shall not be reduced in the direction of flow."; "All junctions, whether equal or unequal, shall be of the 45° or sweep type."
- **Checked:** Read at source, added. Table 7's column layout was flattened in the PDF text; the reading "minimum discharge pipe 100 mm, grade 1:20 to 1:60" for all three systems follows the table's merged cells and should be confirmed by eye on page 20.
- **Status:** In use (approved by the owner 20 Dec 2026, "for now with options to change later")
- **App check:** Every horizontal sanitary pipe (WC, floor trap branches) at least 100 mm (or 75 mm for one ultra-low WC within 10 m) and falling between 1:20 and 1:60 toward the stack; every stack at least the Table 7 size; no reduction downstream. This gives the drawn services real fall, which matters for clash checking in a 3,000 mm storey.
- **Owner note:**

#### SVC-D19 · Ground-level discharge pipes, drain lines and inspection chambers

- **Rule:** At ground level each WC, floor trap and urinal trap runs by its own straight discharge pipe to an inspection chamber (IC), not deeper than 1.5 m: WC 3.5 to 4.0 L at least 100 mm, up to 15 m, at least 1:50; ultra-low WC 75 mm up to 10 m at 1:50; floor trap with appliances 100 mm up to 15 m at 1:20 to 1:60. Drain lines are straight, sized by discharge units but at least 150 mm, not over 50 m. ICs go at every bend, junction and change of size, material or gradient, at least 750 mm deep, inside the property; the last IC not more than 2.5 m from the boundary; drain line to a public sewer manhole at least 200 mm and not uPVC.
- **Applies to:** Ground-level and below-ground sanitary drainage.
- **Source:** PUB COP Sewerage and Sanitary Works 3rd ed., Cl.4.2.1a. and Table 6, page 16; Cl.4.2.1b., d. and e., page 17
- **Quote:** "Low capacity WC (3.5L to 4.0L per flush) 100 15 Minimum 1:50"; "subject to a minimum size of 150mm diameter. The maximum length shall be 50m."; "The last IC shall be located not more than 2.5m from the boundary."; "ICs shall have a minimum depth of 750mm".
- **Checked:** Read at source, added.
- **Status:** In use (approved by the owner 20 Dec 2026, "for now with options to change later")
- **App check:** On the site plan: IC at each bend and junction of a drawn drain line; drain lines at least 150 mm and runs between ICs not over 50 m; last IC within 2.5 m of the boundary.
- **Owner note:**

#### SVC-D20 · Vent pipes and ventilating stacks

- **Rule:** In a fully ventilated system each trap's vent pipe is at least 50 mm, fixed at the trap crown or not more than 300 mm from it, rises to join the ventilating stack at 45 degrees above the fitting's spill-over level. An air admittance valve to EN 12380 may replace a vent pipe. The ventilating stack is at least 75 mm, rises to open air at the highest roof (or joins the discharge stack at least 150 mm above the highest fitting), not within 3 m of any window or opening, and not on a private roof. Cross-vents go 300 mm above ground floor, 225 mm below the lowest connection, at the top, and at mid-height for buildings up to 20 storeys. A common header vent is one size larger than the stacks.
- **Applies to:** Fully ventilated and ventilated stack systems.
- **Source:** PUB COP Sewerage and Sanitary Works 3rd ed., Cl.4.3.5b. to d., pages 21 to 22; Cl.4.3.6a. and b., page 22
- **Quote:** "The size of the vent pipes shall not be smaller than 50mm."; "not more than 300mm away"; "The ventilating stack shall not be smaller than 75mm in diameter"; "shall not be located within 3m from any window or building opening."; "The header vent shall be at least one size larger than the individual ventilating stack."
- **Checked:** Read at source, added.
- **Status:** In use (approved by the owner 20 Dec 2026, "for now with options to change later")
- **App check:** Vent stack at least 75 mm and carried to the top roof; its roof outlet at least 3 m from any window or opening drawn on the facade or roof.
- **Owner note:**

#### SVC-D21 · Where sanitary pipes may and may not run

- **Rule:** No sanitary pipe runs above a potable water storage tank, an electrical transformer or switchgear, or a swimming pool. In non-residential buildings no pipe from a WC is placed at the ceiling of a commercial unit, and no stack or overhead sanitary pipe runs where food is cooked, prepared, stored or served. A common stack serving toilets sits in the toilet, in a service courtyard or outside the unit, exposed or in a vertical shaft. Stacks avoid offsets; any unavoidable offset is inside the toilets or outside the unit, same size as the stack, with bends of at least 2D radius, cross-vents above and below, and no connection within 500 mm of the bends or within 2.5 m on the horizontal offset. The bend at the stack foot is not more than 1.5 m below floor, large radius (2D) or two 45 degree bends.
- **Applies to:** All buildings; the WC-pipe and food-area limits apply to non-residential buildings.
- **Source:** PUB COP Sewerage and Sanitary Works 3rd ed., Cl.4.3.2a., page 19; Cl.4.3.2c., Cl.4.3.4a., b., d., page 20 to 21; Cl.4.3.7c., page 23
- **Quote:** "Sanitary pipes shall not be placed above potable water storage tank, electrical transformer/switchgear or above swimming pools"; "no pipes from WC shall be located at the ceiling of a commercial unit."; "No discharge pipe shall be connected to the discharge stack within 500mm of the vertical bends or to the horizontal offset pipe within 2.5m of the vertical bends."
- **Checked:** Read at source, added.
- **Status:** In use (approved by the owner 20 Dec 2026, "for now with options to change later")
- **App check:** Flag a drawn sanitary pipe over a room marked water tank, switch room, transformer or substation. Flag a WC branch from an upper floor running in the ceiling of an office room below rather than in the toilet's own floor zone or a shaft. Flag a stack offset outside a toilet.
- **Caution:** "Commercial unit" is not defined in the part read. Whether an owner-occupied office floor counts as a "commercial unit" is for the owner or PUB to confirm. Reading it strictly, the first-storey office ceiling of the test building must carry no WC pipes from the second-storey toilets; those must drop in the toilet stack position.
- **Owner note:**

#### SVC-D37 · How the building gets its water, by height

- **Rule:** The highest water fitting up to 25 m above mean sea level can be fed straight from the public main. Above 25 m and up to 37 m it is fed from a high level storage tank. Above 37 m, a low level tank and pumps lift the water to a high level tank. A high level tank holds about one day's use.
- **Applies to:** All buildings with water fittings.
- **Source:** PUB Handbook on Application for Water Supply (2022), Cl.2.2.1 to 2.2.3, pages 2 to 3 (which cites SS 636) · https://www.pub.gov.sg/-/media/PUB/PDF/Handbook_on_Application_for_Water_Supply_2022.pdf
- **Quote:** "Not exceeding 25 m: Direct supply to fittings from PUB mains."; "Above 25 m but not exceeding *37 m: Indirect supply through high level water storage tank."; "Above 37 m: Indirect supply through low level water transfer tank with pumping to high level water storage tank."; "* Refers to height of inlet pipe to high level water storage tank."; "The high level water storage tanks should be sized to be equivalent to the one day's water requirements."
- **Checked:** Read at source, confirmed 22 Dec 2026.
- **Status:** In use (approved by the owner 22 Dec 2026)
- **App check:** The highest water fitting's height plus the site's height above mean sea level gives the arrangement and the tank and pump rooms it needs. With the site's height blank, the arrangement is not stated.
- **Caution:** The source measures the 37 m to the inlet pipe of the high level tank, not to the fitting. Where a tank on the roof would be above 37 m though the fittings are not, the app says so and leaves it to the plumbing engineer.
- **Owner note:**

#### SVC-D38 · A second drainage stack for the 2nd and 3rd storeys

- **Rule:** In a fully ventilated or a ventilated stack system, a secondary discharge stack of at least 100 mm is provided. The pipes of the 2nd and 3rd storeys go to it (or of the next two storeys up if those have none), and it carries on up as the ventilating stack of the storeys above.
- **Applies to:** Fully ventilated and ventilated stack systems (SVC-D17). Not the single stack system.
- **Source:** PUB COP Sewerage and Sanitary Works 3rd ed., Cl.4.3.3e., pages 20 to 21 · https://www.pub.gov.sg/-/media/PUB/PDF/Code-of-Practice-on-Sewerage-and-Sanitary-Works-3rd-Edition--Mar-2025.pdf
- **Quote:** "For fully ventilated system and ventilated stack, a secondary discharge stack of diameter not smaller than 100mm shall be provided. The discharge pipes serving the 2nd & 3rd storey (if no discharge pipe connections from the 2nd & 3rd storey, then the next 2 upper storeys of the building) shall be connected to the secondary discharge stack. This secondary stack shall be extended to serve as ventilating stack for the upper storeys."
- **Checked:** Read at source, confirmed 22 Dec 2026.
- **Status:** In use (approved by the owner 22 Dec 2026)
- **App check:** The layout assumes the fully ventilated system. No stack takes the 2nd or 3rd storey together with a higher one; the second stack is at least 100 mm and goes on past the highest toilets.
- **Owner note:**

#### SVC-D39 · Drains never shrink towards the stack, and join on a slant

- **Rule:** A discharge pipe is not reduced in the direction of flow. Every junction is 45 degrees or a sweep.
- **Applies to:** All discharge pipes and stacks. SVC-D18 quotes the same clause with the minimum sizes; this block is the one the app checks.
- **Source:** PUB COP Sewerage and Sanitary Works 3rd ed., Cl.4.3.3c. and d., page 20 · https://www.pub.gov.sg/-/media/PUB/PDF/Code-of-Practice-on-Sewerage-and-Sanitary-Works-3rd-Edition--Mar-2025.pdf
- **Quote:** "The size of the pipe shall not be reduced in the direction of flow."; "All junctions, whether equal or unequal, shall be of the 45° or sweep type. Opposed connections at the same level shall be made using double Y-junctions with sweep entries."
- **Checked:** Read at source, confirmed 22 Dec 2026.
- **Status:** In use (approved by the owner 22 Dec 2026)
- **App check:** Each drain is at least as wide as the ones that flow into it, down to the stack; no drain joins another square on.
- **Owner note:**

#### SVC-D40 · Kitchen sink floor traps kept off toilet drains

- **Rule:** A floor trap serving a kitchen sink does not connect to a stack or pipe that takes flow from a toilet.
- **Applies to:** Pantries and kitchens. The app tells them by the room's name.
- **Source:** PUB COP Sewerage and Sanitary Works 3rd ed., Cl.4.3.3g., page 21 · https://www.pub.gov.sg/-/media/PUB/PDF/Code-of-Practice-on-Sewerage-and-Sanitary-Works-3rd-Edition--Mar-2025.pdf
- **Quote:** "Floor trap serving kitchen sink shall not be connected to discharge stack/pipe receiving flow from toilet."
- **Checked:** Read at source, confirmed 22 Dec 2026.
- **Status:** In use (approved by the owner 22 Dec 2026)
- **App check:** No drain line and no stack takes both a pantry or kitchen fitting and a toilet fitting.
- **Owner note:**

#### SVC-D41 · First storey drains keep off the main and second stacks

- **Rule:** No drain joins the main or the second drain stack anywhere from just below the 2nd storey's drain connection down to the inspection chamber. That covers the stack through the first storey, its foot, and the pipe from the foot to the chamber. First storey toilets and floor traps drain to an inspection chamber by pipes of their own.
- **Applies to:** Fully ventilated, single stack and ventilated stack systems (SVC-D17), in all buildings.
- **Source:** PUB COP Sewerage and Sanitary Works 3rd ed., Cl.4.3.3f., page 21 · https://www.pub.gov.sg/-/media/PUB/PDF/Code-of-Practice-on-Sewerage-and-Sanitary-Works-3rd-Edition--Mar-2025.pdf; with PUB Sanitary Standard Drawings No. 3-15d, 3-16d, 3-17e and 3-18e (one page each, last reviewed Sep 2024) · https://www.pub.gov.sg/-/media/PUB/PDF/Code-of-Practices-and-Submission-Guidelines/Standard-Drawings-for-Sanitary-Works/SanDrgNo3-15d.pdf · https://www.pub.gov.sg/-/media/PUB/PDF/Code-of-Practices-and-Submission-Guidelines/Standard-Drawings-for-Sanitary-Works/SanDrgNo3-16d.pdf · https://www.pub.gov.sg/-/media/PUB/PDF/Code-of-Practices-and-Submission-Guidelines/Standard-Drawings-for-Sanitary-Works/SanDrgNo3-17e.pdf · https://www.pub.gov.sg/-/media/PUB/PDF/Code-of-Practices-and-Submission-Guidelines/Standard-Drawings-for-Sanitary-Works/SanDrgNo3-18e.pdf
- **Quote:** "No discharge pipes shall be connected to the main or secondary discharge stacks below 2nd floor at the prohibited zone (see Sanitary Standard Drawing No. 3-15d, 16d, 17e & 18e)."; on each of the four drawings: "NO DISCHARGE PIPE CONNECTION AT SHADED AREA ALL THE WAY TO IC".
- **Checked:** Read at source, clause and all four drawings, confirmed 22 Dec 2026. The drawings are not to scale and give the zone no height or length.
- **Status:** In use (approved in principle by the owner 22 Dec 2026, once the drawings were read)
- **App check:** Where there is a basement, the first storey's toilets get a drain pipe of their own. No stack takes a drain from below the 2nd storey together with toilets above.
- **Caution:** The drawings show a first storey on the ground, not over a basement, and say nothing of basement toilets. The clause names the main and second stacks only, so a first storey pantry sink on the sinks' own stack is left to the plumbing engineer. The app does not draw the inspection chamber or the pipe to it.
- **Owner note:**

#### SVC-D22 · Access for rodding and concealed pipes

- **Rule:** Provide inspection openings or cleaning eyes at junctions and bends, and access for rodding and testing at or near the foot of every stack and at junctions; avoid access covers on the pipe invert. Pipes may be concealed only where their inspection openings stay accessible; stacks may be boxed in enclosures with access openings, and the enclosure drains to a floor trap. Only vent pipes, basin, sink and shower discharge pipes, and shallow floor trap pipes may be cast into building elements without PUB permission.
- **Applies to:** All sanitary plumbing.
- **Source:** PUB COP Sewerage and Sanitary Works 3rd ed., Cl.4.3.3h., page 21; Cl.4.3.9a. to d., pages 23 to 24
- **Quote:** "Access for rodding and testing shall be provided at or near the foot of the discharge stack and at junctions of discharge pipe/stack."; "Sanitary pipes and fittings may be concealed provided the inspection openings at the pipes/fittings are accessible."
- **Checked:** Read at source, added.
- **Status:** In use (approved by the owner 20 Dec 2026, "for now with options to change later")
- **App check:** Advice only.
- **Owner note:**

#### SVC-D23 · AHU condensate drains fall at 1:100

- **Rule:** Horizontal condensate drain pipes from AHUs fall at least 1:100. Each AHU drain ends directly above a floor trap; where several AHUs share a condensate stack, each has a T-joint for cleaning before it joins. In buildings with food outlets the condensate drain is not linked to kitchen waste pipes.
- **Applies to:** Buildings with AHUs. Green Mark Maintainability prerequisite; good practice otherwise.
- **Source:** BCA Green Mark 2021, Maintainability Section, New Non-Residential Buildings Technical Guide, Version 2.1 (12 Aug 2024), 3.3.2a., page 105; 3.3.3a. and b., page 106; 3.5.2a., page 112 · https://isomer-user-content.by.gov.sg/338/56b5007a-8b6b-4262-b01a-7ae03075fdb2/20240812_mt-section-nrb-technical-guide_version-2-1.pdf
- **Quote:** "AHU drain pipe must be terminated directly above the floor trap to avoid any water spillage. Note: The drain pipe must have minimum 1:100 slope to avoid any water choke."; "The horizontal drain pipes must have minimum slope of 1:100 for easy flow of condensate drain."
- **Checked:** Read at source, added.
- **Status:** In use (approved by the owner 20 Dec 2026, "for now with options to change later")
- **App check:** A condensate pipe from each AHU, falling at least 1:100, ending over a floor trap in the AHU room.
- **Owner note:**

#### SVC-D24 · Water fittings flow rates (for demand and WC choice)

- **Rule:** Only fittings labelled under PUB's Mandatory Water Efficiency Labelling Scheme, 2-tick or better, may be installed. 2-tick limits: basin taps more than 2 to 4 L/min; sink taps more than 4 to 6 L/min; shower more than 5 to 7 L/min; WC flush valve and dual-flush cistern full flush more than 3.5 to 4.0 L; urinal more than 0.5 to 1 L per flush. Public sector premises need 3-tick basin taps. A 4.0 L WC is a "low capacity WC" under SVC-D19 (100 mm pipe).
- **Applies to:** All premises.
- **Source:** PUB Handbook on Application for Water Supply (2022), Cl.7.2.1 and 7.2.2, page 24 · https://www.pub.gov.sg/-/media/PUB/PDF/Handbook_on_Application_for_Water_Supply_2022.pdf
- **Quote:** "Basin Taps & Mixers (litres/minute) > 2 to 4 / 2 or less"; "Water Closet (WC) Flush Valves (litres per flush) >3.5 to 4.0 / 3.5 or less"; "From 1 Apr 2019, only fittings rated 2-tick and more are allowed for supply and installation."
- **Checked:** Read at source, added.
- **Status:** In use (approved by the owner 20 Dec 2026, "for now with options to change later")
- **App check:** Advice only. Library fixtures can carry their flow rate and flush volume.
- **Owner note:**

#### SVC-D25 · Water meter size by monthly consumption

- **Rule:** Recommended water meter size by maximum monthly consumption: 15 mm up to 130 m3; 25 mm up to 700 m3; 50 mm up to 5,000 m3; 100 mm up to 20,000 m3; 150 mm up to 45,000 m3. Meters are installed above ground where they can be reached for reading and maintenance; PUB's Water Supply (Network) Department sets the position. Supply mode by height is MEC-46.
- **Applies to:** All premises taking PUB supply.
- **Source:** PUB Handbook on Application for Water Supply (2022), Cl.6.3, page 22; Cl.6.4, page 22 · https://www.pub.gov.sg/-/media/PUB/PDF/Handbook_on_Application_for_Water_Supply_2022.pdf
- **Quote:** "Size of Meter (mm) 15 25 50 100 150 / Recommended Maximum Consumption (cubic metres/month) 130 700 5,000 20,000 45,000"; "Water meters shall be installed above ground."
- **Checked:** Read at source, added.
- **Status:** In use (approved by the owner 20 Dec 2026, "for now with options to change later")
- **App check:** Advice only (needs a monthly demand, which no public source gives for offices; see Unknowns).
- **Owner note:**

#### SVC-D26 · Cold water pipe sizing

- **Rule:** Not read. Water service pipe sizes (loading units, design flow, minimum pressure at fittings, velocity limits) are in SS 636, Code of Practice for Water Services.
- **Applies to:** Domestic water supply pipework.
- **Source:** SS 636 (paid); the PUB Handbook (2022) cites SS 636 for supply modes and tank security only.
- **Quote:** none (not read).
- **Checked:** Not read: paid standard SS 636.
- **Status:** Not used (not read at source)
- **App check:** Do not check until verified.
- **Owner note:**

#### SVC-D27 · Discharge units for sizing drains above the minimum

- **Rule:** Not read. The discharge unit of each appliance and the capacity of each pipe size are in BS EN 12056-2, Table 2 System 1, which the PUB code names as the sizing method.
- **Applies to:** Sanitary pipes and stacks larger than the SVC-D18 minimums.
- **Source:** BS EN 12056-2 (paid European standard), named in PUB COP Sewerage and Sanitary Works 3rd ed., Cl.4.2.1b.(i), page 17 and Cl.4.3.3a., page 20
- **Quote:** none (not read).
- **Checked:** Not read: paid standard.
- **Status:** Not used (not read at source)
- **App check:** Do not check until verified. For a small office the SVC-D18 minimums will usually govern, but that is the engineer's judgement.
- **Owner note:**

### Electrical

#### SVC-D28 · Electricity meter position and space

- **Rule:** The service board with SP's service breaker and meters is near where the service cable ends, easily accessible to SP at all times, outside the unit in an enclosed space (waiver needed otherwise), dry, clean and away from traffic. Meter registers are 0.8 m to 1.8 m above floor. In an enclosure, the meter board to the inside of the door is 200 mm to 300 mm. Door openings are at least 600 mm (meter room), 500 mm (meter riser duct), 450 mm (meter compartment or cupboard). Keep at least 600 mm standing space in front of a meter panel, or 600 mm all round a free-standing panel; a meter room is not a store. A meter above 1.8 m or on a roof or basement needs a permanent staircase.
- **Applies to:** All premises taking supply from SP. Load thresholds are ELE-01 and ELE-06.
- **Source:** SP Group, "How to Apply For Electricity Connection", Nov 2026, para 6.1.11 and 6.1.13, page 37; para 6.2.1 to 6.2.5, page 38; para 6.3.4(f) and 6.3.5(a) to (e), page 40 · https://www.spgroup.com.sg/dam/jcr%3A66289889-80d2-4559-a479-a804d5323f19/How%20to%20Apply%20for%20Electricity%20Connection.pdf
- **Quote:** "the height of the meter register must be between 0.8m and 1.8m above ground level, and the depth of the compartment for installation of meters must be between 200mm and 300mm."; "(a) 600mm width for meter rooms (b) 500mm width for meter riser ducts (c) 450mm width for meter compartment / cupboards"; "There must be standing space of at least 600mm in front of the meter panel. However, if the meters are mounted on a free-standing panel, a clearance of 600mm all-round panel is required."
- **Checked:** Read at source, added. Page numbers are the handbook's printed numbers, as in ELE-01.
- **Status:** In use (approved by the owner 20 Dec 2026, "for now with options to change later")
- **App check:** A meter room or compartment on the plan with door at least the width above and 600 mm clear in front of the board.
- **Owner note:**

#### SVC-D29 · Electrical room raised 100 mm

- **Rule:** The electrical room floor is at least 100 mm above the outside passageway, and floor-mounted switchboards stand on a plinth of at least 100 mm.
- **Applies to:** Non-residential buildings seeking Green Mark (Maintainability prerequisite). Good practice otherwise.
- **Source:** BCA Green Mark 2021, Maintainability Section, New Non-Residential Buildings Technical Guide v2.1, 4.2.1a., page 120 · https://isomer-user-content.by.gov.sg/338/56b5007a-8b6b-4262-b01a-7ae03075fdb2/20240812_mt-section-nrb-technical-guide_version-2-1.pdf
- **Quote:** "Electrical room must be raised by minimum 100 mm against the outside passageway."; "Provide minimum 100 mm plinth for floor mounted electrical switchboard."
- **Checked:** Read at source, added.
- **Status:** In use (approved by the owner 20 Dec 2026, "for now with options to change later")
- **App check:** Electrical room floor level 100 mm above the corridor (a room property).
- **Owner note:**

#### SVC-D30 · Cable tray and trunking size, fill and separation

- **Rule:** Not read. Cable containment sizing, fill ratio, segregation of power from data and fire-resistant circuits, and spacing from other services are in SS 638 (Code of Practice for Electrical Installations) and manufacturers' data. No public Singapore figure was found.
- **Applies to:** All electrical containment.
- **Source:** SS 638 (paid). Related public rule: Fire Code Cl.7.1.4a. lists the only cable types allowed in a ceiling void used as a return-air plenum (metal-sheathed cable, rigid metal conduit, enclosed metal trunking and others); an open ceiling has no plenum, so it does not apply to the test building.
- **Quote:** none (not read).
- **Checked:** Not read: paid standard.
- **Status:** Not used (not read at source)
- **App check:** Do not check until verified.
- **Owner note:**

### Access spaces and clearances

#### SVC-D31 · Access to fan coil units and controls in the ceiling

- **Rule:** Where fan coil units (FCUs) are used: a ceiling access panel at least 600 mm x 600 mm to reach the filter, coil and fan; at least 450 mm clear beyond the coil pipe connections; at least 200 mm at the side from any obstacle; the FCU, control valve actuator and local control panel within 600 mm of the access panel. FCUs at height (atrium, lobby) less than 3 m above floor, or with a platform or a clear route for a lifting platform. Sensors and actuators above a false ceiling within 600 mm of a 600 mm x 600 mm panel.
- **Applies to:** Buildings with FCUs or ceiling-mounted controls seeking Green Mark (prerequisite). Good practice otherwise. The test building uses AHUs and open ceilings, so this applies only if FCUs are added.
- **Source:** BCA Green Mark 2021, Maintainability Section, New Non-Residential Buildings Technical Guide v2.1, 3.3.1a. and b.(iv), pages 103 to 104; 3.7.1a. and b., page 115 · https://isomer-user-content.by.gov.sg/338/56b5007a-8b6b-4262-b01a-7ae03075fdb2/20240812_mt-section-nrb-technical-guide_version-2-1.pdf
- **Quote:** "Provide ceiling access panel with minimum 600 mm x 600 mm to access filter, cooling coil, and fan section"; "Cooling coil pipe connection access – Provide minimum 450 mm clear space after pipe connection from any obstacle."; "FCU side clearance - Provide minimum 200 mm access space from any obstacle."; "Locate FCU less than 3 m from FFL for easy access and maintenance."
- **Checked:** Read at source, added.
- **Status:** In use (approved by the owner 20 Dec 2026, "for now with options to change later")
- **App check:** For each FCU, the 200 mm side and 450 mm connection-side clear zones checked against other services (a soft clash with a source).
- **Owner note:**

#### SVC-D32 · Clear routes to plant rooms and over roof services

- **Rule:** Provide a clear access route at least 1.2 m wide from the nearest lift lobby or staircase to M&E plant rooms (pump room, chiller plant room, cooling towers), able to carry major plant and lifting devices. Provide a clear walkway at least 1.2 m wide to water tanks from the nearest stair or lift. On roofs, a metal step-over platform at least 600 mm wide with handrails at least 1 m high where the main access crosses major ducts, pipes over 100 mm or trunking over 200 mm wide.
- **Applies to:** Non-residential buildings seeking Green Mark (the tank walkway is a prerequisite; the plant route and step-over earn points). Good practice otherwise.
- **Source:** BCA Green Mark 2021, Maintainability Section, New Non-Residential Buildings Technical Guide v2.1, 3.1.2c., page 87; 3.1.2d., page 88; 3.4.1a., page 110 · https://isomer-user-content.by.gov.sg/338/56b5007a-8b6b-4262-b01a-7ae03075fdb2/20240812_mt-section-nrb-technical-guide_version-2-1.pdf
- **Quote:** "Provide minimum 1.2 m wide clear access route from the nearest lift lobby or staircase to the M&E plant rooms for regular maintenance"; "Provide minimum clear width of 1.2 m access walkway to water tank from the nearest staircase or lift."; "The stepover platform must have minimum width of 600 mm with both sides protected by a handrail with a vertical height of at least 1 m."
- **Checked:** Read at source, added.
- **Status:** In use (approved by the owner 20 Dec 2026, "for now with options to change later")
- **App check:** Route of at least 1.2 m clear width from a stair or lift to each plant room door (the app's corridor width check can measure it).
- **Owner note:**

#### SVC-D33 · Control panels reachable from the floor

- **Rule:** The top of a BMS or other control panel is not more than 1.8 m above finished floor; a panel mounted higher has access by scaffold or ladder and at least 800 mm clear space in front. Smoke control panels are mounted 1.5 m to 1.8 m above floor in a readily accessible common area.
- **Applies to:** Buildings with a building management system seeking Green Mark (prerequisite); smoke control panels in all buildings.
- **Source:** BCA Green Mark 2021, Maintainability Section, New Non-Residential Buildings Technical Guide v2.1, 3.7.2a., page 116 · https://isomer-user-content.by.gov.sg/338/56b5007a-8b6b-4262-b01a-7ae03075fdb2/20240812_mt-section-nrb-technical-guide_version-2-1.pdf; SCDF Fire Code 2023, Cl.7.1.2h.(5) · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-7-mechanical-ventilation-smoke-control-systems/clause-7.1-air-conditioning-and-mechanical-ventilation-systems
- **Quote:** "The top of the control panels must be maximum 1.8 m from the finished floor level (FFL) to facilitate direct access."; "Provide minimum 800 mm clear access space in front of the control panels."; "with a mounting height of not less than 1.5m or more than 1.8m from the finished floor level."
- **Checked:** Read at source, added.
- **Status:** In use (approved by the owner 20 Dec 2026, "for now with options to change later")
- **App check:** Library panels mounted with top at or below 1.8 m; an 800 mm clear zone in front of each panel that other items must not enter.
- **Owner note:**

#### SVC-D34 · Headroom under services

- **Rule:** Already covered: ARC-51 (every room, access route and circulation space has at least 2.0 m headroom to the underside of any beam, duct, pipe or fitting). Restated here only so the services agents apply it: with the 3,600 mm floor to soffit height of new plans, every service and its supports must sit within the top 1,600 mm, less any beam depth, over occupied areas and routes.
- **Applies to:** All buildings.
- **Source:** ARC-51 (BCA Approved Document V7.08, cl. C.3.2.1, p. 14). Green Mark Maintainability guide v2.1 footnote 42 (page 141) quotes the same clause.
- **Quote:** "shall not be less than 2.0 metres." (ARC-51)
- **Checked:** Read at source (via ARC-51, already approved); the Green Mark footnote was read on 20 Dec 2026 and matches.
- **Status:** In use (approved by the owner 20 Dec 2026, "for now with options to change later")
- **App check:** Underside of every drawn service at least 2.0 m above the finished floor of the room below it (the existing headroom check, extended to services).
- **Caution:** This is not a new rule; approve it only as an instruction to the services agents.
- **Owner note:**

#### SVC-D35 · Minimum gaps between services, and insulation thickness

- **Rule:** Not read. No public Singapore source found gives (a) the minimum clear gap between a duct, pipe or cable tray and another service, a wall or the slab, for insulation, access or hanging; (b) the thickness of chilled water pipe or duct insulation; (c) separation between electrical containment and wet services, beyond SVC-D21 (no sanitary pipe over switchgear). These are set by SS 553, SS 638, the M&E engineer's specification and manufacturers' data.
- **Applies to:** Soft clash checks (owner's decision of 19 Dec 2026: draft "Later, with the agents").
- **Source:** None public. Searched: Fire Code 2023 chapters 6 and 7, PUB COP Sewerage and Sanitary Works 2025, PUB Water Supply Handbook 2022, BCA Approved Document V7.08, ES Code 4.1, Green Mark 2021 Health and Wellbeing R2, Energy Modelling Guideline R2 and Maintainability NRB v2.1, SP connection handbook Nov 2026.
- **Quote:** none.
- **Checked:** Not read: no public source.
- **Status:** Not used (not read at source)
- **App check:** Do not check until verified. The only source-backed clear zones are those in SVC-D14 (fire dampers), SVC-D16 (nothing above a fire-rated duct), SVC-D21 (no sanitary pipe over tanks or switchgear), SVC-D28 (600 mm in front of meters), SVC-D31 (FCU clearances) and SVC-D33 (800 mm in front of panels).
- **Caution:** If the owner wants soft clash gaps before an engineer supplies them, they would be the owner's house rule, recorded as such in this file, not a code figure.
- **Owner note:**

#### SVC-D36 · Plant room clear spaces (AHU room, chiller plant room)

- **Rule:** Not read. The Green Mark Maintainability guide shows "Typical chiller plant room layout and space provision" (Figure 23) as a drawing; its dimensions are inside the image and could not be read as text. No public source found gives the clear space around an AHU in an AHU room. Shared maintenance space is allowed between equipment not maintained at the same time, and must be at least the larger of the two clearances required; manufacturers' clearances govern if larger.
- **Applies to:** AHU rooms, chiller plant rooms, pump rooms.
- **Source:** BCA Green Mark 2021, Maintainability Section, New Non-Residential Buildings Technical Guide v2.1, 3.1 and Figure 23, page 83 · https://isomer-user-content.by.gov.sg/338/56b5007a-8b6b-4262-b01a-7ae03075fdb2/20240812_mt-section-nrb-technical-guide_version-2-1.pdf
- **Quote:** "Shared maintenance space is applicable if the adjacent equipment is not maintained simultaneously."; "The shared clearance must be equal or greater than the larger of those required." (dimensions in Figure 23 not read)
- **Checked:** Not read: the figure's numbers are an image. The two quoted sentences were read at source. MEC "Gaps" already lists AHU and chiller plant room sizes as having no public Singapore source.
- **Status:** Not used (not read at source)
- **App check:** Do not check until verified.
- **Caution:** The owner could read Figure 23 by eye on page 83 and enter the clearances here as an owner's edit.
- **Owner note:**

## What remains unknown, and who usually decides it

| Unknown | Usually decided by | Where it lives |
|---|---|---|
| Sprinkler head spacing, area per head, wall and soffit distances, hazard class of an office, pipe sizes, obstruction rules under wide ducts | Fire protection engineer (PE) | SS CP 52 (paid) |
| Detector type and spacing, alarm zone sizes, number of sounders | Fire alarm designer / LEW | SS 645 (paid) |
| Outdoor air rates for all room types, confirmation of the 0.6 L/s per m2 office figure, toilet and store exhaust rates, filter (MERV) grade | M&E engineer (PE Mechanical) | SS 553 (paid) |
| Indoor design temperature and humidity | M&E engineer, client brief | SS 554, SS 553 (paid) |
| Cooling load (people, lights, solar, fresh air) and AHU size | M&E engineer | Engineering calculation; SS 530 for lighting power (paid) |
| Duct velocity, friction rate, duct sizes; chilled water pipe velocity and sizes | M&E engineer | SS 553 and engineering handbooks |
| Insulation thickness for ducts and chilled water pipes | M&E engineer's specification | Specification, manufacturers |
| Cable tray and trunking sizes, fill, segregation; board sizes | LEW / electrical engineer (PE Electrical) | SS 638 (paid), manufacturers |
| Discharge units and pipe capacities above the PUB minimums | Plumbing engineer / QP | BS EN 12056-2 (paid) |
| Cold water pipe sizes, design flow, pressure at fittings | Plumbing engineer / licensed plumber | SS 636 (paid) |
| Daily water demand per person for an office (for tank sizing where a tank is needed) | Plumbing engineer | Not found in the PUB handbook; PUB's office benchmark (a median in m3 per m2 per year) is a water efficiency index, not a design figure, and was not opened |
| Roof rainwater outlets and downpipe sizes | C&S or plumbing engineer | PUB Code of Practice on Surface Water Drainage (7th ed., 2018) was opened; it has no downpipe sizing; likely SS 525 or BS EN 12056-3 (not read) |
| Minimum gaps between services (soft clashes) | M&E coordinator; the owner as a house rule if wanted | No public source |
| AHU room and chiller plant room clear spaces | M&E engineer, manufacturers | Green Mark Figure 23 (image, not read as text) |
| Whether an owner-occupied office floor is a "commercial unit" for the no-WC-pipes-in-ceiling rule (SVC-D21) | Owner, or PUB on enquiry | PUB COP, not defined in the part read |

## Sources read

| Document | Edition | Where |
|---|---|---|
| SCDF Fire Code 2023, web pages for Cl.6.3, 6.4, 6.7, 7.1 and Chapter 6 tables | Pages marked "Updated 3 Sep 2026" | https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/ |
| PUB Code of Practice on Sewerage and Sanitary Works | 3rd Edition, Mar 2025 | https://www.pub.gov.sg/-/media/PUB/PDF/Code-of-Practice-on-Sewerage-and-Sanitary-Works-3rd-Edition--Mar-2025.pdf |
| PUB Handbook on Application for Water Supply | 2022 | https://www.pub.gov.sg/-/media/PUB/PDF/Handbook_on_Application_for_Water_Supply_2022.pdf |
| PUB Code of Practice on Surface Water Drainage (searched only) | 7th Edition, Dec 2018 | https://www.pub.gov.sg/-/media/PUB/PDF/Code-of-Practices-and-Submission-Guidelines/Surface-Water-Drainage/Code-of-Practice-on-Surface-Water-Drainage.pdf |
| BCA Approved Document, Acceptable Solutions | V7.08 | https://isomer-user-content.by.gov.sg/338/9b829cff-5743-47b1-8fbf-b4c8f426d6df/approved-document-v7-07.pdf |
| BCA Code for Environmental Sustainability of Buildings | Edition 4.1, Dec 2026 | https://file.go.gov.sg/es-code-ed4-1.pdf |
| BCA Green Mark 2021 Health and Wellbeing Technical Guide | R2, effective 1 Jan 2024 | https://isomer-user-content.by.gov.sg/338/11e6b7cf-25d1-4c34-8853-83324fa405a8/20240101_healthwellbeing_technical_guide_r2.pdf |
| BCA Green Mark 2021 Energy Modelling Guideline | R2, effective 1 Jan 2024 | https://isomer-user-content.by.gov.sg/338/1631faa3-e215-478c-8016-4076f3ffd65b/20240101_energymodellingguideline_r2.pdf |
| BCA Green Mark 2021 Maintainability Section, New Non-Residential Buildings Technical Guide | Version 2.1, 12 Aug 2024 | https://isomer-user-content.by.gov.sg/338/56b5007a-8b6b-4262-b01a-7ae03075fdb2/20240812_mt-section-nrb-technical-guide_version-2-1.pdf |
| SP Group, How to Apply For Electricity Connection | Nov 2026 | https://www.spgroup.com.sg/dam/jcr%3A66289889-80d2-4559-a479-a804d5323f19/How%20to%20Apply%20for%20Electricity%20Connection.pdf |

Access notes: the Green Mark guides on isomer-user-content.by.gov.sg returned HTTP 403 to a plain request and opened with an ordinary browser user agent; the old www1.bca.gov.sg/docs links return "page not found" and the current links are on https://www1.bca.gov.sg/sustainability/greenmark/green-mark-2021/. The Green Mark Energy Technical Guide R2.1 was downloaded but not needed.

## Change log

- 20 Dec 2026 · Drafted from public sources read at source; 27 blocks read, 9 not read. Awaiting owner approval.


## Change log

- 20 Dec 2026: drafted from cited sources (docs/rules-drafts); read-at-source criteria approved for use by the owner, except SVC-D06 (second-hand).
- 20 Dec 2026: test case and the SVC-D34 restatement updated for the owner's 3,600 mm floor to soffit (was 3,000); the rule itself (ARC-51, 2.0 m) is unchanged.
- 22 Dec 2026: SVC-D37 to SVC-D40 added from proposals P-MECH-1 to 4, approved by the owner; each read again at source.
- 22 Dec 2026: SVC-D41 added (PUB clause 4.3.3f), approved in principle by the owner; the zone read from the four standard drawings.
- 26 Dec 2026: Homes only: a "Homes" line added to SVC-D05, saying what flats and condominiums need instead (approved by the owner; read by an AI, see homes.md). The rule itself, and its owner note, are unchanged for every other building.
- 27 Dec 2026: SVC-D42 to SVC-D54 added (which buildings need a fire alarm; call points, alarm panel, sounders and flashing alarms), approved by the owner for use; read by an AI, not by a professional. Drafts FIR-05 to 17 in docs/rules-drafts/fire.md.
- 27 Dec 2026: App check line of SVC-D42 made to say that bedrooms of homes are no dormitory. No rule changed.
- 27 Dec 2026: SVC-D55 and SVC-D56 added (detectors on large floors of low buildings; flashing alarms in closed cubicles and places of entertainment), approved by the owner for use; read by an AI, not by a professional. Drafts FIR-24 and FIR-25 in docs/rules-drafts/fire-second.md.
- 27 Dec 2026: SVC-D44, SVC-D45 and SVC-D46 follow SCDF's Table 6.3A and no longer its explanations, as the owner chose; a qualified person should confirm it. SVC-D45 keeps the detectors its explanation asks for over 400 m2, where the table asks for less.
- 29 Dec 2026: SVC-D04, SVC-D43 and SVC-D47 (offices and shops, factories, places of public resort): one storey with more than 400 m2 needs manual call points, from SCDF's Table 6.3A, as warehouses, schools and clinics have since 27 Dec 2026. Approved by the owner (AL2); read by an AI, not by a fire engineer.
