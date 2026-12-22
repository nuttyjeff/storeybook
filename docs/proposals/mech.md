# Proposed criteria: mechanical, plumbing and fire

**Status:** drafts for the owner and the engineers to accept, change or reject. The app uses none of these. Written 22 Dec 2026 for the "Lay out from the plan" work (`src/app/465-mech-design.js`).
**How to use:** one criterion per block. An accepted one moves to `docs/rules/` with an id; until then the app shows a setting for the user to type, or leaves the thing out and says so.

## Read at source, ready to decide

### P-MECH-1: How the building gets its water, by height

- **Statement:** The highest water fitting up to 25 m above mean sea level can be fed straight from the public main. Above 25 m and up to 37 m it is fed from a high level storage tank. Above 37 m, a low level tank and pumps lift the water to a high level tank. A high level tank holds about one day's use.
- **Source:** PUB, Handbook on Application for Water Supply, 2022 edition, sections 2.2.1 to 2.2.3 (which cites SS 636)
- **Link:** https://www.pub.gov.sg/-/media/PUB/PDF/Handbook_on_Application_for_Water_Supply_2022.pdf
- **What it would change:** the water step would say which arrangement the building needs and ask for tank and pump rooms. It needs the site's level above sea level, which the plan does not hold: a new input.
- **Owner note:**

### P-MECH-2: A second drainage stack for the lowest toilets

- **Statement:** In a fully ventilated or a ventilated stack system, a secondary discharge stack of at least 100 mm is provided. The pipes of the 2nd and 3rd storeys go to it (or of the next two storeys up if those have none), and it carries on up as the ventilating stack of the storeys above.
- **Source:** PUB, Code of Practice on Sewerage and Sanitary Works, 3rd edition, March 2025, clause 4.3.3e, pages 20 to 21
- **Link:** https://www.pub.gov.sg/-/media/PUB/PDF/Code-of-Practice-on-Sewerage-and-Sanitary-Works-3rd-Edition--Mar-2025.pdf
- **What it would change:** the drainage step would draw two stacks at each toilet block. Today it draws one, and its note leaves the choice of system to the plumbing engineer.
- **Owner note:**

### P-MECH-3: Drain sizes never shrink towards the stack, and drains join on a slant

- **Statement:** A discharge pipe is not reduced in the direction of flow. Every junction is 45 degrees or a sweep.
- **Source:** the same code of practice, clause 4.3.3c and d, page 20
- **What it would change:** a review check on drain sizes along a line. The layout already uses one size throughout. Its tees are drawn square: they would become slanted.
- **Owner note:**

### P-MECH-4: Kitchen sink floor traps kept off toilet drains

- **Statement:** A floor trap serving a kitchen sink does not connect to a stack or pipe that takes flow from a toilet.
- **Source:** the same code of practice, clause 4.3.3g, page 21
- **What it would change:** a pantry's drain would get its own stack. Today the drainage step joins any fitting or floor trap within 6 m to one stack, so a pantry beside a toilet can share it. The app cannot yet tell a kitchen sink's trap from another: the room's name would decide.
- **Owner note:**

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

- 22 Dec 2026: first draft.
