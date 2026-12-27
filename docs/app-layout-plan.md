# StoreyBook, organised again: the plan, version 2, mended

27 December 2026. A design. Nothing in the app was changed.
Mock-up: `ux/v2/mockup.html` (one file; press the names at the top, use the buttons in it, right-click it, or press the arrow keys. Today / New, or key T, where a picture of today exists). Pictures at double size: `ux/v2/pics/`.
Report for the owner: `ux/v2/report.html` and `report.pdf`. The mock-up before the three testers: `src-2a/`.
Version 1 stays in `ux/PLAN.md`. The list of every control and its new place is section 9 of `ux/proposal-first.md`.

## 0. What the owner decided, 27 December 2026

| Asked | Answer | What it changes here |
|---|---|---|
| How does the new layout go out? | All at once, after the owner has seen it. "I want to review it first" | Section 6: one version, built whole behind a switch on the preview site |
| Do Checks and Review become one list? | One list | One list called Checks. Section 3a |
| How does the assistant stand? | "I want to retain my movable AI bubble". This replaces the earlier answer, a bar at start | Section 1a: the round bubble, as in 6.0.0, on every size. No bar and no fixed column |
| How does the Library show? | Asked, not yet answered. Drawn as today until the owner says otherwise | A button in the toolbar; opens at the left; stays open while things are placed and picked |
| One panel at a time, or many open? | One at a time, and a button that keeps a second one open | Section 3 |
| How does a plan get from the computer to the phone? | StoreyBook stores no plans online | Stays as today: send the file |

## 1. How people will use it

You press the bubble and say what you want. The building stands in the middle. What you picked is at the right, always at the top and always short: its name, its sizes, its buttons. Under it is the whole building in nine lines: Floors, Outside, Structure, Services, Rooms, Checks, Schedule, Cost, Site. Each line says one fact, so often you need not open it. Press a line and it opens. Press the arrow and you are back.

You look, you press what is wrong, and you change it by hand or in words. Press a front, a floor, a room or a desk, in the plan or on the building. One click picks it, a double-click goes in, a right-click gives its menu, as in SketchUp. The assistant knows what you picked, so "make this higher" is enough.

Floors are a list, one line a floor. Typical floors that stand together are one line, so forty storeys fit on one screen. Pick a line and its sizes are at the top. The panel says how far a change goes before you make it.

What is wrong is in one list, Checks. The same fault on five floors is one line. Press it and the drawing goes there; the list stays.

Long tables open wide, where they can be read. Drawings has its own button. On a phone the same things sit in one sheet that you pull up to half or full.

The thinking is done by the AI. StoreyBook holds exact tools, and everything can still be done by hand without an AI.

## 1a. The assistant as the movable bubble

**Where.** The round bubble with the turning ring, 44 px, as in 6.0.0. At first it stands at the foot, left. It can be dragged anywhere and stays where it is left. Press it and the talk grows out of it, 360 px wide. The minus folds it back. A red dot says there is a new answer. Settings has "Bring the bubble back to its corner".

**What it never does.** The open talk never covers the tools, and the bubble never opens under the Library: if the Library opens where the bubble stands at first, the bubble stands beside it.

**On a phone** the bubble is as in 6.0.0, above the bottom bar, and can be moved. There is no Ask button. The bar has Select, Draw, Library, Details, Overview.

**What a new person sees first.** The start card asks "What do you want to build?" with a box. While the card is open, pressing the bubble puts the cursor in that box, so there is one place to type. After the first building one line stands by the bubble, once, and names a sentence that works with no AI linked.

**Two sets of words.** With no AI linked, only sentences the app can carry out are suggested. A check runs each of them with no AI, and none may be refused. With an AI, others may be shown.

**An AI linked through the connector.** The box to type in goes. The talk says "Type in your Claude app. What it changes shows here", with Open and "Use the built-in assistant".

**Who answers** stands beside Send: "Built in, free", or the name of the AI. Pressing it opens Connection.

**A change that waits for Accept** stands in a small card by the bubble: the words, Accept, Undo, Options, Talk. With the talk open, Accept and Undo stand just above the box.

## 2. The judgement

### Ten jobs, counted on paper

Counted by me with one rule for all: the same start as in `journeys.md`, the click on the thing counts, a choice from a list counts as one, every question answered. So some figures are higher than the proposals gave themselves. "Scroll" is wheel travel on a 1440 x 900 window. None of the new figures has been walked.

| Job | Today: clicks, scroll | Talking first | By what is picked | By stage of work |
|---|---|---|---|---|
| 1 Building from a sentence | 9, 0 (5 if the brief is asked for at once) | 8, 0 (4) | 9, 0 (5) | 9, 0 (6) |
| 2 From a plot, on the map | 10 and a typed search, 0 | 9, 0 | 9, 0 | 9, 0 |
| 2b Plot drawn by hand | dead end after 6 | 9, 0 | 9, 0 | 9, 0 |
| 3 Sales kit | 11, 0 | 5, 0 | 5, 0 | 5, 0 |
| 4 Facade, by the panel | 2, 228 | 2, 0 | 2, 0; 3 if something is picked | 2, 0; 3 from another stage |
| 4b Facade, by pressing the front | fails | 2, 0 | 2, 0 | 2, 0 |
| 5 Add a floor, its own plan, take a room out | 6 and a key, 1,302 | 5 and a key, 0 | 4 and a key, 0; 5 from the assistant | 6 and a key, 0 |
| 6 Move the wall between two rooms | fails | 1 drag, once the fault is mended | the same | the same |
| 7 Exits, then plan problems | 4, 2,635 | 2, 0 | 2, 0 | 4, 0 |
| 8 Services in, then one trade on the building | 7, 0 | 4, 0 | 4, 0 | 4, 0 |
| 9 Room areas on this floor | 1, 9,325 | 2, 0 | 1, 0 | 3, 0 |
| 9c Home mix | 1, 1,705 | 0, on the line | 2, 0 | 2, 0 |
| 10 Drawing set as a PDF | 3, 0 | 2, 0 | 2, 0 | 4, 0 |
| **Sum of the jobs that work today** | **54, 15,195** | **39, 0** | **40, 0** | **48, 0** |

All three end the scrolling. Clicks do not decide between the first two, so I judged on what the count cannot see.

### What decided it

| | Talking first | By what is picked | By stage |
|---|---|---|---|
| Is the outside, cost or structure in sight without knowing where? | **yes, always a line** | no: only with nothing picked, or after clicking a front | only in the right stage |
| Can the assistant and what it changed be seen together? | **yes** | yes, but then not the floor list, under 1,760 px | yes |
| Nearest to SketchUp | **Entity Info on top, trays under it** | Entity Info only, no trays | stages are modes; SketchUp has none |
| Room for long tables | wide, 1,084 px | 330 px along the foot: seven rows at a time | along the foot |
| Drawing left in between, at 1440 | 776 px (54%) | 762 px (53%) | about 55% |
| Can go out in steps | yes | the left side must change early | steps 1 to 4 yes |
| Works with no AI linked | weaker | **good** | good |

**Chosen: Talking first.** It fits how the owner says the app is to be used, and it keeps the whole building in sight.

**Taken from the others**
- From "by what is picked": the floors of a run as small numbers under its line, in place of 16 rows; the message after a wide change ("16 floors changed. Undo"); rank and zones only where they are used; "Accept the rest" for a kit; a tap on a phone shows one line first.
- From "by stage": the switch "All 16 / Only L12"; the picked thing shows its own problems; Search answers to old words and shows where a thing moved.

**Left out, and why**
- **The four stages.** Nine clicks more over the ten jobs, and half the tools change under your hand.
- **Search and the assistant in one box.** A word like "front" could be a search or a message. Search stays a button of its own, as now and as in SketchUp.
- **The table along the foot.** Seven rows is too few for 29 rooms.
- **A drawn section of the building beside the floor list.** Good to look at, but the building itself is already there and lights up.

### Mistakes found in the proposals, put right here

- **Typical floors.** "Talking first" drew several kinds of typical floor. The app has one typical layout for the building. Heights and front belong to each floor; rooms, walls and doors are shared by **all** typical floors, also those outside the run. The panel must say both. The mock-up does.
- **"Used for" on a floor does not exist** in a plan file. A floor is only typical or its own plan. An optional name for a floor ("Plant", "Lobby") is a small new thing; without it the line says Typical or Own plan.
- **A front for one side of the building does not exist** either. The app keeps one front for the building and one for a floor. So pressing the west front picks the front of that floor, on all sides, and the switch says "Whole building / L5 to L20". A front for each side would be a new function, for the backlog.
- **Click counts** of the proposals left out some clicks. The table above counts all.

### How long the panels become (1440 x 900)

"New" is the whole right side, with what is picked counted in, measured in the version 2 mock-up; 777 px show. Today 651 px show. None of these scrolls at 1440 x 900.

| Panel | Today, px | New, px | New, in screens | Buttons and boxes |
|---|---|---|---|---|
| Floors, 5 storeys, Example office | 4,783, 114 controls showing | 455 | 0.6 | 18 |
| Floors, 20-storey condominium | 11,920, 391 controls | 533 | 0.7 | 21 |
| Floors, 40 storeys and 2 basements, a run picked | about 17,400 (worked out) | 707 | 0.9 | 27 |
| the same, one floor of the run picked | the same | 583 | 0.8 | 33 |
| Floors, 40 all different | the same | 629 | 0.8 | 21 |
| Outside | inside Floors | 605 | 0.8 | 19 |
| Structure | inside Floors | 705 | 0.9 | 19 |
| Services | inside the drawing tool | 686 | 0.9 | 18 |
| Rooms, areas | inside Schedule, 9,325 down | 572 | 0.7 | 17 |
| Rooms, Security | a hidden tab | 533 | 0.7 | 15 |
| Homes | inside Schedule, 1,705 down | 640 | 0.8 | 23 |
| Checks, a fault open | 3,596, and Review 3,011 after a review | 695 | 0.9 | 31 |
| Checks, not drawn | in Review | 541 | 0.7 | 15 |
| Checks, comments | in Review | 495 | 0.6 | 21 |
| Schedule | 10,122 | 653 | 0.8 | 15 |
| Cost | inside Schedule | 668 | 0.9 | 12 |
| Site | inside Floors | 587 | 0.8 | 10 |
| A room picked, All settings open | 1,754 (2,517 for some rooms) | 687 | 0.9 | 24 |
| Library | a panel at the left | its own place at the left, 290 px wide; fits at 1440 x 900 | | 26 |
| Tags | 851 | 743 | 1.0 | 23 |
| Materials | a window | 586 | 0.8 | 25 |
| Outliner | a window | 646 | 0.8 | 19 |
| Scenes | on the 3D bar | 437 | 0.6 | 11 |
| Tracing | a hidden tab | 475 | 0.6 | 11 |
| Floors and Checks, both kept open | not possible | 769 | 1.0 | 29 |

| Other sizes | Needs, px | Shows, px |
|---|---|---|
| 1280 x 720, Checks | 570 | 597 |
| 1280 x 720, Floors, 40 storeys | 525 | 597 |
| 1280 x 720, Overview, assistant open | 545 | 597 |
| 1280 x 720, a desk picked, Overview | 705 | 597, so it scrolls |
| 1920 x 1080, Floors | 455 | 957 |
| iPad upright, Floors, 40 storeys | 986 | 995 |
| iPad upright, a change waiting | 972 | 995 |
| iPad on its side, Overview | 655 | 705 |
| iPad on its side, Checks | 691 | 705 |
| Phone, Draw | 290 | 290 |
| Phone, Library | 753 | 290, so it scrolls |
| Phone, Details of a room | 290 | 290 |
| Phone, Overview | 290 | 290 |
| Phone, Floors, 40 storeys | 729 | 488, so it scrolls |
| Phone, Checks | 626 | 488, so it scrolls |

## 3. The map

**Top bar:** name and saved state; floor, 2D, 3D, Walk, Building; Undo, Redo; Search; **Drawings**; Save; menu.

| Left, 290 px, only while open | Middle | Right, 308 px |
|---|---|---|
| **Library**, only when opened. The assistant is the bubble and floats | The drawing. Top left three pills: Show (one trade), View, and Ceiling in 2D or X-ray in Building. Foot: 13 tools and More; the measurements box above them | **What is picked** (Entity Info). Under it **Overview**, or the panel you opened |

| Overview line | Opens |
|---|---|
| Floors | the list, + Floor, + Basement, heights for the whole building |
| Outside | style, front, windows, roof, crown, terraces, columns below, shape |
| Structure | column grid, sizes, usual wall, score |
| Services | one line a trade: laid out or not, Lay out, only this, draw by hand |
| Rooms, or Homes | areas, zones, ranks; or types, mix, each home, kit figures |
| Checks | the one list: To fix, Settle (guessed values), Not drawn, Comments, Accepted |
| Schedule | totals and the names of the lists; each opens wide |
| Cost | way of costing, rate, area. No figure without the person's own rate |
| Site | plot, map, north, height above sea, axes |

**Trays under Overview**, as in SketchUp: Tags, Materials, Outliner, Scenes, Comments, Tracing.

**Menu, four groups:** Files. This plan (SketchUp's Model Info). Settings (SketchUp's Preferences). Help.

**Rules**
1. One panel open at a time, and a button that keeps a second one open. No panel longer than its place in normal use. What is picked folds to one line by itself when the panel needs the room.
2. Every line says its value when shut.
3. The picked thing: at most four fields and one row of buttons. The rest is under All settings, one part open at a time.
4. A change says how many floors it reaches, before and after.
5. One name for each trade everywhere: Architecture, Structure, Mechanical, Electrical, Plumbing, Fire, IT, Site.
6. The right side hides with key I or its small arrow.
7. An empty panel says one sentence and has one button.
8. No text under 12 px. At 200% zoom nothing is lost; below 900 px wide the app uses the iPad or phone layout.
9. Keys: opening a panel puts the focus on its heading; Back returns it to the line it came from; a window keeps it inside; Escape closes and returns it. F6 jumps between top bar, Library, tools, assistant and right side. The tools, the views and the floor list are one Tab stop each, with arrow keys inside. Rows of a table and comments are real buttons. The Outliner is the way to pick a thing by keys alone. Shift+F10 opens the right-click menu.
10. The app never moves the view, or opens a panel, because something was only picked.

**Phone:** five in the bar: Select, Draw, Library, Details, Overview. One sheet, three heights (a line, half, full), the same on every tab. **iPad upright:** the right side stays; the bubble stands over the tools.

## 3a. Checks, the one list

- **To fix**: faults, by trade, one line a fault however many floors it is on. Open one: **Fix** or Lay out first when the app can do it, Show, Ask, Comment, Accept. "Fix all" stands at the head.
- **Show** does four things: opens the right floor, sets the Show pill to the trades in question, outlines both things, and leaves the list open.
- **A crossing** stands under both trades, marked "with Structure", and counts once in the total. It gives the sizes, the heights, the overlap and which one moves, and has Duct under and Duct over.
- **What did not run** opens from the foot: exits (Mark exits, Show distances), water pressure, solar panels when the roof has some. An empty list says "Nothing found. 2 checks not run", never only "Nothing to fix".
- **Fixed** is a list too, with Open it again. Accept has "Accept all like this".
- **Accept** asks "Why is it all right?" and keeps the reason, the name and the date. The fault moves to Accepted. It comes back if the drawing changes there. Take back undoes it.
- **Settle**: only after a sales kit. Values the kit did not give. "It is right" or Change, one by one.
- **Not drawn**: parts nobody has drawn yet. Not counted as faults, so the number in Overview is only what is wrong.
- **Comments**: the comments on the drawing. The tray Comments shows the same ones. They are not counted as faults.
- Foot: what passed, and "Limits, gaps, who moves".
- **Old plans**: accepted issues, reasons, rounds and comments of the Review tab are read as they are and shown here. The plan file does not change, so an old version still opens it. This is what makes going back possible after the lists are joined.

## 4. What moves where

The full list, control by control (162 rows), is in the report, put right for the bubble and the Library; it came from section 9 of `proposal-first.md`. It holds, with these changes: Search stays in the top bar; Pin and Library stay in the toolbar; no "Used for" on a floor; a run opens to small numbers.

| What people use | Today | New | Found by an old user? |
|---|---|---|---|
| One floor's height, ceiling, front | its card in Floors | pick its line, at the top right | yes |
| Up, down, copy, unique, delete a floor | its card | the floor's buttons, right-click; drag the line | yes |
| Heights for every floor | Floors, third block | Floors, line Whole building | yes |
| **Facade, roof, crown, terraces, shape** | Floors | **Outside**, or press the front | **not at first** |
| **North, height above sea** | Floors, first lines | **Site** | **not at first** |
| **Column grid, beam sizes** | Floors, near the foot | **Structure** | **not at first** |
| **Lay out ducts, sprinklers, electrical** | inside the Services drawing tool | **Services** | better than today |
| **Review tab** | its own tab | **Checks** | **not at first** |
| **Comments** | foot of Review | **tray Comments**, and the pin | **not at first** |
| **Which service moves, gaps** | Review, Settings | **foot of Checks** | **not at first** |
| **Security tab** | hidden behind Checks | **Rooms, Security** | **not at first** |
| **Cost** | in Schedule | **a line of its own** | better than today |
| Tables of Schedule | one long column | Schedule, press a name, opens wide | yes |
| Library | open at the left | its button in the toolbar, opens at the left. Key K with SketchUp keys, L with StoreyBook keys | yes |
| Tags, Ceiling | toolbar | tray Tags; a pill in 2D. Ceiling has no key with SketchUp keys, where C is Circle | mostly |
| **Curve, Road, Fence, Carpentry, Section** | toolbar | **toolbar, More** | mostly |
| Scale, Offset, Tape, Arc | Search or a key only | toolbar, More | better than today |
| **Colours, wall thickness, new wall type, ranks** | Settings | **This plan, Structure, Checks** | **not at first** |
| Drawing sheets | menu, row 17 | top bar, Drawings | better than today |
| Rank box, array, save to library in every room or desk | open on the panel | All settings, shut | yes |
| Snapshots, report card | menu | menu, Files; Drawings, Reports | yes |

**For the bold ones:** Search answers to the old name and to what people say (facade, print, exits, home mix, north). With everything moving at once the tabs are gone, so there is no old place to leave a note in. Instead the first start shows one card, "Things have moved", with six lines and a link to each, and it can be opened again from Help. For two versions, a line in the place left behind says where it went, for example in Floors: "North is now in Site", with a link. The guide and the tutorial change in the same step.

**Newer than the 162 rows, placed here:** Path and Paving (More, and Site); fire protection buttons (Services, Fire); the cards with other options (Options, beside Accept); finishes for the detailed drawings (Drawings). The inventory must be run again on main before step 1.

**Nothing people use is meant to be removed.** This is a promise to be proved at step 7 by the inventory script, not a fact yet. Repeats go: the tutorial button from 7 places to 2, the list of faults from 7 to 1.

## 5. Where it differs from SketchUp, and why

| Different | Why |
|---|---|
| The assistant is a round bubble that can be dragged anywhere | talking is the main way of working; SketchUp has only a button that starts one |
| One panel open at a time, and one more kept open | a stack of open trays is what made the panels long. SketchUp's own users asked for this in 2018 and twice in 2026 |
| A list of floors | SketchUp has no floors. It is made to look like Tags: a line, a press, a right-click |
| Tools along the foot, not down the left | as today; the left is where the Library opens |

Kept: Entity Info at the top right, trays by SketchUp's names, all keys, the measurements box, axes and colours, click, double-click, right-click. The right-click menu becomes the full one with both sets of keys.

## 6. The build, as one version

It is built whole and goes out at once. It is still built in steps, because each step can be tested alone.

### The switch
- One setting, **New layout**, off in every build at first. With it off the app is today's app, control for control. This is checked: the whole old gate runs with it off.
- **On the preview site** the owner turns it on in Settings, "New layout (trial)", or by a link that ends in `#layout=new`. `#layout=old` turns it off. It is remembered on that computer.
- **On the live site** the line does not show and the link does nothing, until the version that ships it.
- So the steps can merge to main one by one on a green gate, and `release` can still take other work from main in the meantime, because the switch is off there.
- Both layouts read and write the same plan. No step may change a plan file. The optional name of a floor is the one addition, and old versions pass over it.
- Old ids and data names of the controls stay, and one helper opens the right line first, so the old checks run in both layouts (24 check files press Floors, 20 Schedule, 11 Checks, 13 Review, 37 Selection). No check is made weaker.

### The order

| Step | What | Files | What must be true | Risk |
|---|---|---|---|---|
| 0 | Faults that are there whatever the layout: the wall between two rooms, a closed fence that is not a plot, Paint silent on a front, the exit map not shown in Building, the sprinklers button, the message over the floor list on a phone, issues of a run not kept. **These go out in the next ordinary version, no switch** | as in version 1 | each has a check that fails today | small; the shared wall needs care |
| 1 | **The frame.** The switch; the right side with what is picked, Overview, panels, back and keep open; the bubble as it is; the Library at the left; toolbar of 13 with More; pills; top bar. The panels hold today's contents at first | new `700-frame-*.js`, `head.html`, a style file of its own under `[data-layout=new]` | nothing overlaps at 1280, 1440, 1920, iPad both ways, phone; with the switch off not one pixel moves | large in looks, small in data |
| 2 | **Floors, Outside, Structure, Site** split up | `660-floors.js`, new `661`, `662`; `471`, `493`, `650`, `463`, `640`, `492`, `498` | 3, 5, 20 and 40 storeys and 40 all different: every line in sight; a height set on a run changes those floors only and is one Undo | middle |
| 3 | **What is picked**, short, and All settings; picking a front or a floor in Building; right-click menus | `230`, `260`, `390`, `430`, `450` | Delete in sight for every kind of thing; all keys in all views | large: a click in Building no longer opens the floor |
| 4 | **Checks**, the one list | `170`, `453` to `456`, `463`, `467`, `474-*`, `475-*`, `477`, `592`; new `171-checks-list.js` | the same faults as the two old lists, counted one by one; accepted ones and comments of old plans are there; the number is the same everywhere | middle: a fault must never vanish in a join |
| 5 | **Services** out of the drawing tool; **Rooms** with Security and Ranks; **Homes**; **Cost** | `150`, `468`, `473`, services files | each control of the inventory is reached | middle |
| 6 | **Schedule** and its wide lists | `280`, `472`, `473`, `468`; new `281` | every row and total of the CSV is the same as before | small |
| 7 | **Trays**, menu in four groups, This plan, Settings, Drawings with files and reports | `200`, `420`, `390`, `340`, `310` | every control of section 9 is found by the inventory script | small |
| 8 | **The assistant**: the bubble, the talk out of it, the card with Accept by it; the start card with the plot and the kit; builds end on the finished building | `490` to `589`, `492-ease-start.js` | the bubble is where the person left it; the talk covers no tool; every sentence suggested runs with no AI and is not refused; own AI by the connector shows the same card and no box | large in looks, small in data |
| 9 | **Phone and iPad**: one sheet, three heights, five buttons | `370`, `head.html` | the sheet is never under 262 px once pulled up; a room's width shows without scrolling | middle |
| 10 | **Words**: Search finds old names and what people say; "Things have moved"; guide, tutorial | `600`, `400`, the guide | every old heading is found | small |

Merge the condominium work before step 2: it adds four blocks to the Floors panel.

### How the owner tries it whole
1. After step 1 the switch is on the preview site. It is rough, and only for a first look.
2. After step 10: all ten jobs of `journeys.md` are walked in the new layout, on a computer, an iPad and a phone, by the real controls, and the clicks and lengths are set against section 2. I do this first and report pass or fail.
3. The owner gets one link, a list of what to try, and the same plan in both layouts. The switch goes from one to the other in a second, with the plan open.
4. The owner's changes are made and tried again. The gate runs with the switch on and with it off.
5. The owner approves the release in that conversation. The new layout is then on for everybody.

### How to go back
- **One person:** for the first version after it ships, Settings keeps "Layout as before". It leaves in a later version, and only if the owner agrees.
- **Everybody, at once:** one line turns the switch off, and a release goes out as usual. No plan is lost, because both layouts use the same file.
- **One part only** cannot be taken back alone once it has shipped, except the keep-open button and the order of the lines, which are one line each.
- **Checks and Review:** the file keeps both sets as today, so the old tab still finds its issues. What cannot be undone is habit.

## 7. For the owner to choose

Nothing from the earlier versions is open. Panels, the phone, the one list and the bubble are decided. The report asks for the approval itself and for three small things, each with a default already drawn: where the Library opens, comments inside Checks as well as in their own tray, and how long "Layout as before" stays.

## 8. What is not known, and what still scrolls

- No person has tried it. The clicks are counted on paper, not walked. The bubble may add one press when it is closed.
- Heights are measured in the mock-up, not in the app. Real words are longer, so every panel must be measured again when built.
- **Still scrolls:** Checks, when one trade holds more than about a dozen faults (the worst case of the audit has 31 in one trade; the first six show, then "25 more, open wide"); Floors with more than about 50 floors all different; Floors on a phone (532 px of lines in 366); every wide table that is longer than its window.
- Most figures in the mock-up are made up; those of the Example office are the app's own.
- Every panel and tray is now drawn, with dark, iPad both ways and the right-click menus. The windows that stay as they are today (map, kit form, snapshots, programme, floor planner) are not drawn again.
- With one's own AI, the talk happens in that AI's window. StoreyBook shows what it did, but cannot start it.
