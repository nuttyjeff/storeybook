# StoreyBook, organised again: the plan

26 December 2026. A design. Nothing in the app was changed.
Drawn in `mockup.html` (one file; press the names at the top, the button Today / New, or key T; arrow keys change screen). Pictures: `shot-*.png` in the same folder.
Built on the audit (`inventory.md`, `journeys.md`, `others.md`) and three proposals (`proposal-first.md`, `proposal-selected.md`, `proposal-work.md`).

## 1. How people will use it

You tell the assistant what you want, at the left. The building stands in the middle. What you picked is at the right, always at the top and always short: its name, its sizes, its buttons. Under it is the whole building in nine lines: Floors, Outside, Structure, Services, Rooms, Checks, Schedule, Cost, Site. Each line says one fact, so often you need not open it. Press a line and it opens. Press the arrow and you are back.

You look, you press what is wrong, and you change it by hand or in words. Press a front, a floor, a room or a desk, in the plan or on the building. One click picks it, a double-click goes in, a right-click gives its menu, as in SketchUp. The assistant knows what you picked, so "make this higher" is enough.

Floors are a list, one line a floor. Typical floors that stand together are one line, so forty storeys fit on one screen. Pick a line and its sizes are at the top. The panel says how far a change goes before you make it.

What is wrong is in one list, Checks. The same fault on five floors is one line. Press it and the drawing goes there; the list stays.

Long tables open wide, where they can be read. Drawings has its own button. On a phone the same things sit in one sheet that you pull up to half or full.

The thinking is done by the AI. StoreyBook holds exact tools, and everything can still be done by hand without an AI.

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
- From "by stage": the switch "All 16 / Only L12"; the picked thing shows its own problems; Search answers to old words and shows where a thing moved; the build order that starts inside today's tabs.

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

"New" is the whole right side, with what is picked counted in, measured in the mock-up; 777 px show. Today 651 px show.

| Panel | Today | New | New, in screens |
|---|---|---|---|
| Floors, 3 storeys | about 4,060 (worked out) | 433 | 0.6 |
| Floors, 5 storeys, Example office | 4,783, 114 controls showing | 418, 19 controls | 0.5 |
| Floors, 20-storey condominium | 11,920, 391 controls | 466, 21 controls | 0.6 |
| Floors, 40 storeys and 2 basements, a run picked | about 17,400 (worked out) | 670, 28 controls | 0.9 |
| the same, one floor of the run picked | the same | 756 | 1.0 |
| Floors, 40 all different | the same | 775 | 1.0 |
| Checks, six faults on show | 3,596 | 640 | 0.8 |
| Schedule | 10,122 | 653, and tables open wide | 0.8 |
| A room picked, All settings open | 1,754 (2,517 for some rooms) | 739 | 1.0 |
| Phone: what shows of a panel | 84 px | 262 to 488 px of sheet | |

Step 1 alone, inside today's tabs (651 px show): 5 storeys 611 px and 20 storeys 640 px with the tabs counted, so both fit. With the run of 17 opened and one floor picked it needs 758 in 651. With 40 storeys about 800, worked out. Every floor line is in sight in all of them; what scrolls is the four lines at the foot.

## 3. The map

**Top bar:** name and saved state; floor, 2D, 3D, Walk, Building; Undo, Redo; Search; **Drawings**; Save; menu.

| Left, 320 px | Middle | Right, 308 px |
|---|---|---|
| **Assistant**: the talk, a card for each change with Show and Undo, the box. Can be made a bar | The drawing. Top left three pills: Show (one trade), View, X-ray. Foot: 13 tools and More | **What is picked** (Entity Info). Under it **Overview**, or the panel you opened |

| Overview line | Opens |
|---|---|
| Floors | the list, + Floor, + Basement, heights for the whole building |
| Outside | style, front, windows, roof, crown, terraces, columns below, shape |
| Structure | column grid, sizes, usual wall, score |
| Services | one line a trade: laid out or not, Lay out, only this, draw by hand |
| Rooms, or Homes | areas, zones, ranks; or types, mix, each home, kit figures |
| Checks | the one list: To fix, Settle (guessed values), Not drawn, Accepted |
| Schedule | totals and the names of the lists; each opens wide |
| Cost | way of costing, rate, area. No figure without the person's own rate |
| Site | plot, map, north, height above sea, axes |

**Trays under Overview**, as in SketchUp: Library, Tags, Materials, Outliner, Scenes, Comments, Tracing.

**Menu, four groups:** Files. This plan (SketchUp's Model Info). Settings (SketchUp's Preferences). Help.

**Rules**
1. One panel open at a time, one scroll bar, and no panel longer than its place in normal use.
2. Every line says its value when shut.
3. The picked thing: at most four fields and one row of buttons. The rest is under All settings, one part open at a time.
4. A change says how many floors it reaches, before and after.
5. One name for each trade everywhere: Architecture, Structure, Mechanical, Electrical, Plumbing, Fire, IT, Site.
6. The app never moves the view, or opens a panel, because something was only picked.

**Phone:** five in the bar: Select, Draw, Ask, Details, Overview. One sheet, three heights (a line, half, full), the same on every tab. **iPad upright:** the right side stays; the assistant is a bar until wanted.

## 4. What moves where

The full list, control by control (162 rows), is section 9 of `proposal-first.md`. It holds, with these changes: Search stays in the top bar; Pin stays in the toolbar; no "Used for" on a floor; a run opens to small numbers.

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
| **Library** | open at the left | **tray**, key L as now | **not at first** |
| Tags, Ceiling | toolbar | tray Tags; View (key C) | mostly |
| **Curve, Road, Fence, Carpentry, Section** | toolbar | **toolbar, More** | mostly |
| Scale, Offset, Tape, Arc | Search or a key only | toolbar, More | better than today |
| **Colours, wall thickness, new wall type, ranks** | Settings | **This plan, Structure, Checks** | **not at first** |
| Drawing sheets | menu, row 17 | top bar, Drawings | better than today |
| Rank box, array, save to library in every room or desk | open on the panel | All settings, shut | yes |
| Snapshots, report card | menu | menu, Files; Drawings, Reports | yes |

**For the bold ones:** Search answers to the old name and to what people say (facade, print, exits, home mix, north). For two versions, a line in the place left behind says where it went, for example in Floors: "North is now in Site", with a link. The guide and the tutorial change in the same step.

**Nothing people use is removed.** Repeats go: the tutorial button from 7 places to 2, the list of faults from 7 to 1.

## 5. Where it differs from SketchUp, and why

| Different | Why |
|---|---|
| The assistant has a lasting place at the left | talking is the main way of working; SketchUp has only a button that starts one |
| One panel open at a time | a stack of open trays is what made the panels long. SketchUp's own users asked for this in 2018 and twice in 2026 |
| A list of floors | SketchUp has no floors. It is made to look like Tags: a line, a press, a right-click |
| Tools along the foot, not down the left | as today; the left is the assistant's |

Kept: Entity Info at the top right, trays by SketchUp's names, all keys, the measurements box, axes and colours, click, double-click, right-click. The right-click menu becomes the full one with both sets of keys.

## 6. The build, in slices

Each slice can go out alone and be taken back alone. No slice changes a plan file, but for the optional floor name in 1A, which old versions pass over.

**How to keep the checks honest.** Many old checks press these panels: 24 check files use the Floors panel, 20 Schedule, 11 Checks, 13 Review and 37 Selection. So the ids and data names of the controls stay the same, and one helper opens the right line first. No check is made weaker.

### 0. Faults, whatever the layout
The wall between two rooms; a closed fence that is not a plot; Paint that fails in silence on a front; the exit map not shown in Building; the button that promises sprinklers; the message over the floor list on a phone; Review listing issues of a run not kept; "0 items" on typical floors of a condominium. **Risk:** small, but moving a shared wall must not break rooms with corners on it.

### 1. The long panels, inside today's tabs
The tabs stay. Three parts, each can go out by itself.

**1A Floors.**
- What: + Floor, + Basement at the top; the line Whole building (six heights); one line a floor, runs joined, tens when more than 16 lines are left; the picked floor under the list with the switch; then Outside, Structure and grid, Windows, Site as lines, one open at a time. In 2D a press on one floor opens it; a run is only picked, because it is many floors. In Building a press only lights them.
- Files: `660-floors.js` (panel drawing cut out of it), new `661-floors-list.js` and `662-floors-one.js`; the blocks of `471-shape-form.js`, `493-building-style.js`, `650-column-grid.js`, `463-struct-b-frame.js`, `640-windows.js`, `492-cmpb-outside.js` and, with the condominium work, `498-outside-*` become folds, unchanged inside; `400-tutorial.js`; `600-command-search.js`; the guide.
- Checks: with 3, 5, 20 and 40 storeys, and 40 all different, every floor line shows without scrolling, and the tab is never longer than 1.3 screens; a height set on a run changes those floors only and is one Undo; a wall changed on a typical floor still changes them all; every control of the inventory can be reached.
- Risk: middle. A change to 16 floors by mistake (the words, the message and Undo answer it). Clash with the condominium work, which adds four blocks here: merge that first.

**1B Checks.**
- What: one line a fault, floors joined ("L2 to L5"), grouped by trade, one group open; what passed is one line; the score, limits and codes fold. Uses the joining Review already has.
- Files: `170-draw-3d.js` (draws the tab), `453` to `456-services-*`, `463-struct-c-checks.js`, `467-electrical-checks.js`, `474-review-merge.js`; new `171-checks-list.js`.
- Checks: the same faults as before, counted one by one; under one screen as it opens with the example, with the design team's result and with the condominium; a press goes to the thing and the list stays.
- Risk: small to middle. A fault must never vanish in a join: the count of parts is checked against the old list.

**1C Schedule.**
- What: totals and the names of the lists; a press opens one list wide, This floor or Whole building; the same item in several sizes is one row that opens; Cost is a line of its own at the top.
- Files: `280-schedule.js`, `473-cost-plan.js`, `472-takeoff.js`, `499-wall-types-3-ui.js`, `468-homes-c-schedule.js`; new `281-schedule-wide.js`.
- Checks: every row and total of the CSV is the same as before; the panel is under one screen; a press on a row shows the thing, and Back returns to the row.
- Risk: small. The figures are not touched, only where they are drawn.

**1D Search words.** Facade, print, exits, layout, home mix, north, and every moved heading, opened and scrolled to. Files: `600-command-search.js`. Risk: small.

### 2. What is picked, and the phone sheet
- What: name, four fields and buttons first; the rest under All settings, one part open; the rank box only where ranks are used; a home short, above its room; its own problems on one line. The phone sheet gets three heights, the same on every tab.
- Files: `230-tools-pointer.js` and the makers of the Selection panel, `370-phone-shell.js`, `head.html` (sheet heights).
- Checks: the width of a room shows without scrolling on a phone; the sheet is never under 262 px once pulled up; Delete is in sight for every kind of thing.
- Risk: middle. 37 check files press this panel.

### 3. The building can be picked, and has places
- What: in Building a click picks a front or a floor and stays in 3D, double-click opens, right-click and Paint work. The Overview with its nine lines takes the place of the tabs. Outside, Structure, Services and Site become panels. Services comes out of the drawing tool.
- Files: `430-view-3d.js`, `450-building-view.js`, `260-inspector.js`, `390-sketchup.js`, new files for Overview, Outside, Services, Site.
- Checks: each of the ten jobs walked again and compared with section 2; all keys in all views.
- Risk: large. A click in Building no longer opens the floor. Say so on the first click.

### 4. One list for what is wrong
- What: Review, the Floor planner's checks, the design team's issues and "Check this plan" join Checks. Settle holds guessed values. Comments get their tray. Security goes to Rooms, painted on.
- Files: `474-review-*`, `475-team-*`, `477-team-view.js`, `150-security-zones.js`, `592-kit-guess.js`.
- Checks: the number in Overview, on the floor lines and in the report card is the same number.
- Risk: middle. The assistant and the connector read these lists too.

### 5. The assistant beside the panel
- What: its own column, or a bar; Library, Tags, Materials, Outliner and Scenes as trays; toolbar of 13 with More; pills Show, View and X-ray in place of the two-row bar; the plot on the start card; builds end on the finished building; Accept the rest.
- Files: the assistant's panel (`490` to `589`), `200-library-panel.js`, `420-layers.js`, `492-ease-start.js`, `498-xray-*`, `head.html`.
- Checks: nothing overlaps at 1280, 1440, 1920, iPad both ways and phone; every tool of the old toolbar is in the new one or under More.
- Risk: large in looks, small in data.

### 6. Menu, This plan, guide
- What: the menu in four groups; the plan's own facts out of Settings; Drawings in the top bar; "moved to" notes; guide and tutorial.
- Files: `340-menus-settings.js`, `400-tutorial.js`, `310-save-open.js`, the guide.
- Risk: small.

## 7. For the owner to choose

**1. Do the changes go out in pieces, or all at once?**
What it is: the plan has seven slices. Slices 1 and 2 shorten the panels but leave every tab where it is. Slices 3 to 6 move things.
- *Two goes (recommended).* The short panels go out with the next version. The moves go out together later. People get the relief now and learn new places once.
- *One by one.* Fastest to use, but something moves in every version.
- *All at once.* One change, but the long panels stay until all is ready.
It can be changed at any time; nothing is built that needs the later slices.

**2. Is the assistant open when StoreyBook starts, or a bar at the foot?**
What it is: the assistant gets a place at the left. Open, it takes 320 px, and 54% of a 1440 px window is left for the drawing. As a bar it leaves 77%.
- *Open, and it stays as the person leaves it (recommended).* It is the main way of working and people see it at once. On windows under 1,280 px and on iPads it starts as a bar.
- *A bar at first.* More drawing, but new people may not see what StoreyBook is for.
One line to change later.

**3. Do Checks and Review become one list?**
What it is: today Checks can say "none found" while Review says "44 open", because each looks for itself.
- *One list called Checks (recommended).* One number everywhere. Accept with a reason, rounds and comments stay. People who know the Review tab have to find it once.
- *Keep two.* Nothing to learn, but two answers to one question.
Hard to split again once joined, because the lists share their numbers.

**4. Are the four differences from SketchUp in section 5 acceptable?**
The one people will feel is "one panel open at a time".
- *One at a time, with a pin that keeps a second one open (recommended).*
- *Leave them all open, as SketchUp does.* More familiar, but the long scroll comes back.
Can be changed later; the pin gives the old way.

**5. How should a plan get from the computer to the phone?**
Today only by sending the file. It needs storage or accounts, so it means Cloudflare settings and cost. It is not in this plan.
- *Leave it for now (recommended)*, and decide it by itself.
- *Plan it next.*

## 8. What is not known, and what still scrolls

- No person has tried it. The clicks are counted on paper, not walked.
- Heights are measured in the mock-up, not in the app. Real words are longer, so 1A to 1C must be measured again when built.
- **Still scrolls:** Checks, when one trade holds more than about a dozen faults (the worst case of the audit has 31 in one trade; the first six show, then "25 more, open wide"); Floors with more than about 50 floors all different; Floors on a phone (532 px of lines in 366); every wide table that is longer than its window.
- Most figures in the mock-up are made up; those of the Example office are the app's own.
- Structure, Services, Cost, Site, Homes and the trays are described, not drawn. Dark mode, iPad on its side and the right-click menu are not drawn.
- With one's own AI, the talk happens in that AI's window. StoreyBook shows what it did, but cannot start it.
