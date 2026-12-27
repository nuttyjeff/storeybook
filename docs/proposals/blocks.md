# Several blocks on one site: design

24 Dec 2026, second version, corrected after a review. Design only: no code was changed. Read in `scratchpad/interview` (`ws/n13-interview`, HEAD 1afd915, still moving) and `scratchpad/batch8`. Line numbers will drift; function names are given for that reason. Section 15 lists the review's faults, what was changed, and what was not accepted and why.

Marks. **Measured**: a number from a run. **Read**: seen in the code. **To check**: believed, not proved; the slice that needs it must prove it first.

Words. A **block** is one building. The **site plan** is the drawing that holds the blocks and everything outside them. A **starting value** is a number the app begins with, not a rule, and is labelled so wherever it shows.


**27 Dec 2026, what is built.** By hand: slices 1a, 1b and the Building view of slice 2. For a linked AI: `design` with `brief.blocks` (584-ai-site-1 to -4): each block from its exact list of rooms, set out round the square with the road first (slice 3), designed whole with its own plant (slice 6), as one preview with one Undo. One drawing set (slice 8, 584-ai-site-6-sheets.js) and a review of the whole site. Not built: the app's own questions for blocks (5), storage (4), one cost total (7), IFC of a site (8), walking the site (9), and Campus's roads and links in the Building view.

---

## 0. In short

- **Every block stays a whole plan, as today.** Planner, structure, services, cost and sheets work on one building at a time and are not rebuilt.
- **The site is one more plan.** It has a ground and no rooms. Each block stands on it as **one object that points at a block's plan**, as a SketchUp component stands in a model.
- **Two identical sleeping blocks are two copies of one plan**: designed once, stored once, changed together. "Make unique" separates them. Men in one and women in the other are still copies (section 3).
- **One Undo history for the whole site**, in which one step can hold several plans (section 5). It comes first, because Make a site, Make unique and the design run all need it.
- **The app can place the blocks itself.** Tried again with sizes worked out by the app: a camp for 200 goes on 160 x 110 m with a road able to reach every block, and does **not** go on the 50 x 40 or 100 x 60 m that the interview offers today.
- **Nine slices.** The first is useful alone. Slices 5 and 6 go to main together.
- **Three choices for the owner** (section 14).

### Why the site is an ordinary plan

| | A new record above the plans | The site as a plan |
|---|---|---|
| Autosave, My plans, two windows in step | built again | already there (more to do for size: slice 4) |
| Drag, snap, turn, copy, typed distance, guides | built again | already there |
| Boundary, square, car park, roads, height | moved to a new home | stay in `S.bld.siteplan` and the ground objects |
| Site plan sheet A-050 | rewritten | already drawn from the open plan |
| An older app opening the file | loses the site | opens it as a plan; each block shows as a named rectangle (to check in slice 1) |

---

## 1. What the person sees

1. **They type** "a training camp for 200 recruits with accommodation, a cookhouse, a training block, a headquarters and a parade square".
2. **The interview** asks what is missing. At a camp's first card: "Separate blocks, or one building?"
3. **The blocks card** shows a filled-in list: each block, what is in it, for how many people, how many storeys.
4. **The brief** has the block list, a sketch of the site to scale, what was assumed, and what is not checked. Two buttons:
   - **Set out the blocks**: plain boxes on the site, in about a second, to be pushed about first.
   - **Design the whole site**: sets them out if they are not, and designs each one.
5. **The site appears first**, as boxes. Each box turns into its building as it is finished. The panel reads "Cookhouse done. Training block, 3 of 4: Mechanical". **Stop** keeps the finished ones.
6. **The result is one preview**: one Accept, one Undo.
7. **Double-click a block** to go in. The other blocks stay, in grey. **Esc**, a click outside, or "Site" in the top bar comes back.
8. **Report card, cost and drawings** on the site: a row for each block, then the site.

A site is **one tab**. Inside a block the bar reads `Training camp › Cookhouse`; "Training camp" is a button. Plans that have nothing to do with the site keep their own tabs and are never counted (today every open tab counts as a building: `campusRows`, 470).

---

## 2. The questions

Only for a camp, for "Several of these" with three parts or more, and when the words ask for several buildings. Nobody else sees any of this.

| Question | Now | Then |
|---|---|---|
| `one` | "I draw one building for now, not separate blocks. How shall I start?" | **"Separate blocks, or one building?"** Why: "Separate blocks each have their own stairs, services and drawings." Separate blocks (marked at the start) / One building with everything / Only one of the blocks. Skipped when the words settle it |
| `block` | which one block | unchanged, only under "Only one of the blocks" |
| **`blocks`** (new, a list like the rooms card) | – | **"These are the blocks. Change what is not right."** A row each: name, holds, people, storeys. Add, remove, "two of these" |
| `storeys` | one figure | **left out**: a column of the list |
| `rooms` | one list | the same list, under a heading for each block. A room can be moved to another block |
| `near` | rooms near each other | **left out** for separate blocks |
| `plot` | "About 50 x 40 m", "About 100 x 60 m", draw it | **first answer worked out from the blocks**: "A site big enough: about 160 x 110 m, assumed", then draw it, or type it |
| `setback`, `front`, `height`, `outside`, `square`, `lots`, `parkkind` | once | unchanged, once for the site |

Camp today: 8 cards. Then: 8 (`military, one` · `students, staff` · `sleepwho, menwomen` · `blocks` · `rooms` · `plot` · `height` · `outside`).

**The size offered** is the smallest of a list of sizes, 3 to 2 and 10 m apart, on which the placing of section 4 holds the blocks, the road and the usual things outside. A size the person types is tried at once, and the card says before anything is designed: "On 100 x 60 m the training block, the headquarters and the car park do not fit. It needs about 160 x 110 m."

**Several buildings read from the words** (`ivBlocksSaid`, slice 5). Today these are taken for one building (run): "a campus with a library and two teaching blocks" is read as a community building, "two office blocks on one site" as an office, "a school with a classroom block, a sports hall and a hostel block" as a school, "three warehouses and an office on one site" as a factory. The new reading needs two buildings or more, by number ("two office blocks") or by name ("a library and a hostel block"). It must not start for "an office block", "a teaching block with a library", "block walls" or "3 storeys".

**Never asked, always said on the brief**: 10 m between blocks (starting value); flat ground; no fire separation check; each block has its own plant; civilian codes only for a camp.

**Read from the words**: "two accommodation blocks", "the cookhouse is single storey", "headquarters by the gate", "blocks 15 m apart".

Nothing in slices 1 to 9 needs the AI. Any changed wording sent to an AI goes behind `AIN(new, old)`.

---

## 3. How people and rooms are shared out

`ivBlocks(d)` returns `[{key, name, use, people, rooms, storeys, copies, tags, near, src}]`, from today's room rows (`ivRows2`) and starting values (`IV_START`).

**A camp**

| Block | Gets | Sized for |
|---|---|---|
| Accommodation | dormitories, showers, laundry, lounge | beds |
| Cookhouse | dining hall, kitchen | seats: half of everyone at once (`IV_START.eat`, starting value), rounded up to 10 |
| Training | classrooms, lecture theatre, auditorium, staff room | trainees at once, and instructors |
| Headquarters | offices, meeting rooms, stores, reception, server room, medical room | staff at desks |
| Other (workshop, gym, clinic, hall) | its own rooms | what the person says |

**A campus, a school, or mixed buildings.** No camp table: the blocks are the buildings the person named, and each is an ordinary interview of its own kind (teaching block as a school, library or sports hall as a community building, hostel as a hostel, office block as an office). Rooms named beside a building go in it. A number given for all of them is shared equally between like blocks, and said.

**A room nobody can place** goes to the main block and is listed on the brief: Headquarters in a camp, otherwise the block with the most floor area.

**Example, measured with today's functions** (200 recruits, nobody else named): 25 staff; 200 beds, **18 rooms of 12** (men and women apart is the starting answer, 9 and 9); 8 classrooms of 25; a dining hall for 120.

| Block | Floor area | Storeys | One floor |
|---|---|---|---|
| Accommodation, two of 100 beds | 1,350 m² each | 2 | 31.9 x 21.3 m |
| Cookhouse | 460 m² | 1 | 26.3 x 17.6 m |
| Training | 1,310 m² | 2 | 31.4 x 20.9 m |
| Headquarters | 510 m² | 1 | 27.7 x 18.5 m |

**Rules of the split**
- **Every room is in exactly one block.** The check: rooms and beds over all blocks equal the brief.
- **Toilets, stairs, lifts, plant** are not shared out. The planner gives each block its own.
- **A block's people are its own busiest time**, so the blocks add up to more than the camp. The site row says both figures and why.
- **One use for each block**, so one exit table for each.
- **More beds than the height limit allows** on a floor of the starting size (`SP_START.floor`, 1,000 m²): another accommodation block, as a copy.
- **Men and women apart, half and half, with two or any even number of accommodation blocks**: one plan with plain room names ("Dormitory 1", "Shower room"), and "men" or "women" **kept on the placed copy**, not in the plan. So the usual camp really does have two copies of one design. An uneven split gives two designs. One block only: by floor, as today (`ivStack`).
- **Storeys**: the fewest that hold the rooms on floors of up to 1,000 m², never over the site's height (`siteFloors`). The cookhouse starts at one.

### From a block's share to its design

Each design has **an interview record of its own, already confirmed**, in the form the interview uses now, kept in `S.blocks.defs[pid].iv`:
- `text`: words the app writes ("Cookhouse: dining hall and kitchen, 1 storey"), never the camp's own sentence. So `wholeAsked` cannot report the car park in the cookhouse, or take marks off its card.
- `ans`: kind, its own rooms with every other room at 0, people, storeys, nothing outside, no plot. `ok` is `ivMark(...)` of the record, so `designMay` passes and nobody is asked twice.
- When a block is opened, `IV.by[pid]` is filled from the record. The record is the store: `ivKeep` holds only ten interviews in the browser.

**Tried today** with the camp's own "only one of the blocks" path and no new code: cookhouse, accommodation (100 beds) and training block each passed `designMay`, got exactly their own rooms, listed nothing as "asked for and not drawn", and were drawn in 0.2, 0.8 and 0.7 s (rooms only, one try). With the camp's sentence in place of its own words the cookhouse did report "40 car spaces". Three things must still change: the record's people were the whole camp's 225 and must be the block's own; the path writes a site part into the block's plan, which must be taken out; and the line "Only the dining block is planned" must go.

`wholeStart` works on the open plan only. Its middle becomes `blockRun(record, plan)`, which returns a designed plan and touches no tab. `wholeStart` and the site's queue both call it.

---

## 4. Placing the blocks

### Two trials

Both load the app's own functions (`siteFrame`, `siteWish`, `siteTry`, `siteRoad`) in Node, keep blocks 10 m apart, and price a block's place by its distance from the square. 50 x 30 m square, 40 cars, drop-off, guardhouse, made-up plots.

**The first** (`place.mjs`, `place.png`) used five block sizes **typed in by hand** (48 x 18, 48 x 18, 32 x 22, 45 x 20, 30 x 18 m), longer and thinner than the app makes them, and had no road to the blocks. Its "5 of 5" is not evidence for the feature.

**The second** (`place2.mjs`, sizes in `run/out.json`) takes the sizes from today's interview functions, and asks `siteRoad` afterwards whether a 6 m road could reach each block, one at a time.

| Plot | 60 recruits | 200 recruits | 400 recruits |
|---|---|---|---|
| 100 x 60 m (offered today) | 4 of 5, no car park | **3 of 5**, no car park | 2 of 5, no car park |
| 110 x 90 m | all; road to 4 of 5 | 5 of 5, no car park; road to 2 of 5 | 5 of 5, no car park; road to 2 of 5 |
| 160 x 110 m | all, road to all | all, road to all | all, road to all |
| 200 x 150 m | all, road to all | all, road to all | all, road to all |
| Five-sided, 2.4 ha | all, road to all | all, road to all | all, road to all |
| L-shaped, 2.4 ha | all, road to all | all; road to 4 of 5 | all; road to 4 of 5 |

0.03 to 0.20 s each; no gap under 10 m; everything inside the plot.

**What this proves, and does not.** The app's placing parts can be reused. It does not prove a **loop**: each road was tried alone, after the blocks were placed. The road takes the most land, so slice 3 lays it first and must repeat this table with it before the interview offers any size.

**Faults to fix in the real one**: no road reaches the blocks; the drop-off can land at the back with a road as long as the site; some blocks stand end-on to the square; headquarters can stand behind another block, away from the square; the car park can fill the side of the square; blocks stand 3 m from the square and the car park, which leaves no room for a road between them; and what is left out is chosen by size, not by sense.

### The method: `siteBlocks(sp, P, blocks)`

1. **Pattern.** With a square: round the square. Without: two rows along a road.
2. **The square** in the middle of the land, at three depths.
3. **The road first.** From the gate on the road side, 6 m wide (`SP_RULE.lanes`, two lanes of 3.0 m), a loop outside the ring of blocks, or a spine with a turning space where a loop does not fit.
4. **Blocks between the square and the road**, long side to the square, largest first. Headquarters nearest the gate, facing the square; cookhouse next to accommodation, its kitchen side to the road.
5. **Car park off that road**, near the gate and not on a side of the square; drop-off at Headquarters; guardhouse at the gate.
6. **When it does not all fit**, in this order: garden and court smaller, then the square smaller, if they are starting values; car park multi-storey if allowed; blocks taller, up to the height; two accommodation blocks into one. Nothing the person typed is changed. What remains is said, with only those ways out that were tried and work (`ivOutWays` does this today).
7. **Never drop a block silently.** One that does not fit stands outside the boundary, in red, with its reason.

### Gaps and rules, honestly

| Between | Figure | What it is |
|---|---|---|
| Block and block | 10 m | **Starting value**, `SP_START.gap`, already in the app. A figure typed by the person wins |
| Block and paving, block and road | 3 m, 2.7 m | the app's drawing sizes, `SITE_GAP` |
| Block and boundary | the setback given; ARC-57 (3 m) for offices and shops only | as today |
| Internal road | 6 m | the app's road width; more than the 4 m clear of ARC-37 |

- **Fire separation between blocks is not checked.** No rule on it is in `docs/rules`. The Fire Code must be read at source and queued for approval first. Until then the brief, the site rows and the sheet say: "The distance between blocks is a starting value. Fire separation is not checked."
- **Fire engine access is not checked either.** ARC-37 and ARC-49 are in use, but the accessway beside each block is not drawn. Said, not ticked.
- **Height**: one figure for the site (owner, X2). Every block's real top is measured, stair house included (`siteOver`). Flat ground is assumed and said.

### Every new number in this design

None is a rule. Slice 1 or the slice named puts them in one table in the code, and in `DECISIONS.md` for the owner to change.

| Number | Kind |
|---|---|
| 20 designs and 100 placed blocks on a site | app limit |
| An empty block is 20 x 12 m | starting value (`SITE_NUM.box`) |
| 10 m between blocks set side by side | starting value, the site plan's own figure (`SITE_NUM.gap`) |
| 6 designs in one run | app limit, from time |
| Cookhouse on one storey | starting value |
| Offered site 3 to 2, in steps of 10 m | starting value |
| Road within 10 m of every block | the app's own test in slice 3; never shown as a requirement |
| Marks weighted by floor area | the app's own choice (section 7) |

---

## 5. The data

### In the plans

Plan format stays 8, as with earlier added keys (`sheets`, `wallT`).

```
in the site plan
S.blocks = { v:1, defs:{ "<pid>": { name, no:"2", use, state:"box"|"done"|"stopped",
                                    iv:{...the block's confirmed interview record}, mark } },
             links:[ { id, a:"<object id>", b:"<object id>", level:"L2", w } ] }

an object on the ground
{ t:'item', cat:'Site', shape:'xblock', id, block:'<pid>', tag:'men', x, y, r, at:[bx,by], w, d, h }

in every block's plan
S.part = { site:"<site pid>" }
```

- **`S.blocks` is the mark of a site**, in whichever plan of a file it is found. A plan without it behaves exactly as now.
- **The box is worked out, never trusted.** What is true is where the block's own zero point stands on the site, `(x,y) − at turned by r`, and the turn. `x, y, at, w, d, h` are a copy made from the block's plan by one function, `blockFit()`, which keeps that zero point still. It runs after opening, after every Undo and Redo, on coming out of a block, and when another window changes a block; it makes no step. So an old width can never come back, and a block does not jump when a wing is added.
- **North belongs to the site.** A block's `S.north` is the site's north less the block's turn, set by the same function, and the dial inside a block says "Set on the site". It feeds the sun, the arrow, IFC and the names of the elevations as now. Copies at different turns: the block opens with the north of the copy that was double-clicked; sheets are in section 9.
- **Everything outside** (boundary, square, car park, roads, trees, map, height) lives in the site plan only.
- **Linkways and bridges are kept from Campus.** A road, sheltered linkway or bridge drawn by points is a ground object like today's Road. A link between two buildings names the two **objects** (not plan names, as Campus does), so it follows them and works for copies.
- `siteBuilding(a)` returns the blocks' outlines when the plan is a site, and `siteOver()` their tops.
- **Cleaning on opening** (`060`): `S.blocks` and `S.part` get their own cleaners and join `PLAN_KEYS`; today an unknown key is only checked for depth. Ids pass `SAFE_ID`, names are cut and escaped, the interview record is not read before slice 5, so until then it is left out on opening, and what reads it brings a cleaner of its own (`ivLift` passes a record marked `v:2` untouched), a link to an object that is not there is dropped and said. Both keys join `snapState` and `restoreState`.

### A military camp

No special handling: AI works in every block, as in any plan (owner, 24 December 2026: "no warning needed... don't limit what ai can do"). The guard that an earlier version of this paper asked for has been taken out of every section.

### One history for the site

Today each plan has its own `past`, a list of texts, and one AI preview. For plans of one site:
- **They share one `past` and one `future`**, held with the site, not with the tab. `applyTab` and `captureTab` point at it. About 40 places read `past.length` or push to it; they go on working because an entry is still a text.
- **An entry says whose it is** (`pid`), or holds **several plans at once**: `{group:[…], label}`. Undo puts back every plan in the entry and the view goes to the first. Undo in the site after an edit in a block goes into that block, as it goes to another floor now (owner, 15 Nov 2026).
- **Grouped steps**: Make a site, Add a block, Make unique, moving a room between blocks, and the design run. `siteStep(label, pids, fn)`.
- **Redo** is cleared for the whole site by any new step in any of its plans.
- **Trimming** needs nothing new: one list, one `UNDO_BUDGET`, and the oldest entry goes whole, so half a step cannot be left.
- **A plan is never thrown away by Undo.** Undo of Make unique leaves a plan that no block points at: it is kept in memory for Redo, not listed and not saved, and dropped when its step leaves the history.
- **Nothing else hides a plan** (independent review, 24 Dec 2026). Only a plan its open site lists is without a tab. One the list does not name, one that got an id of its own, and the blocks of a site that has closed are tabs of their own and are saved; the plan on screen is always one of the two. A plan that joins a site brings its own steps, and takes them with it when it leaves.
- **A step goes back whole or not at all.** When a plan it was made in is not open, or has left the site and been worked on since, the step stays where it is and the reason is said.
- **From another window**: `syncApply` and `campusSet` push into `t.past` directly; both go through one helper that adds the entry to the site's list. The writes of a grouped step carry one mark, so the other window joins them into one step.
- **The preview**: `AI.pending` gets the "before" of every plan in the step, kept with the site. Accept and Undo show in the site and in each of its blocks and act on all. Until then autosave writes the "before" of each (`planKept` for several plans). *Built in slice 6, with the design run: nothing before it makes a preview of several plans. Until then a preview belongs to the one plan it was made in, steps made in other plans meanwhile are kept, and a grouped step waits until it is accepted or undone.*

### Making a site from plans that are open

Those plans often have a boundary, a car park, trees or a map of their own.
- **Blocks are made from copies.** The plans the person had stay open, unchanged, in their tabs and in My plans. If the result is not wanted, close the site.
- The window lists the open plans with a tick for each. When any has something on the ground it asks: **"Whose ground does the site use?"** Each such plan with what it holds ("boundary, 20 cars, 6 trees"), or None. The one with the largest boundary is marked.
- That plan's ground (`siteplan`, boundary, `isSite` objects, map) moves to the site with its place and turn applied. **Every other block's ground is left out of its copy and named**: "Left in 'Office A': boundary, 12 cars". Nothing is drawn or priced twice, and nothing is lost.
- `S.site` places, `paths` and `links` from Campus are carried over.

### In memory

- Blocks are entries in `tabs`, with `own:<site pid>`, and are left out of the tab strip.
- `tabs` is used in about 180 places outside the test hooks, 41 of them in `680`. Each that means "plans the person sees" must use a filtered list. **The largest risk in slice 1**, and its first commit does only this.
- **Closing the site closes its blocks**, after one question for all of them. The next tab is chosen among the tabs on show; `closeTab` takes the next by position today and could land on a hidden block.

### The file

`{ app:'layout-planner', campus:1, appVersion, saved, plans:[ site plan, block, block, … ] }`. The shape today's app writes, so nothing at file level can be lost.

| Opened | Result |
|---|---|
| A plan from any version, in the new app | unchanged |
| A campus file with no `S.blocks` in any plan | separate tabs, as now, with a button "Make a site of these" |
| A file where one plan has `S.blocks`, saved by the new app or saved again by an older one | one tab, one site. Plans that no block points at open as tabs of their own, and are named |
| The site plan saved alone by an older app | the site, with boxes marked "its plan is not in this file". My plans is searched for them by id first |
| A new site file, in today's app | every plan in a tab. Each block also carries `S.site {x,y,r}` of its first copy, so today's Campus view shows it in place; other copies are not shown |

- **Finding a block again.** An older app gives an edited copy a new id, made of the old one, a dash and the tab's (`twinPid`). So: same id; else an id that begins with the old one; else the only plan with the same name; else the person is asked, box by box. Never a guess between two.
- **Ids**: opening a site that is already open, or older than the one in My plans, gives new ids to the site and all its blocks together, before anything is shown. `twinEdited` leaves blocks alone.
- **Save** in the site or in any block writes the whole site to one file. One dot, one tab.
- **My plans**: one row for a site, its blocks under it. Deleting the site asks about its blocks.
- **Refused**: a site inside a site; more than 20 designs or 100 placed.
- **Piece limits.** Each plan is checked by itself, as in a campus file today, with one question for the file. Phones refuse one plan of over 80,000 pieces and ask at 40,000. If the whole site is over the phone's limit it still opens: boxes at first, and a block is loaded when it is opened, one at a time.

### Browser storage (slice 4, one of the largest)

Report 2 measured four designed blocks at 2.2 MB of text, against about 5 MB for everything. This is not only a move: today local storage is also how windows stay in step and how tabs come back at start.

1. **Where.** A block's text goes to the store My plans already uses (IndexedDB), written 0.6 s after a change, with its revision and the one it came from. The site plan and ordinary plans stay in local storage as now. `osk-tabs` never lists blocks; a small `osk-sites` does.
2. **Telling the other windows.** After the write is **finished**, a short note with the revision goes in local storage. The other window hears of the note as it does now, reads the block from the store, and gives the text to `syncApply`.
3. **Two windows writing.** A write takes a browser lock for that block, reads the note, and merges first if the revision is not the one it knows.
4. **A page that closes.** The one block with an unfinished change is written in full to local storage at `pagehide` (`osk-block-last`), as `pagehide` does now for the open plan. At start it is used if newer than the store, then removed. If it does not fit, the change of the last 0.6 s can be lost, and the status line has already said that storage is full.
5. **Start-up.** Site and ordinary tabs come back at once; blocks follow, as boxes until read.
6. **No IndexedDB** (a private window): today's way, and the status line says so.
7. **An older release put back**: the site opens with named rectangles and its blocks are listed in My plans, because that is where they are. Nothing is lost; they are not joined until the new release returns. Slice 4 tests this with the last release's own build.

---

## 6. Handling a block, as in SketchUp

| Do | How | Same as SketchUp? |
|---|---|---|
| Select | click; Shift adds; a box selects several | yes |
| Move, copy | M: from, to; type a distance. Ctrl copies; then `x3` or `/3` | yes |
| Turn | Q, or the round grip; type degrees | yes |
| Delete | Delete. The block's plan stays under "Not placed" until **Purge unused** | yes, like In Model and Purge |
| Go in | double-click, Enter, or Open block in the menu. Double-click on other items goes on renaming them | yes |
| Come out | Esc with nothing selected and no tool in use; **a click outside the block with Select**; "Site" in the bar; a double-click on another block goes straight there | yes, and as the app's groups do. Two small differences: when something is selected the first click only clears the selection, and with a drawing tool a click outside draws, so that a wing can be added. On touch, only the button leaves, because a tap on empty paper is how the plan is moved |
| Separate a copy | right-click, Make unique | yes |
| Save As | right-click, Save this block as a file; Take out of the site (it becomes a plan of its own, in a tab) | yes |
| Copy to another plan | Ctrl+C, Ctrl+V. In the same site: another copy. In another site: the block's plan is copied with it, under a new id. In a plan that is not a site: "Blocks stand on a site", and Make a site is offered | yes, a component's definition travels with it |
| Name | the block's name is its plan's name. Double-click in the list | yes |
| Stretch, flip, explode | not offered: a building is designed again at another size. Said in the menu | **no** |

**Linked copies.** On the first edit inside a block with copies, once: "There are 2 of these. A change is made to both. Make this one unique?" (owner's answer T2 on shared floors).

**Colours and marks**: true ground floor outline, filled pale, with name, storeys and people. Red outline: overlaps, crosses the boundary or is over the height. Dashed: not designed yet.

---

## 7. What each part of the app does

| Part | On the site | Inside a block |
|---|---|---|
| **2D** | blocks, square, roads, cars, boundary | the floor plan as now; other blocks in grey on the ground floor, not selectable |
| **Floors list** | becomes **Blocks**: Site, each block with storeys and state, "Add a block", "Not placed" | the block's floors, with "Site" above them |
| **Building view** | every block at its place, drawn by `one(group,false)`, which Campus uses now. Copies reuse one model. Undesigned blocks are boxes | the block, with a tick **Show the other blocks** (on for a computer, off for a phone) |
| **Section cut, scenes** | the cut goes through every block; scenes are the site's own | the block's own |
| **Walk** | until slice 9 a "Walk in a block" choice; then on the ground, round the blocks, in at a door | as now |
| **Checks** | overlap · over the boundary · over the height · closer than the gap · no road · asked for and not drawn (`siteDrawn`) · then a line for each block | as now |
| **Exits, room table, programme** | a row for each block, and totals | as now |
| **Cost** | each block times its copies; external works once; total | as now, no external works |
| **Pins, Compare** | the site's own | the block's own |
| **Snapshots** | the site's hold where blocks stand, not the blocks' insides, and say so. A block that a snapshot uses is not purged | the block's own |
| **Map, underlay** | here | a drawing to trace, yes; the map, no: "The map is on the site" |
| **Assistant** | "move the cookhouse 10 m east", "add another accommodation block" go to the free words engine first | changes the open block only and says which |
| **AI Connector** | sees the plan that is open, as now: the site's boxes and names, or one block. It cannot reach another block by itself | the same |

**Structure, plant and roof tools** on the site say "Open a block to do this", with the list.

### Cost, and two traps

- **The measured total** is the blocks' own elements plus the site's external works, which come from the site plan alone.
- **The published range** is shown **only for a block whose type has a published rate in use**: offices, shops, homes, hotel, light industry, warehouse, basement car park (QS-R01 to R17). There is none for sleeping quarters, a cookhouse or a training block: the line reads "No published rate for this type in the app". A near type is never used in its place. **No range for the site** unless every block has one.
- Those rates already hold a general allowance for car park and external works (QS-A01). So external works are never added to a range, and a sum of ranges says that each holds its own allowance.
- Boxes have no cost: "3 of 5 blocks priced". The multi-storey car park outline is named in the same line.

### Report card

- Each block keeps its own card (`wholeCard`), on its own record (section 3).
- The site's mark is the blocks' marks weighted by floor area, less today's marks down for things asked for and not drawn, taken once. The weighting is **the app's own choice**, labelled so. **The lowest block stands beside it**: "78. Lowest: Cookhouse, 52", so a large sleeping block cannot hide a poor cookhouse. A block not designed counts as asked for and not drawn.
- "Not measured": fire separation, fire engine access, drainage and power between blocks, military requirements.

---

## 8. The design run

A queue (`SITERUN`) over `blockRun(record, plan)`.

1. **Set out**, if the blocks are not placed yet. Blocks already placed by the person **stay where they are**.
2. **What will be designed is shown first**, with ticks:
   - a box: ticked;
   - a block designed by the app and not touched since: not ticked;
   - a block changed by hand, or brought from a plan or file: not ticked, "You changed this one". Ticking it says that its rooms will be drawn again.

   "Touched" is `teamMark(plan)` against the `mark` kept when it was designed.
3. **For each different design, one after another**: rooms, consultants, review. The cookhouse first.
4. **A block whose floor came out larger** than its box is checked against its neighbours. If it breaks the gap, blocks the app placed are set out once more with the real sizes, and that is said. Where the person placed them, nothing moves: it is shown in red.
5. **Site check**, then the site's rows, cost and card.

- The run works on copies. Nothing on the site changes until it ends or Stop is pressed; then one grouped preview: **Accept** keeps all, **Undo** puts back every plan, also on a site that had work in it.
- **Stop** keeps finished blocks. **Continue** goes on at the next, also after a reload.
- **A plan changed while the run worked** is left alone, and its result is offered as "Not placed" (as `wholeTake` does now with a new tab).
- **A block that cannot be planned** does not stop the others. It stays a box with its reason and "Change its rooms".
- **Design this block again** in the block's menu leaves the others alone.
- **Plant**: each block has its own tanks, pumps and switch room (owner choice 1). Mains between blocks are not drawn, and the site rows say so.
- At most 6 different designs in one run. Copies do not count.

---

## 9. Drawings and other files

- **One set for the site** (owner choice 2). Site sheets first: cover and drawing list, A-050 site plan, one site section through the square with the height line, areas and cost by block. Then each block's set.
- **Numbers**: a block's number goes in front, `2-A-101`. Today every plan starts at A-000, so two sets would clash.
- **Copies share a set**: "Accommodation, blocks 1 (men) and 3 (women)". If they are turned differently, elevations are named **A to D** instead of by compass, and a key gives each block's north and which way A faces.
- **The set is made one block at a time**, so that a phone holds one block's drawings in memory.
- **IFC**: one site, one building for each placed block at its place and turn. **DXF** on the site: the site plan with every ground floor outline. **STL, PNG**: what is on screen.
- **Until slice 8** "Drawings" on the site gives A-050 and says "Open a block for its own set. One set for the whole site is not made yet."

---

## 10. Phone

- **The Floors button becomes Blocks**: a sheet with rows 44 px high. A tap goes there. This is the main way in.
- **On the site**: tap selects; drag moves the selected block; one bar with Open, Turn 90°, Copy, Delete.
- The blocks card shows one block to a row, storeys with minus and plus, "Rooms" opening below.
- **Building view** shows boxes for the other blocks at first, with "Show them in full". The limit that asks before 3D (`494-ask-3d.js`) must count every placed copy.
- The run says "about 2 minutes on this phone; keep the screen on" and goes on after an interruption.

---

## 11. Speed budget

| Step | Known | Computer | Phone (4 times slower) |
|---|---|---|---|
| Set out the blocks | trials: 0.03 to 0.20 s, without laying the road first | 1 s | 4 s |
| Work out the size to offer | one trial a size | 1 s | 4 s, shown as "Working out a size" |
| Move a block | – | one frame, outlines only | the same |
| Go into a block, or out | a tab switch today | 0.3 s | 1 s |
| Design four blocks | **16.2 s** in report 2 | 20 s | about 65 s, inferred |
| Design six blocks | – | 35 s | about 2.5 min |
| Building view, four blocks | 0.25 s first, 0.06 s warm (report 2) | 1 s | 4 s |
| Page memory, four blocks | 38 MB with 3D (report 2) | 150 MB | to measure on a real phone |

- The interview's resizing tries can add up to 20 s for one design (`IV_TRY`). In a site run they share one limit of 20 s for all blocks.
- `index.html` stands at 128,744 bytes of 131,072 in batch8, so **all new screens are made by script**. The app script is 2.7 MB of 5 MB there. No new library.

---

## 12. Left out, and said in the app

- Fire separation between blocks, fire engine access to each block, daylight between blocks.
- Mains, drains, cables and data between blocks; a shared plant building.
- Ground at different levels; several height limits by part of the site (backlog, X2).
- Blocks that touch, or stand on a shared podium or basement.
- Linkways and bridges are drawn, as in Campus today: no structure, services, exits or cost.
- The multi-storey car park as a full building: a separate piece of work. It then becomes a block.
- Two people on one site at once, other than two windows of one browser.
- Military requirements. Civilian codes only.
- Order of building, phasing, and traffic on the internal road.

---

## 13. The slices

**No feature flag**: nothing changes for a plan without `S.blocks`, and until 5 and 6 a site exists only when the person makes one. New code goes in `483-site-*.js`. `480` and `482` are being edited, so slices 3 and 5 wait until that work is merged.

### 1. A site made by hand
*Two pull requests. 1a shows nothing new; 1b is useful alone.*

*Built 24 Dec 2026. Different from the text below, or left for later: the label shows storeys but not people (no block knows its people before slice 5); red means overlap or over the boundary, not over the height (slice 3); a campus file without blocks has no "Make a site of these" button of its own, the menu does it; when no plan can be matched to a block nobody is asked box by box, the block says so and Details offers My plans or a file; linkways, bridges and roads from Campus are kept with the site, drawn in grey in 2D only (slice 2); names are changed in Details or the menu, not by a double click in the list; costs are not added up over the site (slice 7).*

**1a, groundwork**
- The filtered list of tabs (first commit, alone). The shared history with grouped steps. `S.blocks` and `S.part`: cleaning, history keys.
- **Files**: new `483-site-1-model.js`; `060`, `080`, `470`, `510`, `530`, `670`, `680`, `690`.
- **Checks**: every golden file and campus check unchanged; Undo on ordinary plans unchanged; a grouped step over three plans undone and redone; Redo cleared by a step in another plan; trimming never leaves half a step; a second window's edit undone.

**1b, the site**
- "Make a site" from open plans, with "Whose ground?"; "Add a block": empty, or a plan file. True outline, name, storeys; select, move, turn, copy, paste, delete, Make unique, Not placed, Purge, Save block, Take out.
- Double-click in, Esc or a click outside out, breadcrumb, Blocks list, neighbours in grey, north from the site. In 3D plain boxes. One tab, one save, open.
- **Files**: new `483-site-2-draw.js`, `483-site-3-ui.js`; `230`, `310`, `370`, `390`, `470`, `493-plan-guard`, `660`.
- **Checks**: `smoke/blocks.mjs`: a site of three plans of which two have boundaries and cars: nothing twice, what was left out is named, originals unchanged; move, widen inside, come out, Undo: width and place right; Make unique and its Undo; **new app, last release's build, edit, save, new app: one site again**; missing block, hostile id, a site in a site; open twice, edit both; close the site with another plan open. Pictures at 1440 and 390 px.

### 2. The whole site in the Building view, with linkways and bridges
- Every block at its place; copies share one model; click selects, double-click goes in; Show the other blocks; section cut through all.
- Linkways, bridges and links that follow, in 2D and 3D; Campus's carried over.
- **Files**: `460-facade-roof.js`, `450`, `440`, `494-ask-3d.js`, `483-site-2-draw.js`, `230` (two more kinds of Road).
- **Checks**: middles of blocks in 3D equal 2D to 1 mm, turned and copied too; a Campus file with a road, linkway, bridge and link looks the same as a site; a link follows a moved block; time for six blocks.

### 3. Set out for me
- Section 4, road first. Checks for overlap, boundary, gap, height and road.
- **Files**: new `483-site-4-place.js`; `482-siteplan-b` (`siteBuilding`, block gap), `482-siteplan-d` (`siteOver`).
- **Checks**: **first, the table of section 4 again with the road laid first; if 160 x 110 m no longer holds a camp for 200, sections 2 and 4 are corrected before going on.** Then in Node, 200 made-up plots and block lists with sizes from the app: all inside, no overlap, every gap kept, a road to every block, nothing left out without a reason, time. Each fault seen in the trials is a case of its own.

### 4. Room to store it
- Section 5, Browser storage.
- **Files**: `080`, `670`, `680`, `690`.
- **Checks**: six blocks of 750 KB survive a reload and a page closed within one second of an edit; two windows in two blocks, then both in one; a write that fails; no IndexedDB; the last release's build opened on the same browser, and back.

### 5 and 6. The interview makes blocks, and the whole site is designed
*Built one after the other, **merged together**: apart, 5 leaves five boxes to be designed by hand.*
- **5**: `one` reworded, the `blocks` card, rooms and storeys by block, several buildings read from the words, the site size worked out, the brief with a sketch, a confirmed record for each block.
- **6**: `blockRun`, the queue with its ticks, panel, Stop, Continue, one Accept, one Undo, design one block again; **and the site's rows, measured cost total and mark**.
- **Files**: `480-interview-b, -d, -e, -f`, new `480-interview-h-blocks.js`, new `483-site-5-run.js`, `483-site-6-totals.js`; `481-whole-a-run.js`, `481-whole-b-view.js`, `481-whole-c-card.js`.
- **Checks for 5**: rooms, beds and people over the blocks equal the brief, for all interview cases and 12 new ones; the four sentences of section 2 are read as several buildings, and the four that must not be are not; a block's people are its own; **no block reports what belongs to the site or to another block**; half and half gives two copies of one plan; every other kind of building asks exactly what it asked before.
- **Checks for 6**: a five-block camp with no AI: every block has rooms, stairs, structure, services; Stop after two and Continue; reload part way; a block that cannot be planned; a block edited by hand is left alone unless ticked; Undo on a site that had work in it puts back every plan; the total equals the blocks times copies plus external works. **Each block scores no worse than the same record run alone.** Add the camp to `trial-suite` and `interview-suite --no-ai`.

### 7. The rest of the site's numbers
- Published range where there is one, areas and programme by block, room table by block, the full card with the lowest block.
- **Files**: `473-cost-plan.js`, `280`, `483-site-6-totals.js`.
- **Checks**: no range for a type with no published rate; no site range unless every block has one; external works never added to a range; an undesigned block never priced as nothing.

### 8. The drawing set and IFC
- **Files**: `478-sheets-3-solid.js`, `478-sheets-4-set.js`, `479-sheets-3-cad.js`, `479-sheets-4-pages.js`, new `483-site-7-sheets.js`.
- **Checks**: no number twice; every sheet in the list is in the PDF; a single plan's set is byte for byte as before; two copies at 0° and 90° have right elevation names and north; IFC buildings equal placed blocks; the PDF of five blocks on an emulated phone.

### 9. Walk the site
- **Files**: `480-walkthrough.js`, `480-walk-person.js`, new `483-site-8-walk.js`.
- **Checks**: walls of every block stop you, turned ones too; in and out of two blocks; stairs still work.

**Order**: 1a, 1b, 2, 3, 4, then 5 with 6, then 7, 8, 9 in any order. 4 may run beside 2 and 3. A camp a user would call finished needs 1 to 8.

**What the app says is missing, until it is there**

| On main | It says |
|---|---|
| 1 | "Other blocks are shown as boxes in 3D." "Open a block for its cost and drawings" |
| 2, 3, 4 | the second line |
| 5 and 6 | "One drawing set for the whole site is not made yet" |

**After each slice** the tutorial lesson and guide page 10 on Campus must match the screen.

**Beside the slices**: read the Fire Code's clauses on distance between buildings on one site at source, write them in `docs/rules/architecture.md` as drafts, and queue them. No code uses them before approval. Look for public cost rates for dormitories, canteens and training buildings the same way.

### Main risks

| Risk | Guard |
|---|---|
| Code that treats every tab as a plan the person sees | first commit of 1a, alone, with the full gate |
| The shared history breaks Undo on ordinary plans | 1a goes to main by itself; ordinary plans keep their own list |
| The road takes more land than the trial suggests | the first check of slice 3, before any size is offered |
| Slice 4 loses an edit when a page closes | the last-edit copy; checks with a page closed at once |
| A run on one block changing another | "no worse than alone" |
| It looks finished when parts are boxes | dashed outline, "3 of 5 blocks designed" on the card, cost, cover sheet and site plan |
| Real phones | not tested by anyone yet; the owner's phone is needed at slices 2 and 6 |

---

## 14. For the owner

**Answered on 24 December 2026**, each as recommended: (1) each block has its own plant; (2) one drawing set, numbered `1-A-101`, `2-A-101`, with a tick to print one block; (3) the Campus window is replaced only when the new site does everything it does and old Campus files look the same. The questions as they were put:

**1. Does each block have its own water tanks, pumps and main electrical room, or does the camp share one set?**
This shows as plant rooms and roof tanks in each block, and in the cost. It comes up because a camp designed as one building has one set, and five blocks have five.
- *Each block its own* (recommended). The app designs this today, from rules in use. It uses more floor space and probably costs more than sharing.
- *One plant building for the camp.* Nearer to how some large camps work, but it needs pipes and cables between the blocks and sizing rules that the app does not have. A separate piece of work, and an engineer should confirm the rules.
- Default meanwhile: each its own, and the site page says that nothing is shared. Sharing can be added later without losing plans.

**2. One set of drawings for the whole camp, or one set for each block?**
This is the PDF a consultant would send out. It comes up because every building's sheets start at the same number, so five sets would clash.
- *One set* (recommended): site plan first, then each block, numbered `1-A-101`, `2-A-101`. One file, one list, nothing with the same number twice.
- *A set for each block*: smaller files, for when blocks go to different people. The site plan is then a set of its own.
- Default meanwhile: one set, with a tick to print a single block. Changing it later costs little. If your office numbers drawings its own way, send one example and it will be used.

**3. The Campus window that exists today: replace it, or keep both?**
Campus shows every open tab as a building on a small map in a window. It also draws roads, sheltered linkways, link bridges at a chosen floor, and links between two buildings that follow them. Removing a feature needs your word.
- *Replace it* (recommended), **but only after slice 2, when the new site has all of these** and a Campus file with each of them has been shown to look the same. Searching for "Campus" then opens the new site, and old files get a button to make a site of them.
- *Keep both*: nothing changes for someone used to it, but there are two ways to do one thing, and two sets of roads that do not know each other.
- Default meanwhile: both stay. Nothing is removed.

**Decided by default, to be written in `DECISIONS.md`, not asked**: a camp starts as separate blocks once 5 and 6 are on main (you said blocks come next; the first card still asks, and one building is one press away) · the site's mark is weighted by floor area with the lowest block beside it · the new numbers of section 4 · the differences from SketchUp in section 6.

**Not asked, because an answer exists**: one height figure (X2) · copies change together (T2) · one Undo for all (15 Nov 2026) · no limit on AI in a camp (24 Dec 2026) · starting values marked as assumed (X9) · the car park as a full building later (X5).

---

## 15. The review, fault by fault

| Fault | Result |
|---|---|
| 1 AI inside a military block | Dropped: the owner removed the limit on 24 December 2026. Nothing is held back from an AI |
| 2 One Accept, one Undo | Holds. One shared history whose entries can hold several plans. Moved to slice 1, not 2, because Make a site and Make unique need it. Blocks edited by hand: section 8 |
| 3 File saved by today's app | Holds (read). A site is known by `S.blocks`; the file-level key is gone. Ids are matched by how `twinPid` makes them, before names |
| 4 Campus has more | Holds. Linkways, bridges and links are in slice 2; the owner's question is corrected |
| 5 Plans with a site of their own | Holds. Copies, and "Whose ground?" |
| 6 Sizes offered are too small | Holds, now measured: 3 of 5 blocks on 100 x 60 m for 200 recruits |
| 7 From brief to design | Holds. A confirmed record for each block, tried on three blocks |
| 8 Trial too weak | Holds, and run again. **Not accepted as a fault in itself**: 3 m between a block and the square or car park. That is the app's stated paving gap. It matters only because no road fits there, and is listed as that |
| 9 Published cost range | Holds. **One correction**: the headquarters does have a rate, as an office, so "most", not all, camp blocks have none |
| 10 Campus sentences | Holds; run again with the same readings, and a fourth sentence fails too |
| 11 North | Holds. Compass names stay when copies face the same way; A to D only when they do not |
| 12 Slice 4 is more than a move | Holds. **Partly not accepted**: that a rollback loses the blocks. My plans already keeps every plan in IndexedDB, so an older release lists them there. They are not joined into a site |
| 13 Slices 5 and 6 | Holds. Merged together with the totals; hiding the site's set until 8 |
| 14 Box kept in history | Holds. Not left out of the text, because an older app needs it to draw a rectangle; it is worked out again after every Undo |
| 15 Worked example | Holds: 18 rooms. One plan, with men or women kept on the copy |
| 16 Forgotten functions | Holds. Sections 5, 6 and 7 |
| 17 Click outside | Holds. Follows the app's groups, with two small differences |
| 18 Site mark | Holds. Weighting kept and labelled, lowest block beside it |
| 19 File limits | Holds. Each plan by itself; over the limit, boxes first |
| 20 Small points | Hold. One table of new numbers; owner question 1 is now a default |

**Not tested for this version**: the second placing trial was read as numbers, its picture was not looked at; the placing with the road laid first; a site file in any real build; the shared history (counted in the code, not tried); a real phone. Reports 1 and 2 were not measured again. The Fire Code was not read.
