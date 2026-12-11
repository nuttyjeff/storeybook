# Electrical and security specialist: Singapore rules (verified against source)

Scope: electrical rooms, lighting, emergency lighting, lightning protection, EV charging, telecom rooms and risers, building security and CCTV, at concept and schematic level.
Status: DRAFT for owner approval. Checked at source on 11 Dec 2026 (first pass), and a second pass on 11 Dec 2026 for the rules then marked NOT FOUND, once SP Group, EMA, Statutes Online and BCA hosts were reachable. Nothing here goes into the app until the owner approves it rule by rule.
Source draft: docs/rules-drafts/electrical-security.md (every rule was "search snippet only").

## Summary

| Status | Count | Ids |
|---|---|---|
| CONFIRMED | 25 | ELE-01, 02, 03, 05, 06, 07, 09, 10, 11, 14, 16, 19, 22, 24, 25, 27; SEC-02, 03, 04, 05, 08, 09, 10, 13, 14 |
| CORRECTED | 16 | ELE-04, 08, 13, 15, 17, 18, 20, 21, 23, 26, 28; SEC-01, 06, 07, 11, 12 |
| NOT FOUND | 1 | ELE-12 |
| NEW (read at source) | 9 | ELE-29 to ELE-34; SEC-15 to SEC-17 |

All 42 draft rules were checked. None is left unchecked. Second pass: of the 9 rules that were NOT FOUND, 5 are now CONFIRMED (ELE-01, 02, 03, 05, 06), 3 are CORRECTED (ELE-04, ELE-15, SEC-01) and 1 is still NOT FOUND (ELE-12, paid standard).

The three claims the owner flagged:
- **Security-by-Design threshold (SEC-01): CORRECTED (scope).** The Infrastructure Protection (Designation of Special Developments) Order 2018, read on Statutes Online, confirms 100,000 m2 and 1 Jan 2020, but only for floor area authorised for commercial or hotel use, in one of 12 named planning areas, and triggered by the grant of provisional or written planning permission on or after 1 Jan 2020 (not the start of construction). The 2022 amendment (S 581/2022) only updated legal cross-references; the figure, date and areas are unchanged.
- **Escape-route emergency lighting 0.5 lux for 1 hour (ELE-10): CONFIRMED** in SCDF's own Fire Code 2023 explanatory note to Clause 8.1.1b. The SS 563 text itself was not read (Singapore Standards shop blocked).
- **LTA EV charging (ELE-16, ELE-17): 1.3 kVA per lot and 20% active are CONFIRMED.** But the draft's example was wrong: 7.4 kW chargers at about 1 in 5 lots is what the passive capacity supports. The active provision is about 1 in 25 lots.

## How to read the labels

- **Status.** CONFIRMED: the figure was read in the primary document. CORRECTED: the primary document says something different; the old figure is noted. NOT FOUND: the document could not be reached, or it was opened and the rule is not there. NEW: a rule not in the draft, read at source while checking.
- **Citation.** Document, edition or date, clause or table, page where the source is a PDF, URL, and a short quote.
- Pages for PDFs are the printed page numbers unless "PDF page" is stated. Fire Code 2023 is a web page, so there are no page numbers; the clause is given.

## Rules

### Electrical supply and rooms

SP handbook used for ELE-01 to ELE-05: SP Group, "How to Apply For Electricity Connection", edition dated Nov 2026 on its cover ("Procedures and requirements highlighted in this handbook are correct at the time of printing"), 139 PDF pages. https://www.spgroup.com.sg/dam/jcr%3A66289889-80d2-4559-a479-a804d5323f19/How%20to%20Apply%20for%20Electricity%20Connection.pdf . Page numbers below are the handbook's printed page numbers. The handbook calls SP's network owner "SPPA" and its operator "SPPG".

**ELE-01. Substation needed above 280 kVA.** If the development's load exceeds 280 kVA (400 A), the owner must provide a substation for SP to install its equipment. At or below 280 kVA, a direct low-tension connection is available, but only if SP's local network has capacity; if not, a substation is needed anyway.
- Status: **CONFIRMED.**
- Source: SP handbook (Nov 2026), para 1.4.2, page 3: "For a larger load requirement exceeding 280kVA (400A), the customer has to provide a substation for SPPA to install necessary equipment to cater for the load." Para 1.4.1, page 3: direct service connection "is available for a small load requirement not exceeding 280kVA (400A). However, the provision of a direct service connection is dependent on the available network capacity in the vicinity. If there is insufficient capacity, the customer is required to provide a substation for the connection." URL above.
- Related: LTA uses the same 280 kVA figure as a trigger for EV charging (ELE-16).

**ELE-02. Owner builds the substation and agrees the site with SP first.** Where a substation is needed, the customer provides the site and builds the substation at its own cost. Before building it, the customer's Licensed Electrical Worker (LEW) submits the substation site and layout plans to SP for vetting; SP returns endorsed plans. The customer may choose a dedicated or non-dedicated substation (non-dedicated is assumed unless stated at application). SP's supply agreement follows endorsement of the substation plans.
- Status: **CONFIRMED.**
- Source: SP handbook (Nov 2026), para 2.9.1, page 10: "a site must be provided and a substation constructed by the customer at its own cost." Para 2.9.2, page 10 (dedicated or non-dedicated). Appendix 10, page 57: "Before construction of the substation, the LEW shall submit to SPPG plans showing all relevant information for vetting ... Upon approval, one set of endorsed plans shall be returned to LEW." Para 2.5.2, page 8: "If a substation is required, a letter stipulating the requirements will be forwarded to the customer", with the agreement offered "after the substation plans are endorsed". URL as above.

**ELE-03. Substation needs vehicle access from the main road.** Site the substation inconspicuously, away from the main entrance and major public roads, but with continuous, unobstructed vehicle access to it and its lead-in pipes at all times, and 24/7 access for SP staff and vehicles. The plans must show the vehicle access from the main road. Driveway: at least 4.0 m wide, paved (grasscrete not accepted), able to carry 40-tonne laden vehicles for 22 kV and 6.6 kV substations, 4.5 m clear headroom along the whole route, 5.5 m headroom at the delivery area in front of a 1½-storey substation's switch room. No gradient steeper than 1:15 at the delivery area in front of the switch room. No parking lot may obstruct access. The substation must be on flood-free ground above PUB's minimum platform level.
- Status: **CONFIRMED** (with dimensions now from source).
- Source: SP handbook (Nov 2026), para 2.9.3, page 11: "The siting of the substation must ensure continuous and unobstructed vehicular access to the substation and the associated lead-in pipes at all times"; para 2.9.4, page 11 ("full and unrestricted access ... at all times"). Appendix 14 (Checklist for Substation Building Plan Submission), item 7, page 73: "Proper vehicular access to the substation from main road coloured." Appendix 15 ("Substation Salient Layout Requirements to be Incorporated in the Architectural Plans"), page 74: "to be of minimum 4.0m wide on 'flat' ground. A gradient greater than 1:15 is not acceptable at equipment delivery area in front of the switch room"; "To withstand heavy vehicles with laden load of 40 tonnes for all 22kV & 6.6KV substations"; "4.5m minimum clear to be maintained throughout the entire route"; "Proposed substation to be located on flood-free area and above the Minimum Platform Level (MPL) as specified by PUB." URL as above.

**ELE-04. Consumer LV switchroom next to the SP substation, same level.** This is mandatory only for new customers in the Central Business District (from 1 Oct 2020) that take supply through their own intake substation and LT switchroom, and for buildings housing critical infrastructure. For them, so SP can bring in a 1 MVA mobile generator during a local outage: the consumer LT switchroom is on the same level as, and next to, the SP substation; a 4 m wide access road with 4.5 m headroom and 13 m turning radius, able to carry 35 tonnes; and a parking space of at least 14 m x 3.7 m x 4.5 m high within 20 m of the switchroom, at no more than 1:15 gradient. Other customers may opt in. For everyone else, siting the switchroom elsewhere is allowed, but if it does not abut SP's switchroom or is on a different level from the substation, the customer must supply, install and maintain the service cable.
- Status: **CORRECTED** (scope). The draft stated it as a general rule. At source it is mandatory only for CBD and critical-infrastructure customers, as a condition of SP's interim mobile-generator supply; for others it decides who supplies the service cable.
- Source: SP handbook (Nov 2026), para 5.1.4.2, page 30: "With effect from 1 October 2020, it is mandatory for new Customers in the Central Business District ('CBD') area receiving electricity supply from SPPG's electric distribution substation via customer's electrical in-take substation and operating consumer's Low Tension ('LT') electrical switch-room, or buildings housing critical infrastructures (physical and/or info-comm), to agree to and comply with this paragraph 5.1.4." Para 5.1.4.4(a), page 30: "Consumer LT switchroom shall be located at the same level as and adjacent to SPPA substation." 5.1.4.4(b) and (c), page 30; 5.1.4.4(d), page 31. Para 2.10.1, page 11: "if the customer's switchroom is not abutting to SPPA's switchroom or at different level to the substation building ... the customer shall supply, install and maintain the service cable." URL as above.

**ELE-05. Substation room size depends on load and SP drawing type.** SP gives these as a guide; the type is fixed by SP for each application. Room sizes, length x width x height (m):

| Load requirement | Primary distribution voltage | Room size (L x W x H, m) |
|---|---|---|
| Up to 1,000 kVA at 400/230 V | 22 kV | Switchroom 6.0 x 5.7 x 5.6; transformer room 4.0 x 4.5 x 3.6 |
| Up to 2,000 kVA at 400/230 V | 22 kV | Switchroom 7.0 x 6.7 x 5.6; transformer room 6.7 x 4.5 x 3.6 |
| Up to 4,250 kW at 22 kV | 22 kV | Switchroom 6.0 x 6.2 x 5.6 |
| Up to 12,750 kW at 22 kV | 22 kV | Switchroom 9.3 x 6.2 x 5.6 |

Also from SP's layout requirements: switch room and transformer room clear headroom at least 3.1 m with no free-standing column; switch room floor loading 1,600 kg/m2; switch room door 2.9 m high x 1.8 m wide; transformer room door 2.7 m x 2.7 m per transformer; each transformer plinth 6 tonnes dead load; cable chamber below the switch room with at least 2 m floor-to-floor. The substation may form part of the main building if layout and access suit.
- Status: **CONFIRMED** (sizes now from SP's own handbook; earlier sizes from Scribd and mirror copies were not used and are replaced by these).
- Source: SP handbook (Nov 2026), Appendix 9 "Types and Layout of Substation", page 56: "The type of substation required will depend on the customer's load requirement"; "As a guide, the types of substations applicable for the various load requirements are as follows"; "Subject to the layout and access being suitable, the customer may incorporate the substation as part of his main building." Appendix 15, page 75: "Clear Headroom of minimum 3.1m is to be complied with. No free column is allowed within the switch room"; "Switch room floor to withstand a loading of 1,600kg/m2"; floor-to-floor "(switch room to chamber) height difference is to be at least 2m". Appendix 15, page 76: switch room door "(2.9mH X 1.8mW)"; transformer room "Clear headroom of 3.1m minimum"; door "(2.7mH x 2.7mW)"; "Each plinth to be designed to withstand a dead load of 6 tonnes." URL as above.
- Note: Appendix 9 gives switchroom height 5.6 m; Appendix 15 gives clear headroom at least 3.1 m. The handbook does not say how the two relate (for example whether 5.6 m includes the cable chamber); ask the user's electrical engineer.

**ELE-06. Licence needed above 45 kVA (non-domestic).** An EMA electrical installation licence is needed to use or operate: any installation in a hazardous trade (any load); any non-domestic installation with approved load over 45 kVA (equal to 63 A three-phase at 400 V); and any non-domestic supply installation regardless of load. Installations used only for domestic purposes are exempt.
- Status: **CONFIRMED.**
- Source: EMA, "Handbook for Application of Electrical Installation Licence", January 2010 (the copy on EMA's site), para 5.1, page 4: "No person shall use or operate the following types of electrical installations unless he possesses an electrical installation licence granted by EMA: a. All electrical installations used in hazardous trades; b. All non-domestic electrical installations with approved load exceeding 45kVA; or c. All supply installations for non-domestic purposes regardless of their approved load." Footnote 4: "45kVA is equivalent to 63A three-phase at 400 volts." Para 5.2: domestic installations exempt. https://www.ema.gov.sg/content/dam/corporate/resources/educational-materials/handbook/handbook-pdfs/english/EMA-Resources-Educational-Materials-Handbook-Application-Electrical-Installation-Licence.pdf
- Note: the handbook is dated January 2010. It is the copy EMA links today, but its fees and procedures may be dated; the 45 kVA threshold matches SP's handbook heading "Domestic Premises and Load Requirement not exceeding 45kVA" (SP handbook para 1.5, page 3).

**ELE-07. Emergency generator and fire-resistant cables.** Where an emergency generator is the secondary power source, it must comply with SS 535. Power cables to equipment that must run during a fire must be fire resistant to SS 299. The mechanical ventilation that supplies air to an emergency generator (or engine-driven fire pump) must have a secondary power supply.
- Status: **CONFIRMED.**
- Source: SCDF Fire Code 2023, Clause 5.2.4a ("Where emergency generators are provided as a secondary source of supply, they shall comply with SS 535"), Clause 5.2.2 ("The fire resistant cables shall comply with SS 299"), Clause 5.2.1h ("A secondary source of power supply shall be provided for the mechanical ventilation system which is installed to provide air for the operation of ... emergency generator"). https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-5-electrical-power-supplies/clause-5.2-primary-and-secondary-power-supplies

**ELE-08. Fire separation of generator, switch and other plant rooms.** Minimum compartmentation and door ratings:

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

"B" means not less than the fire resistance of the elements of structure of the building.
- Status: **CORRECTED.** The draft said generator rooms are 2 hours and switch rooms are "2 hours or a lower rating". At source: generator room is 2 hr only in a non-sprinklered building and 1 hr in a sprinklered one; switch rooms take rating "B", tied to the building's elements of structure, not a fixed figure.
- Source: SCDF Fire Code 2023, Table 6.4A "Compartmentation requirements for special purpose rooms in buildings" (revised 1 Mar 2023). Quote: "B - compartmentation and door rating of the special purpose room shall not be less than the fire resistance of the elements of structure". https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/related-tables-and-diagrams-of-chapter-6

### Lighting

**ELE-09. Emergency lighting on escape routes.** Exits of all buildings except Purpose Group I need artificial exit lighting. The Fire Code does not set the figures itself: minimum illuminance and luminaire spacing follow SS 563 (Clause 8.1.1b), and the duration of the secondary power supply follows SS 563 (Clause 8.1.5b).
- Status: **CONFIRMED.**
- Source: SCDF Fire Code 2023, Clause 8.1.1a ("Exits of all buildings, except for PG I, shall be provided with artificial lighting"), 8.1.1b ("The minimum illuminance ... and the spacing for luminaires shall be in accordance with the requirements in SS 563"), 8.1.5b ("Duration of the secondary source of power supply shall comply with the requirements in SS 563"). https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-8-emergency-lighting-voice-communication-systems/clause-8.1-exit-lighting-and-exit-sign

**ELE-10. Escape-route emergency lighting: 0.5 lux for 1 hour.** Horizontal illuminance on the centre line of any escape route is at least 0.5 lux at floor level, for at least 1 hour. The same 0.5 lux for 1 hour applies to corridors and lobbies, including smoke-stop and common lobbies.
- Status: **CONFIRMED** (in SCDF's own explanatory notes; SS 563 itself not read).
- Source: SCDF Fire Code 2023, explanatory note to Clause 8.1.1b: "SS.563 requires that horizontal illuminance in the centre line of any escape route shall not be less than 0.5 lux, measured at the floor, for minimum duration of 1 hour." Explanatory note to Clause 8.1.2: "Corridors and lobbies ... are required to have min. 0.5 lux, measured at the floor, for minimum duration of 1 hour". Also Clause 8.1.5 note 2: "capable of maintaining a supply of at least 1 hour". URL as ELE-09.
- Note: the SS 563 edition is not named on the page. The SS 563 text is on the Singapore Standards shop (blocked).

**ELE-11. Exit and directional signs follow SS 563.** The legends, dimensions, design and installation of electrically powered exit and directional signs shall comply with SS 563. Graphic or text format is allowed.
- Status: **CONFIRMED.**
- Source: SCDF Fire Code 2023, Clause 8.1.7e(1): "The legends, dimensions, design and/ or installation of electrically-powered exit and directional signs shall comply with SS 563. Either graphic or text format can be used". URL as ELE-09. (The circular in the draft was not opened; the clause was read in the current Fire Code instead.)

**ELE-12. Office lighting levels (maintained).** 500 / 500 / 300 / 750 lux by task.
- Status: **NOT FOUND** (paid standard; second pass did not change this). The figures come from SS 531, which is sold on the Singapore Standards shop (www.singaporestandardseshop.sg, not on the list of reachable hosts, not tried). No BCA, SP or EMA document opened in either pass reproduces the SS 531 lux table. The draft's sources were secondary. Green Mark ENRB 2017 (see ELE-13) names "SS 531 - 1 : 2006" as the reference, so that edition is at least the one Green Mark uses, but the lux table was not seen.

**ELE-13. Green Mark points to SS 531 for lighting levels.** Green Mark for Existing Non-Residential Buildings 2017 checks that measured indoor lighting levels meet the recommended average lux in SS 531:2006 Part 1 (or CP 38:1999), over at least 90% of occupied areas. It uses SS 531 Clause 5 for minimum colour rendering index. Lighting power is scored against the baseline in its own Annex A.
- Status: **CORRECTED.** The draft said Green Mark uses SS 531 for glare rating and SS 530 for lighting power density. At source, this document uses SS 531 for lux levels and colour rendering (CRI), not glare, and its own Annex A for the power baseline. SS 530 was not seen in it.
- Source: BCA Green Mark ENRB 2017 (updated 16 Jan 2020), section 4.5 Lighting Quality, page 19: "The measured indoor lighting levels should comply with the recommended illuminance (average lux level) stated in SS 531 : 2006"; "Extent of coverage: at least 90% of the occupied areas". Section 2.4: "Please refer to Annex A for the baseline of lighting power budget." https://isomer-user-content.by.gov.sg/338/c92b6e3a-3788-4038-a1ba-f0ea3b054e4f/gm-enrb2017_simplified_11feb2020(latest)_to-upload557e2345571f4fa2829943b3ee3435d5.pdf
- Note: this is the existing-buildings scheme from 2017. The current Green Mark 2021 for new buildings was not checked.

### Lightning protection

**ELE-14. Lightning protection to SS 555, at least Class III.** A lightning protection system is deemed to comply with the Building Control Regulations (Fifth Schedule, Section L) if it is designed and installed to SS 555 Parts 1, 2 and 3, and is at least Class III. Plans for building works submitted on or after 1 Dec 2021 must meet SS 555:2018 Amendment No. 1.
- Status: **CONFIRMED.** The draft's line about a Certificate of Supervision (CSC03) was not seen in either document and has been removed.
- Source: BCA Approved Document (Acceptable Solutions), Version 7.08, October 2025, paragraph L.3.1, page 39 of 62: "(b) is of a minimum level of Class III lightning protection system as described under SS 555". https://isomer-user-content.by.gov.sg/338/9b829cff-5743-47b1-8fbf-b4c8f426d6df/approved-document-v7-07.pdf (file name says v7-07; the cover says Version 7.08). BCA circular APPBCA-2021-09, 1 June 2021, para 2: plans submitted "on or after 1 December 2021 must comply with the relevant requirements in Amendment No. 1". https://isomer-user-content.by.gov.sg/338/508d6c41-63f7-4dc5-b341-8bf76c9e9303/circular-amendment-1-ss555-cop-for-protection-against-lightning.pdf

**ELE-15. Side protection on tall buildings (45 m).** For a tall building, the lightning protection as-built elevation plans must show the air-termination system against flashes to the sides of the building down to a height of 45 m. SS 555:2018 Annex ZA (Singapore national deviations) adds clause 8.6, "Protection of corners and edges of flat roofs and parapet walls of tall buildings". The minimum Class III system corresponds to a 45 m rolling sphere radius. The design rule itself sits in SS 555 Part 3, which was not read.
- Status: **CORRECTED.** The draft said 48 m. BCA's circular gives 45 m. It appears as an item the PE(Electrical)'s plans must show, not as a stand-alone design clause; the design detail is in SS 555 (paid standard, not read).
- Source: BCA circular APPBCA-2018-09, 31 Oct 2018, "Adoption of new Singapore Standard SS 555:2018 – Code of Practice for Protection against Lightning", Appendix A item (3)(ii), page 4: "for tall building, air-termination system against flashes to the sides of building down to a height of 45m". Table 1, page 2: "8.6 Protection of corners and edges of flat roofs and parapet walls of tall buildings". Para 4, page 2: "a minimum level of Class III LPS (equivalent to a rolling sphere radius of 45m under the rolling sphere method of determining air termination positions) must be provided." Para 2, page 1: applies to building plans submitted on or after 1 May 2019. https://isomer-user-content.by.gov.sg/338/dc49fe48-52a0-408d-8a94-a3117d5ce610/circular-ss555-2018.pdf (linked from https://www1.bca.gov.sg/resources/circulars/).
- Later circular: BCA circular APPBCA-2025-14, 1 Sep 2025, "Submission of Lightning Protection System Plans", Annex A (c)(i): elevation plans show "the zones of lightning protection provided by the air-termination network for the open roof spaces and the sides of the building". It gives no height figure. https://isomer-user-content.by.gov.sg/338/95c59b3e-c98b-44aa-904b-e5669f2eb453/circular-on-submission-of-lightning-protection-system-plans.pdf
- Note for ELE-14 (not changed in this pass): the same 2025 circular, para 7, requires CBC approval of LPS plans before LPS works, from 1 April 2026, for developments of 30,000 m2 GFA or more whose planning permission was not submitted at Design Gateway before 1 April 2026; and para 11 requires Form BPD_CSC03 "Certificate of Supervision of Lightning Protection System" at TOP/CSC. ELE-14 says CSC03 was not seen; it is in this circular. Owner to decide whether to add it to ELE-14.

### EV charging

**ELE-16. EV passive provision: 1.3 kVA per lot.** Developments carrying out specified works must provide electrical capacity, at the consumer switch room or substation, of at least 1.3 kVA for every car and motorcycle lot, supplying EV charging only. Specified works are: building works that erect or re-erect a building, or increase approved GFA by at least 50%; or electrical works that take the approved load above 280 kVA. It applies to planning applications to URA, and load applications to SP Services, made on or after 8 Dec 2023. Government works on State land, public authority works on their own land, and developments in Part 4 of the Schedule to the Parking Places (Provision of Parking Places and Parking Lots) Rules 2018 are not covered.
- Status: **CONFIRMED.**
- Source: LTA, "Transitioning to EVs" (last updated 17 Sep 2026): "with at least 1.3kVA catered for each car and motorcycle parking lot in the development ('passive provision')". https://www.lta.gov.sg/content/ltagov/en/industry_innovations/technologies/electric_vehicles/transitioning_to_evs.html . OneMotoring, "Minimum EV Charging Provisions": "All applications submitted to Urban Redevelopment Authority (URA) for permission on or after 8 December 2023". https://onemotoring.lta.gov.sg/content/onemotoring/home/owning/electric-vehicle-charging/minimum-ev-charging-provisions.html . LTA factsheet, commencement of the EV Charging Act 2022 on 8 Dec 2023. https://www.lta.gov.sg/content/ltagov/en/newsroom/2023/12/news-releases/commencement_of_EVCA22.html

**ELE-17. EV active provision: 20% of passive.** The total power of installed, fully wired chargers must be at least 20% (one-fifth) of the required passive provision. A mix of charger ratings is allowed. LTA's example: 7.4 kW smart chargers at about 1 in 25 lots. The active requirement does not apply to works that would result in fewer than 8 parking lots.
- Status: **CORRECTED.** The draft said LTA's example was "about one 7.4 kW smart charger per 5 lots". At source, 1 in 5 lots is what the passive capacity can support; the active provision is about 1 in 25 lots.
- Source: LTA factsheet, Introduction of EV Charging Bill, Nov 2022, para 8: passive provision "will be able to support 7.4 kilowatt (kW) charging points with smart charging capability at about 1 in 5 lots"; active provision "can be complied with, for example, by installing 7.4kW charging points with smart charging capability at about 1 in 25 lots". Para 9: "fewer than 8 car and motorcycle lots ... exempted from the active provision mandate". https://www.lta.gov.sg/content/ltagov/en/newsroom/2022/11/news-releases/introduction_of_EV_charging_bill.html . LTA "Transitioning to EVs": "must be at least 20% of the passive provision required ('active provision')"; "does not apply to any building or electrical works that would result in fewer than 8 parking lots". URL as ELE-16.
- Note: the 8-lot test is the total parking lots in the development, per the LTA page.

**ELE-18. URA incentive-scheme sites have their own EV condition.** Applications under URA's CBD Incentive (CBDI) and Strategic Development Incentive (SDI) schemes must make at least 15% of car park lots able to support 3-phase AC Type 2 chargers of 7 kW each (passive), of which at least 1% must have chargers installed (active).
- Status: **CORRECTED** (figures right, scope wrong). The draft said this was a Government Land Sales template. At source it is Appendix 1-4 for the CBDI and SDI schemes. The draft's URL returns 404.
- Source: URA, Appendix 1-4 "Electric Vehicles (EVs) Charging Infrastructure Provision", file dated Feb 2025, para 2: "at least 15% of the total car park lots can minimally support 3-Phase AC Type 2 chargers with power output of 7kW per charging point ... of which at least 1% must be installed with EV charging points". https://isomer-user-content.by.gov.sg/467/0f4b9cb2-cb59-41ef-af7d-0a22d22faa5d/5%20EV%20Charging.pdf . This sits on URA's content server; the current schemes run 7 Feb 2025 to 6 Feb 2030 under circular URA/PB/2025/02-CUDG (https://www.ura.gov.sg/guidelines/circulars/dc25-02/), which does not link this appendix directly.
- When: only for CBDI or SDI scheme applications. Ask the user.

### Telecom (IMDA COPIF)

**ELE-19. COPIF spaces are required.** The Code of Practice for Info-communication Facilities in Buildings (COPIF 2018) requires developers to provide space and facilities for telecom licensees: MDF room, telecom equipment room (TER, residential), mobile installation space (MIS), telecom risers, lead-in and underground pipes. The COPIF Guidelines 2018 give details. COPIF 2018 is still the current edition on IMDA's page.
- Status: **CONFIRMED.**
- Source: IMDA COPIF page: "COPIF 2018 and COPIF Guidelines are effective as of 15 December 2018". https://www.imda.gov.sg/regulations-and-licensing-listing/code-of-practice-for-info-communication-facilities-in-buildings . COPIF 2018 text (contents, chapters 7 to 9): https://www.imda.gov.sg/assets/daaa4d99-1b77-4c81-bda2-2073828fc02b.pdf

**ELE-20. Telecom risers.** Risers are required in every residential multi-storey building (cl 7.6.1), in every non-residential building in developments over 2,000 m2 usable floor area (cl 8.5.1), and in every non-residential multi-storey building in developments up to 2,000 m2 (cl 9.4.1). In non-residential developments over 2,000 m2, 2-way air-blown fibre microducts (5/3.5 mm) run from the riser to each unit (cl 8.7.2). Chapter 13 gives riser details.
- Status: **CORRECTED** (scope). The draft said "every non-residential multi-storey building". At source, developments over 2,000 m2 need risers in every non-residential building, multi-storey or not; residential multi-storey buildings need them too.
- Source: COPIF 2018, cl 8.5.1, page 65: "Telecommunication risers shall be provided in every non-residential building in the relevant development." Cl 9.4.1, page 76: "every non-residential multi-storey building". Cl 7.6.1, page 51. Cl 8.7.2, page 67. URL as ELE-19.

**ELE-21. Telecom riser minimum size.**

| Building | Basis | Minimum riser (width x depth) | Door width |
|---|---|---|---|
| Residential multi-storey | up to 30 units served by the riser | 600 x 450 mm | 500 mm |
| Residential multi-storey | more than 30 units served | 800 x 600 mm | 600 mm |
| Non-residential, development over 2,000 m2 | building usable floor area up to 75,000 m2 | 1100 x 800 mm | 900 mm |
| Non-residential, development over 2,000 m2 | over 75,000 m2 | 1600 x 800 mm | double leaf, 1400 mm total |
| Non-residential, development up to 2,000 m2 | any | 600 x 450 mm | 500 mm |

Door height at least 2.1 m in all cases.
- Status: **CORRECTED.** The draft gave only 600 x 450 or 800 x 600 mm and did not know which applied. At source, those two sizes are residential (by units served) and small non-residential. Larger non-residential buildings need 1100 x 800 or 1600 x 800 mm.
- Source: COPIF 2018, Table 7.6.4 and 7.6.5, page 51 ("≤ 30 ... 600 mm (width) x 450 mm (depth)"); Table 8.5.4 and 8.5.5, page 66 ("1100 mm (width) x 800 mm (depth)", "> 75 ... 1600 mm (width) x 800 mm (depth)"); cl 9.4.4 and 9.4.5, page 76 ("at least 600mm (width) x 450mm (depth)"). URL as ELE-19.
- IMDA's 2026 consultation (para 34) proposes keeping the 600 x 450 mm riser for small single-user non-residential developments. See ELE-26.

**ELE-22. Residential TER size grows with unit count.** A telecom equipment room is needed in every multi-storey residential building in a development of more than 10 units, unless that building already houses the MDF room. Minimum floor area by units in the building: 11-30 units 4 m2; 31-60 units 5 m2; 61-120 units 6 m2; 121-300 units 8 m2; 301-600 units 10 m2. Minimum height 3.5 m. At 6 m2 or less, minimum width 2 m.
- Status: **CONFIRMED** (the missing band limits are now filled in).
- Source: COPIF 2018, cl 7.5.1, page 47; Table 7.5.3, page 48; cl 7.5.4, page 48 ("Where the floor area ... is 6m2 and below, the minimum width ... shall be 2m"). URL as ELE-19.

**ELE-23. Non-residential MDF room minimum size.** For non-residential developments of up to 2,000 m2 usable floor area: at least 3 m long x 2 m wide x 3.5 m high. For non-residential developments over 2,000 m2, the minimum total MDF floor area steps up with usable floor area (Table 8.2.3), all at 3.5 m minimum height: over 2,000 to 5,000 m2: 12 m2; over 5,000 to 12,000: 20; over 12,000 to 25,000: 30; over 25,000 to 50,000: 40; over 50,000 to 75,000: 60; over 75,000 to 100,000: 80; over 100,000 to 125,000: 100; over 125,000 to 150,000: 120; over 150,000 to 175,000: 140; over 175,000 to 200,000: 160. Over 50,000 m2, provide 2 or more MDF rooms, each at least 12 m2, with the combined area meeting the table. Over 200,000 m2, consult IMDA.
- Status: **CORRECTED.** The draft gave 3 x 2 x 3.5 m as the non-residential minimum, from a 2018 consultation draft. In the final COPIF 2018, that size applies only to developments up to 2,000 m2. Larger developments need 12 m2 or more.
- Source: COPIF 2018, cl 9.2.3, page 74: "The minimum dimensions of the main distribution frame room shall be 3m (length) by 2m (breadth) by 3.5m (height)." Table 8.2.3 and cl 8.2.4, page 60. Cl 8.1.2, page 59. URL as ELE-19.

**ELE-24. MDF room on the 1st or 2nd storey.** With no basement or one basement, the MDF room is on the first or second storey. With more than one basement, it may instead be on the uppermost basement, but if it floods the owner bears the licensees' restoration and replacement costs and must relocate it to the first or second storey at the owner's cost. The same rule applies to the residential TER.
- Status: **CONFIRMED.**
- Source: COPIF 2018, cl 7.2.2 (page 41), 8.2.2 (page 59), 9.2.2 (page 73), 7.5.2 (page 47 for the TER): "there is no basement level or a single basement level, the main distribution frame room shall be located on the first or second storey"; "on the uppermost basement level provided that ..." URL as ELE-19.

**ELE-25. Second set of telecom infrastructure for vital services.** Where a development has buildings used for vital services, the owner must provide, unless IMDA exempts it, an additional set of infrastructure at a different location: separate lead-in pipes or cable trays in separate MDF rooms, and separate cable distribution in separate risers. The second set need not match the first in size. Vital services listed: hospitals; ports of entry (land, air, sea) including immigration checkpoints; police and fire stations; utilities plants; data centres (not those for a business's own use); key financial centres such as the Stock Exchange.
- Status: **CONFIRMED** (and the missing "vital services" list is now found).
- Source: COPIF 2018, cl 1.4.4, page 8: "the developer or owner shall, unless exempted by IMDA, provide the following additional set of infrastructure for resilience and diversity purposes". URL as ELE-19.

**ELE-26. Pending change: small single-user non-residential.** IMDA's consultation of 18 March 2026 proposes that single-user non-residential developments under 2,000 m2 usable floor area no longer need an MDF room, and that lead-in and underground pipes drop from 6 to 4. The 600 x 450 mm telecom riser would be kept. Comments closed 18 May 2026. This is a proposal, not law; IMDA's page still lists COPIF 2018 as current.
- Status: **CORRECTED** (detail). The draft said the proposal removes "the MDF room and related space requirements". At source, only the MDF room goes; the riser stays and the pipes are reduced, not removed.
- Source: IMDA, Public Consultation on the Review of the COPIF, 18 March 2026, paras 33 to 34, pages 11 to 12: "remove the need for such small single-user non-residential developments to provide an MDF room, and to reduce the number of lead-in and underground pipes from 6 to 4. The telecommunication riser(s) of 600mm (width) x 450mm (depth) will be retained." Para 46: submissions "by 12 noon, 18 May 2026". https://www.imda.gov.sg/-/media/imda/files/regulations-and-licensing/regulations/consultations/2026/public-consultation-on-the-review-of-the-copif/copif-consult-paper.pdf
- When: inform the user only; do not apply.

### Fire command centre (houses fire and building systems)

**ELE-27. When a Fire Command Centre is needed (floor area and occupant trigger).** A one-way emergency voice communication system and an FCC are required in large buildings of Purpose Groups III (not primary schools, secondary schools or junior colleges), IV, V, VI, VII and VIII with accessible floor area over 5,000 m2 or total occupant load over 1,000 persons. Car parks, above or below ground, are left out of both figures. See ELE-29 for the other triggers.
- Status: **CONFIRMED.**
- Source: SCDF Fire Code 2023, Clause 8.2.1a: "For all large buildings under PG III (not applicable to primary school, secondary school and junior colleges), IV, V, VI, VII and VIII with AFA greater than 5000m² or having a total occupant load exceeding 1000 persons. The calculation of AFA and occupant load shall exclude the aboveground or underground car park". Page updated 3 Sep 2026. https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-8-emergency-lighting-voice-communication-systems/clause-8.2-emergency-voice-communication-system-and-fire-command-centre-fcc

**ELE-28. FCC size and location.** The FCC holds all fire system terminals and panels plus a free working space of at least 6 m2 with a minimum clear width of 2 m, not obstructed by the door swing. The 6 m2 excludes equipment and furniture. It is on the same level as the fire engine accessway or access road. The travel distance between the nearest edges of the FCC door and the fire lift lobby door at the designated storey must not exceed 5 m. Where there is no fire lift lobby, it is near the fire engine accessway or access road, and the travel distance from its door to the entrance of a protected stair serving all storeys must not exceed 5 m. ACMV for the FCC needs secondary power and ductwork independent of the rest of the building.
- Status: **CORRECTED** (incomplete). The draft said that without a fire lift lobby the FCC only needs to be "near the fire engine accessway or access road". At source it must also be within 5 m of a protected stair serving all storeys. The draft also missed that the 6 m2 excludes equipment and furniture. Clause numbers: size is 8.2.4c, location 8.2.4d (revised 1 Mar 2023).
- Source: SCDF Fire Code 2023, Clause 8.2.4c: "a free working space (unobstructed by door swing) of at least 6m2 and minimum clear width of 2m"; explanatory note: "The minimum net working space of 6m² shall exclude spaces for equipment and furniture." Clause 8.2.4d(1)(b): "The travel distance between the nearest edges of the FCC door and entrance of one of the protected stairs serving all storeys of the development shall not exceed 5m." Clause 8.2.4f (ACMV). URL as ELE-27.

### Security

**SEC-01. When Security-by-Design is mandatory (100,000 m2 commercial or hotel floor area, planning permission on or after 1 Jan 2020, in 12 planning areas).** A new development is automatically designated a Special Development, and so needs Security-by-Design, when all three conditions hold:
1. **Date and event:** URA grants provisional permission or written permission under the Planning Act 1998 for the development on or after 1 January 2020.
2. **Threshold:** that permission authorises at least 100,000 m2 of floor area for commercial use, hotel use, or both together. Measured as "floor area" under rule 2 of the Planning (Development) Rules 2008: the gross area of all covered floor space, measured to the middle of the external walls (plus certain open commercial areas, approved balconies, private enclosed spaces and roof terraces, and strata areas). Residential, industrial and other uses do not count towards the 100,000 m2.
3. **Location:** the development is in one of these Master Plan planning areas: Changi, Downtown Core, Jurong East, Marina East, Marina South, Museum, Orchard, Rochor, Singapore River, Southern Islands, Straits View, Tanglin.

Other buildings can still be designated individually by the Minister (SEC-02).
- Status: **CORRECTED** (scope and trigger). The 100,000 m2 figure and the 1 Jan 2020 date are right. But the draft applied 100,000 m2 to any development; the Order counts only commercial and hotel floor area and only in 12 planning areas. The trigger is the grant of provisional or written permission on or after 1 Jan 2020, as the draft said; the first pass's reading of the SPF Guide ("start/proposed to start construction on or after 1 January 2020") is not what the Order says, and the Order governs. The 2022 amendment (S 581/2022) changed only cross-references: the Planning Act citation became "Planning Act 1998" (w.e.f. 31 Dec 2021) and the floor area definition moved from rule 2(1) of the Planning (Development Charges) Rules to rule 2 of the Planning (Development) Rules 2008 (w.e.f. 1 Aug 2022). The original 17 Dec 2018 version was read and has the same figure, date, uses and areas.
- Source: Infrastructure Protection (Designation of Special Developments) Order 2018, S 819/2018, made 12 Dec 2018 under section 34(1)(b) of the Infrastructure Protection Act 2017, current version as at 11 Dec 2026 (amended by S 581/2022), paragraph 3: "Every new development which satisfies the following conditions is designated as a special development under section 34(1)(b) of the Act: (a) a provisional permission or a written permission is granted under the Planning Act 1998 on or after 1 January 2020 for the development; (b) the provisional permission or the written permission authorises a floor area of at least 100,000 square metres in the development for either or both of the following uses: (i) commercial; (ii) hotel; (c) the development is to be constructed within an area described in the Master Plan as — (i) 'Changi'; (ii) 'Downtown Core'; (iii) 'Jurong East'; (iv) 'Marina East'; (v) 'Marina South'; (vi) 'Museum'; (vii) 'Orchard'; (viii) 'Rochor'; (ix) 'Singapore River'; (x) 'Southern Islands'; (xi) 'Straits View'; or (xii) 'Tanglin'." Paragraph 2: "'floor area' has the meaning given by rule 2 of the Planning (Development) Rules 2008 (G.N. No. S 113/2008); [S 581/2022 wef 01/08/2022]". https://sso.agc.gov.sg/SL/IPA2017-S819-2018 . Original version: https://sso.agc.gov.sg/SL/IPA2017-S819-2018?DocDate=20181217&ValidDate=20181217
- Floor area definition: Planning (Development) Rules 2008, rule 2: "'floor area' means — (a) the gross area of all covered floor space (whether within or outside a building and whether or not enclosed) measured — (i) up to the middle of the external walls; and (ii) where there is a party wall, up to that part of the party wall that is part of the building". https://sso.agc.gov.sg/SL/PA1998-S113-2008
- Also read: SPF, IPA Guide for Responsible Person (as at Sep 2025), paras 42 and 45, pages 14 to 15, which describes the criteria as size "(in terms of gross floor area)", "intended use (based on URA's approved use)" and "location (based on URA's Planning Areas)", consistent with the Order. https://www.police.gov.sg/docs/spf/spf/archived/2021-10-29/cps/sdsi/guide_for-responsible_person.pdf
- How to apply: if the project's planning permission (or expected permission) is dated on or after 1 Jan 2020, its approved commercial plus hotel floor area is 100,000 m2 or more, and the site is in one of the 12 planning areas, flag Security-by-Design (SEC-03) as required. Otherwise ask the user whether MHA has designated the project individually (SEC-02).

**SEC-02. The Minister can also designate other buildings.** Buildings designated as Special Developments or Special Infrastructures include critical infrastructure that delivers essential services, and large and iconic developments. Developments that do not meet the footfall criteria may still be designated if iconic, for example of symbolic significance to Singapore.
- Status: **CONFIRMED.**
- Source: SPF, "Special Developments and Special Infrastructures": "Critical infrastructures that deliver essential services"; "Large and iconic developments". https://www.police.gov.sg/knowledge-hub/infrastructure-protection/special-developments-special-infrastructures . SPF Guide for Responsible Person (Sep 2025), paras 44 and 47, page 15. URL as SEC-01. (The MHA page in the draft was not opened; mha.gov.sg is blocked.)

**SEC-03. Security-by-Design process and timing.** For a designated building, a Security Plan is prepared by a Competent Person approved by the Commissioner of Infrastructure Protection. The reports are a Threat, Vulnerability and Risk Assessment (TVRA), a Blast Effect Analysis (BEA) and Structural Resiliency Study (SRS), and a Security Protection Plan (SPP). Specified works may start only after the Commissioner approves the plan. Preparation and approval generally take about 9 to 12 months, in parallel with design. CPS takes about 15 working days per round of submissions.
- Status: **CONFIRMED.** The 9 to 12 months is now from the primary source, not the law-firm note.
- Source: SPF Guide for Responsible Person (Sep 2025), para 65, page 19: "generally the preparation and approval of Security Plan under the SBD process will take about 9 to 12 months to complete"; para 66: "about 15 working days to process each iteration"; para 49, page 16 (approval "before specified works can be carried out"); Annexes C, D, E. URL as SEC-01.

**SEC-04. Security plans show these items on the drawings.** The SPP shows: site layout with adjacent roads; building footprint including perimeter line; vehicular, staff and public accesses; locations of critical assets and mass congregation areas; key facilities supporting security measures; staff and public car parks and loading bays; security control rooms; restricted areas within the building.
- Status: **CONFIRMED.**
- Source: SPF Guide for Responsible Person (Sep 2025), Annex E para 3.2, page 57: "building footprint including perimeter line", "security control rooms", "restricted areas within building". URL as SEC-01.

**SEC-05. GEBSS is a menu, not a mandate.** The Guidelines for Enhancing Building Security in Singapore (GEBSS) offer a menu of good security practices. They do not assume maximum protection as a standard. They use layered protection: Deter, Detect, Delay, Deny and Response.
- Status: **CONFIRMED.** The draft's "first issued 2010" was not seen; the current copy carries no edition date (it cites events up to March 2023).
- Source: MHA, GEBSS, current copy on police.gov.sg, PDF page 6: "The GEBSS aims to provide a menu of good security practices"; PDF page 26: "The layered protection concept involves five layers of measures: 'Deter, Detect, Delay, Deny, and Response.'" https://www.police.gov.sg/docs/spf/spf/archived/2021-10-29/cps/building-security/gebss.pdf (The bca.gov.sg copy was not opened; www.bca.gov.sg is blocked.)

**SEC-06. Three security zones.** Zone the building as unrestricted, controlled and restricted. Unrestricted: lobbies, reception, snack bars, public meeting rooms. Controlled: administrative offices, staff pantry, security offices, office working areas, loading docks. Restricted: limited to designated staff. Particularly sensitive areas inside restricted zones get extra access control.
- Status: **CORRECTED.** The draft had four zones (public, controlled employee, restricted operational, critical asset). The source uses three, with sensitive areas as a sub-set of restricted. GEBSS itself has no zone list; it says only that separate zones "can limit exposure" (PDF page 26).
- Source: SPF Guide for Responsible Person (Sep 2025), Annex E para 3.3.2, page 58: "the use of unrestricted zones, controlled zones, and restricted zones". URL as SEC-01.

**SEC-07. Keep public car parks out of the tower footprint.** Where possible, segregate underground car parks into public and private, with public car parks outside the main building's footprint. Site drop-off points, car parks and loading bays away from the building; if that is not possible, away from the footprint of the tower blocks. Where large stand-off is not feasible, put mass congregation areas and critical assets away from the facade, towards the centre of the building.
- Status: **CORRECTED.** The draft said that where land prevents a large stand-off buffer, gantries or security gates should be used instead. That was not found. The source's fallback is to move mass congregation areas and critical assets inward.
- Source: GEBSS, PDF page 17: "the public car parks placed outside the main building's footprint"; PDF page 14: "If this is not possible, such facilities should be sited away from the footprint of the tower blocks." SPF Guide for Responsible Person (Sep 2025), annex para 2.2.2, page 35: "critical assets should be located away from the facade and towards the centre of the building"; para 3.4.2, page 37. URLs as SEC-05 and SEC-01.

**SEC-08. Stand-off distance is the main defence against vehicle bombs.** Stand-off is the single most important factor against vehicle-borne explosives. Site drop-off points, car parks and loading bays away from the building. GEBSS gives no fixed distance.
- Status: **CONFIRMED** (now from the official copy, not Studocu).
- Source: GEBSS, PDF page 14: "Standoff distance is the single most important factor when mitigating the effects of a vehicle-borne IED"; PDF page 34: "There is no ideal stand-off distance as it varies with the type of threat, construction method, and desired level of protection." URL as SEC-05.

**SEC-09. Car park and loading bay entries: anti-ram barrier plus control.** Car park ingress needs checkpoints, automated or staffed by trained security, and ingress and egress points need anti-ramming barriers. The loading bay entrance needs an anti-ramming barrier plus access control or security staff. Barrier guidance is based on ISO IWA 14. Cameras at vehicle entrances and exits should capture number plates.
- Status: **CONFIRMED** (sources adjusted). The camera part is from the SPF VSS Standard, not GEBSS.
- Source: GEBSS, PDF page 17: "The ingress and egress points should be equipped with anti-ramming vehicle barriers"; PDF page 19: "The entrance to the loading/unloading bays should be designed with a vehicle anti-ramming barrier and access control or security personnel"; PDF page 35: "The guidelines for VSBs are based on the ISO IWA 14". SPF VSS Standard v2.0, cl 4.2.2, page 18: cameras "should capture the number plates of the vehicles entering/exiting the car park and loading/unloading bay". URLs as SEC-05 and SEC-13.

**SEC-10. No parking lots against columns, load-bearing walls or the FCC.** Avoid lots next to columns or load-bearing walls, or adjoining critical areas such as the FCC or water tanks. If unavoidable, limit parking to screened vehicles. In all cases a physical barrier must keep a distance between the vulnerable element and the lots.
- Status: **CONFIRMED** (now from the official copy).
- Source: GEBSS, PDF page 17: "Car park lots next to columns or load-bearing walls or adjoining critical areas such as the Fire Control Centre (FCC), water tanks or other key areas should be avoided ... In all cases, physical barrier is required". URL as SEC-05.

**SEC-11. Entrances, exits and lobbies.** Entrances, exits and lobbies are the most vulnerable parts of a building. Every emergency exit door needs a detector linked to an alarm. Cameras should cover all external public access doors, emergency exits (both directions) and vehicle entrances. Frontal views of people at main entrances should reach "Identification" level; along passageways, walkways or MRT links, "Observation" level.
- Status: **CORRECTED.** The draft said GEBSS calls for CCTV and detectors at entrances and lobbies. GEBSS gives the "most vulnerable" statement and the exit-door detector; the camera coverage and image levels come from the SPF VSS Standard.
- Source: GEBSS, PDF pages 17 to 18: "Entrance and exit points as well as lobbies are the most vulnerable areas in a building"; "Every emergency exit door must be equipped with a detector connected to an alarm system". SPF VSS Standard v2.0, cl 4.2.2, page 18: main entrances "should meet a minimum image height of 'Identification' level". URLs as SEC-05 and SEC-13.

**SEC-12. CCTV image levels at lifts and checkpoints.** Where lifts are alternate entry points: frontal view of lift doors and general view of lift lobbies at "Observation" level. Same for staircases that are alternate entry points. Checkpoints and counters where people are checked or registered: "Recognition" level. In PAL terms, Observe is 25% and Recognise 50% of screen height; at 1080p, Observe is 10% and Recognise 20%.
- Status: **CORRECTED.** The draft (from a 2018 Scribd copy) said lifts need "Enhanced Detection (20%R)". The current VSS Standard v2.0 (March 2022, superseding v1.0 of 2013) says "Observation" for lifts. "Recognition" at checkpoints is unchanged.
- Source: SPF VSS Standard for Buildings v2.0, March 2022, cl 4.2.3, page 18: "monitored at a minimum image height of 'Observation' level"; cl 4.2.4, page 18: "frontal view of people should meet a minimum image height of 'Recognition' level"; Table 3, page 16 (Recognise 50 PAL / 20 at 1080p; Observe 25 / 10). URL as SEC-13.

**SEC-13. Cameras cover all common areas and the perimeter.** Cameras at strategic locations throughout the building and its perimeter. All general access areas (main entrance lobbies, street areas, pavements, car parks, loading bays, taxi stands and bus stops within the site) need comprehensive coverage, at least "Observation" level. Fenced sites need continuous coverage of the fence line.
- Status: **CONFIRMED.**
- Source: SPF VSS Standard for Buildings v2.0, March 2022, Foreword, page III: "Cameras at strategic locations throughout the building and its perimeter"; cl 4.2.1, page 17: "should be equipped with sufficient cameras to provide a comprehensive coverage of the area"; "minimum image height of 'Observation' level". https://www.police.gov.sg/docs/spf/spf/archived/2021-10-29/cps/building-security/vss-standard-for-buildings.pdf

**SEC-14. Recording frame rate.** Record at a minimum of 6 frames per second indoors and 12 frames per second outdoors for slow-moving traffic such as driveways.
- Status: **CONFIRMED.** The figure is in the SPF VSS Standard itself, which applies to buildings generally, so the draft's scope worry is resolved.
- Source: SPF VSS Standard v2.0, March 2022, cl 3.5.2, page 9: "all recordings should be made at a minimum of 6 frames per second (fps) (for indoor) or 12 fps (for outdoor monitoring of slow-moving traffic e.g. along driveway)". URL as SEC-13.

### New rules found at source

**ELE-29. Other FCC triggers.** Besides ELE-27, a one-way emergency voice communication system and an FCC are required in: all PG III to VIII buildings over 24 m habitable height; and mixed-use buildings where the habitable height of the non-residential part exceeds 24 m. Separately, an FCC is required in any building, except PG I and PG II (PG II with not more than two basement storeys used only for car parking), that has a fire lift, an emergency voice communication system, or an engineered smoke control system. Hotels and healthcare buildings under 24 m, with AFA up to 5,000 m2 and occupant load up to 1,000, need only an ordinary PA system and no FCC.
- Status: **NEW** (read at source).
- Source: SCDF Fire Code 2023, Clause 8.2.1b, 8.2.1c, 8.2.1d(1) (revised 2 Sep 2026), 8.2.4a: "A FCC shall be provided in any building, with the exception of buildings under PG I and II ... which requires any of the following installations: (1) Fire lift. (2) Emergency voice communication system. (3) Engineered smoke control system." URL as ELE-27.

**ELE-30. Changeover times for exit and emergency lighting.** Exit lighting must come on within 1 second of normal supply failing. Emergency lighting for firefighting facilities: within 15 seconds. Positioning must be such that the failure of any single lighting unit does not leave an area in darkness.
- Status: **NEW** (read at source).
- Source: SCDF Fire Code 2023, Clause 8.1.1c: "shall not exceed 1 sec"; Clause 8.1.4c: "shall not exceed 15 secs"; rationale to 8.1.1. URL as ELE-09.

**ELE-31. Low-level exit signs in hotels.** Hotel accommodation floors, including boarding houses, need extra low-level or floor-mounted exit and directional signs. Bottom of sign 150 to 200 mm above floor, at most 10 m apart; at exit doors, on or next to the door with the near edge within 100 mm of the frame.
- Status: **NEW** (read at source).
- Source: SCDF Fire Code 2023, Clause 8.1.7c and explanatory note 3: "The bottom of the low-level sign shall be not less than 150mm or more than 200mm above the floor level. It shall be placed at not more than 10m interval." URL as ELE-09.

**ELE-32. Exit sign mounting height exemption.** Exit signs (other than low-level signs) may be mounted more than 2.5 m and at most 3.5 m above finished floor if: with engineered smoke control, the top edge is below the design smoke layer; without it, there is at least 500 mm between the top of the sign and the ceiling or roof soffit.
- Status: **NEW** (read at source).
- Source: SCDF Fire Code 2023, Clause 8.1.7e(2)(a). URL as ELE-09.

**ELE-33. Residential MDF room size by unit count.** Minimum MDF room floor area by total residential units in the development: 2-10: 4 m2; 11-20: 5; 21-30: 6; 31-60: 8; 61-120: 12; 121-200: 16; 201-400: 20; 401-600: 30; 601-800: 42; 801-1000: 49; 1001-1500: 56. Minimum height 3.5 m. At 6 m2 or less, minimum width 2 m; above 6 m2, length to width between 1:1 and 2:1. Over 1,500 units, consult IMDA.
- Status: **NEW** (read at source).
- Source: COPIF 2018, Table 7.2.3 and cl 7.2.4, page 42; cl 7.1.2, page 41. URL as ELE-19.

**ELE-34. Telecom riser layout.** Each riser serves a radius of at most 40 m, is labelled "Telecom Riser" and numbered, runs in a direct vertical line through the building, and has a lockable door opening fully outwards, at least 2.1 m high.
- Status: **NEW** (read at source).
- Source: COPIF 2018, cl 7.6.2, 7.6.3, 7.6.5, 7.6.6, page 51 ("The serving radius of each telecommunication riser shall not exceed 40m"); same in 8.5.2 to 8.5.6 and 9.4.2 to 9.4.6. URL as ELE-19.

**SEC-15. Security workstations may sit in the FCC; a staffed security room is not listed.** The FCC is dedicated to fire systems. Among the few other items allowed inside are a workstation or server rack for security card access and CCTV, a car park access control workstation, a BMS workstation, and a UPS with sealed batteries up to 750 Ah.
- Status: **NEW** (read at source). This answers part of the draft's open question 10.
- Source: SCDF Fire Code 2023, Clause 8.2.4b: "(3) Workstation/server rack for security card access & CCTV system for security monitoring." URL as ELE-27.

**SEC-16. CCTV resolution and retention.** Recording at least HD 1080p (1920 x 1080). Enough storage for continuous 24-hour recording of all cameras with one full set kept for the past 31 days or more, plus at least 20% reserve.
- Status: **NEW** (read at source).
- Source: SPF VSS Standard v2.0, cl 3.5.3 and 3.5.4, page 10: "the archival of one full set of recordings for the past 31 days or more". URL as SEC-13.

**SEC-17. Vehicle security barrier height and test standards.** The anti-ramming perimeter line should be continuous around the site. Barriers at least 65 cm high. For designated developments, barriers must be crash tested to ISO 22343-1, IWA 14-1, ASTM F2656 or PAS 68 by an accredited centre.
- Status: **NEW** (read at source).
- Source: GEBSS, PDF page 35: "The minimum height of the VSBs should be 65 cm from the ground". SPF Guide for Responsible Person (Sep 2025), Annex E table, page 61: "proposed VSBs shall be crashed tested to ISO 22343-1, IWA 14-1 or ASTM F2656/F2656M or PAS 68". URLs as SEC-05 and SEC-01.

Total: 28 electrical and telecom rules and 14 security rules from the draft (42), plus 9 new.

## What the specialist should ask the user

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

## How the app could check it

- ELE-08: each room tagged generator, transformer, switch room, electrical room, battery room, FCC or MDF has a wall rating at least the Table 6.4A value for sprinklered or non-sprinklered buildings ("B" = building's elements-of-structure rating).
- ELE-20/34: every building that needs risers has a "telecom riser" on each floor, stacked in plan, and every unit door is within 40 m of a riser.
- ELE-21: riser clear internal size meets the Table in ELE-21 for its building type and load.
- ELE-22: residential TER floor area meets the band for units in that building; height at least 3.5 m; width at least 2 m if 6 m2 or less.
- ELE-23: non-residential MDF room is at least 3 x 2 x 3.5 m (up to 2,000 m2) or meets Table 8.2.3 (over 2,000 m2), with 2 or more rooms of at least 12 m2 each over 50,000 m2.
- ELE-33: residential MDF room floor area meets the Table 7.2.3 band; aspect ratio between 1:1 and 2:1 above 6 m2.
- ELE-24: MDF room (and TER) is on storey 1 or 2; if on a basement, the building has more than one basement and the room is on the uppermost one.
- ELE-27/29/28: if any FCC trigger is met, a room tagged "FCC" exists on the fire engine access level, has clear working area at least 6 m2 and width at least 2 m outside the door swing and equipment, and its door is within 5 m travel of the fire lift lobby door (or of a protected stair entrance if there is no fire lift lobby).
- ELE-16/17: count car and motorcycle lots; passive capacity = lots x 1.3 kVA; active charger power at least 20% of that, unless the development has fewer than 8 lots.
- ELE-31: in hotel accommodation floors, low-level exit signs along corridors at no more than 10 m spacing.
- SEC-06: every room carries one of three zones; a door between zones of different level carries an access control point.
- SEC-07: public car park polygon does not overlap the tower footprint.
- SEC-10: no parking lot is adjacent to a column, a load-bearing wall or the FCC without a barrier object between.
- SEC-11/13: each external public door, emergency exit and lobby lies inside at least one camera's field of view.
- SEC-12: each lift lobby that is an alternate entry lies inside a camera field of view (image level cannot be checked without camera resolution and lens data).

## Library items this discipline expects

| Item | Size | Source | Status |
|---|---|---|---|
| Telecom riser, residential (clear) | 600 x 450 mm (up to 30 units served) or 800 x 600 mm | COPIF 2018 Table 7.6.4 | confirmed |
| Telecom riser, non-residential over 2,000 m2 | 1100 x 800 mm (up to 75,000 m2) or 1600 x 800 mm | COPIF 2018 Table 8.5.4 | confirmed |
| Telecom riser, non-residential up to 2,000 m2 | 600 x 450 mm | COPIF 2018 cl 9.4.4 | confirmed |
| MDF room, non-residential up to 2,000 m2 | 3.0 x 2.0 m, 3.5 m high | COPIF 2018 cl 9.2.3 | confirmed |
| MDF room, non-residential over 2,000 m2 | 12 m2 and up by floor area, 3.5 m high | COPIF 2018 Table 8.2.3 | confirmed |
| MDF room, residential | 4 to 56 m2 by unit band, 3.5 m high | COPIF 2018 Table 7.2.3 | confirmed |
| TER, residential | 4, 5, 6, 8 or 10 m2 by unit band, 3.5 m high | COPIF 2018 Table 7.5.3 | confirmed |
| Fire Command Centre working space | at least 6 m2 net of equipment, clear width at least 2 m, plus panels | Fire Code 2023 cl 8.2.4c | confirmed |
| EV charger (smart AC) | 7.4 kW rating (power, not size) | LTA factsheet Nov 2022 | confirmed |
| Vehicle security barrier | at least 65 cm high | GEBSS | confirmed |
| SP substation, up to 1,000 kVA | switchroom 6.0 x 5.7 x 5.6 m; transformer room 4.0 x 4.5 x 3.6 m | SP handbook Nov 2026, Appendix 9 | confirmed (SP's "guide") |
| SP substation, up to 2,000 kVA | switchroom 7.0 x 6.7 x 5.6 m; transformer room 6.7 x 4.5 x 3.6 m | SP handbook Nov 2026, Appendix 9 | confirmed (SP's "guide") |
| SP 22 kV switchroom (22 kV intake) | 6.0 x 6.2 x 5.6 m (up to 4,250 kW) or 9.3 x 6.2 x 5.6 m (up to 12,750 kW) | SP handbook Nov 2026, Appendix 9 | confirmed (SP's "guide") |
| Substation access driveway | at least 4.0 m wide, 4.5 m headroom, 40 t | SP handbook Nov 2026, Appendix 15 | confirmed |
| CCTV camera | no size; image level per SEC-11 to SEC-13 | SPF VSS Standard v2.0 | confirmed |

## Gaps

Still without a source figure:

- SS 563 text itself (spacing, exit sign size and viewing distance). Only SCDF's quote of the 0.5 lux, 1 hour figure. Paid standard on the Singapore Standards shop; not tried in the second pass (host not on the reachable list).
- SS 531 lux tables (ELE-12). Paid standard, same shop.
- SS 555 Part 3 design rule for side-flash protection (ELE-15 gives BCA's 45 m drawing requirement only). Paid standard.
- Consumer (customer-owned) main switchroom, electrical riser and sub-distribution room sizes. Still no public Singapore norm found. SP's handbook covers only SP's own substation rooms (now in ELE-05) and the consumer switchroom's position (ELE-04).
- Generator room size, indoor fuel storage limits and flue location. Partly found, see below; room size and flue location still not found.
- Green Mark 2021 Energy Efficiency technical guide itself: the BCA URLs found (www1.bca.gov.sg .../20240101_energy_simplified_ver2.pdf and .../20210909_energy-technical-guide_r1.pdf) return 404; not opened. See below for the Super Low Energy part that was read.

Settled in the second pass (11 Dec 2026):
- SP substation trigger, siting, access, room sizes and consumer switchroom position (ELE-01 to ELE-05). Read in the SP handbook (Nov 2026).
- EMA licence threshold (ELE-06). Read in the EMA handbook (Jan 2010).
- Tall-building side flash (ELE-15): 45 m, not 48 m, in BCA circular APPBCA-2018-09.
- Security-by-Design threshold and the 2022 amendment (SEC-01). Read in the Order on sso.agc.gov.sg.
- COPIF mobile installation space and lead-in pipe counts, transcribed from COPIF 2018 (URL as ELE-19; information, not yet a numbered rule):
  - Residential (cl 7.12.3, page 54; Table 7.12.3, page 55): developments of 80 or more units provide mobile installation space when a mobile licensee asks: 80-200 units 24 m2; 201-600 units 36 m2; 601-1500 units 54 m2; over 1500 consult IMDA; minimum height 3 m. Cl 7.12.3: "If the relevant development consists of 80 or more residential units, the developer or owner shall, where required and notified by any mobile telecommunication licensee, provide ... mobile installation space".
  - Non-residential over 2,000 m2 (Table 8.8.3, page 68) and up to 2,000 m2 developments (Table 9.7.3, page 78), by total mobile coverage area (based on GFA): over 2,000 to 6,000 m2: 24 m2; over 6,000 to 20,000: 36 m2; over 20,000 to 100,000: 54 m2; over 100,000 to 200,000: 72 m2; over 200,000 consult IMDA; minimum height 3 m. Cl 8.8.3: "If the relevant development consists of 1 or more non-residential buildings with a total mobile coverage area of more than 2,000m2".
  - Lead-in and underground pipes, residential with no basement (Table 7.3.2, page 44): up to 60 units 6; 61-200: 8; 201-400: 10; 401-600: 12; 601-800: 14; 801-1000: 16; 1001-1500: 18. Non-residential over 2,000 m2 with no basement (Table 8.3.2, page 62), by MDF room size: under 30 m2: 8; 30 to under 40: 10; 40 to under 60: 14; 60 to under 80: 20; 80 to under 100: 24; 100 to under 120: 28; 120 to under 140: 32; 140 to under 160: 40; 160 or more: 48. Non-residential up to 2,000 m2 (cl 9.3.1, page 75): "A minimum of 6 continuous lead-in pipes and underground pipes", uPVC 110 mm nominal diameter to SS 272 (cl 9.3.2). Developments with basements follow cl 7.4 and 8.4 (not transcribed).
- SPF "Guidelines on Forced Entry Protection", published June 2026, opened. https://www.police.gov.sg/-/media/SPF/Knowledge-Hub/Infrastructure-Protection/Guidelines-on-Forced-Entry-Protection.pdf . Advisory guidance for high-risk facilities (Annex C, pages 17 to 18): "An effective perimeter fence should have a minimum height of 2.4m which includes the top guard and a minimum footing depth of 300mm"; "Provide only one personnel entry control point and one vehicle entry control point"; "Door of CA rooms should be minimally certified to LPS 1175, EN 1627 or equivalent"; "Adjacent wall(s) should meet the minimum requirements for 150 mm thick reinforced concrete wall for CA rooms". Worded as "should"; not a statutory requirement. Candidate new rule for the owner.
- Outdoor emergency generator fuel: SCDF Fire Code 2023, Clause 5.2.4b(3): "The maximum quantity of diesel permitted in the day tank is 1000 litres." The day tank must be double-skin steel or have an internal bund holding 100% of its contents (5.2.4b(1), (2)). Applies to outdoor emergency generators only. URL as ELE-07.
- Green Mark 2021 lighting: BCA Green Mark for Super Low Energy Buildings, R3 effective 1 Nov 2021 ("Fully integrated as part of GM 2021 EE"), Table 2A "Lighting Power Budget", page 34: for example offices SLE target 5 W/m2 against a reference budget of 12 W/m2; corridors 3 against 7; car parks 2 against 5; M&E rooms 4 against 10. Lighting controls "in accordance with SS 530: 2014". Voluntary scheme. https://isomer-user-content.by.gov.sg/338/c77287b4-5932-4ea6-9801-5c51e1e5182d/20210916_gm-sle_r307f8adcf2fad4e00b62c4c8dfc93ec15.pdf

Resolved since the draft (first pass): residential TER bands (ELE-22), riser size by building type (ELE-21), MDF room size table (ELE-23, ELE-33), "vital services" list (ELE-25), switch room fire rating (ELE-08), VSS image levels and retention (SEC-12, SEC-16), FCC and security workstations (SEC-15), EV Act commencement date (8 Dec 2023, ELE-16).

## Hosts

Reached and used (first pass): www.scdf.gov.sg, onemotoring.lta.gov.sg, www.lta.gov.sg, www.ura.gov.sg, www.police.gov.sg, www.imda.gov.sg, www1.bca.gov.sg, isomer-user-content.by.gov.sg.

Reached and used (second pass): www.spgroup.com.sg (SP handbook), www.ema.gov.sg (EMA handbook), sso.agc.gov.sg (Designation Order and Planning (Development) Rules 2008), www1.bca.gov.sg (circulars list) and isomer-user-content.by.gov.sg (BCA circulars APPBCA-2018-09 and APPBCA-2025-14, GM SLE), www.police.gov.sg (Forced Entry guidelines).

Second-pass notes on hosts:
- info.corenet.gov.sg: now reachable, but the corenet copy of the SS 555 circular (/media/2187049/circular-ss555-2018.pdf) returns 404 there. The same circular was found on BCA's content server instead. The MHA notice on IPA was not needed once the Order was read.
- corenet.gov.sg (bare host, no "www."): refused by the proxy (seen as a side request while fetching from Statutes Online). Not needed.
- www.bca.gov.sg: now reachable, but /Circular.html returned 503. Not needed; www1.bca.gov.sg lists the circulars.
- www1.bca.gov.sg: the old Green Mark 2021 document paths (/docs/default-source/docs-corp-buildsg/sustainability/...) return 404.

Still not reached and holding needed documents:
- www.singaporestandardseshop.sg: SS 563, SS 531, SS 555 (ELE-10, ELE-12, ELE-15). Paid standards; not tried.
- mha.gov.sg: "Protecting infrastructure" page (SEC-02). Not tried; SPF page used instead.
- www.onemotoring.lta.gov.sg (with "www."): LTA "Minimum_EV_Charging_Provisions.pdf". Tried in the first pass; refused. Not needed, LTA pages cover it.

Downloaded source files: first pass in /tmp/claude-0/-home-user-storeybook/4c4e497d-04f1-5531-a64c-fc67213fe8a0/scratchpad/src/electrical-security/ ; second pass in /tmp/claude-0/-home-user-storeybook/4c4e497d-04f1-5531-a64c-fc67213fe8a0/scratchpad/src2/electrical-security/ .
