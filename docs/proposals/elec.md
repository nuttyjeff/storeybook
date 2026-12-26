# Drafts for the electrical, lighting, IT and security rules

22 December 2026. These are drafts for the owner and the discipline owner. **The app does not use any of them.** Until one is approved and moved to `docs/rules/`, the
number it would give is a setting the user types, shown as "starting value, not a rule", or is left empty.

"Read" means the text was read at its public source for this note. "Not read" means only a search result or a mention of it was seen, so the figure must be
checked in the document before it is used.

#### ELEC-P1 · Lighting level at office desks

- **Statement:** 500 lux, maintained, for writing, typing, reading and data processing; 300 lux for filing and copying.
- **Source:** SS 531-1:2006 (2019), Code of practice for lighting of work places, Indoor (paid standard). The figures come from a search summary of an A*STAR article: https://www.a-star.edu.sg/nmc/news-and-articles/research-spotlight/working-from-home-are-the-lighting-conditions-ideal
- **Clause:** the table of interior areas, tasks and activities; number to be confirmed.
- **Status:** Not read. The article could not be opened from here and the standard is paid. This is the same gap as ELE-12.
- **What it would change:** the lighting level in the Services tool would start at the rule's figure by type of room, and Checks could compare. Today it is empty and lights are spaced 2,400 mm apart. The lumens of a light and the share reaching the desk still have to come from the lighting designer.

#### ELEC-P2 · Lighting power limit

- **Statement:** The lighting load of each kind of space stays within a limit in watts for each square metre.
- **Source:** SS 530 (paid), and BCA's Code for Environmental Sustainability of Buildings, 4th edition: https://isomer-user-content.by.gov.sg/338/e10c055b-7b54-4405-852b-fa3f661af697/es-code_reg-2008_edition-4-0.pdf
- **Clause:** to be found.
- **Status:** Not read: BCA's site refused the download, so no figure is given here.
- **What it would change:** a check of the lights' typed load against the room area.

#### ELEC-P3 · Gap between power and telecommunication cables

- **Statement:** For cables under 400 V, at least 50 mm between power and telecommunication cables, or a non-combustible sheet 40 mm thick between them. Over 400 V: 300 mm for multi-core cables (less only with care; a concrete slab between them under 150 mm) and 460 mm for single-core, with no exception. In a trunking that carries both, separate compartments all the way.
- **Source:** IDA (now IMDA), "Draft Guidelines for Info-communication Facilities in Buildings", section 2.2(b), page 4 and 5: https://www.imda.gov.sg/assets/5f0c041d-340e-4752-921b-a5e1a5b1754f.pdf
- **Clause:** 2.2(b)(i) to (v).
- **Status:** Superseded. The issued guidelines (2018) were read on 22 Dec 2026 and approved as ELE-35 in `docs/rules/electrical-security.md`. The part about compartments in one trunking is not in the approved text.
- **What it would change:** data cable would get its own tray or a compartment, kept 50 mm off the power tray. Today one tray and one trunking are drawn and say nothing about what is in them.

#### ELEC-P4 · Size and fill of tray and trunking

- **Statement:** none drafted.
- **Source:** SS 638, Code of practice for electrical installations (paid). Same gap as SVC-D30.
- **Status:** Not read; no public Singapore figure was found.
- **What it would change:** tray and trunking would be sized from the number of circuits. Today they keep the Services tool's drawing sizes (300 x 100 and 150 x 100).

#### ELEC-P5 · Outlets for each desk

- **Statement:** none drafted. No public Singapore source gives a number of power or data outlets for each workstation.
- **Suggested route:** a house standard set by the owner, as with the space entitlements, not a code rule.
- **What it would change:** the starting value of 1 power and 1 data outlet for each seat would become the house figure.

#### ELEC-P6 · Loads for early design

- **Statement:** none drafted. No approved source gives a load for a desk outlet, or watts for each square metre of office.
- **Suggested route:** a house figure from the electrical engineer. ELE-01 (280 kVA) and ELE-06 (45 kVA) then compare without anyone typing loads.
- **What it would change:** the load column of the schedule would fill by itself. Today it is empty until the user types it.
