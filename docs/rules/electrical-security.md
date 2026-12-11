# Electrical and security specialist: Singapore rules (verified against source)

Scope: electrical rooms, lighting, emergency lighting, lightning protection, EV charging, telecom rooms and risers, building security and CCTV, at concept and schematic level.
Status: DRAFT for owner approval. Checked at source on 11 Dec 2026. Nothing here goes into the app until the owner approves it rule by rule.
Source draft: docs/rules-drafts/electrical-security.md (every rule was "search snippet only").

## Summary

| Status | Count | Ids |
|---|---|---|
| CONFIRMED | 20 | ELE-07, 09, 10, 11, 14, 16, 19, 22, 24, 25, 27; SEC-02, 03, 04, 05, 08, 09, 10, 13, 14 |
| CORRECTED | 13 | ELE-08, 13, 17, 18, 20, 21, 23, 26, 28; SEC-06, 07, 11, 12 |
| NOT FOUND | 9 | ELE-01, 02, 03, 04, 05, 06, 12, 15; SEC-01 |
| NEW (read at source) | 9 | ELE-29 to ELE-34; SEC-15 to SEC-17 |

All 42 draft rules were checked. None is left unchecked.

The three claims the owner flagged:
- **Security-by-Design threshold (SEC-01): NOT FOUND.** The figure (100,000 m2) lives in the Designation Order on sso.agc.gov.sg and in an MHA letter on info.corenet.gov.sg. Both hosts are blocked. The SPF Guide for Responsible Person (Sep 2025) confirms the 1 Jan 2020 date but words it as developments that "start/proposed to start construction on or after 1 January 2020", and gives no floor area figure.
- **Escape-route emergency lighting 0.5 lux for 1 hour (ELE-10): CONFIRMED** in SCDF's own Fire Code 2023 explanatory note to Clause 8.1.1b. The SS 563 text itself was not read (Singapore Standards shop blocked).
- **LTA EV charging (ELE-16, ELE-17): 1.3 kVA per lot and 20% active are CONFIRMED.** But the draft's example was wrong: 7.4 kW chargers at about 1 in 5 lots is what the passive capacity supports. The active provision is about 1 in 25 lots.

## How to read the labels

- **Status.** CONFIRMED: the figure was read in the primary document. CORRECTED: the primary document says something different; the old figure is noted. NOT FOUND: the document could not be reached, or it was opened and the rule is not there. NEW: a rule not in the draft, read at source while checking.
- **Citation.** Document, edition or date, clause or table, page where the source is a PDF, URL, and a short quote.
- Pages for PDFs are the printed page numbers unless "PDF page" is stated. Fire Code 2023 is a web page, so there are no page numbers; the clause is given.

## Rules

### Electrical supply and rooms

**ELE-01. Substation needed above 280 kVA.** If the development's load exceeds 280 kVA (400 A), the owner must provide a substation for SP to install its equipment.
- Status: **NOT FOUND.** The SP handbook is on www.spgroup.com.sg, which is blocked. Not opened.
- Related, not the same rule: LTA uses the same 280 kVA figure as a trigger for EV charging ("an increase of the approved electrical load to more than 280 kilo-volt ampere (kVA)", OneMotoring, Minimum EV Charging Provisions). That does not confirm the substation obligation.

**ELE-02. Owner builds the substation and agrees the site with SP first.**
- Status: **NOT FOUND.** SP handbook, www.spgroup.com.sg blocked.

**ELE-03. Substation needs vehicle access from the main road.**
- Status: **NOT FOUND.** SP handbook, www.spgroup.com.sg blocked.

**ELE-04. Consumer LV switchroom next to the SP substation, same level.**
- Status: **NOT FOUND.** The only copy cited was on a third-party host (bengbeng.com.sg). Not used. The SP handbook is on www.spgroup.com.sg, blocked.

**ELE-05. Substation room size depends on load and SP drawing type.**
- Status: **NOT FOUND.** Only Scribd and mirror copies were cited. Not used. SP host blocked. Do not use any size from the draft.

**ELE-06. Licence needed above 45 kVA (non-domestic).**
- Status: **NOT FOUND.** The EMA handbook is on www.ema.gov.sg, which is blocked.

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
- Status: **NOT FOUND.** The figures come from SS 531, which is sold on the Singapore Standards shop (blocked). The draft's sources were secondary. Green Mark ENRB 2017 (see ELE-13) names "SS 531 - 1 : 2006" as the reference, so that edition is at least the one Green Mark uses, but the lux table was not seen.

**ELE-13. Green Mark points to SS 531 for lighting levels.** Green Mark for Existing Non-Residential Buildings 2017 checks that measured indoor lighting levels meet the recommended average lux in SS 531:2006 Part 1 (or CP 38:1999), over at least 90% of occupied areas. It uses SS 531 Clause 5 for minimum colour rendering index. Lighting power is scored against the baseline in its own Annex A.
- Status: **CORRECTED.** The draft said Green Mark uses SS 531 for glare rating and SS 530 for lighting power density. At source, this document uses SS 531 for lux levels and colour rendering (CRI), not glare, and its own Annex A for the power baseline. SS 530 was not seen in it.
- Source: BCA Green Mark ENRB 2017 (updated 16 Jan 2020), section 4.5 Lighting Quality, page 19: "The measured indoor lighting levels should comply with the recommended illuminance (average lux level) stated in SS 531 : 2006"; "Extent of coverage: at least 90% of the occupied areas". Section 2.4: "Please refer to Annex A for the baseline of lighting power budget." https://isomer-user-content.by.gov.sg/338/c92b6e3a-3788-4038-a1ba-f0ea3b054e4f/gm-enrb2017_simplified_11feb2020(latest)_to-upload557e2345571f4fa2829943b3ee3435d5.pdf
- Note: this is the existing-buildings scheme from 2017. The current Green Mark 2021 for new buildings was not checked.

### Lightning protection

**ELE-14. Lightning protection to SS 555, at least Class III.** A lightning protection system is deemed to comply with the Building Control Regulations (Fifth Schedule, Section L) if it is designed and installed to SS 555 Parts 1, 2 and 3, and is at least Class III. Plans for building works submitted on or after 1 Dec 2021 must meet SS 555:2018 Amendment No. 1.
- Status: **CONFIRMED.** The draft's line about a Certificate of Supervision (CSC03) was not seen in either document and has been removed.
- Source: BCA Approved Document (Acceptable Solutions), Version 7.08, October 2025, paragraph L.3.1, page 39 of 62: "(b) is of a minimum level of Class III lightning protection system as described under SS 555". https://isomer-user-content.by.gov.sg/338/9b829cff-5743-47b1-8fbf-b4c8f426d6df/approved-document-v7-07.pdf (file name says v7-07; the cover says Version 7.08). BCA circular APPBCA-2021-09, 1 June 2021, para 2: plans submitted "on or after 1 December 2021 must comply with the relevant requirements in Amendment No. 1". https://isomer-user-content.by.gov.sg/338/508d6c41-63f7-4dc5-b341-8bf76c9e9303/circular-amendment-1-ss555-cop-for-protection-against-lightning.pdf

**ELE-15. Side protection on tall buildings (48 m).**
- Status: **NOT FOUND.** Section L of the current Approved Document (V7.08, Oct 2025) was read in full. It has no 48 m side-flash provision. The figure may come from an older edition or from SS 555 itself (Singapore Standards shop blocked). Do not use.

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

**SEC-01. When Security-by-Design is mandatory (100,000 m2 from 1 Jan 2020).**
- Status: **NOT FOUND.** The Infrastructure Protection (Designation of Special Developments) Order 2018 is on sso.agc.gov.sg (blocked). The MHA notice cited in the draft redirects to info.corenet.gov.sg (blocked). mha.gov.sg is blocked.
- What was read: SPF, IPA Guide for Responsible Person (as at Sep 2025), paras 42 and 45, pages 14 to 15. Large buildings are identified by "the size of the development (in terms of gross floor area), its intended use (based on URA's approved use) and its location (based on URA's Planning Areas)". Designation covers "all new developments that start/proposed to start construction on or after 1 January 2020." No floor area figure is given. So the 1 Jan 2020 date is confirmed, but tied to the start of construction, not to the date planning permission is granted as the draft said. The 100,000 m2 figure and the 2022 amendment are unverified. https://www.police.gov.sg/docs/spf/spf/archived/2021-10-29/cps/sdsi/guide_for-responsible_person.pdf
- Until the Order is read: ask the user whether MHA has designated, or is likely to designate, the project. Do not apply a floor area threshold.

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

1. What is the expected electrical load, or the building use and gross floor area so it can be estimated? (ELE-01 is unverified; the 280 kVA figure is confirmed only as an EV-charging trigger, ELE-16.)
2. Is a backup generator wanted or required (fire systems, data, essential services)? Is the building sprinklered? (ELE-07, ELE-08.)
3. Residential or non-residential, single-user or multi-tenant, total usable floor area, and how many units per building and per riser? (COPIF rooms and risers, ELE-20 to ELE-26, ELE-33, ELE-34.)
4. How many basement levels, and is the site flood-prone? (MDF room and TER location, ELE-24.)
5. Does the building house vital services (hospital, port of entry, police or fire station, utility plant, third-party data centre, key financial centre)? (ELE-25.)
6. How many car and motorcycle lots, is this new build, a 50% GFA increase or a load increase above 280 kVA, and is it a URA CBDI or SDI scheme application? (ELE-16 to ELE-18.)
7. What is the Fire Code purpose group, accessible floor area excluding car parks, occupant load and habitable height, and will there be a fire lift or engineered smoke control? (FCC, ELE-27, ELE-29.)
8. Has MHA designated, or told you it may designate, the project as a Special Development? (SEC-01 to SEC-03. Do not apply a floor area threshold until the Order is read.)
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
| 22 kV switchroom (SP) | removed: old size not verified | SP handbook (blocked) | not found |
| CCTV camera | no size; image level per SEC-11 to SEC-13 | SPF VSS Standard v2.0 | confirmed |

## Gaps

Still without a source figure:

- SP substation, transformer room and consumer switchroom sizes, access road width, the 280 kVA substation trigger (ELE-01 to ELE-05). SP host blocked.
- EMA licence threshold (ELE-06). EMA host blocked.
- SS 563 text itself (spacing, exit sign size and viewing distance). Only SCDF's quote of the 0.5 lux, 1 hour figure. Singapore Standards shop blocked.
- SS 531 lux tables (ELE-12). Singapore Standards shop blocked.
- Tall-building side flash protection (ELE-15): not in the current Approved Document.
- Security-by-Design floor area threshold and the 2022 amendment (SEC-01). Order on sso.agc.gov.sg blocked.
- Main switchroom, electrical riser and sub-distribution room sizes. No public Singapore norm found.
- Generator room size, fuel storage limits and flue location.
- COPIF mobile installation space sizes and lead-in pipe counts (in COPIF 2018 Tables 7.12.3, 8.8 and 9.7; not transcribed here yet).
- SPF "Guidelines on Forced Entry Protection" (link found on police.gov.sg; not opened).
- Green Mark 2021 lighting requirements (only GM ENRB 2017 read).

Resolved since the draft: residential TER bands (ELE-22), riser size by building type (ELE-21), MDF room size table (ELE-23, ELE-33), "vital services" list (ELE-25), switch room fire rating (ELE-08), VSS image levels and retention (SEC-12, SEC-16), FCC and security workstations (SEC-15), EV Act commencement date (8 Dec 2023, ELE-16).

## Hosts

Reached and used: www.scdf.gov.sg, onemotoring.lta.gov.sg, www.lta.gov.sg, www.ura.gov.sg, www.police.gov.sg, www.imda.gov.sg, www1.bca.gov.sg, isomer-user-content.by.gov.sg.

Still blocked and holding needed documents:
- www.spgroup.com.sg: SP "How to Apply for Electricity Connection" handbook (ELE-01 to ELE-05). Not tried, per instructions.
- www.ema.gov.sg: EMA licence handbook (ELE-06). Not tried, per instructions.
- sso.agc.gov.sg: Infrastructure Protection (Designation of Special Developments) Order 2018 and amendments (SEC-01). Not tried, per instructions.
- info.corenet.gov.sg: MHA/SPF notice on IPA implementation (SEC-01), BCA LPS circular APPBCA-2025-14. Tried; refused by the proxy (www.corenet.gov.sg links redirect there).
- www.bca.gov.sg: old Approved Document and GEBSS copies. Tried; refused. Current copies were found on isomer-user-content.by.gov.sg and police.gov.sg instead.
- www.singaporestandardseshop.sg: SS 563, SS 531, SS 555 (ELE-10, ELE-12, ELE-15). Not tried.
- mha.gov.sg: "Protecting infrastructure" page (SEC-02). Not tried; SPF page used instead.
- www.onemotoring.lta.gov.sg (with "www."): LTA "Minimum_EV_Charging_Provisions.pdf". Tried; refused. Not needed, LTA pages cover it.

Downloaded source files are in /tmp/claude-0/-home-user-storeybook/4c4e497d-04f1-5531-a64c-fc67213fe8a0/scratchpad/src/electrical-security/.
