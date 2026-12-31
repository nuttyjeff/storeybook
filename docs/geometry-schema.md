# Geometry schema (drawing import)

The AI proxy's `POST /api/ai/import` (`functions/api/ai/[[path]].js`, a Cloudflare Pages Function) reads a floor plan drawing and returns its structure as the JSON below.
StoreyBook's importer (`geoCommands` in `app.js`) builds a floor from each plan found: one plan is stacked to the number of floors asked for; a set with a plan for each level becomes one floor per plan.

Two readers produce this JSON: the drawing-reader agent (a Claude Managed Agent session, the default) and the direct
Opus reader (`IMPORT_MODE=messages`). Both must follow this schema; StoreyBook reads nothing else. The agent's job is
started by `POST /api/ai/import`, which answers `{ "job": "sesn_...", "status": "running" }`; `POST /api/ai/import/status`
with `{ "job" }` answers `{ "status": "running" }` until it is done, then the response below with `"status": "done"`, or
`{ "status": "failed", "message" }`.

## Response of POST /api/ai/import

A request is either one picture as the body (`?w=&h=&floors=&notes=` in the address), or, for a set of sheets (the
pages of a PDF, or several files; eight at most), a JSON body `{ "sheets": [{ "file", "w", "h", "name" }], "floors", "notes" }`
where each `file` is the id `POST /api/ai/upload` gave for that sheet's picture.

```json
{
  "checked": true,
  "levels": [
    { "name": "L1", "title": "1ST STOREY PLAN", "sheet": 1, "count": 1,
      "geometry": { ... see below ... }, "scale_source": "dimension", "confidence": "high",
      "issues": ["2 wall ends do not meet another wall, for example at 12.4 m, 0 m from the top-left corner."] }
  ],
  "notes": [],
  "geometry": { ... the first level's, for older clients ... },
  "scale_source": "dimension",
  "confidence": "high",
  "issues": []
}
```

| Field | Type | Meaning |
|---|---|---|
| `checked` | boolean | `true` when the reader finished its checking pass (the trace drawn over the drawing and compared with it, region by region). `false` when the job stopped first, for example at the cost cap: the answer is then the draft the reader sent before checking, and `notes` says so. |
| `levels[]` | object[] | One entry for each floor plan found, lowest level first. `name` is `B2`, `B1`, `L1`, `L2`...; `title` is the plan's title as written; `sheet` is the number of the sheet it is on; `count` is how many floors in a row the plan stands for (a typical floor). Each has its own `geometry`, `scale_source`, `confidence` and `issues`. |
| `notes` | string[] | Remarks about the set as a whole. |

The fields below describe one level (and, at the top of the response, the first level).

| Field | Type | Meaning |
|---|---|---|
| `geometry` | object | The traced structure, below. |
| `scale_source` | `"dimension"`, `"scale_bar"`, `"overall"`, `"borrowed"`, `"assumed"` or `"you"` | Where the scale came from. `assumed` means no dimension, scale bar or written overall size was found and the size is a placeholder. `borrowed` means the plan had no dimension of its own and uses the scale of another plan in the set (on a sheet of the same size). StoreyBook sets `you` after Fix scale. |
| `confidence` | `"high"`, `"medium"` or `"low"` | How clearly the drawing could be read. Always `low` when the scale is assumed. |
| `issues` | string[] | Problems found by the geometry checks and by the reader's own check (the agent's, or the direct reader's second call). Empty when none. |

## geometry

All lengths are in metres. The origin is the top-left end of the traced walls; x grows to the right and y grows
downwards, as in StoreyBook.

```json
{
  "version": 1,
  "units": "m",
  "walls": [
    { "a": [0, 0], "b": [24, 0], "thickness": 0.25, "exterior": true }
  ],
  "columns": [
    { "at": [8.4, 0], "size": 0.6, "round": false }
  ],
  "openings": [
    { "type": "door", "at": [12, 16], "width": 0.9 },
    { "type": "window", "at": [4, 0], "width": 1.5 }
  ],
  "grid": [
    { "label": "A", "axis": "x", "at": 0 },
    { "label": "1", "axis": "y", "at": 0 }
  ],
  "rooms": [
    { "name": "Office", "at": [6, 8] }
  ],
  "scale": { "source": "dimension", "note": "The dimension \"24000\" along the top.", "value_m": 24 },
  "image": { "w": 1600, "h": 1131, "m_per_px": 0.0187, "origin_px": [112.5, 96] }
}
```

| Field | Type | Meaning |
|---|---|---|
| `version` | 1 | Schema version. |
| `units` | `"m"` | Always metres. |
| `walls[]` | `{a, b, thickness, exterior}` | One straight wall each, as its centre line from point `a` to point `b` (`[x, y]`). Walls that meet share the point where they meet. `thickness` in metres (0.25 outside, 0.15 inside when the drawing does not say). `exterior` is true for outside walls. |
| `columns[]` | `{at, size, round}` | Structural columns: centre point, side or diameter in metres (0.6 when not read), round or square. |
| `openings[]` | `{type, at, width}` | Doors and windows: `"door"` or `"window"`, centre point, width in metres (0.9 for a door and 1.5 for a window when not written). |
| `grid[]` | `{label, axis, at}` | Structural grid lines: bubble label, `"x"` for a vertical line at x = `at`, `"y"` for a horizontal line at y = `at`. |
| `rooms[]` | `{name, at}` | Room names as written and where. They name the rooms StoreyBook makes from the enclosed spaces. |
| `scale` | `{source, note, value_m}` | How the scale was set: the source, a sentence for the user, and the real length of the dimension or scale bar used. |
| `image` | `{w, h, m_per_px, origin_px}` | How the geometry lies on the drawing: the picture's size in pixels, metres per pixel, and the pixel at the geometry's origin. A point `[x, y]` in metres is at pixel `origin_px + [x, y] / m_per_px`. StoreyBook uses this to draw the traced walls over the drawing, to lay the drawing under the plan, and to rescale after Fix scale. |

## What the importer builds

`geoCommands(geometry, {floors, ftf, dx, dy})` returns StoreyBook commands (the same commands the AI assistant uses):

- one wall per `walls[]` item, at its thickness;
- one column per `columns[]` item, shared by every typical floor;
- a door at each door opening, turned to lie along its nearest wall;
- a window at each window opening, set into its nearest wall at its width (owner's decision, 9 Dec 2026: windows are read from the plan, never filled along the walls). A window that lands on a column or a door is dropped;
- the structural grid, when there are at least two lines in each direction (lines only; columns come from `columns[]`);
- floors added on top until the building has `floors` floors, each `ftf` metres floor to floor (3.2 by default, editable
  before building). New floors are typical floors, so they share the walls, columns, doors and windows. No furniture.

A set of several plans (`levels[]` with more than one entry, or a `count` above 1): every floor is made its own layout
(`unique`), each plan is built on its floor (`go_floor`), basements below `L1`, and a typical plan is repeated on each floor
it stands for. Columns and the grid come from the lowest floor above ground. A higher plan is placed over the first by a
grid line the two share (same label), else by their top-left corners.

Before building, the review card shows a tab for each level, the room names read from the drawing (one with no closed
space round it is marked), and tools to add a wall, a door or a window, or to delete one, with undo.

Slabs come with every floor. Rooms: StoreyBook traces the new building's outline, cuts it into the spaces its walls enclose (slivers along
wall faces left out), and adds a room for each, named from the `rooms[]` labels that fall inside it (two or three labels in one space
are joined, as in "Dining / family"; a space with none is named "Room"). A space whose walls were not all traced is part of its neighbour.

## Mounting and the conference room kit (16 Dec 2026)

An item stands on the floor unless it says otherwise.

| Field | On | Meaning |
|---|---|---|
| `mount` | item, library entry | `wall` or `ceiling`. Absent means floor. Windows and wall FCUs are wall items by shape, the Ceiling category is on the ceiling by category, as before. |
| `z` | item | Height of the item's underside above the floor, mm. Used by floor and wall items. The same field Move along the blue axis sets in 3D. |
| `drop` | ceiling item | How far its top hangs below the ceiling, mm (unchanged). |
| `mh` | library entry | CSV column `mount_height_mm`. Becomes `z` for a floor or wall item and `drop` for an item with `mount` ceiling. |
| `grp` | library entry | CSV column `group`: the heading the item sits under in the library tree. |

The audio visual kit (displays, projectors, screens, speakers, camera, microphones, connection box, control and booking panels, AV rack) has category `Electrical` and group `Audio visual` (owner, 16 Dec 2026; it was `IT` for a day). Library revision 13 moves a stored library's rows across, changing only the category, and an item already placed in a plan follows when the plan opens. The acoustic panels, raft, whiteboards and lectern stay under Architecture.

Files saved before this have none of these fields and open unchanged. A library CSV without the three columns loads with every item on the floor.
Plan files are version 8; an older StoreyBook warns that the file is newer.

Code: `mountOf`, `isCeil`, `isWallMount`, `isFaceMount`, `libCeil`, `libWall` in `src/app/040-categories.js`; plan symbols and 3D models for the
kit's shapes (`tv`, `wboard`, `screen`, `proj`, `spkbox`, `apan`, `cam`, `micarr`, `tmic`, `tbox`, `lectern`) in `src/app/442-av-kit.js`.

### Where the sizes come from

These are product sizes and default heights that the user can edit. They are not rules, and nothing in the app checks a design against them.

| Items | Size basis |
|---|---|
| Wall displays 55 to 98 inch | 16:9 panel worked out from the diagonal (width = diagonal x 0.8716, height = diagonal x 0.4903) plus a 7 to 15 mm bezel each side; depth 60 to 80 mm as typical for commercial flat panels. |
| Projector screens 2400, 3000, 3600 | 16:10 picture (height = width x 0.625). The item is the case: picture width plus 200 mm (wall) or 300 mm (ceiling recessed), height = picture height plus 150 mm for the case and top border. |
| Projectors | Body sizes typical of 5,000 to 7,000 lumen installation projectors (about 450 x 350 x 130 mm) and of ultra short throw projectors (about 370 x 400 x 150 mm). |
| Ceiling microphone array | A 600 x 600 mm ceiling tile module, 50 mm deep, as the common ceiling array microphones are. |
| Table microphone, connection box | Boundary microphone about 135 mm across and 36 mm high; flip-up table box about 270 x 150 mm. Both default to 730 mm above the floor, the height of the library's meeting tables. |
| Soundbar, wall speaker, subwoofer | Video bar about 900 x 110 x 110 mm; compact two-way wall speaker about 220 x 200 x 350 mm; 450 mm cube subwoofer. |
| Acoustic wall panels, ceiling raft | Common panel modules: 600 x 600, 1200 x 600, 1200 x 2400 mm at 50 mm thick; raft 2400 x 1200 x 40 mm hung 300 mm below the ceiling. |
| Conference camera | Pan-tilt-zoom camera body about 180 x 170 x 180 mm. |
| Touch control panel, room booking panel | 10 inch and 8 inch class touch panels, 30 mm deep. |
| AV equipment rack | 24U rack: 600 x 600 mm footprint, 1300 mm high. |
| Wall whiteboards, lectern | 1800 x 1200 and 2400 x 1200 mm boards; lectern 600 x 500 x 1150 mm. |

Default heights (underside above the floor): displays 1000, soundbar 850, whiteboards 900, wall speaker 2200, camera 1900, touch panel 1200,
booking panel 1300, short-throw projector 2300, small wall panels 1200, tall wall panel 300, screens 900 / 600 / 300 so that the top stays under a 2.8 m ceiling.

## Carpentry: built-in joinery (16 Dec 2026)

Stage 2 of the conference room work. The Carpentry tool draws a line the way Walls does; each straight piece of the line becomes one run.
A run is an ordinary item, so every tool that works on furniture works on it and the plan format stays at version 8: nothing in an older file
changes, and an older StoreyBook that opens a newer file shows each run as a plain box of the same size.

| Field | Meaning |
|---|---|
| `t`, `cat`, `shape` | `item`, `Carpentry`, `carp`. `isCarp` in `src/app/040-categories.js` tests the shape. |
| `carp` | The type: `bench`, `low`, `tall`, `table`, `shelf`, `panel`, `niche`. |
| `w`, `d`, `h` | Length along the wall, depth out from the wall, height, in mm. |
| `x`, `y`, `r` | Centre and angle, as for any item. The back edge (local y = -d/2) is the line that was drawn; the front faces local +y. |
| `z` | Underside above the floor, mm. Absent means it stands on the floor. |
| `fullh` | `true`: the top follows the floor's ceiling height (`h` then only holds the last worked-out value). Setting a height clears it. |
| `back` | Bench seat only: it has a back rest. Set when the bench is drawn against a wall. |
| `nw`, `nh`, `nz`, `nd` | TV niche only: the recess's width, height, sill above the underside and depth. The recess is centred along the run. |
| `col` | Finish colour, as for any painted item. |

There is no stored side: the side a run sits on is in its position and angle, and Flip mirrors it across its back edge.
A run drawn along a wall sits on the wall face, inside the room. At a corner one piece butts into the next.
Carpentry has its own layer (`P.layers.carp`) and its own part of the schedule (type, depth, height, runs, length in m, front area in m2 = length x height); it carries no cost rate.
A wall-mounted item seats on the face of wall panelling that covers the wall there, or on the back of a TV niche's recess when it fits inside the recess.

To make runs from code (a room preset, an AI command): `carpMake([[x,y],[x,y],...],type)` returns the items for a drawn line (side and corners worked out),
and `carpItem(type,length,x,y,r)` returns one run. Both are in `src/app/444-carpentry.js`.

### Carpentry defaults

These starting sizes were chosen for this tool as product-style defaults. They are not rules and not taken from a standard; nothing checks a design against them.
The user changes them in Details while the tool is on (kept per type in `P.carp.def`) and on any run afterwards.

| Type | Depth mm | Height mm | Notes |
|---|---|---|---|
| Bench seat | 500 | 450 | Back rest when drawn against a wall. |
| Low cabinet | 600 | 900 | |
| Full-height cabinet | 600 | to the ceiling | |
| Built-in table (counter) | 600 | 750 | |
| Shelving | 350 | 2100 | |
| Wall panelling | 50 | to the ceiling | |
| TV niche | 150 | to the ceiling | Recess 1800 wide x 1100 high, sill 900, 100 deep. |

The 3D model's own proportions (door widths of about 500, shelf spacing of about 350, a 100 plinth) are drawing choices of the same kind.

## Conference room preset (16 Dec 2026)

Stage 3 of the conference room work. Code: `src/app/446-conference.js`. It is a room template (`TPL.CONF`, see `src/app/190-room-templates.js`):
the room carries `tpl:{code:'CONF',p:{seats,disp,bench,acou,arr,front}}` and every item or carpentry run it places carries `tp:<room id>`. Fitting out again
removes everything with that `tp` and places the kit afresh, so it never stacks. From the dialog a second fit-out warns first (owner, 17 Dec 2026): pieces moved or
edited since are reset and deleted pieces come back, with Replace the fit-out or Cancel; the AI command replaces without asking and says so in its info line. The placed things are ordinary items and runs; no new item
fields and no change to the plan format.

- New room: Library, Architecture, Room templates, Conference room (inputs: size, clear width and depth, seats, arrangement, screen, back bench, acoustic panels). No door is placed
  (owner, 17 Dec 2026: "don't make a door - let the user choose where they want the door to be at by adding a door manually"): the dialog says so, the user adds a door with the Door item,
  and Change conference room inputs then fits out again clear of it. With no door the room booking panel is left out.
- Drawn room: select it, Details, "Fit out as conference room". Only a rectangular room with square-on walls; any other shape is refused in plain words.
- `confEnv(room)` reads the room's clear inside size, its doors and windows and the furniture already in it; `confLayout(env,q)` works out the pieces;
  `confFit(room,q)` places them (one undo step); `confMeasure(room)` returns the measurements shown in Details.
- Seats: the box shows `Auto` (owner, 17 Dec 2026); Auto or empty means worked out from the room (stored as `seats:0`): the seat count of the largest table arrangement that fits with `front` and `walk` clear,
  or failing that the largest that fits with `frontMin` and `sideMin`. Any other number is used as typed; if it does not fit, as many as fit are placed and the dialog says so.
- The display goes on a short wall: the one with fewer doors and windows; on a tie, the one further from the door.
- A piece that would overlap another, cross a door or window, or leave the room is left out, and the dialog lists what was left out and why.

### Conference room layout defaults

Every number below is a layout default chosen for this preset by the developer. None is a building, AV or joinery rule and nothing checks a design
against them. They are the fields of `CONF` at the top of `src/app/446-conference.js`; change them there.

| Name | Value | What it does |
|---|---|---|
| `walk` | 900 mm | Clear walkway left behind the chairs before a back bench, low cabinet or whiteboard is added. |
| `sideMin` | 300 mm | Least clear space behind the chairs (sides and far end) for a table to be used at all. |
| `front` | 1500 mm | Space between the display wall and the table when the seat count is worked out from the room. |
| `frontMin` | 900 mm | Least space between the display wall and the table, or the chair at its head. |
| `chairPitch` | 650 mm | Table length taken by one chair along a long side (so 3600 seats 5 a side). |
| `chairOut` | 350 mm | A chair's centre stands this far out from the table edge. |
| `endMinW` | 900 mm | A table this wide or wider takes a chair at each end. Ends are filled last, the display end last of all. |
| `benchMin` | 1200 mm | Shortest back bench worth placing. The bench takes the longest clear stretch of the back wall. |
| `credLen`, `credMin` | 2400, 1200 mm | Length of the low cabinet, and the shortest worth placing. |
| `edge` | 150 mm | Nothing on a wall starts closer than this to the room corner. |
| `gap` | 100 mm | Gap between things on the same wall, and beside a door or window. |
| `doorClear` | 900 mm | Depth kept clear inside a door (the door's own width when that is more). |
| `panelGap` | 600 mm | Gap between acoustic wall panels. One panel for each 1800 of table length. |
| `spkSpacing` | 2400 mm | One pair of ceiling speakers for about this much table length. |
| `spkOff` | 450 mm | The two rows of ceiling speakers are this far outside the table's long edges. |
| `projDist` | 1.5 | The ceiling projector hangs this many screen widths from the screen. |
| `rbpBeside` | 150 mm | The room booking panel, outside, starts this far past the `gap` beside the door. |
| `rbpSlide` | 600 mm | It may slide this far along the wall to find a clear place before the other side of the door is tried. |
| `seatsMax` | 60 | Most seats one fit-out places. |
| `dispMinW` | 600 mm | Measurements only: a wall display narrower than this counts as a control panel, not the room's display. |
| `display` | up to 5 m: 55 in; 7 m: 65 in; 9 m: 75 in; 12 m: 86 in; longer: 98 in | Which wall display for which room length (the longer clear inside size). A plain choice, not a viewing rule. A smaller one is used when the wall has no clear stretch for it. |
| `screen` | up to 7 m: 2400; 10 m: 3000; longer: 3600 | The same choice for a projector screen. A screen taller than the ceiling allows is passed over. |
| `tables`, `runs`, `runMax` | the six library meeting tables (4800 x 1200 added 17 Dec 2026, chosen before the 4800 x 1500 boardroom table); 3600 and 4800 x 1500 end to end, up to 4 | The tables a fit-out chooses from. |
| library codes | `CH-MTG`, `SBAR`, `CAM-C`, `PRJ-C`, `SPK`, `MIC-C`, `MIC-T`, `TCB`, `TCP`, `RBP`, `AWP1206`, `ACP1212`, `WBW2412`, `WBW1812` | What each piece is. Heights come from each item's library mounting height. |

Other placing choices, of the same kind: the soundbar sits under the display at its library height (left out when a projector screen leaves less than
300 above the floor for it); the camera sits 20 above the display, or beside a screen that reaches too near the ceiling; the low cabinet and whiteboard
go on the side wall away from the door, acoustic wall panels on the other; the ceiling microphone hangs over the table's centre with acoustic ceiling
panels along the centre line either side; each table gets a connection box at its middle and one or two table microphones; the touch control panel goes
inside the room beside the door, or with no door on a side wall at the display end. The room booking panel goes outside (owner, 17 Dec 2026): on the corridor
face of the wall beside the door, at its library height, facing away from the room, on the control panel's side of the door first and then the other side,
never across the door or a window nor where something already stands against that face (`confEnv` reads those as `outs`). It still carries `tp:<room id>`,
so undo and a refit take it with the rest. With no door, or no clear place on either side, it is left out and the dialog's "Left out" list says so. The back bench and low cabinet use the Carpentry sizes above.

### The seven sizes, the U arrangement and its screens (17 Dec 2026)

Owner, 17 Dec 2026: "for larger conference rooms - 24ppl and abv - we typically have a U shaped layout, with back benches"; "the mouth U shape should
always face the longer side of the room"; "target count includes backbenches"; "multiple projectors should be provided for 60sqm meeting rooms and
above (ideally 3)"; "place the projector screens accordingly on the wall the U shape faces".

- Size (new rooms only) fills in the width, depth, seats, back bench and screen; typing a width or depth goes back to "Your own size". `CONF.sizes`:

| Size | Clear room | People | As laid out with no door |
|---|---|---|---|
| 26 sqm | 4.0 x 6.5 m | 12 | one table 3600 x 1200, 12 chairs, wall display on the short wall |
| 40 sqm | 5.0 x 8.0 m | 16 | one table 4800 x 1200, 16 chairs, wall display on the short wall |
| 60 sqm | 10.0 x 6.0 m | 24 | U, 15 at the table + 16 on the bench = 31, three 80 inch screens |
| 70 sqm | 10.8 x 6.5 m | 28 | U, 19 + 18 = 37, three 80 inch screens |
| 80 sqm | 11.4 x 7.0 m | 32 | U, 19 + 19 = 38, three 90 inch screens |
| 90 sqm | 12.0 x 7.5 m | 36 | U, 23 + 20 = 43, three 100 inch screens |
| 100 sqm | 12.5 x 8.0 m | 40 | U, 25 + 20 = 45, three 100 inch screens |

- Arrangement: Auto, One table or U shape (`p.arr`). Auto uses the U when the room is fitted for `uFrom` (24) people or more: the number typed, or with
  seats on Auto what the U itself seats in the room, bench included. A U that does not fit (fewer than 3 chairs behind the base, or legs shorter than
  one table depth plus one chair) falls back to one table; when the U was asked for by name the dialog says so.
- The U: the screen wall is a long wall (the one with fewer doors and windows; on a tie the one further from the door). The base runs parallel to it and
  two legs run toward it. Tables are `uDepth` deep; the outer edge of each leg is `walk` + `chairOut` + half a chair from the side wall, and the base's
  outer edge the same from the bench front (or the back wall). Chairs are on the outside only, one per `chairPitch`, an odd number behind the base; the
  middle one carries the label `Chairman`.
- The U's three tables are ordinary items made to length (`code` `CT<length>`, name "Conference table <length> x 750", category Meeting, shape
  `rect`, `seats` = the chairs placed at it), like the library meeting tables; they are not carpentry.
- Back bench: counted as seats, one person for each `benchSeat` of its length (in a one-table room too). In the U it runs the whole clear back wall;
  a door in the back wall within `uDoorEnd` of a corner stops it `uDoorEnd` short of that corner. Seats asked for are compared with table plus bench.
- Ceiling and table kit for the U: a ceiling microphone over the middle of each table, a speaker row inside the U along each table (a speaker that would
  hang where a projector is moves 400 or 800 along its row), acoustic ceiling panels over the base where the ceiling is free, a connection box for
  about every `uBox` of each table with a microphone beside it. The low cabinet is left out (it would leave less than `walk` behind the chairs).

Projector screens for the U. **Approved by the owner as drafted, 17 Dec 2026.** Drafted from public sources: AVIXA's DISCAS calculator pages, and Draper
and Epson guides. **The paid AVIXA standard ANSI/INFOCOMM V202.01 was not read.** Nothing checks a room against these values; all are fields of `CONF`.

| Name | Value | What it does |
|---|---|---|
| `uFrom` | 24 | Owner: a room fitted for this many or more gets the U on Auto. |
| `uDepth`, `uTableH` | 750, 730 mm | Depth and height of the U's tables. Layout defaults. |
| `uBox` | 2400 mm | One connection box for about this much of each table of the U. Layout default. |
| `benchSeat` | 600 mm | Bench length taken by one person. Layout default. |
| `uDoorEnd` | 1500 mm | With a door in the back wall at a corner, the U's bench stops this far short of that corner. Layout default. |
| `scrN` | 3 | Screens side by side (owner: "ideally 3"). Two, then one, where three do not fit the wall; the summary says so. |
| `scrGap` | 300 mm | Gap between screens. |
| `scrBottom` | 1200 mm | Bottom of the image above the floor. |
| `scrFar` | 6 | Image height = farthest viewer distance / 6. The farthest viewer is the back bench (room depth less half the bench depth); with no bench, the chairs behind the base. |
| `scrSpare` | 1.02 | The smallest stock size whose height meets that with 2 percent to spare. |
| `scrNear` | 1.5 | The U's legs start no closer to the screen wall than 1.5 image heights (rounded up to 50 mm), and never closer than `front`. A third-party rule of thumb. |
| `scrStock` | 80 in 1723 x 1077, 90 in 1939 x 1212, 100 in 2154 x 1346, 110 in 2369 x 1481, 120 in 2585 x 1615 | 16:10 stock sizes (image width x height). Library items `SCR80` to `SCR120`, "Projector screen N inch 16:10 (wall)"; the item's size is the image size. A size that does not fit under the ceiling is passed over and the summary says which is used. |
| `projDist` | 1.5 | As above: each screen's ceiling projector hangs 1.5 screen widths from the screen wall. |

### Wall displays in a U, and the screen wall kept on a refit (17 Dec 2026)

- Screen (`p.disp`) is Auto, Wall display or Projector and screen. Auto = a wall display for one table and projector screens for a U; the seven sizes
  set it outright (display for 26 and 40 sqm, projector for the U sizes).
- Owner, 17 Dec 2026: "Let the user choose displays". With Screen = Wall display a U gets the library's wall displays (`CONF.display`: 55, 65, 75, 86,
  98 inch) in place of projector screens: `scrN` side by side, then two, then one, `scrGap` apart on the wall the U faces, no projectors, with the
  soundbar and camera as for the screens. The size is the smallest whose picture height meets the same approved rule (farthest viewer / `scrFar`, with
  `scrSpare`). Picture height is taken as 16:9 from the display's inches (86 inch = 1,071 mm, 98 inch = 1,220 mm), not the item's outside height.
  When the largest display that fits under the ceiling is under the rule, it is used and the summary gives both numbers. The legs start `scrNear`
  picture heights back. The display's bottom edge is `scrBottom` (1200) above the floor, as for the screens; the library mounting height (1000) is not
  used in a U. With the five U sizes: 60 and 70 sqm get 3 x 86 inch, 80 sqm 3 x 98 inch, 90 and 100 sqm 3 x 98 inch with the summary line
  (the rule asks for 1,233 and 1,318 mm).
- Owner, 17 Dec 2026: "Keep the screens where they were". A fit-out stores its screen wall (display wall for one table) as `p.front` (`n`, `s`, `e`
  or `w`) and a refit uses it, so a door added by hand does not flip the room. A fit-out made before this has no `front`: the wall its screen or
  display stands on now is used (`confQ`). The stored wall gives way only when a door or window now stands where the screens go, so that fewer fit
  there than on the wall a fresh choice gives; the screens then move and the summary says "The screens moved to the opposite wall: a door or window is
  now where they were." A change of arrangement (one table to U or back) chooses the wall afresh.

### Resizing a fitted-out conference room (17 Dec 2026)

Owner, 17 Dec 2026: "i want to be able to pick a corner of the conference room and adjust the size, while keeping the items inside centred ... almost
like it's a box containing the furniture and i just tightening the walkways/white space". Code: `src/app/447-conf-resize.js`. It applies only to a
square-on rectangular room that carries a conference fit-out (`tpl.code` `CONF` with pieces tagged `tp`), when a corner is dragged with Select (mouse
or touch) or Width or Depth is typed in the room's Details. Nothing is laid out again and no piece is added or removed.

| Piece | What it does when the room's size changes |
|---|---|
| Tables, chairs, table microphones and connection boxes, ceiling speakers, ceiling microphones, acoustic ceiling panels | Move as one block. The block keeps its offset from the room's centre in both directions, so the space each side changes equally. |
| Ceiling projectors | Keep their distance from the screen wall and stay in line with their screen. |
| Screens, wall displays, soundbar, camera | Stay on their wall, move with it, keep their place along it measured from the wall's middle. So the screens stay in line with the U. |
| Wall acoustic panels, whiteboard, control panel, low cabinet | The same, but each slides along its wall as far as it must to stay between the room corner and the bench. |
| Back bench | The one piece whose size changes. Each end keeps its distance from the room corner nearer to it, so its length follows the wall (and a bench stopped short of a door's corner keeps that distance). Depth and seat width are unchanged; seats are recounted at `benchSeat`. |
| Booking panel (outside), and a control panel within `CONF_RS.nearDoor` (1500) of a door | Move with that door. |
| Doors and windows | Not changed by this: a dragged corner carries them along their wall in proportion when the pointer is let go; a typed Width or Depth leaves them where they are. |

- The size stops where a table or chair would touch a wall, a piece on a wall, the bench or the space kept clear inside a door (`doorClear`), where
  a screen or display would run past the end of its wall, or where the bench would be shorter than `benchMin`. A message says which, once per drag.
  Overlaps that were there before the resize are not counted. Growing is always allowed.
- A typed Width or Depth is applied when the box is left or Enter is pressed (for other rooms it is applied as each digit is typed, as before).
- A dragged corner does not snap to the room's own moving edges or to its kit.
- One undo step puts back the room and every piece. The stored inputs (`tpl.p`) are not changed: they hold no size, and the screen wall stays.
- `confQ` now reads the screen wall from where the screens stand, and falls back to the stored wall only when there are none, so a room turned as a
  whole keeps its screens where they are on the next fit-out.
- Smallest clear size each set room can be pulled to (width alone, depth alone): 26 sqm 2.608 x 5.100 m; 40 sqm 2.608 x 6.448; 60 sqm 8.308 x 4.200;
  70 sqm 9.108 x 4.700; 80 sqm 9.708 x 5.200; 90 sqm 10.308 x 5.700; 100 sqm 10.808 x 6.200.

### Conference room measurements

Shown in a room's Details when the room holds a wall display at least `dispMinW` wide or a projector screen (the widest one counts). They are
measurements only: no pass or fail, no colour, no recommended range.

| Row | How it is measured |
|---|---|
| Display width, height, diagonal | The item's outside size (`w`, `h`); the diagonal also in inches. A projector screen's size includes its case. |
| Screens, Each screen | The number of projector screens (or the one display) and each one's outside size, with the diagonal in inches. With several screens the distances below are to the middle one. |
| Seats at the table, on the back bench, in all | Chairs (shape `chair`) whose centre is in the room; bench runs in the room at one person for each `benchSeat` (600 mm) of length; the two added. |
| Chairman to the centre screen, Chairman distance ÷ screen height | Shown when a chair is labelled `Chairman`: plan distance from its centre to the middle screen's centre, and that over the screen's height. |
| Display to nearest and farthest seat | Plan distance from the display's centre to each chair's centre. |
| Farthest seat distance ÷ display height | That distance over the item's height. |
| Speakers, ceiling speaker spacing | All speakers in the room; for ceiling speakers, each one's distance to its nearest neighbour (smallest to largest). |
| Acoustic wall and ceiling panels | Wall panels: width x height. Ceiling panels: width x depth. Share of wall area (perimeter x ceiling height, doors and windows not taken out) and of the room's floor area. |

### AI commands added with it

- `{"do":"conference_room","room":"name or id",["seats":12],["arrangement":"auto|table|u"],["size":60],["screen":"display|projector"],["bench":true],["acoustic":true]}` runs the same fit-out;
  `"x","y","w","h","name"` instead of `"room"` draws the room first, and `"x","y","size"` draws one of the seven set rooms. Doors issued before it are read; the command adds no door.
- `{"do":"carpentry","type":"bench|low|tall|table|shelf|panel|niche","pts":[[x,y],[x,y]],["flip":true]}` calls `carpMake`.
- `place` of a library item whose mounting is `wall` seats it on the nearest wall face (`seatWindow`), with optional `"height"` for `z`.

## Services: typed service runs and risers (18 Dec 2026)

Goal step G1, slices 1 and 2. Ceiling trunking has grown into typed service runs that a person draws by hand with the Services tool
(Library › Electrical › Services, command search, and the phone's Draw sheet), and risers that pass through floors.
The plan format stays at version 8: a run is still the object type `trunk` with optional fields, and a riser is an ordinary item kept in the
building's existing list of through-floor objects (`bld.cores`, where lifts, stairs and shafts are).

**Drawing only.** Nothing sizes, spaces, slopes or checks a service. No engineering rule is in this code. Every number in this section is a starting
value for drawing that the coder chose, not a size, level or clearance from any standard; the owner approves engineering rules later.

### A run

| Field | Meaning |
|---|---|
| `t` | `trunk`. |
| `pts` | The line on plan, mm. A run drawn with the Services tool is one straight piece: exactly two points (owner, 18 Dec 2026). A line drawn with bends makes one run per straight piece; the pieces are loose objects, not grouped (as Carpentry's are not). |
| `sys` | The system: one of the keys below. Absent means old cable trunking, drawn exactly as trunking was before this work (grey, round ends, its bare size as the label, all its points in one object). |
| `w`, `h` | The section, mm. A pipe holds its diameter in both and is drawn round in 3D. |
| `sd` | The level as the top's distance below the **slab soffit**, mm (owner, 18 Dec 2026: services are always measured down from the soffit, never from a ceiling). The soffit is the underside of the slab above: the floor's ceiling height plus its ceiling void. This is what a new run stores. |
| `z` | The level as the underside's height above the floor, mm. |
| `drop` | Old data only: the top's distance below the floor's ceiling, mm, as trunking always had. Old trunking with no `sys` keeps it. A typed run saved with it (the first services build) stays exactly where it was; Details shows it from the soffit and writes `sd` when its level is next changed. A run stores one of `z`, `sd`, `drop`, never more: `z` wins, then `sd`; loading removes the others. Details shows the level both ways (top and underside, below the soffit and above the floor), and how far the run is above or below the ceiling of the room it is in. |
| `col` | The user's own colour. Absent means the system's colour. |
| `label` | The user's own text on the plan in place of the code and size. |
| `fall` | A fall along a typed straight piece, as 1 in `fall` (40 is 1:40), from 1 to 10,000. Absent means level. With it, `z`, `sd` or `drop` is the level of the **high end**, so changing the fall keeps the upstream end where it is. |
| `low` | With a fall: which end is lower, `0` the start, absent the end. |
| `dn` | The ends that drop to the unit under them: `[1]`, `[0]` or `[0,1]` (0 the start, 1 the end). Absent means none. The drop itself is never stored: it is drawn from whatever unit is under that end now (see "Drops to plant and fittings" below). |
| `bend` | The bend style (21 Dec 2026): `90` square steps and corners (vertical pieces, closed corners, a ball on a pipe), `45` angled fittings, `c` curved. Absent means `90`: every run saved before this opens unchanged. New runs get their system's starting style (`SVC_BEND_DEF`, see "Bend styles" below). |

**Bend styles** (`459-services-bends.js`, owner, 21 Dec 2026). The fittings are worked out each time the plan is drawn, never stored. Where two
pieces of one run meet in a line at different levels, a `45` run changes level with one 45° piece taking as much length along the run as the
height it changes (pipes with rounded elbows, ducts mitred), a `c` run with an S of two arcs. Where they meet at one level at an angle, a `c` run
turns on one arc; a `45` run turning more than 50° turns with two 45° elbows and a short straight. The fitting takes its length from both pieces
(their solids are cut back); where a piece is too short the fitting is made tighter, down to the square step. Pass under and Pass over move their
cuts out by half the fitting's length so the dipped piece keeps the clearance of a square step. The clash check reads the fitting in short slices.
Drawing values, not fitting sizes and not rules: `SVC_BEND_DEF` (pipes and drainage `45`; ducts, cable tray and trunking `c`), inner radius
`SVC_BEND.r` = 1 x the size across the bend (centre line 1.5 x), 45° turn cut-back `SVC_BEND.x45` = 1 x the size. The plan format stays at
version 8: `bend` is optional, and a StoreyBook from before draws a run with it as square steps.

**Supports and joints** (`461-services-supports.js`, owner, 21 Dec 2026). In the 3D view only, each run gets hanger rods from the slab soffit (a
band clamp and one rod on a pipe, a bearer and a rod each side under a duct, cable tray or trunking), flanges round air ducts and couplings round
pipes. Drawing values, not support spacings or fixing sizes from any code (`SVC_SUP`): rods 2,000 apart on pipes and 2,400 on the rest, plus one
300 from each end (so near every bend) and one at the middle of each curved turn; flanges every 1,200, couplings every 6,000. Nothing is stored;
they are never on the plan, in the clash check or in the headroom check. Tags › Services › "Supports and joints (3D)" (`P.layers.sv_sup`) turns
them off. They are merged into one mesh per material per floor.

**Opening an older file.** A saved run that has `sys` and more than two points is split into its pieces (`svcSplit` in `448-services.js`, called from
`migratePlan`): the first piece keeps the id, the others get `id-2`, `id-3`, and each keeps the system, section, level, colour, label and group.
Old trunking with no `sys` is never split and is written back unchanged. The AI command `trunk` still makes old trunking.
A StoreyBook from before this work that opens a newer file draws each run as grey trunking of the same section (it ignores `sys` and `label`;
a run whose level is held as `sd` or `z` is put 30 mm below the ceiling there).

**Joins are worked out, not stored** (`svcJoints`), each time the plan or the 3D view is drawn:

- a **bend**: two or more pieces of one system that end on the same point with their undersides at the same level. On plan a disc of the run's
  width closes the corner; in 3D each duct, tray or trunking solid carries on half a width past the shared end, and a pipe gets a ball at the bend.
- a **set**: the same, with the undersides at different levels. A short vertical piece at that point joins them, from the lowest underside to the
  highest top, with the section of the largest piece. It appears when a piece's level is changed and goes when the levels match again.
  On plan it is a ring with a dot at the point. Details says both levels.

Moving one piece does not move its neighbours: nothing ties them together yet (that is for the step where devices and runs connect).

### Systems, codes, starting sizes, starting levels and colours

The table `SVC_SYS` at the top of `src/app/448-services.js`; edit it there. The user's own size and level for a system are kept in `P.svc.def`,
the last system in `P.svc.sys`, and whether the level is typed as a drop or a height in `P.svc.by`.

The starting levels are bands, 50 mm apart, so that the kinds of service do not land on top of each other when first drawn:
air ducts with their top 30 below the slab soffit, pipes 380 (below the deepest duct, 300, plus 50), cable tray and trunking 530 (below the largest pipe,
100, plus 50). The data cable tray starts at 730, 100 under the cable tray (rule ELE-36). With the starting sizes the bands are 780 mm deep in all. Systems in one band share a starting level; two of them that cross are
separated by hand with Pass under or Pass over. The bands, their order and the gaps are the coder's choice for drawing, **not a coordination standard**;
they are the owner's to approve as rules later. (The first build gave each of the ten systems its own band. That came to 1,920 mm, more than a ceiling
space holds, so it was changed to three bands on 18 Dec 2026.) Old trunking with no `sys` keeps the 30 below the floor's ceiling it always had.

| Key | System | Code | Starting section mm | Starting level (`sd`): top below soffit mm | Colour |
|---|---|---|---|---|---|
| `sa` | Supply air duct | SA | 400 x 300 | 30 | `#1b9aaa` |
| `ra` | Return air duct | RA | 400 x 300 | 30 | `#b89b14` |
| `ea` | Exhaust air duct | EA | 300 x 250 | 30 | `#9a6a3c` |
| `chw` | Chilled water pipe | CHW | diameter 100 | 380 | `#7a5fd0` |
| `spm` | Sprinkler main | SPM | diameter 100 | 380 | `#d2478f` |
| `dr` | Drainage pipe | DR | diameter 100 | 380 | `#6e7a2e` |
| `dw` | Domestic water pipe | DW | diameter 50 | 380 | `#4f7fa8` |
| `spb` | Sprinkler branch | SPB | diameter 40 | 380 | `#dd77aa` |
| `ct` | Cable tray | CT | 300 x 100 | 530 | `#e8711a` |
| `tr` | Cable trunking | TR | 150 x 100 | 530 | the grey trunking always had (`#9aa1a8` on plan; `#b4b9bd` light and `#8a9097` dark in 3D) |
| `drm` | Dry rising main (26 Dec 2026) | DRM | diameter 100 | 380 | `#c0271c` |
| `wrm` | Wet rising main (26 Dec 2026) | WRM | diameter 150 | 380 | `#8f1d2c` |
| `dt` | Data cable tray | DT | 100 x 50 | 730 (100 under the power tray: rule ELE-36) | `#0f8a5f` |

`dt` (22 Dec 2026) is for telecommunication and data cables; `ct` and `tr` are for power. Plans from before keep their `ct` and `tr` as they are. The gap between the two
families (ELE-35) goes by two plan settings the user types: `elec.pv`, the highest voltage of the power cables in V (not rounded; absent: not set), and `elec.pc`,
`single` or `multi` (absent: not set). Both are cleaned on opening by `elecClean`.

### Crossings

- **Reading the order on plan.** Where two runs cross and one is wholly below the other, the lower one is drawn with a small break either side of
  the upper one, and lower runs are drawn first. Runs that overlap in height cross with no break, as before. (`svcBreaks`; one pass over the pairs of pieces, with a box test first.)
- **Pass under, Pass over.** With one piece selected, Details lists each run it crosses on plan and offers both. The piece is cut in three about the
  crossing and the middle piece is put below or above the other run; the sets join it. One undo step. It is refused, with a message, when the piece
  would go below the floor or above the slab soffit. It never happens by itself and there is no warning about crossings.
  The two numbers are in `SVC_PASS` and are **not clearances from a code**: `gap` 50 mm between the two runs, and `side` 150 mm that the moved stretch
  carries on past each side of the other run (measured to the near face of the vertical piece). The user changes them in Details (`P.svc.gap`, `P.svc.side`).
- **Next to a joint (20 Dec 2026).** Where the piece's end joins another solid of its own system (the main a branch comes off, the next piece at a
  bend, its riser; sprinkler main and branch count as one), the vertical piece is put between that solid and the run crossed: `side` is kept where
  there is length for it, shared out where there is less, and the pass is refused, with the distances in the message, where the vertical piece does
  not fit at all (`svcJoinReach`). Before, the drop could start inside the main and make a new clash.

### A riser

A vertical run through floors. It is placed with the Services tool set to "Riser" (a choice in the tool's Details beside the system, and a button
on the phone's strip), with one click.

| Field | Meaning |
|---|---|
| `t`, `cat`, `shape` | `item`, `Services`, `riser`. `isRiser` in `448-services.js` tests the shape. |
| `sys` | The system. |
| `w`, `d` | The section on plan, mm (a pipe holds its diameter in both and is drawn as a circle). |
| `x`, `y`, `r` | Where it stands and its turn, as for any item. |
| `from`, `to` | The bottom and top floors: level ids, as a lift or stair has. Empty means the lowest and the highest floor. |
| `label` | The user's own text in place of "SA riser". |

It is a building object (`isBldObj`): stored once in `bld.cores` and shown on every floor from `from` to `to`, so an edit on any floor edits the one
riser. On plan it is its section at true size in the system colour with one diagonal across it, and its code beside it. It runs from the bottom
floor's finished level to the top floor's slab soffit (not through the slab above the last floor it serves). It is left out of the furniture schedule,
the furniture count and the furniture overlap check.
A StoreyBook from before this work shows it as a plain box on each floor, and if a floor is edited there it becomes a loose item of that floor.

### The boxes (for the 3D view now and a clash check later)

- `svcBox(a, b, w, h, zb, floor, opt)`: the true box of one piece. It returns the centre (`cx`, `cy`), `len`, the direction `u` and normal `n`, the
  angle `ang`, the four plan corners `plan`, the levels above the floor `z0`, `z1` and in the building `wz0`, `wz1`, and `shape` (`rect` or `round`;
  for `round`, `dia` is the diameter and the box is the bounding box). With `opt.vert` it is a vertical piece: `a` is the point, `w` by `opt.d` the
  section on plan turned by `opt.ang`, and `h` its height.
- `svcBoxes(o, ceiling, floor)`: that box for every piece of a run, each with `id`, `sys`, `i`, and `e0`, `e1`: how far the drawn solid carries on
  past the piece's start and end (half a width at a bend of a duct, tray or trunking; nothing at a free end, at a set, or for a pipe; old trunking
  with no `sys` keeps half a width at both ends).
- `svcSetBoxes()`: the vertical piece of every set on the floor. `svcRiserBoxes(riser)`: one box per floor the riser passes, each on that floor's own
  level (`lv`, `level`). `svcAllBoxes()`: every run, set and riser piece on the floor being edited.

The 3D view, Walk and the Building view draw their solids from these boxes.

### Schedule

A Services part: one line per system and section with the number of runs (pieces) and the length in metres. A run's length is its length on plan
plus the vertical pieces that join it: a set adds the step between the two levels (its height less one section). The CSV has the vertical part in its own column.
Risers have their own lines ("Supply air duct riser"): system, section, how many, and the total height in metres. No rates.

## Ceilings: the slab soffit, the floor's ceiling and a room's false ceiling (18 Dec 2026)

Owner: "most buildings now are designed with open ceilings, so always measured down from slab soffit, have a function to add false ceiling and
to be able to push and pull where required."

**What the building model already had, unchanged.** Every floor has a ceiling height (`bld.ceiling`, or the floor's own), a ceiling void over it
(`bld.void`) and a slab. Floor to floor = ceiling + void + slab. Walk draws a ceiling at the ceiling height and ceiling items hang from it.
The **slab soffit** is the underside of the slab above: ceiling + void above the floor. Nothing was measured from it before; service runs now are (`sd`, above).
No stored number changed meaning, and the plan format stays at version 8.

**What is new: one room can differ from its floor.** One optional field on a room:

| `fc` on a room | Meaning |
|---|---|
| absent | The plan's default. In a plan without the `oc` mark (every plan made before 18 Dec 2026): the floor's ceiling, exactly as before. In a plan with `oc: 1`: open to the slab soffit. |
| a number above 0 | The room has its own false ceiling at that height above the floor, mm. Never above the soffit. |
| `0` | The room has no ceiling: it is open to the slab soffit. |
| `"floor"` | The room has the floor's ceiling, at the height set in Floors and following it. Only written in a plan with open ceilings, where absent means open. |

**New plans start open** (owner, 18 Dec 2026). A plan carries `oc: 1` at plan level when it was made from then on: `blankPlan()` sets it, so every
way of making a plan gets it (the first plan of a session, New, the + tab, My plans, the tutorial's plan, the Programme's "build again in a new tab";
the sample floor sets it itself). Opening a file keeps what the file says: a file without the mark never gets it (`migratePlan` writes the key with no
value, so a plan laid over a blank one does not pick the mark up, and nothing is written to the file). The AI's commands draw into the plan that is open,
so they follow that plan; importing a drawing does the same. Undo and redo do not touch the mark.
In a plan with open ceilings Walk draws no ceiling over the whole floor; a room on the floor's ceiling gets its own plane, and the plan writes
"Ceiling 2,800" under such a room (and nothing under an open one).

**Walls of an open room rise to the slab soffit.** In the 3D view with walls shown to the ceiling, a wall beside a room that is open is drawn to the
soffit; a wall whose rooms all have a ceiling stops at the floor's ceiling height as before; a wall shared by an open room and a room with a ceiling
takes the higher (`fcWallOpen` in `449-ceilings.js`). Walk already drew every wall floor to floor, and the Building view to the soffit; neither changed.

**The conference room preset in an open room.** Its layout is worked out for the floor's ceiling height. What it puts on the ceiling (projector,
speakers, microphone, acoustic panels) is given a `drop` of the difference, so it hangs at that height from the soffit and every piece is where it
would be under a ceiling. If the room is later given a false ceiling, that drop stays until the room is fitted out again.

- **Add false ceiling** (a room's Details, and Search): the room gets its own, starting 50 mm under the underside of the lowest service run or device
  in the room (`FC_DEF.under`, a drawing default, not a clearance; owner, 19 Dec 2026), so the ceiling hides them. In a room with no services it starts at the
  floor's false ceiling height (2,800; on a floor with no ceiling void, 300 below the soffit). It stays within the limits and does not move afterwards when
  services are added or changed: the room's Details names the runs that pass through the ceiling and those below it. **Remove false ceiling** opens the room to the soffit. **Use the floor's ceiling** deletes `fc`. Each is one undo step.
- **Height**: a number in Details, and Push/Pull: on the plan a click on the room and a typed value; in 3D press the ceiling and drag.
  Limits (drawing limits, not rules): not above the soffit, not below 1,000 mm, the same floor a storey's own ceiling has in Floors (`FC_DEF` in `449-ceilings.js`).
  A room without its own ceiling still sets its floor's ceiling height with Push/Pull, as before.
- **What follows it**: anything on the ceiling (the Ceiling category and items mounted on the ceiling) hangs from the ceiling of the room it is in:
  that room's false ceiling, else the floor's ceiling, else the soffit where the room is open (`ceilAt`). **Services do not**: they stay under the soffit.
- **Drawing**: Walk draws a room's false ceiling as a solid plane (it hides what is above it) and leaves the floor's ceiling out over a room that is
  open or whose own ceiling is higher. The 3D and Building views, which show rooms open from above, draw it see-through. The plan writes
  "False ceiling 2,400" or "Open ceiling" under the room's name. The schedule has a False ceilings part: the area in m2 at each height (rooms with their own), and the CSV the same.
- A room is copied, split and saved with its `fc`. A false ceiling over part of a room is not built; it would be its own outline later.

Still following the floor's ceiling height, whatever the room's own ceiling is: door and window heads, full-height carpentry, the conference preset's
layout rules and its wall-area measure, the facade skin and the sun study's shadow ceiling in the 3D view, the Half and Hidden wall choices, and
Push/Pull on a room that has no ceiling of its own (it sets the floor's ceiling height).

## Service devices and plant (18 Dec 2026)

Goal step G1, slice 3. Devices are placed by hand from the Library and counted in the schedule. **Drawing only**: nothing spaces devices, sizes them,
or checks what a room needs. Every size below is a drawing default chosen for this app, not an equipment size and not from any code.
The plan format stays at version 8: a device is an ordinary item with optional fields, and plant is plain items.

### A device on a run

| Field | Meaning |
|---|---|
| `t`, `cat`, `shape` | `item`, `Services`, and one of `dsp`, `ddf`, `drg`, `deg`, `dvl`, `dco`. `isDev` in `040-categories.js` tests the shape. |
| `sys` | The system it belongs to: its run's while it is on one; otherwise the first it can sit on, or the user's choice in Details. |
| `on` | The id of the run it sits on. Absent when it is on no run. |
| `at` | How far along that run it is, 0 to 1. |
| `sd` | Its level: how far its fixing point is below the slab soffit, mm. On a run it is the run's underside (a device that hangs under) or centre line (a device in the line of a pipe), brought up to date whenever the plan is drawn. Off a run it starts at the system's starting level (as if under, or in, a run of the starting size) and can be typed in Details. |
| `p` | `[x, y]` where it was when last looked at. This is how a move by hand is told from a move of its run. |

| Library code | Device | Shape | Sits on | How | Drawing size mm (w x d x h) | Plan symbol |
|---|---|---|---|---|---|---|
| `SPRH` | Sprinkler head on a pipe | `dsp` | sprinkler branch, sprinkler main | under | 80 x 80 x 60 | a ring with a dot |
| `DIFS` | Supply diffuser on a duct | `ddf` | supply air duct | under | 600 x 600 x 150 | a square with both diagonals |
| `GRLR` | Return grille on a duct | `drg` | return air duct | under | 600 x 600 x 100 | a square with one diagonal |
| `GRLE` | Exhaust grille on a duct | `deg` | exhaust air duct | under | 300 x 300 x 100 | a square with two louvre lines |
| `VLV` | Valve on a pipe | `dvl` | chilled water, domestic water, sprinkler main | in the line, turned along the pipe | 250 x 120 x 250 | two triangles point to point |
| `CLNO` | Cleanout on a drain pipe | `dco` | drainage pipe | in the line | 150 x 150 x 150 | a ring with a square plug |

Symbols are drawn in the system's colour, never smaller on screen than can be seen and picked, on top of the runs. The system code is written beside a
device once it is large enough on screen (a diffuser always; a sprinkler head when zoomed in), and the user's own label always.
A floor trap is not included: it sits in the floor and drains to a pipe under the slab, which is the floor below's run.
The library's older ceiling items (`SPR` sprinkler head, `GRS600` and `GRR600` grilles, the fan coil units) are unchanged: they hang from the room's ceiling and do not go onto runs.

**Keeping a device with its run** (`devSync` in `451-devices.js`, called before the plan and the 3D view are drawn; it never makes an undo step of its own,
so one undo takes back the action and what it did to the devices):

- placed, or moved by hand: it snaps onto the nearest run of a system it can sit on within reach (`SVC_DEV_REACH`, 300 mm from the run's edge, a drawing default); otherwise it is left where it is, on no run;
- its run moved, turned or had an end dragged aside: it keeps its place along the run;
- its run was cut in three (Pass under, Pass over): it stays where it is, on the piece under it, and goes down or up with that piece;
- its run's level changed: it takes the new level;
- its run was deleted: it stays where it was, at the level it had, on no run.

Details says which run it is on, its level both ways (below the soffit, above the floor), and how far it is above or below the ceiling of the room it is in
(a measured number, no judgement). A room's ceiling never moves a device.
The schedule's Services part has a Devices table: one line per device, system and label with the count and how many are on no run; the CSV has the same.
Devices are left out of the furniture schedule, the furniture count and the furniture overlap check. They are on the Services layer (on the Ceiling layer until slice 4).

### Plant

Plain library items: no new object kind. Category `Plant` (filed under Mechanical) and two boards under Electrical › Switchgear.

| Code | Item | Drawing size mm (w x d x h) | Stands |
|---|---|---|---|
| `AHU` | Air handling unit | 2400 x 1200 x 1800 | on the floor |
| `PUMP` | Pump set | 1200 x 600 x 900 | on the floor |
| `TANK` | Sprinkler tank | 3000 x 2000 x 2400 | on the floor |
| `SWB` | Main switchboard | 2000 x 800 x 2100 | on the floor |
| `DB` | Distribution board | 600 x 200 x 800 | on the wall, underside 1200 above the floor |

These eleven rows are in `src/app/025-services-library.js` (not in the first page's list) and are joined to the built-in library by `libBuiltIn()`.
A library saved before them gains them once (library step 13 to 14).

## The owner's answers of 19 Dec 2026: slab at 3,000, open rooms, the older ceiling items, the floor trap

- **New plans have the slab soffit 3,000 mm above the floor.** `ensureBld` gives a plan that carries the open-ceilings mark (`oc: 1`) a ceiling void
  of 200 (`BLD_OPEN_VOID`) over the 2,800 a false ceiling starts at, the first time its building is made: 2,800 + 200 = 3,000 to the soffit, and 3,250
  floor to floor with the 250 slab. The numbers are stored in the plan's own building, so a plan made before keeps the 900 it was saved with (soffit 3,700),
  a file with no building in it still gets 900, and a plan with open ceilings saved before this keeps its 900 too. No migration and no new mark.
  Everything measured from the soffit follows: the service bands (top of ducts 2,970, underside of tray 2,370), risers, devices, the conference kit (it hangs 200 down).
- **Floors panel wording.** In a plan with open ceilings the two numbers read "False ceiling height" and "Void above it, to the slab" (each with its
  explanation on the i). A plan made before still reads "Floor to ceiling" and "Ceiling void".
- **Push/Pull on a room that is open** changes nothing and says "This room has an open ceiling. Add a false ceiling first". A room on the floor's ceiling
  sets that height; a room with its own false ceiling sets that ceiling. Plans made before are unchanged.
- **To the ceiling means to the slab in an open room** (`fcCap`, `fcCapAt` in `449-ceilings.js`): full-height carpentry, and the cap on a door or
  window head (a full-height window runs to it). A door or window keeps its own height. In a room with a ceiling, and in plans made before, the floor's ceiling height as before.
- **The older ceiling items** `SPR`, `GRS600` and `GRR600` are no longer offered in the Library panel or in Search (`libHidden`), as long as the library
  has the device that replaces each (`SPRH`, `DIFS`, `GRLR`). The rows stay in the library and in its CSV, so plans that use them, the AI's `place`
  command and an import of a saved library are as before; a library without the replacement still offers the old row.
- **Floor trap** `FTRP` (shape `dft`, 150 x 150 x 50 mm, a drawing default): a device that stands on the floor and sits on no run. It was on the furniture
  layer; since slice 4 it is on the Services layer with the other devices (under Drainage pipe), and is counted in the schedule's Devices table under drainage. Library step 14 to 15 adds it to a saved library.
- **Labels.** A device's code is written beside its run, clear of the band; the run's own text moves along the run to a place with no device under it, or is left out when there is none.

## The Services layer, the systems and the legend (slice 4, 19 Dec 2026)

- **Layer.** Service runs (t `trunk`, old trunking with no system counts as Cable trunking `tr`), risers and devices (the floor trap too) are on
  their own layer, `P.layers.svc`, listed in Layers under Ceiling items. Ceiling items keeps lights, speakers, panels and cameras. False ceilings are
  on no layer, as before.
- **Systems.** Each system of `SVC_SYS` is shown or hidden on its own: `P.layers['sv_<system>']` false hides it. `svcShown(k)` is the Services
  layer and the system together. `visible(o)` uses it for runs, risers (their `sys`) and devices (`devSysOf`), so a hidden system is not drawn on
  the plan, in 3D, in the Building view or in Walk, cannot be clicked, boxed or Select-all'd, and is not snapped to: a device placed or moved by
  hand snaps only to runs on show. A hidden run makes no break in a run under it, and its corners and level changes go with it. The schedule
  still counts everything. Like every layer setting it is kept per browser in the settings (`osk-prefs`), not in the plan file, so plan format 8
  is unchanged.
- **Older settings.** The first time this version reads settings with Ceiling items hidden and no Services setting, Services starts hidden too, so
  what the person saw does not change; `P.lySvc` marks that this was done once.
- **Legend** (`452-services-legend.js`). On the plan, top-left of the free width (right of the Library when it is open), a key lists the systems on
  show that have a run, riser or device on this floor: colour swatch, code, name, in `SVC_SYS` order. It shows only with the Services layer on and
  something to list, not in 3D or Walk. Its title folds it to one small button (`P.svcLegShut`, per browser). Plan as PNG image adds the same key
  in a column right of the drawing (the picture is wider by that column). DXF export and the 3D view's Save image carry no legend.

## Hard clashes between services (goal step G2, 19 Dec 2026)

`453-services-clash.js`. Geometry only: two solids clash when they overlap by more than `SVC_CLASH_TOL` (1 mm) in every direction. That number
is a tolerance for rounding, not a clearance; nothing asks for a gap between services and no rule from any code is used.

- **Solids.** A run piece is its `svcBoxes` box (with `e0`, `e1` at a bend); a pipe is the cylinder round its centre line, so two pipes side by side
  whose boxes touch at a corner do not clash. A set is its `svcSetBoxes` box. A riser is its outline on the plan (`w` along its own x, `d` along its
  own y, turned by `r`, as the plan draws it) from the floor to the next floor, or to the slab soffit on its top floor. A device is its outline on the
  plan from `devLevel`'s underside to its top (a sprinkler head is a small upright cylinder). Columns (`col`, round `colr`) and cores (stairs and
  lifts) stand from the floor to the slab soffit (a column with its own height `h` to that height). Services shafts (`shape:'shaft'`) are left out.
- **The slab and the ceilings.** A run or device (not the floor trap) whose top is above the slab soffit clashes with the slab above. A run that a
  room's ceiling cuts (underside below it, top above it, over the room) clashes with that ceiling: the room's own false ceiling, or the floor's
  ceiling where the room has it. Rooms open to the soffit have none. Devices are not tested against ceilings: they sit in them.
- **Not clashes.** A device and its run (`on`), or the piece of the same line it touches at a bend. Two pieces of one system that meet end to end,
  or where one ends inside the other's outline (a bend, a set, a branch); a set and its pieces; a riser and a run of its own system that ends inside
  the riser's outline. Sprinkler main and branch count as one system for these joints. Two structure solids are never tested.
- **Result.** `svcClashFloor()` lists `{a, b, x, y, z, kind, txt, hidden}` for the floor in `S.objs`: `kind` is `svc`, `col`, `core`, `slab` or
  `ceil`; `b` is the other piece, the column or core, or the room (absent for the slab); `txt` names both, the smaller first ("Chilled water pipe ø100
  through Supply air duct 400×300"). Systems hidden in Tags still count; `hidden` marks them and the row says so. Neighbours are found with a 2 m
  grid. `svcClashActive()` keeps the floor being edited and works it out again only when `clashDirty` was set or the plan's revision changed;
  `svcClashAll()` adds every other floor, worked out again when the revision or the floor being edited changes.
- **Shown.** Checks: "Clashes · services" with the count per floor and a row per clash; a click goes to its floor, selects both and zooms to them
  (on a phone the Details drawer closes so the plan shows). Plan: a red ring with a cross at each clash on the floor, with the Show clashes setting.
  3D and Walk: the clashing runs, sets, risers and devices are tinted red. The AI's `check clashes` adds a line with the count per
  floor and the open floor's clashes with their ids. The Building view draws no services (owner, 20 Dec 2026: it shows the facade), so it tints nothing.

## One services zone, offset crossings and headroom (20 Dec 2026)

`455-services-zone.js`. Owner: in a tight ceiling void services share one zone and the smaller one offsets under or over the other at each crossing.

| Name | Value | Meaning |
|---|---|---|
| `svz` (plan key) | absent or `1` | Levels for new runs. Absent: **Separate bands**, the `sd` of each system in `SVC_SYS` (every plan made before this). `1`: **One zone**. Saved in the plan, part of Undo; only the value 1 is read. |
| `SVC_ZONE.sd` | 30 | One zone: a new run of any system starts with its top this far below the slab soffit, unless the user typed a level for that system. A drawing default, not a coordination standard. |
| `SVC_GIVE.never` | `['dr']` | Systems that never offset (drainage keeps its fall). The other run moves. |
| `SVC_GIVE.then` | smaller section, then the later | Otherwise the piece with the smaller section (a pipe's is its circle) gives way; with equal sections the one drawn later. **The app's default, not a code rule**, awaiting the owner's approval. |
| `SVC_HEAD.min` | 2,000 | Rule ARC-51 (`docs/rules/architecture.md`), BCA Approved Document v7.08 cl. C.3.2.1: 2.0 m headroom to the underside of any duct, pipe or fitting. |

- **Offset crossings** (`svcOffsetDo`). For each hard clash between two service pieces that cross on plan, the piece that gives way gets Pass under,
  else Pass over (the same cut as the buttons, `svcPassDo`). After each try the floor's clashes are worked out again: a try is kept only when there
  are fewer clashes and none that was not there before (a piece cut from a run counts as that run); otherwise it is put back and the other way tried.
  A clash neither way fixes stays listed, with the reason under its row. Pieces that run side by side (not across) and two drainage pipes are left
  with the reason. It runs in One zone on the pieces of a run as it is finished (its own undo step after the one that drew it), and on the whole
  floor from the Checks button "Offset all crossings on this floor" in either mode (one undo step). The moved pieces are selected.
- **Headroom under services** (`svcHeadFloor`, every floor). Checks lists each run and device whose underside is below 2,000 above its floor's
  finished level, with the floor and the height; a click selects it and zooms to it. Floor items (the floor trap) and plant are left out. A vertical
  piece is never listed on its own: its underside is that of the lower run it joins, which is listed.
  3D, Walk and the Building view: the clashing runs, sets, risers and devices are tinted red. The AI's `check clashes` adds a line with the count per
  floor and the open floor's clashes with their ids.

## Falls on service runs (backlog item "Drainage falls", 20 Dec 2026)

`448-services.js` and `456-services-fall.js`. A typed straight piece may fall (`fall`, `low` above). No plan format change: a plan from before has
neither and opens level; an older StoreyBook ignores both and draws the run level at its high end's level.

- **Details.** "Fall (1 in N)" takes 1:40, 1 in 40, 1/40 or 40, and level (or 0, or nothing) for none; "Lower end" is Start or End. The level box
  then reads as the high end's, and a line says how much lower the low end is, the drop and the length along the slope. A new run is level (the
  owner has set no default for drainage).
- **Levels.** `svcLevel` gives the stored level (the high end's), `e` (each end's underside and top), `dz` (the drop) and `mbot` (the lowest
  underside). `svcLvAt(o, t)` gives the level at a place along the piece.
- **3D and Walk.** One solid per piece, tilted by the fall, its length along the slope.
- **Plan label.** The fall is added to the code and size: `DR ø100 1:40`.
- **Schedule.** A falling run counts its length along the slope; its line says how much is along the slope and the total drop. The CSV gains a
  `Fall m` column when any run falls.
- **Clash check.** A falling piece is cut along its length into solids that each drop no more than `SVC_CLASH_STEP` (4 mm), so a clash near its low
  end is found and one near its high end is not. A branch that ends on it is a joint, judged on the whole piece's outline.
- **Headroom.** A falling piece is measured at its low end, and its row points there.
- **Pass under, Pass over** (and Offset crossings). On a falling piece every cut piece keeps the fall: the outer pieces stay on the piece's own line
  and the dip is parallel to it, clear of the other run by the gap over the whole crossing. A drainage pipe that falls is never dipped (the bend
  would hold water): the button says so. Drainage still never moves for Offset crossings.
- **Joins.** Bends and level changes (sets) compare the level at the end that is on the point, so a falling run cut in pieces still meets as a bend.
  Where two pieces of one system meet end to end at levels more than `SVC_STEP` (5 mm) apart and one of them falls, Details warns of a step with
  both levels and offers "Line up with it" (moves the piece, its fall kept).
- **Drainage falls · SVC-D18** in Checks, every floor (`svcFallAll`). A drainage piece is listed when it is level or falls outside 1:20 to 1:60
  (SVC-D18, PUB Code of Practice on Sewerage and Sanitary Works 3rd ed., Table 7); a condensate drain (a drainage piece labelled condensate, or one
  with an end on an `AHU`) when it is level or shallower than 1:100 (SVC-D23, BCA Green Mark 2021 Maintainability Technical Guide). A click goes
  to the floor, selects the pipe and zooms to it. An `AHU` now also takes drainage (its condensate drain) as a connection.

## Connections, open ends, labels and the shared-layout notice (owner's review, 20 Dec 2026)

`454-services-ends.js`. Design completeness only: nothing here is a code rule, and nothing is stored in the plan.

- **Connected.** An end of a typed run piece is connected when its end point, on plan, touches (within half the run's width, at least 50 mm):
  another piece of its system (an end of it, or along it: a tee; sprinkler main and branch count as one system), a riser of its system, a device of
  its system, plant that serves it (`SVC_PLANT` by library code: `AHU` sa ra chw dr, `PUMP` spm dw chw, `TANK` spm dw, `SWB` and `DB` ct tr), a
  sanitary fitting (shape `wc`, `basin`, `urinal` or `sink`: dw and dr) or a floor trap (dr). A drainage end also connects to a fitting or floor
  trap on the floor above whose footprint is over it. Levels are not compared.
- **Open ends.** `svcEndsAll()` lists every unconnected end on every floor (`{id, e, x, y, txt}`, `e` 0 for the start, 1 for the end). Checks shows
  "Open ends · services" with a row per end; a click goes to its floor, selects the run and zooms to the end.
- **Details.** A run: "Connects: ..." and which end is open; a drain on the floor below a fitting: "Under WC on L2: drains it through the slab".
  Plant, a fitting, a floor trap or a riser: the runs whose ends touch it, and for a fitting or trap the drains under it on the floor below. The
  schedule has "Plant and fittings": the number of runs that join each piece of plant, and for a fitting whether it has water and a drain (CSV: Item, Connections, Code).
- **Labels.** Room names and areas are boxes that service labels keep clear of (`svcRoomLblBoxes`). Risers whose labels would touch another riser
  or label are listed one under another to the right of the group (outside a services shaft they stand in), with a thin leader to each
  (`svcRiserLay`). A run's code and size takes the middle of its longest piece if that is clear of room text, riser labels and run labels already
  placed (longest runs first), else the first clear place along it, else it is left out; a label the user typed is kept where it was.
- **See-through.** On the plan (and in Plan as PNG image) the runs and their corners are one group at opacity `SVC_SEE` (0.6) with each piece's
  outline solid on top, so furniture under a duct shows. A run narrower than 4 px on screen is drawn solid. Devices, labels and the legend are solid.
- **Shared layout.** The first time the walls, doors, windows, rooms or columns of a typical floor change in a session (`typWatch`, after each
  change; Undo and Redo do not count, room names do not), a notice names the other typical floors. "Make this floor unique" gives the floor its own
  layout with the change in it and puts the shared layout back as it was before the change; "Keep shared" closes it. Once per floor per session.
- **Sanitary fittings.** Library group Sanitary (category `Sanitary`): `WC4070` WC 400 x 700 on the floor, `WB6045` wash basin 600 x 450 on the
  wall at 650, `UR4035` urinal 400 x 350 on the wall at 400 (LIB_V 16). Drawing sizes chosen for this app, not product sizes or code rules.
- Shop (LIB_V 23): `SHG2490` shelving, both sides 2400 x 900; `SHW2445` shelving against a wall 2400 x 450; `TIL2412` checkout till with belt 900 x 2400;
  `SHC1870` shop counter with till 1800 x 700; `TRL2410` trolley bay 2400 x 1000. Drawing sizes chosen for this app, not product sizes or code rules.

## Drops to plant and fittings (backlog items "Drops to plant and fittings" and "Connections compare heights too", 20 Dec 2026)

`457-services-drops.js`. A run end over a unit that serves its system (plant by code: `AHU`, `PUMP`, `TANK`, `SWB`, `DB`; a WC, basin, urinal or sink;
a floor trap) comes down to it through a vertical piece, the drop. A run stores only which ends drop (`dn`, above); a plan from before has none, and
an older StoreyBook ignores it (the run stops in mid-air above the unit, as it always did).

- **Where a drop meets the unit** (`SVC_DROP_AT`, drawing defaults chosen for this app, not product or code heights): plant and boards, their top;
  a WC, 400 above the floor; a basin or urinal, its mounted height plus half its own height; a sink unit, its top; a floor trap, the floor.
- **Made at once** when a run end comes to lie over a unit it serves, or such a unit is placed or moved under a run end: its own undo step, and a
  message says so. Not on Undo or Redo, on opening a plan, on going to another floor, or while the AI's preview is showing. Details on the run:
  "Drop to <unit>" and "Remove drop". A drain never drops to a sanitary fitting on its own floor: the fitting drains through the slab to the pipe on
  the floor below, as before.
- **Drawn** in 3D and Walk as one vertical solid of the run's section, from the unit up to the run's top; on the plan as a ring with an arrow at the
  run end ("drops to <unit>"). Pass under and Pass over keep a drop on the piece that keeps that end.
- **Schedule.** Its height less the run's own section counts as vertical length on its run's line.
- **Clash check.** A vertical piece of its run ("... drop to Air handling unit"); the run and the drop are a joint, not a clash. **Headroom** leaves
  drops out: they stand over the unit they come down to.
- **Connections compare heights.** A run end over a unit it serves is connected when its own level meets the unit's connection height (within 25 mm,
  rounding only) or through a drop. Otherwise Checks lists it under **Connected on plan only · services** (every floor), with "Drop to it"; a drain
  over a fitting on its own floor is listed there with no button. Open ends is unchanged.

## The AI's services commands (backlog G3, slice 1, 20 Dec 2026)

`458-services-ai.js`, run by `aiRun` (500-ai-commands.js). They make the same objects the tools make by hand; nothing new is stored.

- **service** `{"system","pts",["size":"WxH"|"dia"],["level":{"below_soffit"}|{"above_floor"}],["fall"],["label"],["bend"]}`: one run per straight piece (`svcMake`). `bend` is `90`, `45` or `curved` (default: the system's starting style).
  `below_soffit` sets `sd`, `above_floor` sets `z` (the underside). Drainage falls 1:60 toward its last point unless `fall` says otherwise (`0` is
  level); a fall on another system is allowed. In One zone the new pieces' crossings are offset at once, as the tool does.
- **riser** `{"system","x","y",["size"|"dia"],["from"],["to"]}` (`svcRiserNew`); **device** `{"code","x","y"}`: on the nearest run of its system
  within `SVC_DEV_REACH` of the run's edge, refused when there is none (a floor trap needs no run); **services_zone** `{"mode":"one|bands"}` (`svz`);
  **offset_crossings** `{["bend"]}` (`svcOffsetDo`; `bend` sets the style of the pieces that dip); **bends** `{"style",["system"]}` sets `bend` on every piece of the floor or of one system (`svcBendFloorDo`, 492-ease-bends.js); **drop** `{"id",["end"]}`: each end over a unit it serves on plan only gets `dn`.
- **check services**: the clash, headroom, open ends, connected on plan only and drainage falls checks as text lines, every floor.
- **Refusals** (approved rules only, named in the message; the whole command is refused and nothing is drawn): SVC-D18, a drainage discharge pipe or
  stack under 100 mm, or a fall outside 1:20 to 1:60; SVC-D23, a condensate drain (labelled condensate, or ending on an AHU) falling less than 1:100;
  ARC-51, a run whose lowest underside is under 2,000 above its floor (a drop is not a run).

Library revision 17 adds the **exhaust fan** `EXF` (Plant, a wall item, 400 x 200 x 400, underside 2,300) and the **roof exhaust outlet** `ROUT`
(Plant, 600 x 600 x 600, placed on the roof). Both take exhaust air ducts (`SVC_PLANT`); a duct meets the fan at its centre (`SVC_DROP_AT`). A
ceiling-hung unit's connection height is now worked from the ceiling and its `drop`. Sizes and heights are drawing defaults chosen for this app.

## Design review and the issue register (22 Dec 2026)

`474-design-review.js` (engine), `474-review-register.js` (Review tab). No AI. `designReview(opts)` gathers the app's checks on every floor as issues and
changes nothing; `reviewRound(who)` does the same and writes down what was raised and closed since the round before. Any file adds a check with
`REVIEW_CHECKS.push({id, disc, run(ctx)})`.

| Name | Value | Meaning |
|---|---|---|
| `rv` (plan key) | absent, or `{prio, gap, acc, log, hist}` | The review's part of the plan. Absent until it is used, so older plans are saved as before. Cleaned on opening by `rvClean`. `prio`, `gap` and `acc` follow Undo; `log` and `hist` do not. |
| `rv.prio` | `{system: 0 to 5}` | Which service moves when two clash: the higher number moves, 0 never moves, absent is 3. Starting values, not a rule. Drainage (`SVC_GIVE.never`) cannot be set. Between equals: the smaller section, then the one drawn later. |
| `rv.gap` | `{on, list:[{a, b, mm}]}` | Gaps the user typed, between two systems (`*` is any). Off and empty until then; 0 is not checked. No number comes from the app (drafts: `docs/proposals/review.md`). |
| `rv.acc` | `[{id, why, by, at, txt, disc, floor}]` | Issues accepted, each with a typed reason. |
| `rv.log`, `rv.hist` | up to 2,000 and 50 | Each issue with the round it was raised (`r0`) and gone (`r1`); each round with who asked, open, raised, closed, accepted. |

AI commands: **check** `{"what":"review",["disc"]}`: the open issues as short lines by discipline, with ids and fix commands. **pass** `{"id","other",["bend"]}`:
at that one crossing the run that gives way dips under or over the other. A dip that would leave less than the headroom of ARC-51 is put back.

## Fire protection (26 Dec 2026)

`src/app/469-fire-a-layout.js` (rules, layout, commands, review) and `469-fire-b-draw.js` (symbols, 3D, buttons). The plan format does not change: no new field.
The library goes from version 24 to 25 and gains the eight rows below. Sizes and heights are drawing defaults chosen for this app, not from a code, but for the
call point, whose middle is 1,000 above the floor, inside the 800 to 1,200 of rule SVC-D04.

| Library code | Item | Shape | Group | Placed by the app |
|---|---|---|---|---|
| `HREEL` | Hose reel | `fhr` | Fire protection | yes, rule MEC-43 |
| `LVAL` | Landing valve | `flv` | Fire protection | yes, one for each main on each floor, rule MEC-10 |
| `MCP` | Call point | `fcp` | Fire alarm | yes, offices and shops, rule SVC-D04 |
| `FEXT` | Fire extinguisher | `fex` | Fire protection | no: no rule in use |
| `BRIN` | Breeching inlet | `fbi` | Fire protection | no: the plan does not know the fire engine accessway (MEC-19) |
| `FBELL`, `FSND`, `FAP` | Bell, sounder with flashing light, alarm panel | `fbl`, `fsd`, `fap` | Fire alarm | no: no rule in use |

- They are wall items (`mount` wall): local +y is the front, `z` the height of the underside above the floor.
- Rising mains are ordinary risers of two service systems, `drm` (dry, code DRM, 100 mm) and `wrm` (wet, code WRM, 150 mm). They stand in an exit stair.
- Distances (36 m to a hose reel, 38 m to a landing valve) are walked by `egressCompute(true, points)`, the exits check measured from those points.
- What the layout placed carries `auto`, as other laid out services do: planning the rooms afresh takes it away, and an item moved by hand stays.
- Commands: `fire_mains` (with breeching inlets), `fire_reels`, `fire_alarm` (call points, alarm panel, sounders with flashing lights; `"all":true` for any building), `fire_extinguishers`, `fire_exits`, `fire_all`. Design steps: `fire.mains`, `fire.equipment`, `fire.signs`. Review checks: `fire.main`, `fire.inlet`, `fire.reel`, `fire.ext`, `fire.callpoint`, `fire.callfar`, `fire.panel`, `fire.signs`, `fire.notchecked`. `post:1` on a fire item: it stands on a post, as on the roof.
- Lifts (`468-arch-lifts.js`): `bld.arch.lifts` = `{people, beds, homes, flats?, said?, few?, gave?, mark:[beds, desks]}`, who the planner counted the lifts for. `mark` is what stood there then: while it still does, the count is the planner's; after that the plan is measured afresh. A plan without it is older, or drawn by hand, and gets the review's lines about lifts as notes. The fire lifts carry the label `Fire lift 1` and `Fire lift 2`.
- A core with one stair (`468-arch-one.js`): `bld.arch.core` has `one:1`, and `sw`, `street`, `fold` where they apply. The waiting place for a wheelchair is an item with code `WAIT0914` and no library entry.
- A core whose lifts stand beside the first stair for the fire lifts of rule MEC-11 (`468-arch-firelift.js`): `bld.arch.core` has `fl:1`. A core without it is drawn as it was.
