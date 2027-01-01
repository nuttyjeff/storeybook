# Nightly digest

Newest first. One entry per unattended run.

## 1 Jan 2027, afternoon (Singapore), round eight of the bug hunt joined and tested

**In one line:** 62 more faults found in areas little tested before, 12 of them serious; the fixes are joined on the work branch. Not merged to main, not live. The owner asked to wrap up today.

- Bug list for the owner: 385 faults, 353 fixed, 15 partly, 17 left with the reason. Most of this round's faults are old and are in the live 6.1.0 too.
- Full test on 5b3c455 on this machine. Its two-hour limit stopped it in the last of 18 groups, the opening scene, which was then run by itself: 57 of 57 pass.
- It found no new fault in the app. Four failures were the tests' own and are corrected: the dialog check did not read a name given by the window's title; the stored copy of StoreyBook.md lacked the new ramp; two design team checks never chose Claude, and nothing is sent to an AI that was not chosen any more; the wall check clicked as fast as a double click. The rules group (66 of 66) and the checks concerned (23 of 23) pass after that. Only tests and that stored copy changed after 5b3c455, not the app.
- Two known failures stay: the speed check on 40 floors (11 to 12 seconds on this machine, limit 9; 6.1.0 is over it too), and the reference picture of Walk, which waits for the owner's OK.
- Left for later, with the not-covered list for a next round: `BACKLOG.md`.
- GitHub did not test it. Its gate is needed before a merge to main.
- Tokens of the day until about 16:05: 256 million read again, 34.8 million new, 1.8 million written, 1,703 steps.
- No real AI service was called and nothing was spent. Decisions open: 0.

## 1 Jan 2027, night (Singapore), all fixes for 6.1.1 joined and tested

**In one line:** the fixes of rounds six and seven and the privacy fix are joined on the work branch. Not merged to main, not live.

- Round seven: 16 more faults, 15 fixed, 1 partly. Three serious ones had been made by our own fixes.
- Privacy: with Built in or Ollama chosen, no window, reload or half-looked-at card sends words to another AI. A second reader found five faults in the first version of that fix; they are fixed too.
- Bug list for the owner: 293 faults, 268 fixed, 10 partly, 15 left with the reason.
- Full test on af503b8 on this machine found three more faults, all made by our fixes: the Checks list crashed when a second room had a rank in its name, a number box on a phone kept the old figure after Tab, and the main script was 20 KB over its limit. All fixed in 6aa086b, read by a second reader; the groups concerned run again: build 1027/1027, small checks of the phone 148/148, misc 191/191, the matrix group that failed 221/221, SketchUp group 689/689, the opening scene 57/57, and 388 of 390 in the fourth smoke group. The two: the known speed check on 40 floors, and `s-status-fit`, which failed only because the check moves the clock three hours on and that crossed New Year in UTC, so the app rightly showed the year; with the clock set to Singapore time it passes. The other groups of the full test were not run again after 6aa086b
- The speed check on 40 floors is over its limit, the same as 6.1.0 when both are run side by side (10.4 to 10.8 against 10.7). The reference picture of Walk still waits for the owner's OK.
- GitHub did not test it. From 1 January its gate is needed for a merge to main.
- No real AI service was called and nothing was spent. Decisions open: 0.

## 31 Dec 2026, evening (Singapore), the bug hunt goes on

**In one line:** 6.1.1 has no release date (the owner, 31 Dec); 70 more faults found since the afternoon, 15 of them fixed. Nothing merged since PR 119.

- Test of the preview: 17 faults. 15 fixed, 2 partly, joined on the work branch. Second readers found that some fixes broke other wordings; those are corrected.
- Sixth round, in six areas little tested before: 53 faults confirmed by a second tester, 5 of them serious. Four coders are fixing them. No saved plan was damaged or wiped.
- The quick suites pass on the joined version. The full test has not run on it, and GitHub did not test it.
- Tokens of the day until 20:49: 368 million read again, 38.6 million new, 2.8 million written, 2,404 steps.
- No real AI service was called and nothing was spent.
- Decided by the owner: everything waits for 6.1.1, the privacy fix too (PV2); replies inside a design job of the built-in Claude count towards the day (RP1), built the same evening. Decisions open: 0.

## 31 Dec 2026, afternoon (Singapore), 6.1.1 second part on the preview

**In one line:** three more looks at 6.1.1 are mended and merged to main for the owner to try. Not live.

- Bug list for the owner: 155 faults with their fixes. 134 fixed, 7 partly, 14 left with the reason. 11 of the fixed ones were made by the mends and caught by the last look.
- Full test on fd498f1 on this machine: 16 of 18 groups whole. The speed check on 40 floors is over its limit (9.4 against 9, alone), as it was in the full tests of 6.1.0. The reference picture of Walk differs because "Exit walk" comes first in its bar now, on purpose; the new picture waits for the owner's OK.
- GitHub did not test it (owner's rule until 1 January 2027).
- No real AI service was called and nothing was spent.
- Decisions open then: 1 (RP1, answered the same day).

## 31 Dec 2026, morning (Singapore), 6.1.1 audited, mended and on the preview

**In one line:** the audit of 6.1.0 is done, its faults are mended without any new feature, and 6.1.1 is merged to main for the owner to try. Not live.

- Audit: 79 finds, 76 real. Two further looks at the mended version found 30 and 12 more, some of them made by the mends; most are mended, the rest are in BACKLOG.md under "After 6.1.1".
- Full test on this machine: 13 of 18 groups passed whole. Two checks (three groups, one check runs twice) described behaviour changed on purpose and were corrected: a deleted wall now takes its doors and windows, a full glass front bills no windows. They pass since. The opening scene's steadiness check passed 3 of 3 alone, one of them at the second try. The known speed check on 40 floors is over its limit (9.7 against 9), the same as 6.1.0 measured in turn on the same machine.
- GitHub did not test it (owner's rule until 1 January 2027).
- No real AI service was called and nothing was spent.
- Left as in 6.1.0: dining halls short of seats, columns near some doors, the hall of a large school, two duct clashes on a turned plot. A barracks on a 24 m wide plot keeps its exits about 1 m too close; Review says so.
- Decisions open: 0.

## 30 Dec 2026, evening (Singapore), release of 6.1.0

**In one line:** the owner gave the word ("live it", 30 Dec) and 6.1.0 goes to the live site.

- **Full test on 2a6a4dd, the version released:** 16 of 18 groups whole. The opening-scene orbit check failed on the busy machine and passes 3 of 3 alone. The 40-floor speed check stays just over its limit (9.4 against 9), known, in BACKLOG.
- **Changed since PR 116:** one sentence on the Connection page (it no longer says that no AI was tried).
- **Release book:** pages for 6.1.0 in `docs/release-book/`.
- **Not tested:** a real iPhone or iPad, Safari. GitHub did not test it (local tests until 1 January, as the owner chose).
- **Decisions open: 0.**

## 30 Dec 2026, afternoon (Singapore), owner in the conversation

**In one line:** 6.1.0 is on the preview and the owner has been told it can be tried; it is not live and waits for the owner's word.

- **Merged to main (not live):** PRs 112 and 113 (6.1.0 joined, and faults found on the preview), PR 114 (a condominium's way in follows the side its road is on; no "new since" words on a new condominium), PR 115 (the switch "Ask me before AI changes" at the foot of Connection, for every AI).
- **Full test on 3b0a8a1, the version on the preview:** 15 of 18 groups whole. Run again alone on a quiet machine: the phone group passes 298 of 298 and the opening-scene check 3 of 3. One stays over its limit, known: a linked AI's change on 40 floors (1.4 s for one chair, 1.3 s for all the eaves).
- **Tried on the preview:** desktop and emulated phone, and real Claude sessions (office, condominiums, barracks). Not tried: a real iPhone or iPad, Safari. GitHub did not test it.
- **Later, 15:30, PR 116:** five faults the owner found in the assistant are mended and on the preview (names in reach, who answers at the foot, the Ollama line, Chat turns to an AI as it links, a smaller card). 1,505 checks passed; tried there on desktop and emulated phone with a stand-in for Claude. The full test must run again before live.
- **Found, for after 6.1.0:** in BACKLOG.md.
- **Decisions open: 0.**

## 30 Dec 2026, 02:23 (Singapore), night run

**In one line:** nothing merged; most of 6.1.0 is now joined on a work branch, and two parts are still being finished.

- **No new features (owner, 29 Dec).** Tonight is 6.1.0 only. No AI service was called.
- **Joined:** condominiums, doors, school, riser and drainage fixes, planner speed, basement car parks, barracks, the faults found by comparing 6.0.0 and 6.1.0 step by step (44 on a desktop, 25 by touch).
- **Tested on the joined code:** the 11 node test groups that match the changes pass. Basement car parks failed once on a busy machine and passed 17 of 17 alone; the other ten were not run again after the barracks fix. Not run yet: the full test, the preview, a real Claude.
- **Office toilets (owner's report):** cubicles and sinks however the office was drawn. Built, checked by someone else, pictures sent. Still being checked: walking into a cubicle.
- **Still being checked:** AI changes without Accept, and the timeline of versions.
- **Slower than 6.0.0, known:** planning a 60-person office takes about 10 s of computer time, was about 2; a camp with a hall for 300 about 70 s, was 18.
- **Not tested by GitHub:** local tests only until 1 January, as the owner chose.
- **Decisions open: 1.** How strongly to warn when a drain passes over a comms or server room (DR1).

## 29 Dec 2026, 08:27 (Singapore), owner in the conversation

- **Merged to main (not live): PR 111, the linked AI.** Services now or later, pictures of the plan, an Accept that stays, Undo that names what it takes back, fewer steps.
- **Tested:** every group on this machine; the build layer (326) and the linked-AI group (165) again on the exact commit. GitHub did not test it. Speed counts on the owner's PC, which has not reported.
- **Tried on the preview:** an eight-storey office on desktop, a barracks on an emulated phone, a stand-in for an AI. No errors. Not tried: a real AI, a real iPhone or iPad, Safari.
- **Decided by the owner:** LF3, CP1 (car parks above ground unless a basement is asked for), AL2, AC2; doors start closed, glass doors, 10 MB limit, a speed and size study.
- **Running:** condominiums, the app in parts, round four, the new layout, doors, the study.
- **Open decisions: 0.**

## 28 Dec 2026, 02:25 (Singapore), night run

**In one line:** nothing merged tonight so far; the 24 trial buildings were judged a third time, and four jobs are running towards the next merges to the preview.

- **Finished on work branches, not on the preview yet:** eighteen further fire rules and SCDF's alarm table, people counted room by room, accessible showers and screens at toilet doors, round three of offices and military buildings, the frame of the new layout.
- **Judged (one AI judge, old and new in the same sitting, not blind; no app AI was called):** offices 47.3 to 57.8 of 100, military buildings 47 to 60. Typed in one sentence: 42 and 37. None could be issued as it stands.
- **Running:** condominiums with the new interiors (being joined for the full test); the linked AI (last step, started again after 90 minutes lost on a call that hung); the new layout (six parts); round four of the buildings.
- **Not from the backlog's top tonight:** the four jobs already fill this computer; a fifth would slow them.
- **Not tested by GitHub:** local tests only until 1 January, as the owner chose. The owner's PC has not reported since 27 December, afternoon.
- **Decisions open: 4.** The one that matters most: one lift in small, low buildings.

## 27 Dec 2026, 21:00 Singapore time (evening, owner in the conversation)

- **Merged to main (not live): PR 110, the second part of 6.1.0.** The wall between two rooms drags; exact room lists and an honest "Finished" for a linked AI; columns out of stairs; a closed fence becomes the plot.
- **Tested here:** all 13 groups. Two real faults found and mended before the merge (a water pipe through a drain; tree crowns over the boundary). Speed: large plans too slow on this overloaded machine, page load 0.40 s against a limit of 4 s but slower than last time. The owner's PC has not reported on this version. The opening scene was left out. GitHub did not test it.
- **Built on work branches:** 37 fire and one-stair rules; lifts and two rules brought up to date; toilets (being finished); gardens and pools; the inside of the homes, 20 to 56 of 100; metal, drives and changing the type of a home.
- **Judged:** 24 office and military buildings, about 24 to 49 of 100. The five consultants: refining their words brought no gain in three exams.
- **Being built:** the new layout, approved by the owner; the third round of offices and military buildings; the sixth round of the sales kits; the inside of offices and barracks.
- **No AI was run.** Next: Monday night, up to US$10.
- **Open decisions: 0.**

## 27 Dec 2026, 11:09 Singapore time (owner in the conversation)

- **Merged to main (not live): PR 109, the first part of 6.1.0.** Faults mended, options on a plot, paths and paved areas, lighter 3D for tall buildings, fire protection, detailed drawings, shorter walks to an exit.
- **Tested:** 13 groups on 21f4cd3 on the working machine. 10 passed first time; 5 failed checks in the other three passed when run again with less load. The opening scene was left out; it did not change. GitHub did not test it.
- **Tried on the preview:** an office for 600 on desktop (49 s), a barracks for 240 on an emulated phone (36 s), three options, paths, the example office, and a stand-in for an AI that linked, read, drew, worked as the Mechanical engineer and took its change back. No errors. Not tried: a real AI, a real iPhone or iPad, Safari.
- **Decided by the owner:** the new layout ships whole, after a report they vet; the assistant starts as a bar; one list of checks; one panel at a time, plus a pin.
- **Asked by the owner:** refine and score the five consultants; judge the inside of the condominiums too.
- **Open decisions: 9.** AG1 matters most.

## 27 Dec 2026, 02:25 Singapore time (night run)

- **Merged to main tonight: nothing.** The bug-hunt fixes touch saved plans, so by the owner's rule they need the full test first. They were pushed to the working branch for the owner's PC to test. No result yet.
- **Live:** 6.0.0. The owner's PC passed all 38 of its test jobs on it.
- **Reviewed:** the bug-hunt fixes. 31 further faults found by agents who did not write them; all 31 mended. Left: two windows changing one plan within the same second (7 of 60 random sessions came out wrong, 2 lost something), and an office over shops can put desks on the shop floor.
- **Four new condominium kits drawn from forms read by hand:** homes 462 of 462, 399 of 399, 566 of 596, 1,256 of 1,268. The outside still looks poor: 45, 30, 20 and 25 of 100.
- **Planned:** the five AI agents and their tools, in eight slices; the app organised again, in seven slices. The layout goes to the owner as pictures before it is built.
- **Being built, not merged:** the parts joined for 6.1.0; options on a plot, fire protection and detailed sheets; the outside of condominiums; the AI reading a sales kit; exact tools and an honest finish.
- **Blocked:** nothing. Eight sets of work share one small machine, so no new item was started.
- **No AI was run.** The scorecard is unchanged from 21 Dec: overall 80.7, cost 55 the weakest.
- **Open decisions: 5.** AG1 matters most: how a whole building arrives.

## 26 Dec 2026, 22:40 (evening, owner in the conversation)

- **Merged to main:** PR 107, the version of 5.2.0 to be released. Tried on the preview: desktop, emulated phone and a stand-in for Claude, no errors. Not tried: a real Claude, a real iPhone or iPad, Safari.
- **Tested:** 13 of 15 groups pass here, seven of them after a rerun. The two speed groups fail here on a busy machine and pass on the owner's PC. PC: 37 of 39 jobs; the opening scene fails four checks there (not explained), and an iPad layout job crashed once and passed alone.
- **Found:** 169 faults in a hunt over the whole app. Mended on `ws/next`, except those in the backlog; under review. 28 of the 30 saving and drawing cases that could be compared also fail on live 5.1.1; one, the wall thickness with two windows open, is new in 5.2.0.
- **Built, not merged:** the 3D view sends 203 pieces a frame for the condo (was 5,251), paths and paved areas, no walking off a floor's edge, quicker AI changes on tall buildings.
- **Decided by the owner:** test by what changed for main, in full before a release.
- **Blocked:** 5.2.0 waits for the owner's own Claude test, or their word to skip it. No decision is open.

## 26 Dec 2026, 16:50 Singapore time

**Merged to main (not live): PR 106, version 5.2.0.** The assistant as Chat, Consultants and Connection, five ways to connect, five AI consultants, questions first for a pasted plan, a switch for each linked AI that moves the view, and the fixes for lost work.
**How it was tested.** The gate's fifteen jobs on f2bf19f, on the working machine: 11 passed; objects-edit, tablet-views, phone-3d-data and layout had 8 failed checks while other work overloaded the machine. Those four were run again in full on the same commit with less load, and passed. GitHub did not test it.
**Tried on the preview after the merge.** Desktop: an eight-storey office for 600 in 54 s, notes, Accept, 3D, Building, kept after a reload. Emulated phone: a barracks for 240, notes, Accept, the Consultants and Connection pages. A stand-in for an AI: sign-in, seven tools, a change accepted, the view moved, the change taken back. No errors. Not tried: a real AI, real Safari, a real iPhone or iPad.
**Found and left for the next version:** "Autosaved in this browser ... ago" is cut off on laptops.
**The owner's PC ran the tests for the first time:** 7 of 37 jobs; 22 did not start (paths on Windows, corrected), 13 checks failed and are being looked into.
**Running:** a bug hunt over the whole app; parts for condominiums; options on a plot, fire protection, detailed sheets and exits; paths and speed in 3D.
**No AI was run.** The scorecard is unchanged from 21 Dec: overall 80.7, cost 55 the weakest.
**Open decisions: 0.** Release 5.2.0 waits for the owner's own test with Claude and their go.

## 26 Dec 2026, 02:25 Singapore time

**Nothing merged to main tonight, on purpose.** 5.2.0 is being joined on the working branch; it goes to the preview when its last parts are in and a full test pass is through. Live is 5.1.1.
**Joined tonight:** the assistant as Chat, Consultants and Connection with five ways to connect; the five AI consultants and their notes; buildings pasted from one's own AI drawn at once; "Copy prompt" works on an empty plan again; compare column spacings and "undo that" by talking; far-off floors and ground no longer flicker; two stairs no longer side by side in a barracks for 240; Stop and Accept right to the end of a whole design.
**Found tonight and not finished:** the saving fixes failed their second review (work could vanish with a full storage, a large plan and two windows) and are being made simpler; the last joined test passed 74 of 75, the failure being Stop while a connected AI writes the notes.
**Still to join:** pills and corners; the same building on a slow and a fast computer; the saving fixes; sizes in the brief that nobody gave; services that hang below the ceiling.
**Film:** sent to the owner, 2 min 41 s, wide. Not to be shared before 5.2.0 is live.
**No AI was run.** Monday's test of the consultants is ready: sixteen buildings, to beat 50 (the app's checks) and 65 (its fixed notes), hard stop US$4.50.
**Open decisions: 2.** CP1 matters most: a building pasted from one's own AI is drawn at once. SH1: a linked AI may move the view.

## 25 Dec 2026, 18:00 Singapore time

**Merged to main (not live): PR 105.** Eight ready-made consultants in the AI Connector, on from the start, with a question before one is switched off. "Type in your AI app" in place of the copy box. The consultants' notes on a finished design. The first Walk starts where one clicks. The tests run on Windows. All 15 test jobs passed on this machine; GitHub did not test it.
**Tried on the preview site with a stand-in for Claude, desktop and emulated phone:** link, seven tools, the C&S engineer reading and checking a finished four-storey office, switching it off, all pass.
**Decided by the owner:** the person's own AI is the main way of working; no costs from the AI for now; the Connector goes live with 5.2.0 after the assistant is put in order; stairs, setback and Monday's test as recorded.
**Next batch:** beds and lockers, no freezing, no blinking floors. **Being built:** a clearer assistant, everything by talking, corners, the film.
**Open decisions: 2** (BD1, BD2: starting figures for camps and dormitories).

## 25 Dec 2026, 14:09 SGT · PR 104 merged to main, tested here and not on GitHub

- **Merged to main (not live): PR 104.** The app asks for the setback when a building goes on a plot; stairs on open floors follow the fire rules; shops with shelving and tills; low offices start white; the outside seen from inside; Review and Schedule faults; a linked AI's building has a desk for everyone.
- **How it was tested.** The gate on the working machine, commit ab90ab3: 11 of 15 jobs passed. Two checks had to follow the batch (the library count; an item picked on top of a section line), corrected in 290e71e, which changes test files only; the built app is byte for byte the same. The failed groups were run again there and pass. `s-book-orbit-smooth`, unsteady on main too, passed on a second try.
- **Tested on main after the merge, all pass:** the whole link with a stand-in for an AI, desktop and emulated phone (120 people, 125 desks, no must-fix); a supermarket, a white office, a glass office and an office on a plot with a 5 m setback on desktop; Schedule and Review on an emulated phone. No page errors. On the phone, ending the link after Accept was not reached by the script; on desktop it passed.
- **Found on main:** the first Walk of a session, straight from the 2D plan, opens the 3D view and does not start walking (fixed, being tested). A barracks says that its beds are "counted, not drawn yet" (being built).
- **Not tested:** the view from inside on the preview itself, a real Claude account, a real phone, real Safari.
- **No AI was run.** The scorecard is unchanged from 21 Dec: overall 80.7, cost 55 the weakest.
- **Direction (owner, 25 Dec):** the AI consultants are the most important part; offices and military buildings first; for colleagues in early design. The plan is docs/consultants/PLAN.md; the first paid try is Monday 28 Dec, inside the US$10.
- **Running:** the consultants' notes and their twelve test cases, beds in barracks, no page freeze on large designs, four more Review faults, the film without the clash scene.
- **Decisions:** eight open. The one that matters most is AC4, an architect or engineer to read twelve notes.

## 25 Dec 2026, 07:16 SGT · PR 103 merged to main, tested here and not on GitHub

- **Merged to main (not live): PR 103.** X-ray (the services on every floor seen through the outside) and Play (the building assembles itself) in the Building view; starting rooms for schools, clinics, shops and laboratories; desks for everyone in small two-storey offices.
- **How it was tested.** The gate on the working machine: 14 of 15 jobs passed on commit 9c07ecc. The other failed on one picture, the Building view's bar, which gained two buttons on purpose; that reference picture was replaced and the job passed on commit 9700670. The clash suite gives 0 clashes on the old main and on this one.
- **Tested on main after the merge:** a clinic and a laboratory on an emulated phone, an office for 40 and a school for 600 on desktop, all designed and accepted. On the phone X-ray and Play pass too. The whole link with a stand-in for an AI, desktop and emulated phone. No page errors.
- **Found on main, being fixed:** on desktop the open assistant covers half of the X-ray key. A whole building asked for by a linked AI had 95 desks for 120 people: it was drawn on the floor size from before the floor was grown to fit the desks. Seen from inside, windows of other facades than glass and fins show a blank wall.
- **Not tested:** a supermarket on main, X-ray and Play to the end on desktop, the real AI, a real Claude account, a real phone, real Safari.
- **No AI was run.** The scorecard is unchanged from 21 Dec: overall 80.7, cost 55 the weakest.
- **Running:** shops, the Review and Schedule faults, the facade from inside, the setback question and stairs by the fire code, several blocks on one site, the tall film.
- **Decisions:** none open. The owner answered all eight on 25 Dec.

## 25 Dec 2026, 03:51 SGT · PR 102 merged to main, tested here and not on GitHub

- **Merged to main (not live): PR 102.** Buildings designed from a sentence get a real outside; the design is marked against the agreed brief; a building like the CMPB on a drawn plot; one call by a linked AI designs a whole building.
- **How it was tested.** Every job of the gate on the working machine, commit fe1622d: 15 of 15 passed, 7,843 checks, two of them on a second try. Two earlier runs found two faults, both fixed: the order of words in the brief, and a CMPB request answered here while an AI was still connecting.
- **Tested on main after the merge:** four buildings from a sentence (three on desktop, one on an emulated phone), each accepted and undone; the CMPB sentence on a plot and "make it 8 floors", desktop and emulated phone; the whole link with a stand-in for an AI on both. No page errors.
- **Found on main:** two-storey offices for 30, 40 and 50 people get 28, 24 and 46 desks. The brief says so on the screen. Being fixed.
- **Not tested:** the real AI, a real Claude account, a real phone, real Safari.
- **No AI was run.** The scorecard is unchanged from 21 Dec: overall 80.7, cost 55 the weakest.
- **Running:** X-ray and Play, several blocks on one site, schools and clinics, the film in high quality.
- **Decisions:** six open. The one that matters most is Z5, updating the AI Connector program for the preview site.

## 24 Dec 2026, 21:50 SGT · PR 101 merged to main, tested here and not on GitHub

- **Merged to main (not live): PR 101.** The new assistant for everyone; 13 m² a person for pure offices; L and U shapes; the small guardhouse; one phone strip for every change from a linked AI.
- **How it was tested.** Every job of the gate on the working machine, commit 3433520: 14 of 15 passed. `s-book-orbit-smooth` failed. Compared in pairs with the old main: 12 of 18 tries fail here and 8 of 16 there; with the two folders swapped, 5 of 8 each. The book's source is the same, so it did not hold the merge. GitHub did not test it.
- **Found before the merge and fixed:** "An L-shaped office" was also listed as a room by that name that did not fit.
- **Tested on main after the merge:** the whole link with a stand-in for an AI, desktop and emulated phone; an L-shaped office, a pure office and a guardhouse on desktop, an office on a phone, each accepted and undone. No page errors. Partly failed: "A guardhouse of 100 m2" in so few words is asked what it is for and gets office rooms (being fixed).
- **Not tested:** a real Claude account, a real phone, real Safari.
- **No AI was run.** The scorecard is unchanged from 21 Dec: overall 80.7, cost 55 the weakest.
- **Running:** an outside look for buildings designed from a sentence, the film's brief scene (owner's comment), several blocks on one site.
- **Decisions:** none open.

## 24 Dec 2026, 19:00 SGT · PR 100 merged to main, tested here and not on GitHub

- **Merged to main (not live): PR 100.** AI Connector (MCP) for trial, the new assistant behind a switch, questions before a design, site parts, pill look. AI works on every plan (owner). The connector's Worker is on Cloudflare, bound to the preview site only; the live site stays shut.
- **How it was tested.** Every job of the gate on the working machine, commit 7b295bd: 14 of 15 passed. `s-book-orbit-smooth` failed, then passed when run again; the old main fails it on and off with the same numbers. GitHub did not test it.
- **Found by the gate and fixed:** a pinch with Move, Rotate or Push/Pull put back what an earlier touch had selected (in 5.1.1 too).
- **Tested on main after the merge**, with a stand-in for an AI: the whole link on desktop and emulated phone. Also an office on both and a camp on desktop, questions to Accept and Undo. All pass. Found: if an AI proposes within 15 s of "Show me the steps", the page lies over Accept (fixed in the next batch).
- **Not tested:** a real Claude account, a real phone, real Safari.
- **No AI was run.** The scorecard is unchanged from 21 Dec: overall 80.7, cost 55 the weakest.
- **Next batch (ws/batch9):** new assistant as the default, 13 m² a person for pure offices, L and U shapes, the small guardhouse. **Film version 4:** rough cut with the owner.
- **Decisions:** none open.

## 24 Dec 2026, 08:00 SGT · PR 99 merged to main, tested here and not on GitHub

- **Merged to main (not live): PR 99.** Wall types (brick, block, concrete, drywall, glass); six faults from the audit; a man or a woman in Walk; "Do the part I read"; training blocks keep their rooms.
- **How it was tested.** Every job of the gate on the working machine, commit e9e19fd: 14 of 15 passed first time. `s-book-orbit-smooth` (turning the landing book) failed, then passed 2 of 3 reruns; the old main also passes 2 of 3. `p-book-lamp`, outside the gate's jobs, fails 3 of 3 here and on the old main. GitHub did not test it.
- **Tested on main after the merge.** Desktop: an office designed and accepted, a typed glass wall, wall type by right-click with Undo, "Do the part I read", a floor that is too small, the walk people. Emulated iPhone: the wall type tool, a floor that is too small, the walk people. All pass. Found: on desktop the "Third person" message covers the second line of the walking help.
- **Not tested by hand on main:** the wall schedule sheet, unsaved work on opening a file, lifts on deleting a floor, roof rooms, doors with a moved wall, wall types in DXF and IFC. Also not tested: a real phone, real Safari, the real AI.
- **No AI was run.** The scorecard is unchanged from 21 Dec: facade and massing 76, space planning 92, services 91.3, civil and structural 89, cost 55; overall 80.7.
- **AI Connector:** the owner approved a trial on the preview site. Nothing is on Cloudflare yet: a second security review is running. The account has no domain of its own, so Cloudflare's flood rule cannot be added; the limits in the code are the only guard.
- **Running:** the interview before designing, the pill look, a second round of audit faults.
- **Decisions:** none open.

## 23 Dec 2026, 22:45 SGT · PR 98 merged to main, tested here and not on GitHub

- **Merged to main (not live): PR 98.** One request designs a whole building with a report card; pins ask the assistant or the connected AI at an exact place; typed changes done whole or not at all; plant rooms, risers and a riser diagram; final drawing sheets; a readable structure plan; ease of use.
- **How it was tested.** Every job of the gate on the working machine, commit b6afe87: 14 of 15 passed. `s-book-orbit-smooth` (turning the book on the landing page) failed; rerun it passed once and failed once. It fails 2 runs in 3 on the old main too, and the book was not changed, so it did not hold the merge. GitHub did not test it.
- **Tested on main after the merge.** Desktop: a three-storey office in 12 s, Accept, Undo; a factory brief with its desks; add two meeting rooms; a request with a word that cannot be placed; a pin with Accept and Undo. Emulated iPhone: the whole building in 14 s with Accept; a pin with Accept and Undo. All pass. Found: the progress panel still says "Finished" after Undo.
- **Not tested:** a real phone, real Safari, the real AI, pins with a real AI. Drawing sheets, risers and the structure plan were not tried by hand on main; the gate covers them.
- **Building trials, strict marks:** offices 94.1 to 95.5, military 95.2 to 95.3, stores and workshops 71.0 to 98.7. Training blocks fell on the older mark, 94.1 to 92.8: the lecture theatre is now drawn and small floors lose rooms. Being worked on.
- **No AI was run.** The scorecard is unchanged from 21 Dec: overall 80.7, cost 55 the weakest.
- **Running:** the audit of the whole app, AI Connector, the pill look and a new assistant, walk people (a man and a woman), wall types, training blocks, the "Do the part I read" button.
- **Decisions:** none open. W1 answered: the button.

## 23 Dec 2026, 15:00 SGT · PR 97 merged to main, tested here and not on GitHub

- **Merged to main (not live): PR 97.** Changing a design by typing, the "Built in" free designer, stage 1 and stage 2 drawing sets in one press, secondary beams and core walls, plant rooms with tanks and pumps for the design team. Once an AI is connected, typed changes go to it.
- **How it was tested.** The owner decided to merge on a full local pass until 1 January, to save GitHub's included minutes (90% used). Every job of the gate passed on the working machine. GitHub did not test it. The test kit now starts by hand only.
- **Found by that gate and fixed:** the Frame switch was hidden but still took up room in the 3D bar; the plan name shrank to 22 px on a 507 px split screen.
- **Tested on main after the merge**, desktop and emulated iPhone: design by typing, add two meeting rooms, undo, example office. On desktop: drawing sets and PDF, the 3D bar. All pass. Not tested: a real phone, real Safari, the real AI, typed changes with an AI connected (a check with a stand-in covers it).
- **Two usage-limit stops** (02:00 and 09:10) cost about ten hours of coder time. Four or five workstreams run at a time now.
- **First ease-of-use score 88.2;** first free trials of 304 buildings: offices 93.4, military 95.6 on the present marking, which hides missing rooms and desks. The owner approved stricter marks.
- **Next batch (ws/batch8):** one request designs a whole building with a report card; readable structure plan; final drawing sheets. Being built: pins that call the assistant and their link to the connected AI, ease-of-use fixes, plant and risers.
- **Decisions:** none open.

## 23 Dec 2026, 00:05 SGT · Evening run: PR 96 merged to main, night coders started

- **Merged to main (not live): PR 96.** Sprinklers by SCDF rule (never asked; one height question for existing places), up to seven interview questions, planner fixes, the civic style as one building shaped by the plot, services that do not clash, preview limit of 20 agent jobs a day. Full gate green on 75f3960 after one re-run: `perf-big4-drag` read 212.7 and 209.1 against 200 on two slow GitHub machines (big building opened in 47.7 and 54.3 s) and passed on a faster one (33.4 s); the batch does not touch the drag path. The check has no calibration: on the backlog.
- **No AI was run.** Scorecard unchanged from 21 Dec: overall 80.7; cost 55 is still the weakest. Without AI: eight buildings mean 97.8, 0 must-fix, 0 clashes; clash-suite 0 in all five sets; interview 91.9 and 93.8.
- **Tested on main after the merge**, desktop and emulated iPhone: interview to Accept and 3D, plot with Undo, example office, file, sheets, PDF. All pass. Not tested by hand: cost plan, large-file warning, real Safari, a real phone.
- **Known and open:** `s-book-tassel-drag` fails in the Safari engine on GitHub at 0.037 to 0.038 against 0.03, on PR 95 and 96 alike (book untouched). The civic style draws too many stairs on long wings.
- **Decisions:** ten answered this evening; one open (I1, hand-drawn services on a replan).
- **Started for the night, no AI spend:** ws/r6-trials (free trials, offices and military first, lessons for the AI), ws/n1-words, ws/n2-whole, ws/n3-struct, ws/n4-sheets, ws/n5-ease (a new "ease of use" scorecard category), ws/n6-plant.

## 22 Dec 2026, 21:00 SGT · Day run with the owner: three merges to main, none live

- **Merged to main:** PR 93 (the eleven workstreams), PR 94 (plot on a map, civic style, big building forms), PR 95 (the 22 Dec approvals, the courtyard example office, the architect's interview, plot on phones). Full gate green on each head commit. Live is still 5.1.1.
- **No AI was run** (Mondays only). The scorecard stands at 21 Dec: facade and massing 76, space planning 92, services 91.3, civil and structural 89, cost 55 (weakest), overall 80.7. Not scored yet: the interview with the real AI, the new electrical and QS rules, the held AI wording.
- **Without AI:** four test buildings mean 94 on main; 98.1 over eight (four without sprinklers) on the next batch; interview 89.6 over the first twelve made-up clients.
- **Tested on the main preview after PR 95**, desktop and emulated iPhone: interview from first message to Accept and 3D, example office, 3D, Walk, Building, plot on a map with a seven-storey civic building, file open, sheets and PDF, ground colour in the slow mode. All pass. Not tested by hand: cost plan, the very-large-file warning (gate checks only), real map pictures, a real iPhone.
- **Decisions:** all answered (E1 to E5, 22 Dec). Sprinklers follow the SCDF rule without asking; the civic style is shaped by the plot; seven questions; room guesses kept; 20 agent jobs a day on previews.
- **Next batch (ws/batch5, pushed to the working branch):** no-sprinkler handling (being changed to the owner's answer), shorter interview, duct and tray clashes 21 to 0 over ten sizes in both orders, preview limit 20. Coders running: planner (lost rooms, corridors, exits), interview (sprinklers by rule, seven questions), plot (one building shaped by the land).
- **Blocked or unsteady:** the Safari-engine book job failed once on the tassel check (passes here 3 of 3); on the backlog.
- **Film v3** sent to the owner; its plot scene shows the old civic form and needs redoing once the new form is approved.

## 21 Dec 2026, 23:45 SGT · Monday night AI run

- Spend about US$9.23 of the US$10 cap (11 baseline buildings US$5.69, services cases US$0.90 then US$1.11, two new buildings US$0.78, three layout cases US$0.76). Real AI builds stopped there.
- Buildings: mean 76 over 11 judged (judged 60), up from 73.6 on 16 Dec. Lowest: Seagram 68, Golden Mile 72.
- Services, scored for the first time (the AI services commands of PR 85): mean 81, then 94 after two fixes (a clash-check gap and two AI instruction lines). Clinic 82 to 100, crossing 91 to 100, "put the services in" 70 to 81.
- New: services and layout scoring tools; Pearl Bank (63) and Tiong Bahru (68) in the reference set; layout baseline 96 over 3 cases.
- PR 89 holds tonight's work; merged on a green gate.
- Realistic services (owner, with the car-park photo): bend styles 90, 45 and Curved for dips and turns, drawn and clash-checked as real shapes; hanger rods, clamps, bearers, flanges and couplings in 3D with a Tags switch. 10 new checks, all failing on the old code. In PR 90. The AI's new `bend` field is scored at next Monday's run (tonight's budget was spent).
- Open decisions: 0.

## 21 Dec 2026, 18:45 SGT · Released 5.1.1 (owner's go-ahead): the iPhone AI Accept fix

- Owner's report and screen recording: on an iPhone (Chrome), after an AI build, Accept did nothing and then no button acted. Not reproduced in emulation. Shipped on main in PR 86: the page put back after the on-screen keyboard closes, Accept and Undo acting when the finger lifts, and a #taplog diagnostic. The owner then confirmed on the preview site that it works, with the tap log.
- PR 86 also: the Safari engine (WebKit) checks green, 457 of 457 (red on main since 27 Nov); app fixes for Option+Tab and a drop-down widening a dialog on phones. PR 87: tap log buttons readable.
- 5.1.1 = 5.1.0 plus those fixes only (owner's choice). The AI services commands and the projector stay on main for scoring. Gate green after the size limit (owner's 1,408 KB) was carried over; live serves app.8963c638.js, the tested build; checked on desktop, an emulated iPhone and WebKit.
- Owner: the app script limit is 5 MB from now on (DECISIONS.md).
- Queued: opening a plan file already open in another tab gives two tabs one plan id (BACKLOG).

## 21 Dec 2026, 12:50 SGT · PR 85 merged: AI services commands, bigger ceiling projector

- PR 85 merged to main on a green full gate (first run: s-svc-draw flaked twice; passed 3 of 3 locally; one re-run, all jobs green). G3 slice 1 (the AI's services commands with refusals by SVC-D18, SVC-D23 and ARC-51; exhaust fan and roof outlet) and the ceiling projector at 545 x 436 x 164 mm (owner: "scale them way up"; Epson Pro L1070U body size).
- Caught in review: the projector's library step was numbered so it would never run on a saved library; fixed, and its check now holds the step below LIB_V.
- Preview checked: Library lists Exhaust fan, Roof exhaust outlet and Projector (ceiling) 545 x 436; no errors on desktop or an emulated iPhone 13, no sideways scroll.
- Not live: G3 is scored at tonight's Monday AI run first.
- Found: the Test kit's Safari (WebKit) job has failed on main since 27 Nov, about 15 checks. WebKit now runs in this environment (owner allowed Playwright's download host); a coder is fixing the failures.
- Release book: the infographic release notes (timeline, latest release in detail, earlier releases summarised) made, emailed as a PDF to the address the owner gave, and kept as the release-notes skill.

## 21 Dec 2026, 09:44 SGT · Released 5.1.0 (owner's go-ahead)

- Owner: 20 Dec "make whatever PR i had since the last live, live"; 21 Dec version 5.1.0. PR 84 (version 5.1.0) merged to main with a green gate; release branch merged from main (commit 0d9f44b, its code identical to main; one test file conflict resolved to main's copy; every earlier live fix was already on main).
- Live: storeybook.pages.dev serves version 5.1.0, app.76d55ad7.js, the same file as the build. Checked as a visitor: desktop title "StoreyBook 5.1.0", a drain drawn by hand reads "DR ø100 1:60", the services checks show, Tags panel; iPhone 13 loads with its bottom bar, no sideways scroll, no errors.
- Shipped: PRs 54 to 62 and 64 to 84 (services, conference rooms, roofs and crowns, Feedback button, AI tutorial chapter, open ceilings at 3,600, the security fix).
- Owner's four answers recorded: 5.1.0; Feedback link kept as an exception; app size limit 1,408 KB; drainage riser minimum 100 mm for the AI.
- Next: G3 slice 1 onto main with the new size limit; it is scored on Monday night before it goes live.

## 21 Dec 2026, 03:57 SGT · Nightly run: security fix merged; release waits on the owner

- Release: the owner asked on 20 Dec to put everything since the last live release live and for a version number; the version question was cut off by a restart. Not released (nightly runs never touch release; the version is the owner's). Queued: version, recommended 5.1.0.
- Security review of everything going live (G8): one high finding, already live since 5.0.0: a crafted plan file ran script on open through an object's colour or id (could read the shared AI passcode; autosave replays it). Fixed in PR 83 (merged, 0da7283): ids, colours and markup characters cleaned on load; CSV formula cells as text. Checks s-sec-plan (old code: script ran 12 times; now none) and s-sec-csv, both failed on the old code. Gate green first time. On the main preview a hostile file opened through the file picker ran no script, before or after reload. Follow-ups on the backlog (CSP header, plan size cap, AI service Origin and rate-limit writes). Feedback link exception queued for the owner.
- G3 slice 1 (AI services commands with rule refusals, exhaust fan, roof outlet): built and tested, parked in docs/pending/g3-slice1: it needs the app size limit raised, which is the owner's. Queued.
- Backlog: G2b, the demo findings and the demo redesign ticked (done by PRs 78 to 82).
- Open decisions: 4 (release version; Feedback link; app size limit; drainage riser minimum). Most important: the release version.
- Note: s-plan-keys fails in this container on main's code too (one of its two pages every run); passes on GitHub.

## 20 Dec 2026, 22:38 SGT · PR 82 merged: new drains at 1:60

- Owner's four answers on drops and falls recorded; new drainage pipes start at 1:60, each piece carrying on from the one before. Gate green first time. On the main preview a drain drawn by hand is labelled "DR ø100 1:60" and the Drainage falls row reads clear. Pass.
- Next: design commands per discipline (G3), with the exhaust fan and roof outlet.

## 20 Dec 2026, 19:09 SGT · PR 81 merged: drops to plant and fittings

- Fixes the fault from the second test building: ducts and pipes now drop from the ceiling to the plant and fittings they serve; a connection needs the drop; new Checks row "Connected on plan only" with Drop to it. Merged to main (4738cfa); gate green first time; 8 new checks, all failed on the old code.
- Clinic re-checked on the new code: 18 ends connected on plan only found; Drop to it fixed all 18; then 0 clashes, 0 open ends, headroom clear. In 3D the supply, return and chilled water drop onto the AHU.
- Self-test on the main preview, real controls: AHU placed, a supply duct drawn to end over it: the drop is made by itself ("A drop joins the run to Air handling unit. Undo takes it back"), plan mark "drops to Air handling unit", 3D shows the duct dropping onto the unit. Pass.
- Open decisions: 3 (starting fall; fall defaults; drop defaults, most important: automatic drops).

## 20 Dec 2026, 17:01 SGT · PR 80 merged: drainage falls; a second test building

- Second test building (owner: "check to see if the services look correct"): a two-storey clinic drawn in One zone: 0 clashes, 0 open ends, headroom clear, 22 U-bends; but in 3D, ducts and pipes stop at ceiling height above the air handling unit and the fittings they "connect" to. Backlog item "Drops to plant and fittings"; a coder started on it after this merge.
- PR 80 merged (79380d3): pipes can fall (Fall 1 in N); 3D, plan label, schedule; clash, headroom and U-bends use the slope; Checks row Drainage falls (SVC-D18 1:20 to 1:60, SVC-D23 1:100). 11 new checks, all failed on the old code. Gate green first time.
- Self-test on the main preview: a level drain is listed; typing 1:40 in Details gives "Falls 1:40 ... 250 mm lower over 10,000 mm", label "DR ø100 1:40", row clear. Pass.
- Open decisions: 2 (starting fall for new drains, recommended 1:60; three small defaults).

## 20 Dec 2026, 14:53 SGT · PR 79 merged: services at 50 percent

- Owner's six answers recorded; services see-through at 50 percent (was 60). Gate green first time; on the main preview a drawn duct's fill opacity reads 0.5. Pass.
- Next: drainage falls (backlog), with a coder.

## 20 Dec 2026, 14:25 SGT · PR 78 merged: services designed properly

- Owner's review of the demo ("work on your shortcomings and design accordingly"). Merged to main (09448db): One zone with automatic U-bend offsets (smaller dips, drainage never; owner's rule), Pass under next to a tee fixed, headroom check (ARC-51), open ends and connections (plant, risers, fittings, through the slab), WC, basin and urinal, riser labels listed, run labels clear of room names, services see-through, shared-floor notice, Building view facade only, legend lets clicks through, new plans 3,600 to the slab.
- Rules: 26 services criteria approved by the owner, in docs/rules/services.md.
- Demo redesigned (docs/demo): 0 clashes, 0 open ends, lowest service 3,120 above the floor, 25 U-bends; review page updated.
- Checks: 20 new, each failed on the code before it; 13 updated for 3,600. Local 600/600 and every matrix group; CI screenshots accepted; gate green first time.
- Self-test on the main preview, desktop: One zone made a U-bend on its own (toast, 3D); Checks shows clashes none, headroom clear, open ends listed; WC in the Library; Building view facade only. Phone: the three new Checks rows show. Pass.
- Owner's six answers recorded; services at 50 percent (follow-up PR).
- Next: drainage falls.

## 20 Dec 2026, 10:40 SGT · PR 77 merged: fix a clash where it is listed

- Owner's request ("ok"): each clash row of the open floor offers Pass under, Pass over and Set level. Merged to main (dfc5f10).
- Checks: s-g2-fix-pass, s-g2-fix-level, p-g2-fix-phone; 0/3 on main's old code. Local 581/581 and every matrix group (first time all groups ran before the gate); gate green first time.
- Self-test on the main preview, desktop, real controls: duct and pipe drawn, pipe set to the duct's level gives one clash with three buttons; Pass under clears it; Undo brings it back; Set level opens the pipe's drop box, 600 typed clears it. Pass. Phone covered by the gate's phone check, not by hand.
- Backlog G2b added: resolve a whole floor, waiting on a cited priority order for approval.

## 20 Dec 2026, 04:35 SGT · Nightly run: PR 76 merged (clash check, two fixes)

- Finished: G2, a hard clash check for services (true overlap only, no clearance rules): runs, risers and devices against each other, columns, stair and lift cores, the slab and ceilings; Checks row with a count per floor, plain-words list, row click zooms and selects, red ring on the plan, red tint in 3D. Also: Details now refreshes on Undo and Redo (it was every room, not only fitted ones); the tutorial's Push/Pull step matches what a new plan does. G1 ticked.
- Merged: PR 76 to main (08a3f71). 14 new checks, 0/14 on main's old code. Local 578/578; shell matrix 625/625 in both key sets; every other matrix group passed.
- Gate: failed once (two trunking colour checks: their test plan ran the trunking through a stair, which the clash check rightly tints red). Fixed the test plan; I had not run that matrix group locally. Second gate green.
- Self-test on the main preview, desktop: a column and a run through it give "Cable trunking 150×100 through Column 400 × 400, L1", the row zooms to it with a red ring, Undo clears it. Pass. Phone not tested by hand (main has no test hooks to set up a clash quickly); the phone check p-g2-phone passed in the gate.
- Queued: 5 decisions on the clash check (DECISIONS.md).
- Found: a riser that is not square is drawn turned 90 degrees in 3D; s-svc-draw unstable under load (backlog).
- Ran over the 90 minutes by about 45, to finish the second gate rather than leave the pull request open.
- Next: G3, design commands per discipline.

## 20 Dec 2026, 01:06 SGT · PR 75 merged: owner's answers on slice 4

- Merged: PR 75 to main (32694795). "Layers" is now "Tags" wherever a person sees it; the Services tag always starts shown. The other five answers kept slice 4 as built. AI rules unchanged.
- Checks: s-s4-old, s-ux-names and s-su-2 updated, all three fail on main's old code. Local 564/564; shell matrix 625/625 in both key sets; views-building 107/107; full gate green.
- Self-test on the main preview: dock, tooltip, panel title, Search for "layers", phone More menu and panel all read Tags; with old settings hiding Ceiling items, Ceiling items stays hidden and Services is shown. All pass.
- Open decisions: 0. Next: G2 clash check.

## 19 Dec 2026, 20:50 SGT · PR 74 merged: services slice 4

- Finished: a Services layer separate from Ceiling items; each of the ten systems shown or hidden on its own; a legend on the plan and in Plan as PNG image. 7 new checks (0/7 on main's code). Local 564/564; shell matrix 625/625 in both key sets; full gate green on c6dc247.
- Merged: PR 74 to main (872d6d4). Main preview serves app.7a0f66e1.js.
- Self-test on the main preview: legend lists drawn systems, hiding Chilled water removes it from plan, legend and 3D, a click on the hidden pipe picks the room, the choice survives a reload, PNG has the legend column, no legend in 3D; iPhone 13: More, Layers, Services list, every system row reachable and tappable. All pass.
- Queued: 7 decisions (DECISIONS.md), recommended option built for each.
- Found: service run labels sit on the room name and area (backlog).
- Next: G2 clash check.

## 19 Dec 2026, 15:15: PR 73 merged to main (owner's answers of 19 Dec)

- **Merged:** PR 73 (a76d303), gate green on the second run. New plans: slab underside 3,000 above the floor; "False ceiling height" in Floors for open-ceiling plans; Push/Pull on an open room refused with "This room has an open ceiling. Add a false ceiling first"; full-height carpentry and door and window heads follow the slab in an open room; old ceiling sprinkler head and grilles hidden from the Library; floor trap; a new false ceiling starts 50 under the lowest service in the room; device codes kept off run labels.
- **Who built it:** the coder was stopped by "You've hit your Fable limit · resets Dec 22, 12am (UTC)" after committing all of it. I ran the checks and took it through the gate.
- **First gate run failed, one check:** rule-undo-su-push. It Push/Pulled the only room in a new plan, which is now open and refused by design. Test fixed to use a placed item; rules 66/66 locally. I had not run the rules layer locally before the gate; it is now in my pre-gate run.
- **Before the gate:** eight new checks 0 of 8 on main's code, 8 of 8 here; build, load, golden, smoke 325/325 (s-svc-draw passed on its second run), users 14, chaos 11, textfit 84, visual 12, deploy 10; shell matrix 625/625 in both key sets.
- **Self-test on the main preview, desktop, real controls:** new room "Open ceiling ... 3,000 mm above the floor": pass. Floors panel reads "False ceiling height" and "Void above it, to the slab": pass. Push/Pull on the open room shows the message and changes nothing: pass. With a supply duct in the room, Add false ceiling puts it at 2,620 (duct underside 2,670 less 50), Details "Every service in this room is above this ceiling": pass. Library "sprinkler" shows only the head on a pipe; "grille" only the on-duct grilles: pass. Floor trap placed, schedule Devices "Floor trap DR 1": pass. No errors.
- **Emulated iPhone 13:** room drawn by touch, Details shows the 3,000 open ceiling, no sideways scroll, no errors: pass.
- **Not tested by hand:** a door head or full-height cupboard reaching the slab in 3D; an old plan opening at its old heights (the gate's s-s3-old covers it); a false ceiling drawn in 3D; a real iPhone.
- **Logged:** the tutorial's Push/Pull step still says a wall or floor pull sets the floor height.
- **Open decisions:** 0. **Not live:** PRs 54 to 62 and 64 to 73.

## 19 Dec 2026, 08:52: PR 72 merged to main (services slice 3: devices on runs, and plant)

- **Owner's eight answers recorded** (DECISIONS.md). Owner's new rule: explain each decision in detail (CLAUDE.md).
- **Gate change (owner's decision):** the book job runs only when the book's files differ from main; waits inside the book's checks are three times longer on GitHub. Tried locally: four book checks pass with it.
- **Merged:** PR 72 (77a7cc2) on a green full gate, book job skipped as the book was unchanged. Book checks run by me on this code: 55 of 56 earlier (p-book-lamp, which also fails on main's code) and the six that failed on GitHub pass 6 of 6.
- **Main preview did not update at first:** Cloudflare's build for main failed at its first step (copying the code from GitHub); the same commit built for the branch. I retried that one build through Cloudflare (a retry of the failed build, no setting changed); main now serves the PR 72 build.
- **Self-test, desktop, real controls (branch preview, same commit as main):** drew a sprinkler branch; a sprinkler head dropped on it reads "On Sprinkler branch SPB ø40 ... takes the run's level" at 420 below the soffit: pass. A head dropped away reads "Not on a run" with a system choice: pass. Schedule shows "Devices: Sprinkler head on a pipe, Sprinkler branch, 2 (1 not on a run)": pass. Deleting the pipe leaves the head, off any run: pass. One Undo puts the pipe back and the head back on it: pass. 3D shows the pipe and the head under it: pass. No errors.
- **Emulated iPhone 13, main preview:** Library, search "drain", tap "Cleanout on a drain pipe", tap the plan: placed, no sideways scroll, no errors: pass. Three earlier phone runs failed on my own script (a row off screen, the wrong search box).
- **Not tested by hand:** diffusers, grilles and valves one by one, plant items, Walk (the gate's checks cover them); a real iPhone.
- **Next:** the coder is on the owner's answers (slab at 3,000 for new plans, wording for the ceiling height, doors and joinery to the slab, old sprinkler head and grilles hidden, floor trap, the label overlap).
- **Open decisions:** 1 (where a false ceiling starts in a 3 m plan). **Not live:** PRs 54 to 62 and 64 to 72.

## 19 Dec 2026, 04:59: nightly run. PR 72 (services slice 3) built and left open: gate failed twice on the book job

- **Built:** services slice 3, devices on runs and plant (backlog G1). Six devices that snap to a run of their system and follow it (sprinkler head, supply diffuser, return grille, exhaust grille, valve, cleanout); five plant items (air handling unit, pump set, sprinkler tank, main switchboard, distribution board); plan symbols, 3D and Walk solids, a Devices table in the schedule. Drawing only. No AI calls.
- **Not merged.** PR 72, head 2a2f78c. Every gate job passed except book, on the first run and on the one allowed re-run. Timeouts in a different set of book checks each time.
- **Is it the change? Evidence says no.** The six checks that failed on GitHub pass locally on the PR's build, 6 of 6, with the same timings as on main's code (17 to 51 s). On GitHub the book checks take 75 to 230 s each even on a passing run (PR 71). Slice 3 does not touch the book's code. Not proven: I cannot run GitHub's runner myself.
- **Before the gate:** six new checks 0 of 6 on main's code, 6 of 6 here; local build, load, golden, smoke 317/317, textfit 84/84, visual 12/12, deploy 10/10. Coder: users 14/14, chaos 11/11, whole matrix 4,248/4,249 (mx-ly-split507-p-2d-touch, which also fails locally on main), shell matrix with SketchUp keys 625/625.
- **Stops:** the coder was refused once with "You've hit your 5-hour limit · resets 5:40pm (UTC)" and resumed after that time. One local book run was stopped by its time limit after reporting 55 of 56.
- **Faults seen, not fixed:** p-book-lamp fails locally on main's code as well as on the PR; a device's system code is drawn over its run's label. Both on the backlog.
- **Ran long:** about two and a half hours against the ninety minutes asked, most of it waiting on the book job.
- **Next run:** lengthen the waits in the book checks (test only), gate PR 72 again, merge on green, self-test.
- **Open decisions:** 8 (new: the book job; device and plant starting sizes; duplicate sprinkler heads and grilles in the library; floor trap; four device details). **Not live:** PRs 54 to 62 and 64 to 71.

## 19 Dec 2026, 00:38: PR 71 merged to main (services, slice 2c: new plans start with open ceilings)

- **Merged:** PR 71 (9542b66), gate green on the second run. New plans carry a plan mark and start open; a room there goes to the slab soffit. "Use the floor's ceiling" and "Add false ceiling" per room. In 3D, a wall beside an open room rises to the soffit. Plans made before are untouched; format stays 8.
- **First gate run failed, 8 checks, all phone 3D in the shell matrix** (mx-sh-i1-*-p3). Cause: the checks tapped a fixed spot assumed empty; the taller walls now cover it. Second cause found while fixing: a finger tap 7 px from an open menu is handed to the menu by the browser. Fixed in the test (spot chosen by what is under it, 30 px clear of an open menu). App code not changed for this. The coder had not run the shell matrix; neither had I before the first gate run. My miss.
- **Before the gate:** six new checks 0 of 6 on main's code, 6 of 6 here. Local build, load, golden, smoke 311/311 (s-su-5 passed on its second run), textfit 84/84, visual 12/12, deploy 10/10. Four sample pictures re-accepted locally and for GitHub's fonts (3D and Walk: taller walls, no ceiling overhead).
- **Self-test on the main preview, desktop, real controls:** new room's Details reads "Open ceiling: the room goes up to the slab soffit, 3,700 mm above the floor", no ceiling label on plan: pass. "Use the floor's ceiling": plan label "Ceiling 2,800": pass. One Undo: back to open: pass. "Add false ceiling": "False ceiling 2,800": pass. 3D: walls of the open room visibly taller than with the floor's ceiling: pass. No errors.
- **Emulated iPhone 13:** room drawn by touch; Details shows the open ceiling text and both buttons inside the screen; no sideways scroll; no errors: pass.
- **Seen, not fixed:** in 3D the open room's taller walls run off the top of the default view on desktop. Same family as the 3D framing item on the backlog.
- **Not tested by hand:** opening a plan saved before this change (the gate's s-oc-old covers it); the conference preset in an open room (s-oc-conf covers it); Walk; a real iPhone.
- **Open decisions:** 3 (conference room in an open plan; "Floor to ceiling" in an open plan; doors and full-height carpentry in an open room). **Not live:** PRs 54 to 62 and 64 to 71.

## 18 Dec 2026, 22:50: PR 70 merged to main (services, slice 2b: slab soffit and false ceilings)

- **Merged:** PR 70 on a gate green first time (9ee29c5). Owner's decision: service levels are measured down from the slab soffit. A room can be given its own false ceiling, set by number or by Push/Pull, and removed; ceiling items follow the room's ceiling; services stay under the soffit. Run Details states where the run sits against a false ceiling.
- **Before the gate:** local build 11/11, load 16/16, golden 8/8, smoke 305/305, textfit 84/84, visual 12/12, deploy 10/10. Coder: users 14/14, chaos 11/11, matrix 672/672.
- **Self-test on the main preview, desktop, real controls:** room Details shows the Ceiling section with "The slab soffit is 900 mm above it": pass. "Add false ceiling" puts "False ceiling 2,800" on the plan: pass. Typed 2,400: plan label follows: pass. A trunking run in the room: Details reads "Top 530 below soffit · 3,170 above floor ... False ceiling at 2,400 this run is 670 above it": pass. "Remove false ceiling": plan reads "Open ceiling": pass. One Undo brings the 2,400 ceiling back: pass. 3D shows the run under the soffit. No errors.
- **Emulated iPhone 13:** room drawn by touch, Details sheet, "Add false ceiling" (120 by 40, in view), label on plan, remove: pass. No sideways scroll, no errors.
- **Not tested by hand:** Push/Pull drag on the ceiling (typed value only; the gate's checks cover the drag); a ceiling light following the ceiling; Walk; a real iPhone.
- **My script's fault, not the app's:** three phone runs failed on my own selectors before the fourth reached Details.
- **Stop in between:** the services coder was refused once with "You've hit your 5-hour limit · resets 9:20am (UTC)". Resumed after that time on slice 2c.
- **Owner's answers recorded (109a48a):** new plans start open; open-room walls rise to the soffit; risers end at the soffit; false ceiling details kept.
- **Open decisions:** 0. **Not live:** PRs 54 to 62 and 64 to 70.

## 18 Dec 2026, 14:17: PR 69 merged to main (services, slice 2 of 4)

- **Merged:** PR 69 on a gate green first time (3c65ad4). One run per straight piece and the tool stays on (owner). Separation in the ceiling space (owner): three starting bands 630 mm deep, a vertical piece where joined pieces differ in level, Pass under and Pass over, a break on the lower run on plan. Round pipes. Risers through floors.
- **Sent back once before the gate:** my instruction to start every system at its own level gave a 1.92 m stack; changed to three shared bands.
- **Self-test on the main preview, desktop, real controls:** the tool stays on between runs: pass. A tray drawn with one bend gives two labelled pieces: pass. A return duct across a supply duct: Details says "Crosses Supply air duct SA 400×300, now at its level" with both buttons: pass. Pass over is refused with "No room to pass over: the piece would go through the ceiling.": pass. Pass under: in 3D the return duct dips under the supply duct on two vertical pieces, and the plan marks both level changes: pass. No errors.
- **Not tested by hand:** risers and round pipes on the preview (the coder's screenshots were checked, and the gate's checks cover three floors); Undo after Pass under (my label count could not tell; the gate's check covers it); phone.
- **My script's fault, not the app's:** the first run picked the wrong control and drew everything as trunking.
- **Open decisions:** 3 (services below the ceiling or in the void; bands and gaps; risers). **Not live:** PRs 54 to 62 and 64 to 69.

## 18 Dec 2026, 11:39: PR 68 merged to main (services, slice 1 of 4; goal step G1)

- **Merged:** PR 68 on a gate green first time (a43f05c). The Trunking tool is now Services: ten typed systems, section, level, colour, plan band with code and size, a solid in 3D and Walk, a Services section in the schedule. Old trunking unchanged; plan format stays 8. Drawing only: no sizing rules, no clash check, no AI calls.
- **Verified before the gate:** the seven new checks fail on main's app code (0 of 7); local build, load, golden, smoke 290/290, screenshots, deploy all pass.
- **Self-test on the main preview, desktop, real controls:** Library search "Services", picked Supply air duct, Sprinkler main and Cable tray in turn and drew each across a room: Details names each system; the plan shows "SA 400×300", "SPM ø100" and "CT 300×100"; the Schedule tab has a Services section; one Undo removes the last run: pass. No errors.
- **Emulated iPhone 13:** Services tile in the Draw sheet; the strip shows all ten systems and fits; a run drawn by two taps and Done appears on the plan; no sideways scroll: pass.
- **Not looked at by hand:** the 3D picture on the preview (the coder's 3D screenshot was checked); Walk; a real iPhone.
- **Open decisions:** 4 (tool stays on after a run; one object per line or per straight piece; sizes, colours and codes; old trunking keeps its look). **Not live:** PRs 54 to 62 and 64 to 68.

## 18 Dec 2026, 08:16: PR 67 merged to main (conference room resize; the goal recorded). Also the nightly run.

- **Owner's direction, 18 Dec:** the app is to design a whole building from a prompt, with AI agents as the consultants, to schematic and detailed design (stages 1 and 2); I am the product manager. Written into CLAUDE.md. Owner's choices: Singapore codes only; AI spend stays at the US$10 Monday cap; the owner approves all engineering rules; stage 1 and 2 deliverables agreed. Goal steps G1 to G9 are on the backlog.
- **Merged:** PR 67 on a gate green first time (d1935c1). A room with a conference fit-out, resized by a corner or by Width or Depth in Details, keeps its kit as it is and centred; wall pieces stay on their walls; the bench follows its wall; the resize stops at the furniture.
- **How it was finished:** the coder was stopped by one refused request after committing the work. The refusal said "You've hit your Fable limit · resets Dec 22". I reported that as the owner's weekly usage limit; that was wrong. The owner says they are not at a weekly limit, the session's own status reads allowed, and a new sub-agent ran normally at 09:17 on 18 Dec. Cause of the one refusal unknown. I ran its checks, confirmed the four new ones fail on the old code, ran the wider layers and took it through the gate. The nightly run's top backlog item was this same work. No AI calls.
- **Self-test on the main preview, desktop, real controls:** 80 sqm room (Details Width 11,550, walls included) typed 400 narrower: still 58 items, 19 at the table, chairman still 5,235 mm from the centre screen, bench 19 to 18 seats: pass. One Undo: width back to 11,550 and bench back to 19: pass. Typed 3,000 narrower: stops at 9,858 with "The room stops here: the furniture would touch a wall...": pass. No errors.
- **Fault seen, not fixed:** right after Undo, with the room still selected, Details went on showing the old width and bench count until the room was clicked again. The plan itself was right. On the backlog.
- **Not tested by hand:** dragging a corner (the gate's checks cover mouse and touch); phone.
- **Open decisions:** none. **Not live:** PRs 54 to 62 and 64 to 67.

## 17 Dec 2026, 20:16: PR 66 merged to main (wall displays in a U; a refit keeps its screen wall)

- **Merged:** PR 66 on a green gate (3e3e90f). First attempt 17 of 18 jobs: the book job's landing checks timed out again on a slow GitHub machine (five checks, 30 minutes) and passed on one re-run. Second such case today (also PR 63); on the backlog.
- **In it (owner's decisions):** Screen is Auto, Wall display, or Projector and screen. A U with Wall display gets three wall displays sized by the approved rule on picture height. A fit-out stores its screen wall and a refit keeps it, moving only when fewer screens fit there.
- **Self-test on the main preview, desktop, real dialog:** 60 sqm with Wall display: "Wall displays 3 x 86 inch": pass. 100 sqm with Wall display: "3 x 98 inch", and the line "98 inch is the largest display in the library that fits under the ceiling; the rule asks for 1,318 mm of picture height, this gives 1,220 mm": pass. 60 sqm on Auto: "Projector screens 3 x 80 inch", unchanged: pass. Seats unchanged (31, 45). No errors.
- **Not tested by hand:** the refit keeping its side after a door is added (the gate's check `s-conf-u-keep` covers it).
- **Known side effect:** a U fitted out on the preview between PR 64 and this one has "Wall display" stored and gets wall displays at its next refit unless Screen is set back to Auto.
- **Open decisions:** none. **Not live:** PRs 54 to 62, 64, 65, 66.

## 17 Dec 2026, 18:44: PR 65 merged to main (the AI bubble's red dot)

- **Owner's report:** on a phone the red dot at the top right of the AI icon is clipped off.
- **Cause:** the bubble clipped at its round edge and the dot sits on that edge; a general `.badge` rule also stretched it to an oval (18 x 12).
- **Fix:** the bubble does not clip (its ring cuts itself); the dot is a 14 px circle shown in full. Same on desktop.
- **Merged:** PR 65 on a gate green first time (731d579). New check `p-ai-dot-badge` fails on the old code.
- **Self-test on the main preview:** emulated iPhone 13, iPhone SE and desktop: the dot is 14 x 14, whole, on screen: pass. The dot was switched on by hand for the test, since a real new answer needs the AI.
- **Not live** (owner: main only). The live site still shows the clipped dot.
- **Owner's decisions today:** Auto keeps the U for 24 and above; a U may take wall displays; a refit keeps its screen wall. The last two are with the coder.
- **Open decisions:** none. **Not live:** PRs 54 to 62, 64, 65.

## 17 Dec 2026, 16:55: PR 64 merged to main (seven conference room sizes)

- **Merged:** PR 64 on a green gate (ab4901e). First attempt 16 of 18 jobs: one job was refused a browser install by GitHub (403), and the SketchUp-keys Text tool check `mx-ec-d2-c7-text@su` failed its undo and redo part twice in one job; both passed on a single re-run. Neither touches this change; the Text check goes on the backlog as unstable.
- **In it (owner's decisions, 17 Dec):** seven sizes in the Conference room template; from 60 sqm a U with its mouth to a long wall, three projector screens on that wall sized as farthest viewer / 6 (approved as drafted from public sources; the paid AVIXA standard not read), the Chairman at the middle of the base, a back bench counted in the headcount; no door placed; benches and all pieces editable.
- **Self-test on the main preview, desktop, real controls:** the Size list shows the seven sizes: pass. 26 sqm: one table, 12 seats, 0 doors. 60 sqm: U, "Seats 31: 15 at the table, 16 on the back bench", 3 x 80 inch, 0 doors. 100 sqm: "Seats 45: 25 at the table, 20 on the back bench", 3 x 100 inch, 0 doors. Each dialog says no door is placed: pass. On the 60 sqm room the back bench was selected (Details: Bench seat, 10,000 long), dragged 900 mm off the wall, shortened to 6,000 in Details, and deleted: pass. No errors.
- **Not tested by hand:** adding a door and refitting (the gate's check covers a door on the back wall and one on a side wall); phone; the AI command with the real AI (Monday).
- **Caught by my local run, not the coder's:** `s-av-lib` still expected 173 library items; it is 179 now. Fixed before the gate.
- **Open decisions:** 3 (Auto giving the U to any room that seats 24 or more; the Screen choice ignored in a U; a hand-added door can flip the room). **Not live:** PRs 54 to 62 and 64.

## 17 Dec 2026, 15:01: Accept fix merged (PR 63) and released (owner's go-ahead)

- **Owner's report:** "after building it with AI assistant i can't seem to accept the build", on an iPhone.
- **Cause, reproduced on the live site with a stored answer and no AI call:** on a phone the assistant steps aside after a preview and the bar on the plan works, but once the assistant is opened again to read the reply it covers that bar and had no Accept of its own. On a computer the assistant window opens on top of the bar from the start.
- **Fix:** the assistant carries Accept and Undo itself, pinned at its top while an answer waits.
- **Main:** PR 63 merged on a green gate (2d6dd05). First attempt: 17 of 18 jobs green; the book job's two landing checks timed out on a slow GitHub machine and passed on one re-run of that job.
- **Live:** only this fix (release a5ffa24 = 09ff5b0 plus the fix and its check). The release copy passed build 11/11, load 16/16, golden 7/7, deploy 10/10, smoke 30/31 (`s-ai-preview`, the known unstable check). The live index is byte for byte the build.
- **Checked on the live site after the push:** emulated iPhone 13 upright and sideways, assistant reopened: its Accept is on screen, not covered, and keeps the build. Desktop 1400, laptop 1280, iPad 1024: the same. No errors. Not checked: a real iPhone, and a real AI answer.
- **Why the checks missed it:** they accepted an answer by calling the app, not by pressing the button. Three new checks press it.
- **Open decisions:** 2 (seven conference room layouts; projector screen sizing rule). **Not live:** PRs 54 to 62.

## 17 Dec 2026, PR 62 merged to main (tutorial chapter 11: a building from a prompt)

- **Merged:** PR 62 on a green gate first time (303e557). Eleventh tutorial chapter, six steps. Step 1 tells the learner to ask Jeff Ying for the passcode and is a stop until the AI panel is connected (owner). A real AI request goes out only on Send; "Do it for me" on the prompt steps uses a stored answer. No AI call was made in building or testing it.
- **Self-test on the main preview, no passcode:** desktop 1400 x 900 and emulated iPad 1194 x 834: 11 chapters in the menu; step 1 card reads as written, fits the screen, has only "Do it for me" and close; "Do it for me" opens the AI panel with the cursor in the Passcode box, shows the toast, and the step stays at 1 / 6; no request left the page; no link, address or number on the card; no errors: pass. Touch wording says "tap": pass. Emulated iPhone 13: the tutorial hands over to the user guide, as it does for every chapter: pass.
- **Not tested:** steps 2 to 6 on the preview (they need a connection; I do not handle the passcode), and the real AI (Monday night). The gate's checks cover steps 2 to 6 against a stand-in.
- **Open decisions:** 1 (seven conference room layouts, preview with the owner). **Not live:** PRs 54 to 62.

## 17 Dec 2026, PR 61 merged to main (owner's three decisions on the conference room)

- **Merged:** PR 61 on a green gate first time (1b1b64c; no `menuLate` line in this run). Room booking panel outside by the door; a warning before a second fit-out; Seats shows Auto. Layout defaults untouched: that decision stays open until the owner sends their layouts.
- **Self-test on the main preview, desktop, real controls:** placed the Conference room template (6 x 4 m, door in the bottom wall). Seats box reads "Auto": pass. On the plan one panel sits inside beside the door and one outside on the corridor face: pass. "Change conference room inputs" shows the warning with "Replace the fit-out" and "Cancel": pass. Cancel leaves 21 items; Replace leaves 21 (no stacking); Undo brings back the previous fit-out, 21: pass. No errors.
- **Not confirmed:** the outside panel in 3D. The 3D view opened zoomed in on the door corner, so the panel was not in the picture. Framing after placing a template room is on the backlog. Phone: the gate's emulated-phone check for the warning and the Auto box passed; not done by hand.
- **Open decisions:** 1 (the preset's layout defaults, waiting for the owner's layouts). **Not live:** PRs 54 to 61.

## 17 Dec 2026, 02:23 nightly run (no AI calls)

- **Merged:** PR 59 on a green gate (64e2aee): the iPad tutorial check waits for the menu and logs a miss.
- **Item worked:** the unstable check `s-ipad-tut` (top of the backlog). The log line caught it on the first gate run: on GitHub, upright iPad, the top bar was on two rows when the check measured the Tutorial button and on one row moments later, so the tap landed on the plan tabs. The bar closes up to fit the Feedback button; the closing-up came late.
- **Merged:** PR 60 on a green gate (c61bb6c; a phone two-finger drag check `mx-p2-axis-lock` threw once in one job and passed on a single re-run of that job). **The fix in it did not cure the flake:** the `menuLate` line showed again on PR 60's own gate run, same numbers. So a dropped measure is not the cause, or not all of it.
- **The change in PR 60:** in the app, a bar measure asked for while another is under way is no longer dropped. Honest limit: I could not make the old code stay on two rows here, so this is a sound fix for one way it can happen, not a proven cure. A check I wrote for it passed on the old code too, so I removed it instead of keeping a check that proves nothing.
- **Not reproduced locally:** 7 runs of the check, 4 with every core busy.
- **Backlog:** the item stays open until GitHub runs stay clean.
- **Open decisions:** 4, all from the conference room preset (layout defaults, booking panel inside or outside, refit warning, Seats 0 or Auto). **Not live:** PRs 54 to 59.

## 16 Dec 2026, PR 58 merged to main (conference room stages 2 and 3)

- **Merged:** PR 58 on a green gate on d1c623f (17 jobs green first time; the core job's iPad tutorial check failed with an "element not found" error, the same flake seen in the first PR 55 run, and passed 257/257 on a re-run of that job alone). Three earlier gate runs failed and were fixed: the Carpentry dock label 2 px too wide on GitHub's fonts; a saved plan reopening with extra rooms (an older fault in room splitting on open, surfaced by the random users; plans now carry a mark that their rooms are as the session left them); a storage-full check racing its own toast.
- **In it:** Carpentry tool (seven types, Details, Push/Pull, schedule by length and front area); wall items seat on the nearest wall at any distance; AV items under Electrical, Audio visual (owner); conference room preset and "Fit out as conference room" on a drawn room; measurements in Details (numbers only); AI commands conference_room, carpentry, and place seating wall items (no AI calls made).
- **Self-test on the main preview, desktop, real controls:** display dropped 1 m from a wall seats on it: pass. Carpentry tool shows its types and sizes; a bench seat drawn along a wall sits against it, 6,000 x 500: pass. Fit out a 12 x 9 m room: dialog shows 24 seats, 86 inch display, back bench; 56 items placed; one Undo removes all 56, Redo restores, a second fit-out does not stack (still 56): pass. Measurements listed with no judgement words: pass. 3D shows table, chairs, display, panels, cabinet, whiteboard: pass. No errors.
- **Phone (emulated iPhone 13):** Carpentry tile in the Draw sheet, type strip shows, no sideways scroll: pass. Drawing a run and fitting out a room by touch were not done by hand; the gate's phone checks for both passed.
- **Not tested:** the AI building a conference room from a prompt (Monday night only).
- **Open decisions:** 4 (preset layout defaults, booking panel inside or outside, refit warning, Seats 0 or Auto). **Not live:** PRs 54 to 58.

## 16 Dec 2026, PR 57 merged to main (conference room stage 1)

- **Merged:** PR 57 after a full green gate on 41cb251. Mount on floor, wall or ceiling with a height; 30 new AV and acoustic library items (143 to 173); plan format 8.
- **Self-test on the main preview, desktop 1400 x 900, real controls:** drew a room; placed two wall displays, a ceiling projector, an acoustic raft and a meeting table from the library. Display placed 350 mm from a wall seats on the wall: pass. Details shows Mount: Wall and Above floor 1000: pass. Raft and projector drawn dashed on the floor plan and at the ceiling in 3D: pass. No errors.
- **Fault found:** a wall display dropped 1 m from the wall stays where dropped, hanging in mid-air at 1 m. A wall item should always seat on the nearest wall of its room. Goes into stage 2's work.
- **Phone:** the gate's emulated-phone check (`p-mount-phone`) passed on GitHub. My own phone script on the preview did not place any item, old or new, so that is a fault in my script, not evidence either way. Not re-done to save usage.
- **Open decisions:** 4 (stage 1). **Not live:** PRs 54 to 57.

## 16 Dec 2026, PR 56 merged to main (Feedback button on every screen); conference room stage 1 built

- **Merged:** PR 56 after a full green gate on a11d96e. Owner: "feedback button should be open on all platforms." Two earlier gate runs failed: GitHub's wider fonts wrapped the bar on iPads. Fixed with a measured fallback: the bar closes up (name gives way, buttons closer, then Save as its icon) and never grows a row.
- **Self-test on the main preview:** 1500, 1280, 1024 (touch), 834 (touch), 390 and 320 px: button in the bar, bar no taller, QR menu on desktop and iPad, form opens on phones, no errors: pass.
- **Built, not merged:** conference room stage 1 (mount on floor, wall or ceiling with a height; 30 new AV and acoustic items, library 143 to 173). Coder's run 4962 of 4963; the one failure (`p-book-lamp`) also fails on unchanged code here (a heavy book check that needs the one-core settings).
- **Stopped once:** the 5-hour Claude usage limit cut the coder off; resumed after the reset.
- **Open decisions:** 4, all from stage 1 (file format 8, default heights, library categories, four behaviour changes). **Not live:** PRs 54, 55, 56.

## 16 Dec 2026, PR 55 merged to main (Feedback button)

- **Merged:** PR 55 after a full green gate on aa37aa3. Three earlier runs failed on the new Feedback check: GitHub's wider fonts showed the button cutting the save status at 1280 px. Fixed in the app: the button steps aside whenever it makes the cut any worse.
- **In it:** a Feedback button in the top bar (QR code to scan or click, and a link to the form), "Give feedback" in the ⋮ menu, in Search and in the phone's More; GitHub's stored screenshots refreshed.
- **Self-test on the main preview:** desktop 1500 px: button with label, menu opens, QR and link point to the form, Escape closes: pass. Laptop 1280 px and iPad 1024 px: button steps aside, menu entry present: pass. Emulated iPhone 13: More › Give feedback opens the form: pass. No errors, no sideways scroll.
- **Open decisions:** 1 (Feedback button on narrower screens). **Started:** conference room, stage 1 (owner: "ok build all"). **Not live:** PR 54 and PR 55.

## 16 Dec 2026, PR 54 merged to main (owner's decisions applied)

- **Merged:** PR 54 after a full green gate (18 of 18 jobs). The book job passed first time with twice the click wait (owner's decision); one job failed once on GitHub's browser install and passed on re-run.
- **In it:** roof behind a parapet, crowns, sky bridges, whole-tower check photos, the judge-view fix, Raffles Hotel and Empire State references, web photo failure reason, basements held inside the setback (owner), Monday-only AI training with a US$10 API cap (owner).
- **Self-test on the main preview:** Crown (spire) and "Parapet in front of the roof" (front, tiled gable) through the real Floors panel, desktop and emulated iPhone 13: pass, no errors, no sideways scroll. Not run: anything needing a real AI build (Mondays only now).
- **Open decisions:** none. **Not live:** all of PR 54 except the web photo failure reason.

## 16 Dec 2026, 08:00 release (owner's go-ahead)

- **Live:** only the web photo failure reason (commit 09ff5b0 on release, from 1ad77c1). When the web photo search fails, the chat now says why: the status and message, or "no answer within 60 s". Nothing else from PR 54 is live. Release is one commit ahead of main until PR 54 merges.
- **Checked:** build and the photo checks 18/18 here; the live app is byte for byte the build.

## 16 Dec 2026, 02:23 run (15 Dec 18:23 UTC)

- **Finished:** the standing facade item, one round. New: a pitched roof behind a parapet (front or all sides), crowns on flat roofs (band, lantern, dome, pyramid, spire), sky bridges drawn as open decks, and the AI's own check photos now frame the whole tower so it can see its top. Two new reference buildings: Raffles Hotel and Empire State Building (Wikimedia Commons photos, credited).
- **Found and fixed in the test tool:** the judge never recognised a tower, so every tower was judged from a zoomed-in view with its top cut off. Towers are now framed whole. Tower scores before and after are not comparable; a fresh baseline is in the backlog.
- **Scores (Opus, 11 judged):** mean 73.7 before, 73.6 after, no change beyond noise. Roof mark (the judge's lowest) 2.18 to 2.45. Moved more than 5: ESB 70 to 82 (judge-view fix), People's Park 71 to 80 (not targeted, noise), OCBC 80 to 68 then 79, Pinnacle 80 to 74 to 76 (a linked-blocks rule, taken back). About US$11.36 over 31 builds.
- **New in the Floors panel:** "Parapet in front of the roof", "Crown", "Crown height". SketchUp has no such controls; they are StoreyBook's own building parts, like the existing floor settings.
- **Also on the PR:** web photo search now says why it failed (status and message, or no answer in 60 s), for the owner's live iPhone failure.
- **Merged:** nothing. PR 54 holds all of it. Every gate job passes except the book job, whose quick checks (skip, straight-away, reduced motion, bolt, version) time out on clicks on GitHub four runs out of four. The same 9 checks pass here on one core in 4 minutes. The book is untouched by this PR.
- **Queued for decision:** 1 new evidence on the open one (book quick checks on GitHub). Open in total: 6.
- **Blocked:** the merge to main, on that decision. The live web photo failure is still undiagnosed until the reason message is live or a live passcode is available to this session.
- **Live:** unchanged (15 Dec release).

## 14 Dec 2026, 02:23 run

- **Finished:** no backlog item. The run went to the open work instead: PR 48 (the new book scene the owner asked to merge and put live) could not pass the gate.
- **Found and fixed on the branch:** (1) the book kept drawing when nothing moved; in software graphics each frame blocks clicks. The book now stops drawing after 2 s of stillness, and a software-renderer mode (no dust, flicker or idle motion, at most 15 frames a second) starts on machines without a working graphics card, as the owner's PC was on Windows' Basic Render Driver earlier. (2) a harness change closed other checks' pages; now only after solo checks. (3) the gate prints each check's result as it finishes, and has a diagnose-only input for the book job.
- **Merged:** nothing. **Live:** unchanged (12 Dec release).
- **Blocked:** PR 48's book job on GitHub: single checks take 4 to 12 minutes there; it fails or is cut off at 90 minutes. All other gate jobs pass. Here, on one core with painted textures forced, all 50 book checks pass.
- **Queued for decision:** 1 (how to test the book's heavy checks; see DECISIONS.md).

## 13 Dec 2026, 02:23 run (12 Dec 18:23 UTC)

- **Finished:** the five in-app specialists are scored (A6). Out of 100, specialist on / plain assistant: architecture 88 / 29, electrical and security 88 / 22, mechanical 92 / 34, C&S 89 / 27, QS 55 / 27. Scoring was only valid after the fix below; the first run is discarded.
- **Merged to main:** PR 44, specialists never answered on the preview (a race emptied their list while the AI check was still loading). A test now fails on the old code.
- **On the branch, waiting for the gate:** the book's high-quality path checks its first frame; if it is black it drops to the direct path for good. This is for Safari on a Mac, whose engine drew a black cover in the test kit. With the change the Safari-engine run passes the book; its six other failures are the same as on main.
- **Merged to main after:** PR 45 (the safeguard, these notes) and PR 46. My self-test on the main preview found PR 45's check misfired: it ran during the fade-in, which starts black, so desktop Safari and Firefox would always have got the plain tier. PR 46 runs it after the fade-in. Main preview checked after PR 46: desktop with HTML-in-Canvas high tier, desktop painted path high tier, iPhone painted path low tier as designed; all open and hand over, no errors.
- **Gate:** the book checks ran past their time on five runs. With the misfire gone the high tier stayed on in tests, and GitHub's software graphics could not keep up. Fixed in the tests: behaviour checks use the plain tier; the two looks checks keep the real tier with more time; the book checks now run as a gate job of their own. The full gate now takes about 13 minutes, was 40 and more. One more GitHub job per gate run (about 13 minutes of machine time); nothing on Cloudflare or the API.
- **Seen once, known:** two undo/redo fuzz checks failed once in the robust job (the intermittent redo item in the backlog).
- **Queued for decision:** none.
- **Blocked:** going live with the iPhone book fix (PR 43) and the specialist fix (PR 44) waits for the owner's word. The QS specialist needs work before it is offered (backlog A6b).
- **Not live:** everything since the book release (PRs 43, 44 and this run).

## 12 Dec 2026, 02:23 run: blocked

- **Finished:** nothing. **Merged:** nothing.
- **Why:** the scheduled session had read-only access to the repository. It could not push, run the gate or merge. The task was created without the repository attached with push access.
- **Done in that session only, then lost:** a fix for float noise in the cost total. Redone the next morning in the working session.
- **State:** the scheduled task is paused (owner's approval, 12 Dec) so it does not spend on runs that cannot finish. It needs push access to the repository, or a replacement bound to a session that has it.
- **Cost of the blocked run:** about US$1.90.
