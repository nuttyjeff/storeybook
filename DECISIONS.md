# Decisions waiting for the owner

Newest first. Each entry: the question, the options, my recommendation, and what I did meanwhile. The owner answers in the conversation or by editing this file; answered entries move to the bottom.

## Open

### T1. What a saved file holds while a change is still a preview (23 Dec 2026)

- **What it is.** When the assistant proposes a change, the plan shows it as a preview with Accept and Undo. If you press Save (or Ctrl+S) before choosing, the file holds the plan with the change already made.
- **Where it shows.** Save, while any preview from the assistant is waiting, pins included.
- **Why it came up.** A reviewer of the pins work asked the assistant to delete a desk, saved before accepting, and the desk was gone from the file. The app's own autosave does the opposite: it keeps the plan from before the preview.
- **Options.**
  - (a) Save the plan as it was before the preview, and say so in the message. The file holds only what you accepted. Someone who meant to keep the change must press Accept first, then save.
  - (b) Leave it. The file matches what is on the screen, but a change nobody accepted can reach a colleague.
- **Cost and risk.** Small work, no running cost. Can be changed later; files already saved are not touched.
- **Recommendation: (a).** A file someone else opens should hold only what was accepted, and it would match autosave.
- **Meanwhile.** Left as it was. One part is already fixed: the file no longer says "accepted by" before anyone accepts.

### T2. Renaming a room on floors that share a layout (23 Dec 2026)

- **What it is.** Floors with the same layout are linked, so a change on one shows on all. Room names follow the same rule: rename "Meeting room 2" on level 3 and it is renamed on every linked floor.
- **Where it shows.** Renaming a room in Details, or by a pin that says "call this room Training room".
- **Why it came up.** The reviewers did not expect a pin on one floor to rename rooms on others. The app now names the other floors in its reply.
- **Options.**
  - (a) Keep it. It works like a SketchUp component: edit one and all the copies change. To name one floor differently, make that floor unique first.
  - (b) Let each floor keep its own room names while the layout stays linked. Useful when each floor has a different tenant or department. It touches schedules, drawings and saved plans, so it is a larger piece of work.
- **Cost and risk.** (a) costs nothing. (b) can be added later without losing names already typed.
- **Recommendation: (a) for now.** It matches SketchUp, and the reply now says which floors changed.
- **Meanwhile.** Left as (a).

### T3. When a ground floor is too small for both desks and plant rooms (23 Dec 2026)

- **What it is.** You asked for plant rooms (pumps and water tanks) always to be drawn. On a small ground floor there may not be room for them and every desk.
- **Where it shows.** The ground floor plan of a new building, and the assistant's reply.
- **Why it came up.** The coder had to choose what gives way when the floor is full.
- **Options.**
  - (a) Shrink the plant rooms first, to 85 % and then 70 %. If they still do not fit, take out some desks and say so. A room you asked for is never dropped. If it still cannot fit, the plant room is left out and the reply says why.
  - (b) Keep every desk and list the plant room as missing. The headcount holds, but the space may be forgotten until late in the design.
- **Cost and risk.** Nothing to run. Can be changed later; plans already drawn are not touched. The plant room sizes are starting values, not rules.
- **Recommendation: (a).** Pumps and tanks are hard to add later, and desks can move to another floor.
- **Meanwhile.** Built as (a).

### T4. Lights on the architecture plan (23 Dec 2026)

- **What it is.** The Show box above the plan picks whose work you see. With "Architecture" picked, the plan still draws every ceiling light, as short dark dashes over the desks and rooms.
- **Where it shows.** The 2D plan, on any floor that has lights. After the assistant designs a whole building this is the first plan a person sees.
- **Why it came up.** Sockets and data points were showing in Architecture by mistake, and that is fixed. Lights are different: they were put under both Architecture and Electrical on purpose, because architects set out ceilings.
- **Options.**
  - (a) Leave lights out of Architecture. The plan reads as rooms, doors and furniture. Lights stay under Electrical, under Everything, and on the reflected ceiling plans in the drawing set.
  - (b) Keep them in Architecture. An architect sees the ceiling layout without switching, but the marks sit on desks and room names.
- **Cost and risk.** A small change with no running cost. Can be changed back at any time; nothing in a plan is altered, only what is drawn.
- **Recommendation: (a).** On a floor plan the dashes read as clutter, and the ceiling plan is where architects look for lights.
- **Meanwhile.** Left as (b), and the app's message says the lights are shown.

## Answered

- **23 Dec 2026 · Q1. Structural score.** Keep the weights as built, with what is not measured printed beside the mark; the question goes on the structural engineer's request. (owner)
- **23 Dec 2026 · R1. Existing buildings.** No structure is drawn; the app says "Add the columns that are already there: the app does not know them." (owner)
- **23 Dec 2026 · R2. Rooms previewed but not accepted.** Planned again for the whole building, and the app says so. (owner)
- **23 Dec 2026 · Pins with @ai.** With an AI connected, a pin's request goes to it with the exact place; the app answers only when none is connected or "Built in" is picked. The owner: "it should connect to my storeybook agent to do it, no?" (owner)
- **23 Dec 2026 · The pin wording does not wait for scoring.** The owner: "let's not wait for monday scording". It goes on once its tests pass; Monday 28 Dec still scores it. This covers the pin wording only; other unscored AI wording stays held, and the live site still needs a release approval. (owner)
- **23 Dec 2026 · GitHub minutes.** Until 1 January, a full pass of the gate's jobs on the working machine is enough to merge to main. The live site still needs the owner's approval. (owner)
- **23 Dec 2026 · Test kit.** Started by hand, once a batch, not on every push. (owner)
- **23 Dec 2026 · Repository visibility.** Public is fine. No secrets, personal details, plot corners, place names or anything sensitive go in it. (owner)
- **23 Dec 2026 · P1. Our own marks.** Count missing rooms and desks, and exhaust as air where it is the right service. Old and new side by side for one run. (owner)
- **23 Dec 2026 · M3. Once an AI is connected.** AI for everything: typed requests go to it. With none connected, or with the "Built in" tab picked, the app makes the changes itself, free. (owner)
- **23 Dec 2026 · N1. Button sizes on touch.** 44 px for the main actions (Accept, Undo, Exit walk, Done, Send, Next), at least 40 for the rest. (owner)
- **23 Dec 2026 · P2. Starting sizes for military rooms.** Keep for now, labelled as starting values. (owner)
- **23 Dec 2026 · P3. Military requirements.** Civilian codes only; the app says military requirements are not checked. (owner)
- **23 Dec 2026 · I1. Replanning rooms and hand-drawn services.** Keep runs drawn by hand and list them as clashes; laid-out services are removed. (owner)
- **23 Dec 2026 · J1. Cost sheet number.** Its own letter: Q-601. (owner)
- **23 Dec 2026 · K1. "Add a floor".** Same people, more room, as built. (owner)
- **23 Dec 2026 · L1. Secondary beams.** Keep 4,500 mm as a labelled starting value; the figure goes on the structural engineer's request. (owner)
- **23 Dec 2026 · M1. Plant rooms.** Always add them, in the plain floor planner too. (owner) The planner must then fit them without squeezing the entrance lobby.
- **23 Dec 2026 · M2. Sprinkler tank floor.** Basement where there is one; the pumps stay at or above the main floor (MEC-09). (owner)
- **22 Dec 2026 · H1. The height question and the seven.** The height question is an eighth, for existing places only; new buildings stay at seven. (owner)
- **22 Dec 2026 · G1. Sprinklers on a very large single floor.** Draw them on a floor over 4,000 m², naming rule MEC-05. (owner)
- **22 Dec 2026 · G2. Fitting out one floor of an existing building.** Ask one question: is the building over 24 m high, or does it already have sprinklers? (owner)
- **22 Dec 2026 · G3. Shrinking a room nobody gave a size.** Allowed, up to a quarter, and said in the reply. Typed sizes are never changed. (owner)
- **22 Dec 2026 · G4. Extra stairs for the walk to an exit.** Allowed, up to two, with the reason; the reply mentions that sprinklers allow a longer walk. (owner)
- **22 Dec 2026 · E1. Interview designs a day on preview sites.** 20 on previews; the live site stays at 5. The US$10 Monday cap stays. (owner)
- **22 Dec 2026 · E2. The civic style on an odd-shaped plot.** The owner: "when i say use the lot to build the building like cmpb, i meant to match the style of the building, not literally place the building in that plot of land". So: the plot decides the shape of the building; CMPB gives only the style (fins, timber feature block, folded walls, planted terraces). One connected building shaped for the land replaces the main block with loose blocks beside it. (owner)
- **22 Dec 2026 · E3. Sprinklers.** The owner: "dont ask the user then. just follow scdf rule to draw the sprinklers". The assistant no longer asks. Sprinklers are drawn where an approved SCDF rule asks for them, with the rule named, even when the brief says none. This replaces A8 (ask every time). (owner)
- **22 Dec 2026 · E4. Starting rooms when nobody names them.** Keep the guesses, marked as a guess, not a rule. (owner)
- **22 Dec 2026 · E5. How many questions the architect asks.** Seven. (owner)
- **22 Dec 2026 · F1. The new sample office round a planted courtyard.** The owner: "office i had in mind - close enough - use that for sample office layout." It becomes the app's sample floor and the film's office. (owner)
- **22 Dec 2026 · F2. The owner's own land in the film.** With every place and street name removed, the shape of the land and the roads may be shown: "it's ok". Its corners, place name and the owner's screenshot stay out of the repository. (owner)
- **22 Dec 2026 · D1. First-storey drains joining a stack.** Approved in principle: read PUB's four drawings, write the rule with the real zone, build it if clear, else bring it back. Read the same day: clear, all four. Rule SVC-D41 written and built. (owner)
- **22 Dec 2026 · D2. Two plumbing questions for the engineers' request.** Add both: the pantry sink stack's vent, and where the 37 m is measured. (owner)
- **22 Dec 2026 · D3. All the furniture of a big building, on a phone.** Keep 14,000 pieces before the app asks. (owner)
- **22 Dec 2026 · D4. The plot in the film.** The owner's own plot. The place's name must not be readable in the film. (owner)
- **22 Dec 2026 · Services in 3D when a plan opens.** Real finishes, as built. (owner)
- **22 Dec 2026 · A1. Sprinkler spacing.** Not buying SS CP 52 for now (owner, later the same day); on the backlog for the owner to furnish. Until then the spacing stays typed, labelled "starting value, not a rule".
- **22 Dec 2026 · A2. Air for each room and duct speed.** Not buying SS 553 for now (owner, later the same day); on the backlog for the owner to furnish. Until then the boxes stay empty until typed and ducts keep a drawing size.
- **22 Dec 2026 · A3. Floor loads.** Ask a structural engineer. On the one-page request. (owner)
- **22 Dec 2026 · A4. Column and beam starting sizes.** Keep for now. (owner)
- **22 Dec 2026 · A5. Desk outlets and electrical loads.** Ask an electrical engineer. On the one-page request. (owner)
- **22 Dec 2026 · A6. Light level.** Not buying SS 531 for now (owner, later the same day); on the backlog for the owner to furnish. Until then the app says the level is not checked.
- **22 Dec 2026 · A7. Planner figures.** Keep 1 lift for 250 people, 0.4 m² of toilet a person, 1 meeting room for 30 people, labelled as starting values. (owner)
- **22 Dec 2026 · A8. A brief that does not mention sprinklers.** Ask every time, before planning starts. Built the same day. (owner)
- **22 Dec 2026 · B1. Three PUB drainage rules.** Approved: P-MECH-2, P-MECH-3 and P-MECH-4. Built the same day (SVC-D38 to SVC-D40). (owner)
- **22 Dec 2026 · B2. Water supply by height.** Approved: P-MECH-1, with a new input for the site's height above sea level. Built the same day (SVC-D37, "Site height" in Floors). (owner)
- **22 Dec 2026 · B3. Telecommunication cables.** Approved: separation (REV-P4) and stack order (REV-P3). REV-P1 and REV-P2 wait for a telecommunication engineer. Built the same day (ELE-35 and ELE-36). (owner)
- **22 Dec 2026 · B4. Gaps between services.** Ask the engineers. The check stays off until they reply. On the one-page request. (owner)
- **22 Dec 2026 · C1. Which service moves when two clash.** Keep: smaller ones dip, drains stay. (owner)
- **22 Dec 2026 · C2. Limit for one run of the AI design team.** Keep US$4. Come back with the real cost after the run of Monday 28 December. (owner)
- **22 Dec 2026 · C3. What the design team opens on.** "No AI", as built. (owner)
- **22 Dec 2026 · C4. How the design team is marked.** Count the brief more: brief 30, services reaching every room 15; must-fix 25, clashes 15 and the rest 15 unchanged. Earlier results are re-marked. (owner)
- **22 Dec 2026 · C5. A cost figure without a source.** Ask the AI again, as built. (owner)
- **22 Dec 2026 · C6. Old cost rates.** Adjust by the BCA index and show both figures. Built the same day (rule QS-I15): a year is counted as four quarters; fit-out, refurbishment and lift rates are not adjusted. (owner)
- **22 Dec 2026 · C7. The AHU room.** Make it bigger on large floors. Built the same day. (owner)
- **22 Dec 2026 · C8. Daily AI count used up.** Stop until 8 am, as built. (owner)
- **22 Dec 2026 · C9. SB_DEPLOYMENT in Cloudflare.** Yes. The owner added it the same day; checked read-only: Production is `live`, Preview is `preview`. It takes effect when the code that reads it reaches each site. (owner)
- **22 Dec 2026 · C10. Very large files.** The owner: "figure out whats a good value before the app freezes." Measured the same day ("freezes" = no answer for over 5 seconds). What counts is the fullest floor. Computer: asks over 8,000 pieces on one floor or 100,000 in all, refuses over 40,000 or 300,000. Phone or tablet: asks over 2,000 or 40,000, refuses over 7,500 or 80,000. A plan already in My plans is never refused. Phone figures are from an emulated phone. (owner) Between the two limits the app asks again just before 3D, Walk or Building is drawn: over 8,000 pieces on the open floor on a computer, 2,000 on a phone or tablet. "Open 3D anyway" holds until the plan is closed.
- **22 Dec 2026 · C11. "See an example" without the passcode.** Yes. Built the same day. (owner)
- **22 Dec 2026 · C12. Fold the AI window after Accept.** On phones only. Built the same day. (owner)
- **22 Dec 2026 · C13. Outside doors on upper floors.** Only where there is a balcony or roof, as built. (owner)
- **22 Dec 2026 · C14. Drains over the pantry below.** Stays must-fix; the planner then learns to put a store or corridor under the sink. Built the same day: the pantry changes place on alternate floors. (owner)
- **22 Dec 2026 · C15. Services in the sample office.** The first sample stays clean; a second one with full services follows. To build. (owner)
- **22 Dec 2026 · C16. State Crest on the CMPB building in the film.** Keep the wall plain. (owner)
- **22 Dec 2026 · C17. Map for drawing a plot.** OpenStreetMap only. No OneMap registration, no Google Maps. (owner)
- **22 Dec 2026 · C18. Photos of Connexis for marking.** Add up to two from Wikimedia if their licences allow it, with credit. (owner)
- **22 Dec 2026 · C19. "Fix all" in the Review tab.** Corrections only, as built. (owner)
- **22 Dec 2026 · D1. Drawing numbers.** Keep A, S, M, E, P. (owner)
- **22 Dec 2026 · D2. The advisory notice.** On every sheet. (owner)
- **22 Dec 2026 · D3. Services on schematic drawings.** Combined at stage 1, separate at stage 2. (owner)
- **22 Dec 2026 · D4. Layers in the AutoCAD file.** One set for each discipline. (owner)
- **22 Dec 2026 · AI scorecard weights.** Equal: each of the five categories counts one fifth of the overall (owner). Look again once civil and structural and cost are tested on real AI designs, not only rules knowledge.
- **21 Dec 2026 · App script size limit, 5 MB.** The gate's limit on the app script is 5 MB (5,120 KB) from now on (owner, after 5.1.1 went live: "make the app code have a 5mb limit from now on"). Noted to the owner: the limit was the warning for first-load time on phones; "load the AI code only when the AI is used" stays on the backlog.
- **21 Dec 2026 · iPhone AI Accept fix.** Released as 5.1.1 with the iPhone and Safari fixes only (owner); the AI services commands and the bigger ceiling projector wait for scoring and a later release.
- **21 Dec 2026 · Release version.** 5.1.0 (owner). Released with PRs 54 to 62 and 64 to 83 on the owner's instruction of 20 Dec ("make whatever PR i had since the last live, live"); replaces the rule "version stays 5.0.0".
- **21 Dec 2026 · Feedback link.** Kept as the owner's approved exception to "no link in the app"; the owner checks the Google script shows no account email.
- **21 Dec 2026 · App script size limit.** Raised once to 1,408 KB (owner) for the rest of G3; "load the AI code only when the AI is used" goes on the backlog before 1.5 MB.
- **21 Dec 2026 · Drainage riser minimum.** The AI's riser command refuses a drainage riser under 100 mm, naming SVC-D18 (owner).

- **20 Dec 2026 · Drops made by themselves.** Automatic (owner), as built.
- **20 Dec 2026 · Starting fall for new drainage pipes.** 1:60 (owner): a drainage pipe drawn with the Services tool starts at 1:60 toward its last point, each piece carrying on from the one before.
- **20 Dec 2026 · Where a drop meets each unit; drains over a fitting on their own floor.** Keep both as built (owner).
- **20 Dec 2026 · Falling drains: no U-bends, condensate by label or AHU end, 4 mm and 5 mm tolerances.** Keep all three (owner).

- **20 Dec 2026 · "Make this floor unique" on the shared-layout notice.** The change stays on this floor only (owner), as built.
- **20 Dec 2026 · One services zone defaults.** Keep all three (owner): U-bends as you draw, top of the zone 30 mm below the slab, shared side gap at tight tees.
- **20 Dec 2026 · Sanitary fittings.** Under Architecture, drawing sizes kept (owner).
- **20 Dec 2026 · Riser labels in a crowded shaft.** Listed with leader lines (owner), as built.
- **20 Dec 2026 · How see-through services are.** 50 percent (owner); changed from the 60 built.
- **20 Dec 2026 · Open ends.** Keep as built; add an exhaust fan and roof outlet with the design commands, G3 (owner).

- **20 Dec 2026 · Door and window heads with a 3,600 mm slab.** Doors at 2,100 (owner): doors stop at their Library height, windows keep their own head; only full-height joinery and glazing marked full height rise to the slab. Changes the 19 Dec rule for doors and windows.

- **20 Dec 2026 · Which service gives way when two cross.** Smaller dips (owner): drainage never dips; otherwise the smaller section; equal sizes, the one drawn later; under first, over if under does not fit. Editable table, the app's default, not a code rule.
- **20 Dec 2026 · Floor to slab soffit.** 3,600 everywhere (owner), replacing 3,000 for new plans; plans made before keep their heights.
- **20 Dec 2026 · Services on the plan.** See-through (owner).
- **20 Dec 2026 · Services design criteria.** Approve the 27 read at source (owner). Moved to docs/rules/services.md: 26 in use; SVC-D06 (office outdoor air, second-hand) and the 9 not read are kept but not used.

- **20 Dec 2026 · Clash check: which ceilings count.** Both kinds (owner): a run through a room's own false ceiling or through the floor's ceiling is a clash. As built.
- **20 Dec 2026 · Clash check: systems hidden in Tags.** Still count (owner), marked "hidden in Tags". As built.
- **20 Dec 2026 · Clash check: sprinkler branch on the main.** One network, a joint (owner). As built; a branch crossing a main without ending there is not flagged (known limit).
- **20 Dec 2026 · Clash check: services shafts.** Left out (owner). As built.
- **20 Dec 2026 · Minimum gaps between services (soft clashes).** Later, with the agents (owner): hard clashes only for now; cited gap rules drafted for approval when G3 and G4 need them.

- **19 Dec 2026 · Services tag for people who had "Ceiling items" hidden.** Always start shown (owner). Services starts shown for everyone; their lights and other ceiling items stay hidden. Changed in the follow-up to PR 74.
- **19 Dec 2026 · "Layers" or "Tags".** Rename to "Tags" (owner), as in SketchUp. The dock button, the panel title, the phone menu, Search, the tutorial step, the user guide and the messages now say Tags; Search still finds it by "layers". The AI's internal command name ("layer") is not shown to anyone and is unchanged, so the AI's rules did not change and no scored AI run was needed.
- **19 Dec 2026 · Floor trap.** On Services, with Drainage (owner), as built.
- **19 Dec 2026 · Plant.** Leave on Furniture (owner), as built.
- **19 Dec 2026 · Services legend on a phone.** Open at start (owner), as built.
- **19 Dec 2026 · Services legend in 3D and Walk.** Plan only (owner), as built.
- **19 Dec 2026 · Services legend in Plan as PNG image.** Column beside the plan (owner), as built.

- **19 Dec 2026 · Where a false ceiling starts.** Under the room's services (owner): just below the lowest duct, pipe or tray in that room, 2,800 if the room has none. The ceiling does not move by itself when services are added later; Details says which runs pass through it.
- **19 Dec 2026 · Book tests on GitHub.** Both fixes (owner): the book job runs in the gate only when the book's files changed, and its waits are lengthened; I run the book checks locally when it is skipped.
- **19 Dec 2026 · Conference room in an open plan, and the slab height.** Owner: "have the floor to slab height at 3M from now on. all services hang from the open ceiling". So: new plans have the slab soffit 3,000 mm above the floor (was 3,700); the conference kit hangs from the slab, room stays open (as built). My reading, to confirm: 3,000 is floor to the underside of the slab, and plans made before keep their heights.
- **19 Dec 2026 · "Floor to ceiling" in an open plan.** Reword and guide (owner): the number is labelled as the height a false ceiling starts at; Push/Pull on an open room says "This room has an open ceiling. Add a false ceiling first".
- **19 Dec 2026 · Doors, windows and full-height carpentry in an open room.** Owner: "change accordingly. now to 3m". They follow the slab soffit in an open room, 3,000 in a new plan.
- **19 Dec 2026 · Service devices and plant: starting sizes.** Keep as starting sizes (owner). The list is in the entry of 19 Dec in git history and in docs/geometry-schema.md.
- **19 Dec 2026 · Old ceiling sprinkler head and grilles.** Hide from the Library for new placements (owner); ones in saved plans stay as they are.
- **19 Dec 2026 · Floor trap.** A plain floor item now, counted in the schedule, no link to a pipe (owner); the link through the slab comes with the clash check.
- **19 Dec 2026 · Device details.** Keep all four (owner).
- **18 Dec 2026 · Open ceilings by default.** New plans start open (owner); existing plans untouched. With the coder.
- **18 Dec 2026 · Walls of an open room in 3D.** Rise to the soffit (owner). With the coder.
- **18 Dec 2026 · Riser top.** Ends at the soffit (owner).
- **18 Dec 2026 · False ceiling details.** Keep all four (owner): starts at the floor's ceiling height; limits 1,000 mm to the soffit; Remove means open, with Use the floor's ceiling separate; the schedule lists only rooms with their own false ceiling.
- **18 Dec 2026 · Where services sit.** Owner: "most buildings now are designed with open ceilings, so always measured down from slab soffit, have a function to add false ceiling and to be able to push and pull where required." So: the slab soffit is the datum for every service level; a false ceiling is an optional thing the user adds to a room and raises or lowers with Push/Pull; services stay under the soffit and sit in the void when a false ceiling is added. With the coder.
- **18 Dec 2026 · Services starting bands and gaps.** Keep as drawing defaults (owner).
- **18 Dec 2026 · Risers.** Keep all three as built (owner): stops at the top of its top floor, delete removes it on every floor, section with a diagonal on plan.
- **18 Dec 2026 · Services: a line with bends.** One run per straight piece (owner). Saved multi-point service runs convert on load; legacy trunking is left as it is. With the coder.
- **18 Dec 2026 · Services tool after a run.** Stay on until Esc or another tool (owner). With the coder.
- **18 Dec 2026 · Services starting sizes, colours and codes.** Keep (owner).
- **18 Dec 2026 · Old trunking.** Keep both looks (owner): saved trunking is unchanged.
- **18 Dec 2026 · The whole-building goal.** Owner's answers: (a) codes: Singapore only; (b) AI spend: keep the US$10 Monday cap and go slower; (c) the owner approves all engineering rules; (d) stage 1 (schematic) is done when one prompt gives floor plans, sections and a 3D model, a services concept per discipline (plant, risers, main routes), area and room schedules, a design report citing the rules used, and a cost estimate, each exported; stage 2 (detailed) is done when the app gives coordinated services layouts on every floor with sizes, a clash report at zero, equipment and material schedules, a bill of quantities, and drawing sheets per discipline.
- **18 Dec 2026 · Resizing a fitted conference room.** Keep all three as built (owner): the back bench follows its wall; the resize stops at the furniture with a message; the kit stays centred.
- **17 Dec 2026 · Auto arrangement.** Keep (owner): a fit-out on Auto gives the U to any room where it seats 24 or more, bench included.
- **17 Dec 2026 · Screens in a U.** Owner: "Let the user choose displays". The Screen choice applies to a U as well: three wall displays in place of three projector screens. Projector screens stay the default and the presets keep them. Given to the coder.
- **17 Dec 2026 · Refit after a door is added by hand.** Keep the screens where they were (owner), unless that wall now has the door where the screens go. Given to the coder.
- **17 Dec 2026 · Red dot fix live?** No, main only (owner). It waits for the next release.
- **17 Dec 2026 · Door position in the conference room presets.** Owner: "don't make a door - let the user choose where they want the door to be at by adding a door manually. ensure backbenches can be moved etc". The presets place no door; the back bench runs the whole back wall; benches and the rest of the kit must stay movable and editable; a refit reads a door added by hand and keeps clear of it. Given to the coder building the presets.
- **17 Dec 2026 · Projector screen sizing for the 60 to 100 sqm conference rooms.** Approved as drafted (owner): image height = farthest viewer (the back bench) / 6; three 16:10 screens on the long wall the U faces, 80 inch for 60 and 70 sqm, 90 inch for 80 sqm, 100 inch for 90 and 100 sqm; image bottom 1200 mm above the floor. Drafted from public sources (AVIXA's DISCAS calculator pages, Draper, Epson); the paid AVIXA standard was not read. To be marked so in the docs.
- **17 Dec 2026 · Nearest seat to the screens.** Keep 1.5 image heights (owner). A third-party rule of thumb, not AVIXA.
- **17 Dec 2026 · The seven conference room layouts.** Build as drawn (owner): 26 sqm for 12 and 40 sqm for 16 with one table; 60, 70, 80, 90, 100 sqm with a U whose mouth faces the long wall, three projector screens on it, the chairman at the middle of the base, a back bench counted in the headcount (targets 24, 28, 32, 36, 40).
- **17 Dec 2026 · AI tutorial chapter.** Owner: last chapter, the eleventh; "stop them at step 1 until they connect" (no sample path); two real AI builds per learner are acceptable ("Do it for me" uses a stored answer).
- **17 Dec 2026 · Room booking panel?** Outside by the door (owner): on the corridor face of the wall beside the door.
- **17 Dec 2026 · Fitting out a room a second time?** Replace, with a warning first that moved or edited pieces will be reset (owner).
- **17 Dec 2026 · Seats field?** Show "Auto" instead of 0 (owner).
- **16 Dec 2026 · Carpentry default sizes and finishes?** Keep as editable defaults (owner).
- **16 Dec 2026 · Should the padlock also lock carpentry runs?** Leave as furniture (owner): runs stay movable when rooms are locked.
- **16 Dec 2026 · A carpentry line with corners?** One run per straight piece (owner).
- **16 Dec 2026 · Save file format 7 to 8 for mounting?** Keep format 8 (owner). Older builds warn on plans saved from the new version.
- **16 Dec 2026 · Default mounting heights and sizes of the AV items?** Keep as editable defaults (owner).
- **16 Dec 2026 · Where the new items sit in the library?** Owner: "AV items under electrical - sub category Audio Visual". The 20 AV items move from IT to Electrical, group "Audio visual"; acoustic panels, raft, whiteboards and lectern stay under Architecture. Given to the stage 2 coder.
- **16 Dec 2026 · Four behaviour changes that came with mounting?** Keep all four (owner): wall fan coil units snap under Move and paste; a raised item does not clash with one wholly beneath it; items 2 m up do not block Walk; a Mount column in the schedule CSV.
- **16 Dec 2026 · Feedback button on narrower screens?** Owner: "feedback button should be open on all platforms." Done: always in the top bar, on phones beside Save (a tap opens the form), on iPads and laptops with the bar's buttons a little closer; it no longer steps aside into the menu.
- **16 Dec 2026 · The book's quick checks on GitHub?** Longer wait and one retry (owner): on GitHub the book's checks get twice the click wait and time (`SB_BOOK_SLOW=2`), and the book job runs once more if it fails.
- **16 Dec 2026 · Monday API spend?** Owner: "cap API credits to $10". The Monday task stops real AI builds before US$10 and reports the total.
- **16 Dec 2026 · Other nights?** Keep (owner): about 90 minutes, no AI calls.
- **16 Dec 2026 · Fin spacing minimum?** Keep as a drawing rule (owner): the stored value stays as typed.
- **16 Dec 2026 · Basements and the setback?** Inside the setback too (owner): basements are held to the same line as the rest of the building. Check `s-site-ai` covers B1.
- **16 Dec 2026 · Road buffer from ARC-33/34 in the site dialog?** Add as a follow-up (owner): the user picks the road category and the side; the buffer comes from ARC-33/34 only. In BACKLOG.md.
- **16 Dec 2026 · Site plot where it differs from SketchUp?** Keep (owner).
- **16 Dec 2026 · When the AI agents are trained?** Owner: "only train and run the design and layout agents every monday night. my credits reset on tuesday morning, so it doesn't matter if you use all my credits." Done: a Monday task at 21:17 Singapore time runs the design and layout training until about 07:00 Tuesday or until limits stop it; the other nightly runs (not Tuesday) make no AI calls.
- **15 Dec 2026 · Photos from the open web?** Allowed as a fallback (owner): on the server, only when Wikipedia and Commons find nothing; up to 5 pages, up to 4 photos, not stored, each named with its source link.
- **14 Dec 2026 · Where the book's heavy tests run?** Split (owner): the quick book checks stay in the GitHub gate; the heavy interaction checks (orbit, zoom, tassel, open and hand-over, framing, idle, quality, close and relock) run locally before every merge, on one core with painted textures forced, with the result posted on the pull request.
- **13 Dec 2026 · The table lamp: an exact copy of a designer lamp, or an original in its spirit?** I flagged that the reference is a real designer product whose shape may be protected by registered design rights, and recommended an original in the same spirit. Owner: build the exact same lamp. Done that way, with no brand or product name anywhere on the site.
- **13 Dec 2026 · The book's cover?** Cognac tan leather (owner: "the unique colour and texture hits the right spot"), with a shiny brass latch; the drawing debossed, the title in gold, and the credit, version and release date kept subtly on the cover. Table, tassel and light to match the generated blue-leather reference picture.
- **13 Dec 2026 · Which book goes into the new scene?** The blue architect's folio (owner, 13 Dec).
- **12 Dec 2026 · The endpaper grid and the hatches on the book?** Leave them out everywhere, as reviewed.
- **12 Dec 2026 · The book's fonts: Google Fonts or our own site?** Our own site: the four families' Latin woff2 files (about 150 KB, SIL Open Font Licence) in `deploy/fonts/`, cached a year, loaded only when the book shows; nothing is asked of Google.
- **12 Dec 2026 · The book's soft focus on the far table and the brass and lamp glow: keep them?** Keep both as they are.
- **12 Dec 2026 · Should the book landing show on every visit?** Every visit, unless the person ticks "Open StoreyBook straight away next time".
- **12 Dec 2026 · What goes inside the book on the real site?** The real app, loading inside the book; the book must not slow the app's start, and the first page keeps its 128 KB budget.
- **12 Dec 2026 · Which book design?** The architect's folio for the book, with the green version's brass clasp and its table, lamp and background. A combined version is being made.
- **12 Dec 2026 · App script size cap?** Raise it to 1,280 KB (it stood at 1,017 of 1,024).
- **12 Dec 2026 · Daily request limit on preview sites?** 300 quick requests a day per address on preview sites only; the live site stays at 50.
- **12 Dec 2026 · How should the specialists' rules ship?** Separate files, one per discipline, fetched on first use.
- **12 Dec 2026 · Should the ground-floor walkway run on chosen sides only?** "Choices of sides": front, back, left, right in the Floors panel and for the AI. New buildings default to the front; plans saved before the change keep every side.
- **12 Dec 2026 · Which discipline gets the first in-app specialist?** "Do all disciplines": all five specialists are built together (architecture, electrical and security, mechanical, C&S, QS), on preview sites only, each scored before it is offered on the live site.
- **11 Dec 2026 · Tie Opus strictly to reference builds?** Add the guard: the service allows Opus only when the request carries the app's reference-build instructions; otherwise Sonnet.
- **11 Dec 2026 · How long should the AI service keep its cached instructions?** Keep 5 minutes. Revisit when real usage shows how far apart builds come.
- **11 Dec 2026 · Opus for building?** Opus is the default for reference builds (buildings modelled on a real one); everything else stays on Sonnet. About US$0.34 a build against US$0.12.
- **11 Dec 2026 · How should rooms be identified for URA GFA?** Ask the discipline owner. Until the QS owner decides, rooms are left out of GFA by name (void, car park, M&E), and the cost note says which.
- **11 Dec 2026 · Bring the parallel-coding work forward?** Yes: "this seems like the biggest change today, let's go with it." The split of app.js is done first; the single HTML file that ships is unchanged.
- **11 Dec 2026 · Approve the discipline rules?** Approve all 272 read-at-source rules for now, with the option to change later; make the documentation legible for a discipline owner to read and edit.
- **11 Dec 2026 · Area for cost?** Relabel the current measure as construction floor area and add a true URA GFA basis (mid-wall, URA's exclusions). No GST line.
- **11 Dec 2026 · Opus for building?** Turn on prompt caching first, re-measure both models, then decide. Opus stays on preview sites only.
- **11 Dec 2026 · Add Opus for building in the app?** Measure cost per build first, then decide. Opus stays on preview sites only meanwhile.
- **11 Dec 2026 · Which model builds in the app?** Score first, then decide: add Opus on the preview only, run the suite on Sonnet and on Opus, bring the score difference and the cost per build.
- **11 Dec 2026 · Reference photos in the repository?** Yes, with attribution (`test/tools/refs/photos/ATTRIBUTION.md`).
- **11 Dec 2026 · What counts as close enough?** A street-view match: massing, proportions, cladding, colour, window pattern, roof; signage, ornament and custom features excluded. Target: judged score 80 or more.
- **11 Dec 2026 · Photo lookup in the browser or on the server?** Keep it in the user's browser.
- **11 Dec 2026 · Documents for the discipline specialists?** Draft all five disciplines in parallel from cited public sources, for the owner's approval; the owner's own documents replace or correct the drafts as they arrive.

- **11 Dec 2026 · Photo lookup on by default?** Yes.
- **11 Dec 2026 · Discipline agents write code?** No: specs, library data and review. Implementers code.
- **11 Dec 2026 · Merge to main without asking?** Yes, on a green gate. Release stays with the owner.
- **11 Dec 2026 · Decisions while the owner is away?** Queue and carry on. Extended the same day: also when the owner is present.
- **11 Dec 2026 · Unattended cadence?** Nightly.
