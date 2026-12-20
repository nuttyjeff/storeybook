# Decisions waiting for the owner

Newest first. Each entry: the question, the options, my recommendation, and what I did meanwhile. The owner answers in the conversation or by editing this file; answered entries move to the bottom.

## Open

- **20 Dec 2026 · One services zone: three small defaults (built, reversible).**
  - What it is: the new "Levels: One zone" setting in the Services tool's Details draws every service at the same height and makes a U-bend where two cross.
  - (a) Offset as you draw: in One zone, finishing a run offsets its crossings at once (one Undo takes it back; a toast says what moved). Other options: a tick box "Offset crossings as I draw", or only the Checks button "Offset all crossings on this floor". Recommended: keep automatic, since that is the point of the zone.
  - (b) Zone height: the top of every new run 30 mm below the slab (the duct band's height today). Other option: a value you type per plan. Recommended: keep 30 now; it is a drawing default.
  - (c) Tight tees: where a U-bend must sit next to a tee, the 150 mm side gap is shared out down to 0 rather than refused (refusing blocked the case from the demo). Recommended: keep.
  - Cost or risk: none; all can be changed later. Meanwhile: built as recommended.
- **20 Dec 2026 · Where the new sanitary fittings sit in the Library, and their sizes.** What: the Library had a sink unit but no WC, basin or urinal, so the toilets in the demo office could not be fitted out. I added three ordinary items: WC (water closet) 400 x 700, standing on the floor; wash basin 600 x 450, on a wall with its underside 650 above the floor; urinal 400 x 350, on a wall at 400. Where it shows: Library, Architecture, a new group Sanitary (the sink unit stays under Pantry, as before). They count in the schedule like any item, and a domestic water pipe or drain that ends on one is shown as connected to it. Why it is a question: (1) which discipline they belong under and (2) the sizes. Options for (1): Architecture (as built: fittings are placed on the architect's layout and in their schedule; the plumbing is drawn to them) or Mechanical (beside the pipes). Options for (2): keep these as drawing sizes (chosen to look right next to the sink unit and the pantry items; not a product, not from any code), or give me the sizes your office uses. Either can be changed later without breaking saved plans. Recommendation: Architecture, keep the sizes until a project needs others. Meanwhile: built as recommended.
- **20 Dec 2026 · Riser labels in a crowded shaft.** What: in a services shaft with several risers the labels ran into one string ("CHW ris SPM ris DW riser..."). Where: the plan, beside each riser. Options: (a) as built: when labels would touch, the risers' names are listed one under another to the right of the shaft, each with a thin leader line to its riser; (b) show only the code ("CHW") beside each riser and the full name in Details. (a) keeps every name readable at any zoom but draws leader lines across the shaft; (b) is tidier but the codes can still touch when risers are 100 to 200 mm apart. Can be changed later. Recommendation: (a). Meanwhile: (a).
- **20 Dec 2026 · How see-through the service runs are.** What: ducts, pipes and trays were drawn solid on the plan and hid the desks and tables under them. Where: the plan and Plan as PNG image. As built: each run's fill is drawn at 60 percent with its outline solid, so the furniture shows through; a pipe thinner than 4 pixels on screen stays solid (at 60 percent it would almost vanish); devices, labels and the legend are solid. Options: 60 percent (as built), lighter (50) or heavier (70), or a setting to switch between solid and see-through. Can be changed later. Recommendation: 60 percent, no setting until someone asks. Meanwhile: 60.
- **20 Dec 2026 · What "Make this floor unique" does on the new notice.** What: typical floors share one layout (walls, doors, rooms); a change on one changes all of them, and nothing said so while drawing. Now the first change to the shared layout on a floor shows a line at the bottom of the plan: "L1 shares its layout: walls, doors and rooms you change here change on L2, L3 too", with Make this floor unique and Keep shared. Once per floor per session. The question is what Make this floor unique does with the change just made. Options: (a) as built: this floor gets its own copy of the layout with the change in it, and the other floors go back to the layout they had before it, so the change stays on this floor only; (b) as the Floors panel's own Unique button does: this floor gets its own copy, and the change stays on the other floors too. (a) matches what a person pressing the button after drawing almost certainly wants; (b) is the same as the existing button. Undo takes either back. Recommendation: (a). Meanwhile: (a).
- **20 Dec 2026 · Open ends: what counts as connected.** What: the new Checks row "Open ends · services" lists every run end that touches nothing. Where: Checks tab, under Clashes · services; Details of a run says what each end connects to; plant and fittings list their runs; the schedule has "Plant and fittings" with a connection count. As built, an end is connected when, on plan, it touches another piece of its system (end to end, or ending on it as a tee), its riser, a device of its system, plant that serves it (air handling unit: supply, return, chilled water; pump set: sprinkler main, domestic water, chilled water; tank: sprinkler main, domestic water; switchboard and distribution board: cable tray and trunking), a sanitary fitting (water and drainage) or a floor trap (drainage), or for a drain, a fitting or trap on the floor above it. Levels are not compared. Things to know: exhaust air has no plant in the Library yet (no exhaust fan), so an exhaust duct that ends at the outside wall is listed; and a duct main that ends just past its last branch is listed too, which is right for design completeness but may read as noise. Options: keep as built; add an "End cap" or "To outside" marker a person can put on an end to say it is meant; or leave mains' ends out. Can be changed later. Recommendation: keep as built now and add an end marker with the exhaust fan when the agents draw services (goal step G3). Meanwhile: as built.

## Answered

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
