# Proposed: minimum gaps between services

Drafted 22 Dec 2026 for the owner's approval. **Nothing here is used by the app.** Two of the four drafts were approved and have moved (see below). The gap check is built (Review tab, "Gaps between services"), is switched off, and holds no numbers until a user types them.

Rule SVC-D35 in `docs/rules/services.md` says no public Singapore source was found for gaps between services. One has now been found, for telecommunication cable trays only: IMDA's COPIF Guidelines 2018. It says nothing about ducts, water pipes or sprinkler pipes among themselves.

Source for all four drafts (two are left here): IMDA, Guidelines for Info-communication Facilities in Buildings, issued 28 November 2018, effective 15 December 2018 · https://www.imda.gov.sg/assets/2ad5d9f4-ef71-437e-8812-60ad7d141468.pdf (linked from IMDA's COPIF page). Read at source on 22 Dec 2026, the text and the drawing in Figure 5-18.

The app knows which trays carry telecommunication cables since 22 Dec 2026: "Data cable tray" is a system of its own, and "Cable tray" and "Cable trunking" are for power.

#### REV-P1 · Space above a telecommunication tray

- **Rule:** Where something such as an air-conditioning duct has to be above a telecommunication cable tray or trunking in a ceiling, leave at least this much between them, by the tray's width: 150 mm wide, 50 mm; 300 mm wide, 75 mm; 450 mm wide, 100 mm; 1,000 mm wide, 150 mm.
- **Applies to:** Telecommunication trays and trunking in ceilings of non-residential buildings (paragraph 5.2(d)). For residential corridors, paragraph 5.3(c)(ii)(I) gives 50 mm and refers to the same figure.
- **Source:** Paragraph 5.2(d)(ii)(C), page 25, and Figure 5-18, page 48; paragraph 5.3(c)(ii)(I), page 34.
- **Quote:** "When obstructions are unavoidable, a minimum clearance as indicated in Figure 5.18 should be maintained."
- **Checked:** Read at source.
- **What it would change:** The review would list a duct or pipe above a telecommunication tray that is closer than this.
- **Caution:** Written as "should". The table gives four widths; the source does not say what to do between them. An engineer should decide that.
- **Owner note:**

#### REV-P2 · Space between a telecommunication tray and the ceiling board or structure

- **Rule:** Two statements. Between a telecommunication tray and the "ceiling/beam": at least 300 mm (non-residential). Between the tray and the false ceiling board under it: 75 to 150 mm.
- **Applies to:** 300 mm: cable trays in non-residential buildings. 75 to 150 mm: residential corridors, and shown in Figure 5-18.
- **Source:** Paragraph 5.2(h)(i)(H), page 29; paragraph 5.3(c)(ii)(I), page 34; Figure 5-18, page 48.
- **Quote:** "The minimum clearance between ceiling/beam and cable tray should be 300mm"
- **Checked:** Read at source.
- **What it would change:** The review would list a telecommunication tray closer than 300 mm to the slab or beam. A tray drawn at the app's starting level (530 mm below the slab) would pass.
- **Caution:** "Ceiling/beam" is not defined. It is most likely the slab or beam above the tray, because the false ceiling below it has its own range. Ask IMDA or a telecommunication engineer before approving.
- **Owner note:**

## Approved and moved

REV-P3 and REV-P4 were approved by the owner on 22 Dec 2026. They are now ELE-36 and ELE-35 in `docs/rules/electrical-security.md`. REV-P1 and REV-P2 are not approved and stay unused.

## Not found, or not read

These stay without a number. Do not fill them from memory.

| Gap | Where it is likely to be | Why not read |
|---|---|---|
| Duct to pipe, pipe to pipe, and room for insulation and hangers | SS 553, SS 636, the engineer's specification, manufacturers' data | Singapore Standards are sold, not public |
| Power cables to water pipes | SS 638 | Sold, not public |
| Gas pipes to other services | SS 608, EMA's Gas Supply Code | SS 608 is sold. EMA's site could not be reached from the build computer on 22 Dec 2026 |
| Sprinkler pipes and heads to other services | SS CP 52 | Sold, not public |

The approved rules that already give a clear zone are SVC-D14, SVC-D16, SVC-D21, SVC-D28, SVC-D31 and SVC-D33. They are about equipment, dampers and tanks, not the gap between two services.
