# Electrical and security rules

**For:** the electrical and security specialist in StoreyBook's AI assistant.
**Status:** Approved for use by the owner on 11 Dec 2026, open to change. Rules marked "Not read" are never used.
**Last checked at source:** 11 Dec 2026.

## How to edit this file

Each rule is one block that starts with a line like `#### ARC-07 · Title`. To change a rule, edit its **Rule** line and, if the source changed, its **Source** and **Quote** lines. Write why in **Owner note**, with your initials and the date. To stop a rule being used, change **Status** to `Not read` or delete the block. To add a rule, copy a block, give it the next free number, and fill every line. Keep the labels (**Rule:**, **Applies to:** and so on) exactly as they are: the app reads them. Then add one line to the Change log at the bottom. Your edit outranks what was read at source.

## Summary

| | Count |
|---|---|
| Rules in use | 54 |
| Not read (not used) | 1 |

## Rules

### Electrical supply, substations and plant rooms

#### ELE-01 · Substation needed above 280 kVA

- **Rule:** If the development's load exceeds 280 kVA (400 A), the owner must provide a substation for SP to install its equipment. At or below 280 kVA a direct low-tension connection is available, but only if SP's local network has capacity; if not, a substation is needed anyway. The same 280 kVA figure is also an EV charging trigger (ELE-16).
- **Applies to:** All developments taking supply from SP.
- **Source:** SP Group, "How to Apply For Electricity Connection", Nov 2026, para 1.4.2 and para 1.4.1, page 3 · https://www.spgroup.com.sg/dam/jcr%3A66289889-80d2-4559-a479-a804d5323f19/How%20to%20Apply%20for%20Electricity%20Connection.pdf
- **Quote:** "For a larger load requirement exceeding 280kVA (400A), the customer has to provide a substation for SPPA to install necessary equipment to cater for the load." Para 1.4.1: direct service connection "is available for a small load requirement not exceeding 280kVA (400A). However, the provision of a direct service connection is dependent on the available network capacity in the vicinity. If there is insufficient capacity, the customer is required to provide a substation for the connection."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

#### ELE-06 · Licence needed above 45 kVA (non-domestic)

- **Rule:** An EMA electrical installation licence is needed to use or operate any installation in a hazardous trade (any load), any non-domestic installation with approved load over 45 kVA (equal to 63 A three-phase at 400 V), and any non-domestic supply installation regardless of load. Installations used only for domestic purposes are exempt.
- **Applies to:** Non-domestic installations, hazardous trades and non-domestic supply installations.
- **Source:** EMA, "Handbook for Application of Electrical Installation Licence", January 2010 (the copy on EMA's site), para 5.1, page 4; footnote 4; para 5.2 · https://www.ema.gov.sg/content/dam/corporate/resources/educational-materials/handbook/handbook-pdfs/english/EMA-Resources-Educational-Materials-Handbook-Application-Electrical-Installation-Licence.pdf
- **Quote:** "No person shall use or operate the following types of electrical installations unless he possesses an electrical installation licence granted by EMA: a. All electrical installations used in hazardous trades; b. All non-domestic electrical installations with approved load exceeding 45kVA; or c. All supply installations for non-domestic purposes regardless of their approved load." Footnote 4: "45kVA is equivalent to 63A three-phase at 400 volts."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Caution:** The handbook is dated January 2010. It is the copy EMA links today, but its fees and procedures may be dated; the 45 kVA threshold matches SP's handbook heading "Domestic Premises and Load Requirement not exceeding 45kVA" (SP handbook para 1.5, page 3).
- **Owner note:**

#### ELE-02 · Owner builds the substation and agrees the site with SP first

- **Rule:** Where a substation is needed, the customer provides the site and builds the substation at its own cost. Before building it, the customer's Licensed Electrical Worker (LEW) submits the substation site and layout plans to SP for vetting and SP returns endorsed plans; SP's supply agreement follows endorsement. The customer may choose a dedicated or non-dedicated substation (non-dedicated is assumed unless stated at application).
- **Applies to:** Developments that need a substation (ELE-01).
- **Source:** SP Group, "How to Apply For Electricity Connection", Nov 2026, para 2.9.1 and 2.9.2, page 10; Appendix 10, page 57; para 2.5.2, page 8 · https://www.spgroup.com.sg/dam/jcr%3A66289889-80d2-4559-a479-a804d5323f19/How%20to%20Apply%20for%20Electricity%20Connection.pdf
- **Quote:** "a site must be provided and a substation constructed by the customer at its own cost." Appendix 10: "Before construction of the substation, the LEW shall submit to SPPG plans showing all relevant information for vetting ... Upon approval, one set of endorsed plans shall be returned to LEW." Para 2.5.2: "If a substation is required, a letter stipulating the requirements will be forwarded to the customer", with the agreement offered "after the substation plans are endorsed".
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

#### ELE-03 · Substation needs vehicle access from the main road

- **Rule:** Site the substation inconspicuously, away from the main entrance and major public roads, but with continuous, unobstructed vehicle access to it and its lead-in pipes at all times, and 24/7 access for SP staff and vehicles. Show the vehicle access from the main road on the plans, keep parking lots clear of the access, and put the substation on flood-free ground above PUB's minimum platform level. Driveway and delivery area:

| Item | Requirement |
|---|---|
| Driveway width | at least 4.0 m, paved (grasscrete not accepted) |
| Driveway loading | 40-tonne laden vehicles, for 22 kV and 6.6 kV substations |
| Clear headroom along the whole route | 4.5 m |
| Headroom at the delivery area in front of a 1½-storey substation's switch room | 5.5 m |
| Gradient at the delivery area in front of the switch room | not steeper than 1:15 |

- **Applies to:** Developments that need a substation (ELE-01).
- **Source:** SP Group, "How to Apply For Electricity Connection", Nov 2026, para 2.9.3 and 2.9.4, page 11; Appendix 14 (Checklist for Substation Building Plan Submission), item 7, page 73; Appendix 15 ("Substation Salient Layout Requirements to be Incorporated in the Architectural Plans"), page 74 · https://www.spgroup.com.sg/dam/jcr%3A66289889-80d2-4559-a479-a804d5323f19/How%20to%20Apply%20for%20Electricity%20Connection.pdf
- **Quote:** "The siting of the substation must ensure continuous and unobstructed vehicular access to the substation and the associated lead-in pipes at all times"; "full and unrestricted access ... at all times"; "Proper vehicular access to the substation from main road coloured."; "to be of minimum 4.0m wide on 'flat' ground. A gradient greater than 1:15 is not acceptable at equipment delivery area in front of the switch room"; "To withstand heavy vehicles with laden load of 40 tonnes for all 22kV & 6.6KV substations"; "4.5m minimum clear to be maintained throughout the entire route"; "Proposed substation to be located on flood-free area and above the Minimum Platform Level (MPL) as specified by PUB."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

#### ELE-05 · Substation room size depends on load and SP drawing type

- **Rule:** SP gives these room sizes as a guide; SP fixes the substation type for each application. The substation may form part of the main building if layout and access suit. Room sizes, length x width x height (m):

| Load requirement | Primary distribution voltage | Room size (L x W x H, m) |
|---|---|---|
| Up to 1,000 kVA at 400/230 V | 22 kV | Switchroom 6.0 x 5.7 x 5.6; transformer room 4.0 x 4.5 x 3.6 |
| Up to 2,000 kVA at 400/230 V | 22 kV | Switchroom 7.0 x 6.7 x 5.6; transformer room 6.7 x 4.5 x 3.6 |
| Up to 4,250 kW at 22 kV | 22 kV | Switchroom 6.0 x 6.2 x 5.6 |
| Up to 12,750 kW at 22 kV | 22 kV | Switchroom 9.3 x 6.2 x 5.6 |

Also from SP's layout requirements:

| Item | Requirement |
|---|---|
| Switch room and transformer room clear headroom | at least 3.1 m, no free-standing column |
| Switch room floor loading | 1,600 kg/m2 |
| Switch room door | 2.9 m high x 1.8 m wide |
| Transformer room door | 2.7 m x 2.7 m for each transformer |
| Transformer plinth | 6 tonnes dead load each |
| Cable chamber below the switch room | at least 2 m floor-to-floor |

- **Applies to:** Developments that need a substation (ELE-01).
- **Source:** SP Group, "How to Apply For Electricity Connection", Nov 2026, Appendix 9 "Types and Layout of Substation", page 56; Appendix 15, pages 75 and 76 · https://www.spgroup.com.sg/dam/jcr%3A66289889-80d2-4559-a479-a804d5323f19/How%20to%20Apply%20for%20Electricity%20Connection.pdf
- **Quote:** "The type of substation required will depend on the customer's load requirement"; "As a guide, the types of substations applicable for the various load requirements are as follows"; "Subject to the layout and access being suitable, the customer may incorporate the substation as part of his main building." Page 75: "Clear Headroom of minimum 3.1m is to be complied with. No free column is allowed within the switch room"; "Switch room floor to withstand a loading of 1,600kg/m2"; floor-to-floor "(switch room to chamber) height difference is to be at least 2m". Page 76: switch room door "(2.9mH X 1.8mW)"; transformer room "Clear headroom of 3.1m minimum"; door "(2.7mH x 2.7mW)"; "Each plinth to be designed to withstand a dead load of 6 tonnes."
- **Checked:** Read at source, confirmed. Sizes are from SP's own handbook; earlier sizes from Scribd and mirror copies were not used and are replaced by these.
- **Status:** In use
- **App check:** Advice only.
- **Caution:** Appendix 9 gives switchroom height 5.6 m; Appendix 15 gives clear headroom at least 3.1 m. The handbook does not say how the two relate (for example whether 5.6 m includes the cable chamber); ask the user's electrical engineer.
- **Owner note:**

#### ELE-04 · Consumer LV switchroom next to the SP substation, same level

- **Rule:** For new customers in the Central Business District (from 1 Oct 2020) taking supply through their own intake substation and LT switchroom, and for buildings housing critical infrastructure, put the consumer LT switchroom on the same level as, and next to, the SP substation, so SP can bring in a 1 MVA mobile generator during a local outage. For everyone else the switchroom may go elsewhere, but if it does not abut SP's switchroom or is on a different level from the substation, the customer must supply, install and maintain the service cable. Requirements for the mandatory cases:

| Item | Requirement |
|---|---|
| Consumer LT switchroom | same level as, and next to, the SP substation |
| Access road | 4 m wide, 4.5 m headroom, 13 m turning radius, able to carry 35 tonnes |
| Mobile generator parking space | at least 14 m x 3.7 m x 4.5 m high, within 20 m of the switchroom, at no more than 1:15 gradient |

- **Applies to:** Mandatory for new CBD customers (from 1 Oct 2020) with their own intake substation and LT switchroom, and for buildings housing critical infrastructure (physical or info-comm). Other customers may opt in. For all others it decides who supplies the service cable.
- **Source:** SP Group, "How to Apply For Electricity Connection", Nov 2026, para 5.1.4.2 and 5.1.4.4(a) to (c), page 30; 5.1.4.4(d), page 31; para 2.10.1, page 11 · https://www.spgroup.com.sg/dam/jcr%3A66289889-80d2-4559-a479-a804d5323f19/How%20to%20Apply%20for%20Electricity%20Connection.pdf
- **Quote:** "With effect from 1 October 2020, it is mandatory for new Customers in the Central Business District ('CBD') area receiving electricity supply from SPPG's electric distribution substation via customer's electrical in-take substation and operating consumer's Low Tension ('LT') electrical switch-room, or buildings housing critical infrastructures (physical and/or info-comm), to agree to and comply with this paragraph 5.1.4." 5.1.4.4(a): "Consumer LT switchroom shall be located at the same level as and adjacent to SPPA substation." 2.10.1: "if the customer's switchroom is not abutting to SPPA's switchroom or at different level to the substation building ... the customer shall supply, install and maintain the service cable."
- **Checked:** Read at source, corrected: the first draft said this was a general rule. At source it is mandatory only for CBD and critical-infrastructure customers, as a condition of SP's interim mobile-generator supply; for others it decides who supplies the service cable.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

#### ELE-08 · Fire separation of generator, switch and other plant rooms

- **Rule:** Separate special purpose rooms with at least the wall and door fire ratings below, which depend on whether the building is sprinklered. "B" means not less than the fire resistance of the elements of structure of the building.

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

- **Applies to:** All buildings with these rooms.
- **Source:** SCDF Fire Code 2023, Table 6.4A "Compartmentation requirements for special purpose rooms in buildings" (revised 1 Mar 2023) · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/related-tables-and-diagrams-of-chapter-6
- **Quote:** "B - compartmentation and door rating of the special purpose room shall not be less than the fire resistance of the elements of structure"
- **Checked:** Read at source, corrected: the first draft said generator rooms are 2 hours and switch rooms are "2 hours or a lower rating". At source the generator room is 2 hr only in a non-sprinklered building and 1 hr in a sprinklered one; switch rooms take rating "B", tied to the building's elements of structure, not a fixed figure.
- **Status:** In use
- **App check:** Each room tagged generator, transformer, switch room, electrical room, battery room, FCC or MDF has a wall rating at least the table value for sprinklered or non-sprinklered buildings ("B" = building's elements-of-structure rating).
- **Owner note:**

#### ELE-07 · Emergency generator and fire-resistant cables

- **Rule:** Where an emergency generator is the secondary power source, it must comply with SS 535. Power cables to equipment that must run during a fire must be fire resistant to SS 299. The mechanical ventilation that supplies air to an emergency generator (or engine-driven fire pump) must have a secondary power supply.
- **Applies to:** Buildings with an emergency generator or equipment that must run during a fire.
- **Source:** SCDF Fire Code 2023, Clause 5.2.4a, Clause 5.2.2, Clause 5.2.1h · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-5-electrical-power-supplies/clause-5.2-primary-and-secondary-power-supplies
- **Quote:** "Where emergency generators are provided as a secondary source of supply, they shall comply with SS 535"; "The fire resistant cables shall comply with SS 299"; "A secondary source of power supply shall be provided for the mechanical ventilation system which is installed to provide air for the operation of ... emergency generator"
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

### Emergency and general lighting

#### ELE-09 · Emergency lighting on escape routes

- **Rule:** Exits of all buildings except Purpose Group I need artificial exit lighting. Minimum illuminance, luminaire spacing and the duration of the secondary power supply follow SS 563; the Fire Code does not set the figures itself.
- **Applies to:** All buildings except Purpose Group I.
- **Source:** SCDF Fire Code 2023, Clause 8.1.1a, 8.1.1b, 8.1.5b · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-8-emergency-lighting-voice-communication-systems/clause-8.1-exit-lighting-and-exit-sign
- **Quote:** "Exits of all buildings, except for PG I, shall be provided with artificial lighting"; "The minimum illuminance ... and the spacing for luminaires shall be in accordance with the requirements in SS 563"; "Duration of the secondary source of power supply shall comply with the requirements in SS 563"
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

#### ELE-10 · Escape-route emergency lighting: 0.5 lux for 1 hour

- **Rule:** Horizontal illuminance on the centre line of any escape route is at least 0.5 lux at floor level, for at least 1 hour. The same 0.5 lux for 1 hour applies to corridors and lobbies, including smoke-stop and common lobbies.
- **Applies to:** All buildings that need exit lighting (ELE-09).
- **Source:** SCDF Fire Code 2023, explanatory note to Clause 8.1.1b; explanatory note to Clause 8.1.2; Clause 8.1.5 note 2 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-8-emergency-lighting-voice-communication-systems/clause-8.1-exit-lighting-and-exit-sign
- **Quote:** "SS.563 requires that horizontal illuminance in the centre line of any escape route shall not be less than 0.5 lux, measured at the floor, for minimum duration of 1 hour." Note to 8.1.2: "Corridors and lobbies ... are required to have min. 0.5 lux, measured at the floor, for minimum duration of 1 hour". Note 2 to 8.1.5: "capable of maintaining a supply of at least 1 hour".
- **Checked:** Read at source, confirmed (in SCDF's own explanatory notes; SS 563 itself not read).
- **Status:** In use
- **App check:** Advice only.
- **Caution:** The SS 563 edition is not named on the page. The SS 563 text is on the Singapore Standards shop (blocked).
- **Owner note:**

#### ELE-30 · Changeover times for exit and emergency lighting

- **Rule:** Exit lighting must come on within 1 second of normal supply failing. Emergency lighting for firefighting facilities must come on within 15 seconds. Position the lights so that the failure of any single lighting unit does not leave an area in darkness.
- **Applies to:** All buildings that need exit lighting (ELE-09).
- **Source:** SCDF Fire Code 2023, Clause 8.1.1c; Clause 8.1.4c; rationale to 8.1.1 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-8-emergency-lighting-voice-communication-systems/clause-8.1-exit-lighting-and-exit-sign
- **Quote:** "shall not exceed 1 sec"; "shall not exceed 15 secs"
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

#### ELE-11 · Exit and directional signs follow SS 563

- **Rule:** The legends, dimensions, design and installation of electrically powered exit and directional signs must comply with SS 563. Graphic or text format is allowed.
- **Applies to:** All buildings with electrically powered exit and directional signs.
- **Source:** SCDF Fire Code 2023, Clause 8.1.7e(1) · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-8-emergency-lighting-voice-communication-systems/clause-8.1-exit-lighting-and-exit-sign
- **Quote:** "The legends, dimensions, design and/ or installation of electrically-powered exit and directional signs shall comply with SS 563. Either graphic or text format can be used"
- **Checked:** Read at source, confirmed. The circular in the draft was not opened; the clause was read in the current Fire Code instead.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

#### ELE-32 · Exit sign mounting height exemption

- **Rule:** Exit signs (other than low-level signs) may be mounted more than 2.5 m and at most 3.5 m above finished floor if, with engineered smoke control, the top edge is below the design smoke layer, or, without it, there is at least 500 mm between the top of the sign and the ceiling or roof soffit.
- **Applies to:** All buildings with exit signs.
- **Source:** SCDF Fire Code 2023, Clause 8.1.7e(2)(a) · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-8-emergency-lighting-voice-communication-systems/clause-8.1-exit-lighting-and-exit-sign
- **Quote:** Clause 8.1.7e(2)(a); no short quote was recorded at checking.
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

#### ELE-31 · Low-level exit signs in hotels

- **Rule:** Hotel accommodation floors, including boarding houses, need extra low-level or floor-mounted exit and directional signs. The bottom of the sign is 150 to 200 mm above floor, signs are at most 10 m apart, and at exit doors the sign is on or next to the door with the near edge within 100 mm of the frame.
- **Applies to:** Hotel accommodation floors, including boarding houses.
- **Source:** SCDF Fire Code 2023, Clause 8.1.7c and explanatory note 3 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-8-emergency-lighting-voice-communication-systems/clause-8.1-exit-lighting-and-exit-sign
- **Quote:** "The bottom of the low-level sign shall be not less than 150mm or more than 200mm above the floor level. It shall be placed at not more than 10m interval."
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** In hotel accommodation floors, low-level exit signs along corridors at no more than 10 m spacing.
- **Owner note:**

#### ELE-13 · Green Mark points to SS 531 for lighting levels

- **Rule:** Green Mark for Existing Non-Residential Buildings 2017 checks that measured indoor lighting levels meet the recommended average lux in SS 531:2006 Part 1 (or CP 38:1999) over at least 90% of occupied areas. It uses SS 531 Clause 5 for minimum colour rendering index, and scores lighting power against the baseline in its own Annex A.
- **Applies to:** Existing non-residential buildings going for Green Mark (ENRB 2017).
- **Source:** BCA Green Mark ENRB 2017 (updated 16 Jan 2020), section 4.5 Lighting Quality, page 19; section 2.4 · https://isomer-user-content.by.gov.sg/338/c92b6e3a-3788-4038-a1ba-f0ea3b054e4f/gm-enrb2017_simplified_11feb2020(latest)_to-upload557e2345571f4fa2829943b3ee3435d5.pdf
- **Quote:** "The measured indoor lighting levels should comply with the recommended illuminance (average lux level) stated in SS 531 : 2006"; "Extent of coverage: at least 90% of the occupied areas"; "Please refer to Annex A for the baseline of lighting power budget."
- **Checked:** Read at source, corrected: the first draft said Green Mark uses SS 531 for glare rating and SS 530 for lighting power density. At source, this document uses SS 531 for lux levels and colour rendering (CRI), not glare, and its own Annex A for the power baseline. SS 530 was not seen in it.
- **Status:** In use
- **App check:** Advice only.
- **Caution:** This is the existing-buildings scheme from 2017. The current Green Mark 2021 for new buildings was not checked.
- **Owner note:**

#### ELE-37 · Exit sign over every exit

- **Rule:** An exit sign goes over every exit door on every floor, over all the doors of a room that has more than one door, and over the last door out of an exit stair where another door opens into it on that floor.
- **Applies to:** Every building but homes (purpose groups I and II), with small rooms left out in Cl. 8.1.7a.(4).
- **Source:** SCDF Fire Code 2023, Cl. 8.1.7a.(1) to (4) · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-8-emergency-lighting-voice-communication-systems/clause-8.1-exit-lighting-and-exit-sign
- **Quote:** Clause: "The entrance to every exit on every floor shall be clearly indicated by an exit sign placed over the exit door."
- **Checked:** Read at source, 26 December 2026. Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-22.
- **Status:** In use
- **App check:** A sign at each exit door, and over the doors of a room that has two or more to a corridor or lobby.
- **Caution:** Signs set 2.5 m to 3.5 m up have conditions of their own (Cl. 8.1.7e).
- **Owner note:**

#### ELE-38 · Arrow signs to the exit

- **Rule:** In long corridors, open floors and wherever the exit cannot be seen at once, put arrow signs so that no point on the way out is more than 30 m from the nearest sign it can see.
- **Applies to:** As ELE-37.
- **Source:** SCDF Fire Code 2023, Cl. 8.1.7b.(1) and its explanation · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-8-emergency-lighting-voice-communication-systems/clause-8.1-exit-lighting-and-exit-sign
- **Quote:** Clause: "directional signs shall be provided to serve as guides from all portions of the corridors or floors."
- **Checked:** Read at source, 26 December 2026. Approved by the owner, 27 December 2026; read by an AI, not by a professional. Draft number FIR-23.
- **Status:** In use
- **App check:** The walk along the way out to the nearest sign is measured on every floor, and signs are added on the corridor walls until it is 30 m or less.
- **Caution:** The 30 m is in the explanation.
- **Owner note:**

### Lightning protection

#### ELE-14 · Lightning protection to SS 555, at least Class III

- **Rule:** Design and install the lightning protection system to SS 555 Parts 1, 2 and 3, at least Class III; this is deemed to comply with the Building Control Regulations (Fifth Schedule, Section L). Plans for building works submitted on or after 1 Dec 2021 must meet SS 555:2018 Amendment No. 1.
- **Applies to:** All buildings.
- **Source:** BCA Approved Document (Acceptable Solutions), Version 7.08, October 2025, paragraph L.3.1, page 39 of 62 · https://isomer-user-content.by.gov.sg/338/9b829cff-5743-47b1-8fbf-b4c8f426d6df/approved-document-v7-07.pdf (file name says v7-07; the cover says Version 7.08); BCA circular APPBCA-2021-09, 1 June 2021, para 2 · https://isomer-user-content.by.gov.sg/338/508d6c41-63f7-4dc5-b341-8bf76c9e9303/circular-amendment-1-ss555-cop-for-protection-against-lightning.pdf
- **Quote:** "(b) is of a minimum level of Class III lightning protection system as described under SS 555"; plans submitted "on or after 1 December 2021 must comply with the relevant requirements in Amendment No. 1".
- **Checked:** Read at source, confirmed. The draft's line about a Certificate of Supervision (CSC03) was not seen in either document and has been removed.
- **Status:** In use
- **App check:** Advice only.
- **Caution:** Note for the owner, not yet applied to this rule. BCA circular APPBCA-2025-14, 1 Sep 2025, "Submission of Lightning Protection System Plans" (https://isomer-user-content.by.gov.sg/338/95c59b3e-c98b-44aa-904b-e5669f2eb453/circular-on-submission-of-lightning-protection-system-plans.pdf), para 7, requires CBC approval of LPS plans before LPS works, from 1 April 2026, for developments of 30,000 m2 GFA or more whose planning permission was not submitted at Design Gateway before 1 April 2026; and para 11 requires Form BPD_CSC03 "Certificate of Supervision of Lightning Protection System" at TOP/CSC. This rule says CSC03 was not seen; it is in this circular. Owner to decide whether to add it here.
- **Owner note:**

#### ELE-15 · Side protection on tall buildings down to 45 m

- **Rule:** For a tall building, the lightning protection as-built elevation plans must show the air-termination system against flashes to the sides of the building down to a height of 45 m. The minimum Class III system corresponds to a 45 m rolling sphere radius. SS 555:2018 Annex ZA (Singapore national deviations) adds clause 8.6, "Protection of corners and edges of flat roofs and parapet walls of tall buildings".
- **Applies to:** Tall buildings; building plans submitted on or after 1 May 2019.
- **Source:** BCA circular APPBCA-2018-09, 31 Oct 2018, "Adoption of new Singapore Standard SS 555:2018 – Code of Practice for Protection against Lightning", Appendix A item (3)(ii), page 4; Table 1, page 2; para 4, page 2; para 2, page 1 · https://isomer-user-content.by.gov.sg/338/dc49fe48-52a0-408d-8a94-a3117d5ce610/circular-ss555-2018.pdf (linked from https://www1.bca.gov.sg/resources/circulars/); later circular APPBCA-2025-14, 1 Sep 2025, "Submission of Lightning Protection System Plans", Annex A (c)(i) · https://isomer-user-content.by.gov.sg/338/95c59b3e-c98b-44aa-904b-e5669f2eb453/circular-on-submission-of-lightning-protection-system-plans.pdf
- **Quote:** "for tall building, air-termination system against flashes to the sides of building down to a height of 45m"; "8.6 Protection of corners and edges of flat roofs and parapet walls of tall buildings"; "a minimum level of Class III LPS (equivalent to a rolling sphere radius of 45m under the rolling sphere method of determining air termination positions) must be provided." APPBCA-2025-14: elevation plans show "the zones of lightning protection provided by the air-termination network for the open roof spaces and the sides of the building".
- **Checked:** Read at source, corrected: the first draft said 48 m. BCA's circular gives 45 m. It appears as an item the PE(Electrical)'s plans must show, not as a stand-alone design clause.
- **Status:** In use
- **App check:** Advice only.
- **Caution:** The design rule itself sits in SS 555 Part 3 (paid standard), which was not read. The 2025 circular gives no height figure.
- **Owner note:**

### EV charging

#### ELE-16 · EV passive provision: 1.3 kVA for each lot

- **Rule:** Provide electrical capacity of at least 1.3 kVA for every car and motorcycle lot, at the consumer switch room or substation, supplying EV charging only.
- **Applies to:** Developments carrying out specified works: building works that erect or re-erect a building, or increase approved GFA by at least 50%; or electrical works that take the approved load above 280 kVA. Applies to planning applications to URA, and load applications to SP Services, made on or after 8 Dec 2023. Not covered: Government works on State land, public authority works on their own land, and developments in Part 4 of the Schedule to the Parking Places (Provision of Parking Places and Parking Lots) Rules 2018.
- **Source:** LTA, "Transitioning to EVs" (last updated 17 Sep 2026) · https://www.lta.gov.sg/content/ltagov/en/industry_innovations/technologies/electric_vehicles/transitioning_to_evs.html ; OneMotoring, "Minimum EV Charging Provisions" · https://onemotoring.lta.gov.sg/content/onemotoring/home/owning/electric-vehicle-charging/minimum-ev-charging-provisions.html ; LTA factsheet, commencement of the EV Charging Act 2022 on 8 Dec 2023 · https://www.lta.gov.sg/content/ltagov/en/newsroom/2023/12/news-releases/commencement_of_EVCA22.html
- **Quote:** "with at least 1.3kVA catered for each car and motorcycle parking lot in the development ('passive provision')"; "All applications submitted to Urban Redevelopment Authority (URA) for permission on or after 8 December 2023"
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Count car and motorcycle lots; passive capacity = lots x 1.3 kVA.
- **Owner note:**

#### ELE-17 · EV active provision: 20% of passive

- **Rule:** The total power of installed, fully wired chargers must be at least 20% (one-fifth) of the required passive provision; a mix of charger ratings is allowed. LTA's example is 7.4 kW smart chargers at about 1 in 25 lots (the passive capacity alone supports 7.4 kW chargers at about 1 in 5 lots).
- **Applies to:** Developments covered by ELE-16, except works that would result in fewer than 8 parking lots (total parking lots in the development, as the LTA page reads).
- **Source:** LTA factsheet, Introduction of EV Charging Bill, Nov 2022, paras 8 and 9 · https://www.lta.gov.sg/content/ltagov/en/newsroom/2022/11/news-releases/introduction_of_EV_charging_bill.html ; LTA, "Transitioning to EVs" · https://www.lta.gov.sg/content/ltagov/en/industry_innovations/technologies/electric_vehicles/transitioning_to_evs.html
- **Quote:** Passive provision "will be able to support 7.4 kilowatt (kW) charging points with smart charging capability at about 1 in 5 lots"; active provision "can be complied with, for example, by installing 7.4kW charging points with smart charging capability at about 1 in 25 lots"; "fewer than 8 car and motorcycle lots ... exempted from the active provision mandate"; "must be at least 20% of the passive provision required ('active provision')"; "does not apply to any building or electrical works that would result in fewer than 8 parking lots".
- **Checked:** Read at source, corrected: the first draft said LTA's example was "about one 7.4 kW smart charger per 5 lots". At source, 1 in 5 lots is what the passive capacity can support; the active provision is about 1 in 25 lots.
- **Status:** In use
- **App check:** Active charger power at least 20% of passive capacity (lots x 1.3 kVA), unless the development has fewer than 8 lots.
- **Owner note:**

#### ELE-18 · URA incentive-scheme sites have their own EV condition

- **Rule:** At least 15% of car park lots must be able to support 3-phase AC Type 2 chargers of 7 kW each (passive), and at least 1% must have chargers installed (active).
- **Applies to:** Only applications under URA's CBD Incentive (CBDI) and Strategic Development Incentive (SDI) schemes. Ask the user.
- **Source:** URA, Appendix 1-4 "Electric Vehicles (EVs) Charging Infrastructure Provision", file dated Feb 2025, para 2 · https://isomer-user-content.by.gov.sg/467/0f4b9cb2-cb59-41ef-af7d-0a22d22faa5d/5%20EV%20Charging.pdf
- **Quote:** "at least 15% of the total car park lots can minimally support 3-Phase AC Type 2 chargers with power output of 7kW per charging point ... of which at least 1% must be installed with EV charging points"
- **Checked:** Read at source, corrected: the first draft said this was a Government Land Sales template. At source it is Appendix 1-4 for the CBDI and SDI schemes (figures right, scope wrong). The draft's URL returns 404.
- **Status:** In use
- **App check:** Advice only.
- **Caution:** The appendix sits on URA's content server; the current schemes run 7 Feb 2025 to 6 Feb 2030 under circular URA/PB/2025/02-CUDG (https://www.ura.gov.sg/guidelines/circulars/dc25-02/), which does not link this appendix directly.
- **Owner note:**

### Telecom rooms and risers

#### ELE-19 · COPIF spaces are required

- **Rule:** Provide space and facilities for telecom licensees: MDF room, telecom equipment room (TER, residential), mobile installation space (MIS), telecom risers, and lead-in and underground pipes. The COPIF Guidelines 2018 give details.
- **Applies to:** All buildings. COPIF 2018 is still the current edition on IMDA's page.
- **Source:** IMDA, Code of Practice for Info-communication Facilities in Buildings (COPIF 2018), page · https://www.imda.gov.sg/regulations-and-licensing-listing/code-of-practice-for-info-communication-facilities-in-buildings ; COPIF 2018 text (contents, chapters 7 to 9) · https://www.imda.gov.sg/assets/daaa4d99-1b77-4c81-bda2-2073828fc02b.pdf
- **Quote:** "COPIF 2018 and COPIF Guidelines are effective as of 15 December 2018"
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

#### ELE-20 · Telecom risers

- **Rule:** Provide telecom risers in every residential multi-storey building, in every non-residential building in developments over 2,000 m2 usable floor area, and in every non-residential multi-storey building in developments up to 2,000 m2. In non-residential developments over 2,000 m2, run 2-way air-blown fibre microducts (5/3.5 mm) from the riser to each unit. Chapter 13 of COPIF gives riser details.
- **Applies to:** Residential multi-storey buildings; all non-residential buildings in developments over 2,000 m2; non-residential multi-storey buildings in developments up to 2,000 m2.
- **Source:** COPIF 2018, cl 8.5.1, page 65; cl 9.4.1, page 76; cl 7.6.1, page 51; cl 8.7.2, page 67 · https://www.imda.gov.sg/assets/daaa4d99-1b77-4c81-bda2-2073828fc02b.pdf
- **Quote:** "Telecommunication risers shall be provided in every non-residential building in the relevant development."; "every non-residential multi-storey building".
- **Checked:** Read at source, corrected: the first draft said "every non-residential multi-storey building". At source, developments over 2,000 m2 need risers in every non-residential building, multi-storey or not; residential multi-storey buildings need them too.
- **Status:** In use
- **App check:** Every building that needs risers has a "telecom riser" on each floor, stacked in plan.
- **Owner note:**

#### ELE-21 · Telecom riser minimum size

- **Rule:** Size each telecom riser to at least the clear width x depth and door width below. Door height is at least 2.1 m in all cases.

| Building | Basis | Minimum riser (width x depth) | Door width |
|---|---|---|---|
| Residential multi-storey | up to 30 units served by the riser | 600 x 450 mm | 500 mm |
| Residential multi-storey | more than 30 units served | 800 x 600 mm | 600 mm |
| Non-residential, development over 2,000 m2 | building usable floor area up to 75,000 m2 | 1100 x 800 mm | 900 mm |
| Non-residential, development over 2,000 m2 | over 75,000 m2 | 1600 x 800 mm | double leaf, 1400 mm total |
| Non-residential, development up to 2,000 m2 | any | 600 x 450 mm | 500 mm |

- **Applies to:** Buildings that need risers (ELE-20).
- **Source:** COPIF 2018, Table 7.6.4 and 7.6.5, page 51; Table 8.5.4 and 8.5.5, page 66; cl 9.4.4 and 9.4.5, page 76 · https://www.imda.gov.sg/assets/daaa4d99-1b77-4c81-bda2-2073828fc02b.pdf
- **Quote:** "≤ 30 ... 600 mm (width) x 450 mm (depth)"; "1100 mm (width) x 800 mm (depth)", "> 75 ... 1600 mm (width) x 800 mm (depth)"; "at least 600mm (width) x 450mm (depth)"
- **Checked:** Read at source, corrected: the first draft said only 600 x 450 or 800 x 600 mm and did not know which applied. At source, those two sizes are residential (by units served) and small non-residential. Larger non-residential buildings need 1100 x 800 or 1600 x 800 mm.
- **Status:** In use
- **App check:** Riser clear internal size meets the table for its building type and load.
- **Caution:** IMDA's 2026 consultation (para 34) proposes keeping the 600 x 450 mm riser for small single-user non-residential developments. See ELE-26.
- **Owner note:**

#### ELE-34 · Telecom riser layout

- **Rule:** Each riser serves a radius of at most 40 m, is labelled "Telecom Riser" and numbered, runs in a direct vertical line through the building, and has a lockable door opening fully outwards, at least 2.1 m high.
- **Applies to:** Buildings that need risers (ELE-20).
- **Source:** COPIF 2018, cl 7.6.2, 7.6.3, 7.6.5, 7.6.6, page 51; same in 8.5.2 to 8.5.6 and 9.4.2 to 9.4.6 · https://www.imda.gov.sg/assets/daaa4d99-1b77-4c81-bda2-2073828fc02b.pdf
- **Quote:** "The serving radius of each telecommunication riser shall not exceed 40m"
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Risers stacked in plan on each floor, and every unit door is within 40 m of a riser.
- **Owner note:**

#### ELE-23 · Non-residential MDF room minimum size

- **Rule:** For non-residential developments of up to 2,000 m2 usable floor area, the MDF room is at least 3 m long x 2 m wide x 3.5 m high. Over 2,000 m2, the minimum total MDF floor area steps up with usable floor area as below, all at 3.5 m minimum height. Over 50,000 m2, provide 2 or more MDF rooms, each at least 12 m2, with the combined area meeting the table. Over 200,000 m2, consult IMDA.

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

- **Applies to:** Non-residential developments.
- **Source:** COPIF 2018, cl 9.2.3, page 74; Table 8.2.3 and cl 8.2.4, page 60; cl 8.1.2, page 59 · https://www.imda.gov.sg/assets/daaa4d99-1b77-4c81-bda2-2073828fc02b.pdf
- **Quote:** "The minimum dimensions of the main distribution frame room shall be 3m (length) by 2m (breadth) by 3.5m (height)."
- **Checked:** Read at source, corrected: the first draft said 3 x 2 x 3.5 m was the non-residential minimum, from a 2018 consultation draft. In the final COPIF 2018, that size applies only to developments up to 2,000 m2. Larger developments need 12 m2 or more.
- **Status:** In use
- **App check:** Non-residential MDF room is at least 3 x 2 x 3.5 m (up to 2,000 m2) or meets the table (over 2,000 m2), with 2 or more rooms of at least 12 m2 each over 50,000 m2.
- **Owner note:**

#### ELE-33 · Residential MDF room size by unit count

- **Rule:** Size the residential MDF room by total residential units in the development as below, at least 3.5 m high. At 6 m2 or less, the minimum width is 2 m; above 6 m2, length to width is between 1:1 and 2:1. Over 1,500 units, consult IMDA.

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

- **Applies to:** Residential developments.
- **Source:** COPIF 2018, Table 7.2.3 and cl 7.2.4, page 42; cl 7.1.2, page 41 · https://www.imda.gov.sg/assets/daaa4d99-1b77-4c81-bda2-2073828fc02b.pdf
- **Quote:** Table 7.2.3 and cl 7.2.4; no short quote was recorded at checking.
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Residential MDF room floor area meets the table band; aspect ratio between 1:1 and 2:1 above 6 m2.
- **Owner note:**

#### ELE-22 · Residential TER size grows with unit count

- **Rule:** Provide a telecom equipment room in every multi-storey residential building in a development of more than 10 units, unless that building already houses the MDF room. Size it by units in the building as below, at least 3.5 m high; at 6 m2 or less, the minimum width is 2 m.

| Units in the building | Minimum TER floor area |
|---|---|
| 11-30 | 4 m2 |
| 31-60 | 5 m2 |
| 61-120 | 6 m2 |
| 121-300 | 8 m2 |
| 301-600 | 10 m2 |

- **Applies to:** Multi-storey residential buildings in developments of more than 10 units, unless the building houses the MDF room.
- **Source:** COPIF 2018, cl 7.5.1, page 47; Table 7.5.3, page 48; cl 7.5.4, page 48 · https://www.imda.gov.sg/assets/daaa4d99-1b77-4c81-bda2-2073828fc02b.pdf
- **Quote:** "Where the floor area ... is 6m2 and below, the minimum width ... shall be 2m"
- **Checked:** Read at source, confirmed. The missing band limits are now filled in.
- **Status:** In use
- **App check:** Residential TER floor area meets the band for units in that building; height at least 3.5 m; width at least 2 m if 6 m2 or less.
- **Owner note:**

#### ELE-24 · MDF room on the 1st or 2nd storey

- **Rule:** With no basement or one basement, put the MDF room on the first or second storey. With more than one basement, it may instead go on the uppermost basement, but if it floods the owner bears the licensees' restoration and replacement costs and must relocate it to the first or second storey at the owner's cost. The same applies to the residential TER.
- **Applies to:** All developments with an MDF room or residential TER.
- **Source:** COPIF 2018, cl 7.2.2 (page 41), 8.2.2 (page 59), 9.2.2 (page 73), 7.5.2 (page 47 for the TER) · https://www.imda.gov.sg/assets/daaa4d99-1b77-4c81-bda2-2073828fc02b.pdf
- **Quote:** "there is no basement level or a single basement level, the main distribution frame room shall be located on the first or second storey"; "on the uppermost basement level provided that ..."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** MDF room (and TER) is on storey 1 or 2; if on a basement, the building has more than one basement and the room is on the uppermost one.
- **Owner note:**

#### ELE-25 · Second set of telecom infrastructure for vital services

- **Rule:** Unless IMDA exempts it, provide an additional set of telecom infrastructure at a different location: separate lead-in pipes or cable trays in separate MDF rooms, and separate cable distribution in separate risers. The second set need not match the first in size.
- **Applies to:** Developments with buildings used for vital services: hospitals; ports of entry (land, air, sea) including immigration checkpoints; police and fire stations; utilities plants; data centres (not those for a business's own use); key financial centres such as the Stock Exchange.
- **Source:** COPIF 2018, cl 1.4.4, page 8 · https://www.imda.gov.sg/assets/daaa4d99-1b77-4c81-bda2-2073828fc02b.pdf
- **Quote:** "the developer or owner shall, unless exempted by IMDA, provide the following additional set of infrastructure for resilience and diversity purposes"
- **Checked:** Read at source, confirmed. The missing "vital services" list is now found.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

#### ELE-26 · Pending change: small single-user non-residential

- **Rule:** IMDA proposes that single-user non-residential developments under 2,000 m2 usable floor area no longer need an MDF room, and that lead-in and underground pipes drop from 6 to 4; the 600 x 450 mm telecom riser would be kept. Tell the user; do not apply it.
- **Applies to:** Single-user non-residential developments under 2,000 m2 usable floor area. Inform the user only; do not apply.
- **Source:** IMDA, Public Consultation on the Review of the COPIF, 18 March 2026, paras 33 to 34, pages 11 to 12; para 46 · https://www.imda.gov.sg/-/media/imda/files/regulations-and-licensing/regulations/consultations/2026/public-consultation-on-the-review-of-the-copif/copif-consult-paper.pdf
- **Quote:** "remove the need for such small single-user non-residential developments to provide an MDF room, and to reduce the number of lead-in and underground pipes from 6 to 4. The telecommunication riser(s) of 600mm (width) x 450mm (depth) will be retained." Para 46: submissions "by 12 noon, 18 May 2026".
- **Checked:** Read at source, corrected: the first draft said the proposal removes "the MDF room and related space requirements". At source, only the MDF room goes; the riser stays and the pipes are reduced, not removed.
- **Status:** In use
- **App check:** Advice only.
- **Caution:** This is a proposal, not law. Comments closed 18 May 2026; IMDA's page still lists COPIF 2018 as current.
- **Owner note:**

#### ELE-35 · Telecommunication cables and power cables

- **Rule:** Keep telecommunication cables clear of power cables: 460 mm from single-core cables over 400 V, with no exception; 300 mm from multi-core cables over 400 V, less only where it cannot be had, and with a concrete slab between them under 150 mm; 50 mm from cables under 400 V, or 40 mm of non-combustible insulation between them. Trays alongside or across electrical cables follow the same figures for their whole length.
- **Applies to:** All buildings; for trays, paragraph 5.2(h)(i)(G) (non-residential) and 5.3(c)(ii)(G) (residential).
- **Source:** IMDA, Guidelines for Info-communication Facilities in Buildings, issued 28 November 2018, effective 15 December 2018, paragraph 2.2(b)(i) to (iii), page 3; paragraph 5.2(h)(i)(G), page 29; paragraph 5.3(c)(ii)(G), page 34 · https://www.imda.gov.sg/assets/2ad5d9f4-ef71-437e-8812-60ad7d141468.pdf
- **Quote:** "For single-core power cables (exceeding 400V), the minimum clearance shall be 460mm, no exception being permitted."
- **Checked:** Read at source, added. Read on 22 Dec 2026.
- **Status:** In use
- **App check:** The design review and the electrical layout measure from the data cable tray to the power trays, trunking, drops and risers, clear face to clear face, for the voltage and type of power cable the user types in the Services tool. With no voltage, or no type over 400 V, no figure is used and the review says so.
- **Caution:** The text does not say which figure applies at exactly 400 V: the app uses none there and lists it as a point for the engineer. The app measures between the trays, not the cables in them, and does not see insulation or a slab between them.
- **Owner note:**

#### ELE-36 · Telecommunication tray in a stack of trays

- **Rule:** Where trays for several services are stacked, the lowest carries telecommunication cables, with at least 100 mm between it and the next tray.
- **Applies to:** Stacked cable trays in all buildings.
- **Source:** IMDA, Guidelines for Info-communication Facilities in Buildings, issued 28 November 2018, effective 15 December 2018, paragraph 2.2(c), page 4 · https://www.imda.gov.sg/assets/2ad5d9f4-ef71-437e-8812-60ad7d141468.pdf
- **Quote:** "There shall also be a minimum of 100mm clearance between the cable tray assigned to carry telecommunication cables and the next cable tray(s)."
- **Checked:** Read at source, added. Read on 22 Dec 2026.
- **Status:** In use
- **App check:** The design review lists a data cable tray that runs along a power cable tray and is over it, or less than 100 mm below it. The electrical layout keeps the data tray lowest.
- **Caution:** The app reads a stack as trays that run along each other, one over the other. Where they only cross, it checks ELE-35 and not this rule.
- **Owner note:**

### Fire command centre

#### ELE-27 · When a Fire Command Centre is needed (floor area and occupants)

- **Rule:** Provide a one-way emergency voice communication system and a Fire Command Centre (FCC) in large buildings with accessible floor area over 5,000 m2 or total occupant load over 1,000 persons. Leave car parks, above or below ground, out of both figures. ELE-29 gives the other triggers.
- **Applies to:** Purpose Groups III (not primary schools, secondary schools or junior colleges), IV, V, VI, VII and VIII.
- **Source:** SCDF Fire Code 2023, Clause 8.2.1a, page updated 3 Sep 2026 · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-8-emergency-lighting-voice-communication-systems/clause-8.2-emergency-voice-communication-system-and-fire-command-centre-fcc
- **Quote:** "For all large buildings under PG III (not applicable to primary school, secondary school and junior colleges), IV, V, VI, VII and VIII with AFA greater than 5000m² or having a total occupant load exceeding 1000 persons. The calculation of AFA and occupant load shall exclude the aboveground or underground car park"
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** If any FCC trigger is met, a room tagged "FCC" exists.
- **Owner note:**

#### ELE-29 · Other Fire Command Centre triggers

- **Rule:** Besides ELE-27, a one-way emergency voice communication system and an FCC are required in all Purpose Group III to VIII buildings over 24 m habitable height, and in mixed-use buildings where the habitable height of the non-residential part exceeds 24 m. Separately, an FCC is required in any building that has a fire lift, an emergency voice communication system, or an engineered smoke control system. Hotels and healthcare buildings under 24 m, with accessible floor area up to 5,000 m2 and occupant load up to 1,000, need only an ordinary PA system and no FCC.
- **Applies to:** Purpose Groups III to VIII and mixed-use buildings as stated; the fire lift, voice communication and smoke control trigger applies to all buildings except Purpose Groups I and II (Purpose Group II with not more than two basement storeys used only for car parking).
- **Source:** SCDF Fire Code 2023, Clause 8.2.1b, 8.2.1c, 8.2.1d(1) (revised 2 Sep 2026), 8.2.4a · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-8-emergency-lighting-voice-communication-systems/clause-8.2-emergency-voice-communication-system-and-fire-command-centre-fcc
- **Quote:** "A FCC shall be provided in any building, with the exception of buildings under PG I and II ... which requires any of the following installations: (1) Fire lift. (2) Emergency voice communication system. (3) Engineered smoke control system."
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** If any FCC trigger is met, a room tagged "FCC" exists.
- **Owner note:**

#### ELE-28 · Fire Command Centre size and location

- **Rule:** The FCC holds all fire system terminals and panels plus a free working space of at least 6 m2, excluding equipment and furniture, with a minimum clear width of 2 m not obstructed by the door swing. Put it on the same level as the fire engine accessway or access road, with no more than 5 m travel between the nearest edges of the FCC door and the fire lift lobby door at the designated storey. Where there is no fire lift lobby, put it near the fire engine accessway or access road, with no more than 5 m travel from its door to the entrance of a protected stair serving all storeys. ACMV for the FCC needs secondary power and ductwork independent of the rest of the building.
- **Applies to:** Buildings that need an FCC (ELE-27, ELE-29).
- **Source:** SCDF Fire Code 2023, Clause 8.2.4c (size) and explanatory note, Clause 8.2.4d (location, revised 1 Mar 2023), Clause 8.2.4d(1)(b), Clause 8.2.4f (ACMV) · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-8-emergency-lighting-voice-communication-systems/clause-8.2-emergency-voice-communication-system-and-fire-command-centre-fcc
- **Quote:** "a free working space (unobstructed by door swing) of at least 6m2 and minimum clear width of 2m"; "The minimum net working space of 6m² shall exclude spaces for equipment and furniture."; "The travel distance between the nearest edges of the FCC door and entrance of one of the protected stairs serving all storeys of the development shall not exceed 5m."
- **Checked:** Read at source, corrected: the first draft said that without a fire lift lobby the FCC only needs to be "near the fire engine accessway or access road". At source it must also be within 5 m of a protected stair serving all storeys. The draft also missed that the 6 m2 excludes equipment and furniture.
- **Status:** In use
- **App check:** The room tagged "FCC" is on the fire engine access level, has clear working area at least 6 m2 and width at least 2 m outside the door swing and equipment, and its door is within 5 m travel of the fire lift lobby door (or of a protected stair entrance if there is no fire lift lobby).
- **Owner note:**

### Security-by-Design and security planning

#### SEC-01 · When Security-by-Design is mandatory

- **Rule:** A new development is automatically a Special Development, and needs Security-by-Design, when URA grants provisional or written permission for it on or after 1 January 2020, that permission authorises at least 100,000 m2 of floor area for commercial use, hotel use, or both together, and the site is in one of 12 Master Plan planning areas. Other buildings can still be designated individually by the Minister (SEC-02).
- **Applies to:** New developments in these planning areas: Changi, Downtown Core, Jurong East, Marina East, Marina South, Museum, Orchard, Rochor, Singapore River, Southern Islands, Straits View, Tanglin. Only commercial and hotel floor area counts; residential, industrial and other uses do not count towards the 100,000 m2. Floor area is as defined in rule 2 of the Planning (Development) Rules 2008: the gross area of all covered floor space, measured to the middle of the external walls (plus certain open commercial areas, approved balconies, private enclosed spaces and roof terraces, and strata areas).
- **Source:** Infrastructure Protection (Designation of Special Developments) Order 2018, S 819/2018, made 12 Dec 2018 under section 34(1)(b) of the Infrastructure Protection Act 2017, current version as at 11 Dec 2026 (amended by S 581/2022), paragraphs 2 and 3 · https://sso.agc.gov.sg/SL/IPA2017-S819-2018 (original version: https://sso.agc.gov.sg/SL/IPA2017-S819-2018?DocDate=20181217&ValidDate=20181217); Planning (Development) Rules 2008, rule 2 · https://sso.agc.gov.sg/SL/PA1998-S113-2008 ; also read: SPF, IPA Guide for Responsible Person (as at Sep 2025), paras 42 and 45, pages 14 to 15 · https://www.police.gov.sg/docs/spf/spf/archived/2021-10-29/cps/sdsi/guide_for-responsible_person.pdf
- **Quote:** "Every new development which satisfies the following conditions is designated as a special development under section 34(1)(b) of the Act: (a) a provisional permission or a written permission is granted under the Planning Act 1998 on or after 1 January 2020 for the development; (b) the provisional permission or the written permission authorises a floor area of at least 100,000 square metres in the development for either or both of the following uses: (i) commercial; (ii) hotel; (c) the development is to be constructed within an area described in the Master Plan as"; "(i) 'Changi'; (ii) 'Downtown Core'; (iii) 'Jurong East'; (iv) 'Marina East'; (v) 'Marina South'; (vi) 'Museum'; (vii) 'Orchard'; (viii) 'Rochor'; (ix) 'Singapore River'; (x) 'Southern Islands'; (xi) 'Straits View'; or (xii) 'Tanglin'." Paragraph 2: "'floor area' has the meaning given by rule 2 of the Planning (Development) Rules 2008 (G.N. No. S 113/2008); [S 581/2022 wef 01/08/2022]". Rule 2: "'floor area' means"; "(a) the gross area of all covered floor space (whether within or outside a building and whether or not enclosed) measured"; "(i) up to the middle of the external walls; and (ii) where there is a party wall, up to that part of the party wall that is part of the building". SPF Guide: size "(in terms of gross floor area)", "intended use (based on URA's approved use)" and "location (based on URA's Planning Areas)".
- **Checked:** Read at source, corrected: the first draft said 100,000 m2 applied to any development. The Order counts only commercial and hotel floor area and only in 12 planning areas. The 100,000 m2 figure and the 1 Jan 2020 date are right, and the trigger is the grant of provisional or written permission on or after 1 Jan 2020, as the draft said.
- **Status:** In use
- **App check:** If the project's planning permission (or expected permission) is dated on or after 1 Jan 2020, its approved commercial plus hotel floor area is 100,000 m2 or more, and the site is in one of the 12 planning areas, flag Security-by-Design (SEC-03) as required. Otherwise ask the user whether MHA has designated the project individually (SEC-02).
- **Caution:** The first pass's reading of the SPF Guide ("start/proposed to start construction on or after 1 January 2020") is not what the Order says, and the Order governs. The 2022 amendment (S 581/2022) changed only cross-references: the Planning Act citation became "Planning Act 1998" (w.e.f. 31 Dec 2021) and the floor area definition moved from rule 2(1) of the Planning (Development Charges) Rules to rule 2 of the Planning (Development) Rules 2008 (w.e.f. 1 Aug 2022). The original 17 Dec 2018 version was read and has the same figure, date, uses and areas.
- **Owner note:**

#### SEC-02 · The Minister can also designate other buildings

- **Rule:** Critical infrastructure that delivers essential services, and large and iconic developments, can be designated Special Developments or Special Infrastructures. Developments that do not meet the footfall criteria may still be designated if iconic, for example of symbolic significance to Singapore.
- **Applies to:** Any building the Minister designates. Ask the user.
- **Source:** SPF, "Special Developments and Special Infrastructures" · https://www.police.gov.sg/knowledge-hub/infrastructure-protection/special-developments-special-infrastructures ; SPF Guide for Responsible Person (Sep 2025), paras 44 and 47, page 15 · https://www.police.gov.sg/docs/spf/spf/archived/2021-10-29/cps/sdsi/guide_for-responsible_person.pdf
- **Quote:** "Critical infrastructures that deliver essential services"; "Large and iconic developments"
- **Checked:** Read at source, confirmed. The MHA page in the draft was not opened; mha.gov.sg is blocked.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

#### SEC-03 · Security-by-Design process and timing

- **Rule:** For a designated building, a Competent Person approved by the Commissioner of Infrastructure Protection prepares a Security Plan: a Threat, Vulnerability and Risk Assessment (TVRA), a Blast Effect Analysis (BEA) and Structural Resiliency Study (SRS), and a Security Protection Plan (SPP). Specified works may start only after the Commissioner approves the plan. Preparation and approval generally take about 9 to 12 months, in parallel with design; CPS takes about 15 working days for each round of submissions.
- **Applies to:** Designated Special Developments and Special Infrastructures (SEC-01, SEC-02).
- **Source:** SPF Guide for Responsible Person (Sep 2025), para 65 and para 66, page 19; para 49, page 16; Annexes C, D, E · https://www.police.gov.sg/docs/spf/spf/archived/2021-10-29/cps/sdsi/guide_for-responsible_person.pdf
- **Quote:** "generally the preparation and approval of Security Plan under the SBD process will take about 9 to 12 months to complete"; "about 15 working days to process each iteration"; approval "before specified works can be carried out"
- **Checked:** Read at source, confirmed. The 9 to 12 months is now from the primary source, not the law-firm note.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

#### SEC-04 · Security plans show these items on the drawings

- **Rule:** The Security Protection Plan drawings show the site layout with adjacent roads; the building footprint including perimeter line; vehicular, staff and public accesses; locations of critical assets and mass congregation areas; key facilities supporting security measures; staff and public car parks and loading bays; security control rooms; and restricted areas within the building.
- **Applies to:** Designated Special Developments and Special Infrastructures (SEC-01, SEC-02).
- **Source:** SPF Guide for Responsible Person (Sep 2025), Annex E para 3.2, page 57 · https://www.police.gov.sg/docs/spf/spf/archived/2021-10-29/cps/sdsi/guide_for-responsible_person.pdf
- **Quote:** "building footprint including perimeter line", "security control rooms", "restricted areas within building"
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

#### SEC-05 · Building security guidelines are a menu, not a mandate

- **Rule:** The Guidelines for Enhancing Building Security in Singapore (GEBSS) offer a menu of good security practices and do not assume maximum protection as a standard. They use layered protection: Deter, Detect, Delay, Deny and Response.
- **Applies to:** All buildings.
- **Source:** MHA, GEBSS, current copy on police.gov.sg, PDF page 6 and PDF page 26 · https://www.police.gov.sg/docs/spf/spf/archived/2021-10-29/cps/building-security/gebss.pdf
- **Quote:** "The GEBSS aims to provide a menu of good security practices"; "The layered protection concept involves five layers of measures: 'Deter, Detect, Delay, Deny, and Response.'"
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Caution:** The draft's "first issued 2010" was not seen; the current copy carries no edition date (it cites events up to March 2023). The bca.gov.sg copy was not opened; www.bca.gov.sg is blocked.
- **Owner note:**

#### SEC-06 · Three security zones

- **Rule:** Zone the building as unrestricted, controlled and restricted. Unrestricted: lobbies, reception, snack bars, public meeting rooms. Controlled: administrative offices, staff pantry, security offices, office working areas, loading docks. Restricted: limited to designated staff, with extra access control for particularly sensitive areas inside restricted zones.
- **Applies to:** All buildings.
- **Source:** SPF Guide for Responsible Person (Sep 2025), Annex E para 3.3.2, page 58 · https://www.police.gov.sg/docs/spf/spf/archived/2021-10-29/cps/sdsi/guide_for-responsible_person.pdf
- **Quote:** "the use of unrestricted zones, controlled zones, and restricted zones"
- **Checked:** Read at source, corrected: the first draft said there were four zones (public, controlled employee, restricted operational, critical asset). The source uses three, with sensitive areas as a sub-set of restricted.
- **Status:** In use
- **App check:** Every room carries one of three zones; a door between zones of different level carries an access control point.
- **Caution:** GEBSS itself has no zone list; it says only that separate zones "can limit exposure" (PDF page 26).
- **Owner note:**

### Vehicle threats, car parks and stand-off

#### SEC-08 · Stand-off distance is the main defence against vehicle bombs

- **Rule:** Stand-off distance is the single most important factor against vehicle-borne explosives. Site drop-off points, car parks and loading bays away from the building. There is no fixed distance.
- **Applies to:** All buildings.
- **Source:** GEBSS, PDF page 14 and PDF page 34 · https://www.police.gov.sg/docs/spf/spf/archived/2021-10-29/cps/building-security/gebss.pdf
- **Quote:** "Standoff distance is the single most important factor when mitigating the effects of a vehicle-borne IED"; "There is no ideal stand-off distance as it varies with the type of threat, construction method, and desired level of protection."
- **Checked:** Read at source, confirmed (now from the official copy, not Studocu).
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

#### SEC-07 · Keep public car parks out of the tower footprint

- **Rule:** Where possible, split underground car parks into public and private, with public car parks outside the main building's footprint. Site drop-off points, car parks and loading bays away from the building; if that is not possible, away from the footprint of the tower blocks. Where a large stand-off is not feasible, put mass congregation areas and critical assets away from the facade, towards the centre of the building.
- **Applies to:** All buildings.
- **Source:** GEBSS, PDF page 17 and PDF page 14 · https://www.police.gov.sg/docs/spf/spf/archived/2021-10-29/cps/building-security/gebss.pdf ; SPF Guide for Responsible Person (Sep 2025), annex para 2.2.2, page 35; para 3.4.2, page 37 · https://www.police.gov.sg/docs/spf/spf/archived/2021-10-29/cps/sdsi/guide_for-responsible_person.pdf
- **Quote:** "the public car parks placed outside the main building's footprint"; "If this is not possible, such facilities should be sited away from the footprint of the tower blocks."; "critical assets should be located away from the facade and towards the centre of the building"
- **Checked:** Read at source, corrected: the first draft said that where land prevents a large stand-off buffer, gantries or security gates should be used instead. That was not found. The source's fallback is to move mass congregation areas and critical assets inward.
- **Status:** In use
- **App check:** Public car park polygon does not overlap the tower footprint.
- **Owner note:**

#### SEC-09 · Car park and loading bay entries: anti-ram barrier plus control

- **Rule:** Car park ingress needs checkpoints, automated or staffed by trained security, and ingress and egress points need anti-ramming barriers. The loading bay entrance needs an anti-ramming barrier plus access control or security staff. Barrier guidance is based on ISO IWA 14. Cameras at vehicle entrances and exits should capture number plates.
- **Applies to:** All buildings with car parks or loading bays.
- **Source:** GEBSS, PDF pages 17, 19 and 35 · https://www.police.gov.sg/docs/spf/spf/archived/2021-10-29/cps/building-security/gebss.pdf ; SPF VSS Standard v2.0, cl 4.2.2, page 18 · https://www.police.gov.sg/docs/spf/spf/archived/2021-10-29/cps/building-security/vss-standard-for-buildings.pdf
- **Quote:** "The ingress and egress points should be equipped with anti-ramming vehicle barriers"; "The entrance to the loading/unloading bays should be designed with a vehicle anti-ramming barrier and access control or security personnel"; "The guidelines for VSBs are based on the ISO IWA 14"; cameras "should capture the number plates of the vehicles entering/exiting the car park and loading/unloading bay".
- **Checked:** Read at source, confirmed (sources adjusted). The camera part is from the SPF VSS Standard, not GEBSS.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

#### SEC-17 · Vehicle security barrier height and test standards

- **Rule:** Keep the anti-ramming perimeter line continuous around the site, with barriers at least 65 cm high. For designated developments, barriers must be crash tested to ISO 22343-1, IWA 14-1, ASTM F2656 or PAS 68 by an accredited centre.
- **Applies to:** All buildings; crash testing for designated developments.
- **Source:** GEBSS, PDF page 35 · https://www.police.gov.sg/docs/spf/spf/archived/2021-10-29/cps/building-security/gebss.pdf ; SPF Guide for Responsible Person (Sep 2025), Annex E table, page 61 · https://www.police.gov.sg/docs/spf/spf/archived/2021-10-29/cps/sdsi/guide_for-responsible_person.pdf
- **Quote:** "The minimum height of the VSBs should be 65 cm from the ground"; "proposed VSBs shall be crashed tested to ISO 22343-1, IWA 14-1 or ASTM F2656/F2656M or PAS 68"
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

#### SEC-10 · No parking lots against columns, load-bearing walls or the FCC

- **Rule:** Avoid parking lots next to columns or load-bearing walls, or adjoining critical areas such as the FCC or water tanks. If unavoidable, limit parking to screened vehicles. In all cases a physical barrier must keep a distance between the vulnerable element and the lots.
- **Applies to:** All buildings with car parks.
- **Source:** GEBSS, PDF page 17 · https://www.police.gov.sg/docs/spf/spf/archived/2021-10-29/cps/building-security/gebss.pdf
- **Quote:** "Car park lots next to columns or load-bearing walls or adjoining critical areas such as the Fire Control Centre (FCC), water tanks or other key areas should be avoided ... In all cases, physical barrier is required"
- **Checked:** Read at source, confirmed (now from the official copy).
- **Status:** In use
- **App check:** No parking lot is adjacent to a column, a load-bearing wall or the FCC without a barrier object between.
- **Owner note:**

### CCTV, entrances and security rooms

#### SEC-13 · Cameras cover all common areas and the perimeter

- **Rule:** Put cameras at strategic locations throughout the building and its perimeter. All general access areas (main entrance lobbies, street areas, pavements, car parks, loading bays, taxi stands and bus stops within the site) need comprehensive coverage at "Observation" level or better. Fenced sites need continuous coverage of the fence line.
- **Applies to:** All buildings.
- **Source:** SPF VSS Standard for Buildings v2.0, March 2022, Foreword, page III; cl 4.2.1, page 17 · https://www.police.gov.sg/docs/spf/spf/archived/2021-10-29/cps/building-security/vss-standard-for-buildings.pdf
- **Quote:** "Cameras at strategic locations throughout the building and its perimeter"; "should be equipped with sufficient cameras to provide a comprehensive coverage of the area"; "minimum image height of 'Observation' level"
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Each external public door, emergency exit and lobby lies inside at least one camera's field of view.
- **Owner note:**

#### SEC-11 · Entrances, exits and lobbies

- **Rule:** Entrances, exits and lobbies are the most vulnerable parts of a building. Every emergency exit door needs a detector linked to an alarm. Cameras should cover all external public access doors, emergency exits (both directions) and vehicle entrances; frontal views of people at main entrances should reach "Identification" level, and along passageways, walkways or MRT links, "Observation" level.
- **Applies to:** All buildings.
- **Source:** GEBSS, PDF pages 17 to 18 · https://www.police.gov.sg/docs/spf/spf/archived/2021-10-29/cps/building-security/gebss.pdf ; SPF VSS Standard v2.0, cl 4.2.2, page 18 · https://www.police.gov.sg/docs/spf/spf/archived/2021-10-29/cps/building-security/vss-standard-for-buildings.pdf
- **Quote:** "Entrance and exit points as well as lobbies are the most vulnerable areas in a building"; "Every emergency exit door must be equipped with a detector connected to an alarm system"; main entrances "should meet a minimum image height of 'Identification' level".
- **Checked:** Read at source, corrected: the first draft said GEBSS calls for CCTV and detectors at entrances and lobbies. GEBSS gives the "most vulnerable" statement and the exit-door detector; the camera coverage and image levels come from the SPF VSS Standard.
- **Status:** In use
- **App check:** Each external public door, emergency exit and lobby lies inside at least one camera's field of view.
- **Owner note:**

#### SEC-12 · CCTV image levels at lifts and checkpoints

- **Rule:** Where lifts or staircases are alternate entry points, cover the lift doors (frontal view), lift lobbies and staircases at "Observation" level. Cover checkpoints and counters where people are checked or registered at "Recognition" level. Image levels as a share of screen height:

| Image level | PAL | 1080p |
|---|---|---|
| Observe | 25% | 10% |
| Recognise | 50% | 20% |

- **Applies to:** Buildings with lifts or staircases that are alternate entry points, and with checkpoints or registration counters.
- **Source:** SPF VSS Standard for Buildings v2.0, March 2022, cl 4.2.3 and cl 4.2.4, page 18; Table 3, page 16 · https://www.police.gov.sg/docs/spf/spf/archived/2021-10-29/cps/building-security/vss-standard-for-buildings.pdf
- **Quote:** "monitored at a minimum image height of 'Observation' level"; "frontal view of people should meet a minimum image height of 'Recognition' level"; Table 3: Recognise 50 PAL / 20 at 1080p; Observe 25 / 10.
- **Checked:** Read at source, corrected: the first draft (from a 2018 Scribd copy) said lifts need "Enhanced Detection (20%R)". The current VSS Standard v2.0 (March 2022, superseding v1.0 of 2013) says "Observation" for lifts. "Recognition" at checkpoints is unchanged.
- **Status:** In use
- **App check:** Each lift lobby that is an alternate entry lies inside a camera field of view (image level cannot be checked without camera resolution and lens data).
- **Owner note:**

#### SEC-14 · Recording frame rate

- **Rule:** Record at a minimum of 6 frames per second indoors, and 12 frames per second outdoors for slow-moving traffic such as driveways.
- **Applies to:** All buildings with CCTV.
- **Source:** SPF VSS Standard v2.0, March 2022, cl 3.5.2, page 9 · https://www.police.gov.sg/docs/spf/spf/archived/2021-10-29/cps/building-security/vss-standard-for-buildings.pdf
- **Quote:** "all recordings should be made at a minimum of 6 frames per second (fps) (for indoor) or 12 fps (for outdoor monitoring of slow-moving traffic e.g. along driveway)"
- **Checked:** Read at source, confirmed. The figure is in the SPF VSS Standard itself, which applies to buildings generally, so the draft's scope worry is resolved.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

#### SEC-16 · CCTV resolution and retention

- **Rule:** Record at HD 1080p (1920 x 1080) or better. Provide enough storage for continuous 24-hour recording of all cameras, keeping one full set for the past 31 days or more, plus at least 20% reserve.
- **Applies to:** All buildings with CCTV.
- **Source:** SPF VSS Standard v2.0, cl 3.5.3 and 3.5.4, page 10 · https://www.police.gov.sg/docs/spf/spf/archived/2021-10-29/cps/building-security/vss-standard-for-buildings.pdf
- **Quote:** "the archival of one full set of recordings for the past 31 days or more"
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

#### SEC-15 · Security workstations may sit in the FCC; a staffed security room is not listed

- **Rule:** The FCC is dedicated to fire systems. Among the few other items allowed inside are a workstation or server rack for security card access and CCTV, a car park access control workstation, a BMS workstation, and a UPS with sealed batteries up to 750 Ah. A staffed security room is not listed.
- **Applies to:** Buildings with an FCC (ELE-27, ELE-29).
- **Source:** SCDF Fire Code 2023, Clause 8.2.4b · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-8-emergency-lighting-voice-communication-systems/clause-8.2-emergency-voice-communication-system-and-fire-command-centre-fcc
- **Quote:** "(3) Workstation/server rack for security card access & CCTV system for security monitoring."
- **Checked:** Read at source, added. This answers part of the draft's open question 10.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

## Not read

#### ELE-12 · Office lighting levels (maintained)

- **Rule:** Office lighting levels (maintained): 500 / 500 / 300 / 750 lux by task.
- **Applies to:** Offices.
- **Source:** SS 531, sold on the Singapore Standards shop · www.singaporestandardseshop.sg
- **Checked:** Not read: paid standard SS 531.
- **Status:** Not read
- **App check:** Advice only.
- **Caution:** The second pass did not change this. The shop is not on the list of reachable hosts and was not tried. No BCA, SP or EMA document opened in either pass reproduces the SS 531 lux table. The draft's sources were secondary. Green Mark ENRB 2017 (see ELE-13) names "SS 531 - 1 : 2006" as the reference, so that edition is at least the one Green Mark uses, but the lux table was not seen.
- **Owner note:**

## Questions to ask the user

1. What is the expected electrical load, or the building use and gross floor area so it can be estimated? (Over 280 kVA needs an SP substation, ELE-01; over 45 kVA non-domestic needs an EMA licence, ELE-06; the same 280 kVA is also an EV-charging trigger, ELE-16.) Is the site in the CBD, or does the building house critical infrastructure? (ELE-04.)
2. Is a backup generator wanted or required (fire systems, data, essential services)? Is the building sprinklered? (ELE-07, ELE-08.)
3. Residential or non-residential, single-user or multi-tenant, total usable floor area, and how many units per building and per riser? (COPIF rooms and risers, ELE-20 to ELE-26, ELE-33, ELE-34.)
4. How many basement levels, and is the site flood-prone? (MDF room and TER location, ELE-24.)
5. Does the building house vital services (hospital, port of entry, police or fire station, utility plant, third-party data centre, key financial centre)? (ELE-25.)
6. How many car and motorcycle lots, is this new build, a 50% GFA increase or a load increase above 280 kVA, and is it a URA CBDI or SDI scheme application? (ELE-16 to ELE-18.)
7. What is the Fire Code purpose group, accessible floor area excluding car parks, occupant load and habitable height, and will there be a fire lift or engineered smoke control? (FCC, ELE-27, ELE-29.)
8. When was (or will be) planning permission granted, how much of the approved floor area is commercial or hotel, and which URA planning area is the site in? Has MHA designated, or told you it may designate, the project as a Special Development? (SEC-01 to SEC-03.)
9. Will the car park be public, private or both, and where are drop-off and loading bays? (SEC-07 to SEC-10.)
10. Which areas are unrestricted, controlled and restricted, and which hold critical assets? (SEC-06.)
11. Is there a staffed security room? The Fire Code allows security CCTV and card-access workstations in the FCC, not a staffed security room. (SEC-15, ELE-28.)

## Library items

| Item | Typical size | Source |
|---|---|---|
| Telecom riser, residential (clear) | 600 x 450 mm (up to 30 units served) or 800 x 600 mm | COPIF 2018 Table 7.6.4 |
| Telecom riser, non-residential over 2,000 m2 | 1100 x 800 mm (up to 75,000 m2) or 1600 x 800 mm | COPIF 2018 Table 8.5.4 |
| Telecom riser, non-residential up to 2,000 m2 | 600 x 450 mm | COPIF 2018 cl 9.4.4 |
| MDF room, non-residential up to 2,000 m2 | 3.0 x 2.0 m, 3.5 m high | COPIF 2018 cl 9.2.3 |
| MDF room, non-residential over 2,000 m2 | 12 m2 and up by floor area, 3.5 m high | COPIF 2018 Table 8.2.3 |
| MDF room, residential | 4 to 56 m2 by unit band, 3.5 m high | COPIF 2018 Table 7.2.3 |
| TER, residential | 4, 5, 6, 8 or 10 m2 by unit band, 3.5 m high | COPIF 2018 Table 7.5.3 |
| Fire Command Centre working space | at least 6 m2 net of equipment, clear width at least 2 m, plus panels | Fire Code 2023 cl 8.2.4c |
| EV charger (smart AC) | 7.4 kW rating (power, not size) | LTA factsheet Nov 2022 |
| Vehicle security barrier | at least 65 cm high | GEBSS |
| SP substation, up to 1,000 kVA | switchroom 6.0 x 5.7 x 5.6 m; transformer room 4.0 x 4.5 x 3.6 m | SP handbook Nov 2026, Appendix 9 (SP's "guide") |
| SP substation, up to 2,000 kVA | switchroom 7.0 x 6.7 x 5.6 m; transformer room 6.7 x 4.5 x 3.6 m | SP handbook Nov 2026, Appendix 9 (SP's "guide") |
| SP 22 kV switchroom (22 kV intake) | 6.0 x 6.2 x 5.6 m (up to 4,250 kW) or 9.3 x 6.2 x 5.6 m (up to 12,750 kW) | SP handbook Nov 2026, Appendix 9 (SP's "guide") |
| Substation access driveway | at least 4.0 m wide, 4.5 m headroom, 40 t | SP handbook Nov 2026, Appendix 15 |
| CCTV camera | no size; image level as in SEC-11 to SEC-13 | SPF VSS Standard v2.0 |

## Gaps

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

## Sources read

| Document | Edition | Where |
|---|---|---|
| SP Group, "How to Apply For Electricity Connection" (calls SP's network owner "SPPA" and its operator "SPPG"; page numbers are the handbook's printed numbers) | Nov 2026 on its cover ("Procedures and requirements highlighted in this handbook are correct at the time of printing"), 139 PDF pages | https://www.spgroup.com.sg/dam/jcr%3A66289889-80d2-4559-a479-a804d5323f19/How%20to%20Apply%20for%20Electricity%20Connection.pdf |
| EMA, "Handbook for Application of Electrical Installation Licence" | January 2010 | https://www.ema.gov.sg/content/dam/corporate/resources/educational-materials/handbook/handbook-pdfs/english/EMA-Resources-Educational-Materials-Handbook-Application-Electrical-Installation-Licence.pdf |
| SCDF Fire Code 2023, Clause 5.2 (web page, no page numbers) | 2023 | https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-5-electrical-power-supplies/clause-5.2-primary-and-secondary-power-supplies |
| SCDF Fire Code 2023, Table 6.4A | revised 1 Mar 2023 | https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/related-tables-and-diagrams-of-chapter-6 |
| SCDF Fire Code 2023, Clause 8.1 | 2023 | https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-8-emergency-lighting-voice-communication-systems/clause-8.1-exit-lighting-and-exit-sign |
| SCDF Fire Code 2023, Clause 8.2 | page updated 3 Sep 2026 | https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-8-emergency-lighting-voice-communication-systems/clause-8.2-emergency-voice-communication-system-and-fire-command-centre-fcc |
| BCA Green Mark for Existing Non-Residential Buildings (ENRB) | 2017, updated 16 Jan 2020 | https://isomer-user-content.by.gov.sg/338/c92b6e3a-3788-4038-a1ba-f0ea3b054e4f/gm-enrb2017_simplified_11feb2020(latest)_to-upload557e2345571f4fa2829943b3ee3435d5.pdf |
| BCA Green Mark for Super Low Energy Buildings | R3, effective 1 Nov 2021 | https://isomer-user-content.by.gov.sg/338/c77287b4-5932-4ea6-9801-5c51e1e5182d/20210916_gm-sle_r307f8adcf2fad4e00b62c4c8dfc93ec15.pdf |
| BCA Approved Document (Acceptable Solutions) | Version 7.08, October 2025 (file name says v7-07) | https://isomer-user-content.by.gov.sg/338/9b829cff-5743-47b1-8fbf-b4c8f426d6df/approved-document-v7-07.pdf |
| BCA circular APPBCA-2018-09, "Adoption of new Singapore Standard SS 555:2018 – Code of Practice for Protection against Lightning" | 31 Oct 2018 | https://isomer-user-content.by.gov.sg/338/dc49fe48-52a0-408d-8a94-a3117d5ce610/circular-ss555-2018.pdf (linked from https://www1.bca.gov.sg/resources/circulars/) |
| BCA circular APPBCA-2021-09, Amendment No. 1 to SS 555 | 1 June 2021 | https://isomer-user-content.by.gov.sg/338/508d6c41-63f7-4dc5-b341-8bf76c9e9303/circular-amendment-1-ss555-cop-for-protection-against-lightning.pdf |
| BCA circular APPBCA-2025-14, "Submission of Lightning Protection System Plans" | 1 Sep 2025 | https://isomer-user-content.by.gov.sg/338/95c59b3e-c98b-44aa-904b-e5669f2eb453/circular-on-submission-of-lightning-protection-system-plans.pdf |
| LTA, "Transitioning to EVs" | last updated 17 Sep 2026 | https://www.lta.gov.sg/content/ltagov/en/industry_innovations/technologies/electric_vehicles/transitioning_to_evs.html |
| OneMotoring, "Minimum EV Charging Provisions" | current page | https://onemotoring.lta.gov.sg/content/onemotoring/home/owning/electric-vehicle-charging/minimum-ev-charging-provisions.html |
| LTA factsheet, commencement of the EV Charging Act 2022 | 8 Dec 2023 | https://www.lta.gov.sg/content/ltagov/en/newsroom/2023/12/news-releases/commencement_of_EVCA22.html |
| LTA factsheet, Introduction of EV Charging Bill | Nov 2022 | https://www.lta.gov.sg/content/ltagov/en/newsroom/2022/11/news-releases/introduction_of_EV_charging_bill.html |
| URA, Appendix 1-4 "Electric Vehicles (EVs) Charging Infrastructure Provision" | file dated Feb 2025 | https://isomer-user-content.by.gov.sg/467/0f4b9cb2-cb59-41ef-af7d-0a22d22faa5d/5%20EV%20Charging.pdf |
| URA circular URA/PB/2025/02-CUDG (CBDI and SDI schemes, 7 Feb 2025 to 6 Feb 2030) | 2025 | https://www.ura.gov.sg/guidelines/circulars/dc25-02/ |
| IMDA, COPIF page | COPIF 2018, effective 15 Dec 2018 | https://www.imda.gov.sg/regulations-and-licensing-listing/code-of-practice-for-info-communication-facilities-in-buildings |
| IMDA, Code of Practice for Info-communication Facilities in Buildings (COPIF) | 2018 | https://www.imda.gov.sg/assets/daaa4d99-1b77-4c81-bda2-2073828fc02b.pdf |
| IMDA, Public Consultation on the Review of the COPIF | 18 March 2026 | https://www.imda.gov.sg/-/media/imda/files/regulations-and-licensing/regulations/consultations/2026/public-consultation-on-the-review-of-the-copif/copif-consult-paper.pdf |
| Infrastructure Protection (Designation of Special Developments) Order 2018, S 819/2018 | current version as at 11 Dec 2026 (amended by S 581/2022); original 17 Dec 2018 version also read | https://sso.agc.gov.sg/SL/IPA2017-S819-2018 ; https://sso.agc.gov.sg/SL/IPA2017-S819-2018?DocDate=20181217&ValidDate=20181217 |
| Planning (Development) Rules 2008, rule 2 | current | https://sso.agc.gov.sg/SL/PA1998-S113-2008 |
| SPF, IPA Guide for Responsible Person | as at Sep 2025 | https://www.police.gov.sg/docs/spf/spf/archived/2021-10-29/cps/sdsi/guide_for-responsible_person.pdf |
| SPF, "Special Developments and Special Infrastructures" | current page | https://www.police.gov.sg/knowledge-hub/infrastructure-protection/special-developments-special-infrastructures |
| MHA, Guidelines for Enhancing Building Security in Singapore (GEBSS) | current copy, no edition date (cites events up to March 2023) | https://www.police.gov.sg/docs/spf/spf/archived/2021-10-29/cps/building-security/gebss.pdf |
| SPF VSS Standard for Buildings | v2.0, March 2022 (supersedes v1.0 of 2013) | https://www.police.gov.sg/docs/spf/spf/archived/2021-10-29/cps/building-security/vss-standard-for-buildings.pdf |
| SPF, "Guidelines on Forced Entry Protection" | June 2026 | https://www.police.gov.sg/-/media/SPF/Knowledge-Hub/Infrastructure-Protection/Guidelines-on-Forced-Entry-Protection.pdf |
| IMDA, Guidelines for Info-communication Facilities in Buildings (COPIF Guidelines) | issued 28 Nov 2018, effective 15 Dec 2018 | https://www.imda.gov.sg/assets/2ad5d9f4-ef71-437e-8812-60ad7d141468.pdf |

## Change log

- 11 Dec 2026 · Drafted from public sources, checked at source in two passes, approved for use by the owner.
- 22 Dec 2026 · ELE-35 (was REV-P4) and ELE-36 (was REV-P3) added from docs/proposals/review.md, approved by the owner on 22 Dec 2026. The wording of the rules is as approved.
- 27 Dec 2026 · ELE-37 and ELE-38 added (exit signs over doors and along the way out), approved by the owner for use; read by an AI, not by a professional. Drafts FIR-22 and FIR-23 in docs/rules-drafts/fire.md.
