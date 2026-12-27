# Quantity surveying rules

**For:** the Quantity surveying specialist in StoreyBook's AI assistant.
**Status:** Approved for use by the owner on 11 Dec 2026, open to change. Rules marked "Not read" are never used.
**Last checked at source:** 11 Dec 2026.

## How to edit this file

Each rule is one block that starts with a line like `#### ARC-07 · Title`. To change a rule, edit its **Rule** line and, if the source changed, its **Source** and **Quote** lines. Write why in **Owner note**, with your initials and the date. To stop a rule being used, change **Status** to `Not read` or delete the block. To add a rule, copy a block, give it the next free number, and fill every line. Keep the labels (**Rule:**, **Applies to:** and so on) exactly as they are: the app reads them. Then add one line to the Change log at the bottom. Your edit outranks what was read at source.

## Summary

| | Count |
|---|---|
| Rules in use | 44 |
| Not read (not used) | 13 |

## Rules

### Measuring gross floor area

#### QS-01 · GFA includes half the external wall, not voids

- **Rule:** Gross floor area is all covered floor space, including half the thickness of external walls and other facade elements such as windows, railings and curtain walls, and leaving out voids.
- **Applies to:** All buildings.
- **Source:** URA, Development Control Handbook, Gross Floor Area, Introduction (page "Last updated on 2 December 2026") · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/gross-floor-area/
- **Quote:** "GFA is the total area of covered floor space, including the half thickness of external walls or other building facade elements (e.g. windows, railings, curtain walls), but excluding voids."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Measure each floor plate to the middle of the external wall and subtract voids.
- **Owner note:**

#### QS-02 · All agencies measure to the middle of the wall

- **Rule:** URA, SLA, BCA and SCDF all measure floor area to the middle of the wall for development applications submitted to URA on or after 1 June 2023. Before that, URA GFA took in the full thickness of external walls.
- **Applies to:** Development applications submitted to URA on or after 1 June 2023, and GLS and iGLS sites launched on or after 1 Sep 2022.
- **Source:** URA, SLA, BCA and SCDF, Circular No URA/PB/2022/09-DCG (DC22-09), "Harmonisation of Floor Area Definitions by URA, SLA, BCA and SCDF", 1 September 2022, effective 1 June 2023 · https://www.ura.gov.sg/guidelines/circulars/dc22-09/
- **Quote:** "All agencies' floor areas will be measured to the middle of the wall." "The revised floor area definitions ... will apply to all development applications submitted to URA on or after 01 June 2023."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Offer a middle-of-wall basis and use it for applications from 1 June 2023.
- **Caution:** Old definitions continue for "All amendment applications for projects that had earlier obtained URA's Written Permission (WP) based on old floor area definitions" and for applications before 1 June 2023 that have or will result in Provisional Permission. Before: "URA's GFA is measured to include the full thickness of external walls".
- **Caution:** SCDF "will allow" accessible floor area to the middle of the wall, and "the QP may also choose to compute AFA based on the net floor area" (Appendix 4).
- **Owner note:**

#### QS-05 · Car park floors: parking out, enclosed areas in

- **Rule:** Vehicle parking areas on common car park floors are left out of GFA. Non-parking areas and all enclosed areas on car park floors count, such as staircases, storage rooms, toilets and corridors, except M&E rooms on basement car park floors.
- **Applies to:** Buildings with common car park floors.
- **Source:** URA GFA handbook, "Car Parks, Motorcycle Parks and Related Facilities" (last updated 6 June 2026) · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/gross-floor-area/car-parks-motorcycle-parks-and-related-facilities/ ; URA Circular DC93-18 (archived) · https://www.ura.gov.sg/guidelines/archived-circulars/dc93-18/
- **Quote:** "Vehicle parking related areas on common car park floors are excluded from GFA." "Non-car parking areas and all enclosed areas on car park floors, except M&E rooms within basement car park floors, are included as GFA." Examples: "staircases, storage rooms, toilets and corridors".
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Tag parking areas on car park floors and subtract them; keep enclosed rooms in.
- **Caution:** Lift lobbies count, limited to the lift shaft size or the lobby, "whichever is smaller". Raised loading and unloading platforms are included (Loading and Unloading Platforms page). Exceptions where parking lots do count: lots in a strata unit, and lots above the LTA upper bound for commercial, hotel, mixed-use, Central Area residential and business parks near MRT. The draft's DC93-18 wording ("enclosed staircases, loading/ unloading platforms, stores, toilets, lift lobbies will continue to be counted as GFA") is also confirmed in the archived circular.
- **Owner note:**

#### QS-06 · M&E floors up to 1.8 m headroom are left out

- **Rule:** An M&E floor with headroom of up to 1.8 m is left out of GFA. Headroom runs from the floor to the underside of the upper floor; a false ceiling is not an upper floor. Where the headroom varies across the floor, the whole floor counts as GFA.
- **Applies to:** Buildings with M&E floors.
- **Source:** URA GFA handbook, "Mechanical and Electrical (M&E) Spaces" (last updated 6 June 2026) · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/gross-floor-area/mechanical-and-electrical-me-spaces/
- **Quote:** "M&E floors with headroom of up to 1.8m are excluded from GFA." Headroom is "measured from the floor to the underside of the upper floor". "For M&E floors with varying headroom ... the entire floor is included as GFA."
- **Checked:** Read at source, corrected: the first draft said "unresolved, 1.5 m or 1.8 m".
- **Status:** In use
- **App check:** Tag M&E floors with their headroom and subtract those of 1.8 m or less.
- **Caution:** Also excluded: M&E rooms "within fully sunken common basement carparks". The 1.5 m figure is from Circular URA/PB/93/18-DCD, 15 March 1993 ("limited height clearance (1.5m or less)"), which is archived and superseded.
- **Owner note:**

#### QS-07 · All balconies count as GFA

- **Rule:** All balconies count as GFA. URA draws no line between covered and uncovered balconies. Balconies are also GFA over and above Master Plan control under the Balcony Incentive Scheme.
- **Applies to:** All buildings with balconies.
- **Source:** URA GFA handbook, "Balconies" (last updated 6 June 2026) · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/gross-floor-area/balconies/ ; URA "Guidelines at a Glance: Gross Floor Area", PDF p.1 · https://isomer-user-content.by.gov.sg/467/8cd67f30-0a07-4922-a5cb-8871694a5471/Summary_GFA.pdf
- **Quote:** "Balconies are included as GFA." The summary ticks balconies as "Included as GFA" and as "GFA Over and Above" Master Plan control.
- **Checked:** Read at source, corrected: the first draft said "covered balconies count; uncovered balconies are generally not counted".
- **Status:** In use
- **App check:** Add every balcony area to GFA.
- **Caution:** The "not counted" wording is only in DC93-18 (1993).
- **Owner note:**

#### QS-09 · Lift shafts count once, at the lowest floor

- **Rule:** A lift shaft, with half the thickness of its walls, counts as GFA once, at the lowest floor. A service duct that is a void all the way up also counts once at the lowest floor; a duct slabbed over at every floor counts at every floor.
- **Applies to:** All buildings with lifts or service ducts.
- **Source:** URA GFA handbook, "Lift Shaft" (last updated 6 June 2026) · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/gross-floor-area/lift-shaft/ ; URA GFA handbook, "Service Ducts"
- **Quote:** "Lift shafts, including the half thickness of the walls, are included as GFA once at the lowest floor." Service ducts: "included as GFA once at the lowest floor, if the vertical shaft is entirely a void space. If the service ducts are slabbed over at every floor, the service duct at each floor is included as GFA."
- **Checked:** Read at source, corrected: the first draft said a double-deck lift shaft counts twice, citing a Scribd copy of unknown edition.
- **Status:** In use
- **App check:** Count each lift shaft and hollow duct on the lowest floor only.
- **Caution:** The rule "double-deck lift shaft counts twice" is in DC93-18 (1993) only ("twice for double lift cabin in double decker lifts") and is not on the live page.
- **Owner note:**

#### QS-08 · Void decks count as GFA

- **Rule:** Void decks count as GFA.
- **Applies to:** Buildings with void decks.
- **Source:** URA GFA handbook, "Void Decks" (last updated 6 June 2026) · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/gross-floor-area/void-decks/
- **Quote:** "Void decks are included as GFA."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Include the void deck plate in GFA.
- **Owner note:**

#### QS-10 · Household shelters count as GFA

- **Rule:** Household shelters count as GFA. The part of the shelter core that runs into the foundation is left out, and so is the RC slab at an intermediate level between floors or at roof level.
- **Applies to:** Residential buildings with household shelters.
- **Source:** URA GFA handbook, "Household Shelters" (last updated 6 June 2026) · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/gross-floor-area/household-shelters/
- **Quote:** "Household shelters are included as GFA." Excluded: "The part of the household shelter core that extends into the building foundation."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Include shelter rooms in GFA on each floor above the foundation.
- **Owner note:**

#### QS-11 · Roof eaves and sun shading up to 3 m deep left out

- **Rule:** Roof eaves and sun-shading devices below the sixth storey can be left out of GFA up to 3 m deep, raised from 2 m. Covered linkways are left out of GFA even where they are not part of a landscaped area.
- **Applies to:** Roof eaves and sun-shading devices below the sixth storey that are column-free, with no vertical supports, and not accessible except for maintenance; covered linkways.
- **Source:** URA Circular No URA/PB/2026/12-DCG (DC26-12), "Revisions to Gross Floor Area (GFA) exemptions for roof eaves, sun-shading devices and covered linkways", 26 November 2026, "With immediate effect" · https://www.ura.gov.sg/guidelines/circulars/dc26-12/
- **Quote:** "Currently, the area covered by roof eaves and sun-shading devices below the sixth storey may be exempted from GFA up to a maximum depth of 2m." "the maximum depth ... will be increased to 3m". "covered linkways will be exempted from GFA computation even if they are not incorporated as part of a landscaped area."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Leave eaves up to 3 m deep below the sixth storey out of GFA.
- **Caution:** Conditions: "column-free with no vertical supports", "not accessible except for maintenance purposes only", comply with setback and "green buffer/planting verge requirements". The linkway rule is now confirmed at source (it was secondary only). Greenery requirements still apply. The handbook pages (last updated 26 November 2026) match.
- **Owner note:**

#### QS-03 · Strata uncovered areas and AC ledges count as GFA

- **Rule:** Uncovered areas that form part of the strata area count as GFA, and so do air-conditioning ledges included in the strata area.
- **Applies to:** Strata developments.
- **Source:** DC22-09 Appendix 2, "URA's revised GFA definition", para 2, PDF p.1 · https://isomer-user-content.by.gov.sg/467/86a61774-31f8-41ff-a10b-a8ae7498e3b7/dc22-09-Appendix2to4-updated.pdf
- **Quote:** "all uncovered areas that form part of the strata area of the development will be computed as GFA" and AC ledges "that are included as strata area will be computed as GFA".
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Tag strata uncovered areas and AC ledges and add them to GFA.
- **Caution:** Developers may keep AC ledges as common property and exclude them. The live handbook Ledges page (last updated 26 November 2026) now exempts non-strata AC ledges up to 3.0 m wide (Appendix 2 said 2 m).
- **Homes:** A ledge that is common property is left out up to 3.0 m from the outside wall, and only the part beyond counts. A ledge sold with the home counts in full. See HOM-42.
- **Owner note:**

#### QS-04 · Voids left out of strata area

- **Rule:** Internal and external voids are left out of strata area. The strata certified plan shows them for reference only.
- **Applies to:** Strata developments.
- **Source:** DC22-09 Appendix 3, "SLA's revised strata definition", same PDF as QS-03 · https://isomer-user-content.by.gov.sg/467/86a61774-31f8-41ff-a10b-a8ae7498e3b7/dc22-09-Appendix2to4-updated.pdf
- **Quote:** "Voids (internal and external) will be excluded from strata area computation. In the Strata Certified Plan (CPST), voids will be indicated for reference only".
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Subtract voids from strata area.
- **Owner note:**

#### QS-18 · Bonus GFA capped at 10% of Master Plan GPR

- **Rule:** Bonus GFA over the Master Plan gross plot ratio is capped at 10% of that plot ratio.
- **Applies to:** Developments claiming bonus GFA.
- **Source:** URA, Development Control Handbook, Gross Floor Area, main page · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/gross-floor-area/
- **Quote:** "Bonus GFA is allowed over and above the MP GPR subject to a maximum of 10% of the MP GPR."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Check bonus GFA claimed against 10% of the Master Plan GPR.
- **Caution:** Now at source, no longer from Wikipedia.
- **Owner note:**

### Measuring construction floor area

#### QS-12 · RLB construction floor area to the outside face

- **Rule:** RLB measures construction floor area to the outside face of external walls, taking in all enclosed covered spaces, covered basements and above-ground car parks.
- **Applies to:** All buildings priced with RLB rates.
- **Source:** Rider Levett Bucknall, "Singapore & Regional Report 2H 2025" (prices as at 3Q 2025), Construction Prices in the Region, PDF p.23 (printed pp.20 to 21) · https://www.rlb.com/wp-content/uploads/sites/5/2026/02/Singapore_Reg-Report-Dec-2025-Final-Compressed.pdf
- **Quote:** "Construction Floor Area (CFA) - The area of all building enclosed covered spaces measured to the outside face of external walls including covered basement and above ground car park areas."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** The "External" area, car parks included, matches this; label it CFA.
- **Caution:** Same wording in the 1H 2026 report (PDF p.23) and in RLB Rider's Digest 2026, Terminology, PDF p.10 (printed p.10). New: the same table has a second Singapore column, "SGD/m2 GFA" (see the cost rates).
- **Owner note:**

#### QS-14 · CFA rates and GFA rates differ; match rate to area

- **Rule:** RLB publishes separate Singapore rates per m2 of CFA and per m2 of GFA for the same building types, and they differ, so the rate must match the area it is multiplied by. RLB's GFA leaves out car park and driveway areas; its CFA takes them in.
- **Applies to:** All cost estimates.
- **Source:** RLB, Singapore & Regional Reports 2H 2025 and 1H 2026, PDF p.23 · https://www.rlb.com/wp-content/uploads/sites/5/2026/02/Singapore_Reg-Report-Dec-2025-Final-Compressed.pdf ; RLB Rider's Digest 2026, Terminology, PDF p.10 · https://www.rlb.com/wp-content/uploads/sites/5/2026/07/RLB-Riders-Digest-2026_Singapore_ecopy-20260707_FINAL.pdf
- **Quote:** GFA is "the area of building enclosed covered spaces excluding carpark and driveway areas calculated for purposes of planning submissions".
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Label the rate CFA or GFA and multiply by the matching area.
- **Caution:** Example: good condominium 3,690 to 4,650 per m2 CFA against 4,930 to 6,050 per m2 GFA, 3Q 2025, PDF p.23. No GFA-to-CFA ratio is published.
- **Owner note:**

#### QS-13 · Arcadis construction floor area to the outside face

- **Rule:** Arcadis measures construction floor area to the outside face of the external walls or perimeter, including lift shafts, stairwells, balconies, plant rooms and water tanks.
- **Applies to:** All buildings priced with Arcadis rates.
- **Source:** Arcadis, "Quarterly Construction Cost Review, Fourth Quarter 2025" (China and Hong Kong edition), "Approximate Building Costs For Major Cities In Asia", Notes, PDF p.16 (printed p.16) · https://www.arcadis.com/contentassets/878dff92938d421496c7d85bba0d443e/cnhk-qcc-2025-q4.pdf ; Q2 2026 review, PDF p.16 · https://www.arcadis.com/contentassets/51b6ca88731442dfa76230f3426cee33/cnhk-qcc-2026-q2-final-1-2.pdf
- **Quote:** "The costs per square metre are based on Construction Floor Areas (CFA) measured to the outside face of the external walls / external perimeter including lift shafts, stairwells, balconies, plant rooms, water tanks and the like."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** The "External" area matches this; label it CFA.
- **Caution:** Note 11: "The data for Singapore is provided by Asia Infrastructure Solutions Singapore Pte. Ltd." The 2019 and 2022 Arcadis Singapore handbooks (PDF p.26) use the same definition without "balconies", so the draft's "the Q4 2025 edition also includes balconies" holds. In these reviews the Singapore rates are in "USD/ m2 CFA" (PDF p.14), not S$.
- **Owner note:**

### Measurement standards

#### QS-15a · Measure to the latest SISV SMM

- **Rule:** BCA's standard consultancy agreement for quantity surveyors requires measurement to the latest edition of the SISV Standard Method of Measurement of Building Works.
- **Applies to:** Quantity surveying work under BCA's Standard Consultancy Agreement.
- **Source:** BCA, Standard Consultancy Agreement, "Terms and Conditions for QS, Annex A (Sep 2024 version)", page A/2 · https://isomer-user-content.by.gov.sg/338/f12edb85-89be-4bbf-8216-950c9954abcd/5qs-agreement-for-consultancy-services---annex.pdf (linked from https://www1.bca.gov.sg/growth-and-transformation/procurement/standard-contract-forms/standard-consultancy-agreement/ )
- **Quote:** "the latest edition of the Standard Method of Measurement of Building Works issued by the Singapore Institute of Surveyors and Valuers"
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Caution:** The draft's old URL on www1.bca.gov.sg now redirects to the procurement page. Edition and content of the SMM not seen (sold by SISV).
- **Owner note:**

### Published cost rates

#### QS-R01 · Office, good quality, 10 to 25 storeys (RLB)

- **Rule:** S$3,070 to S$5,030 per m2 of construction floor area for good-quality offices of 10 to 25 storeys, at 3Q 2025 prices.
- **Applies to:** Offices of good quality, 10 to 25 storeys.
- **Source:** RLB, Singapore & Regional Report 2H 2025, PDF p.23 · https://www.rlb.com/wp-content/uploads/sites/5/2026/02/Singapore_Reg-Report-Dec-2025-Final-Compressed.pdf ; RLB, Singapore & Regional Report 1H 2026, PDF p.23 · https://www.rlb.com/wp-content/uploads/sites/5/2026/09/WIP-SG-Reg-Report-Jun-2026_Compressed.pdf
- **Quote:** "Good Quality, 10 to 25 storeys 3,070 - 5,030"
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Compare the rate the user types with this range, on the matching area.
- **Caution:** RLB's stated inclusions (3Q 2025 and 1Q 2026 reports, PDF p.23): "include a general allowance for foundation, car park, external works and preliminaries". RLB's stated exclusions (same pages): "Land cost, Legal and professional fees, Development charges, Authority fees, Finance costs, Loose furniture, fittings and works of art (unless otherwise stated), Tenancy work, Site infrastructure work in master development, Diversion of existing services, Green Mark / LEED / green building cost premiums, Resident site staff cost, Models and prototypes, ... Future cost escalation, Service Provider Fees, Taxes, including Goods and Services Tax (GST)". RLB does not mention contingency. Every RLB Singapore figure is in Singapore dollars and excludes GST.
- **Owner note:**

| Area | 3Q 2025 | 1Q 2026 |
|---|---|---|
| S$/m2 CFA | 3,070 to 5,030 | 3,130 to 5,140 |
| S$/m2 GFA | 3,770 to 6,290 | 3,850 to 6,420 |

#### QS-R02 · Retail, shopping mall (RLB)

- **Rule:** S$3,460 to S$5,320 per m2 of construction floor area for retail shopping malls, at 3Q 2025 prices.
- **Applies to:** Retail and shopping malls.
- **Source:** RLB, Singapore & Regional Report 2H 2025, PDF p.23 · https://www.rlb.com/wp-content/uploads/sites/5/2026/02/Singapore_Reg-Report-Dec-2025-Final-Compressed.pdf ; RLB, Singapore & Regional Report 1H 2026, PDF p.23 · https://www.rlb.com/wp-content/uploads/sites/5/2026/09/WIP-SG-Reg-Report-Jun-2026_Compressed.pdf
- **Quote:** "Retail/ Shopping Mall 3,460 - 5,320"
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Compare the rate the user types with this range, on the matching area.
- **Caution:** RLB includes a general allowance for foundation, car park, external works and preliminaries, and excludes land cost, legal and professional fees, development charges, authority fees, finance costs and taxes including GST, among others (full list under QS-R01). RLB does not mention contingency.
- **Owner note:**

| Area | 3Q 2025 | 1Q 2026 |
|---|---|---|
| S$/m2 CFA | 3,460 to 5,320 | 3,510 to 5,490 |
| S$/m2 GFA | 5,370 to 7,330 | 5,440 to 7,560 |

#### QS-R03 · Condominium, good quality (RLB)

- **Rule:** S$3,690 to S$4,650 per m2 of construction floor area for good-quality condominiums, at 3Q 2025 prices.
- **Applies to:** Condominiums of good quality.
- **Source:** RLB, Singapore & Regional Report 2H 2025, PDF p.23 · https://www.rlb.com/wp-content/uploads/sites/5/2026/02/Singapore_Reg-Report-Dec-2025-Final-Compressed.pdf ; RLB, Singapore & Regional Report 1H 2026, PDF p.23 · https://www.rlb.com/wp-content/uploads/sites/5/2026/09/WIP-SG-Reg-Report-Jun-2026_Compressed.pdf
- **Quote:** "Good Quality Condominium 3,690 - 4,650"
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Compare the rate the user types with this range, on the matching area.
- **Caution:** RLB includes a general allowance for foundation, car park, external works and preliminaries, and excludes land cost, legal and professional fees, development charges, authority fees, finance costs and taxes including GST, among others (full list under QS-R01). RLB does not mention contingency.
- **Owner note:**

| Area | 3Q 2025 | 1Q 2026 |
|---|---|---|
| S$/m2 CFA | 3,690 to 4,650 | 3,730 to 4,700 |
| S$/m2 GFA | 4,930 to 6,050 | 4,980 to 6,110 |

#### QS-R04 · Condominium, luxury (RLB)

- **Rule:** S$4,670 to S$6,390 per m2 of construction floor area for luxury condominiums, at 3Q 2025 prices.
- **Applies to:** Luxury condominiums.
- **Source:** RLB, Singapore & Regional Report 2H 2025, PDF p.23 · https://www.rlb.com/wp-content/uploads/sites/5/2026/02/Singapore_Reg-Report-Dec-2025-Final-Compressed.pdf ; RLB, Singapore & Regional Report 1H 2026, PDF p.23 · https://www.rlb.com/wp-content/uploads/sites/5/2026/09/WIP-SG-Reg-Report-Jun-2026_Compressed.pdf
- **Quote:** "Luxury Condominium 4,670 - 6,390"
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Compare the rate the user types with this range, on the matching area.
- **Caution:** RLB includes a general allowance for foundation, car park, external works and preliminaries, and excludes land cost, legal and professional fees, development charges, authority fees, finance costs and taxes including GST, among others (full list under QS-R01). RLB does not mention contingency.
- **Owner note:**

| Area | 3Q 2025 | 1Q 2026 |
|---|---|---|
| S$/m2 CFA | 4,670 to 6,390 | 4,720 to 6,440 |
| S$/m2 GFA | 5,980 to 8,310 | 6,050 to 8,370 |

#### QS-R05 · Factory (RLB)

- **Rule:** S$2,010 to S$2,740 per m2 of construction floor area for factories, at 3Q 2025 prices. RLB gives no GFA rate for factories.
- **Applies to:** Factories.
- **Source:** RLB, Singapore & Regional Report 2H 2025, PDF p.23 · https://www.rlb.com/wp-content/uploads/sites/5/2026/02/Singapore_Reg-Report-Dec-2025-Final-Compressed.pdf ; RLB, Singapore & Regional Report 1H 2026, PDF p.23 · https://www.rlb.com/wp-content/uploads/sites/5/2026/09/WIP-SG-Reg-Report-Jun-2026_Compressed.pdf
- **Quote:** "Factory 2,010 - 2,740". GFA: "NA".
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Compare the rate the user types with this range, on the matching area.
- **Caution:** RLB includes a general allowance for foundation, car park, external works and preliminaries, and excludes land cost, legal and professional fees, development charges, authority fees, finance costs and taxes including GST, among others (full list under QS-R01). RLB does not mention contingency.
- **Owner note:**

| Area | 3Q 2025 | 1Q 2026 |
|---|---|---|
| S$/m2 CFA | 2,010 to 2,740 | 1,710 to 2,450 |
| S$/m2 GFA | NA | |

#### QS-R06 · Warehouse (RLB)

- **Rule:** S$1,600 to S$2,270 per m2 of construction floor area for warehouses, at 3Q 2025 prices. By 1Q 2026 this fell to S$1,090 to S$1,540; use the newer figure. RLB gives no GFA rate for warehouses.
- **Applies to:** Warehouses.
- **Source:** RLB, Singapore & Regional Report 2H 2025, PDF p.23 · https://www.rlb.com/wp-content/uploads/sites/5/2026/02/Singapore_Reg-Report-Dec-2025-Final-Compressed.pdf ; RLB, Singapore & Regional Report 1H 2026, PDF p.23 · https://www.rlb.com/wp-content/uploads/sites/5/2026/09/WIP-SG-Reg-Report-Jun-2026_Compressed.pdf
- **Quote:** "Warehouse 1,600 - 2,270". GFA: "NA".
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Compare the rate the user types with this range, on the matching area.
- **Caution:** A large drop between 3Q 2025 and 1Q 2026; use the newer figure. RLB includes a general allowance for foundation, car park, external works and preliminaries, and excludes land cost, legal and professional fees, development charges, authority fees, finance costs and taxes including GST, among others (full list under QS-R01). RLB does not mention contingency.
- **Owner note:**

| Area | 3Q 2025 | 1Q 2026 |
|---|---|---|
| S$/m2 CFA | 1,600 to 2,270 | 1,090 to 1,540 |
| S$/m2 GFA | NA | |

#### QS-R07 · Office fit-out (RLB)

- **Rule:** S$590 to S$1,230 per m2 for fitting out open-planned general offices, at 1Q 2026 prices, workstations included. RLB does not say whether the area is CFA or GFA.
- **Applies to:** Office fit-out of good quality.
- **Source:** RLB, Rider's Digest 2026 (Singapore), Office Fit-Out, PDF p.15 (printed p.19) · https://www.rlb.com/wp-content/uploads/sites/5/2026/07/RLB-Riders-Digest-2026_Singapore_ecopy-20260707_FINAL.pdf
- **Quote:** "The following costs that include workstations are an indication of those currently achievable for good quality office accommodation."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Compare the fit-out rate the user types with this range, on the fitted room area.
- **Caution:** Includes workstations. All figures "exclude GST" (PDF p.2). Area basis not stated.
- **Owner note:**

| Office type | S$/m2, 1Q 2026 |
|---|---|
| General offices, "Open Planned" | 590 to 1,230 |
| General offices, "Partitioned" | 1,100 to 1,640 |
| Major company HQ | 1,060 to 1,760 and 1,290 to 2,460 |
| Financial institution | 1,290 to 2,350 and 2,110 to 3,280 |

#### QS-R08 · RLB building prices by type, 1Q 2026 (Rider's Digest)

- **Rule:** RLB's 1Q 2026 Singapore cost ranges per m2 of construction floor area, split into building works, building services and total. Total examples below.
- **Applies to:** The building types listed.
- **Source:** RLB Rider's Digest 2026, Building Construction Prices, PDF p.11 (printed p.11), "Range Of Cost Per Construction Floor Area (CFA)" · https://www.rlb.com/wp-content/uploads/sites/5/2026/07/RLB-Riders-Digest-2026_Singapore_ecopy-20260707_FINAL.pdf
- **Quote:** The prices "include a general allowance for foundation, car park and external works".
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Compare the rate the user types with the range for the building type.
- **Caution:** Excludes land, "legal and professional fees", development charges, authority fees, finance costs, future cost escalation, "Goods & Services Tax" and others. Not in the first draft; listed for the owner to consider.
- **Owner note:**

| Building type | Total, S$/m2 CFA, 1Q 2026 |
|---|---|
| Office, standard, outside CBD | 3,130 to 4,950 |
| Condominium, medium | 3,010 to 3,720 |
| Condominium, good | 3,730 to 4,705 |
| Condominium, luxury | 4,720 to 6,445 |
| Terrace house | 3,430 to 4,065 |
| Semi-detached | 3,585 to 4,915 |
| Detached | 5,095 to 8,400 |
| Light industrial | 1,715 to 2,455 |
| Logistics warehouse | 1,060 to 1,535 |
| Basement car park | 2,165 to 3,355 |

#### QS-R09 · Office refurbishment, CBD (RLB)

- **Rule:** S$970 to S$2,050 per m2 for refurbishing a typical floor of a CBD office, including demolition and new finishes but not fit-out. RLB does not say whether the area is CFA or GFA.
- **Applies to:** Refurbishment of CBD office typical floors.
- **Source:** RLB Rider's Digest 2026, Office Refurbishment, PDF p.15 · https://www.rlb.com/wp-content/uploads/sites/5/2026/07/RLB-Riders-Digest-2026_Singapore_ecopy-20260707_FINAL.pdf
- **Quote:** "CBD offices typical floor 970 - 2,050"
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Compare an A&A office rate the user types with this range.
- **Caution:** Includes demolition and new finishes "but exclude fitting-out". The only public A&A-type rate found. Not in the first draft; listed for the owner to consider.
- **Owner note:**

#### QS-R10 · RLB international table, Singapore, 4Q 2025

- **Rule:** RLB's international table gives Singapore rates per m2 of construction floor area at 4Q 2025 prices that differ from its 3Q 2025 regional report. Use one RLB document at a time.
- **Applies to:** The building types listed.
- **Source:** RLB Rider's Digest 2026, international table, PDF p.20 and PDF p.21 · https://www.rlb.com/wp-content/uploads/sites/5/2026/07/RLB-Riders-Digest-2026_Singapore_ecopy-20260707_FINAL.pdf
- **Quote:** No exact words recorded in the checking file; the figures below are as read at source.
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Advice only.
- **Caution:** These differ from the 3Q 2025 regional report; use one RLB document at a time. Not in the first draft; listed for the owner to consider.
- **Owner note:**

| Building type | S$/m2 CFA, 4Q 2025 | Page |
|---|---|---|
| Office, premium | 3,650 to 6,300 | PDF p.20 |
| Office, Grade A | 2,800 to 4,950 | PDF p.20 |
| Mall | 3,400 to 5,200 | PDF p.20 |
| Residential, multi storey | 3,150 to 4,550 | PDF p.20 |
| Hotel, 5 star | 6,400 to 7,800 | PDF p.21 |
| Hotel, 3 star | 4,450 to 5,400 | PDF p.21 |

#### QS-R11 · Condominium rates, 1Q 2025 (RLB, superseded)

- **Rule:** S$3,590 to S$4,520 per m2 of construction floor area for good-quality condominiums and S$4,540 to S$6,210 for luxury condominiums, at 1Q 2025 prices. Superseded by later quarters.
- **Applies to:** Condominiums, good quality and luxury.
- **Source:** RLB, Singapore & Regional Report (June 2025, prices as at 1Q 2025), PDF p.23 · https://www.rlb.com/wp-content/uploads/sites/5/2025/10/SG-Reg-Report-Jun-2025-Final.pdf
- **Quote:** "Good Quality Condominium 3,590 - 4,520", "Luxury Condominium 4,540 - 6,210" (SGD/m2 CFA).
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Caution:** Old: superseded by the 3Q 2025 and 1Q 2026 rates in QS-R03 and QS-R04. RLB includes a general allowance for foundation, car park, external works and preliminaries, and excludes land cost, legal and professional fees, development charges, authority fees, finance costs and taxes including GST, among others (full list under QS-R01).
- **Owner note:**

| Type | S$/m2 CFA, 1Q 2025 | S$/m2 GFA, 1Q 2025 |
|---|---|---|
| Good quality condominium | 3,590 to 4,520 | 4,790 to 6,190 |
| Luxury condominium | 4,540 to 6,210 | 6,210 to 8,720 |

#### QS-R12 · Arcadis Singapore building rates, US dollars

- **Rule:** US$2,730 to US$3,075 per m2 of construction floor area for medium/high rise offices of average standard, at Q4 2025 prices. Arcadis's current Singapore building rates are published in US dollars only; its last Singapore-dollar table read is the 2022 handbook at 4Q 2021 prices.
- **Applies to:** The building types listed.
- **Source:** Arcadis, Quarterly Construction Cost Review, Fourth Quarter 2025, PDF p.14 and Notes, PDF p.16 · https://www.arcadis.com/contentassets/878dff92938d421496c7d85bba0d443e/cnhk-qcc-2025-q4.pdf ; Q2 2026 review, PDF p.14 and p.16 · https://www.arcadis.com/contentassets/51b6ca88731442dfa76230f3426cee33/cnhk-qcc-2026-q2-final-1-2.pdf ; Arcadis, Construction Cost Handbook Singapore 2022 (prices at 4th Quarter 2021), PDF pp.27 to 29 · https://media.arcadis.com/-/media/project/arcadiscom/com/perspectives/asia/publications/cch/2022/singapore-construction-cost-handbook-2022.pdf ; Arcadis, Construction Cost Handbook Singapore 2019 (4Q 2018), PDF p.27 · https://media.arcadis.com/-/media/project/arcadiscom/com/perspectives/asia/publications/cch/2019/construction-cost-handbook-singapore-2019_001.pdf
- **Quote:** Note 3: "All buildings are assumed to have no basements (except otherwise stated) and are built on flat ground, with normal soil and site conditions. The cost excludes site formation works, external works, land cost, professional fees, finance and legal expenses." Note 14: "Singapore, Kuala Lumpur and Bangalore: Rates are nett of GST."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Caution:** Published in US dollars, "USD/ m2 CFA", Q4 2025 at "S$ 1.30" per US$ and Q2 2026 at "S$ 1.28" (PDF p.14). Not converted to S$ here. Assumes no basements and flat ground; excludes site formation, external works, land, professional fees, finance and legal expenses; nett of GST. Each type has an outline specification (PDF p.16), for example full-fit apartments "excluding decorative light fittings and loose furniture".
- **Caution:** The Singapore handbooks are dated: Arcadis's own page lists no Singapore handbook after 2022 and no Singapore quarterly review after Q2 2022. 2022 handbook, PDF p.27: "All buildings are assumed to have no basements (except otherwise stated) and are built on flat ground with normal soil conditions. The costs exclude the following:" "Professional fees", "Authorities' plan processing charges", "Land cost", "Financing charges", "Site inspectorate", "Administrative expenses", "Legal costs and disbursements", "Demolition of existing building(s)", "Furniture and fittings (unless otherwise stated)", "Operating equipment", "External works", PPVC/PBU/structural steel/prefabricated MEP, CLT/Glulam, "BCA Green Mark Gold and above", "Cost escalation", "Goods and Services Tax". The 2019 handbook, PDF p.27, has the same list without the MEP and Green Mark items.
- **Owner note:**

| Building type | US$/m2 CFA, Q4 2025 | US$/m2 CFA, Q2 2026 |
|---|---|---|
| Medium/high rise offices, average standard | 2,730 - 3,075 | 2,850 - 3,240 |
| High rise offices, prestige | 3,075 - 3,310 | 3,240 - 3,475 |
| Apartments, high rise, average standard, full fit | 2,075 - 2,425 | 2,190 - 2,540 |
| Apartments, high end, full fit | 3,425 - 4,655 | 3,595 - 4,845 |
| Retail malls, high end | 3,230 - 3,500 | 3,400 - 3,670 |
| Luxury hotels, 5-star | 4,310 - 5,000 | 4,490 - 5,235 |

| Building type (2022 handbook, "Construction Costs for Singapore", PDF pp.28 to 29) | S$/m2, 4Q 2021 |
|---|---|
| Prestige offices | 3,250 - 3,500 |
| Luxury condominium | 3,450 - 5,100 |
| 5-star hotels (including furniture and fittings) | 4,650 - 5,200 |

#### QS-R13 · Lifts and escalators, M&E rates (Arcadis)

- **Rule:** S$77 to S$122 per m2 of construction floor area for lifts and escalators in shopping centres, and S$55 to S$153 for apartments, at 4Q 2024 prices.
- **Applies to:** Shopping centres and apartments.
- **Source:** Arcadis, Construction Cost Handbook China & Hong Kong 2025, "M&E Costs for Selected Asian Cities (Cont'd)", PDF p.15 (printed pp.25 to 26) · https://media.arcadis.com/-/media/project/arcadiscom/com/perspectives/asia/publications/cch/2025/2025-cnhk-cost-handbookfinal-online.pdf
- **Quote:** Singapore column (S$/m2 CFA), "LIFTS / ESCALATORS": "77 - 122" (Shopping Centres) and "55 - 153" (Apartment).
- **Checked:** Read at source, corrected: the first draft said "Singapore column figures (460 to 720, 460 to 610) under a mechanical services heading".
- **Status:** In use
- **App check:** Advice only.
- **Caution:** 460 - 720 and 460 - 610 are in the Macau column (MOP/m2 CFA), not Singapore. The page: "The above costs are at 4th Quarter 2024 levels, exclusive of contingencies." Singapore: "Rates are nett of GST, excluding BAS". "Source of data: Singapore - Asia Infrastructure Solutions Singapore Pte. ltd." The same page gives Singapore mechanical, electrical, hydraulic and fire services rates per m2 CFA too (for example mechanical services, offices 225 - 349).
- **Owner note:**

### Allowances

#### QS-A01 · RLB rates already include preliminaries

- **Rule:** RLB's Singapore building rates already include a general allowance for preliminaries, as well as foundation, car park and external works. Its element rates do not.
- **Applies to:** Estimates using RLB rates.
- **Source:** RLB, Singapore & Regional Report 1H 2026 (prices as at 1Q 2026), PDF p.23 · https://www.rlb.com/wp-content/uploads/sites/5/2026/09/WIP-SG-Reg-Report-Jun-2026_Compressed.pdf
- **Quote:** "All construction prices stated herein are as at 1st Quarter 2026, and include a general allowance for foundation, car park, external works and preliminaries."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Do not add preliminaries on top of an RLB building rate.
- **Caution:** Same wording for 3Q 2025 in the 2H 2025 report. RLB element rates in the Rider's Digest 2026 (PDF p.12) "exclude preliminaries". No Singapore preliminaries percentage was found in any RLB document read.
- **Owner note:**

#### QS-A02 · Arcadis: preliminaries in, contingencies out; old percentage

- **Rule:** Arcadis building rates include preliminaries and exclude contingencies. On trade unit rates only, Arcadis gave average expected preliminaries of 12 to 15% at 4Q 2018 and 14 to 18% at 4Q 2021.
- **Applies to:** Estimates using Arcadis rates.
- **Source:** Arcadis, Construction Cost Handbook Singapore 2019, "Construction Costs for Selected Asian Cities" (US$/m2 CFA, Singapore column), PDF p.31 (printed p.31), and "Major Rates for Selected Asian Cities", PDF p.43 · https://media.arcadis.com/-/media/project/arcadiscom/com/perspectives/asia/publications/cch/2019/construction-cost-handbook-singapore-2019_001.pdf ; Arcadis, Construction Cost Handbook Singapore 2022, PDF p.31 and PDF p.43 · https://media.arcadis.com/-/media/project/arcadiscom/com/perspectives/asia/publications/cch/2022/singapore-construction-cost-handbook-2022.pdf
- **Quote:** "The above costs are at 4th Quarter 2018 levels, inclusive of preliminaries but exclusive of contingencies." "Average expected preliminaries % 12 - 15" (2019 handbook) and "14 - 18" (2022 handbook).
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Caution:** Old: the percentages are four or more years old. They apply to trade unit rates, which are "exclusive of preliminaries and contingencies", not to the building rates per m2, which already include preliminaries. The 2022 handbook uses the same words for 4Q 2021. The Q4 2025 and Q2 2026 reviews do not mention preliminaries.
- **Owner note:**

#### QS-A03 · Contingency: no published percentage

- **Rule:** Arcadis rates exclude contingencies, and no Arcadis contingency percentage is published. RLB's exclusion lists do not mention contingency either way.
- **Applies to:** All cost estimates.
- **Source:** Arcadis, Construction Cost Handbook Singapore 2019, PDF p.31 · https://media.arcadis.com/-/media/project/arcadiscom/com/perspectives/asia/publications/cch/2019/construction-cost-handbook-singapore-2019_001.pdf ; 2022 handbook, PDF p.31 · https://media.arcadis.com/-/media/project/arcadiscom/com/perspectives/asia/publications/cch/2022/singapore-construction-cost-handbook-2022.pdf ; Arcadis China & Hong Kong 2025 handbook, M&E costs, Singapore column, PDF p.15 · https://media.arcadis.com/-/media/project/arcadiscom/com/perspectives/asia/publications/cch/2025/2025-cnhk-cost-handbookfinal-online.pdf
- **Quote:** "inclusive of preliminaries but exclusive of contingencies" (4Q 2018; 4Q 2021 same words). "The above costs are at 4th Quarter 2024 levels, exclusive of contingencies."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Caution:** The Q4 2025 and Q2 2026 reviews do not mention contingency.
- **Owner note:**

#### QS-A04 · Professional fees are not in the rates

- **Rule:** Arcadis and RLB building rates both exclude professional fees. Neither publishes a fee percentage.
- **Applies to:** All cost estimates.
- **Source:** Arcadis, Quarterly Construction Cost Review Q4 2025, Notes, PDF p.16 · https://www.arcadis.com/contentassets/878dff92938d421496c7d85bba0d443e/cnhk-qcc-2025-q4.pdf ; Arcadis Singapore handbook 2022, PDF p.27 · https://media.arcadis.com/-/media/project/arcadiscom/com/perspectives/asia/publications/cch/2022/singapore-construction-cost-handbook-2022.pdf ; RLB 2H 2025 and 1H 2026 reports, PDF p.23, and Rider's Digest 2026, PDF p.11
- **Quote:** Note 3: "The cost excludes site formation works, external works, land cost, professional fees, finance and legal expenses."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Caution:** Same in Q2 2026, PDF p.16. Singapore handbook 2022, PDF p.27, first exclusion: "Professional fees" (also 2019, PDF p.27). No Arcadis fee percentage. RLB rates also exclude "Legal and professional fees".
- **Owner note:**

### GST

#### QS-I04 · Published rates exclude GST

- **Rule:** Both Arcadis and RLB publish Singapore rates without GST.
- **Applies to:** All published Singapore rates from Arcadis and RLB.
- **Source:** Arcadis, Quarterly Construction Cost Review Q4 2025, Notes, PDF p.16 · https://www.arcadis.com/contentassets/878dff92938d421496c7d85bba0d443e/cnhk-qcc-2025-q4.pdf ; Arcadis Singapore handbook 2022, PDF p.31 and p.27 · https://media.arcadis.com/-/media/project/arcadiscom/com/perspectives/asia/publications/cch/2022/singapore-construction-cost-handbook-2022.pdf ; Arcadis China & Hong Kong 2025 handbook, PDF p.15 · https://media.arcadis.com/-/media/project/arcadiscom/com/perspectives/asia/publications/cch/2025/2025-cnhk-cost-handbookfinal-online.pdf ; RLB Rider's Digest 2026, PDF p.2 · https://www.rlb.com/wp-content/uploads/sites/5/2026/07/RLB-Riders-Digest-2026_Singapore_ecopy-20260707_FINAL.pdf
- **Quote:** Note 14: "Singapore, Kuala Lumpur and Bangalore: Rates are nett of GST." RLB: "All figures are rounded and exclude GST".
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Caution:** Same in Q2 2026, PDF p.16. Singapore handbook 2022, PDF p.31: "Rates are nett of GST" (Singapore column), and PDF p.27 lists "Goods and Services Tax" among exclusions. China & Hong Kong 2025 handbook, M&E Singapore column, PDF p.15: "Rates are nett of GST, excluding BAS".
- **Owner note:**

#### QS-I01 · GST is 9% from 1 Jan 2024

- **Rule:** GST in Singapore is 9% from 1 January 2024.
- **Applies to:** All supplies from 1 January 2024.
- **Source:** IRAS, "Prevailing GST rate" (last updated 30 September 2026) · https://www.iras.gov.sg/taxes/goods-services-tax-(gst)/charging-gst-(output-tax)/when-to-charge-goods-and-services-tax-(gst)/prevailing-rate-of-9
- **Quote:** "The current GST rate in Singapore is 9%." Table: "1 January 2024 to present 9%".
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

#### QS-I02 · GST was 8% in 2023 and 7% before

- **Rule:** GST was 8% from 1 January to 31 December 2023 and 7% from 1 July 2007 to 31 December 2022. Both steps were announced in Budget 2022.
- **Applies to:** Supplies before 1 January 2024.
- **Source:** IRAS, "Prevailing GST rate" (last updated 30 September 2026) · https://www.iras.gov.sg/taxes/goods-services-tax-(gst)/charging-gst-(output-tax)/when-to-charge-goods-and-services-tax-(gst)/prevailing-rate-of-9 ; IRAS, "Preparing for GST rate change" (last updated 3 September 2026) · https://www.iras.gov.sg/taxes/goods-services-tax-(gst)/gst-rate-change/gst-rate-change-for-business/preparing-for-gst-rate-change
- **Quote:** "1 January 2023 to 31 December 2023 8%", "1 July 2007 to 31 December 2022 7%". "In Budget 2022, the Minister of Finance announced that the GST rate would be increased from: (i) 7% to 8% with effect from 1 Jan 2023; and (ii) 8% to 9% with effect from 1 Jan 2024."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

#### QS-I03 · Supplies spanning 1 Jan 2024 follow transitional rules

- **Rule:** Charge 9% on or after 1 January 2024, unless the supplier has elected to charge 8% under the rate change transitional rules and meets the conditions for that election.
- **Applies to:** Supplies spanning 1 January 2024.
- **Source:** IRAS, "Preparing for GST rate change" (last updated 3 September 2026) · https://www.iras.gov.sg/taxes/goods-services-tax-(gst)/gst-rate-change/gst-rate-change-for-business/preparing-for-gst-rate-change
- **Quote:** "unless you have elected to charge GST at 8% under the rate change transitional rules subject to the conditions for the election."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

### Tender price indices and forecasts

#### QS-I07 · BCA tender price index: 2024 = 137.7, 2025 = 139.1

- **Rule:** BCA's tender price index was 137.7 for 2024 and 139.1 for 2025, a rise of 1.01%, and 140.3 for 1Q 2026, 141.9 for 2Q 2026 and 142.3 for 3Q 2026 (2010 = 100).
- **Applies to:** Moving a rate between years.
- **Source:** BCA, "Construction Demand, Tender Price Index & Construction Materials", linked from BCA's Key Construction Information page (data as at 27 November 2026) · https://isomer-user-content.by.gov.sg/338/4500591a-012f-447b-8e60-5ce642c2b3d5/free_stats.pdf ; BCA's earlier sheet for the quarters of 2025 (data as at 19 February 2026) · https://isomer-user-content.by.gov.sg/338/fa2d52d9-9cc5-42f9-b59a-de819c357b52/free_stats.pdf
- **Quote:** "TENDER PRICE INDEX (2010=100) (Data as at 27 November 2026)"; "2024 137.7", "2025 139.1", "1Q2026 140.3", "2Q2026 141.9", "3Q2026 142.3".
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Caution:** 139.1 / 137.7 = 1.0102. RLB's 2H 2025 report printed 2025 as "138.9" (preliminary); BCA's later sheets give 139.1. BCA revises recent quarters: 1Q 2026 was 140.2 in its sheet of 21 May 2026 and is 140.3 since that of 21 August 2026.
- **Caution:** Moving a rate between years (arithmetic, not a source claim): rate in target period = published rate x (TPI of target period / TPI of the rate's period), using one series throughout. BCA's own series (2010 = 100) is now readable at source for annual values and recent quarters. RLB publishes its own TPI too (2025 = 144.6, 2026p = 147.7, 1H 2026 report PDF p.8); do not mix it with BCA's. The owner chose BCA's series on 22 December 2026 (QS-I15). To add a quarter, add a row to the table below, copied from BCA's newest sheet, and correct any row BCA has revised.
- **Owner note:**

| Period | BCA TPI (2010 = 100) | BCA sheet, data as at | Read on |
|---|---|---|---|
| 2017 | 96.7 | 27 November 2026 | 22 December 2026 |
| 2018 | 98.6 | 27 November 2026 | 22 December 2026 |
| 2019 | 99.9 | 27 November 2026 | 22 December 2026 |
| 2020 | 102.8 | 27 November 2026 | 22 December 2026 |
| 2021 | 117.1 | 27 November 2026 | 22 December 2026 |
| 2022 | 130.7 | 27 November 2026 | 22 December 2026 |
| 2023 | 136.1 | 27 November 2026 | 22 December 2026 |
| 2024 | 137.7 | 27 November 2026 | 22 December 2026 |
| 1Q2025 | 138.4 | 19 February 2026 | 22 December 2026 |
| 2Q2025 | 139.0 | 19 February 2026 | 22 December 2026 |
| 3Q2025 | 139.3 | 19 February 2026 | 22 December 2026 |
| 4Q2025 | 139.7 | 19 February 2026 | 22 December 2026 |
| 2025 | 139.1 | 27 November 2026 | 22 December 2026 |
| 1Q2026 | 140.3 | 27 November 2026 | 22 December 2026 |
| 2Q2026 | 141.9 | 27 November 2026 | 22 December 2026 |
| 3Q2026 | 142.3 | 27 November 2026 | 22 December 2026 |

#### QS-I15 · Rates a year or more old are adjusted by BCA's index

- **Rule:** A published rate whose price quarter is a year (four quarters) or more before today is multiplied by BCA's tender price index for the latest quarter on file and divided by the index for the rate's own quarter (table under QS-I07). The adjusted rate is used in the estimate; the published rate and its date are shown beside it. A newer rate is used as published.
- **Applies to:** Published S$ rates per m2 offered in the cost plan. Not a rate the user types.
- **Source:** Owner's decision C6, 22 December 2026; the index is BCA's, linked from BCA, "Key Construction Information" · https://www1.bca.gov.sg/e-services/key-construction-information/
- **Quote:** Owner: "Adjust by the BCA index and show both figures."
- **Checked:** Read at source: BCA's page and index sheet. The method is the owner's decision, not one BCA or RLB publishes.
- **Status:** In use
- **App check:** Schedule, Cost plan by element: both rates, both dates and both index values are shown.
- **Caution:** An index is an average. It does not fit every building type, and it is not a forecast. The sheet does not say which work the index covers; RLB says it leaves out piling and mechanical and electrical services (QS-I05), while the building rates include them. A rate is left as published, and the app says why, when the index has no figure for the rate's own quarter (a yearly average is not used in its place) or when the rate is in the table below.
- **Owner note:**

| Rate not adjusted | Why |
|---|---|
| QS-R07 | office fit-out: BCA's sheet does not say the index covers fit-out |
| QS-R09 | refurbishment: BCA's sheet does not say the index covers work to existing buildings |
| QS-R13 | lifts and escalators: the index leaves out mechanical and electrical services (QS-I05) |

#### QS-I06 · BCA tender price index base: 2010 = 100

- **Rule:** BCA's tender price index uses 2010 as its base year, set at 100, from the 1st Quarter of 2015.
- **Applies to:** Moving a rate between years.
- **Source:** BCA, free construction statistics sheet, "TENDER PRICE INDEX (2010=100) (Data as at 21 May 2026)", p.1 · https://isomer-user-content.by.gov.sg/338/8bccb73e-69d7-4d11-84bc-24ad60d60198/free_stats.pdf ; RLB Rider's Digest 2026, PDF p.7 · https://www.rlb.com/wp-content/uploads/sites/5/2026/07/RLB-Riders-Digest-2026_Singapore_ecopy-20260707_FINAL.pdf
- **Quote:** "With effect from the 1st Quarter of 2015, BCA has implemented the new TPI series with Base Year 2010 = 100."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

#### QS-I05 · What BCA's tender price index measures

- **Rule:** BCA's tender price index, published every quarter, tracks construction costs through changes in material prices, manpower, plant and machinery, overheads and profits.
- **Applies to:** Moving a rate between years.
- **Source:** RLB Rider's Digest 2026, Tendering Limits, PDF p.38 · https://www.rlb.com/wp-content/uploads/sites/5/2026/07/RLB-Riders-Digest-2026_Singapore_ecopy-20260707_FINAL.pdf
- **Quote:** "The Tender Price Index (TPI) published by BCA every quarter reflects the recent trend in construction costs due to changes in material prices, manpower, plant and machinery, overheads and profits."
- **Checked:** Read at source, corrected: the first draft said "materials, labour, competition, risk and profit".
- **Status:** In use
- **App check:** Advice only.
- **Caution:** BCA's own definition was not seen (BCA's Construction InfoNet, eservices.bca.gov.sg, is not on the reachable list); this is RLB's description. RLB's index notes add: "The index basket here excludes piling works and Mechanical & Electrical services" (Rider's Digest 2026 PDF p.7; 1H 2026 report PDF p.8).
- **Owner note:**

#### QS-I08 · RLB forecast: tender prices up 4.0% to 7.0% in 2026

- **Rule:** RLB forecast Singapore tender prices to rise 3.0% to 5.0% in 2026 in its 2H 2025 report, after 1.8% in 2025. Its newer 1H 2026 report gives 4.0% for 1Q 2026 and 4.0% to 7.0% for 2026.
- **Applies to:** Escalating a rate into 2026.
- **Source:** RLB, Singapore & Regional Report 2H 2025, Highlights, PDF p.4 (printed p.2) · https://www.rlb.com/wp-content/uploads/sites/5/2026/02/Singapore_Reg-Report-Dec-2025-Final-Compressed.pdf ; RLB 1H 2026 report, PDF p.4 · https://www.rlb.com/wp-content/uploads/sites/5/2026/09/WIP-SG-Reg-Report-Jun-2026_Compressed.pdf
- **Quote:** "Singapore 1.8 3.0 - 5.0" under "TPI Movement (%) Y-o-Y, 2025 (f), 2026 (f)". 1H 2026: Singapore 1Q 2026 "4.0", 2026 (f) "4.0 - 7.0".
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

### Land Betterment Charge

#### QS-17a · Land Betterment Charge replaced DC, TDL and DP

- **Rule:** From 1 August 2022 the Land Betterment Charge replaced the Development Charge, Temporary Development Levy and Differential Premium. SLA charges and collects it, at an initial rate generally 70% of the increase in land value.
- **Applies to:** Planning applications and lifting of restrictive covenants that raise land value.
- **Source:** URA Circular No URA/PB/2022/08-DCG (DC22-08), "Land Betterment Charge Arising From Planning Applications And / Or Involving Lifting Of Restrictive Covenants", 5 July 2022 · https://www.ura.gov.sg/guidelines/circulars/dc22-08/
- **Quote:** "With effect from 1 August 2022, a new Land Betterment Charge (LBC) will replace DP, DC and TDL." Initial rate "generally set at 70% of the increase in land value".
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Caution:** Table of Rates method "based on LBC rates by use groups in each geographical sectors"; a Valuation method by the Chief Valuer of IRAS applies in some cases.
- **Owner note:**

#### QS-17b · LBC rates per m2, revised every March and September

- **Rule:** SLA publishes Land Betterment Charge rates per m2 by use group and geographical sector, revised twice a year with tables from 1 March and 1 September. The current table runs from 1 September 2026 to 28 February 2027.
- **Applies to:** Cases granted Provisional Permission, or a 2nd or later extension to it, on or after the effective date.
- **Source:** SLA press release, "Revision of Land Betterment Charge Rates from 1 September 2026", 31 August 2026, Appendix 1 · https://www.sla.gov.sg/news/press-release/revision-of-land-betterment-charge-rates-from-1-september-2026/ ; SLA, "#SLAExplains: Demystifying the Land Betterment Charge (LBC)", 12 March 2026 · https://www.sla.gov.sg/articles/demystifying-the-lbc/ ; SLA, "Land Betterment Charge" page (last updated 15 September 2026) · https://www.sla.gov.sg/properties/land-betterment-charge/
- **Quote:** "The Land Betterment Charge (LBC) rates for the period 1 September 2026 to 28 February 2027 have been revised following a review by the Singapore Land Authority (SLA), in consultation with the Chief Valuer." "The Table of Rates is updated and published twice a year – in March and September".
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Caution:** Appendix 1 is headed "TABLE FOR LAND BETTERMENT CHARGE RATES PER SQUARE METRE - SEPTEMBER 2026", by use group (A Commercial, B1 Residential landed, B2 Residential non-landed, C Hotel/Hospital, D Industrial, E Place of Worship/Civic and Community Institution, F, G, H) and 118 geographical sectors (for example sector 1: A "$15,400", B1 "$5,740", B2 "$11,340", C "$13,720", D "$917"). The new rates "apply to cases which are granted Provisional Permission (PP) or 2nd and subsequent extensions to the PP on or after the effective date." SLA's Land Betterment Charge page lists a March and a September table for each year from 2022 to 2026, the latest "Land Betterment Charge Table of Rates as of 1 September 2026".
- **Caution:** Small wording note: SLA says the rates are revised "in consultation with the Chief Valuer", and the explainer says the table is "determined by the Chief Valuer".
- **Owner note:**

## Not read

### Measurement standards

#### QS-15b · CP 97-1 and CP 97-2

- **Rule:** The draft cited Singapore Standards CP 97-1 and CP 97-2. Not read, so not used.
- **Applies to:** Not known.
- **Source:** CP 97-1 and CP 97-2 · www.singaporestandardseshop.sg
- **Checked:** Not read: second pass still blocked; www.singaporestandardseshop.sg is still refused, so not tried. No other publisher's page carries the standard.
- **Status:** Not read
- **App check:** Advice only.
- **Owner note:**

#### QS-16 · SS CP 80 cost elements and SISV cost analysis

- **Rule:** The draft relied on SS CP 80:1999 and SISV's cost analysis guidance for the element list. Not read, so not used.
- **Applies to:** Elemental cost plans.
- **Source:** SS CP 80:1999 · www.singaporestandardseshop.sg ; SISV cost analysis guidance · www.sisv.org.sg
- **Checked:** Not read: second pass still blocked. SS CP 80:1999 is on the Singapore Standards eShop (still refused) and the Scribd lecture copy is secondary; neither tried. www.sisv.org.sg answers with a Cloudflare challenge (see QS-I11).
- **Status:** Not read
- **App check:** Advice only.
- **Caution:** Related, not a substitute: RLB Rider's Digest 2026, Terminology, PDF p.10, says "Building Works include substructure (piling, foundation, and basement), super-structure, architectural works, finishes and fittings, external works, site works, preliminaries, attendance and other builder's work in connection with services", and Building Services include M&E "and preliminaries".
- **Owner note:**

#### QS-19 · Carpet area about 90% of NLA (broker rule of thumb)

- **Rule:** A broker rule of thumb puts carpet area at about 90% of net lettable area. Not read at a primary source; not a usable standard.
- **Applies to:** Net-to-gross area checks.
- **Source:** savviprop.com (broker page, secondary)
- **Checked:** Not read: second pass; savviprop.com is still not on the reachable list, not tried. Still not a usable standard.
- **Status:** Not read
- **App check:** Advice only.
- **Owner note:**

### Published cost rates

#### QS-R14 · Office, Grade A, base build (SJ Group via Goodrich Global)

- **Rule:** The draft gave 4,000 to 5,000 for Grade A office base build. This figure must not be used.
- **Applies to:** Grade A offices.
- **Source:** SJ Group via Goodrich Global · www.sjgroup.com, www.goodrichglobal.com
- **Checked:** Not read: second pass still blocked. www.sjgroup.com is still refused and www.goodrichglobal.com (secondary) is not on the reachable list; neither tried.
- **Status:** Not read
- **App check:** Advice only.
- **Owner note:**

#### QS-R15 · Hotel, 5-star, base build (SJ Group via Goodrich Global)

- **Rule:** The draft gave 5,800 to 6,200 for 5-star hotel base build. This figure must not be used.
- **Applies to:** 5-star hotels.
- **Source:** SJ Group via Goodrich Global · www.sjgroup.com, www.goodrichglobal.com
- **Checked:** Not read: second pass, same hosts, still blocked.
- **Status:** Not read
- **App check:** Advice only.
- **Caution:** RLB's own figure instead: five star 6,490 to 7,940 S$/m2 CFA, including FF&E, 3Q 2025 (2H 2025 report, PDF p.23); 6,500 to 7,950, 1Q 2026.
- **Owner note:**

#### QS-R16 · All building types, average (Turner and Townsend)

- **Rule:** The draft gave an average of 3,972 (US$3,104) across all building types. This figure must not be used.
- **Applies to:** All building types.
- **Source:** Turner and Townsend · www.turnerandtownsend.com
- **Checked:** Not read: second pass still blocked. www.turnerandtownsend.com is still refused; not tried.
- **Status:** Not read
- **App check:** Advice only.
- **Owner note:**

#### QS-R17 · Landed houses (Lee and Co)

- **Rule:** The draft gave S$280 to 330 and 320 to 420 per ft2 for landed houses. Not read, so not used.
- **Applies to:** Landed houses.
- **Source:** Lee and Co · leeandco.sg
- **Checked:** Not read: second pass; leeandco.sg is still not on the reachable list, not tried.
- **Status:** Not read
- **App check:** Advice only.
- **Caution:** RLB's own landed rates per m2 CFA are in QS-R08 instead.
- **Owner note:**

### Tender price indices and forecasts

#### QS-I09 · BCA TPI 3Q 2023 = 136.0, 1Q 2024 = 137.1

- **Rule:** The draft gave quarterly BCA TPI values of 136.0 for 3Q 2023 and 137.1 for 1Q 2024. Not found at source, so not used.
- **Applies to:** Moving a rate between years.
- **Source:** BCA Construction InfoNet · eservices.bca.gov.sg
- **Checked:** Not read: second pass; four more BCA free statistics sheets on isomer-user-content.by.gov.sg (TPI data as at 19 February 2026 and 21 May 2026) give only annual values for 2023 (136.1) and 2024 (137.7), with quarters from 1Q 2025 on. www.bca.gov.sg only redirects to www1.bca.gov.sg, whose sitemap has no TPI page. The quarterly series sits on BCA Construction InfoNet (eservices.bca.gov.sg, still blocked). The AIS report host (www.asiainfrasolutions.com) is not on the reachable list.
- **Status:** Not read
- **App check:** Advice only.
- **Owner note:**

#### QS-I10 · BCA building works index Dec 2023 = 115.4, Dec 2024 = 120.4

- **Rule:** The draft gave a BCA building works index of 115.4 for Dec 2023 and 120.4 for Dec 2024. Not found at source, so not used.
- **Applies to:** Moving a rate between years.
- **Source:** BCA Construction InfoNet · eservices.bca.gov.sg
- **Checked:** Not read: second pass; not on any of the six BCA free statistics sheets read, and no BCA page for it on www1.bca.gov.sg. Would need Construction InfoNet (eservices.bca.gov.sg, still blocked). Source was secondary.
- **Status:** Not read
- **App check:** Advice only.
- **Owner note:**

#### QS-I11 · SISV quarterly tender price index

- **Rule:** The draft cited SISV's quarterly tender price index. Figures not seen, so not used.
- **Applies to:** Moving a rate between years.
- **Source:** SISV · https://www.sisv.org.sg/admin/efinder/files/doc/qs/TPI/SISV%20TPI_2Q2025.pdf
- **Checked:** Not read: second pass; www.sisv.org.sg is reachable through the proxy but the site refuses automated clients. On 11 Dec 2026 both the home page and the TPI PDF returned HTTP 403 with a Cloudflare "Just a moment... Enable JavaScript and cookies to continue" challenge. The web fetch tool could not resolve the host.
- **Status:** Not read
- **App check:** Advice only.
- **Owner note:**

#### QS-I12 · Forecast: Turner and Townsend 5% and about 4%

- **Rule:** The draft cited a Turner and Townsend forecast of 5% and about 4%. Not read, so not used.
- **Applies to:** Escalation.
- **Source:** Turner and Townsend · www.turnerandtownsend.com
- **Checked:** Not read: second pass; www.turnerandtownsend.com still refused, not tried.
- **Status:** Not read
- **App check:** Advice only.
- **Owner note:**

#### QS-I13 · Forecast: SJ Group 2% to 5%

- **Rule:** The draft cited an SJ Group forecast of 2% to 5%. Not read, so not used.
- **Applies to:** Escalation.
- **Source:** SJ Group · www.sjgroup.com
- **Checked:** Not read: second pass; www.sjgroup.com still refused, not tried.
- **Status:** Not read
- **App check:** Advice only.
- **Owner note:**

#### QS-I14 · Forecast: JLL 2.5% to 3.5%

- **Rule:** The draft cited a JLL forecast of 2.5% to 3.5%. Not read, so not used.
- **Applies to:** Escalation.
- **Source:** JLL · no host identified
- **Checked:** Not read: second pass; no JLL host is on the reachable list and no JLL document was identified elsewhere, not tried.
- **Status:** Not read
- **App check:** Advice only.
- **Owner note:**

## Questions to ask the user

1. What is the building type and quality (for example Grade A office, mid-market condo, factory)? Rates differ by more than 2x across types.
2. Is it a new build or addition and alteration work, and for A&A, which parts are touched?
3. How many basement levels, and is parking in the basement, above ground or on the surface? This moves CFA away from GFA and adds substructure cost.
4. Do you want the figure on GFA (for planning) or CFA (for cost)? Which wall line did you measure to? (RLB publishes both; the rate must match the area.)
5. Which year and quarter should the price be at, and when do you expect to call tender? (Needed to choose and index the rate.)
6. Should the figure include GST at 9%, and should it include fit-out, FF&E and loose furniture? (RLB hotel rates already include FF&E.)
7. Should it include professional fees, contingency, site works, external works and demolition, or building works only?
8. What are the ground and site conditions: flat or sloping, known soft soil, existing structures?
9. Is the building over the typical height range for its type (for example above 25 storeys for an office)?
10. Is any prefabrication (PPVC, mass engineered timber) or Green Mark target required? RLB excludes Green Mark premiums from its rates.

## Library items

| Item | Typical size | Source |
|---|---|---|

## Gaps

- **For the QS owner to decide (asked 11 Dec 2026):** the app leaves rooms out of URA GFA by their name, because a plan has no room types: "Void" or "Open to below"; "Car park", "Parking"; "M&E", "Plant". A car park named "Zone B" would wrongly count. Options: keep names and show which rooms were left out; or give each room a type the user can correct. Say which you want.

- No current public Singapore percentage for preliminaries, contingency or professional fees. The only one found is Arcadis's old "average expected preliminaries" on trade unit rates: 12 to 15% (4Q 2018) and 14 to 18% (4Q 2021) (see QS-A02).
- No public Singapore rate per m2 for general A&A work (only RLB office refurbishment, QS-R09).
- No Currie and Brown Singapore figures sought (no reachable host identified).
- No public Singapore net-to-gross area ratio from URA, SISV or BCA.
- SS CP 80 element list and the SISV SMM edition: not seen.
- BCA's own definition of the TPI: not seen (InfoNet not reachable).
- BCA's floor area for statistics: DC22-09 Appendix 4 says "SGFA refers to the total floor area of a building, regardless of the usage of the space" and "will aggregate GFA/Strata Area and be measured to the middle of the external wall". BCA's own definition of construction floor area, if any, not found.
- RLB's regional report gives no definition of its "SGD/m2 GFA" column; only the Rider's Digest defines GFA (excluding car park and driveway areas).
- Not checked, out of scope (not Singapore): RLB Philippines row (4,200, 5,100, 6,000, 7,400); Malaysian preliminaries study (5% to 10%).

## The app's cost feature beside the sources

What the app has today (app.js lines 2658 to 2677, re-read at commit 41818df):
- Two project types: "A&A" and "New build". One rate per type, typed by the user in S$ per m2. The app ships no default rates.
- The guided tour (app.js line 4570) suggests typing 3500 for a new build. Its own step sets 3500, or 4000 if the rate is already 3500. The draft's claim that test/release/checks/smoke.mjs line 164 uses 4000 was not supported: that file has no 4000 cost rate (only room sizes).
- Total = rate x "GFA". GFA is the floor plates measured to the outside face of external walls ("External") or to the inside face ("Internal", plate area minus perimeter x t plus 4t2), or a figure the user types. The rate field is labelled "Rate, S$ per m² GFA".
- No GST, preliminaries, contingency, fees or escalation lines.

| App item | Today | What the sources say | Draft verdict | Verdict now |
|---|---|---|---|---|
| Rate label "S$ per m2 GFA" | Rates are entered per m2 GFA, but the "GFA" is measured to the outside face with car parks in | RLB publishes both per m2 CFA and per m2 GFA (QS-12, QS-14). RLB defines CFA to the outside face including car parks, and GFA as excluding car park and driveway areas, for planning | Contradicted: published rates are per CFA, not GFA | **Draft finding not supported as written.** A GFA label is not wrong in itself; RLB has GFA rates. **Supported:** the app pairs a GFA label with a CFA-style measurement. A GFA rate times an outside-face area that includes car parks overstates cost; a CFA rate needs the area called CFA. |
| "External" basis, outside face, called GFA | Default basis | RLB CFA is to the outside face (QS-12). URA GFA is to the half thickness of external walls since 1 June 2023 (QS-01, QS-02) | Supported as CFA; contradicted as GFA | **Supported at source.** |
| "Internal" basis, inside face | Option | No document read measures GFA or CFA to the inside face | Unsupported | **Supported** (as far as the documents read go). |
| No middle-of-wall basis | Missing | URA, SLA, BCA (SGFA) and SCDF (optional for AFA) measure to the middle of the wall (QS-02) | Contradicted by omission | **Supported at source.** |
| No exclusions (car park, M&E, voids) | Whole plate counted | URA excludes vehicle parking areas, M&E floors with headroom up to 1.8 m, and voids (QS-04 to QS-06) | Unsupported for URA GFA; acceptable for CFA | **Supported at source**, with the headroom now 1.8 m. |
| New build example rates 3,500 (tour) and 4,000 | Examples only | RLB 1Q 2026 per m2 CFA: office 10 to 25 storeys 3,130 to 5,140; retail 3,510 to 5,490; good condominium 3,730 to 4,700 | Inside some ranges; 3,500 below the good condo range | **Supported at source.** 3,500 is below RLB's good condominium low (3,690 in 3Q 2025, 3,730 in 1Q 2026). No change needed while the user types the rate. |
| A&A rate | User types it | No general A&A rate per m2. RLB gives office refurbishment only: CBD typical floor 970 to 2,050 S$/m2, excluding fit-out (Rider's Digest 2026, PDF p.15) | Unsupported (no source) | **Partly sourced**: office refurbishment only. |
| GST | Not shown | 9% from 1 Jan 2024 (IRAS). RLB rates exclude GST | Missing | **Supported at source.** |
| Preliminaries, contingency, fees | Not shown | RLB rates include preliminaries and exclude legal and professional fees. RLB does not mention contingency. No public Singapore percentage for any of the three | Missing; the note should say what the rate includes | **Supported at source** for preliminaries and fees. Contingency: no source either way. |

How the app could compute it (unchanged from the draft except where marked):
- **Building works rate (S$/m2 CFA)** x CFA. CFA = sum of plate areas to the outside face, including covered car park floors and basements (RLB definition, confirmed). The app's "External" figure matches this and should be labelled CFA.
- **Or a GFA rate (S$/m2 GFA)** x GFA, now possible because RLB publishes GFA rates. RLB's GFA excludes car park and driveway areas. RLB's regional report does not say which wall line its GFA uses; ask before relying on it. (Updated.)
- **URA GFA** (for planning): plate to the wall centre, minus voids, vehicle parking areas and M&E floors with headroom up to 1.8 m (updated from "1.5 m or 1.8 m"). Lift shafts and hollow service ducts count once at the lowest floor (updated). Balconies count (updated). The exclusions need room tags the app does not yet hold.
- **Fit-out rate (S$/m2)** x room area of the fitted rooms. RLB's office fit-out rates include workstations.
- **FF&E**: item rates x item counts from the schedule (user-entered).
- **Escalation**: base total x (target TPI / base TPI), from one named series. BCA annual and recent quarterly values are now at source.
- **GST**: not shown. The owner decided on 11 Dec 2026 that the app's cost estimate carries no GST line. The rate (9% from 1 Jan 2024) is recorded above only so that published rates, which exclude GST, are read correctly.
- **Preliminaries, contingency, fees**: separate lines as percentages the user types, since no public Singapore percentage was found. Say that RLB base rates already include preliminaries and exclude professional fees.

## Sources read

| Document | Edition | Where |
|---|---|---|
| URA Development Control Handbook, Gross Floor Area, and sub-pages (Balconies, Car Parks, Covered Walkway and Linkages, Household Shelters, Ledges, Lift Shaft, Loading and Unloading Platforms, M&E Spaces, Roof Eaves and Building Projections, Service Ducts, Void Decks, Walls and Columns) | Live pages, last updated 6 June 2026 to 2 December 2026 as each page shows | https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/gross-floor-area/ |
| URA Guidelines at a Glance: Gross Floor Area | Not stated | https://isomer-user-content.by.gov.sg/467/8cd67f30-0a07-4922-a5cb-8871694a5471/Summary_GFA.pdf |
| URA circular DC22-09, with Appendices 2 to 4 | 1 September 2022, effective 1 June 2023 | https://www.ura.gov.sg/guidelines/circulars/dc22-09/ ; https://isomer-user-content.by.gov.sg/467/86a61774-31f8-41ff-a10b-a8ae7498e3b7/dc22-09-Appendix2to4-updated.pdf |
| URA circular DC22-08 | 5 July 2022 | https://www.ura.gov.sg/guidelines/circulars/dc22-08/ |
| URA circular DC26-12 | 26 November 2026 | https://www.ura.gov.sg/guidelines/circulars/dc26-12/ |
| URA circular DC93-18 (archived) | 15 March 1993 | https://www.ura.gov.sg/guidelines/archived-circulars/dc93-18/ |
| RLB Singapore & Regional Report, June 2025 | Prices as at 1Q 2025 | https://www.rlb.com/wp-content/uploads/sites/5/2025/10/SG-Reg-Report-Jun-2025-Final.pdf |
| RLB Singapore & Regional Report 2H 2025 | Prices as at 3Q 2025 | https://www.rlb.com/wp-content/uploads/sites/5/2026/02/Singapore_Reg-Report-Dec-2025-Final-Compressed.pdf |
| RLB Singapore & Regional Report 1H 2026 | Prices as at 1Q 2026 | https://www.rlb.com/wp-content/uploads/sites/5/2026/09/WIP-SG-Reg-Report-Jun-2026_Compressed.pdf |
| RLB Rider's Digest 2026, Singapore | 1Q 2026 | https://www.rlb.com/wp-content/uploads/sites/5/2026/07/RLB-Riders-Digest-2026_Singapore_ecopy-20260707_FINAL.pdf |
| BCA free construction statistics sheets (six in all, four more in the second pass) | Data as at 19 February 2026 and 21 May 2026 | https://isomer-user-content.by.gov.sg/338/8bccb73e-69d7-4d11-84bc-24ad60d60198/free_stats.pdf ; https://isomer-user-content.by.gov.sg/338/df3b88eb-3efd-4770-82fb-4c0064725f9e/free_stats.pdf |
| BCA Standard Consultancy Agreement, Terms and Conditions for QS, Annex A | Sep 2024 version | https://isomer-user-content.by.gov.sg/338/f12edb85-89be-4bbf-8216-950c9954abcd/5qs-agreement-for-consultancy-services---annex.pdf |
| BCA free construction statistics sheets, tender price index | Data as at 27 November 2026, 21 August 2026, 21 May 2026 and 19 February 2026; read 22 December 2026 | https://isomer-user-content.by.gov.sg/338/4500591a-012f-447b-8e60-5ce642c2b3d5/free_stats.pdf ; https://isomer-user-content.by.gov.sg/338/fa2d52d9-9cc5-42f9-b59a-de819c357b52/free_stats.pdf |
| BCA www1.bca.gov.sg sitemap | Second pass | www1.bca.gov.sg |
| IRAS, "Prevailing GST rate" | Last updated 30 September 2026 | https://www.iras.gov.sg/taxes/goods-services-tax-(gst)/charging-gst-(output-tax)/when-to-charge-goods-and-services-tax-(gst)/prevailing-rate-of-9 |
| IRAS, "Preparing for GST rate change" | Last updated 3 September 2026 | https://www.iras.gov.sg/taxes/goods-services-tax-(gst)/gst-rate-change/gst-rate-change-for-business/preparing-for-gst-rate-change |
| Arcadis Quarterly Construction Cost Review, China and Hong Kong edition, with a Singapore column | Q4 2025 | https://www.arcadis.com/contentassets/878dff92938d421496c7d85bba0d443e/cnhk-qcc-2025-q4.pdf |
| Arcadis Quarterly Construction Cost Review, China and Hong Kong edition, with a Singapore column | Q2 2026 | https://www.arcadis.com/contentassets/51b6ca88731442dfa76230f3426cee33/cnhk-qcc-2026-q2-final-1-2.pdf |
| Arcadis Construction Cost Handbook Singapore 2019 | 4Q 2018 | https://media.arcadis.com/-/media/project/arcadiscom/com/perspectives/asia/publications/cch/2019/construction-cost-handbook-singapore-2019_001.pdf |
| Arcadis Construction Cost Handbook Singapore 2022 | 4Q 2021 | https://media.arcadis.com/-/media/project/arcadiscom/com/perspectives/asia/publications/cch/2022/singapore-construction-cost-handbook-2022.pdf |
| Arcadis Construction Cost Handbook China & Hong Kong 2025 | 4Q 2024 | https://media.arcadis.com/-/media/project/arcadiscom/com/perspectives/asia/publications/cch/2025/2025-cnhk-cost-handbookfinal-online.pdf |
| Arcadis handbook and quarterly review listing pages | Second pass | www.arcadis.com |
| SLA, "Land Betterment Charge" page | Last updated 15 September 2026 | https://www.sla.gov.sg/properties/land-betterment-charge/ |
| SLA press release, "Revision of Land Betterment Charge Rates from 1 September 2026" | 31 August 2026 | https://www.sla.gov.sg/news/press-release/revision-of-land-betterment-charge-rates-from-1-september-2026/ |
| SLA, "#SLAExplains: Demystifying the Land Betterment Charge (LBC)" | 12 March 2026 | https://www.sla.gov.sg/articles/demystifying-the-lbc/ |

## Change log

- 11 Dec 2026 · Drafted from public sources, checked at source in two passes, approved for use by the owner.
- 11 Dec 2026 · First pass: all sources opened on 11 Dec 2026; local copies in the session scratchpad under src/quantity-surveying/. "PDF p." is the page in the PDF file; "printed p." is the number on the page.
- 11 Dec 2026 · Second pass: the 21 NOT FOUND items were retried with www.arcadis.com, media.arcadis.com, www.sisv.org.sg, www.sla.gov.sg and www.bca.gov.sg reachable. 7 became confirmed (QS-13, QS-17b, QS-R12, QS-A02, QS-A03, QS-A04, QS-I04), 1 corrected (QS-R13), and 13 stay not read. Local copies under src2/quantity-surveying/. Final count over 53 checked items: 35 confirmed, 5 corrected, 13 not found.
- 11 Dec 2026 · Hosts in the second pass. Reached and used: www.arcadis.com, media.arcadis.com, www.sla.gov.sg, www.bca.gov.sg (redirects to www1.bca.gov.sg), isomer-user-content.by.gov.sg. Reached but the site refused automated clients: www.sisv.org.sg (HTTP 403, Cloudflare JavaScript challenge, home page and TPI PDF). Still blocked, not tried: www.turnerandtownsend.com, images.connect.arcadis.com, www.sjgroup.com, eservices.bca.gov.sg, www.singaporestandardseshop.sg. Not on the reachable list, not tried: www.goodrichglobal.com, www.asiainfrasolutions.com, leeandco.sg, savviprop.com, www.scribd.com, any JLL host. Reachable but not needed: go.gov.sg, file.go.gov.sg, info.corenet.gov.sg, sso.agc.gov.sg. In the first pass the proxy refused info.corenet.gov.sg (not requested on purpose; a page linked to it), and www.corenet.gov.sg, www.scdf.gov.sg, www.lta.gov.sg, www.pub.gov.sg and www.nea.gov.sg were reachable but no item needed them.
- 11 Dec 2026 · Not counted as items: the index formula (arithmetic, kept as a caution under QS-I07), the RLB Philippines row and the Malaysian preliminaries study (not Singapore, listed under Gaps). The three extra RLB rates read at source (QS-R08 to QS-R10) were not in the draft and are marked "added".
- 11 Dec 2026 · Ids assigned to items that had none: QS-R01 to QS-R17 for cost rates, QS-A01 to QS-A04 for allowances, QS-I01 to QS-I14 for indices and charges, and QS-18 (bonus GFA cap) and QS-19 (carpet area rule of thumb) for the two measurement items from the draft's Gaps list.
- 11 Dec 2026 · Questions to ask the user: unchanged from the draft, with two updates.
- 11 Dec 2026 · Rewritten into the standard layout. No figure changed.
- 11 Dec 2026 · Owner's decision recorded: no GST line in the app's cost estimate; the app is to relabel its current area as construction floor area and add a URA GFA basis.
- 11 Dec 2026 · The app now reports construction floor area and URA GFA side by side; exclusions go by room name pending the owner's decision above.
- 22 Dec 2026 · Owner's decision C6: old rates are adjusted by BCA's tender price index and both figures shown. Added QS-I15. QS-I07: 2Q and 3Q 2026 added and 1Q 2026 corrected from 140.2 to 140.3, read at BCA's sheet of 27 November 2026; the table now gives BCA's sheet date and the date read for every row.
- 26 Dec 2026 · Homes only: a "Homes" line added to QS-03, saying what flats and condominiums need instead (approved by the owner; read by an AI, see homes.md). The rule itself, and its owner note, are unchanged for every other building.
