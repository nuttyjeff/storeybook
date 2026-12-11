# Electrical and security specialist: Singapore rules

Scope: electrical rooms, lighting, emergency lighting, lightning protection, EV charging, telecom rooms and risers, building security and CCTV, at concept and schematic level.
Status: DRAFT for owner approval, 11 Dec 2026. Nothing here goes into the app until the owner approves it rule by rule.
Read this first: every page fetch failed (see "Blocked hosts"), so no rule below was read at source. Every rule is "search snippet only" and must be checked against the document before approval.

## How to read the labels

- **How known.** "Read at source" means the page was opened and the figure seen. "Search snippet only" means the figure came from a web search result and the page could not be opened. In this draft every rule is "search snippet only".
- **Secondary.** Marked where the snippet came from a non-government copy (Scribd, Studocu, vendor blog, law firm note) because no primary page surfaced.
- **Confidence.** High: primary source, unambiguous figure. Medium: primary source in the snippet, but edition or context needs checking. Low: secondary source, draft document, partial table or conflicting versions.

## Rules

### Electrical supply and rooms

**ELE-01. Substation needed above 280 kVA.** If the development's load exceeds 280 kVA (400 A), the owner must provide a substation for SP to install its equipment. Below that, supply comes from SP's low-voltage network.
- When: any development; decide early from the expected load.
- Source: SP Group, "How to Apply for Electricity Connection" handbook (January 2026 edition in search listing). https://www.spgroup.com.sg/dam/jcr:66289889-80d2-4559-a479-a804d5323f19/How%20to%20Apply%20for%20Electricity%20Connection%20-%20Jan%2026.pdf
- How known: search snippet only. Confidence: medium.

**ELE-02. Owner builds the substation and agrees the site with SP first.** The substation site is provided and built by the applicant at its own cost. The applicant must consult SP on the substation site before detailed design of the substation building, and must consider noise to neighbouring developments when choosing the site. The substation may be a separate building or part of a larger building.
- When: any development over the ELE-01 threshold.
- Source: SP Group handbook, as ELE-01 (snippet wording also seen in older SP PowerGrid editions). https://www.spgroup.com.sg/dam/jcr:66289889-80d2-4559-a479-a804d5323f19/How%20to%20Apply%20for%20Electricity%20Connection.pdf
- How known: search snippet only. Confidence: medium.

**ELE-03. Substation needs vehicle access from the main road.** The substation plan checklist asks for proper vehicular access to the substation from the main road and for the access road to be shown. No width was visible.
- When: any substation.
- Source: SP Group handbook, substation layout checklist for architectural plans (appendix numbering seen as Appendix 16 in one copy), URL as ELE-02.
- How known: search snippet only. Confidence: medium.

**ELE-04. Consumer LV switchroom next to the SP substation, same level.** The consumer's LT (low tension) switchroom shall be at the same level as, and adjacent to, the SP substation.
- When: any development with an SP substation.
- Source: SP PowerGrid handbook, older edition (copy on a third-party host). https://www.bengbeng.com.sg/downloads/sp_guide.pdf . Secondary copy; check the January 2026 SP edition.
- How known: search snippet only. Confidence: low.

**ELE-05. Substation room size depends on load and SP drawing type.** One older handbook edition tables substation type by load (for example up to 1,000 kVA at 400/230 V from a 6.6 kV or 22 kV primary) and lists a 22 kV switchroom of 7.6 m x 6.2 m x 5.6 m. Later editions change the kW bands (4,250 kW versus 5,000 kW at 22 kV). A third-party copy gives a maximum of 5,000 kVA per substation on the 400 V system.
- When: placeholder sizing only, until the current SP drawings are read.
- Source: SP PowerGrid handbook, older editions (Scribd, zdocs, idoc mirrors). https://www.scribd.com/document/756733352/2009-How-to-Apply-for-Electricity-Connection
- How known: search snippet only, secondary, conflicting versions. Confidence: low. Do not use as a check until confirmed.

**ELE-06. Licence needed above 45 kVA (non-domestic).** A non-domestic electrical installation with an approved load above 45 kVA (about 63 A three-phase at 400 V) needs an EMA electrical installation licence. Hazardous-trade installations need one at any load. Purely domestic installations are exempt.
- When: any non-domestic building; affects who must design and run the installation, not the room layout.
- Source: EMA, "Application for Electrical Installation Licence" handbook. https://www.ema.gov.sg/content/dam/corporate/resources/educational-materials/handbook/handbook-pdfs/english/EMA-Resources-Educational-Materials-Handbook-Application-Electrical-Installation-Licence.pdf
- How known: search snippet only. Confidence: medium.

**ELE-07. Emergency generator and fire-resistant cables.** Where an emergency generator is the secondary power source, it must comply with SS 535. Power cables to equipment that must run during a fire must be fire resistant to SS 299. Mechanical ventilation serving emergency generator rooms must itself have a secondary power supply.
- When: any building that needs a secondary power source for fire safety systems.
- Source: SCDF Fire Code 2023, Clause 5.2 "Primary and Secondary Power Supplies". https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-5-electrical-power-supplies/clause-5.2-primary-and-secondary-power-supplies
- How known: search snippet only. Confidence: medium.

**ELE-08. Generator room and switch room fire separation.** The Fire Code 2023 tables list a 2-hour fire resistance rating for generator rooms and either 2 hours or a lower rating for switch rooms, depending on the table column. The column headings were not visible.
- When: any building with these rooms.
- Source: SCDF Fire Code 2023, related tables of Chapter 6 (snippet). https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-6-firefighting-systems/related-tables-and-diagrams-of-chapter-6
- How known: search snippet only, partial table. Confidence: low.

### Lighting

**ELE-09. Emergency lighting on escape routes.** The Fire Code requires exit lighting with a secondary power source. It does not state the figures itself: minimum illuminance, luminaire spacing and battery duration follow SS 563 (Clause 8.1, and 8.1.5b for duration).
- When: all buildings under the Fire Code.
- Source: SCDF Fire Code 2023, Clause 8.1 "Exit Lighting and Exit Sign". https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-8-emergency-lighting-voice-communication-systems/clause-8.1-exit-lighting-and-exit-sign
- How known: search snippet only. Confidence: medium.

**ELE-10. Escape-route emergency lighting: 0.5 lux for 1 hour.** Horizontal illuminance on the centre line of any escape route shall be at least 0.5 lux at floor level for at least 1 hour (SS 563, as quoted from an SCDF explanatory note).
- When: all escape routes.
- Source: SS 563 via an SCDF explanatory note, quoted by a Singapore vendor (https://www.brite.sg/post/the-ultimate-emergency-lighting-scdf-ss-563-compliance-checklist-for-singapore-mcsts) and a Scribd copy of Fire Code Chapter 8. Secondary.
- How known: search snippet only, secondary. Confidence: low. Needs the SS 563 text.

**ELE-11. Exit and directional signs follow SS 563.** Legends, dimensions, design and installation of electrically powered exit and directional signs shall comply with SS 563. Graphic or text directional signs are both allowed.
- When: all buildings under the Fire Code.
- Source: SCDF circular, Amendments to Fire Code 2023 (2nd batch), Clause 8.1.7e. https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/downloads/circulars/circular-amendments-to-fire-code-2023-2nd-batch-of-amendments.pdf
- How known: search snippet only. Confidence: medium.

**ELE-12. Office lighting levels (maintained).** Writing, reading and data processing: 500 lux. CAD workstations and conference rooms: 500 lux. Filing and copying: 300 lux. Technical drawing: 750 lux.
- When: advice on lighting by room type in offices.
- Source: SS 531 Part 1 (2006 edition), as tabulated by A*STAR and a Singapore design firm (https://www.a-star.edu.sg/nmc/news-articles/news-and-articles/research-spotlight/working-from-home-are-the-lighting-conditions-ideal, https://www.screed.com.sg/the-ultimate-office-lighting-design-guide/). Secondary. Current SS 531 edition not confirmed.
- How known: search snippet only, secondary. Confidence: low.

**ELE-13. Green Mark points to SS 531 for lighting levels and glare.** BCA Green Mark uses SS 531 for recommended illuminance and glare rating, and SS 530 for lighting power density. The Green Mark for Existing Non-Residential Buildings 2017 checks measured average lux against SS 531 over at least 90% of occupied areas.
- When: projects seeking Green Mark.
- Source: BCA Green Mark ENRB 2017 (https://isomer-user-content.by.gov.sg/338/c92b6e3a-3788-4038-a1ba-f0ea3b054e4f/gm-enrb2017_simplified_11feb2020(latest)_to-upload557e2345571f4fa2829943b3ee3435d5.pdf); Green Mark technical guide.
- How known: search snippet only. Confidence: medium.

### Lightning protection

**ELE-14. Lightning protection to SS 555, at least Class III.** A lightning protection system designed and installed to SS 555 is deemed to comply with the Building Control Regulations (Fifth Schedule, Section L). Plans submitted on or after 1 Dec 2021 must meet SS 555:2018 Amendment No. 1. The system must be at least Class III. A Certificate of Supervision (CSC03) is submitted at TOP or CSC stage.
- When: all buildings needing building plan approval. Planning item: roof air terminals and down conductors.
- Source: BCA Approved Document (https://www.bca.gov.sg/publications/BuildingControlAct/others/Approveddocument.pdf); BCA circular APPBCA-2021-09 (https://isomer-user-content.by.gov.sg/338/508d6c41-63f7-4dc5-b341-8bf76c9e9303/circular-amendment-1-ss555-cop-for-protection-against-lightning.pdf); BCA circular on LPS plans, 1 Sep 2025, APPBCA-2025-14 (https://info.corenet.gov.sg/docs/default-source/bca-circulars/lps-circular_finalr1_29082025.pdf).
- How known: search snippet only. Confidence: medium.

**ELE-15. Side protection on tall buildings.** Air termination for lightning flashes to the vertical sides of the building is provided down to a height of 48 m, to SS 555. The snippet wording is ambiguous on whether this means the top part of buildings over 48 m.
- When: tall buildings.
- Source: BCA Approved Document, guidance on lightning protection. URL as ELE-14.
- How known: search snippet only. Confidence: low.

### EV charging

**ELE-16. EV passive provision: 1.3 kVA per lot.** Developments carrying out specified building or electrical works must provide power capacity of at least 1.3 kVA for every car and motorcycle lot, for future chargers.
- When: new developments and developments with specified building or electrical works, under the Electric Vehicles Charging Act.
- Source: LTA, "Minimum EV charging provisions" (OneMotoring) and LTA EV Charging Bill factsheet, Nov 2022. https://onemotoring.lta.gov.sg/content/onemotoring/home/owning/electric-vehicle-charging/minimum-ev-charging-provisions.html , https://www.lta.gov.sg/content/ltagov/en/newsroom/2022/11/news-releases/introduction_of_EV_charging_bill.html
- How known: search snippet only. Confidence: medium.

**ELE-17. EV active provision: 20% of passive.** The total power of installed EV chargers must be at least 20% of the passive provision. LTA's example: about one 7.4 kW smart charger per 5 lots. Developments with fewer than 8 car and motorcycle lots are exempt from the active requirement.
- When: as ELE-16.
- Source: as ELE-16.
- How known: search snippet only. Confidence: medium.

**ELE-18. Government Land Sales sites may have their own EV condition.** A URA template for some sites requires at least 15% of car park lots to support 7 kW three-phase AC Type 2 chargers, with at least 1% fitted with chargers.
- When: only where the site's sale conditions say so. Ask the user.
- Source: URA, Appendix 2-6 "Electric Vehicles (EVs) Charging Infrastructure Provision" template. https://www.ura.gov.sg/-/media/Corporate/Guidelines/Development-control/Commercial/4-EV-Template.pdf
- How known: search snippet only. Confidence: low (scope and date unclear).

### Telecom (IMDA COPIF)

**ELE-19. COPIF spaces are required.** The Code of Practice for Info-communication Facilities in Buildings (COPIF 2018, effective 15 Dec 2018) requires the developer to provide space and facilities for telecom licensees: MDF room, Telecom Equipment Room (TER), Mobile Installation Space (MIS), risers and underground lead-in pipes. The COPIF Guidelines give the detailed specifications.
- When: all developments.
- Source: IMDA, COPIF 2018 and overview. https://www.imda.gov.sg/regulations-and-licensing-listing/code-of-practice-for-info-communication-facilities-in-buildings , https://www.imda.gov.sg/-/media/imda/files/regulations-and-licensing/regulations/codes-of-practice/codes-of-practice-infocomm/copif/copif-overview.pdf
- How known: search snippet only. Confidence: medium.

**ELE-20. Telecom risers in every non-residential multi-storey building.** Telecommunication risers shall be provided in every non-residential multi-storey building, with a cable route (pre-laid microducts) from the riser to each unit on each floor. Chapter 13 of COPIF 2018 gives riser details.
- When: non-residential buildings of more than one storey.
- Source: IMDA COPIF 2018. https://www.imda.gov.sg/-/media/imda/files/regulation-licensing-and-consultations/consultations/completed-consultations/consultation-papers/11/copif-2018.pdf
- How known: search snippet only. Confidence: medium.

**ELE-21. Telecom riser minimum size.** Each telecom riser is at least 600 mm wide x 450 mm deep, or 800 mm x 600 mm. Which size applies to which building was not visible. IMDA's 2026 consultation proposes keeping 600 x 450 mm.
- When: as ELE-20.
- Source: IMDA COPIF 2018 table (URL as ELE-20); IMDA 2026 COPIF consultation paper (https://www.imda.gov.sg/-/media/imda/files/regulations-and-licensing/regulations/consultations/2026/public-consultation-on-the-review-of-the-copif/copif-consult-paper.pdf).
- How known: search snippet only. Confidence: low.

**ELE-22. Residential TER size grows with unit count.** For multi-storey residential developments the TER minimum floor area steps up with the number of units: 4, 5, 6, 8 and 10 m² across bands from 11-30 units to 301-600 units. The intermediate band limits were not visible.
- When: multi-storey residential.
- Source: IMDA COPIF 2018 / COPIF Guidelines 2018 table. https://www.imda.gov.sg/-/media/imda/files/regulation-licensing-and-consultations/consultations/completed-consultations/consultation-papers/11/guidelines-2018.pdf
- How known: search snippet only, partial table. Confidence: low.

**ELE-23. Non-residential MDF room minimum 3 m x 2 m x 3.5 m high.** The 2018 consultation paper states the non-residential minimum MDF room as 3 m long x 2 m wide x 3.5 m high (cited for the second MDF room, which must meet the non-residential minimum).
- When: non-residential buildings.
- Source: IMDA, second public consultation on COPIF review, 20 Apr 2018 (draft). https://www.imda.gov.sg/-/media/imda/files/inner/pcdg/consultations/consultation-paper/second-public-consultation-on-the-review-of-the-copif/2018-copif-2nd-consultation-20april2018-.pdf
- How known: search snippet only, draft document. Confidence: low.

**ELE-24. MDF room on the 1st or 2nd storey.** With no basement or one basement, the MDF room is on the first or second storey. With more than one basement, it may go on the uppermost basement if flood conditions are met, including relocating it upward at the owner's cost after a flood outage. Older editions (2000, 2006) also say street or first-floor level, with the topmost basement allowed only for multi-basement buildings.
- When: all developments.
- Source: IMDA COPIF 2018 consultation draft (URL as ELE-23); COPIF 2000 and 2006 Addendum (https://www.imda.gov.sg/-/media/imda/files/regulation-licensing-and-consultations/frameworks-and-policies/interconnection-and-access/idas-requirements-to-be-included/code-of-practice-for-infocomm/14-copifaddendumsep06.pdf).
- How known: search snippet only. Confidence: medium (consistent across editions, final 2018 wording not seen).

**ELE-25. Two MDF rooms for buildings with vital services.** Buildings that house vital services must provide a dual set of telecom infrastructure (MDF room and cable systems) for network resilience.
- When: buildings housing vital services; ask the user.
- Source: IMDA COPIF industry briefing. https://imda.gov.sg/-/media/imda/files/regulation-licensing-and-consultations/licensing/licenses/industry-briefing.pdf
- How known: search snippet only. Confidence: low (threshold for "vital services" not seen).

**ELE-26. Pending change: small single-user non-residential.** IMDA's 2026 consultation proposes removing the MDF room and related space requirements for single-user non-residential developments under 2,000 m² usable floor area. This is a proposal, not law.
- When: inform the user only; do not apply.
- Source: IMDA 2026 COPIF consultation paper, URL as ELE-21.
- How known: search snippet only. Confidence: medium (as a statement that the proposal exists).

### Fire command centre (houses fire and building systems)

**ELE-27. When a Fire Command Centre is needed.** A Fire Command Centre (FCC) is required in large buildings of Purpose Groups III (not primary schools, secondary schools or junior colleges), IV, V, VI, VII and VIII with an area over 5,000 m² or an occupant load over 1,000 persons.
- When: as stated. Shared with the architecture specialist; listed here because it houses fire and security panels.
- Source: SCDF Fire Code 2023, Clause 8.2 "Emergency Voice Communication System and Fire Command Centre (FCC)". https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-8-emergency-lighting-voice-communication-systems/clause-8.2-emergency-voice-communication-system-and-fire-command-centre-fcc
- How known: search snippet only. Confidence: medium.

**ELE-28. FCC size and location.** The FCC holds all fire system terminals and panels plus a free working space of at least 6 m² with a minimum clear width of 2 m, not obstructed by the door swing. It is on the same level as the fire engine accessway. The travel distance between the FCC door and the fire lift lobby door at the designated storey must not exceed 5 m. Without a fire lift lobby, it is near the fire engine accessway or access road.
- When: whenever ELE-27 applies.
- Source: as ELE-27.
- How known: search snippet only. Confidence: medium.

### Security

**SEC-01. When Security-by-Design is mandatory.** A new development is designated a Special Development under the Infrastructure Protection Act if its planning permission is granted on or after 1 Jan 2020 and authorises at least 100,000 m² of floor area. MHA also weighs intended use and location as proxies for footfall. The Order was amended in 2022.
- When: check at the start of any large project.
- Source: Infrastructure Protection (Designation of Special Developments) Order 2018, S 819/2018, amended by S 581/2022. https://sso.agc.gov.sg/SL/IPA2017-S819-2018 ; MHA/SPF notice on IPA implementation on CORENET (https://info.corenet.gov.sg/docs/default-source/others/implementation-of-ipa-to-enhance-building-security_corenetv6march.pdf).
- How known: search snippet only. Confidence: medium.

**SEC-02. The Minister can also designate other buildings.** Beyond the floor area order, new buildings that house essential services, are iconic, or have high public footfall can be designated by the Minister for Home Affairs as Special Developments or Special Infrastructures.
- When: ask the user if the building is iconic, high footfall or houses essential services.
- Source: MHA, "Protecting infrastructure" (https://mha.gov.sg/what-we-do/managing-security-threats/protecting-infrastructure); SPF, "Special Developments / Special Infrastructures" (https://www.police.gov.sg/knowledge-hub/infrastructure-protection/special-developments-special-infrastructures).
- How known: search snippet only. Confidence: medium.

**SEC-03. Security-by-Design process and timing.** For a designated building, a security plan (threat, vulnerability and risk assessment, blast effects analysis, and a Security Protection Plan) is prepared by an approved competent person. Building works may start only after the Commissioner of Infrastructure Protection approves the plan. One law-firm note says review typically takes 9 to 12 months.
- When: designated developments (SEC-01, SEC-02).
- Source: SPF, IPA "Guide for Responsible Person" (2018, 2021 and Sep 2025 versions) (https://www.police.gov.sg/-/media/Spf/Files/Resources/Infrastructure-Protection/Guide-for-Responsible-Person_29Nov2018.pdf); WongPartnership LegisWatch on IPA SBD framework (secondary, for the 9 to 12 months: https://www.wongpartnership.com/upload/medias/KnowledgeInsight/document/9070/LegisWatch-InfrastructureProtectionAct_TheNewRegulatoryFrameworkforSecurity-by-Design.pdf).
- How known: search snippet only. Confidence: medium for the process, low for the duration.

**SEC-04. Security plans show these items on the drawings.** A security plan maps the building footprint, perimeter, access points, security control rooms, restricted areas and locations of critical assets.
- When: designated developments; good practice for others.
- Source: SPF, IPA Guide for Responsible Person (Sep 2025 version). https://police.gov.sg/-/media/SPF/Archived/2021-10-29/CPS/SDSI/Guide_for-Responsible_Person.pdf
- How known: search snippet only. Confidence: medium.

**SEC-05. GEBSS is a menu, not a mandate.** The Guidelines for Enhancing Building Security in Singapore (MHA, first issued 2010, updated since) offer a menu of good practice. Owners choose measures by their own risk. It uses layered protection: Deter, Detect, Delay, Deny and Respond.
- When: any building where the user asks for security advice.
- Source: MHA GEBSS, official copies at police.gov.sg and bca.gov.sg. https://www.police.gov.sg/-/media/SPF/Archived/2021-10-29/CPS/Building-Security/GEBSS.pdf , https://www.bca.gov.sg/publications/buildingsecurity/others/bldg_security.pdf
- How known: search snippet only. Confidence: medium.

**SEC-06. Four security zones.** Zone the building as public space, controlled employee space, restricted operational space, and critical asset areas. Examples from SPF: lobbies and reception unrestricted; offices and loading docks controlled; restricted zones limited to designated staff.
- When: any building with a security layer.
- Source: GEBSS (URLs as SEC-05); SPF IPA Guide for Responsible Person (URL as SEC-04).
- How known: search snippet only. Confidence: medium.

**SEC-07. Keep public car parks out of the tower footprint.** Segregate public and private car parks, and place public parking entirely outside the footprint of the main tower blocks where possible. Where land prevents a large standoff buffer, use gantries or security gates at entry points instead.
- When: buildings with car parks, especially high footfall.
- Source: GEBSS (URLs as SEC-05), via snippet and a Scribd copy.
- How known: search snippet only. Confidence: medium.

**SEC-08. Standoff distance is the main defence against vehicle bombs.** Standoff is the single most important factor against vehicle-borne explosives, so site drop-off points, car parks and loading bays away from the building. GEBSS gives no fixed distance in the snippets seen.
- When: concept massing and site layout.
- Source: GEBSS (Studocu copy). https://www.studocu.com/ph/document/far-eastern-university/architecture/bca-gebss-guidelines-for-enhancing-building-security-in-singapore/150436000 . Secondary.
- How known: search snippet only, secondary. Confidence: low.

**SEC-09. Car park and loading bay entries: anti-ram barrier plus control.** Car park ingress points need anti-ramming barriers backed by CCTV, with checkpoints automated or staffed by trained security. The loading bay entrance needs an anti-ramming barrier plus access control or guards. Barrier ratings draw on ISO IWA 14.
- When: buildings with vehicle entries.
- Source: GEBSS, BCA-hosted copy (https://www.bca.gov.sg/publications/buildingsecurity/others/bldg_security.pdf); loading bay item from Studocu copy (secondary); IWA 14 reference from police.gov.sg snippet.
- How known: search snippet only. Confidence: medium (car park), low (loading bay).

**SEC-10. No parking lots against columns, load-bearing walls or the FCC.** Avoid lots next to columns, load-bearing walls or critical areas such as the fire control centre, and separate them with a physical barrier.
- When: car parks inside or under the building.
- Source: GEBSS (Studocu copy, URL as SEC-08). Secondary.
- How known: search snippet only, secondary. Confidence: low.

**SEC-11. CCTV at entrances and lobbies.** Entrances and lobbies are the most vulnerable parts of a building and should be covered by CCTV and detectors.
- When: any building with a security layer.
- Source: GEBSS, police.gov.sg copy (URL as SEC-05).
- How known: search snippet only. Confidence: medium.

**SEC-12. CCTV image levels at lifts and checkpoints.** Lift doors and lift lobbies: "Enhanced Detection (20%R)" where lifts are alternate entry points. Checkpoints where people are registered or screened: "Recognition (50%R)".
- When: camera placement and specification.
- Source: GEBSS 2018 (Scribd copy). https://www.scribd.com/document/437990941/MHA-Guidelines-for-Enhancing-Building-Security-in-Singapore-2018 . Secondary.
- How known: search snippet only, secondary. Confidence: low.

**SEC-13. Cameras cover all common areas and the perimeter.** Distribute cameras throughout the building and its perimeter to cover all common areas comprehensively.
- When: buildings applying the SPF VSS standard.
- Source: SPF, "Video Surveillance System Standard for Buildings". https://www.police.gov.sg/docs/spf/SPF/Archived/2021-10-29/CPS/Building-Security/VSS-Standard-for-Buildings.pdf
- How known: search snippet only. Confidence: medium.

**SEC-14. Recording frame rate.** Record at a minimum of 6 frames per second indoors and 12 frames per second outdoors for slow-moving traffic such as driveways.
- When: camera specification. Seen in a guideline for facilities storing hazardous materials that draws on the VSS standard, not the VSS standard itself.
- Source: SCDF/SPF "Guidelines for Required Security Measures at Facilities Storing Hazardous Materials". https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/petroleum-and-flammable-material-licences/pswg-security-guidelines.pdf
- How known: search snippet only. Confidence: low (scope may be narrower than general buildings).

Total: 28 electrical and telecom rules, 14 security rules (42).

## What the specialist should ask the user

1. What is the expected electrical load, or the building use and gross floor area so it can be estimated? (Above 280 kVA needs a substation, ELE-01.)
2. Is a backup generator wanted or required (fire systems, data, essential services)? (ELE-07, ELE-08.)
3. Residential or non-residential, single-user or multi-tenant, and how many units? (COPIF room sizes and risers, ELE-20 to ELE-26.)
4. How many basement levels, and is the site flood-prone? (MDF room location, ELE-24.)
5. How many car and motorcycle lots, and is the site a Government Land Sales site with EV conditions? (ELE-16 to ELE-18.)
6. What is the Fire Code purpose group, total floor area and occupant load? (FCC, ELE-27.)
7. Is the floor area at least 100,000 m², or is the building iconic, high footfall or housing essential services? (Security-by-Design, SEC-01 to SEC-03.)
8. Will the car park be public, private or both, and where are drop-off and loading bays? (SEC-07 to SEC-10.)
9. Which areas are public, staff-only, restricted and critical assets? (SEC-06; drives access control points and cameras.)
10. Is there a staffed security room, and should it share space with the FCC? (SEC-04, ELE-28; not sourced as allowed, so ask.)

## How the app could check it

- ELE-01/02: if estimated load > 280 kVA, a room tagged "substation" exists on the site or ground storey.
- ELE-03: the substation room touches the site boundary or a road edge, or a path connects it to the site entrance.
- ELE-04: a room tagged "LV switchroom" is on the same floor as the substation and shares a wall with it.
- ELE-20: every non-residential building with more than one storey has a "telecom riser" on each floor, stacked in plan.
- ELE-21: riser clear internal size is at least 600 mm x 450 mm (flag low confidence).
- ELE-22: residential TER floor area meets the band for the unit count (once the full table is confirmed).
- ELE-23: non-residential MDF room clear size at least 3 m x 2 m (flag draft source).
- ELE-24: MDF room is on storey 1 or 2; if on a basement, the building has more than one basement and the room is on the uppermost one.
- ELE-27/28: if the FCC trigger is met, a room tagged "FCC" exists, is on the fire engine access level, has a clear area of at least 6 m² and width at least 2 m outside the door swing, and its door is within 5 m walking distance of the fire lift lobby door.
- ELE-16/17: count car and motorcycle lots; passive capacity = lots x 1.3 kVA; active charger power at least 20% of that, unless fewer than 8 lots.
- SEC-06: every room carries a security zone; a door between zones of different level carries an access control point.
- SEC-07: public car park polygon does not overlap the tower footprint.
- SEC-10: no parking lot is adjacent to a column, a load-bearing wall or the FCC without a barrier object between.
- SEC-11/13: each external entrance door and each lobby lies inside at least one camera's field of view polygon.
- SEC-12: each lift lobby lies inside a camera field of view (image level cannot be checked from the plan without camera resolution and lens data).

## Library items this discipline expects

Only where a source gave a size. Everything else is a gap.

| Item | Size | Source | Confidence |
|---|---|---|---|
| Telecom riser (clear) | 600 x 450 mm, or 800 x 600 mm | COPIF 2018 (ELE-21) | low |
| MDF room, non-residential (minimum) | 3.0 x 2.0 m, 3.5 m high | COPIF 2018 consultation draft (ELE-23) | low |
| TER, residential (minimum floor area) | 4, 5, 6, 8 or 10 m² by unit band | COPIF 2018 (ELE-22) | low |
| Fire Command Centre working space | at least 6 m², clear width at least 2 m, plus panels | Fire Code 2023 cl 8.2 (ELE-28) | medium |
| 22 kV switchroom (SP) | 7.6 x 6.2 x 5.6 m high (older edition) | SP handbook, old edition (ELE-05) | low |
| EV charger (smart AC) | 7.4 kW rating (power, not size) | LTA factsheet (ELE-17) | medium |
| CCTV camera | no size; field of view and image level per SEC-12 | GEBSS | low |

## Gaps

Looked for and could not source a figure (page blocked, or not in any snippet):

- SP substation room sizes, door and clear height, transformer room size, and access road width in the current (Jan 2026) SP handbook, section 5.2 and its drawings.
- Main switchroom, electrical riser and sub-distribution room sizes. No public Singapore norm found.
- Generator room size, fuel storage limits and flue location.
- SS 563 text itself: emergency lighting figures, exit sign size and viewing distance, spacing. Only secondary quotes (ELE-10).
- SS 531 current edition tables for rooms other than offices (classrooms, corridors, car parks, retail, homes).
- Socket and data outlet provision per room. No public Singapore norm found; SS 638 governs installation, not quantities.
- COPIF 2018 final text: MDF room size table by building type, riser count per floor, TER sizes for non-residential, Mobile Installation Space size and rooftop location, lead-in pipe count, and what counts as "vital services".
- IMDA in-building mobile coverage requirements.
- Fire Code exit sign placement (low-level signs, sign spacing).
- Fire rating table headings for switch rooms (ELE-08).
- GEBSS numeric standoff distances, barrier ratings by threat, security room size and location.
- SPF VSS standard: retention period, pixel density figures per image level, mandatory camera locations (lift cars, car parks).
- SPF "Guidelines on Forced Entry Protection": found in search, no figures seen.
- Whether the security control room may share space with the FCC.
- Current status of the EV Charging Act requirements (any revision after the 2022 bill) and its year of enactment.
- Lighting power density limits in Green Mark 2021 (left to the mechanical or cost specialist if needed).

## Blocked hosts

These hostnames failed to resolve when opening pages (the session's network allowlist does not include them). Per the session's guidance, after the first failures no further hosts were tried, so other hosts below were never attempted rather than proven blocked.

Tried and blocked:
- onemotoring.lta.gov.sg
- www.police.gov.sg
- www.imda.gov.sg

Not attempted (likely blocked the same way; needed to move rules to "read at source"):
- www.spgroup.com.sg, www.scdf.gov.sg, www.ema.gov.sg, www.bca.gov.sg, isomer-user-content.by.gov.sg, info.corenet.gov.sg, sso.agc.gov.sg, mha.gov.sg, www.lta.gov.sg, www.ura.gov.sg, www.singaporestandardseshop.sg
