# Proposed criteria: mechanical, plumbing and fire

**Status:** drafts for the owner and the engineers to accept, change or reject. The app uses none of these. Written 22 Dec 2026 for the "Lay out from the plan" work (`src/app/465-mech-design.js`).
**How to use:** one criterion per block. An accepted one moves to `docs/rules/` with an id; until then the app shows a setting for the user to type, or leaves the thing out and says so.

## Read at source, ready to decide

None left. P-MECH-1 to 4 were approved by the owner on 22 Dec 2026 and moved to `docs/rules/services.md` as SVC-D37 to SVC-D40.

## Not read: a person with the standard must fill these in

No figure is written below, because none was read in a public Singapore source.

| Id | What is missing | Where it is | What the app does meanwhile |
|---|---|---|---|
| P-MECH-5 | Sprinkler hazard class for each use; greatest distance between heads, from walls and below the ceiling; area for each head | SS CP 52, paid. The Fire Code (clause 6.4.2) sends the reader to it and gives no spacing | The user types the spacing. It starts at 3,000 mm, labelled as a starting value, not a rule |
| P-MECH-6 | Sprinkler pipe sizes and heads for each branch | SS CP 52, paid | Drawing sizes: main 100 mm, branch 40 mm |
| P-MECH-7 | Which rooms may go without heads: stairs, lift shafts, electrical rooms | Fire Code clause 6.4.1 lists some open areas but not these; SS CP 52 not read | None are drawn there, and the report names the gap |
| P-MECH-8 | Outdoor and supply air for each room use | SS 553, paid (also SVC-D06 and MEC-33 in `docs/rules/`) | The user types L/s for each square metre; empty until then |
| P-MECH-9 | Exhaust from toilets not open to the public | SS 553, paid (also SVC-D11). MEC-50 covers public toilets only | The user types air changes an hour; empty until then |
| P-MECH-10 | Greatest air speed in main and branch ducts | SS 553 or an engineering handbook (also SVC-D12) | The user types it; ducts keep their drawing size until then |
| P-MECH-11 | Diffuser spacing and throw | The diffuser maker's data | The user types it. It starts at 6,000 mm, labelled as a starting value, not a rule |
| P-MECH-12 | Water pipe sizes, flows at fittings and greatest speed | SS 636, paid | Drawing size: 50 mm |
| P-MECH-13 | Discharge units of each fitting, to size stacks by flow | BS EN 12056-2 table 2, system 1, named by the PUB code clause 4.3.3a, paid | The minimum sizes of SVC-D18 only |

## Change log

- 22 Dec 2026: P-MECH-1 to 4 approved by the owner and moved to `docs/rules/services.md` (SVC-D37 to SVC-D40).
- 22 Dec 2026: first draft.
