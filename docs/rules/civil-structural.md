# Civil and structural rules

**For:** the Civil and structural specialist in StoreyBook's AI assistant.
**Status:** Approved for use by the owner on 11 Dec 2026, open to change. Rules marked "Not read" are never used.
**Last checked at source:** 11 Dec 2026.

## How to edit this file

Each rule is one block that starts with a line like `#### ARC-07 · Title`. To change a rule, edit its **Rule** line and, if the source changed, its **Source** and **Quote** lines. Write why in **Owner note**, with your initials and the date. To stop a rule being used, change **Status** to `Not read` or delete the block. To add a rule, copy a block, give it the next free number, and fill every line. Keep the labels (**Rule:**, **Applies to:** and so on) exactly as they are: the app reads them. Then add one line to the Change log at the bottom. Your edit outranks what was read at source.

## Summary

| | Count |
|---|---|
| Rules in use | 70 |
| Not read (not used) | 0 |

## Rules

### Design codes and loads

#### CNS-01 · Eurocodes with Singapore National Annexes

- **Rule:** Design structures to the Eurocodes as adopted in Singapore (prefix "SS EN") with their Singapore National Annexes. Where there is no Singapore National Annex, use the UK National Annex. The Eurocodes took effect in Singapore on 1 April 2013.
- **Applies to:** All new building structural design.
- **Source:** BCA, Approved Document, Version 7.08 (October 2025), Section B, paragraphs B.3.1a and B.3.1b, PDF page 26; History of Amendments, S/N 13 "Ver 5.0", PDF page 4 · https://isomer-user-content.by.gov.sg/338/9b829cff-5743-47b1-8fbf-b4c8f426d6df/approved-document-v7-07.pdf
- **Quote:** "B.3.1a Structural design standards shall be based on the Eurocode design standards. Mixing the Eurocode design standards with the old superseded Singapore/British design standards within the same building design is not acceptable." "B.3.1b Any reference to the Eurocodes must be taken to include reference to the relevant Singapore National Annex listed in Annex A. However, in the absence of Singapore National Annex, reference shall be made to the relevant UK National Annex." History: "13 Ver 5.0 – Revisions to Section B on Structural Design and Construction ... 01 Apr 2013"; "Paragraph B.3 – Addition of new paragraphs B.3.1a, B.3.1b and B.3.1c to incorporate the Eurocodes as part of the acceptable solutions."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Caution:** 1 April 2013 is the revision date of Approved Document Ver 5.0, which first added the Eurocodes "as part of the acceptable solutions" with transition provisions for the older standards. The current text makes the Eurocodes the only route. BCA's link is named "v7-07" but the file is v7.08.
- **Owner note:**

#### CNS-02 · No mixing of Eurocodes with old standards

- **Rule:** Do not mix the Eurocode design standards with the older Singapore or British design standards within the same building design.
- **Applies to:** All building structural design.
- **Source:** BCA circular APPBCA-2025-03, "Updates to the Approved Document (1 March 2025)", Annex A, clause B.3.1a, PDF page 2 · https://isomer-user-content.by.gov.sg/338/3a330cb4-865a-4f72-8c97-daa25ca6dcc4/circular-on-updates-to-the-approved-document.pdf
- **Quote:** "Mixing the new Eurocode design standards with the old superseded ... Singapore/British design standards within the same building design is ... not acceptable."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Caution:** Version 7.07 applies to projects whose first plans go to the Commissioner of Building Control on or after 1 September 2025. Version 7.08 (circular APPBCA-2025-22, 1 Oct 2025) changed Section B only editorially and applies immediately.
- **Owner note:**

#### CNS-03 · Seismic check for buildings over 20 m

- **Rule:** New buildings above 20 m in height, and existing buildings undergoing very major addition or alteration works, must be checked for seismic actions only where they stand on the ground types in the table below; otherwise seismic action need not be considered. Ductility Class Low (DCL) design and detailing may be used, and seismic loads are designed to SS EN 1998-1.
- **Applies to:** New buildings taller than 20 m; very major A&A; only on the ground types below (ground type comes from site investigation, so the app can only flag "check ground type").
- **Source:** BCA, BC3:2013 Guidebook for Design of Buildings in Singapore to Requirements in SS EN 1998-1 (25 Apr 2013), Clause 1.1, 1.2 and footnotes A to D, PDF page 7 (printed "Page 6 of 26"); Figure 1 flowchart, PDF page 8; Clause 2.1, PDF page 9; BCA, Approved Document v7.08, B.3.2.1(g), PDF page 27 · https://isomer-user-content.by.gov.sg/338/d7092c1f-3b73-4e1c-a6ab-58a71a16d278/bc3-2013.pdf ; https://isomer-user-content.by.gov.sg/338/9b829cff-5743-47b1-8fbf-b4c8f426d6df/approved-document-v7-07.pdf
- **Quote:** "1.1 New buildings that are above 20 metres in height and existing buildings undergoing very major addition or alteration works founded on certain Ground Types shall be checked for an enhanced robustness consideration to cater for impact of Seismic Actions due to distant earthquakes ... • Special buildings on Ground Types "C", "D" or "S1" and • Ordinary buildings on Ground Types "D" or "S1"". Flowchart: "Building height, H > 20 metres? ... N ... Seismic Action need not be considered in design". "2.1 The building height, H shall be taken from the foundation or top of a rigid basement to the topmost habitable structural floor level". Approved Document: "Seismic loads ... SS EN 1998-1".
- **Checked:** Read at source, corrected: the first draft said the 20 m trigger applied to every building over 20 m.
- **Status:** In use
- **App check:** Height from foundation or top of a rigid basement to the topmost habitable structural floor; over 20 m flag "seismic check needed if Ground Type D or S1 (or C, D, S1 for hospitals, fire stations, civil defence and Government or institutional buildings)".
- **Caution:** BCA calls the check an "enhanced robustness consideration". BC3:2013 is a BCA guidebook, not the Approved Document itself; the Approved Document names SS EN 1998-1 for seismic loads but does not state the 20 m trigger. BCA still links BC3:2013 as current guidance.
- **Owner note:**

| Item | Detail |
|---|---|
| Special buildings (hospitals, fire stations, civil defence installations, Government Ministry offices and institutional buildings) | Check on Ground Type C, D or S1 |
| Ordinary buildings | Check on Ground Type D or S1 |
| Height H | From the foundation, or the top of a rigid basement, to the topmost habitable structural floor |
| Very major A&A | Adding floors so the building goes above 20 m; structural works affecting key elements supporting more than 60% of the structural floor area of a building over 20 m; or adding new structural floor area of more than 60% of the existing area of a building over 20 m |

#### CNS-04 · Imposed roof loads to SS EN 1991-1-1

- **Rule:** Take imposed roof loads from SS EN 1991-1-1 (Actions on structures, densities, self-weight and imposed loads for buildings). Do not quote kN/m2 values until the owner supplies them from the purchased National Annex.
- **Applies to:** All floors and roofs.
- **Source:** BCA circular APPBCA-2025-03, Annex A, Approved Document v7.07 clause B.3.2.1(d), PDF page 2 · https://isomer-user-content.by.gov.sg/338/3a330cb4-865a-4f72-8c97-daa25ca6dcc4/circular-on-updates-to-the-approved-document.pdf
- **Quote:** "(d) Imposed roof loads ... Densities, self-weight and imposed loads for buildings - SS EN 1991 - 1-1."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Caution:** Confirmed as a code reference only. The draft's edition years "SS EN 1991-1-1:2008 (2017)" and "NA ... (2017)" were removed because they were not seen in any open document. The Singapore Standards eShop, which lists them, was not tried (blocked host).
- **Owner note:**

### Buildability and prefabrication

#### CNS-05 · Buildability scores from 5,000 m2 GFA

- **Rule:** Projects with a gross floor area of 5,000 m2 or more must meet the minimum Buildable Design Score (B-Score) and Constructability Score (C-Score). This also covers A&A where new or reconstructed floor area totals 5,000 m2 or more.
- **Applies to:** New building works, GFA at least 5,000 m2. Also A&A where new or reconstructed floor area totals 5,000 m2 or more.
- **Source:** BCA, "Buildability and Constructability Framework" web page; BCA Guide to BDAS for COP 2022 (March 2026), FAQ 8, PDF page 47 · https://www1.bca.gov.sg/growth-and-transformation/productivity/buildability-and-constructability-framework/ ; https://isomer-user-content.by.gov.sg/338/a3a927bf-f335-418d-9e96-ba76a3c9eb84/Guide%20to%20BDAS%20for%20COP%202022_Mar26%20version%20v1.pdf
- **Quote:** "Building projects with Gross Floor Area (GFA) of 5,000m 2 and above are required to comply with minimum Buildable Design Scores (B-Score) and Constructability Scores (C-Score)." BDAS FAQ 8: B-Score is required for A&A "if the building works involve the construction of new floor and / or reconstruction of existing floor for which their total gross floor area is 5,000m 2 or more". FAQ 9: temporary buildings are not required to submit a B-Score.
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Caution:** The 2,000 m2 figure from the BCA Academy page is not supported by BCA's own pages. The draft's "below 5,000 m2 is exempt" is implied, not stated, and has been left out.
- **Owner note:**

#### CNS-44 · Minimum B-Score by category and GFA

- **Rule:** The minimum Buildable Design Score for superstructure depends on the building category and whether GFA is below or at least 25,000 m2, as in the table, for planning applications to URA from 30 April 2022.
- **Applies to:** Projects of 5,000 m2 GFA or more choosing the minimum B-Score route.
- **Source:** BCA circular APPBCA-2022-01, 1 Mar 2022, Annex A "New Minimum Buildable Design Score for Projects with GFA ≥ 25,000m2", PDF page 8 · https://isomer-user-content.by.gov.sg/338/26bb5bee-a1f2-48ec-9505-14ed46b2f275/circular-on-buildability-cop-2022-and-offsite-productivity-data.pdf
- **Quote:** Rows as in the table; "*based on date of planning application made to URA".
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Advice only.
- **Caution:** This is from the circular that introduced COP 2022, not the Code's own table. The main Code text was later read for the C-Scores (CNS-70), but its own B-Score table and Annex A were not re-compared with this circular.
- **Owner note:**

| Category | 5,000 m2 ≤ GFA < 25,000 m2 | GFA ≥ 25,000 m2 |
|---|---|---|
| Public residential (non-landed) | 68 | 80 |
| Private residential (non-landed) | 68 | 80 |
| Commercial | 60 | 70 |
| Industrial | 65 | 70 |
| Institutional, school and others | 60 | 66 |
| MRT station | 60 | 60 |

#### CNS-70 · Minimum C-Score

- **Rule:** The minimum Constructability Score is the same for every category and depends on the number of storeys and the GFA, as in the table, for planning applications to URA on or after 30 April 2022. It applies to new building works of 5,000 m2 GFA or more and to A&A where new or reconstructed floor area totals 5,000 m2 or more, and the builder is responsible for meeting it.
- **Applies to:** Projects of 5,000 m2 GFA or more (public and private residential non-landed, commercial, industrial, institutional, school and others, and MRT stations).
- **Source:** BCA, Code of Practice on Buildability, 2022 Edition (April 2022), Clauses 7.2.1, 7.2.2, 7.3.1 to 7.3.3, Table J and Table K, PDF pages 20 to 22 (printed 17 to 19); Clause 3.2.3 · https://isomer-user-content.by.gov.sg/338/7aecf16a-f0bf-4eca-8735-dd9c81b4510a/cop-on-buildability-20220f6b47e85361460a975ce6e3b54156ac.pdf
- **Quote:** "The minimum Constructability Score requirement shall apply to new building works with Gross Floor Area (GFA) equals to or greater than 5,000 m2." Table J "Minimum Constructability Score for All Building Works comprising Buildings more than 6 Storeys and MRT Stations": "50 (Min 35 points from Structural System)" and "60 (Min 45 points from Structural System)". Table K "... comprising Buildings of 6 Storeys and below": "50 (Min 32 points from Structural System)" and "60 (Min 42 points from Structural System)". "The builder shall be responsible for ensuring that the Constructability Score requirement is met."
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Advice only.
- **Caution:** Projects adopting outcome-based solutions use the default C-Scores in CNS-45 instead. Addenda No. 1 (effective 30 June 2022, GLS Section 7), No. 2 (effective 1 April 2023, PBU and PPVC) and No. 3 (Annex C, Section 9.2 and clarifications) were checked: none amends Table J or Table K.
- **Owner note:**

| Building | 5,000 m2 ≤ GFA < 25,000 m2 | GFA ≥ 25,000 m2 |
|---|---|---|
| More than 6 storeys, and MRT stations | 50 points (at least 35 from Structural System) | 60 points (at least 45 from Structural System) |
| 6 storeys and below | 50 points (at least 32 from Structural System) | 60 points (at least 42 from Structural System) |

#### CNS-46 · Repeated floor-to-floor heights

- **Rule:** At least 80% of typical floor-to-floor heights must be repeated, and the repeated height must be a multiple of 150 mm (1.5M) or 175 mm (1.75M). This is a prerequisite for all developments. Top and ground floors may be left out, leaving at least two floors.
- **Applies to:** Projects of 5,000 m2 GFA or more under the 2022 Code.
- **Source:** BCA Guide to BDAS for COP 2022 (March 2026), Part 1 clause 1.2, PDF page 11 · https://isomer-user-content.by.gov.sg/338/a3a927bf-f335-418d-9e96-ba76a3c9eb84/Guide%20to%20BDAS%20for%20COP%202022_Mar26%20version%20v1.pdf
- **Quote:** "For all developments, at least 80% of typical floor-to-floor heights must be repeated and the repeated floor height must be in multiples of 1.5M or 1.75M."
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Typical floor-to-floor heights repeated on at least 80% of floors and in multiples of 150 mm or 175 mm.
- **Owner note:**

#### CNS-47 · Common column sizes for buildability points

- **Rule:** For buildability points (not a prerequisite), the three most common column sizes, in multiples of 50 mm (0.5M), should make up at least 65% of all columns, not counting stumps. An element longer than 4 times its width is a wall, not a column.
- **Applies to:** B-Score computation.
- **Source:** BCA Guide to BDAS for COP 2022, clause 2.8.5, PDF page 23 · https://isomer-user-content.by.gov.sg/338/a3a927bf-f335-418d-9e96-ba76a3c9eb84/Guide%20to%20BDAS%20for%20COP%202022_Mar26%20version%20v1.pdf
- **Quote:** "The coverage of the 3 most common sizes of columns in module of 0.5M (in multiples of 50mm) should make up at least 65% of the total number of columns (exclude stumps at foundation level)."
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Share of columns in the three most common sizes, sizes in multiples of 50 mm (points only).
- **Owner note:**

#### CNS-12 · Basic module of 100 mm

- **Rule:** The basic module M is 100 mm. Buildability uses it for typical floor-to-floor heights in multiples of 1.5M (150 mm) or 1.75M (175 mm), a prerequisite (CNS-46), and for column sizes in multiples of 0.5M (50 mm), a points item (CNS-47).
- **Applies to:** Layouts that must meet the Buildability Code.
- **Source:** BCA Guide to BDAS for COP 2022 (March 2026), Part 1 clause 1.2 and footnote 1, PDF page 11 · https://isomer-user-content.by.gov.sg/338/a3a927bf-f335-418d-9e96-ba76a3c9eb84/Guide%20to%20BDAS%20for%20COP%202022_Mar26%20version%20v1.pdf
- **Quote:** "M denotes a basic module of 100 mm. For example, 0.5M implies that sizes must be in multiples of 50 mm."
- **Checked:** Read at source, corrected: the first draft said "Grid lines and key dimensions should be multiples of 100 mm."
- **Status:** In use
- **App check:** Advice only.
- **Caution:** No 100 mm grid rule was seen in the documents read. BCA's "Modular Co-ordination" booklet (old link) returns 404 and was not found elsewhere. The 100 mm basic module is confirmed; a 100 mm grid rule is not.
- **Owner note:**

#### CNS-06 · Higher B-Scores from 25,000 m2 GFA

- **Rule:** Large commercial, industrial and institutional projects with a GFA of 25,000 m2 or more must meet higher minimum B-Scores than smaller projects (values in CNS-44).
- **Applies to:** Commercial, industrial, institutional; GFA at least 25,000 m2; planning application to URA on or after 30 April 2022.
- **Source:** BCA circular APPBCA-2022-01, 1 Mar 2022, para 1(I), para 6 and Annex A, PDF pages 1 and 8 · https://isomer-user-content.by.gov.sg/338/26bb5bee-a1f2-48ec-9505-14ed46b2f275/circular-on-buildability-cop-2022-and-offsite-productivity-data.pdf
- **Quote:** "Higher minimum Buildable Design Scores (B-Scores) for large commercial, industrial and institutional projects with Gross Floor Area (GFA) ≥ 25,000m²"
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

#### CNS-45 · Default scores for outcome-based solutions

- **Rule:** Developments adopting outcome-based (deemed acceptable) solutions take the default B-Score and C-Score for superstructure works in the table, by category and by prefabrication or PPVC route.
- **Applies to:** Projects using outcome-based solutions.
- **Source:** COP on Buildability 2022 Addendum No. 3, Annex C Table 5 (revision from 30 Apr 2026), PDF page 7 · https://isomer-user-content.by.gov.sg/338/984b417e-38c3-47bc-956f-fb40d0b6809e/Code%20of%20Practice%20on%20Buildability%202022%20Edition%20_Addendum%203.pdf
- **Quote:** Table 5 "Default B-Score / Default C-Score" columns as listed in the table.
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

| Category | Prefabrication route (B-Score / C-Score) | PPVC route (B-Score / C-Score) |
|---|---|---|
| Public or private residential non-landed | 80 / 60 | 82 / 62 |
| Commercial | 70 / 60 | 72 / 62 |
| Industrial | 70 / 60 | 72 / 62 |
| Institutional, school and others | 66 / 60 | 68 / 62 |

#### CNS-07 · Addendum No. 3 changes to outcome-based solutions

- **Rule:** For projects that submit Planning or Design Gateway applications to URA from 30 April 2026, deemed acceptable outcome-based solutions are no longer limited to projects of 25,000 m2 GFA or more, but the "open solution" still is. A new Buildability Type Approval pathway lets a developer's programme-level Design Standardisation Plan and component catalogue (Kit-of-Parts) become a deemed acceptable solution. A Deemed Acceptable Proposal must show the extent of DfMA or prefabrication and system formwork that meets the minimum requirements in Annex A.
- **Applies to:** Projects choosing an outcome-based option, Planning or Design Gateway application to URA from 30 April 2026.
- **Source:** BCA, Code of Practice on Buildability 2022 Edition, Addendum No. 3, list of amendments (PDF page 2) and items 1 to 3 (PDF pages 3 to 8) · https://isomer-user-content.by.gov.sg/338/984b417e-38c3-47bc-956f-fb40d0b6809e/Code%20of%20Practice%20on%20Buildability%202022%20Edition%20_Addendum%203.pdf
- **Quote:** "For projects that submit Planning / Design Gateway applications to the URA from 30 April 2026". Revised heading "2 OUTCOME-BASED SOLUTIONS" (was "... FOR PROJECTS WITH GFA ≥ 25,000 M2"). "Under Buildability Type Approval pathway for Kit-of-Parts approach, developers may submit their programme level proposal including (i) Design Standardisation Plan ... and (ii) a catalogue of building components". "Open Solution (applicable to large projects with GFA ≥ 25,000 m 2)" is kept.
- **Checked:** Read at source, corrected: the first draft said Addendum 3 makes building works meeting Annex A "implement DfMA or prefabrication technologies and system formwork".
- **Status:** In use
- **App check:** Advice only.
- **Caution:** The "GFA ≥ 25,000 m2" limit is removed from the Annex C introduction, the deemed acceptable solutions in Table 1 and the default scores in Table 5. The Deemed Acceptable Proposal sentence was in the Code before Addendum 3; the real change is the removal of the 25,000 m2 limit for deemed acceptable solutions and the new Kit-of-Parts pathway.
- **Owner note:**

#### CNS-08 · Default B-Score for basements

- **Rule:** Where basements are part of a project adopting any outcome-based solution, the default Buildable Design Score for the basement works is 42 points.
- **Applies to:** Projects with basements using outcome-based buildability options.
- **Source:** COP on Buildability 2022, Addendum No. 3, Annex C Section 3, note under Table 5, PDF pages 6 and 7 · https://isomer-user-content.by.gov.sg/338/984b417e-38c3-47bc-956f-fb40d0b6809e/Code%20of%20Practice%20on%20Buildability%202022%20Edition%20_Addendum%203.pdf
- **Quote:** "The default Buildable Design Score for basement works shall be 42 points if the basements are part of the projects adopting any of the outcome-based solutions."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

#### CNS-09 · PPVC on selected GLS sites

- **Rule:** PPVC has been required on selected non-landed residential Government Land Sales (GLS) sites since 1 November 2014. Selected residential non-landed and hotel GLS sites must meet all of: PPVC at least 65%, prefabricated MEP system at least 65%, system formwork at least 70%.
- **Applies to:** GLS sites whose sale conditions stipulate these productivity requirements.
- **Source:** BCA "Prefabricated Prefinished Volumetric Construction (PPVC)" web page; COP on Buildability 2022 Addendum No. 3, item 6, Section 7 Table 1 (clarified), PDF pages 14 and 15; hotels also in circular APPBCA-2023-01 para 4(b) · https://www1.bca.gov.sg/growth-and-transformation/productivity/design-for-manufacturing-and-assembly-dfma/prefabricated-prefinished-volumetric-construction-ppvc/ ; https://isomer-user-content.by.gov.sg/338/984b417e-38c3-47bc-956f-fb40d0b6809e/Code%20of%20Practice%20on%20Buildability%202022%20Edition%20_Addendum%203.pdf ; https://isomer-user-content.by.gov.sg/338/4ccbd0e9-21f3-45a3-b5d2-08555dd99665/circular-on-cop-for-removal-of-pbu-ppvc-ipa-requirement-2023.pdf
- **Quote:** "Since 1 November 2014, PPVC is required for select non-landed residential developments under the Government Land Sales (GLS) programme." Table 1: "Selected residential non-landed and hotel sites are required to meet all of the following requirements: PPVC Min. 65%, Prefabricated MEP System Min. 65%, System Formwork Min. 70%."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

#### CNS-10 · PBUs on GLS sites

- **Rule:** On GLS sites, non-landed residential developments and the non-landed residential part of mixed-use developments must use Prefabricated Bathroom Units (PBUs) for at least 65% of all bathroom units.
- **Applies to:** Non-landed residential on GLS land.
- **Source:** COP on Buildability 2022 Addendum No. 3, item 6, Section 7 Table 1, PDF page 14 · https://isomer-user-content.by.gov.sg/338/984b417e-38c3-47bc-956f-fb40d0b6809e/Code%20of%20Practice%20on%20Buildability%202022%20Edition%20_Addendum%203.pdf
- **Quote:** "For all sites, the minimum number of Prefabricated Bathroom Units (PBUs) to be adopted at each development shall be 65% of the total number of bathroom units."
- **Checked:** Read at source, corrected: the first draft said "PBUs are mandatory for all non-landed residential GLS sites" (implied 100%).
- **Status:** In use
- **App check:** Advice only.
- **Caution:** Circular APPBCA-2022-01 Table 1 (PDF page 4) also lists "65% PBUs (of which 60% PBUs are of standard sizes)" from 30 April 2022 under "Mandatory adoption of industry standard components for RNL developments"; the table layout does not make clear whether that extends PBUs beyond GLS sites. A lead from the second pass, not applied to this rule: Addendum No. 2 (effective 1 April 2023), replacing note (c) of the Explanatory Notes to Table 2, reads "All residential non-landed projects are required to adopt a minimum of 65% Prefabricated Bathroom Units (PBU), of which 60% shall be of the industry standard sizes". Owner to decide whether to revise this rule.
- **Owner note:**

#### CNS-48 · Precast household shelters in non-landed residential

- **Rule:** Non-landed residential developments, and the non-landed residential part of mixed-use developments, must use precast household shelters for at least 65% of household shelters, of which 60% must be of standard sizes, for planning applications from 30 April 2022.
- **Applies to:** Residential non-landed (RNL) with household shelters.
- **Source:** BCA circular APPBCA-2022-01, para 8 and Table 1 "Mandatory adoption of industry standard components for RNL developments and RNL component of mixed-use developments", PDF page 4 · https://isomer-user-content.by.gov.sg/338/26bb5bee-a1f2-48ec-9505-14ed46b2f275/circular-on-buildability-cop-2022-and-offsite-productivity-data.pdf
- **Quote:** "From 30 April 2022: 65% Precast HS (of which 60% Precast HS are of standard sizes)"
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

#### CNS-11 · No Building Innovation Panel acceptance for PBU and PPVC

- **Rule:** For projects submitted to URA for Planning Permission on or after 1 April 2023, PBU and PPVC systems no longer need In-Principle Acceptance from the Building Innovation Panel. PBU and PPVC fabrication facilities must still be accredited under the PBU and PPVC Manufacturer Accreditation Schemes.
- **Applies to:** PBU or PPVC projects, planning application on or after 1 April 2023.
- **Source:** BCA circular APPBCA-2023-01, 31 Jan 2023, paras 1, 4, 5 and 6, PDF pages 1 and 2 · https://isomer-user-content.by.gov.sg/338/4ccbd0e9-21f3-45a3-b5d2-08555dd99665/circular-on-cop-for-removal-of-pbu-ppvc-ipa-requirement-2023.pdf
- **Quote:** "Projects will not be required to use only PBU and PPVC systems which had been issued In-Principle Acceptance (IPA) by the Building Innovation Panel (BIP)." "The changes ... apply to projects submitted to the Urban Redevelopment Authority (URA) for Planning Permission on or after 1 April 2023."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

### Excavation and geotechnical works

#### CNS-13 · Excavation over 1.5 m up to 4 m

- **Rule:** Excavation or an earth retaining and stabilising structure (ERSS) deeper than 1.5 m and up to 4 m needs a QP(ST); no Accredited Checker is needed. Excavation or ERSS up to 1.5 m deep needs no plan approval.
- **Applies to:** Any basement, sunken area, pit or cut.
- **Source:** BCA, "ERSS - Submission Requirements" (Attachment A), Building Engineering Group, June 2026, table "Submission Requirement for ERSS", PDF page 5 · https://isomer-user-content.by.gov.sg/338/658ac14f-cbfc-4b64-b5ce-909564c0a8a0/Attachment%20A%20-ERSS%20-%20Submission%20requirements%20June%202026.pdf
- **Quote:** "1.5 m** < Excavation/ERSS ≤ 4 m deep: QP(ST), AC is not required". "Excavation/ERSS ≤ 1.5 m** deep: Plan approval is not required." (For the ** note on non-RC or steel structures, see CNS-63.)
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Lowest basement slab level below existing ground gives depth H; flag QP(ST) above 1.5 m (1 m for non-RC retaining), AC above 4 m, GBW above 6 m; flag pits over 2 m deep and their plan area against 10 m2.
- **Owner note:**

#### CNS-14 · Excavation over 4 m up to 6 m

- **Rule:** Excavation or ERSS deeper than 4 m and up to 6 m needs a QP(ST) and an Accredited Checker (AC).
- **Applies to:** Any basement, sunken area, pit or cut.
- **Source:** BCA, "ERSS - Submission Requirements" (Attachment A), June 2026, PDF page 5 · https://isomer-user-content.by.gov.sg/338/658ac14f-cbfc-4b64-b5ce-909564c0a8a0/Attachment%20A%20-ERSS%20-%20Submission%20requirements%20June%202026.pdf
- **Quote:** "4 m < Excavation/ERSS ≤ 6 m deep: QP(ST), AC".
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Lowest basement slab level below existing ground gives depth H; flag QP(ST) above 1.5 m (1 m for non-RC retaining), AC above 4 m, GBW above 6 m; flag pits over 2 m deep and their plan area against 10 m2.
- **Owner note:**

#### CNS-15 · Excavation over 6 m and Geotechnical Building Works

- **Rule:** Excavation deeper than 6 m that counts as Geotechnical Building Works (GBW), such as basement excavation, needs a QP(ST), an AC, a QP(Geo) and an AC(Geo). Excavation deeper than 6 m that is not GBW (for example a sewer manhole for a pipe of 2 m diameter or less) needs a QP(ST) and an AC. A slope, or a retaining wall with a constructed retained height over 6 m, is GBW.
- **Applies to:** Basements roughly two storeys or deeper; tall retaining walls and slopes.
- **Source:** BCA, "ERSS - Submission Requirements" (Attachment A), June 2026, PDF page 5; BCA, "Geotechnical Building Works (GBW) - Submission Requirements" (Attachment B), June 2026, general definitions and retaining wall example, PDF pages 6 and 24 · https://isomer-user-content.by.gov.sg/338/658ac14f-cbfc-4b64-b5ce-909564c0a8a0/Attachment%20A%20-ERSS%20-%20Submission%20requirements%20June%202026.pdf ; https://isomer-user-content.by.gov.sg/338/405690c2-55ad-4c61-8541-eeb5941601a2/Attachment%20B%20-Geotechnical%20Building%20Works%20-%20Submission%20Requirements%20June%202026.pdf
- **Quote:** "Excavation/ERSS > 6 m deep and classified as GBW. E.g. basement excavation. QP(ST) AC QP(Geo) AC(Geo)". Attachment B: "Any earthwork or other building works for constructing or stabilising a slope with a height of more than 6 m"; "GBW = Slope or retaining wall with constructed retained height exceed 6 m".
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Lowest basement slab level below existing ground gives depth H; flag QP(ST) above 1.5 m (1 m for non-RC retaining), AC above 4 m, GBW above 6 m; flag pits over 2 m deep and their plan area against 10 m2.
- **Caution:** Not checked: BCA "determining H for GBW" (old link, not retried after other old BCA links returned 404).
- **Owner note:**

#### CNS-63 · Non-RC retaining structures and small pits

- **Rule:** If the earth-retaining structure is not reinforced concrete or steel, the 1.5 m threshold in CNS-13 becomes 1 m. Localised excavation for a pile cap, footing, sump, lift pit or trench of no more than 10 m2 in area needs plan approval only if deeper than 2 m.
- **Applies to:** Small pits and non-RC retaining structures.
- **Source:** BCA ERSS Submission Requirements (Attachment A), June 2026, notes to table (PDF page 5) and "Submission requirement for excavation works within a building worksite" (PDF page 6) · https://isomer-user-content.by.gov.sg/338/658ac14f-cbfc-4b64-b5ce-909564c0a8a0/Attachment%20A%20-ERSS%20-%20Submission%20requirements%20June%202026.pdf
- **Quote:** "If the structure that retains earth is not constructed of reinforced concrete or steel, then the applicable depth is 1 m instead of 1.5 m." "All excavations within a building worksite shall be submitted for plan approval except for excavation not deeper than 1.5 m (general excavation) or 2 m (for localise excavation for pile cap, footing, sump, lift pit or trench where the size ... does not exceed 10 square metres)."
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Lowest basement slab level below existing ground gives depth H; flag QP(ST) above 1.5 m (1 m for non-RC retaining), AC above 4 m, GBW above 6 m; flag pits over 2 m deep and their plan area against 10 m2.
- **Owner note:**

#### CNS-16 · Small shafts and trenches exempt from GBW

- **Rule:** Excavation for shafts and trenches with a plan area of no more than 10 m2 is exempt from GBW, but still needs an ERSS submission.
- **Applies to:** Lift pits, sump pits, small shafts deeper than 6 m.
- **Source:** BCA, "Geotechnical Building Works (GBW) - Submission Requirements" (Attachment B), June 2026, "Examples of Non-Geotechnical Building Works", PDF page 38 · https://isomer-user-content.by.gov.sg/338/405690c2-55ad-4c61-8541-eeb5941601a2/Attachment%20B%20-Geotechnical%20Building%20Works%20-%20Submission%20Requirements%20June%202026.pdf
- **Quote:** "Any excavation for shaft and trenches with plan area of the excavation not exceeding 10 square metres ... is exempted from the requirements of geotechnical building works (GBW). For example, an excavation for a small shaft with plan area less than 10 sq m is exempted from the requirement of GBW but still subjected to ERSS submission requirements."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Lowest basement slab level below existing ground gives depth H; flag QP(ST) above 1.5 m (1 m for non-RC retaining), AC above 4 m, GBW above 6 m; flag pits over 2 m deep and their plan area against 10 m2.
- **Owner note:**

#### CNS-62 · Tall-building foundations and tunnels are GBW

- **Rule:** Geotechnical Building Works also include foundations for buildings of 30 or more storeys, and tunnels with a diameter, width or height of more than 2 m.
- **Applies to:** Tall buildings; tunnels and underpasses.
- **Source:** BCA GBW Submission Requirements (Attachment B), June 2026, General Definitions, PDF page 6 · https://isomer-user-content.by.gov.sg/338/405690c2-55ad-4c61-8541-eeb5941601a2/Attachment%20B%20-Geotechnical%20Building%20Works%20-%20Submission%20Requirements%20June%202026.pdf
- **Quote:** "Foundation for buildings of 30 or more storeys". "Any excavation or other building works to make a tunnel with a diameter, width or height or more than 2 m".
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

### Platform levels, crest levels and drainage

#### CNS-17 · Current PUB drainage code

- **Rule:** Use the PUB Code of Practice on Surface Water Drainage, Seventh Edition (Dec 2018) with Addendum No. 3 (April 2025). Minimum platform level is in Clause 2.1 and crest level in Clause 2.2.
- **Applies to:** All developments.
- **Source:** PUB, Code of Practice on Surface Water Drainage, Seventh Edition, Dec 2018, with amendments under Addendum No. 3, April 2025, cover (PDF page 1), Addendum No. 3 preamble (PDF page 2), Clause 2.1 (PDF page 25), Clause 2.2 (PDF page 28) · https://www.pub.gov.sg/-/media/PUB/PDF/Code-of-Practices-and-Submission-Guidelines/Surface-Water-Drainage/Code-of-Practice-on-Surface-Water-Drainage.pdf
- **Quote:** "Seventh Edition - Dec 2018 with amendments under Addendum No. 3 – April 2025". Headings "2.1 Minimum Platform Level" and "2.2 Crest Level".
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Caution:** Addendum No. 3 did not change Clauses 2.1 or 2.2 (its list of amendments starts at Terminology and Clause 4.4.3). The draft's info.pub.gov.sg link could not be reached (proxy 502); use the www.pub.gov.sg link.
- **Owner note:**

#### CNS-18 · Platform level for General Developments

- **Rule:** For General Developments (in practice single landed houses), the minimum platform level is the highest of: 4.0 m above Singapore Height Datum (SHD) on the southern coast or 4.5 m above SHD on the northern coast; 300 mm above the adjacent road or ground level; or any other level PUB specifies.
- **Applies to:** General Developments (developments other than industrial, institutional, commercial, multi-unit residential and special facilities), including single-dwelling landed houses.
- **Source:** PUB COP on Surface Water Drainage, Seventh Edition with Addendum No. 3, Clause 2.1.1(a), PDF page 25; definition of "General Developments" in Terminology, PDF page 21 (printed page 2) · https://www.pub.gov.sg/-/media/PUB/PDF/Code-of-Practices-and-Submission-Guidelines/Surface-Water-Drainage/Code-of-Practice-on-Surface-Water-Drainage.pdf
- **Quote:** "(i) 4.0m above Singapore Height Datum for developments along the southern coast; and 4.5m above Singapore Height Datum for developments along the northern coast; or (ii) 300 mm above the adjacent road/ground level; or (iii) Any other level as may be specified by the Board; whichever is the highest." Definition: "'General Developments' refers to developments other than Industrial/Institutional/Commercial/Multi-Unit Residential Developments and Special Facilities". "Multi-Unit Residential" covers "buildings with more than one dwelling unit".
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Ground floor level minus adjacent road level against 300 mm; also against 4.0 m SHD (south) or 4.5 m SHD (north) when the site layer has SHD levels.
- **Caution:** The draft's source (PUB landed residential submission guideline on info.pub.gov.sg) could not be reached; the Code itself is the primary source.
- **Owner note:**

#### CNS-49 · Platform level for multi-unit, commercial and similar

- **Rule:** For industrial, institutional, commercial and multi-unit residential developments (any building with more than one dwelling unit, including condominiums), the minimum platform level is the highest of: 4.0 m above SHD (southern coast) or 4.5 m above SHD (northern coast); 600 mm above the adjacent road or ground level; 300 mm above modelled flood levels if Critical or Key Infrastructure; or any other level PUB specifies.
- **Applies to:** All non-landed and non-residential developments not linked to underground facilities.
- **Source:** PUB COP on Surface Water Drainage, Seventh Edition with Addendum No. 3, Clause 2.1.1(b), PDF page 25 · https://www.pub.gov.sg/-/media/PUB/PDF/Code-of-Practices-and-Submission-Guidelines/Surface-Water-Drainage/Code-of-Practice-on-Surface-Water-Drainage.pdf
- **Quote:** "(ii) 600 mm above the adjacent road/ground level; or (iii) 300mm above modelled flood levels (as advised by the Board) if the development is a CI or KI; ... whichever is the highest."
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Ground floor level minus adjacent road level against 600 mm; also against 4.0 m SHD (south) or 4.5 m SHD (north) when the site layer has SHD levels.
- **Caution:** This is the source of the "600 mm" figure the draft could not place. It is 600 mm above adjacent road or ground, not above highest flood level.
- **Owner note:**

#### CNS-19 · Platform level for Special Facilities and underground links

- **Rule:** For Special Facilities and developments with direct or indirect links to underground special facilities (including underground Rapid Transit Systems, vehicular underpasses and road tunnels), the minimum platform level is the highest of: 4.0 m above SHD (southern coast) or 4.5 m above SHD (northern coast); 1 m above the adjacent road or ground level; 300 mm above modelled flood levels (as advised by PUB) if the development is Critical or Key Infrastructure; or any other level PUB specifies.
- **Applies to:** Special facilities and developments linked to underground facilities, including MRT stations.
- **Source:** PUB COP on Surface Water Drainage, Seventh Edition with Addendum No. 3, Clause 2.1.1(c), PDF pages 25 and 26; Clause 3.2, PDF page 30 · https://www.pub.gov.sg/-/media/PUB/PDF/Code-of-Practices-and-Submission-Guidelines/Surface-Water-Drainage/Code-of-Practice-on-Surface-Water-Drainage.pdf
- **Quote:** "(ii) 1 m above the adjacent road/ground level; or (iii) 300mm above modelled flood levels (as advised by the Board) if the development is a CI or KI". Clause 3.2: such developments "shall have the same protection requirements as stated in Clause 2.1.1(c) and Clause 2.2(c)".
- **Checked:** Read at source, corrected: the first draft said "1 m above the highest recorded flood level" and "Addendum No. 2 sets the coastal datum at 4.0 m above SHD on the southern coast".
- **Status:** In use
- **App check:** Ground floor level minus adjacent road level against 1 m; also against 4.0 m SHD (south) or 4.5 m SHD (north) when the site layer has SHD levels.
- **Caution:** "1 m above the highest recorded flood level" is not in the current Code; it is 300 mm above modelled flood levels, and only for CI or KI. The current coastal datum is 4.0 m south and 4.5 m north. The old 104.0 mRL / 104.5 mRL wording does not appear in the current Code.
- **Owner note:**

#### CNS-50 · Minimum crest level for basement openings

- **Rule:** Every entrance, exit and opening to a basement must have a crest level at least 150 mm above the minimum platform level for General Developments, and at least 300 mm above it for industrial, institutional, commercial and multi-unit residential developments and for Special Facilities and developments linked to them.
- **Applies to:** Any basement or underground space.
- **Source:** PUB COP on Surface Water Drainage, Seventh Edition with Addendum No. 3, Clause 2.2(a) to (c), PDF page 28 · https://www.pub.gov.sg/-/media/PUB/PDF/Code-of-Practices-and-Submission-Guidelines/Surface-Water-Drainage/Code-of-Practice-on-Surface-Water-Drainage.pdf
- **Quote:** "The minimum crest level shall be at least 150 mm above the minimum platform level as specified in Clause 2.1.1(a)." "... at least 300 mm above the minimum platform level as specified in Clause 2.1.1 (b)." "... at least 300 mm above the minimum platform level as specified in Clause 2.1.1 (c)."
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Lowest top of every basement ramp, opening and vent against platform level plus 150 mm (general) or 300 mm (others).
- **Owner note:**

#### CNS-20 · What crest level means

- **Rule:** Crest level is the bottom of any opening (including ventilation and services openings), or the summit of a ramp or accessway, leading into or away from a basement or underground structure, including the summit of any exit from an underground facility. Every entrance, exit or opening to a basement or underground structure needs a crest level (figures in CNS-50).
- **Applies to:** Any basement or underground space.
- **Source:** PUB COP on Surface Water Drainage, Seventh Edition with Addendum No. 3, Terminology "Crest Level" (PDF page 21) and Clause 2.2 (PDF page 28) · https://www.pub.gov.sg/-/media/PUB/PDF/Code-of-Practices-and-Submission-Guidelines/Surface-Water-Drainage/Code-of-Practice-on-Surface-Water-Drainage.pdf
- **Quote:** "'Crest Level' means the bottom level of any openings (including ventilation and services openings) or summit level of a ramp or accessway leading into or away from an underground or basement structure or facility". "Crest level is required for all entrances, exits or openings to basement(s) or underground structures".
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

#### CNS-51 · Exceptions to the minimum platform level

- **Rule:** If PUB approves an exception to the minimum platform level, the building's platform level must still be at least 3.5 m above SHD (southern coast) or 4.0 m above SHD (northern coast), and flood protection giving at least the same protection must be designed in. Entrance driveways, bin centres, turfed compound areas and car porches of single-unit developments may be approved below the minimum platform level as "ancillary areas".
- **Applies to:** Constrained sites.
- **Source:** PUB COP on Surface Water Drainage, Seventh Edition with Addendum No. 3, Clause 2.1.2(a) and (b) (PDF page 26) and Clause 2.1.4 (PDF page 27) · https://www.pub.gov.sg/-/media/PUB/PDF/Code-of-Practices-and-Submission-Guidelines/Surface-Water-Drainage/Code-of-Practice-on-Surface-Water-Drainage.pdf
- **Quote:** "(i) 3.5 m above Singapore Height Datum for developments along the southern coast; and 4.0 m above Singapore Height Datum for developments along the northern coast". 2.1.4(b): "Ancillary areas include: (i) Entrance driveways; (ii) Bin centres; (iii) Turfed compound areas; (iv) Car porch/porches for single unit development(s)".
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

#### CNS-23 · Advice when platform levels cannot be met

- **Rule:** If the minimum platform levels cannot be met (with PUB approval), the QP must advise the developer or owner to raise the platform level and crest level as high as possible before considering flood protection measures, and that the site may still face flood risks.
- **Applies to:** Sites where platform or crest level is constrained.
- **Source:** PUB COP on Surface Water Drainage, Seventh Edition, Clause 2.1.2(b), PDF page 26 · https://www.pub.gov.sg/-/media/PUB/PDF/Code-of-Practices-and-Submission-Guidelines/Surface-Water-Drainage/Code-of-Practice-on-Surface-Water-Drainage.pdf
- **Quote:** "the Qualified Person shall advise the developer/owner to raise the platform level and/or crest level to the highest possible levels before considering the deployment of flood protection measures."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Caution:** The draft cited Addendum No. 1 to the 6th Edition; the same advice is in the current 7th Edition text.
- **Owner note:**

#### CNS-21 · No direct basement drain connection

- **Rule:** Internal drains or pumped drainage inside a basement or underground facility must not connect directly to a roadside or outlet drain. Runoff collected inside goes to the internal drainage system at ground level through a swan-neck connection that meets the crest level.
- **Applies to:** Basements with sump pumps.
- **Source:** PUB COP on Surface Water Drainage, Seventh Edition with Addendum No. 3, Clause 4.9.1(b) and (b)(iii), PDF page 33 · https://www.pub.gov.sg/-/media/PUB/PDF/Code-of-Practices-and-Submission-Guidelines/Surface-Water-Drainage/Code-of-Practice-on-Surface-Water-Drainage.pdf
- **Quote:** "There shall be no direct connection from the internal drain(s)/pumped drainage system within the underground facility to the roadside drain(s)/outlet drain(s)." "(iii) Surface runoff collected within the underground facility shall be discharged to the internal drainage system at the ground level via a swan neck connection which complies with the minimum crest level requirement as stated in Clause 2.2."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Caution:** Source changed to the Code: the draft cited the PUB landed submission guideline, which could not be reached.
- **Owner note:**

#### CNS-55 · Runoff to drains and 600 mm boundary wall

- **Rule:** All runoff must go to a roadside or outlet drain, not to neighbouring premises. A solid wall at least 600 mm high is needed along the site boundary next to neighbouring premises.
- **Applies to:** All developments.
- **Source:** PUB COP on Surface Water Drainage, Seventh Edition with Addendum No. 3, Clause 4.2.1, PDF page 31 · https://www.pub.gov.sg/-/media/PUB/PDF/Code-of-Practices-and-Submission-Guidelines/Surface-Water-Drainage/Code-of-Practice-on-Surface-Water-Drainage.pdf
- **Quote:** "A minimum 600 mm high solid wall shall be erected along the boundary of the development site abutting adjacent premises to prevent surface runoff from overflowing into adjacent premises."
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

#### CNS-22 · Structures near a drainage reserve

- **Rule:** No structure may be built within a drain or drainage reserve; embankments and structures must be set outside it. Structural and stability calculations for an embankment or structure within 2 m of the edge of a drainage reserve must be endorsed by a PE and submitted to PUB for record. Where PUB allows a structure within or over a drainage reserve, keep at least 100 mm vertical clearance between its base and the drain cope and its independent supports at least 300 mm from the drainage structure; anything less needs a deviation application.
- **Applies to:** Sites next to a drainage reserve or public drain.
- **Source:** PUB COP on Surface Water Drainage, Seventh Edition with Addendum No. 3, Clauses 5.1 and 5.3 (PDF page 35), 5.3.1 (PDF page 35), 5.4(b) (PDF page 36); PUB "Guide to Deviation Application", Version 1, April 2025 · https://www.pub.gov.sg/-/media/PUB/PDF/Code-of-Practices-and-Submission-Guidelines/Surface-Water-Drainage/Code-of-Practice-on-Surface-Water-Drainage.pdf ; https://www.pub.gov.sg/-/media/BPD/Guide-to-Deviation-Application.pdf
- **Quote:** "No structure shall be constructed within a drain or drainage reserve." "All embankments and structures shall be set outside the drainage reserve." "The structural and stability calculations for an embankment or a structure within 2 m from the edge of the drainage reserve shall be endorsed by a Professional Engineer and submitted to Board for record." "the vertical clearance between the base of the proposed structure and the cope of the existing or proposed drain shall be at least 100 mm." "The independent supports ... must be located at minimum distance of 300 mm from the drainage structure(s)". Deviation guide: "minimum clearances (i.e. vertical clearance of 100mm and horizontal clearance of 300mm) from drainage structure(s)"; each deviation is charged $950 from 1 April 2025.
- **Checked:** Read at source, corrected: the first draft said "Plans must show any structure closer than 2.0 m to the edge of a drainage reserve."
- **Status:** In use
- **App check:** Reserve width from drain width; no structure inside the reserve; flag any structure within 2.0 m of the reserve edge for PE calculations.
- **Caution:** The 2 m figure triggers PE-endorsed calculations, not a plan annotation. The "3D BIM / 2D Plan Submission" document (info.pub.gov.sg) could not be reached, so a plan-display rule was not checked.
- **Owner note:**

#### CNS-52 · Drainage reserve width

- **Rule:** The minimum drainage reserve width D depends on the internal drain width W and whether the drain is open or closed, as in the table.
- **Applies to:** Sites with a drain or drainage reserve.
- **Source:** PUB COP on Surface Water Drainage, Seventh Edition with Addendum No. 3, Clause 1.1.1 and Appendix 1 "Drainage Reserve Requirements", PDF page 64 (printed page 45; a drawing, read visually) · https://www.pub.gov.sg/-/media/PUB/PDF/Code-of-Practices-and-Submission-Guidelines/Surface-Water-Drainage/Code-of-Practice-on-Surface-Water-Drainage.pdf
- **Quote:** "The width of a drainage reserve is based on the required drain size as shown in Appendix 1." Table rows as in the table.
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Reserve width from drain width; no structure inside the reserve; flag any structure within 2.0 m of the reserve edge for PE calculations.
- **Owner note:**

| Internal drain width W | Open drain | Closed drain |
|---|---|---|
| 1.0 m to 1.2 m | 3.0 m | W + 0.6 m |
| over 1.2 m to 3.0 m | W + 2.6 m | W + 1.6 m |
| over 3.0 m to 4.5 m | W + 3.5 m | W + 1.6 m |
| over 4.5 m to 6.0 m | W + 4.5 m | W + 3.0 m |
| over 6.0 m to 9.0 m | W + 6.0 m | W + 3.0 m |
| over 9.0 m to 25.0 m | W + 7.5 m | W + 3.0 m |
| over 25.0 m | W + 12.0 m | W + 3.0 m |

#### CNS-53 · Stability of structures beside a drain

- **Rule:** Embankments and structures near a drain or drainage reserve must not rely on passive resistance from the drainage structures, and must stay stable when excavation is carried out to 1.0 m below the invert of the adjacent drain. Foundations within or near a drainage reserve must be independent of the drainage structures.
- **Applies to:** Structures and retaining walls beside a drain.
- **Source:** PUB COP on Surface Water Drainage, Seventh Edition with Addendum No. 3, Clause 5.3 (PDF page 35) and 5.4(b) (PDF page 36) · https://www.pub.gov.sg/-/media/PUB/PDF/Code-of-Practices-and-Submission-Guidelines/Surface-Water-Drainage/Code-of-Practice-on-Surface-Water-Drainage.pdf
- **Quote:** "The embankments and structures shall be stable when excavations up to 1.0 m below the invert or proposed invert of the adjacent drain are carried out."
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

#### CNS-54 · Clearance under structures over a drainage reserve

- **Rule:** An elevated structure (viaduct, overhead bridge or building) over a drain or drainage reserve that PUB allows needs at least 5.4 m vertical clearance between its base and the vehicle maintenance access in the reserve.
- **Applies to:** Links, bridges or buildings spanning a drainage reserve.
- **Source:** PUB COP on Surface Water Drainage, Seventh Edition with Addendum No. 3, Clause 5.4(c)(i), PDF page 37 · https://www.pub.gov.sg/-/media/PUB/PDF/Code-of-Practices-and-Submission-Guidelines/Surface-Water-Drainage/Code-of-Practice-on-Surface-Water-Drainage.pdf
- **Quote:** "Sufficient headroom, viz minimum 5.4 m vertical clearance between the base of the proposed elevated structure and the vehicular maintenance access within the drainage reserve, shall be provided."
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

### Fire engine access

#### CNS-24 · Fire engine access road width

- **Rule:** A fire engine access road must have a clear width of at least 4 m.
- **Applies to:** All buildings needing fire engine access.
- **Source:** SCDF, Fire Code 2023 (web edition, read 11 Dec 2026 with its amendment history), Clause 4.2.1c; Tables 4.2A, 4.2B, 4.2C ("Width of fire engine access road > 4m") · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-4-site-planning-external-firefighting-provision/clause-4.2-provision-for-external-access-to-building-for-firefighting-and-accessibility-of-site-to-firefighting-appliances ; https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-4-site-planning-external-firefighting-provision/related-tables-and-diagrams-of-chapter-4
- **Quote:** "c. Fire engine access roads shall have a clear width of at least 4m."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Clear width of fire engine road polygons against 4 m.
- **Owner note:**

#### CNS-25 · Fire engine accessway for residential buildings

- **Rule:** PG I buildings, PG II buildings with habitable height up to 10 m, and cluster housing do not need a fire engine accessway. For PG II (residential) buildings the accessway must be at least 6 m wide for habitable height over 10 m up to 50 m, and at least 7 m wide above 50 m.
- **Applies to:** PG II; other purpose groups in CNS-66.
- **Source:** SCDF, Fire Code 2023, Clause 4.2.2a.(1) and Table 4.2A (revised 1 Sep 2021, effective 1 Mar 2022; relaxation 1 Sep 2024) · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-4-site-planning-external-firefighting-provision/clause-4.2-provision-for-external-access-to-building-for-firefighting-and-accessibility-of-site-to-firefighting-appliances ; https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-4-site-planning-external-firefighting-provision/related-tables-and-diagrams-of-chapter-4
- **Quote:** 4.2.2a.(1): "A fire engine accessway is not required for the following buildings ... (a) PG I buildings; (b) PG II buildings of habitable height not exceeding 10m; and (c) Cluster housing." Table 4.2A, "Width of fire engine accessway*": "Not required", "> 6m", "> 7m".
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Clear width of fire engine accessway polygons against 6 m or 7 m by habitable height and purpose group.
- **Caution:** The web table prints the symbol ">" (not "≥") before 6m and 7m, while Clause 4.2.1c says "at least 4m" for roads. Treat the widths as minimums; owner may want SCDF to confirm whether exactly 6.0 m passes.
- **Owner note:**

#### CNS-26 · Accessway and access road loading

- **Rule:** A fire engine accessway must carry more than 30 tonnes for habitable height over 10 m up to 50 m, and more than 50 tonnes above 50 m. A fire engine access road must carry more than 24 tonnes for habitable height up to 10 m. These are characteristic values, and accessways and access roads, including those on suspended slabs, must be designed for the stationary and axle loads of firefighting appliances (Tables 4.2D and 4.2E).
- **Applies to:** As CNS-25; any slab or podium carrying the accessway.
- **Source:** SCDF, Fire Code 2023, Table 4.2A and its note; Clause 4.2.2j.(2) · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-4-site-planning-external-firefighting-provision/clause-4.2-provision-for-external-access-to-building-for-firefighting-and-accessibility-of-site-to-firefighting-appliances ; https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-4-site-planning-external-firefighting-provision/related-tables-and-diagrams-of-chapter-4
- **Quote:** Table 4.2A: "Loading capacity of fire engine accessway #: - / > 30 tonnes / > 50 tonnes"; "Loading capacity of fire engine road #: > 24 tonnes / > 30 tonnes / > 50 tonnes"; "# - The appended figures for loading capacity ... are characteristic values". 4.2.2j.(2): accessways "which can be on suspended slabs ... shall be designed to withstand both stationary and axle loading capacity of firefighting appliances respectively as stipulated in Table 4.2D and Table 4.2E."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** If an accessway polygon sits over a basement or transfer slab, tag that slab with the 30 t or 50 t load case.
- **Caution:** The rule text gives the access road figure only for habitable height up to 10 m; the quoted Table 4.2A row also lists "> 30 tonnes" and "> 50 tonnes" for the road in the higher bands.
- **Owner note:**

#### CNS-27 · Length of accessway along the facade

- **Rule:** For PG II buildings over 10 m habitable height, a fire engine accessway at least one quarter of the perimeter length, or 15 m if greater, must serve at least one facade of each block. Count only the external facade perimeters of residential units; common areas (corridors, lobbies, lift and service shafts, exit staircases, landscape areas) can be left out.
- **Applies to:** As CNS-25.
- **Source:** SCDF, Fire Code 2023, Clause 4.2.2a.(3)(b) (relaxation dated 1 Sep 2024) and Table 4.2A footnote · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-4-site-planning-external-firefighting-provision/clause-4.2-provision-for-external-access-to-building-for-firefighting-and-accessibility-of-site-to-firefighting-appliances ; https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-4-site-planning-external-firefighting-provision/related-tables-and-diagrams-of-chapter-4
- **Quote:** "A fire engine accessway of at least ¼ length of perimeter (minimum 15m), whichever is greater, shall be provided to access at least one façade of each block." "only the external facade perimeters of residential units are required to be included."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Accessway length along the facade against max(one quarter of residential facade perimeter, 15 m).
- **Owner note:**

#### CNS-64 · Accessway distance from fire access openings

- **Rule:** The nearer edge of the fire engine accessway must be at least 2 m and at most 10 m, measured horizontally, from the centre of the fire access opening. This may go up to 13 m if the height between the accessway and the centre of the fire access openings (or PG II unit windows) is not more than 20 m.
- **Applies to:** Siting the accessway against the facade.
- **Source:** SCDF, Fire Code 2023, Clause 4.2.2c (relaxation 1 Sep 2024) · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-4-site-planning-external-firefighting-provision/clause-4.2-provision-for-external-access-to-building-for-firefighting-and-accessibility-of-site-to-firefighting-appliances
- **Quote:** "The fire engine accessway shall be positioned so that the nearer edge shall be at least 2m or at most 10m from the centre position of the fire access opening, measured horizontally. Exception: (1) The horizontal distance can be extended to at most 13m, provided the height between the fire engine accessway and centre position of the following is not more than 20m".
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Distance from accessway edge to facade openings between 2 m and 10 m.
- **Caution:** The 2 m to 10 m offset is in the Fire Code, not only in the rapid transit code.
- **Owner note:**

#### CNS-65 · Travel distance to fire engine access

- **Rule:** For PG I buildings, PG II buildings up to 10 m habitable height and cluster housing, a fire engine access road must reach within 60 m travel distance of every point on the projected plan area. For PG II buildings over 10 m, an accessway or access road must be within 18 m travel distance of the entrance of every exit staircase with landing valves (dry or wet riser).
- **Applies to:** Site layout of residential schemes.
- **Source:** SCDF, Fire Code 2023, Clauses 4.2.2a.(1) and 4.2.2a.(3)(a) · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-4-site-planning-external-firefighting-provision/clause-4.2-provision-for-external-access-to-building-for-firefighting-and-accessibility-of-site-to-firefighting-appliances
- **Quote:** "a fire engine access road for access by firefighting appliances shall be provided to within a travel distance of 60m of every point on the projected plan area". "(a) A fire engine accessway/ fire engine access road shall be provided within a travel distance of 18m to the entrance of all exit staircases where the landing valves (dry or wet riser) are provided".
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

#### CNS-28 · Access road gradient

- **Rule:** A fire engine access road must not be steeper than 1:8.3.
- **Applies to:** All fire engine access roads.
- **Source:** SCDF, Fire Code 2023, Clause 4.2.2d · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-4-site-planning-external-firefighting-provision/clause-4.2-provision-for-external-access-to-building-for-firefighting-and-accessibility-of-site-to-firefighting-appliances
- **Quote:** "A fire engine access road shall be laid on an incline not exceeding a gradient of 1:8.3."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Rise over run along the fire engine road against 1:8.3.
- **Owner note:**

#### CNS-29 · Accessway gradient

- **Rule:** A fire engine accessway must be laid on a level platform; if it is on an incline, the gradient must not exceed 1:15.
- **Applies to:** All fire engine accessways.
- **Source:** SCDF, Fire Code 2023, Clause 4.2.2d · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-4-site-planning-external-firefighting-provision/clause-4.2-provision-for-external-access-to-building-for-firefighting-and-accessibility-of-site-to-firefighting-appliances
- **Quote:** "The fire engine accessway shall be laid on a level platform. If on an incline, the gradient shall not exceed 1:15." Clause 4.2.2k also allows turfing only "on the straight stretch ... with gradient not exceeding 1:15".
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Rise over run along the accessway against 1:15.
- **Owner note:**

#### CNS-30 · Dead-end access length

- **Rule:** A dead-end fire engine accessway or access road must not be longer than 46 m. A longer dead end needs a cul-de-sac turning facility to Diagram 4.2.2e.
- **Applies to:** All buildings.
- **Source:** SCDF, Fire Code 2023, Clause 4.2.2e.(1) · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-4-site-planning-external-firefighting-provision/clause-4.2-provision-for-external-access-to-building-for-firefighting-and-accessibility-of-site-to-firefighting-appliances
- **Quote:** "A dead end fire engine accessway/ fire engine access road shall not exceed 46m in length. If exceeding 46m, it shall be provided with cul-de-sac turning facility as shown in Diagram 4.2.2e."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Length of a dead-end access path; flag over 46 m without a turning facility.
- **Owner note:**

#### CNS-32 · Turning facility dimensions

- **Rule:** Size a fire engine turning facility from the table by habitable height. PG I buildings always use the up-to-10 m column; PG VI and VIII buildings up to 10 m use the over 10 m to 50 m column.
- **Applies to:** Turning facilities to Diagram 4.2.2e.
- **Source:** SCDF, Fire Code 2023, Diagram 4.2.2e "Dimensions of Turning Facilities for Firefighting Appliances" (revised 1 Sep 2021, effective 1 Mar 2022) · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-4-site-planning-external-firefighting-provision/related-tables-and-diagrams-of-chapter-4
- **Quote:** "R1 4.0m 6.5m 7.5m".
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Caution:** The draft cited "Diagram 4.2.2i"; the turning facility is Diagram 4.2.2e.
- **Owner note:**

| Dimension | Habitable height up to 10 m | Over 10 m up to 50 m | Above 50 m |
|---|---|---|---|
| R1 (inner radius) | 4.0 m | 6.5 m | 7.5 m |
| R2 | 8.0 m | 10.5 m | 12.0 m |
| R3 | 8.5 m | 12.0 m | 14.8 m |
| L1 | 4.0 m | 4.0 m | 4.5 m |
| L2 | 11.0 m | 16.0 m | 21.0 m |
| L3 | 15.0 m | 28.1 m | 33.5 m |
| L4 | 8.0 m | 10.5 m | 12.0 m |

#### CNS-31 · Overhead structures over fire engine access

- **Rule:** An overhead structure over a fire engine accessway or access road is allowed only if the overhead clearance is at least 4.5 m, the structure is no wider than 10 m, neighbouring overhead structures are at least 20 m apart, and the end stretch of at least 20 m has no overhead structure. The stretch under the structure does not count toward the required accessway length.
- **Applies to:** Any overhang, canopy or link over a fire engine access path.
- **Source:** SCDF, Fire Code 2023, Clause 4.2.2f.(1) to (5) and Diagram 4.2.2f · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-4-site-planning-external-firefighting-provision/clause-4.2-provision-for-external-access-to-building-for-firefighting-and-accessibility-of-site-to-firefighting-appliances
- **Quote:** "(1) the overhead clearance for passage of firefighting appliances shall be at least 4.5m; (2) the width of the overhead structure shall not be more than 10m; (3) ... at least 20m apart; (4) the length of the end-stretch ... shall be at least 20m with no overhead structure; and (5) the length of fire engine accessway required for the building shall exclude the stretch of fire engine accessway with the overhead structure."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Soffit height at least 4.5 m, width along the path at most 10 m, gap to the next overhead structure at least 20 m, last 20 m clear.
- **Owner note:**

#### CNS-66 · Accessway for other purpose groups

- **Rule:** For non-residential purpose groups, take accessway and access road widths and loads from the table. Accessway length for PG III, IV, V and VII follows Clause 4.2.2a.(6), and for PG VI and VIII Clause 4.2.2a.(7).
- **Applies to:** Non-residential buildings.
- **Source:** SCDF, Fire Code 2023, Tables 4.2B and 4.2C (4.2C revised 1 Sep 2021, effective 1 Mar 2022) · https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-4-site-planning-external-firefighting-provision/related-tables-and-diagrams-of-chapter-4
- **Quote:** Table 4.2C "Width of fire engine accessway > 6m > 6m > 7m"; "Loading capacity of fire engine accessway # > 30 tonnes > 30 tonnes > 50 tonnes".
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Clear width of fire engine road and accessway polygons against 4 m, 6 m or 7 m by habitable height and purpose group.
- **Caution:** Not read: Clauses 4.2.2a.(4) to (7) (accessway length for these groups).
- **Owner note:**

| Purpose group | Habitable height up to 10 m | Over 10 m up to 50 m | Above 50 m |
|---|---|---|---|
| PG III, IV, V and VII (Table 4.2B): accessway | Not required | 6 m, 30 t | 7 m, 50 t |
| PG III, IV, V and VII (Table 4.2B): access road | 4 m, 24 t | | |
| PG VI and VIII (Table 4.2C): accessway | 6 m, 30 t | 6 m, 30 t | 7 m, 50 t |
| PG VI and VIII (Table 4.2C): access road | 30 t | 30 t | |

### Civil defence shelters

#### CNS-33 · When a household or storey shelter is needed

- **Rule:** Every new residential house or building, on vacant land or replacing demolished buildings, and every reconstruction project must have household shelters (HS) or storey shelters (SS). Hotels, serviced apartments, staff quarters, dormitories, welfare and nursing homes, hostels in educational institutions, temporary buildings, holiday resorts, guest houses, campsites and chalets are exempt. Reconstruction of existing buildings with only minor A&A needs no HS or SS, but written SCDF confirmation must be obtained before plans go to BCA; since 1 April 2023 shelter plans are part of the Building Plan and Structural Plan submissions.
- **Applies to:** New residential buildings and houses.
- **Source:** BCA, "Household and Storey Shelters" web page; SCDF, Technical Requirements for Household Shelters, 2023 Edition (TRHS 2023), Clause 1.2, PDF page 8 · https://www1.bca.gov.sg/safety-and-standards/applications-and-licenses/building-plan-submission/household-and-storey-shelters/ ; https://www.scdf.gov.sg/docs/default-source/cd-shelter-(docs)/technical-requirements-for-household-shelters-2023.pdf
- **Quote:** "HS/SS must be provided for: Every new residential house or building constructed on vacant land or in place of buildings/houses which have been demolished". "For reconstruction projects involving existing buildings undergoing minor addition or alteration works, HS/SS is not required. However, written confirmation from the Singapore Civil Defence Force (SCDF) must be obtained before submitting plans to BCA." "From 1 Apr 2023, Civil Defence (CD) shelter plans will no longer be submitted separately." TRHS 1.2: "applicable to all houses or flats, which are intended as complete and separate units for purpose of private dwelling."
- **Checked:** Read at source, corrected: the first draft said "Exemptions need written SCDF confirmation."
- **Status:** In use
- **App check:** Advice only.
- **Caution:** The written confirmation is for the minor-A&A reconstruction case; the listed non-residential types are simply exempt. The rule is made under the Civil Defence Shelter Act, but the Act itself (sso.agc.gov.sg) was not read. BCA also says that from 1 Jan 2027, landed owner-occupier BP applications must include the HS Compliance Checklist and Declaration.
- **Owner note:**

#### CNS-34 · TRHS 2023 start date

- **Rule:** TRHS 2023 applies to residential projects whose first plans go to the Commissioner of Building Control on or after 1 October 2023. Developers or QPs may adopt any specific TRHS 2023 requirement earlier.
- **Applies to:** New residential.
- **Source:** SCDF circular "Technical Requirements for Household Shelters 2023", 01 March 2023, ref CD/VCPD/12/02/03/01, paras 3 and 4, PDF page 2 (on www.scdf.gov.sg, listed on SCDF's Acts, Codes and Regulations page) · https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/downloads/circulars/circular-technical-requirements-for-household-shelters-2023.pdf
- **Quote:** "The TRHS 2023 edition will be published on SCDF's website on 1 April 2023 ... and shall take effect from 1 October 2023, to provide industry with a grace period of 6 months." "The TRHS 2023 shall apply to residential projects for which the first set of plans is submitted to the Commissioner of Building Control, BCA for approval on or after 1 October 2023. However, developers or QPs may choose to adopt any of the specific requirements with immediate effect."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Caution:** If shelter plans were already approved, adopting a TRHS 2023 requirement early needs an "amendment to approved shelter plans" to BCA. The draft's second half (shelter plans part of BP and ST submissions since 1 April 2023) is confirmed and sits in CNS-33.
- **Owner note:**

#### CNS-35 · Household shelter minimum size by house GFA

- **Rule:** A household shelter's minimum internal floor area and volume depend on the GFA of the house, as in the table. Trapezoidal or L-shaped shelters are sized in 0.6 m x 0.6 m square units instead.
- **Applies to:** Every HS. GFA is the GFA of the house under URA guidelines.
- **Source:** SCDF TRHS 2023, Clause 2.2.1(b) and (c), Tables 2.2.1(b) and 2.2.1(c), PDF pages 14 and 15 · https://www.scdf.gov.sg/docs/default-source/cd-shelter-(docs)/technical-requirements-for-household-shelters-2023.pdf
- **Quote:** "40 < GFA ≤ 45 1.6 3.6" and the other rows in the table. Note to table: "The GFA refers to GFA of the house which shall be in accordance with URA guidelines".
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Shelter room net area between the Table 2.2.1(b) value for the flat's GFA and 4.8 m2.
- **Owner note:**

| GFA of house (m2) | Min HS floor area (m2) | Min HS volume (m3) | Square units (0.6 m x 0.6 m) for trapezoidal or L-shaped HS, Table 2.2.1(c) |
|---|---|---|---|
| GFA ≤ 40 | 1.44 | 3.6 | 3 |
| 40 < GFA ≤ 45 | 1.6 | 3.6 | 3 |
| 45 < GFA ≤ 75 | 2.2 | 5.4 | 4 |
| 75 < GFA ≤ 140 | 2.8 | 7.2 | 5 |
| GFA > 140 | 3.4 | 9.0 | 6 |

#### CNS-36 · Household shelter maximum area

- **Rule:** A household shelter's internal floor area must not exceed 4.8 m2 unless the relevant authority approves more.
- **Applies to:** Every HS.
- **Source:** SCDF TRHS 2023, Clause 2.2.1(d), PDF page 15 · https://www.scdf.gov.sg/docs/default-source/cd-shelter-(docs)/technical-requirements-for-household-shelters-2023.pdf
- **Quote:** "The maximum internal floor area of a HS shall be 4.8m2. Internal floor area exceeding 4.8m2 may be allowed subject to the approval from the relevant authority."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Shelter room net area between the Table 2.2.1(b) value for the flat's GFA and 4.8 m2.
- **Owner note:**

#### CNS-68 · Household shelter dimensions

- **Rule:** A household shelter needs a clear height of at least 2,400 mm and at most 3,900 mm, an internal width of at least 1,200 mm, and no floor or roof slab longer than 4,000 mm inside. Internal length and width go in 50 mm steps.
- **Applies to:** Every HS.
- **Source:** SCDF TRHS 2023, Clauses 2.2.1(a) and 2.2.2(a), PDF pages 14 and 15 · https://www.scdf.gov.sg/docs/default-source/cd-shelter-(docs)/technical-requirements-for-household-shelters-2023.pdf
- **Quote:** "The maximum internal length of any floor and roof slab of a HS shall be 4000mm. The minimum internal width of a HS shall be 1200mm. The internal length and width of HS walls shall be designed with an increment of 50mm." "The minimum and maximum HS clear height shall be 2400 mm and 3900 mm respectively."
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Width at least 1.2 m; length at most 4.0 m; clear height 2.4 m to 3.9 m.
- **Owner note:**

#### CNS-37 · Measuring house GFA for shelter sizing

- **Rule:** The dwelling GFA used to pick the household shelter size is measured to the middle of the wall, while the shelter's own area and volume are net. The URA measuring cases are in the table.
- **Applies to:** Every HS.
- **Source:** URA, Development Control Handbook, Gross Floor Area, "GFA Related Matters", section "Computation to the Middle of External Walls" (last updated 6 June 2026); URA GFA handbook main page; SCDF TRHS 2023, Table 2.2.1(b) note, PDF page 14 · https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/gross-floor-area/gfa-related-matters/ ; https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/gross-floor-area/ ; https://www.scdf.gov.sg/docs/default-source/cd-shelter-(docs)/technical-requirements-for-household-shelters-2023.pdf
- **Quote:** "GFA is computed to the middle of external walls (excluding the thickness of wall finishes)." "Where there are windows or doors along the external wall, GFA is likewise computed to the middle of these windows or doors." "Where a wall is between a GFA space and space that is not computed as GFA (e.g. shop space and common carpark) the extent of the GFA space will be computed to the middle of the wall." Footnote: "For buildings with party walls, which refer to the shared wall along the common boundary of two separate developments, GFA computation will include the thickness of the party wall that is part of the building". Main page: "GFA is the total area of covered floor space, including the half thickness of external walls or other building facade elements (e.g. windows, railings, curtain walls), but excluding voids." TRHS 2023: "The GFA refers to GFA of the house which shall be in accordance with URA guidelines"; the HS is sized by "minimum internal floor area" and internal volume (net).
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Caution:** URA's rule is written for a development's GFA. It does not say where the line falls on the wall between two dwelling units in the same block; the app should treat that wall as split at its middle only as an assumption, and say so.
- **Owner note:**

| Case | Where the GFA line falls |
|---|---|
| External wall | Middle of the wall, excluding wall finishes |
| Window or door in an external wall | Middle of the window or door |
| Railings, parapets or curtain walls in place of the wall | Middle of the outermost vertical element |
| No wall | Edge of the covered area |
| Wall between GFA space and non-GFA space (for example a unit and a common car park) | Middle of the wall |
| Wall thickness changes | A 50 mm offset joins the lines |
| Party wall on the common boundary of two separate developments (exception) | The thickness that is part of the building is included |

#### CNS-38 · Household shelter under a staircase

- **Rule:** For a household shelter under an internal staircase, only the part with clear height of at least 1,500 mm counts toward the minimum floor area, but the whole enclosed space may count toward volume. The shelter ceiling slab and the staircase waist must be at least 300 mm thick.
- **Applies to:** HS under stairs (typical in landed houses).
- **Source:** SCDF TRHS 2023, Clause 2.10(a), (b), (c), PDF pages 71 and 72 · https://www.scdf.gov.sg/docs/default-source/cd-shelter-(docs)/technical-requirements-for-household-shelters-2023.pdf
- **Quote:** "only the portion of the space with clear height of at least 1500mm shall be taken into account." "the entire enclosed space may be used." "The minimum thickness of the HS ceiling slab and waist of the staircase shall be 300mm."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

#### CNS-39 · Storey shelter location and maximum area

- **Rule:** A storey shelter sits in a common property area of a storey and serves the residents of the dwelling units on that storey. Its minimum internal floor area and volume depend on dwelling unit GFA and nominal occupancy (CNS-67), and its internal floor area must not exceed 32 m2.
- **Applies to:** Residential blocks using storey shelters.
- **Source:** SCDF, Technical Requirements for Storey Shelters 2021 (TRSS 2021), Clause 1.1 (PDF page 14) and Clause 2.2.1(a) and (b) (PDF page 16) · https://www.scdf.gov.sg/docs/default-source/cd-shelter-(docs)/technical-requirements-for-storey-shelters-2021.pdf
- **Quote:** "The SS is located at a common property area of a storey and serves the residents of the dwelling units of that storey." "The maximum internal floor area of a SS or S/C SS shall be 32m2."
- **Checked:** Read at source, corrected: the first draft said "serves the flats on its storey that have no HS".
- **Status:** In use
- **App check:** Area at least 0.6 m2 x total nominal occupancy of the storey, at most 32 m2.
- **Caution:** Corrected in wording only; the 32 m2 figure was confirmed. TRSS 2021 is still the current edition listed on SCDF's Acts and Requirements page.
- **Owner note:**

#### CNS-67 · Storey shelter size by occupancy

- **Rule:** A storey shelter needs at least 0.6 m2 of floor area and 1.8 m3 of volume for each person of total nominal occupancy (TNO). Nominal occupancy for each dwelling unit depends on its GFA, as in the table; dwelling GFA leaves out balconies open on at least two sides, following URA guidelines.
- **Applies to:** Storey shelters.
- **Source:** SCDF TRSS 2021, Table 2.2.1 "Minimum Internal SS Floor Area and Volume", PDF page 30 (printed page 17) · https://www.scdf.gov.sg/docs/default-source/cd-shelter-(docs)/technical-requirements-for-storey-shelters-2021.pdf
- **Quote:** "Area of Storey Shelter ... TNO x 0.6m2"; "Volume of Storey Shelter ... TNO x 1.8m3"; occupancy rows as in the table.
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Area at least 0.6 m2 x total nominal occupancy of the storey, at most 32 m2.
- **Caution:** The comparison sign before "TNO" did not survive text extraction; from context it is "at least".
- **Owner note:**

| Dwelling unit GFA | Nominal occupancy (persons) |
|---|---|
| Up to 45 m2 | 2 |
| Over 45 to 75 m2 | 3 |
| Over 75 to 140 m2 | 4 |
| Over 140 m2 | 5 |

#### CNS-69 · Storey shelter dimensions

- **Rule:** A storey shelter must be rectangular or square on plan, with no internal slab longer than 10,000 mm, an internal width of at least 1,200 mm, a length to width ratio of no more than 3:1 and a clear height of at least 2,400 mm.
- **Applies to:** Storey shelters.
- **Source:** SCDF TRSS 2021, Clauses 2.1, 2.2.1(e), (g) and 2.2.2(a), PDF page 16 · https://www.scdf.gov.sg/docs/default-source/cd-shelter-(docs)/technical-requirements-for-storey-shelters-2021.pdf
- **Quote:** "The maximum internal length of any floor and roof slab of a SS shall be 10000mm. The minimum internal width of a SS or S/C SS shall be 1200mm." "The ratio of the internal length to the internal width shall not exceed 3:1." "The minimum SS clear height shall be 2400mm."
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Ratio of internal length to width at most 3:1.
- **Owner note:**

### Car parks, ramps and loading

#### CNS-58 · Parking lot and aisle sizes

- **Rule:** A car parking lot must be at least 2.4 m wide by 4.8 m long (5.4 m long for parallel parking). Aisle widths depend on parking angle and traffic flow, as in the table. In a dead-end aisle the end lot is widened to 3.0 m.
- **Applies to:** Car parks.
- **Source:** LTA, Code of Practice on Vehicle Parking Provision in Development Proposals, 2019 Edition, Clauses 2.1.1 (PDF page 14) and 2.1.2 (PDF page 19); LTA Quick Guide for Development Proposals, Issue 17, July 2025, item 1, PDF page 2 · https://www.lta.gov.sg/content/dam/ltagov/industry_innovations/industry_matters/development_construction_resources/Vehicle_Parking_Proposals/COP_on_Vehicle_Parking_Provision_in_Development_Proposals-2019_Edition.pdf ; https://www.lta.gov.sg/content/dam/ltagov/who_we_are/statistics_and_publications/quick_guide_for_development_proposals/quick_guide_17.pdf
- **Quote:** "Width 2.4m; Length 4.8m; Length for parallel parking 5.4m". Aisle table rows as in the table. Quick Guide 17: "In a dead-end aisle situation, the end-lot shall be widened to 3.0m".
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Lot 2.4 m x 4.8 m; aisle width by angle and flow.
- **Owner note:**

| Parking angle | Minimum aisle width |
|---|---|
| 90° | 6.0 m (one-way, bays on one or two sides) or 6.6 m (two-way) |
| 60° | 4.8 m / 6.6 m |
| 45° | 4.2 m (one side, one-way), 4.8 m (two sides, one-way), 6.3 m (two-way) |
| 30° | 3.6 m / 4.2 m / 6.3 m |
| Parallel | 3.6 m (one-way) / 6.0 m (two-way) |

#### CNS-56 · Car park headroom

- **Rule:** Car park headroom must be at least 2.2 m from floor level to the underside of any projection (beams, signs, sprinkler heads, light fittings).
- **Applies to:** All car parks.
- **Source:** LTA COP on Vehicle Parking Provision 2019, Clause 2.1.5, PDF page 28; LTA Quick Guide 8, March 2022, PDF page 4 · https://www.lta.gov.sg/content/dam/ltagov/industry_innovations/industry_matters/development_construction_resources/Vehicle_Parking_Proposals/COP_on_Vehicle_Parking_Provision_in_Development_Proposals-2019_Edition.pdf ; https://www.lta.gov.sg/content/dam/ltagov/who_we_are/statistics_and_publications/quick_guide_for_development_proposals/quick_guide_8.pdf
- **Quote:** "The minimum headroom or height clearance from floor level to the underside of any projections including beams, direction signs, sprinkler heads, electrical fittings, etc shall be 2200mm."
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Floor-to-soffit (minus beam depth) along car routes against 2.2 m.
- **Owner note:**

#### CNS-40 · Parking ramp gradient and ramp transitions

- **Rule:** A ramp that is part of a car parking aisle (parking ramp or sloping floor) should be 1:25 and must not be steeper than 1:20. LTA no longer mandates transitions at the ends of vehicle ramps, but recommends a transition 1 m to 1.5 m long at 1:20 as a general guide.
- **Applies to:** Car parks with sloping parking aisles; ramp ends.
- **Source:** LTA COP on Vehicle Parking Provision in Development Proposals, 2019 Edition, Clause 2.1.4, PDF page 28; LTA Quick Guide for Development Proposals, Issue 17, July 2025, items 9 and 10, PDF page 7 · https://www.lta.gov.sg/content/dam/ltagov/industry_innovations/industry_matters/development_construction_resources/Vehicle_Parking_Proposals/COP_on_Vehicle_Parking_Provision_in_Development_Proposals-2019_Edition.pdf ; https://www.lta.gov.sg/content/dam/ltagov/who_we_are/statistics_and_publications/quick_guide_for_development_proposals/quick_guide_17.pdf
- **Quote:** COP: "The gradient of parking ramps shall preferably be 1:25 (4%) and the maximum gradient shall not be steeper than 1:20 (5%)." Quick Guide 17: "Ramps that form part of the parking aisle for car lots should not be steeper than 1:20". "Whilst we no longer mandate strict specifications, we recommend a transition ramp length of 1-1.5m with a gradient of 1:20 as a general guide."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Slope of any ramp with lots along it at most 1:20.
- **Owner note:**

#### CNS-41 · Single-lane car ramp width

- **Rule:** A single-lane car ramp or accessway needs a clear width of at least 3.6 m on a straight and 4.2 m on a curve.
- **Applies to:** Car park ramps and accessways.
- **Source:** LTA Quick Guide 17, item 8, PDF page 6; LTA COP on Vehicle Parking Provision 2019, Clause 2.1.3, PDF page 21 · https://www.lta.gov.sg/content/dam/ltagov/who_we_are/statistics_and_publications/quick_guide_for_development_proposals/quick_guide_17.pdf ; https://www.lta.gov.sg/content/dam/ltagov/industry_innovations/industry_matters/development_construction_resources/Vehicle_Parking_Proposals/COP_on_Vehicle_Parking_Provision_in_Development_Proposals-2019_Edition.pdf
- **Quote:** "Min. width of single-lane ramp/accessway (on straight): 3.6m clear (for cars)". "Min. width of single-lane ramp/accessway (on curve): 4.2m clear (for cars)".
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Ramp widths against 3.6 m straight and 4.2 m curved.
- **Owner note:**

#### CNS-57 · Clearway ramps and accessways

- **Rule:** Clearway ramps and accessways (no parking along them) should be 1:10 and must not be steeper than 1:8.3, measured on multi-lane ramps along the centre line of the inner lane. Single-lane width is 3.6 m straight and 4.2 m on curves (inside and outside lanes); multi-lane width is 3.0 m for each lane straight, and 3.6 m inside lane and 3.3 m outside lane on curves. The inside radius of a curved ramp must be at least 4.5 m.
- **Applies to:** Car park ramps and accessways.
- **Source:** LTA COP on Vehicle Parking Provision 2019, Clause 2.1.3 and Fig 2.1.3b, PDF page 21 · https://www.lta.gov.sg/content/dam/ltagov/industry_innovations/industry_matters/development_construction_resources/Vehicle_Parking_Proposals/COP_on_Vehicle_Parking_Provision_in_Development_Proposals-2019_Edition.pdf
- **Quote:** "Gradient of clearway ramp and accessway 1:10 (10%) Preferred 1:8.3 (12%) Maximum". "Inside radius of curved clearway ramp and accessway 4500mm".
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Clearway ramps at most 1:8.3; widths 3.6 m straight, 4.2 m curved; inside radius at least 4.5 m.
- **Owner note:**

#### CNS-42 · Mechanised parking and car lifts

- **Rule:** Mechanised car parking systems (fully automated, and stack and puzzle) and car lifts need at least 2.2 m clear headroom. The platform must be at least 5.4 m long by 2.4 m wide.
- **Applies to:** Mechanised car parks and car lifts.
- **Source:** LTA COP on Vehicle Parking Provision 2019, Tables 3.2.1 (PDF page 42) and 3.2.2 (PDF page 44), Clause 3.3.1 · https://www.lta.gov.sg/content/dam/ltagov/industry_innovations/industry_matters/development_construction_resources/Vehicle_Parking_Proposals/COP_on_Vehicle_Parking_Provision_in_Development_Proposals-2019_Edition.pdf
- **Quote:** Table 3.2.1: "Platform size 5.4m long x 2.4m wide; Headroom clearance 2.2m clear". Table 3.2.2: "Headroom clearance (min) 2.2m clear". 3.3.1 car lifts: "Headroom clearance 2.2m clear".
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Floor-to-soffit (minus beam depth) against 2.2 m for mechanised parking and car lifts.
- **Caution:** Source changed to the LTA COP. The URA circular DC11-04 cited in the draft was not reopened; the LTA COP is the governing document.
- **Owner note:**

#### CNS-59 · Heavy vehicle ramps and accessways

- **Rule:** Heavy vehicle ramps must not be steeper than 1:12 straight and 1:15 curved for rigid-framed vehicles, or 1:15 straight and 1:20 curved for articulated vehicles. Rigid-framed vehicles need 4.2 m headroom. Curves need an inner turning radius of 6.0 m, and accessways are 4.5 m wide one-way on a straight and 7.4 m two-way.
- **Applies to:** Loading bays, lorry routes.
- **Source:** LTA COP on Vehicle Parking Provision 2019, Clause 2.2.1(c) to (f), PDF page 30 · https://www.lta.gov.sg/content/dam/ltagov/industry_innovations/industry_matters/development_construction_resources/Vehicle_Parking_Proposals/COP_on_Vehicle_Parking_Provision_in_Development_Proposals-2019_Edition.pdf
- **Quote:** "e) Maximum gradient of ramp: Straight ramp 1:12 1:12 1:15; Curved ramp 1:15 1:15 1:20"; "f) Headroom clearance 4.2m 4.2m 4.5m (4.75m at ramps)".
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Floor-to-soffit (minus beam depth) along lorry routes against 4.2 m (rigid lorries).
- **Owner note:**

#### CNS-43 · Headroom for articulated vehicles

- **Rule:** Articulated heavy vehicles (prime movers, 20 ft, 40 ft and 45 ft trailers) need headroom of at least 4.5 m on flat ground and 4.75 m on a ramp, measured from floor level to the underside of any projection.
- **Applies to:** Loading bays and routes for articulated vehicles.
- **Source:** LTA COP on Vehicle Parking Provision 2019, Clause 2.2.1(f) and Fig 2.2.1a, PDF page 30; LTA Quick Guide 8, March 2022, PDF page 5 · https://www.lta.gov.sg/content/dam/ltagov/industry_innovations/industry_matters/development_construction_resources/Vehicle_Parking_Proposals/COP_on_Vehicle_Parking_Provision_in_Development_Proposals-2019_Edition.pdf ; https://www.lta.gov.sg/content/dam/ltagov/who_we_are/statistics_and_publications/quick_guide_for_development_proposals/quick_guide_8.pdf
- **Quote:** COP: "f) Headroom clearance ... 4.5m (4.75m at ramps)". Quick Guide 8: "Minimum headroom or height clearance for articulated vehicles measured from floor level to the underside of any projections including beams, direction signs, sprinkler heads, electrical fittings, etc. shall be 4.5m (on flat) and 4.75m (on ramp)."
- **Checked:** Read at source, confirmed.
- **Status:** In use
- **App check:** Floor-to-soffit (minus beam depth) along articulated vehicle routes against 4.5 m flat and 4.75 m ramp.
- **Owner note:**

### Site vehicle access and driveways

#### CNS-60 · Access points from the public road

- **Rule:** A development is normally served by one access point only. Access points must be at a safe distance, at least 30 m, from road junctions, bends, pedestrian crossings, bus stops and opposite access points, and there is no direct access from expressways, major arterials or slip roads. Landed house accesses must be at least 6 m apart or paired, and the entrance driveway must not be steeper than 1:10.
- **Applies to:** Site layout and driveway design.
- **Source:** LTA, Code of Practice for Street Works Proposals relating to Development Works, V2.0, April 2019 Edition, Chapter 4, PDF pages 137, 138 and 140 (printed P137 to P139) · https://www.lta.gov.sg/content/dam/ltagov/industry_innovations/industry_matters/development_construction_resources/Street_Work_Proposals/codes_of_practice/RT-COP_V2.0_April_2019.pdf
- **Quote:** "Unless there are good technical reasons, each development shall be served by only one access point." "access points are to be located at a safe distance (at least 30m) from road junctions, road bends, pedestrian crossing, bus-stops, existing opposite access points etc." "Access locations are required to be at least 6m apart". "The gradient of the entrance driveway shall not be steeper than 1:10".
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Driveway gradient at most 1:10; access point at least 30 m from a junction.
- **Owner note:**

#### CNS-61 · Recommended driveway width and kerb radius

- **Rule:** LTA recommends the driveway clear widths and kerb radii in the table. These are recommendations, not minimums.
- **Applies to:** Driveway layout.
- **Source:** LTA Street Works COP V2.0, Table 4.1 "Recommended Width and Turning Kerb Radius", PDF pages 142 and 143 · https://www.lta.gov.sg/content/dam/ltagov/industry_innovations/industry_matters/development_construction_resources/Street_Work_Proposals/codes_of_practice/RT-COP_V2.0_April_2019.pdf
- **Quote:** "Condominium / Flats/ Public Housing 11.0m-13.0m (separated by 3.0m island for ingress and egress) ... 3.0m to 5.0m".
- **Checked:** Read at source, added.
- **Status:** In use
- **App check:** Advice only.
- **Owner note:**

| Development | Driveway clear width | Kerb radius |
|---|---|---|
| Terrace houses, frontage under 8.0 m | 3.0 m to 4.5 m | 1.5 m to 3.0 m |
| Terrace houses, frontage 8.0 m or more | 3.0 m to 5.5 m | 1.5 m to 3.0 m |
| Condominium, flats and public housing | 11.0 m to 13.0 m with a 3.0 m island | 3.0 m to 5.0 m |
| Commercial | 6.0 m to 10.0 m | 3.0 m to 5.0 m (car) or 5.0 m to 6.0 m (lorry) |
| Fire engine access | 4.0 m | |

## Not read

None. Every rule in this file was read at source.

## Questions to ask the user

1. What is the use: residential flats, landed houses, or other? (Shelters, PBU and PPVC, platform and crest level category, fire access table.)
2. What is the total GFA? (Buildability at 5,000 m2 and 25,000 m2.)
3. Is the site Government Land Sales land, and do the sale conditions name PPVC or other prefabrication?
4. What is the habitable height of the tallest block, and how many storeys? (Fire engine accessway at 10 m and 50 m; GBW foundations at 30 storeys.)
5. How many basement levels, and how deep will excavation go? (QP and AC thresholds at 1.5 m, 4 m and 6 m.)
6. Is the site next to a drainage reserve, canal or public drain, how wide is the drain, and is the site on the north or south coast?
7. Does the development link to an underground MRT station or other underground facility, or is it critical or key infrastructure?
8. What are the adjacent road level and existing ground level? (Platform level checks.)
9. Will cars use ramps, mechanised parking, or both, and will lorries or articulated vehicles enter?
10. Will household shelters be in each flat, or storey shelters per floor?

## Library items

| Item | Typical size | Source |
|---|---|---|
| Household shelter | Net floor area from TRHS 2023 Table 2.2.1(b) by flat GFA (1.44, 1.6, 2.2, 2.8 or 3.4 m2), maximum 4.8 m2, width at least 1.2 m, length at most 4.0 m, clear height 2.4 m to 3.9 m | CNS-35, CNS-36, CNS-68 |
| Storey shelter | Area at least 0.6 m2 per nominal occupant, maximum 32 m2, width at least 1.2 m, length at most 10 m | CNS-39, CNS-67, CNS-69 |
| Fire engine access road | 4 m clear width, gradient not steeper than 1:8.3 | CNS-24, CNS-28 |
| Fire engine accessway | 6 m or 7 m wide by habitable height, 30 t or 50 t, gradient not steeper than 1:15 | CNS-25, CNS-26, CNS-29 |
| Car ramp, single lane | 3.6 m clear straight, 4.2 m clear curved, 1:8.3 maximum | CNS-41, CNS-57 |
| Car parking lot | 2.4 m x 4.8 m | CNS-58 |
| Drainage reserve | Width from Appendix 1 table | CNS-52 |
| Floor-to-floor heights | Multiples of 150 mm or 175 mm | CNS-46 |

## Gaps

- Imposed loads by use from the National Annex to SS EN 1991-1-1: sold, not public. No reachable official document tabulates them. Owner to supply from a purchased copy.
- The main text of the Code of Practice on Buildability 2022 was read only for the C-Score tables; its own B-Score table and Annex A were not re-compared with CNS-44.
- Whether 65% PBUs apply to all non-landed residential projects or only GLS sites (CNS-10). Lead from the second pass, not applied to CNS-10: Addendum No. 2 (effective 1 April 2023), replacing note (c) of the Explanatory Notes to Table 2, reads "All residential non-landed projects are required to adopt a minimum of 65% Prefabricated Bathroom Units (PBU), of which 60% shall be of the industry standard sizes". Owner to decide whether to revise CNS-10.
- PPVC module and PBU sizes, and the minimum off-site finishing percentage.
- No sourced sizes were found for beams, slabs, transfer girders, retaining walls, PPVC modules or PBUs.
- Where the GFA line falls on the wall between two dwelling units in one block (CNS-37 limit): URA's handbook does not say.
- Fire Code Clauses 4.2.2a.(4) to (7): accessway length for non-residential purpose groups.
- Typical structural grids, span ranges and member size rules of thumb: no Singapore source seen.
- Movement joint spacing and transfer structure rules: no Singapore source found.
- BCA "Modular Co-ordination" booklet: old link returns 404 and it was not looked for again in the second pass.
- Not read: the Civil Defence Shelter Act (sso.agc.gov.sg, not tried) and the Eurocode National Annexes (www.singaporestandardseshop.sg, not tried).
- Not reached: PUB's landed residential submission guideline and 3D BIM / 2D plan submission guide on info.pub.gov.sg (the proxy returned 502 on every try).
- info.corenet.gov.sg now answers, but old www.corenet.gov.sg/media links redirect to a "Page Not Found" page there, and its circulars list is loaded by script. go.gov.sg now answers (it redirects to file.go.gov.sg). www.bca.gov.sg only redirects to www1.bca.gov.sg; old www1.bca.gov.sg/docs/default-source/... links return 404.

## Sources read

| Document | Edition | Where |
|---|---|---|
| BCA, Approved Document | Version 7.08, October 2025 (85-page PDF; BCA's link is named "v7-07" but the file is v7.08) | https://isomer-user-content.by.gov.sg/338/9b829cff-5743-47b1-8fbf-b4c8f426d6df/approved-document-v7-07.pdf (linked from https://www1.bca.gov.sg/safety-and-standards/building-control-act/) |
| BCA circular APPBCA-2025-03, Updates to the Approved Document | 3 Mar 2025 (Approved Document v7.07) | https://isomer-user-content.by.gov.sg/338/3a330cb4-865a-4f72-8c97-daa25ca6dcc4/circular-on-updates-to-the-approved-document.pdf |
| BCA circular APPBCA-2025-22, Approved Document update | 1 Oct 2025 (v7.08) | URL not recorded in the input |
| BCA, BC3:2013 Guidebook for Design of Buildings in Singapore to Requirements in SS EN 1998-1 | 25 Apr 2013, 27-page PDF | https://isomer-user-content.by.gov.sg/338/d7092c1f-3b73-4e1c-a6ab-58a71a16d278/bc3-2013.pdf (linked from BCA's "Guidelines for ST plan applications" page) |
| BCA, Code of Practice on Buildability | 2022 Edition (April 2022, 108-page PDF), with Addenda No. 1 (30 June 2022), No. 2 (1 April 2023) and No. 3 (2026) | https://isomer-user-content.by.gov.sg/338/7aecf16a-f0bf-4eca-8735-dd9c81b4510a/cop-on-buildability-20220f6b47e85361460a975ce6e3b54156ac.pdf |
| BCA, Code of Practice on Buildability 2022 Edition, Addendum No. 3 | 2026 | https://isomer-user-content.by.gov.sg/338/984b417e-38c3-47bc-956f-fb40d0b6809e/Code%20of%20Practice%20on%20Buildability%202022%20Edition%20_Addendum%203.pdf |
| BCA, Guide to BDAS for COP 2022 | March 2026 | https://isomer-user-content.by.gov.sg/338/a3a927bf-f335-418d-9e96-ba76a3c9eb84/Guide%20to%20BDAS%20for%20COP%202022_Mar26%20version%20v1.pdf |
| BCA circular APPBCA-2022-01, Buildability COP 2022 and off-site productivity data | 1 Mar 2022 | https://isomer-user-content.by.gov.sg/338/26bb5bee-a1f2-48ec-9505-14ed46b2f275/circular-on-buildability-cop-2022-and-offsite-productivity-data.pdf |
| BCA circular APPBCA-2023-01, removal of PBU and PPVC IPA requirement | 31 Jan 2023 | https://isomer-user-content.by.gov.sg/338/4ccbd0e9-21f3-45a3-b5d2-08555dd99665/circular-on-cop-for-removal-of-pbu-ppvc-ipa-requirement-2023.pdf |
| BCA, ERSS Submission Requirements (Attachment A) | June 2026 | https://isomer-user-content.by.gov.sg/338/658ac14f-cbfc-4b64-b5ce-909564c0a8a0/Attachment%20A%20-ERSS%20-%20Submission%20requirements%20June%202026.pdf |
| BCA, Geotechnical Building Works Submission Requirements (Attachment B) | June 2026 | https://isomer-user-content.by.gov.sg/338/405690c2-55ad-4c61-8541-eeb5941601a2/Attachment%20B%20-Geotechnical%20Building%20Works%20-%20Submission%20Requirements%20June%202026.pdf |
| BCA web page, Buildability and Constructability Framework | Web page | https://www1.bca.gov.sg/growth-and-transformation/productivity/buildability-and-constructability-framework/ |
| BCA web page, Prefabricated Prefinished Volumetric Construction (PPVC) | Web page | https://www1.bca.gov.sg/growth-and-transformation/productivity/design-for-manufacturing-and-assembly-dfma/prefabricated-prefinished-volumetric-construction-ppvc/ |
| BCA web page, PBU | Web page | URL not recorded in the input |
| BCA web page, Household and Storey Shelters | Web page | https://www1.bca.gov.sg/safety-and-standards/applications-and-licenses/building-plan-submission/household-and-storey-shelters/ |
| PUB, Code of Practice on Surface Water Drainage | Seventh Edition, Dec 2018, with amendments under Addendum No. 3, April 2025 (consolidated PDF, 84 pages) | https://www.pub.gov.sg/-/media/PUB/PDF/Code-of-Practices-and-Submission-Guidelines/Surface-Water-Drainage/Code-of-Practice-on-Surface-Water-Drainage.pdf |
| PUB, Guide to Deviation Application | Version 1, April 2025 | https://www.pub.gov.sg/-/media/BPD/Guide-to-Deviation-Application.pdf |
| SCDF, Fire Code 2023, Clause 4.2 | Web edition with amendment history, read 11 Dec 2026 | https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-4-site-planning-external-firefighting-provision/clause-4.2-provision-for-external-access-to-building-for-firefighting-and-accessibility-of-site-to-firefighting-appliances |
| SCDF, Fire Code 2023, Chapter 4 tables and diagrams | Web edition with amendment history, read 11 Dec 2026 | https://www.scdf.gov.sg/fire-safety-services-listing/fire-code-2023/table-of-content/chapter-4-site-planning-external-firefighting-provision/related-tables-and-diagrams-of-chapter-4 |
| SCDF, Technical Requirements for Household Shelters (TRHS) | 2023 Edition (160-page PDF) | https://www.scdf.gov.sg/docs/default-source/cd-shelter-(docs)/technical-requirements-for-household-shelters-2023.pdf |
| SCDF circular, Technical Requirements for Household Shelters 2023 | 01 March 2023, ref CD/VCPD/12/02/03/01 | https://www.scdf.gov.sg/docs/default-source/fire-safety-docs/downloads/circulars/circular-technical-requirements-for-household-shelters-2023.pdf |
| SCDF, Technical Requirements for Storey Shelters (TRSS) | 2021 (still the current edition listed on SCDF's Acts and Requirements page) | https://www.scdf.gov.sg/docs/default-source/cd-shelter-(docs)/technical-requirements-for-storey-shelters-2021.pdf |
| URA, Development Control Handbook, Gross Floor Area, "GFA Related Matters" | Last updated 6 June 2026 | https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/gross-floor-area/gfa-related-matters/ |
| URA, Development Control Handbook, Gross Floor Area (main page) | Web page | https://www.ura.gov.sg/guidelines/development-control/development-control-handbooks/gross-floor-area/ |
| URA web page, GFA, Household Shelters | Web page | URL not recorded in the input |
| LTA, Code of Practice on Vehicle Parking Provision in Development Proposals | 2019 Edition (still the edition linked from LTA's "Requirements for Vehicle Parking Proposals" page) | https://www.lta.gov.sg/content/dam/ltagov/industry_innovations/industry_matters/development_construction_resources/Vehicle_Parking_Proposals/COP_on_Vehicle_Parking_Provision_in_Development_Proposals-2019_Edition.pdf |
| LTA, Code of Practice for Street Works Proposals relating to Development Works | V2.0, April 2019 Edition | https://www.lta.gov.sg/content/dam/ltagov/industry_innovations/industry_matters/development_construction_resources/Street_Work_Proposals/codes_of_practice/RT-COP_V2.0_April_2019.pdf |
| LTA, Quick Guide for Development Proposals | Issue 17, July 2025 | https://www.lta.gov.sg/content/dam/ltagov/who_we_are/statistics_and_publications/quick_guide_for_development_proposals/quick_guide_17.pdf |
| LTA, Quick Guide for Development Proposals | Issue 8, March 2022 | https://www.lta.gov.sg/content/dam/ltagov/who_we_are/statistics_and_publications/quick_guide_for_development_proposals/quick_guide_8.pdf |

## Change log

- 11 Dec 2026 · Drafted from public sources, checked at source in two passes, approved for use by the owner.
