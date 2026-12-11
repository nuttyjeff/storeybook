# StoreyBook architecture specialist: Singapore rules (draft)

Scope: space planning and building-form rules an architect uses at concept and schematic stage in Singapore. Covers accessibility, means of escape as it shapes layout, URA massing controls, parking layout, sanitary provision and a few room norms.
Status: DRAFT for owner approval, 11 Dec 2026. Nothing here goes into the app until the owner approves each rule.
How this was built: every figure came from a web search result. The two source hosts tried (www1.bca.gov.sg, www.scdf.gov.sg) were blocked, so no page was opened. Every rule is therefore "search snippet only". The search tool returns a summary of the page text, not the page itself, so each figure must be checked against the PDF before approval.

## Rules

Key to "How known": SS = search snippet only. No rule is "read at source".

Abbreviations for sources:
- COA 2025 = BCA, Code on Accessibility in the Built Environment 2025, in force for plans first submitted on or after 1 Nov 2025. https://file.go.gov.sg/bca-coa2025.pdf
- FC 2023 = SCDF, Code of Practice for Fire Precautions in Buildings 2023 (Fire Code 2023). https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/firecode-2023-111220241013.pdf and the clause pages under https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/
- AD = BCA, Approved Document (Acceptable Solutions) under Building Control Regulations, v7.07. https://isomer-user-content.by.gov.sg/338/9b829cff-5743-47b1-8fbf-b4c8f426d6df/approved-document-v7-07.pdf
- LTA COP = LTA, Code of Practice on Vehicle Parking Provision in Development Proposals, 2019 edition (v1.1, updated Jan 2024). https://www.lta.gov.sg/content/dam/ltagov/industry_innovations/industry_matters/development_construction_resources/vehicle_parking/pdf/cop_on_vehicle_parking_provision_in_development_proposals_2019_edition.pdf
- COPEH 2025 = NEA, Code of Practice on Environmental Health, 2025 edition (notified 1 Dec 2025). https://www.nea.gov.sg/docs/default-source/resource/practices-/copeh-2025.pdf

| ID | Rule (checkable) | Applies to | Source | How known | Confidence |
|---|---|---|---|---|---|
| ARC-01 | Exit door and exit access opening clear width is at least 850 mm. | All buildings, every exit door. | FC 2023, cl. 2.2.7. | SS | High |
| ARC-02 | Every storey has at least two independent exits or exit staircases, placed as far apart as practicable. | All buildings unless an exception applies (see ARC-03). | FC 2023, cl. 2.3 (exit staircases, "at least two exit staircases shall be provided to serve every upper storey"). https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-2-means-of-escape/clause-2.3-means-of-escape-requirements | SS | High |
| ARC-03 | One exit staircase is allowed only where: (a) a residential block of flats or maisonettes is not over 24 m habitable height and the one-way travel distance is met; or (b) a workers' dormitory has no more than 20 persons on any storey and the one-way travel distance is met. | Residential, workers' dormitories. | FC 2023, ch. 2 and cl. 9.2 (clause number for each case not seen). | SS | Medium |
| ARC-04 | Occupant load = floor area available for occupation divided by the area per person in Table 1.4B. Office (business centre) 10 m2/person. Shop 5 m2/person. Restaurant 1.5 m2/person. | All uses; used to size exits and toilets. | FC 2023, Table 1.4B (revised 3 Sep 2025 per the revision log; check the current figures). https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-1-general/related-tables-and-diagrams-of-chapter-1 | SS | Medium |
| ARC-05 | Office maximum travel distance: one-way 15 m (no sprinklers) or 30 m (sprinklered); two-way 45 m (no sprinklers) or 75 m (sprinklered). Measured from the most remote point to the nearest exit. | Office floors. | FC 2023, Table 2.2A, "Offices" row (raw row text seen: "Offices 15 30 45 75 100 80 60 100 1 1.2 15 20"; column mapping inferred). https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-2-means-of-escape/related-tables-and-diagrams-of-chapter-2 | SS | Medium |
| ARC-06 | In a large undivided floor, the straight-line (direct) distance to an exit is at most two thirds of the Table 2.2A travel distance. | Open-plan floors with no fixed layout. | FC 2023, cl. 2.2.6. https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-2---means-of-escape/clause-2.2-determinations-of-exit-requirements/ | SS | Medium |
| ARC-07 | Residential: travel distance from the most remote flat entrance door to an exit staircase is at most 15 m; two-way travel can extend to 45 m where an external corridor is used. | Purpose Group II (flats). | FC 2023, cl. 9.2. https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-9-additional-requirements-for-each-purpose-group/clause-9.2-purpose-group-ii-occupancy | SS | Medium |
| ARC-08 | Dead-end corridor or lift lobby is at most 15 m (no sprinklers) or 20 m (sprinklered). | Common corridors and lift lobbies. | FC 2013 and 2002 handbooks, Table 2.2A col. (vi); the 2023 "Offices" row ends "15 20", which fits, but the 2023 clause was not seen. https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/downloads/fire-code-2002-handbooks/hb_v5_ch2.pdf | SS | Low |
| ARC-09 | Exit width is counted in 500 mm units. A remainder under 250 mm is ignored; a remainder of 250 mm or more counts as half a unit. | Sizing every exit, stair, door, corridor. | FC 2023, cl. 2.2 (unit of width). | SS | Medium |
| ARC-10 | Office exit capacity: 60 persons per 500 mm unit through a staircase, 80 persons per unit through a door. | Office floors. | SCDF Handbook on Fire Precautions in Buildings 2002, vol. 5 ch. 2. The 2023 "Offices" row contains 80 and 60, but which column is which was not seen. https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/downloads/fire-code-2002-handbooks/hb_v5_ch2.pdf | SS | Low |
| ARC-11 | A room whose occupant load exceeds the one-door limit has at least two doors remote from each other. For assembly rooms the one-door limit is 50 persons. Assembly spaces for 501 to 1,000 occupants need at least 3 doors; above that, 4. | Rooms and assembly spaces. | FC 2023, cl. 2.2 and Table 9.7.3a (cl. 9.7). https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-9-additional-requirements-for-each-purpose-group/clause-9.7-purpose-group-vii-occupancy | SS | Medium |
| ARC-12 | Where an exit stair changes direction, the landing clear width and length are at least the stair clear width. A door swing must not encroach on the required landing width. At the stair discharge, the egress path is at least as wide as the stair and nothing (including a door swing) encroaches on it. | All exit staircases. | FC 2023, cl. 2.3 (landings, doors to staircases, discharge). | SS | Medium |
| ARC-13 | Primary accessible route clear width: at least 1500 mm for residential, office, hotel, serviced apartment, hostel, school, factory, warehouse and workers' dormitory; at least 1800 mm for all other uses. Handrails, extinguishers and similar must not intrude into it. | Main route from road to entrance and to key areas. | COA 2025, Table 3. | SS | Medium |
| ARC-14 | Accessible routes that are not primary routes are at least 1200 mm clear. | Secondary accessible routes. | COA 2025 (clause number not seen). | SS | Medium |
| ARC-15 | Where an accessible route is narrower than 1800 mm, provide passing spaces of at least 1800 x 1800 mm at intervals of no more than 25 m. | Accessible routes under 1800 mm. | COA 2025 (clause number not seen). | SS | Medium |
| ARC-16 | Doorway clear opening on an accessible route is at least 850 mm, measured from door face to doorstop with the door open at 90 degrees. | Doors on accessible routes. | COA 2025 (clause number not seen). | SS | High |
| ARC-17 | Accessible gates, gantries and checkout lanes are at least 900 mm clear. | Gantries, turnstiles, checkouts. | BCA BP annual sharing session 2025 (clarification of COA 2025). https://info.corenet.gov.sg/docs/default-source/bca-circulars/bca_bpm_annual_sharing_session_2025.pdf | SS | Medium |
| ARC-18 | Wheelchair turning space in a confined space is at least 1500 mm. | Toilets, lobbies, ends of corridors. | COA 2025, cl. 1.3.4.2. | SS | High |
| ARC-19 | A dead-end accessible corridor has a turning space at least 2000 mm long (direction of travel) and 1500 mm wide. | Dead-end corridors on accessible routes. | COA 2025, cl. 4.2.1.3. | SS | Medium |
| ARC-20 | An accessible water closet cubicle has clear internal dimensions of at least 1500 x 1750 mm. | Accessible WC cubicles. | COA 2025, cl. 5.6.1(a). | SS | High |
| ARC-21 | Where passenger lifts are provided, at least one is wheelchair accessible from the entrance level and serves every level meant for wheelchair users. | Buildings with passenger lifts. | COA 2025, cl. 4.9.1.1 to 4.9.1.2. | SS | Medium |
| ARC-22 | Wheelchair lift car: clear door opening at least 900 mm; internal car at least 1200 mm wide x 1500 mm deep (one BCA circular snippet said 1400 mm deep; unresolved). | Wheelchair-accessible lifts. | COA 2025, lift clauses; BCA circular on launch of COA 2025. https://info.corenet.gov.sg/docs/default-source/bca-circulars/circular_launch_accessibility-code.pdf | SS | Low (depth), Medium (door) |
| ARC-23 | Clear floor space in front of an accessible lift door is 1500 x 1500 mm or 1800 x 1800 mm, depending on building type (follows the Table 3 route width). | Lift lobbies. | COA 2025, lift lobby clause and Table 3. | SS | Medium |
| ARC-24 | Ramp at 1:12 has a horizontal run of no more than 6 m between level landings (cut from 9 m in 2013). Ramp clear width at least 1200 mm in COA 2019; in COA 2025 the width may drop to 1200 mm only where a stepped approach is beside it and total rise is no more than 1200 mm, which implies a wider default (figure not seen). | Ramps on accessible routes. | BCA circular on COA 2019; COA 2025 (clause not seen). https://www.corenet.gov.sg/media/2268605/circular_accessibility-code-2019.pdf | SS | Medium (6 m run), Low (width) |
| ARC-25 | Accessible car lot is at least 3600 mm wide x 4800 mm long; parallel lot 3600 x 5400 mm, or 3600 x 7200 mm where cars cannot reverse in or the ends are obstructed. Surface firm and level, no aeration slabs. | Accessible parking. | COA 2025, accessible vehicle parking section. | SS | Medium |
| ARC-26 | Standard car lot is at least 2.4 m x 4.8 m (parallel 5.4 m long). Widen to 2.7 m with an obstruction on one side, 3.0 m with obstructions on both sides. Any column, wall or duct over 175 mm counts as an obstruction. | All car parks. | LTA COP 2019, car lot dimensions. | SS | High |
| ARC-27 | Parking aisle for 90 degree lots: 6.0 m one-way (lots on one or both sides), 6.6 m two-way. The aisle width extends at least one lot length beyond the last lot. A dead-end end lot is widened to 3.0 m. | All car parks. | LTA COP 2019, aisle width table; LTA Quick Guide 17. https://www.lta.gov.sg/content/dam/ltagov/who_we_are/statistics_and_publications/quick_guide_for_development_proposals/quick_guide_17.pdf | SS | High |
| ARC-28 | Car park headroom is at least 2.2 m clear to beams, sprinklers and other projections. Parking ramps (lots alongside) are at most 1:20 (5%), preferably 1:25. Clearway ramps are at most 1:8.3 (12%), preferably 1:10. | All car parks. | LTA COP 2019, ramp and headroom clauses. | SS | Medium |
| ARC-29 | Motorcycle lot is at least 0.8 m x 2.4 m (preferred 1.0 m x 2.5 m). | Car parks with motorcycle lots. | LTA COP 2019. | SS | Medium |
| ARC-30 | Commercial floor-to-floor height is at most 5.0 m, with any mezzanine counted inside that height. Variations are evaluated by use and location. | Commercial (and hotel, 5.0 m). | URA Development Control, Commercial, Building Height. https://www.ura.gov.sg/Corporate/Guidelines/Development-Control/Non-Residential/Commercial/Building-Height | SS | Medium |
| ARC-31 | Flats and condominiums floor-to-floor height: 1st storey 5.0 m; other storeys 3.6 m; top storey 3.6 m at GPR 1.4 or 5.0 m at GPR 1.6 and above. | Residential flats and condominiums. | URA Development Control, Flats and Condominiums, Building Height. https://www.ura.gov.sg/Corporate/Guidelines/Development-Control/Residential/Flats-Condominiums/Building-Height | SS | Medium |
| ARC-32 | Gross Plot Ratio = GFA / site area (site measured between survey boundary lines). GFA is covered floor area including half the thickness of external walls and facade elements, excluding voids. With a curtain wall fixed to the structure, measure to the edge of the structural slab. | All developments. | URA Development Control, GFA Introduction and Gross Plot Ratio; URA circular DC22-09 (harmonised floor area, middle of wall). https://www.ura.gov.sg/Corporate/Guidelines/Development-Control/gross-floor-area/GFA/Introduction ; https://www.ura.gov.sg/Corporate/Guidelines/Circulars/dc22-09 | SS | Medium |
| ARC-33 | Commercial building setback from road (road buffer): Category 1 road 15 m (incl. 5 m green buffer); Category 2 7.5 m (incl. 3 m); Category 3, 4, 5 and slip roads 5 m (incl. 3 m). Measured from road reserve line to external wall. Central Area may differ by urban design rules. | Commercial sites outside the Central Area. Residential uses different figures. | URA Development Control, Commercial, Building Setback. https://www.ura.gov.sg/Corporate/Guidelines/Development-Control/Non-Residential/Commercial/Building-Setback | SS | Medium |
| ARC-34 | Multi-storey car park setback from a common boundary is 6 m for a facade with openings, 4.5 m without. | Multi-storey car parks. | Same URA page as ARC-33. | SS | Medium |
| ARC-35 | Landed housing maximum building height: 12 m in 2-storey areas, 15.5 m in 3-storey areas. | Landed houses. | URA, Clarifications on Landed Housing Guidelines. https://www.ura.gov.sg/guidelines/best-practices/clarifications-landed-housing-guidelines/ | SS | Medium |
| ARC-36 | Staircase riser at most 175 mm. Tread at least 225 mm in a residential unit, 250 mm in an industrial building, 275 mm elsewhere (including common stairs in residential buildings). Headroom at least 2.0 m above the pitch line. Handrail 800 to 1000 mm above the pitch line. | All staircases. | AD v7.07, staircase provisions (clause numbers not seen). | SS | Medium (handrail Low) |
| ARC-37 | Fire engine access road clear width at least 4 m. The near edge of the fire engine accessway is 2 m to 10 m horizontally from the centre of the fire access opening (up to 13 m if the opening is no more than 20 m above the accessway). A dead-end accessway longer than 46 m needs a turning facility. Overhead clearance at least 4.5 m (2018 SCDF slides). | Site layout. Accessway width itself depends on building height (Tables 4.2A to 4.2C, not seen). | FC 2023, cl. 4.2. https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-4-site-planning-external-firefighting-provision/clause-4.2-provision-for-external-access-to-building-for-firefighting-and-accessibility-of-site-to-firefighting-appliances | SS | Medium |
| ARC-38 | Sanitary provision: at least 1 female WC and 1 male WC in every premises; wash basins at 1 per 2 WCs and urinals, minimum 1; unisex toilets may make up to 20% of the male plus female WC count; a WC may replace a urinal. Accessible, family and child toilets are on top of these counts. | All premises. Office-specific counts not seen. | COPEH 2025, Appendix 2. | SS | Medium |
| ARC-39 | Preschool capacity is floor area of teaching and learning space (excluding toilets, kitchen, office, store, corridors) divided by: 5 m2 per infant (Class A), 3 m2 per child (Class B, child care), 1.88 m2 per child (Class C, kindergarten). Outdoor play for Class B: area for 1/6 of capacity at 4 m2 per child, or 40 m2, whichever is more. | Preschools and child care centres. | ECDA Code of Practice for Early Childhood Development Centres, 4th edition (2025). https://www.ecda.gov.sg/docs/default-source/default-document-library/operator/ecda-cop.pdf | SS | Medium |
| ARC-40 | COA 2025 applies where the first plans go to BCA on or after 1 Nov 2025. Earlier projects may still be under COA 2019. The specialist should say which code it used. | All projects. | BCA circular, Code on Accessibility in the Built Environment 2025. https://www1.bca.gov.sg/docs/default-source/docs-corp-news-and-publications/circulars/circular---code-on-accessibility-in-the-built-environment-2025.pdf | SS | High |

## What the specialist should ask the user

1. What is the building used for, floor by floor (office, shop, clinic, school, flats, mixed)? Use sets the occupant load factor, travel distances and route widths.
2. How many people will use each floor, or how many staff, seats, beds or children? This sizes exits, stairs and toilets.
3. How many storeys above and below ground, and roughly what height? This drives exit stair count, the 24 m residential single-stair limit and URA height controls.
4. Will the building be sprinklered? Travel distances and dead-end limits change with sprinklers.
5. What is the site: area, boundary shape, and the category of each road it fronts? This sets setbacks and the plot ratio check.
6. What is the allowed gross plot ratio and height control for the site (from the URA Master Plan)? The app cannot look this up.
7. Is the site in the Central Area or a conservation or special control area? Setbacks and frontage rules differ.
8. When will plans first go to BCA (before or after 1 Nov 2025)? This decides COA 2019 or COA 2025.
9. How many car and motorcycle lots are needed, and will parking be surface, basement or multi-storey?
10. Is any floor open plan without a fixed layout? If so the direct-distance rule (ARC-06) applies.

## How the app could check it

- ARC-01, ARC-16: measure clear opening of each door on an exit or accessible route; flag under 850 mm.
- ARC-02, ARC-03: count exit staircases reachable from each storey; flag fewer than two unless the exception applies.
- ARC-04: sum room areas by use on each floor, divide by the factor, store as occupant load.
- ARC-05, ARC-07: shortest walking path from the farthest occupied point to the nearest exit door; compare with the limit for one-way or two-way.
- ARC-06: straight-line distance from the farthest point to the nearest exit on open-plan floors; compare with two thirds of the limit.
- ARC-08, ARC-19: length of any corridor with exits at one end only.
- ARC-09, ARC-10: divide each exit width into 500 mm units with the rounding rule; multiply by persons per unit; compare with occupant load.
- ARC-11: rooms over the one-door occupant limit must have two doors; check the door-to-door distance.
- ARC-12: landing depth and width at each stair turn against stair width; door swing arc must stay out of the landing.
- ARC-13, ARC-14: narrowest clear width along the accessible path from site entrance to each key room.
- ARC-15: on routes under 1800 mm, gap between 1800 x 1800 mm passing spaces; flag over 25 m.
- ARC-18, ARC-20: inscribe a 1500 mm circle in accessible toilets and lobbies; check WC cubicle internal size.
- ARC-22, ARC-23: lift car internal size and door width; clear square in front of the lift door.
- ARC-24: ramp gradient and horizontal run between landings.
- ARC-25 to ARC-29: lot sizes, aisle widths, distance from columns, ramp gradients, headroom.
- ARC-30, ARC-31: floor-to-floor height per storey by use.
- ARC-32: total GFA (half wall thickness, minus voids) divided by site area.
- ARC-33, ARC-34: distance from road reserve line to external wall, per road category.
- ARC-36: riser and tread from stair geometry.
- ARC-37: width of fire engine road; horizontal distance from accessway edge to access openings.
- ARC-38: count WCs, urinals and basins per sex.
- ARC-39: teaching area divided by the per-child factor.

## Library items this discipline expects

Only items with a size from a source above.

| Item | Size | Source |
|---|---|---|
| Accessible WC cubicle | 1500 x 1750 mm clear internal | COA 2025, cl. 5.6.1 (ARC-20) |
| Wheelchair turning circle (clearance zone) | 1500 mm diameter | COA 2025, cl. 1.3.4.2 (ARC-18) |
| Passing space (clearance zone) | 1800 x 1800 mm | COA 2025 (ARC-15) |
| Wheelchair lift car | 1200 x 1500 mm internal, 900 mm door (depth unresolved) | COA 2025 (ARC-22) |
| Accessible lift lobby clear space | 1500 x 1500 or 1800 x 1800 mm | COA 2025 (ARC-23) |
| Door on accessible route | 850 mm clear opening minimum | COA 2025 (ARC-16) |
| Exit door | 850 mm clear minimum | FC 2023, cl. 2.2.7 (ARC-01) |
| Car parking lot | 2400 x 4800 mm (2700 / 3000 mm wide beside obstructions) | LTA COP 2019 (ARC-26) |
| Parallel car lot | 2400 x 5400 mm | LTA COP 2019 (ARC-26) |
| Accessible car lot | 3600 x 4800 mm; parallel 3600 x 5400 or 7200 mm | COA 2025 (ARC-25) |
| Motorcycle lot | 800 x 2400 mm (preferred 1000 x 2500 mm) | LTA COP 2019 (ARC-29) |

## Gaps

Looked for and not sourced. Do not let the AI fill these from general knowledge.

- Full Fire Code 2023 Table 2.2A for uses other than offices (shops, assembly, health care, schools, industrial, residential). Only the office row was seen, and its column mapping is inferred.
- Fire Code 2023 minimum exit staircase width and minimum escape corridor width. Snippets conflicted (1.0 m staircase from older slides; 1.2 m corridor seen only in a wheelchair holding point clause; 1.0 m corridor from an older edition).
- Fire Code 2023 occupant load factors for classrooms, clinics, assembly and storage. Classroom 1.5 m2/person was seen only for the 2018 edition.
- Shop (Purpose Group V) travel distances: a 2002 handbook gave one-way 25 m and two-way 60 m sprinklered; not confirmed for 2023, so left out of the rules.
- COA 2025: default ramp width, full ramp gradient table, ramp landing size, number of accessible toilets per floor, number of accessible car lots.
- NEA COPEH 2025 Appendix 2 office row (WCs and urinals per number of persons) and the population basis for offices.
- Office area per person as a planning norm (not the fire occupant load). No Singapore public source found.
- Classroom sizes (MOE) and school space norms. Not searched in depth; no public source found.
- Clinic consult room minimum size under the Healthcare Services Act. MOH documents were found but none showed a room size.
- Floor-to-floor heights for office towers beyond the URA 5.0 m commercial cap, and for industrial and institutional uses.
- Residential (non-commercial) URA road buffers and landed-house setbacks.
- Fire Code 2023 fire engine accessway width by building height (Tables 4.2A to 4.2C) and turning radius (Diagram 4.2.2e).
- Car parking provision rates (lots per GFA) under LTA's current parking standards. Not searched.

## Blocked hosts

Tried to open, refused by the session's network (getaddrinfo ENOTFOUND):
- www1.bca.gov.sg
- www.scdf.gov.sg

After two hosts failed in the same way, the session told me to stop opening further sites, so these source hosts were not tried and may or may not be blocked: file.go.gov.sg, isomer-user-content.by.gov.sg, info.corenet.gov.sg, www.corenet.gov.sg, www.ura.gov.sg, www.lta.gov.sg, www.nea.gov.sg, www.ecda.gov.sg, www.moh.gov.sg. To turn "search snippet only" into "read at source", allow these hosts in the session's network settings and re-run the check.
