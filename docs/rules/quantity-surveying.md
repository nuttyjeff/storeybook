# Quantity surveying specialist: knowledge base (verified against sources)

Scope: how floor area is measured in Singapore, how a concept cost plan is built, and published cost ranges, at concept and schematic stage.
Status: VERIFIED DRAFT for owner approval, 11 Dec 2026. Nothing here goes into the app until the owner approves each rule and each rate.
This file checks the draft at docs/rules-drafts/quantity-surveying.md against the source documents. Every row now has a status. A figure marked NOT FOUND must not be used.

## Summary

| Section | CONFIRMED | CORRECTED | NOT FOUND | Items |
|---|---|---|---|---|
| Measurement rules (QS-01 to QS-17, with QS-15 and QS-17 split in two) | 12 | 3 | 4 | 19 |
| Published cost ranges (table rows) | 7 | 0 | 3 | 10 |
| Notes under the cost table (Arcadis, landed houses) | 0 | 0 | 2 | 2 |
| Allowances and indices | 7 | 1 | 10 | 18 |
| Figures in the Gaps list | 2 | 0 | 2 | 4 |
| **Total** | **28** | **4** | **21** | **53** |

Not counted: the index formula (arithmetic, not a source claim), the RLB Philippines row and the Malaysian preliminaries study (not Singapore, so not checked), and statements that something was not found.

The corrections that matter most:
1. **M&E floor headroom (QS-06): 1.8 m, not "1.5 m or 1.8 m".** URA's live handbook says "up to 1.8m". The 1.5 m figure is from a 1993 circular.
2. **RLB also publishes Singapore rates per m2 of GFA**, beside its CFA rates. The draft said published rates are only per CFA. This changes the app finding on the "per m2 GFA" label (see the app section).
3. **Balconies (QS-07): all balconies are included as GFA.** URA's page makes no covered or uncovered split.
4. **Lift shafts (QS-09): counted once at the lowest floor.** The "double-deck counts twice" rule is only in the 1993 circular, not the live handbook.
5. **BCA tender price index:** the annual values 137.7 (2024) and 139.1 (2025) are confirmed at BCA. The draft's quarterly values (3Q 2023 = 136.0, 1Q 2024 = 137.1) were not found. Newer: 1Q 2026 = 140.2.
6. **Newer RLB rates (1Q 2026)** now exist. Warehouse fell from 1,600 to 2,270 (3Q 2025) to 1,090 to 1,540 S$/m2 CFA (1Q 2026).

## How to read the labels

- **CONFIRMED.** Read in the primary document. The row gives publisher, document, edition, page and URL, and a short exact quote.
- **CORRECTED.** The primary document says something different. The row gives the right figure and the old one.
- **NOT FOUND.** The likely document was opened and the item is not there, or the document could not be reached. The row says which.
- Page numbers: "PDF p." is the page in the PDF file. "printed p." is the number on the page.
- All sources were opened on 11 Dec 2026. Local copies are in the session scratchpad under src/quantity-surveying/.

## Measurement rules

| Rule | Status | Finding and citation |
|---|---|---|
| QS-01 | CONFIRMED | URA, Development Control Handbook, Gross Floor Area, Introduction (page "Last updated on 2 December 2026"), https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/gross-floor-area/ . Quote: "GFA is the total area of covered floor space, including the half thickness of external walls or other building facade elements (e.g. windows, railings, curtain walls), but excluding voids." |
| QS-02 | CONFIRMED | URA, SLA, BCA and SCDF, Circular No URA/PB/2022/09-DCG (DC22-09), "Harmonisation of Floor Area Definitions by URA, SLA, BCA and SCDF", 1 September 2022, effective 1 June 2023, https://www.ura.gov.sg/guidelines/circulars/dc22-09/ . Quotes: "All agencies' floor areas will be measured to the middle of the wall." "The revised floor area definitions ... will apply to all development applications submitted to URA on or after 01 June 2023." Old definitions continue for "All amendment applications for projects that had earlier obtained URA's Written Permission (WP) based on old floor area definitions" and for applications before 1 June 2023 that have or will result in Provisional Permission. Before: "URA's GFA is measured to include the full thickness of external walls". Also applies to GLS and iGLS sites launched on or after 1 Sep 2022. One nuance: SCDF "will allow" accessible floor area to the middle of the wall, and "the QP may also choose to compute AFA based on the net floor area" (Appendix 4). |
| QS-03 | CONFIRMED | DC22-09 Appendix 2, "URA's revised GFA definition", para 2, https://isomer-user-content.by.gov.sg/467/86a61774-31f8-41ff-a10b-a8ae7498e3b7/dc22-09-Appendix2to4-updated.pdf (PDF p.1). Quote: "all uncovered areas that form part of the strata area of the development will be computed as GFA" and AC ledges "that are included as strata area will be computed as GFA". Note: developers may keep AC ledges as common property and exclude them. The live handbook Ledges page (last updated 26 November 2026) now exempts non-strata AC ledges up to 3.0 m wide (Appendix 2 said 2 m). |
| QS-04 | CONFIRMED | DC22-09 Appendix 3, "SLA's revised strata definition", same PDF. Quote: "Voids (internal and external) will be excluded from strata area computation. In the Strata Certified Plan (CPST), voids will be indicated for reference only". |
| QS-05 | CONFIRMED | Live source: URA GFA handbook, "Car Parks, Motorcycle Parks and Related Facilities" (last updated 6 June 2026), https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/gross-floor-area/car-parks-motorcycle-parks-and-related-facilities/ . Quotes: "Vehicle parking related areas on common car park floors are excluded from GFA." "Non-car parking areas and all enclosed areas on car park floors, except M&E rooms within basement car park floors, are included as GFA." Examples: "staircases, storage rooms, toilets and corridors". Lift lobbies count, limited to the lift shaft size or the lobby, "whichever is smaller". Raised loading and unloading platforms are included (Loading and Unloading Platforms page). Exceptions where parking lots do count: lots in a strata unit, and lots above the LTA upper bound for commercial, hotel, mixed-use, Central Area residential and business parks near MRT. The draft's DC93-18 wording ("enclosed staircases, loading/ unloading platforms, stores, toilets, lift lobbies will continue to be counted as GFA") is also confirmed at https://www.ura.gov.sg/guidelines/archived-circulars/dc93-18/ . |
| QS-06 | CORRECTED | **The limit is 1.8 m.** URA GFA handbook, "Mechanical and Electrical (M&E) Spaces" (last updated 6 June 2026), https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/gross-floor-area/mechanical-and-electrical-me-spaces/ . Quote: "M&E floors with headroom of up to 1.8m are excluded from GFA." Headroom is "measured from the floor to the underside of the upper floor"; a false ceiling is not an upper floor. "For M&E floors with varying headroom ... the entire floor is included as GFA." Also excluded: M&E rooms "within fully sunken common basement carparks". The 1.5 m figure is from Circular URA/PB/93/18-DCD, 15 March 1993 ("limited height clearance (1.5m or less)"), which is archived and superseded. Old draft: "unresolved, 1.5 m or 1.8 m". |
| QS-07 | CORRECTED | URA GFA handbook, "Balconies" (last updated 6 June 2026), https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/gross-floor-area/balconies/ . Quote: "Balconies are included as GFA." The page draws no line between covered and uncovered balconies. URA "Guidelines at a Glance: Gross Floor Area" (https://isomer-user-content.by.gov.sg/467/8cd67f30-0a07-4922-a5cb-8871694a5471/Summary_GFA.pdf, PDF p.1) ticks balconies as "Included as GFA" and as "GFA Over and Above" Master Plan control (Balcony Incentive Scheme). Old draft: "covered balconies count; uncovered balconies are generally not counted". The "not counted" wording is only in DC93-18 (1993). |
| QS-08 | CONFIRMED | URA GFA handbook, "Void Decks" (last updated 6 June 2026), https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/gross-floor-area/void-decks/ . Quote: "Void decks are included as GFA." |
| QS-09 | CORRECTED | URA GFA handbook, "Lift Shaft" (last updated 6 June 2026), https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/gross-floor-area/lift-shaft/ . Quote: "Lift shafts, including the half thickness of the walls, are included as GFA once at the lowest floor." "Service Ducts" page: "included as GFA once at the lowest floor, if the vertical shaft is entirely a void space. If the service ducts are slabbed over at every floor, the service duct at each floor is included as GFA." The rule "double-deck lift shaft counts twice" is in DC93-18 (1993) only ("twice for double lift cabin in double decker lifts") and is not on the live page. Old draft cited a Scribd copy of unknown edition. |
| QS-10 | CONFIRMED | URA GFA handbook, "Household Shelters" (last updated 6 June 2026), https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/gross-floor-area/household-shelters/ . Quote: "Household shelters are included as GFA." Excluded: "The part of the household shelter core that extends into the building foundation." Also excluded: the RC slab at an intermediate level between floors, or at roof level. |
| QS-11 | CONFIRMED | URA Circular No URA/PB/2026/12-DCG (DC26-12), "Revisions to Gross Floor Area (GFA) exemptions for roof eaves, sun-shading devices and covered linkways", 26 November 2026, "With immediate effect", https://www.ura.gov.sg/guidelines/circulars/dc26-12/ . Quotes: "Currently, the area covered by roof eaves and sun-shading devices below the sixth storey may be exempted from GFA up to a maximum depth of 2m." "the maximum depth ... will be increased to 3m". Conditions: "column-free with no vertical supports", "not accessible except for maintenance purposes only", comply with setback and "green buffer/planting verge requirements". Linkways (now confirmed at source, was secondary only): "covered linkways will be exempted from GFA computation even if they are not incorporated as part of a landscaped area." Greenery requirements still apply. The handbook pages (last updated 26 November 2026) match. |
| QS-12 | CONFIRMED | Rider Levett Bucknall, "Singapore & Regional Report 2H 2025" (prices as at 3Q 2025), Construction Prices in the Region, PDF p.23 (printed pp.20 to 21), https://www.rlb.com/wp-content/uploads/sites/5/2026/02/Singapore_Reg-Report-Dec-2025-Final-Compressed.pdf . Quote: "Construction Floor Area (CFA) - The area of all building enclosed covered spaces measured to the outside face of external walls including covered basement and above ground car park areas." Same wording in the 1H 2026 report (PDF p.23) and in RLB Rider's Digest 2026, Terminology, PDF p.10 (printed p.10). **New:** the same table has a second Singapore column, "SGD/m2 GFA" (see cost table). |
| QS-13 | NOT FOUND | Arcadis document not reached: www.arcadis.com is not on the reachable host list, so it was not tried. Nothing here can be used until it is read. |
| QS-14 | CONFIRMED | The principle is now stated at source. RLB's 2H 2025 and 1H 2026 reports give separate Singapore rates per m2 CFA and per m2 GFA for the same building types, and they differ (for example good condominium 3,690 to 4,650 per m2 CFA against 4,930 to 6,050 per m2 GFA, 3Q 2025, PDF p.23). RLB Rider's Digest 2026, Terminology, PDF p.10, defines GFA as "the area of building enclosed covered spaces excluding carpark and driveway areas calculated for purposes of planning submissions" and CFA as including car parks. No GFA-to-CFA ratio is published. |
| QS-15a (SISV SMM) | CONFIRMED | BCA, Standard Consultancy Agreement, "Terms and Conditions for QS, Annex A (Sep 2024 version)", page A/2, https://isomer-user-content.by.gov.sg/338/f12edb85-89be-4bbf-8216-950c9954abcd/5qs-agreement-for-consultancy-services---annex.pdf (linked from https://www1.bca.gov.sg/growth-and-transformation/procurement/standard-contract-forms/standard-consultancy-agreement/ ). Quote: "the latest edition of the Standard Method of Measurement of Building Works issued by the Singapore Institute of Surveyors and Valuers". The draft's old URL on www1.bca.gov.sg now redirects to the procurement page. Edition and content of the SMM not seen (sold by SISV). |
| QS-15b (CP 97-1 and CP 97-2) | NOT FOUND | www.singaporestandardseshop.sg is not on the reachable list; not tried. |
| QS-16 | NOT FOUND | SS CP 80:1999 (Singapore Standards eShop) and the Scribd lecture copy are on hosts not on the reachable list; not tried. Related, not a substitute: RLB Rider's Digest 2026, Terminology, PDF p.10, says "Building Works include substructure (piling, foundation, and basement), super-structure, architectural works, finishes and fittings, external works, site works, preliminaries, attendance and other builder's work in connection with services", and Building Services include M&E "and preliminaries". |
| QS-17a (LBC replaced DC, TDL and DP) | CONFIRMED | URA Circular No URA/PB/2022/08-DCG (DC22-08), "Land Betterment Charge Arising From Planning Applications And / Or Involving Lifting Of Restrictive Covenants", 5 July 2022, https://www.ura.gov.sg/guidelines/circulars/dc22-08/ . Quote: "With effect from 1 August 2022, a new Land Betterment Charge (LBC) will replace DP, DC and TDL." Charged and collected by SLA. Table of Rates method "based on LBC rates by use groups in each geographical sectors"; a Valuation method by the Chief Valuer of IRAS applies in some cases. Initial rate "generally set at 70% of the increase in land value". |
| QS-17b (rates per m2, revised 1 Mar and 1 Sep, table 1 Sep 2026 to 28 Feb 2027) | NOT FOUND | These details are on www.sla.gov.sg, which is not on the reachable list; not tried. DC22-08 does not give the revision dates or the current table. |

## Published cost ranges

The RLB figures below were read in RLB's own reports. Every RLB Singapore figure is in Singapore dollars and excludes GST. RLB's stated inclusions (3Q 2025 and 1Q 2026 reports, PDF p.23): "include a general allowance for foundation, car park, external works and preliminaries". RLB's stated exclusions (same pages): "Land cost, Legal and professional fees, Development charges, Authority fees, Finance costs, Loose furniture, fittings and works of art (unless otherwise stated), Tenancy work, Site infrastructure work in master development, Diversion of existing services, Green Mark / LEED / green building cost premiums, Resident site staff cost, Models and prototypes, ... Future cost escalation, Service Provider Fees, Taxes, including Goods and Services Tax (GST)". RLB does not mention contingency. Hotel rates include FF&E.

| Building type | Low | High | Unit | Year or quarter | Publisher and document | URL | Includes / excludes | Status | Notes |
|---|---|---|---|---|---|---|---|---|---|
| Office, good quality, 10 to 25 storeys | 3,070 | 5,030 | S$/m2 CFA | 3Q 2025 | RLB, Singapore & Regional Report 2H 2025, PDF p.23 | https://www.rlb.com/wp-content/uploads/sites/5/2026/02/Singapore_Reg-Report-Dec-2025-Final-Compressed.pdf | As stated above | CONFIRMED | Quote: "Good Quality, 10 to 25 storeys 3,070 - 5,030". Same row per m2 GFA: 3,770 to 6,290. Newer, 1Q 2026 (Report 1H 2026, PDF p.23): 3,130 to 5,140 CFA; 3,850 to 6,420 GFA. |
| Retail, shopping mall | 3,460 | 5,320 | S$/m2 CFA | 3Q 2025 | as above | as above | as above | CONFIRMED | "Retail/ Shopping Mall 3,460 - 5,320". GFA: 5,370 to 7,330. 1Q 2026: 3,510 to 5,490 CFA; 5,440 to 7,560 GFA. |
| Condominium, good quality | 3,690 | 4,650 | S$/m2 CFA | 3Q 2025 | as above | as above | as above | CONFIRMED | "Good Quality Condominium 3,690 - 4,650". GFA: 4,930 to 6,050. 1Q 2026: 3,730 to 4,700 CFA; 4,980 to 6,110 GFA. |
| Condominium, luxury | 4,670 | 6,390 | S$/m2 CFA | 3Q 2025 | as above | as above | as above | CONFIRMED | "Luxury Condominium 4,670 - 6,390". GFA: 5,980 to 8,310. 1Q 2026: 4,720 to 6,440 CFA; 6,050 to 8,370 GFA. |
| Factory | 2,010 | 2,740 | S$/m2 CFA | 3Q 2025 | as above | as above | as above | CONFIRMED | "Factory 2,010 - 2,740". GFA: "NA". 1Q 2026: 1,710 to 2,450 CFA. |
| Warehouse | 1,600 | 2,270 | S$/m2 CFA | 3Q 2025 | as above | as above | as above | CONFIRMED | "Warehouse 1,600 - 2,270". GFA: "NA". 1Q 2026: 1,090 to 1,540 CFA (a large drop; use the newer figure). |
| Office, Grade A, base build (SJ Group via Goodrich Global) | | | | | | | | NOT FOUND | www.sjgroup.com and www.goodrichglobal.com are not on the reachable list; not tried. Old figure 4,000 to 5,000 must not be used. |
| Hotel, 5-star, base build (SJ Group via Goodrich Global) | | | | | | | | NOT FOUND | Same hosts. Old figure 5,800 to 6,200 must not be used. RLB's own figure instead: five star 6,490 to 7,940 S$/m2 CFA, including FF&E, 3Q 2025 (PDF p.23); 6,500 to 7,950, 1Q 2026. |
| Office fit-out, general offices, open planned | 590 | 1,230 | S$/m2 (area basis not stated) | 1Q 2026 | RLB, Rider's Digest 2026 (Singapore), Office Fit-Out, PDF p.15 (printed p.19) | https://www.rlb.com/wp-content/uploads/sites/5/2026/07/RLB-Riders-Digest-2026_Singapore_ecopy-20260707_FINAL.pdf | "The following costs that include workstations are an indication of those currently achievable for good quality office accommodation." All figures "exclude GST" (PDF p.2). | CONFIRMED | Column labels are now clear: "Open Planned" 590 to 1,230; "Partitioned" 1,100 to 1,640. Also: major company HQ 1,060 to 1,760 and 1,290 to 2,460; financial institution 1,290 to 2,350 and 2,110 to 3,280. |
| All building types, average (Turner and Townsend) | | | | | | | | NOT FOUND | www.turnerandtownsend.com is not on the reachable list; not tried. Old figure 3,972 (US$3,104) must not be used. |

Other RLB rates read at source (not in the draft, for the owner to consider):
- RLB Rider's Digest 2026, Building Construction Prices, PDF p.11 (printed p.11), 1Q 2026, "Range Of Cost Per Construction Floor Area (CFA)", split into building works, building services and total. Examples of the total: office standard outside CBD 3,130 to 4,950; condominium medium 3,010 to 3,720, good 3,730 to 4,705, luxury 4,720 to 6,445; terrace house 3,430 to 4,065; semi-detached 3,585 to 4,915; detached 5,095 to 8,400; light industrial 1,715 to 2,455; logistics warehouse 1,060 to 1,535; basement car park 2,165 to 3,355. That page says the prices "include a general allowance for foundation, car park and external works" and excludes land, "legal and professional fees", development charges, authority fees, finance costs, future cost escalation, "Goods & Services Tax" and others.
- RLB Rider's Digest 2026, Office Refurbishment, PDF p.15: "CBD offices typical floor 970 - 2,050" S$/m2; includes demolition and new finishes "but exclude fitting-out".
- RLB Rider's Digest 2026, international table, PDF p.20, 4Q 2025, Singapore per m2 CFA: office premium 3,650 to 6,300, Grade A 2,800 to 4,950; mall 3,400 to 5,200; residential multi storey 3,150 to 4,550 (PDF p.20); hotels 5 star 6,400 to 7,800, 3 star 4,450 to 5,400 (PDF p.21). These differ from the 3Q 2025 regional report; use one RLB document at a time.

Notes on the table:

| Note | Status | Finding |
|---|---|---|
| Arcadis Singapore rates basis (nett of GST, no basement, flat ground, exclusions; 2022 and 2019 handbooks) | NOT FOUND | www.arcadis.com and media.arcadis.com are not on the reachable list; not tried. |
| Landed houses, Lee and Co (S$280 to 330 and 320 to 420 per ft2) | NOT FOUND | leeandco.sg is not on the reachable list; not tried. RLB's own landed rates per m2 CFA are listed above instead. |

## Allowances and indices

| Item | Status | Finding and citation |
|---|---|---|
| Preliminaries: RLB rates include a general allowance | CONFIRMED | RLB, Singapore & Regional Report 1H 2026 (prices as at 1Q 2026), PDF p.23, https://www.rlb.com/wp-content/uploads/sites/5/2026/09/WIP-SG-Reg-Report-Jun-2026_Compressed.pdf . Quote: "All construction prices stated herein are as at 1st Quarter 2026, and include a general allowance for foundation, car park, external works and preliminaries." Same wording for 3Q 2025 in the 2H 2025 report. RLB element rates in the Rider's Digest 2026 (PDF p.12) "exclude preliminaries". No Singapore preliminaries percentage was found in any document read. |
| Preliminaries: Arcadis 2019 handbook says the same | NOT FOUND | Arcadis hosts not on the reachable list. |
| Contingency: Arcadis 2019 rates exclude contingencies | NOT FOUND | media.arcadis.com not on the reachable list. RLB's exclusion lists do not mention contingency either way. No Singapore percentage found. |
| Professional fees: Arcadis rates exclude fees | NOT FOUND | Arcadis hosts not reached. At source instead: RLB rates exclude "Legal and professional fees" (2H 2025 and 1H 2026 reports, PDF p.23; Rider's Digest 2026, PDF p.11). No Singapore fee percentage found. |
| GST is 9% from 1 Jan 2024 | CONFIRMED | IRAS, "Prevailing GST rate" (last updated 30 September 2026), https://www.iras.gov.sg/taxes/goods-services-tax-(gst)/charging-gst-(output-tax)/when-to-charge-goods-and-services-tax-(gst)/prevailing-rate-of-9 . Quotes: "The current GST rate in Singapore is 9%." Table: "1 January 2024 to present 9%". |
| GST was 8% in 2023 and 7% before, two steps announced in Budget 2022 | CONFIRMED | Same IRAS page: "1 January 2023 to 31 December 2023 8%", "1 July 2007 to 31 December 2022 7%". IRAS, "Preparing for GST rate change" (last updated 3 September 2026), https://www.iras.gov.sg/taxes/goods-services-tax-(gst)/gst-rate-change/gst-rate-change-for-business/preparing-for-gst-rate-change : "In Budget 2022, the Minister of Finance announced that the GST rate would be increased from: (i) 7% to 8% with effect from 1 Jan 2023; and (ii) 8% to 9% with effect from 1 Jan 2024." |
| Supplies spanning 1 Jan 2024 follow transitional rules | CONFIRMED | Same "Preparing" page: charge 9% on or after 1 Jan 2024 "unless you have elected to charge GST at 8% under the rate change transitional rules subject to the conditions for the election." |
| Arcadis rates are nett of GST | NOT FOUND | Arcadis hosts not reached. At source instead: RLB rates exclude GST (see cost table) and Rider's Digest 2026 says "All figures are rounded and exclude GST" (PDF p.2). |
| BCA TPI: what it measures | CORRECTED | BCA's own definition was not seen (BCA's Construction InfoNet, eservices.bca.gov.sg, is not on the reachable list). RLB Rider's Digest 2026, Tendering Limits, PDF p.38, describes it as: "The Tender Price Index (TPI) published by BCA every quarter reflects the recent trend in construction costs due to changes in material prices, manpower, plant and machinery, overheads and profits." Old draft: "materials, labour, competition, risk and profit". RLB's index notes add: "The index basket here excludes piling works and Mechanical & Electrical services" (Rider's Digest 2026 PDF p.7; 1H 2026 report PDF p.8). |
| BCA TPI base year 2010 = 100 | CONFIRMED | BCA, free construction statistics sheet, "TENDER PRICE INDEX (2010=100) (Data as at 21 May 2026)", p.1, https://isomer-user-content.by.gov.sg/338/8bccb73e-69d7-4d11-84bc-24ad60d60198/free_stats.pdf . RLB Rider's Digest 2026 PDF p.7: "With effect from the 1st Quarter of 2015, BCA has implemented the new TPI series with Base Year 2010 = 100." |
| BCA TPI 2024 = 137.7, 2025 = 139.1 (+1.01%) | CONFIRMED | Same BCA sheet (data as at 21 May 2026): "2024 137.7", "2025 139.1", "1Q2026 140.2". 139.1 / 137.7 = 1.0102. Earlier BCA sheet (data as at 19 February 2026), https://isomer-user-content.by.gov.sg/338/df3b88eb-3efd-4770-82fb-4c0064725f9e/free_stats.pdf : 1Q2025 138.4, 2Q2025 139.0, 3Q2025 139.3, 4Q2025 139.7, 2025 139.1. Full series on the sheet: 2017 96.7, 2018 98.6, 2019 99.9, 2020 102.8, 2021 117.1, 2022 130.7, 2023 136.1. Note: RLB's 2H 2025 report printed 2025 as "138.9" (preliminary); BCA's later sheets give 139.1. |
| BCA TPI 3Q 2023 = 136.0, 1Q 2024 = 137.1 | NOT FOUND | The BCA sheets read give only annual values for 2023 (136.1) and 2024 (137.7). The AIS report host (www.asiainfrasolutions.com) is not on the reachable list. |
| BCA building works index Dec 2023 = 115.4, Dec 2024 = 120.4 | NOT FOUND | Not on the BCA free statistics sheets read. Source was secondary. |
| SISV quarterly TPI | NOT FOUND | www.sisv.org.sg is not on the reachable list; not tried. |
| Forecast: RLB 3% to 5% tender price rise for 2026 | CONFIRMED | RLB, Singapore & Regional Report 2H 2025, Highlights, PDF p.4 (printed p.2): "Singapore 1.8 3.0 - 5.0" under "TPI Movement (%) Y-o-Y, 2025 (f), 2026 (f)". **Newer:** RLB 1H 2026 report, PDF p.4: Singapore 1Q 2026 "4.0", 2026 (f) "4.0 - 7.0". |
| Forecast: Turner and Townsend 5% and about 4% | NOT FOUND | www.turnerandtownsend.com not on the reachable list. |
| Forecast: SJ Group 2% to 5% | NOT FOUND | www.sjgroup.com not on the reachable list. |
| Forecast: JLL 2.5% to 3.5% | NOT FOUND | No JLL document identified on a reachable host. |

**Moving a rate between years** (not counted; arithmetic, not a source claim): rate in target period = published rate x (TPI of target period / TPI of the rate's period), using one series throughout. BCA's own series (2010 = 100) is now readable at source for annual values and recent quarters. RLB publishes its own TPI too (2025 = 144.6, 2026p = 147.7, 1H 2026 report PDF p.8); do not mix it with BCA's. The owner should approve which series the app uses.

## The app's current cost table beside the sources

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

## What the specialist should ask the user

Unchanged from the draft, with two updates:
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

## How the app could compute it

Unchanged from the draft except where marked.
- **Building works rate (S$/m2 CFA)** x CFA. CFA = sum of plate areas to the outside face, including covered car park floors and basements (RLB definition, confirmed). The app's "External" figure matches this and should be labelled CFA.
- **Or a GFA rate (S$/m2 GFA)** x GFA, now possible because RLB publishes GFA rates. RLB's GFA excludes car park and driveway areas. RLB's regional report does not say which wall line its GFA uses; ask before relying on it. (Updated.)
- **URA GFA** (for planning): plate to the wall centre, minus voids, vehicle parking areas and M&E floors with headroom up to 1.8 m (updated from "1.5 m or 1.8 m"). Lift shafts and hollow service ducts count once at the lowest floor (updated). Balconies count (updated). The exclusions need room tags the app does not yet hold.
- **Fit-out rate (S$/m2)** x room area of the fitted rooms. RLB's office fit-out rates include workstations.
- **FF&E**: item rates x item counts from the schedule (user-entered).
- **Escalation**: base total x (target TPI / base TPI), from one named series. BCA annual and recent quarterly values are now at source.
- **GST**: total before GST x 9% (confirmed), as a separate line.
- **Preliminaries, contingency, fees**: separate lines as percentages the user types, since no public Singapore percentage was found. Say that RLB base rates already include preliminaries and exclude professional fees.

## Gaps

| Gap item | Status | Finding |
|---|---|---|
| RLB 1Q 2025 condominium figures (good 3,590 to 4,520, luxury 4,540 to 6,210 per m2 CFA) | CONFIRMED | RLB, Singapore & Regional Report (June 2025, prices as at 1Q 2025), PDF p.23, https://www.rlb.com/wp-content/uploads/sites/5/2025/10/SG-Reg-Report-Jun-2025-Final.pdf : "Good Quality Condominium 3,590 - 4,520", "Luxury Condominium 4,540 - 6,210" (SGD/m2 CFA). Per m2 GFA: 4,790 to 6,190 and 6,210 to 8,720. Superseded by later quarters above. |
| Bonus GFA cap of 10% over Master Plan | CONFIRMED | URA GFA handbook main page: "Bonus GFA is allowed over and above the MP GPR subject to a maximum of 10% of the MP GPR." Now at source, no longer from Wikipedia. |
| Arcadis 2025 handbook figures (460 to 720, 460 to 610) | NOT FOUND | Arcadis hosts not reached. |
| Broker rule of thumb, carpet area about 90% of NLA (savviprop.com) | NOT FOUND | Host not on the reachable list; not tried. Still not a usable standard. |

Still open:
- No public Singapore percentage for preliminaries, contingency or professional fees in any document read.
- No public Singapore rate per m2 for general A&A work (only RLB office refurbishment).
- No Currie and Brown Singapore figures sought (no reachable host identified).
- No public Singapore net-to-gross area ratio from URA, SISV or BCA.
- SS CP 80 element list and the SISV SMM edition: not seen.
- BCA's own definition of the TPI: not seen (InfoNet not reachable).
- BCA's floor area for statistics: DC22-09 Appendix 4 says "SGFA refers to the total floor area of a building, regardless of the usage of the space" and "will aggregate GFA/Strata Area and be measured to the middle of the external wall". BCA's own definition of construction floor area, if any, not found.
- RLB's regional report gives no definition of its "SGD/m2 GFA" column; only the Rider's Digest defines GFA (excluding car park and driveway areas).

## Not checked

- RLB Philippines row (4,200, 5,100, 6,000, 7,400): not Singapore, out of scope.
- Malaysian preliminaries study (5% to 10%): not Singapore, out of scope.
- Every item that sits only on a host not on the reachable list (see below). These are marked NOT FOUND above.

## Hosts still needed

Not on the reachable list, so not tried in this pass. Each holds a document the draft cites:
- www.arcadis.com, media.arcadis.com, images.connect.arcadis.com (QS-13, Arcadis notes, contingency, fees, nett of GST)
- www.sisv.org.sg (SISV TPI, SMM)
- www.sla.gov.sg (LBC rates and revision dates, QS-17b)
- www.singaporestandardseshop.sg (CP 97, SS CP 80)
- eservices.bca.gov.sg (BCA Construction InfoNet, TPI definition and full quarterly series)
- www.sjgroup.com, www.goodrichglobal.com (SJ Group rates and forecast)
- www.turnerandtownsend.com (T&T survey and forecast)
- www.asiainfrasolutions.com (AIS quarterly TPI)
- leeandco.sg, savviprop.com, nipponbuilders.com, theindependent.sg, www.scribd.com (secondary pages; primary sources now replace most of them)

Refused by the proxy during this pass: info.corenet.gov.sg (not requested on purpose; a page linked to it). www.corenet.gov.sg, www.scdf.gov.sg, www.lta.gov.sg, www.pub.gov.sg and www.nea.gov.sg were reachable but no item needed them.

## Sources opened

- URA GFA handbook and sub-pages (Balconies, Car Parks, Covered Walkway and Linkages, Household Shelters, Ledges, Lift Shaft, Loading and Unloading Platforms, M&E Spaces, Roof Eaves and Building Projections, Service Ducts, Void Decks, Walls and Columns), www.ura.gov.sg
- URA Guidelines at a Glance, GFA, isomer-user-content.by.gov.sg/467/8cd67f30-...
- URA circulars DC22-09 (with Appendices 2 to 4 PDF), DC22-08, DC26-12, DC93-18 (archived)
- RLB Singapore & Regional Reports: June 2025 (1Q 2025), 2H 2025 (3Q 2025), 1H 2026 (1Q 2026); RLB Rider's Digest 2026 Singapore (1Q 2026)
- BCA free construction statistics sheets (data as at 19 February 2026 and 21 May 2026); BCA QS Annex A (Sep 2024 version)
- IRAS "Prevailing GST rate" and "Preparing for GST rate change"
