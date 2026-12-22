# Decisions waiting for the owner

Newest first. Each entry: the question, the options, my recommendation, and what I did meanwhile. The owner answers in the conversation or by editing this file; answered entries move to the bottom.

## Open

- **22 Dec 2026 · Services in 3D: real finishes or system colours when a plan opens.**
  What it is: in the 3D and Walk views, ducts, pipes and trays can be drawn as they look on site (galvanised ducts, deep red sprinkler pipes, open cable trays with cables), or each in its system's colour as on the plan (supply air teal, sprinkler pink, tray orange).
  Where: Tags, open Services, last row "Real finishes (3D)". One click changes it, and each person's choice is remembered in their browser.
  Why it came up: you asked for services "like the real thing". Real ducts are all grey, so supply, return and exhaust air are harder to tell apart, and the 3D no longer matches the plan's legend.
  Options: (A) real finishes to start with: it looks like the ceiling in your photo, and you switch to colours when coordinating. (B) system colours to start with: easier to tell systems apart, and you switch to real finishes for a picture.
  Cost or risk: none either way; it can be changed at any time and no plan is altered. Clashing pieces glow bright red in both.
  Recommendation: A, because it is what you asked for and the colours are one click away. Built as A meanwhile.

### A. Engineering figures only you or your engineers can give

One page of figures from your mechanical, fire, structural and electrical engineers would answer A1 to A6.

- **22 Dec 2026 · A1. How far apart sprinkler heads go. (The most important one.)**
  What it is: when StoreyBook lays out sprinklers it needs the greatest distance between heads, and from walls. Where: Services tool, Lay out from the plan.
  Why it came up: the Singapore standard with the figures (SS CP 52) is sold, not public. The Fire Code sends the reader to it and gives no spacing. We do not make up fire figures.
  Meanwhile: the user types the spacing. It starts at 3,000 mm and is labelled "starting value, not a rule".
  Options: (A) your fire engineer gives the figures for an office, with the clause numbers. (B) buy SS CP 52 and I draft the rules from it for you to approve. (C) leave it typed.
  Cost and risk: A is free. B costs the price of the standard, which I have not checked. With C, a user may take 3,000 for a rule. All can be changed later.
  Recommendation: A, then B if no one has the clauses. It decides how many heads and pipes every building gets, and it is about life safety.
- **22 Dec 2026 · A2. How much air each room needs, and how fast it may move in a duct.**
  What it is: the figures that size every duct. Where: the same window. Why: they are in SS 553, which is sold.
  Meanwhile: empty until typed, and ducts keep a drawing size. Options: (A) house figures from your mechanical engineer. (B) buy SS 553. (C) leave it typed.
  Without them, duct sizes on a drawing are for show, not worked out. Can be changed later. Recommendation: A.
- **22 Dec 2026 · A3. Floor loads.**
  What it is: how much weight each floor is designed for (office, store, plant room). Why: rule CNS-04 names SS EN 1991-1-1 and says not to quote values until you supply them from its National Annex, which is sold.
  Meanwhile: loads are not checked, and the review says so. Options: (A) your structural engineer supplies them. (B) leave them out.
  Without them StoreyBook can place beams and columns but cannot say whether they are big enough. Recommendation: A.
- **22 Dec 2026 · A4. Starting sizes for columns and beams.**
  What it is: the frame starts at 8,400 mm between columns, 9,000 at most, columns 600 square, beams 300 wide and 400 deep. Where: Structure, Column grid. All are settings.
  Why: they are the coder's starting values, not from a rule. They decide how every new building looks and how much ceiling space is left for services.
  Options: (A) keep. (B) your engineer's usual figures. Free, and can be changed at any time. Recommendation: keep now, B when the engineer replies.
- **22 Dec 2026 · A5. Outlets for each desk, and electrical loads.**
  What it is: how many power and data points a desk gets (starts at 1 and 1), and how much power to allow for them (blank). Where: Services tool, Electrical layout.
  Why: I found no public Singapore figure. The loads decide whether a building needs a substation room (280 kVA) or a licence (45 kVA).
  Options: (A) house figures from you and your electrical engineer. (B) keep 1 and 1, and blank loads. Free, and can be changed. Recommendation: A.
- **22 Dec 2026 · A6. Light level.**
  What it is: how bright each room must be. Why: SS 531 is sold and has not been read. Meanwhile lights are spaced 2,400 mm apart and the app says the level is not checked; a user can type a level.
  Options: (A) an engineer gives house figures. (B) buy SS 531 (price not checked). (C) leave it. Recommendation: A or B, whichever is quicker.
- **22 Dec 2026 · A7. Planner figures.**
  What it is: when a brief gives only people and area, the planner assumes 1 lift for every 250 people, 0.4 m² of toilet a person and 1 meeting room for every 30 people. Where: Design from a brief.
  Why: these are starting guesses, labelled so, not rules. Options: (A) keep. (B) give your house figures. Free, and can be changed. Recommendation: keep, unless DSTA has a space standard you can share.
- **22 Dec 2026 · A8. A brief that does not mention sprinklers.**
  What it is: escape distances may be longer in a building with sprinklers. If the brief is silent, the planner assumes there are none and uses the shorter distances.
  Options: (A) assume none. (B) assume sprinklers. (C) ask every time. A is the cautious one: it may add a stair, never leave one out. Can be changed. Recommendation: A.

### B. Rules read at a public source, ready for a yes or no

- **22 Dec 2026 · B1. Three plumbing rules from PUB.** Text and links: `docs/proposals/mech.md`, P-MECH-2, 3 and 4.
  What they say: toilets on the lowest storeys get a second drain stack; drains never get smaller toward the stack and join on a slant; a kitchen sink's floor trap does not share a stack with toilets.
  Source: PUB Code of Practice on Sewerage and Sanitary Works, March 2025, clause 4.3.3. What changes: the drainage layout draws these and the review checks them.
  Risk: more pipes to fit in tight risers. Can be undone. Recommendation: approve all three.
- **22 Dec 2026 · B2. How a tall building gets its water.** P-MECH-1, from PUB's 2022 handbook.
  What it says: up to 25 m above sea level the mains can feed it; up to 37 m, a roof tank; above that, a low tank with pumps and a high tank.
  What changes: the app would ask for tank and pump rooms. It needs one new thing from the user: the height of the site above sea level.
  Recommendation: approve, and I add that question.
- **22 Dec 2026 · B3. Gaps round telecommunication cables.** Text: `docs/proposals/review.md`, REV-P1 to P4, from IMDA's issued 2018 guidelines.
  What they say: keep data cables 50 mm from power cables under 400 V (more above that), leave space above and below their tray, and keep them on the lowest tray of a stack.
  What changes: StoreyBook would draw a separate tray, or a divided one, for data. Today power and data share one. Risk: ceilings get tighter.
  Two points in the text are unclear (what "ceiling/beam" means, and what applies at exactly 400 V), so ask a telecommunication engineer.
  Recommendation: approve the separation (P4) and the stack order (P3) now; hold P1 and P2 for the engineer.
- **22 Dec 2026 · B4. Gaps between ducts, water pipes and sprinkler pipes.**
  What it is: room for insulation and for a hand to reach in. No public Singapore source gives a figure. The check is built and switched off.
  Options: (A) your engineers' usual gaps. (B) leave it off. Recommendation: A, on the same page as A1 to A6.

### C. How the app behaves

- **22 Dec 2026 · C1. Which service moves when two clash.** Today's order: smaller ones dip, drains never do. Options: keep, or give a different order. Changing it re-routes every new layout; old plans stay. Recommendation: keep.
- **22 Dec 2026 · C2. Spending limit for one run of the AI design team.** It pauses and asks at US$4. Lower stops more often on tall buildings; higher risks a surprise. Any user can change it for a run. Recommendation: keep US$4 until Monday shows what a run costs.
- **22 Dec 2026 · C3. The design team opens on "No AI".** Without AI it costs nothing, takes seconds and has been tested. The AI agents are untested until Monday 28 Dec. Recommendation: keep "No AI" first until the AI scores better.
- **22 Dec 2026 · C4. How the design team is marked.** Out of 100: must-fix issues 25, services reaching every room 25, brief met 20, clashes 15, the rest 15. My choice, for our tests only; users never see it. Recommendation: keep.
- **22 Dec 2026 · C5. A second AI request to correct a cost figure.** If a cost answer uses a figure that was not in its sources, the app asks the AI once more to fix it. It costs one more request, only when that happens. The other option is to show a warning. Recommendation: keep the second request.
- **22 Dec 2026 · C6. Bringing old cost rates up to date.** Published rates can be a year or more old. BCA publishes a price index that can adjust them. Options: (A) adjust and say so beside the figure. (B) show the old rate with its date. Risk of A: an index is an average. Recommendation: A, with both figures shown.
- **22 Dec 2026 · C7. The AHU room.** On large floors the planner's room is too small for the air handling unit (2,400 by 1,200 mm), so it goes in the M&E room. Options: (A) make the room bigger, which takes a little floor area. (B) leave it. Can be changed. Recommendation: A.
- **22 Dec 2026 · C8. When the shared AI's daily count is used up.** The app counts AI requests to protect your spending. Cloudflare's free plan allows 1,000 saves a day. Before, the AI carried on uncounted after that; now it stops until 8 am. Options: (A) stop. (B) carry on uncounted. (C) pay for more. Recommendation: A, and C only if people hit it.
- **22 Dec 2026 · C9. A setting in Cloudflare that says which site is live.** `SB_DEPLOYMENT`: `live` for Production, `preview` for Preview. Without it, a live release opened at its long technical address could be taken for the preview. Free, and can be undone. I have not touched Cloudflare. Recommendation: set it; I can give you the steps.
- **22 Dec 2026 · C10. Very large files.** The app asks before opening a plan of over 60,000 pieces and refuses over 1,000,000. Our biggest test tower has about 11,000. Lower protects weak phones; higher risks a frozen page. Recommendation: keep.
- **22 Dec 2026 · C11. "See an example" without the passcode.** A visitor could open a finished sample building without the passcode. No AI is used, so it costs nothing. Risk: people outside your group can look round the app. Recommendation: yes, since the film sends new people there.
- **22 Dec 2026 · C12. Fold the AI window away after Accept.** On a phone it covers the plan you just accepted. One tap brings it back. Recommendation: yes on phones, no on computers.
- **22 Dec 2026 · C13. Doors to the outside on upper floors.** The planner puts one only where there is a balcony or roof to step on. Recommendation: keep; the other choice is a door into the air.
- **22 Dec 2026 · C14. Drains over the pantry below.** What it is: when every floor has its pantry in the same place, each sink drains through the floor and its pipe hangs over the pantry underneath. Rule SVC-D21 keeps such pipes away from food areas, so the design review lists it as "must fix" on each floor (six in the eight-storey test office, three in the five-storey one). No other pipe route avoids it. Where: Details, Review tab. Options: (A) keep it as must-fix: a qualified person looks at every one, but these buildings never end with a clear review. (B) show it as "should fix" when the sink is directly above: reviews can end clear, but a real hygiene point is easier to miss, and it softens a rule you approved. (C) have the planner put a store or corridor below the sink: removes the cause, but floors are less alike and it needs more work. Can be changed later. Recommendation: A now, C as later work. Built as A meanwhile.
- **22 Dec 2026 · C15. Should the sample office show its building services?** What it is: the new sample floor (More, Load sample; also in the film) has furniture, doors, toilets and lifts, but almost no lights, ducts or pipes. The design review therefore lists seven "should fix" items on it. Options: (A) leave it clean: easier to read, better in the film. (B) add the services: shows more of the app, but clutters the plan. (C) A, plus a second sample with services later. No cost; can be changed. Recommendation: C. Built as A meanwhile.
- **22 Dec 2026 · C16. The State Crest on the CMPB building in the film.** What it is: the real building carries the Singapore State Crest on its front wall. Ours is plain, because commercial use of the crest needs approval (National Heritage Board). Options: (A) keep the wall plain: no approval needed, but people who know the building will notice. (B) you ask for approval, and the crest goes in only if it is given. Recommendation: A for now; it can be added later. Built as A meanwhile.
- **22 Dec 2026 · C17. Which map for "Draw the plot on a map".** What it is: a person draws a plot on a real map and builds inside it. The map picture has to come from a map service. Where: Underlay tab, "Draw the plot on a map". Options: (A) OpenStreetMap: free, no key, allows this use with its credit shown; drawn by volunteers, so it can be a few metres out; no aerial photos; its shared servers are not promised for heavy use. (B) OneMap, Singapore's official map: more authoritative here; you would have to register for it. (C) Google Maps: aerial photos, but needs a paid key, and its terms restrict making content from its maps. Can be changed later: plans keep only the place, not the map. Recommendation: A now and for the film; register for OneMap as the next step. Built as A.
- **22 Dec 2026 · C18. Photos of Connexis for marking the AI.** What it is: our AI tests measure each test building, then have the picture judged against real photos. Connexis has no photos in the test yet, so only its sizes are checked. Options: (A) add two Wikimedia photos with credit, after checking each licence: likeness gets a mark, for one more AI request in each Monday run. (B) leave it measured only. Users never see it, and it can be undone. Recommendation: A if the licences allow. None added meanwhile.

### D. Drawings

- **22 Dec 2026 · D1. Drawing numbers.** Sheets are numbered A-101 (architecture), S- (structure), M-, E-, P-. Does your office use another system? Changing it later renumbers new sets only. Recommendation: keep unless DSTA has a standard.
- **22 Dec 2026 · D2. The notice on every drawing.** Each sheet says it is advisory and must be checked by a qualified person. Options: keep on every sheet, or only on the cover. Recommendation: every sheet, because sheets get separated.
- **22 Dec 2026 · D3. Services on schematic drawings.** One combined services plan for each floor at stage 1, then one for each service at stage 2. The other choice is separate plans at both, with about three times the sheets. Recommendation: keep.
- **22 Dec 2026 · D4. Layers in the AutoCAD (DXF) file.** One set of layers for each discipline, so a consultant can switch the others off. I have not opened the file in AutoCAD. Recommendation: keep; if your office has a layer standard, send it.

## Answered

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
