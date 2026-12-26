# The contract: sheet, choices, note

The exact forms the AI consultants work with, so that the app (`src/app/487-consult-*.js`) and the tests and marking can be built at the same time.
A change to a form changes this file in the same commit.

## Who the consultants are (owner, 25 December 2026)

Five, in this order: `arch` Architect, `facade` Facade designer, `struct` C&S engineer, `mech` Mechanical engineer (air conditioning and ventilation, plumbing, fire services), `elec` Electrical engineer.

- Plumbing and fire are part of `mech`. The old id `pf`, and `plumb` and `fire`, mean `mech` wherever an id is read (`cnId`).
- There is no reviewer. What still needs putting right across disciplines is `notes.checks`, "StoreyBook's checks": a plain part after the five notes, not a person and not an AI. The old id `review` does not fail: it asks nobody.
- The window and the report say once, at the top: "These consultants are AI, not people."

## How to make them with nobody at the screen

Open the test build in a browser, load nothing, and call one function with a saved plan (the parsed JSON of a plan file, or `run.plan`):

```js
const r = await page.evaluate(p => window.__osp.consultSheets(p), plan)
// r = {sheet, choices, notes}
```

- It works on a copy (`consultOn`, in `487-consult-a-sheet.js`). The plan that is open does not change and nothing is drawn.
- With no argument it reads the plan that is open.
- The brief is read from `plan.design` (the record "Design the whole building" leaves in the plan). A plan drawn by hand has none: the sheet still works, without the brief's figures.
- No AI is called, and the same plan always gives the same sheet.

## The sheet: what a consultant is given

```
sheet = {
  v: 1,
  building: {kind, place: 'whole'|'floor', use: 'office'|'school'|'hotel'|...|null, storeys, basements, people|null, request},
  figures:  [{id, who, name, value, unit, text, from, rules, list?}],
  rules:    [{id, say}],
  joins:    [{who, part?, id, text, uses, must?}],
  open:     [{to, part?, text, uses}]
}
```

**figures.** `id` belongs to that figure for good: `A3` is always the height of the top floor. A figure that cannot be measured is left out, so numbers may be missing in the row.
The letter says whose it is: A architect, S structure, M mechanical (air), E electrical, P mechanical (plumbing and fire), F facade designer, R StoreyBook's checks. `who` is the consultant's id: `P1` has `who: 'mech'`, `R1` has `who: 'checks'`. Any consultant may use any figure.
`value` is a plain number in `unit` (`m`, `mm`, `m²`, `%`, `VA`, `S$`, or empty for a count or a ratio). `text` is the same as a reader sees it.
With `list: true` the `text` is a short list (floor by floor, or room by room) and `value` is the number behind it: `A24` ways out of each floor, `A25` the longest corridor past its last exit,
`S8` columns inside rooms, `M6`, `E8` and `P6` where the air handling, telecom, pump and tank rooms are and what their doors open to, `E10` and `A28` the other electrical, communications and plant rooms, each with what stands beside, above and below it, `E9` what lies over the electrical rooms, `F1` the outside floor by floor, `F4` the glass on each side, `F5` the ways in, `P7` every room
with water and how far its farthest fitting is from the nearest drain pipe or shaft, farthest first, `F7` the openings in the outside wall floor by floor (size, sill, how many on each side), `E11` the emergency lights and `E12` the exit signs floor by floor: how many in which rooms, and which sleeping rooms and ways out have none. `P8` the hose reels, landing valves, extinguishers and breeching inlets and `E13` the call points, detectors, bells, sounders and alarm panel, floor by floor (26 Dec 2026; left out when the plan has none). These are facts, not faults: what is wrong is only in `open`.

**The sheet is the plan as it is.** Every figure and sentence is measured when the function is called: change the plan, call again, and it follows. What a rule asks for and is not drawn is in `open` and in `finds`.

`from` is one of:

| from | meaning |
|---|---|
| `drawn` | measured on the plan |
| `brief` | the person said it |
| `worked` | worked out from other figures |
| `start` | a starting value of the app. Not a rule, and never to be called one |
| `rule` | a figure of a rule in use, named in `rules` |

**rules.** Only rules marked "In use" in `docs/rules/`. `say` is what the rule is about, in plain words. The full rule text is sent to the AI beside the sheet.

**joins.** Sentences the app has already worked out by putting facts together, each true for this plan. `uses` lists the figure and rule ids it stands on. `must: 1` marks one that decides something. `who` and `id` name it, for example `mech` and `spr`. Two have `who: 'checks'`: what the app's own checks add up to, and where to start.

**open.** What is not right on the plan now, all of it, the same fault on several floors said once: first what a rule in use asks for and is not drawn, then the app's own design review. `to` is the consultant who must put it right.

## The choices

```
choices = [{
  id,                     // 'struct.bay'
  who,                    // the consultant who chooses
  ask,                    // the question in plain words
  drawn,                  // id of the option on the plan now
  options: [{id, name, figures: [{name, value, unit, text}], why_not: ''|'reason it cannot be drawn'}]
}]
```

Only what the app can really draw is listed. A consultant with nothing to choose has no entry: Mechanical has one system, and its note says so.
The one entry is `struct.bay`, three spacings of columns, each with the columns, the longest beam, and the desks or beds left.

## The note

The same form whether a fixed step wrote it (`by: 'fixed'`) or the AI (`by: 'ai'`).

```
note = {
  v: 1, who: 'arch'|'facade'|'struct'|'mech'|'elec', title, by: 'fixed'|'ai',
  say,                              // a few words, shown when the note is folded
  how,                              // how the choice was made. A fixed step says it was one
  chose:   [{text, uses}],
  why:     [{text, uses}],          // three at most
  gives:   [{text, uses}],          // what is given up
  assumed: [{text, uses}],
  asks:    [{to, text, uses}],      // to: a consultant's `who`, or 'client'
  finds:   [{to, text, uses, do}],  // what is wrong on the plan. Five at most, [] when nothing is
  confirm: [{text, uses}],          // what a real consultant must confirm
  checked                           // only when by is 'ai': see below
}
notes = {v: 1, at, client, notes: [five notes, in the order above], checks, figures, rules}
client = {v: 1, by, is: [..], why: [..], gives: [..], settle: [..]}   // each a list of {text, uses}
checks = {v: 1, title, n, say, how, why: [{text, uses}],
          first: {to, text, uses, do}|null,    // start here
          by: [{who, n}],                      // how many for each consultant, the most first
          open: [{to, text, uses, do}],        // every one of them; left out of what is saved with the plan
          confirm: [{text, uses}]}
```

**The mechanical engineer's note has three parts.** `parts: [{id: 'air'|'plumb'|'fire', name, by, say, how, more}]`, and every line of the note (`chose`, `why`, `gives`, `assumed`, `asks`, `finds`, `confirm`) has `part`, one of those ids.
Its lists are as long as the two notes it replaces: up to three reasons for air and three for plumbing and fire, and up to five finds in each part. `more` counts the finds that are not in the note. The other notes have no `parts`.

**finds.** `to` is the consultant who must put it right: one of the consultants, and it may be the writer. `text` says what is wrong, with the floor. `do` is the change, in one sentence.
With no AI they come first from what a rule in use asks for and is not drawn (a stair, the sprinklers, a pump room, a telecom room), then from the app's own design review: each open must-fix or should-fix issue goes in the note of the consultant it belongs to, the must-fix ones first.
The note shows them under "Needs putting right" only when there is something.

`uses` holds ids of figures and rules on the sheet. Nothing else.

### What the AI sends back

One JSON object, nothing round it:

```json
{"choice": {"struct.bay": "8400"},
 "say": "Columns 8.4 m apart",
 "reasons": [{"text": "The longest beam stays at 8.4 m.", "uses": ["S5"]}],
 "gives_up": [{"text": "Columns stand among the desks.", "uses": ["S3"]}],
 "finds": [{"to": "arch", "text": "L3: a column stands in the corridor.", "uses": ["S3"], "do": "Move the corridor wall clear of the column line."}],
 "questions": [{"to": "mech", "text": "Will your ducts pass under the beams?"}],
 "confirm": [{"text": "Column and beam sizes, once the loads are known.", "uses": ["S4"]}]}
```

The app then checks it:

- a reason or a find that names no figure and no rule on the sheet is taken out;
- more than five finds in one answer: the first ones are kept;
- a sentence with a number that is neither on the sheet (in `text`, `value`, or a join) nor in the text of a rule it was given is taken out, and the note says how many were;
- an unknown choice falls back to the one drawn, and the note says so;
- `to` must be one of the consultants, or `client`;
- a sentence that names a price is taken out.

What was taken out is kept in `note.checked = {removed: [{text, why}], fellback: [choice ids]}`, so a test can count it. `text` is the sentence that was removed, word for word.

## The AI notes on a saved plan, with nobody at the screen

```js
const r = await page.evaluate(async p => {
  window.__consultAsk = async req => ({text: JSON.stringify(myAnswer(req)), usage: null})   // the stand-in
  return window.__osp.consultRun(p, {ask: window.__consultAsk})
}, plan)
// r = {sheet, choices, notes, asked: [{who, part?, pack, chars, ms, usage, err}], packs, usd, why}
```

- `consultRun(plan, opts)` is in the test build only. It works on a copy, as `consultSheets` does, runs the architect first and then the others at once, checks every answer, and gives back the notes. The plan is not redrawn and nothing is shown.
- `opts.ask(req)` stands in for the network call. `req = {who, part?, title, system: {core, own}, user, sheet, choices}`: `core` is the text shared by all of them, `own` is that consultant's, `user` is what is asked. It gives back `{text, usage}`: the raw answer as a string, and the tokens or null. To test a failure it throws; to test a slow answer it waits.
- With no `opts.ask` the real AI service is called, by the same path a person's press takes. That spends money and is only for an approved run, with `?ainext=1` and the AI's switch on.
- `opts.who` is a list of ids. Only those consultants are asked, the architect still first if he is in it; the others keep their fixed notes. Left out: all five: `arch`, `facade`, `struct`, `mech`, `elec`. `pf` asks `mech`; `review` asks nobody. The cost consultant is not one of them while the app's AI does not help with costs (`COST_AI`, 25 December 2026), and there is no price on the sheet.
- **The mechanical engineer is asked twice**, at the same time: the rules and packs for air, plumbing and fire come to about 60,000 characters, and a request holds 36,000. `req.part` is `'air'` or `'pf'` (plumbing and fire). The two answers are joined into the one note, so each may give three reasons and five finds. If one fails, that part of the note is the fixed one, `note.held` says so, and `note.parts[i].by` says who wrote each part. A whole building is six requests.
- **YOUR RULES** holds the rules in use on the consultant's own subject: those the sheet names first, then the design team's list for the discipline (`TEAM_RULES`), then the others on the subject (`CN_MORE` in `src/app/487-consult-d-ai.js`, chosen by what the rule is about and the kind of building), as many as fit.
- `opts.pack` is true when left out. The consultant's ready-made pack, `teamPack(id)` in `src/app/488-team-pack.js`, is added at the end of `system.own`. `false` leaves that text out and changes nothing else: room for it is kept either way, so the rules sent are the same. A rule that is already under YOUR RULES is not sent again in the pack. The rules in a pack may be named in an answer; a number in its other text may not.
- `packs` in the result is `{id: {v, chars}}`, with `mech` for the air half and `mech.pf` for the plumbing and fire half, for each one asked with its pack, and `null` for one asked without: `opts.pack` was false, the build has no pack for it, or it could not be read or did not fit in the 36,000 characters of a request.
- `consultPack(f)` in the test build puts a stand-in, `f(id, part)`, in place of `teamPack`; `consultPack(null)` takes it out.
- `opts.wait` is the longest one answer may take, in seconds. After it, or after a failure, that consultant's note is the fixed one (`by: 'fixed'`), and `asked` says why.

`consultRun` comes with the slice "The AI chooses and explains". Its form here is what will be built.

## A full example

An office of eight storeys for 600 people on a site of 60 x 40 m. Made by the app from the drawn building, not written by hand.

```json
{
"sheet": {"v": 1,
 "building": {"kind": "an office building", "place": "whole", "use": "office", "storeys": 8, "basements": 0, "people": 600, "request": "Design an eight-storey office for 600 people on a 60 x 40 m site"},
 "figures": [
  {"id": "A1", "who": "arch", "name": "Storeys above ground", "value": 8, "unit": "", "text": "8", "from": "drawn", "rules": []},
  {"id": "A2", "who": "arch", "name": "Height from floor to floor", "value": 3850, "unit": "mm", "text": "3,850 mm", "from": "start", "rules": []},
  {"id": "A3", "who": "arch", "name": "Height of the top floor above the first", "value": 26.95, "unit": "m", "text": "26.9 m", "from": "drawn", "rules": []},
  {"id": "A4", "who": "arch", "name": "Gross floor area (GFA)", "value": 7813.2, "unit": "m²", "text": "7,813 m²", "from": "drawn", "rules": []},
  {"id": "A5", "who": "arch", "name": "Size of one floor", "value": 986.24, "unit": "m²", "text": "986 m²", "from": "drawn", "rules": []},
  {"id": "A6", "who": "arch", "name": "People asked for", "value": 600, "unit": "", "text": "600", "from": "brief", "rules": []},
  {"id": "A7", "who": "arch", "name": "Desks drawn", "value": 618, "unit": "", "text": "618", "from": "drawn", "rules": []},
  {"id": "A9", "who": "arch", "name": "People the busiest floor counts for", "value": 107, "unit": "", "text": "107", "from": "worked", "rules": ["ARC-04", "ARC-48"]},
  {"id": "A10", "who": "arch", "name": "Exit stairs on that floor", "value": 2, "unit": "", "text": "2", "from": "drawn", "rules": []},
  {"id": "A11", "who": "arch", "name": "Clear width of a stair flight", "value": 1250, "unit": "mm", "text": "1,250 mm", "from": "drawn", "rules": []},
  {"id": "A12", "who": "arch", "name": "People one stair can take", "value": 150, "unit": "", "text": "150", "from": "worked", "rules": ["ARC-09", "ARC-42"]},
  {"id": "A13", "who": "arch", "name": "Longest walk to a way out", "value": 45.73, "unit": "m", "text": "45.7 m", "from": "drawn", "rules": []},
  {"id": "A14", "who": "arch", "name": "Longest walk allowed", "value": 75, "unit": "m", "text": "75.0 m", "from": "rule", "rules": ["ARC-41"]},
  {"id": "A15", "who": "arch", "name": "Lifts", "value": 3, "unit": "", "text": "3", "from": "drawn", "rules": []},
  {"id": "A16", "who": "arch", "name": "Size of the site", "value": 2400, "unit": "m²", "text": "2,400 m²", "from": "brief", "rules": []},
  {"id": "A17", "who": "arch", "name": "Share of the site under the building", "value": 41, "unit": "%", "text": "41%", "from": "worked", "rules": []},
  {"id": "A18", "who": "arch", "name": "Floor area over site area (plot ratio)", "value": 3.26, "unit": "", "text": "3.26", "from": "worked", "rules": ["ARC-32"]},
  {"id": "A19", "who": "arch", "name": "Stairs the busiest floor needs", "value": 2, "unit": "", "text": "2", "from": "worked", "rules": ["ARC-02"]},
  {"id": "A21", "who": "arch", "name": "Storeys that would keep the top floor at 24 m or less", "value": 7, "unit": "", "text": "7", "from": "worked", "rules": ["MEC-04"]},
  {"id": "A22", "who": "arch", "name": "Size of one floor at that number", "value": 1127.13, "unit": "m²", "text": "1,127 m²", "from": "worked", "rules": []},
  {"id": "A23", "who": "arch", "name": "Share of the site at that number", "value": 47, "unit": "%", "text": "47%", "from": "worked", "rules": []},
  {"id": "A24", "who": "arch", "name": "Ways out of each floor", "value": 2, "unit": "", "text": "L1: 2 exit doors and 2 stairs; L2 to L8: 2 stairs", "from": "drawn", "rules": ["ARC-02"], "list": true},
  {"id": "A25", "who": "arch", "name": "Longest corridor past its last exit", "value": 1.91, "unit": "m", "text": "1.9 m, Corridor 1, L1", "from": "drawn", "rules": ["ARC-08"], "list": true},
  {"id": "A26", "who": "arch", "name": "Most allowed past the last exit", "value": 20, "unit": "m", "text": "20.0 m", "from": "rule", "rules": ["ARC-08"]},
  {"id": "A27", "who": "arch", "name": "Rooms with no way through to an exit", "value": 0, "unit": "", "text": "none", "from": "drawn", "rules": ["ARC-02"], "list": true},
  {"id": "A28", "who": "arch", "name": "Other plant and service rooms, and what stands round them", "value": 8, "unit": "", "text": "L1 to L8: M&E room, 9 m², opens to corridor; no outside wall; beside corridor, stair, electrical room, lifts, AHU room; above and below it the same room, up to the roof", "from": "drawn", "rules": [], "list": true},
  {"id": "F1", "who": "facade", "name": "The outside, floor by floor", "value": 2, "unit": "", "text": "L1: full glass; L2 to L8: glass with sun-shading fins", "from": "drawn", "rules": [], "list": true},
  {"id": "F2", "who": "facade", "name": "Roof", "value": 1, "unit": "", "text": "flat, with parapet", "from": "drawn", "rules": [], "list": true},
  {"id": "F3", "who": "facade", "name": "Glass in the outside walls, about", "value": 100, "unit": "%", "text": "100%", "from": "worked", "rules": []},
  {"id": "F4", "who": "facade", "name": "Glass on each side, about (share of that side, and area)", "value": 1582.6, "unit": "", "text": "north 100% (1,186 m²), east 100% (791 m²), south 100% (1,186 m²), west 100% (791 m²)", "from": "worked", "rules": [], "list": true},
  {"id": "F5", "who": "facade", "name": "Ways in from outside", "value": 2, "unit": "", "text": "2 ways in from outside; the main one is 1,800 mm wide, into the entrance lobby, on the south side, with a roof over it or beside it", "from": "drawn", "rules": [], "list": true},
  {"id": "F6", "who": "facade", "name": "Depth of the sun-shading fins", "value": 500, "unit": "mm", "text": "500 mm", "from": "start", "rules": []},
  {"id": "R1", "who": "checks", "name": "Things still to put right", "value": 4, "unit": "", "text": "4 in all: mechanical engineer 2, architect 2", "from": "drawn", "rules": [], "list": true},
  {"id": "S1", "who": "struct", "name": "Widest gap between columns, across", "value": 7750, "unit": "mm", "text": "7,750 mm", "from": "drawn", "rules": []},
  {"id": "S2", "who": "struct", "name": "Widest gap between columns, up the plan", "value": 8300, "unit": "mm", "text": "8,300 mm", "from": "drawn", "rules": []},
  {"id": "S3", "who": "struct", "name": "Columns on one floor", "value": 22, "unit": "", "text": "22", "from": "drawn", "rules": []},
  {"id": "S4", "who": "struct", "name": "Column width", "value": 600, "unit": "mm", "text": "600 mm", "from": "start", "rules": []},
  {"id": "S5", "who": "struct", "name": "Longest beam", "value": 8300, "unit": "mm", "text": "8,300 mm", "from": "drawn", "rules": []},
  {"id": "S6", "who": "struct", "name": "Beam depth below the slab", "value": 400, "unit": "mm", "text": "400 mm", "from": "start", "rules": []},
  {"id": "S7", "who": "struct", "name": "Span the grid was set for", "value": 8400, "unit": "mm", "text": "8,400 mm", "from": "start", "rules": []},
  {"id": "S8", "who": "struct", "name": "Columns standing inside rooms, clear of the walls", "value": 8, "unit": "", "text": "8 in all: 1 in Open office 3 (L1, 229 m²); 1 in Open office 2 (L2, 280 m²); 1 in Open office 2 (L3, 365 m²); 1 in Open office 2 (L5 to L8, 368 m²); 1 in Open office (L4, 597 m²)", "from": "drawn", "rules": [], "list": true},
  {"id": "M1", "who": "mech", "name": "Space above the ceiling", "value": 800, "unit": "mm", "text": "800 mm", "from": "start", "rules": []},
  {"id": "M2", "who": "mech", "name": "Left under the beams for ducts and pipes", "value": 400, "unit": "mm", "text": "400 mm", "from": "worked", "rules": []},
  {"id": "M3", "who": "mech", "name": "Deepest duct", "value": 300, "unit": "mm", "text": "300 mm", "from": "drawn", "rules": []},
  {"id": "M4", "who": "mech", "name": "Air handling rooms (AHU)", "value": 8, "unit": "", "text": "8", "from": "drawn", "rules": []},
  {"id": "M5", "who": "mech", "name": "Air outlets", "value": 346, "unit": "", "text": "346", "from": "drawn", "rules": []},
  {"id": "M6", "who": "mech", "name": "Where the air handling rooms are, and what they open to", "value": 8, "unit": "", "text": "L1 to L8: 13 m², opens to corridor; no outside wall; beside plumbing riser, corridor, M&E room, lifts; above and below it the same room, up to the roof", "from": "drawn", "rules": [], "list": true},
  {"id": "E1", "who": "elec", "name": "Power for each m² if the whole building took 280 kVA", "value": 35.84, "unit": "VA", "text": "36 VA", "from": "worked", "rules": ["ELE-01"]},
  {"id": "E2", "who": "elec", "name": "Electrical boards", "value": 9, "unit": "", "text": "9", "from": "drawn", "rules": []},
  {"id": "E3", "who": "elec", "name": "Power and data outlets", "value": 1126, "unit": "", "text": "1,126", "from": "drawn", "rules": []},
  {"id": "E4", "who": "elec", "name": "Lights", "value": 1465, "unit": "", "text": "1,465", "from": "drawn", "rules": []},
  {"id": "E5", "who": "elec", "name": "Telecom room (MDF) drawn", "value": 20, "unit": "m²", "text": "20 m²", "from": "drawn", "rules": []},
  {"id": "E6", "who": "elec", "name": "Telecom room (MDF) asked for", "value": 20, "unit": "m²", "text": "20 m²", "from": "rule", "rules": ["ELE-23"]},
  {"id": "E8", "who": "elec", "name": "Where the telecom room is, and what it opens to", "value": 1, "unit": "", "text": "L2: 20 m², opens to corridor; no outside wall; beside open office, corridor; above it open office; below it sprinkler pump room", "from": "drawn", "rules": ["ELE-24"], "list": true},
  {"id": "E10", "who": "elec", "name": "Electrical and communications rooms, and what stands round them", "value": 8, "unit": "", "text": "L1 to L8: Electrical room, 9 m², opens to corridor; no outside wall; beside M&E room, stair, corridor, lift lobby, lifts; above and below it the same room, up to the roof", "from": "drawn", "rules": [], "list": true},
  {"id": "E9", "who": "elec", "name": "Toilets, pantries and tanks over electrical and telecom rooms", "value": 0, "unit": "", "text": "nothing wet over the nine rooms", "from": "drawn", "rules": ["SVC-D21"], "list": true},
  {"id": "P1", "who": "mech", "name": "Floors with sprinklers", "value": 8, "unit": "", "text": "8", "from": "drawn", "rules": []},
  {"id": "P2", "who": "mech", "name": "Sprinkler heads", "value": 1222, "unit": "", "text": "1,222", "from": "drawn", "rules": []},
  {"id": "P3", "who": "mech", "name": "Highest water fitting above the first floor", "value": 27.7, "unit": "m", "text": "27.7 m", "from": "drawn", "rules": []},
  {"id": "P4", "who": "mech", "name": "Toilets, basins and sinks", "value": 97, "unit": "", "text": "97", "from": "drawn", "rules": []},
  {"id": "P5", "who": "mech", "name": "Pump and tank rooms", "value": 58, "unit": "m²", "text": "58 m²", "from": "start", "rules": []},
  {"id": "P6", "who": "mech", "name": "Where the pump and tank rooms are, and what they open to", "value": 2, "unit": "", "text": "L1: Sprinkler pump room, 30 m², opens to corridor; no outside wall; beside open office, corridor; above it MDF room, open office; below it the ground; L1: Sprinkler tank room, 28 m², opens to corridor; beside outside wall, open office, corridor, closed office; above it open office; below it the ground", "from": "drawn", "rules": [], "list": true},
  {"id": "P7", "who": "mech", "name": "Farthest fitting from its drain pipe, by room", "value": 16.09, "unit": "m", "text": "Pantry 16.1 m (L1); Male toilet 5.1 m (L1 to L8); Female toilet 3.7 m (L1 to L8); Accessible washroom 2.2 m (L1 to L8)", "from": "drawn", "rules": [], "list": true}],
 "rules": [
  {"id": "ARC-02", "say": "at least two ways out from every storey"},
  {"id": "ARC-04", "say": "how many people a floor is counted for, from its area"},
  {"id": "ARC-08", "say": "how far a corridor may run past its last exit"},
  {"id": "ARC-09", "say": "how the width of a stair is counted"},
  {"id": "ARC-10", "say": "how many people an office stair can take"},
  {"id": "ARC-32", "say": "floor area against the size of the site"},
  {"id": "ARC-41", "say": "the longest walk to a way out"},
  {"id": "ARC-42", "say": "how many people a stair can take, by use"},
  {"id": "ARC-48", "say": "how many people a room is counted for"},
  {"id": "CNS-03", "say": "when an earthquake check is needed"},
  {"id": "CNS-05", "say": "buildability marks, from 5,000 m² of floor area"},
  {"id": "CNS-46", "say": "floor heights repeated, in steps of 150 or 175 mm"},
  {"id": "CNS-47", "say": "column sizes in steps of 50 mm"},
  {"id": "ELE-01", "say": "a substation above 280 kVA"},
  {"id": "ELE-05", "say": "the size of the substation rooms"},
  {"id": "ELE-23", "say": "the size of the telecom room (MDF)"},
  {"id": "ELE-24", "say": "where the telecom room (MDF) may stand"},
  {"id": "ELE-27", "say": "a fire command centre in a large building"},
  {"id": "ELE-29", "say": "a fire command centre in a tall building"},
  {"id": "MEC-01", "say": "a dry pipe up the building for the firemen, over 10 m and up to 60 m"},
  {"id": "MEC-04", "say": "sprinklers on every storey, over 24 m"},
  {"id": "MEC-09", "say": "a room for the sprinkler pumps"},
  {"id": "MEC-12", "say": "inside stairs with no windows are kept clear of smoke by fans, over 24 m"},
  {"id": "MEC-34", "say": "the energy rules for new buildings of 5,000 m² or more"},
  {"id": "MEC-35", "say": "how much heat the outside walls and glass may let in"},
  {"id": "MEC-43", "say": "hose reels on every storey"},
  {"id": "MEC-44", "say": "a smoke lobby at inside stairs, over 24 m"},
  {"id": "SVC-D21", "say": "no drain over electrical equipment, water tanks or food"},
  {"id": "SVC-D37", "say": "how water reaches the top of the building"},
  {"id": "SVC-D39", "say": "how drain pipes join"}],
 "joins": [
  {"who": "arch", "id": "stairs", "text": "The busiest floor counts for 107 people and the two stairs drawn can take 300. There is room for 193 more.", "uses": ["A9", "A10", "A12", "ARC-02", "ARC-10"]},
  {"who": "arch", "id": "walk", "text": "The longest walk to a way out is 45.7 m. Only the sprinklers allow that: without them the limit is 45.0 m, not 75.0 m.", "uses": ["A13", "A14", "P1", "ARC-41"], "must": 0},
  {"who": "arch", "id": "lower", "text": "Seven storeys would keep the top floor at 23.1 m, under 24 m, with floors of 1,127 m², not 986 m² (47% of the site, not 41%). But without sprinklers the longest walk allowed is 45.0 m, and yours is 45.7 m: a stair must move.", "uses": ["A1", "A3", "A5", "A21", "A22", "A17", "A23", "A13", "ARC-41", "MEC-04"], "must": 1},
  {"who": "struct", "id": "quake", "text": "The top floor is 26.9 m up, over 20 m. So soft ground would bring in an earthquake check. Only a soil report can say.", "uses": ["A3", "CNS-03"], "must": 1},
  {"who": "struct", "id": "height", "text": "At 5,000 m² or more one floor height must repeat, in steps of 150 or 175 mm. Yours, 3,850 mm, fits.", "uses": ["A2", "A4", "CNS-05", "CNS-46"]},
  {"who": "struct", "id": "span", "text": "The longest beam is 8.3 m, within the 8.4 m the grid was set for. That takes 22 columns on a floor.", "uses": ["S5", "S7", "S3"]},
  {"who": "struct", "id": "colsame", "text": "All the columns are one size, 600 mm, which earns buildability marks. A building this large needs a minimum number of them.", "uses": ["S4", "A4", "CNS-05", "CNS-47"]},
  {"who": "mech", "id": "void", "text": "Of the 800 mm above the ceiling, the beams take 400 and the deepest duct 300. That leaves 100 mm, little for a pipe to cross under a duct.", "uses": ["M1", "M2", "M3", "S6"], "part": "air", "must": 1},
  {"who": "mech", "id": "smoke", "text": "Over 24 m up, inside stairs with no windows need fans to keep smoke out, and a smoke lobby on every floor. At seven storeys they would not.", "uses": ["A3", "MEC-12", "MEC-44", "A21"], "part": "air", "must": 1},
  {"who": "mech", "id": "energy", "text": "At 7,813 m² the energy rules for new buildings apply. They limit the heat let in by glass, so settle the outside before the plant.", "uses": ["A4", "MEC-34", "MEC-35"], "part": "air"},
  {"who": "elec", "id": "sub", "text": "Up to 280 kVA of power needs no substation. Here that is only 36 VA for each m². Above it, two rooms of about 52 m² must be found, and none is drawn.", "uses": ["A4", "E1", "ELE-01", "ELE-05"], "must": 1},
  {"who": "elec", "id": "fcc", "text": "It needs a fire command centre, the room the firemen work from, because the top floor is over 24 m up and there is more than 5,000 m² of floor. None is drawn.", "uses": ["A4", "A3", "ELE-29", "ELE-27"], "must": 1},
  {"who": "elec", "id": "mdf", "text": "The telecom room is 20 m² on L2. The rule asks for at least 20 m², counting the gross floor area.", "uses": ["E5", "E6", "A4", "ELE-23", "ELE-24"], "must": 0},
  {"who": "mech", "id": "spr", "text": "The top floor is 26.9 m up, over 24 m. That alone asks for sprinklers on every storey, with pumps and a tank. Seven storeys would avoid it.", "uses": ["A3", "P1", "MEC-04", "MEC-09", "A21"], "part": "fire", "must": 1},
  {"who": "mech", "id": "riser", "text": "At 26.9 m the firemen need a dry pipe up the building, and hose reels on every storey. Neither is drawn.", "uses": ["A3", "MEC-01", "MEC-43"], "part": "fire", "must": 1},
  {"who": "mech", "id": "far", "text": "The farthest fitting is 16.1 m from its drain pipe. A drain falls as it runs, so the farther it goes, the lower it hangs.", "uses": ["P7"], "part": "plumb"},
  {"who": "mech", "id": "water", "text": "The highest fitting is 27.7 m up, over the 25 m the public main can serve. So it needs a tank at the top, and pumps if the ground is over 9.3 m above the sea.", "uses": ["P3", "SVC-D37"], "part": "plumb", "must": 1},
  {"who": "facade", "id": "heat", "text": "All of the outside wall is glass. The energy rules cap its heat gain at 45 W for each m², on average. At 40 to 50% glass, a shading figure (how much sun gets through) of 0.22 or less will do.", "uses": ["F3", "MEC-35"], "must": 1},
  {"who": "facade", "id": "sun", "text": "The east and west sides hold 40% of the glass, 1,583 m². The sun is low there, so they need shade most.", "uses": ["F4"]},
  {"who": "facade", "id": "entry", "text": "The main way in is 1,800 mm wide, on the south side. A roof outside is drawn to mark it.", "uses": ["F5"]},
  {"who": "checks", "id": "who", "text": "Four things still need putting right. They are spread over two consultants.", "uses": ["R1"], "must": 1},
  {"who": "checks", "id": "first", "text": "Start here: Not drawn: a dry pipe up the building for the firemen, and hose reels on every storey.", "uses": ["A3", "MEC-01", "MEC-43"]}]},
"choices": [{"id": "struct.bay", "who": "struct", "ask": "How far apart should the columns stand? A longer beam needs to be deeper. The app has no loads, so it cannot say by how much.", "drawn": "8400", "options": [{"id": "6000", "name": "6.0 m apart", "figures": [{"name": "Columns on a floor", "value": 31, "unit": "", "text": "31"}, {"name": "Longest beam", "value": 7550, "unit": "mm", "text": "7,550 mm"}, {"name": "Desks left", "value": 604, "unit": "", "text": "604", "lost": 14}], "why_not": ""}, {"id": "8400", "name": "8.4 m apart", "figures": [{"name": "Columns on a floor", "value": 22, "unit": "", "text": "22"}, {"name": "Longest beam", "value": 8300, "unit": "mm", "text": "8,300 mm"}, {"name": "Desks left", "value": 618, "unit": "", "text": "618", "lost": 0}], "why_not": ""}, {"id": "12000", "name": "12.0 m apart", "figures": [{"name": "Columns on a floor", "value": 11, "unit": "", "text": "11"}, {"name": "Longest beam", "value": 12550, "unit": "mm", "text": "12,550 mm"}, {"name": "Desks left", "value": 614, "unit": "", "text": "614", "lost": 4}], "why_not": ""}]}],
"notes": {"v": 1, "at": "2026-12-25",
 "client": {"v": 1, "by": "fixed", "is": [{"text": "An office building of eight storeys and 7,813 m², for 600 people. It covers 41% of the site.", "uses": ["A1", "A4", "A6", "A17"]}], "why": [{"text": "You asked for eight storeys, so I did not question that number. Stairs, lifts and toilets stand above one another, so that pipes and shafts run straight.", "uses": ["A1"]}, {"text": "The busiest floor counts for 107 people and the two stairs drawn can take 300. There is room for 193 more.", "uses": ["A9", "A10", "A12", "ARC-02", "ARC-10"]}], "gives": [{"text": "Being over 24 m up brings in sprinklers and fire lifts. Seven storeys would avoid that, with floors of 1,127 m² instead of 986 m², on 47% of the site.", "uses": ["A3", "A5", "A21", "A22", "A23", "MEC-04", "MEC-11"]}], "settle": [{"text": "Eight storeys or seven. Everything else follows from it.", "uses": ["A1", "A21"]}, {"text": "A soil report. On soft ground the building needs an earthquake check.", "uses": ["CNS-03"]}, {"text": "How much power it needs. Over 280 kVA, a substation takes part of the first storey.", "uses": ["ELE-01", "ELE-05"]}, {"text": "The level of the ground above the sea. It decides the water tanks.", "uses": ["SVC-D37"]}]},
 "notes": [
  {"v": 1, "who": "arch", "title": "Architect", "by": "fixed", "say": "Eight storeys, 986 m² each", "how": "A fixed step laid the floors out from your brief. It compared no other shape.", "chose": [{"text": "Eight storeys, as you asked, of about 986 m² each, with two exit stairs and three lifts. 618 desks are drawn.", "uses": ["A1", "A5", "A10", "A15", "A7"]}], "why": [{"text": "Seven storeys would keep the top floor at 23.1 m, under 24 m, with floors of 1,127 m², not 986 m² (47% of the site, not 41%). But without sprinklers the longest walk allowed is 45.0 m, and yours is 45.7 m: a stair must move.", "uses": ["A1", "A3", "A5", "A21", "A22", "A17", "A23", "A13", "ARC-41", "MEC-04"]}, {"text": "The busiest floor counts for 107 people and the two stairs drawn can take 300. There is room for 193 more.", "uses": ["A9", "A10", "A12", "ARC-02", "ARC-10"]}, {"text": "The longest walk to a way out is 45.7 m. Only the sprinklers allow that: without them the limit is 45.0 m, not 75.0 m.", "uses": ["A13", "A14", "P1", "ARC-41"]}], "gives": [], "assumed": [{"text": "7,800 m² in all: 600 people at 13 m² a person (starting value).", "uses": []}], "asks": [{"to": "mech", "text": "Keep the sprinklers on every floor.", "uses": ["A13", "MEC-04"]}], "finds": [], "confirm": [{"text": "A registered architect: the ways out, and how much floor area may be built on this site.", "uses": ["ARC-32", "ARC-02"]}], "more": 0},
  {"v": 1, "who": "facade", "title": "Facade designer", "by": "fixed", "say": "Glass with sun-shading fins", "how": "A fixed step chose this look: a starting choice for this kind of building. It compared nothing.", "chose": [{"text": "L1: full glass; L2 to L8: glass with sun-shading fins. The roof: flat, with parapet.", "uses": ["F1", "F2"]}], "why": [{"text": "All of the outside wall is glass. The energy rules cap its heat gain at 45 W for each m², on average. At 40 to 50% glass, a shading figure (how much sun gets through) of 0.22 or less will do.", "uses": ["F3", "MEC-35"]}, {"text": "The east and west sides hold 40% of the glass, 1,583 m². The sun is low there, so they need shade most.", "uses": ["F4"]}, {"text": "The main way in is 1,800 mm wide, on the south side. A roof outside is drawn to mark it.", "uses": ["F5"]}], "gives": [{"text": "So much glass means more cooling. The fins, 500 mm deep, keep off some of the sun.", "uses": ["F3", "F6"]}], "assumed": [{"text": "The glass is worked out from starting sizes.", "uses": ["F3"]}], "asks": [{"to": "mech", "text": "How much heat may the outside let in?", "uses": ["MEC-35"]}], "finds": [], "confirm": [{"text": "A facade engineer: the glass, its fixing and its heat gain.", "uses": ["MEC-35"]}], "more": 0},
  {"v": 1, "who": "struct", "title": "C&S engineer", "by": "fixed", "say": "Columns up to 8.3 m apart", "how": "A fixed step set the grid from one starting figure, 8.4 m. It compared no other.", "chose": [{"text": "Columns up to 7.8 m apart one way and 8.3 m the other, with beams between them.", "uses": ["S1", "S2"]}], "why": [{"text": "The top floor is 26.9 m up, over 20 m. So soft ground would bring in an earthquake check. Only a soil report can say.", "uses": ["A3", "CNS-03"]}, {"text": "At 5,000 m² or more one floor height must repeat, in steps of 150 or 175 mm. Yours, 3,850 mm, fits.", "uses": ["A2", "A4", "CNS-05", "CNS-46"]}, {"text": "The longest beam is 8.3 m, within the 8.4 m the grid was set for. That takes 22 columns on a floor.", "uses": ["S5", "S7", "S3"]}], "gives": [{"text": "8 columns stand inside rooms. A longer span means fewer columns and deeper beams.", "uses": ["S8", "S3", "S6"]}], "assumed": [{"text": "Columns 600 mm wide and beams 400 mm deep are starting sizes. No loads are worked out.", "uses": ["S4", "S6"]}], "asks": [{"to": "mech", "text": "Keep the ducts under the beams.", "uses": ["S6", "M3"]}], "finds": [], "confirm": [{"text": "A professional engineer: the loads, the sizes and the foundations.", "uses": ["CNS-04"]}], "more": 0},
  {"v": 1, "who": "mech", "title": "Mechanical engineer", "by": "fixed", "say": "Air from eight plant rooms; sprinklers on every floor", "how": "I have only this one system, so nothing was compared. The rules decided the sprinklers. It was not a choice.", "chose": [{"text": "Eight air handling rooms, with ducts above the ceiling to 346 air outlets.", "uses": ["M4", "M5"], "part": "air"}, {"text": "Pipes to 97 toilets, basins and sinks.", "uses": ["P4"], "part": "plumb"}, {"text": "1,222 sprinkler heads, on every floor.", "uses": ["P1", "P2"], "part": "fire"}], "why": [{"text": "Of the 800 mm above the ceiling, the beams take 400 and the deepest duct 300. That leaves 100 mm, little for a pipe to cross under a duct.", "uses": ["M1", "M2", "M3", "S6"], "part": "air"}, {"text": "Over 24 m up, inside stairs with no windows need fans to keep smoke out, and a smoke lobby on every floor. At seven storeys they would not.", "uses": ["A3", "MEC-12", "MEC-44", "A21"], "part": "air"}, {"text": "At 7,813 m² the energy rules for new buildings apply. They limit the heat let in by glass, so settle the outside before the plant.", "uses": ["A4", "MEC-34", "MEC-35"], "part": "air"}, {"text": "The top floor is 26.9 m up, over 24 m. That alone asks for sprinklers on every storey, with pumps and a tank. Seven storeys would avoid it.", "uses": ["A3", "P1", "MEC-04", "MEC-09", "A21"], "part": "fire"}, {"text": "The highest fitting is 27.7 m up, over the 25 m the public main can serve. So it needs a tank at the top, and pumps if the ground is over 9.3 m above the sea.", "uses": ["P3", "SVC-D37"], "part": "plumb"}, {"text": "The farthest fitting is 16.1 m from its drain pipe. A drain falls as it runs, so the farther it goes, the lower it hangs.", "uses": ["P7"], "part": "plumb"}], "gives": [], "assumed": [{"text": "800 mm above the ceiling is a starting figure. Duct sizes are first guesses.", "uses": ["M1", "M3"], "part": "air"}, {"text": "The pump and tank rooms, 58 m² in all, are starting sizes.", "uses": ["P5"], "part": "fire"}, {"text": "Heights are from the first storey's floor. The fire rules count from the road.", "uses": ["MEC-04"], "part": "fire"}], "asks": [{"to": "struct", "text": "Tell me first if the beams get deeper.", "uses": ["S6", "M2"], "part": "air"}, {"to": "facade", "text": "How much of the outside will be glass, and what kind?", "uses": ["MEC-35"], "part": "air"}, {"to": "client", "text": "How high is the ground above the sea?", "uses": ["SVC-D37"], "part": "plumb"}], "finds": [{"to": "arch", "part": "plumb", "text": "No water tank room is drawn at the top of the building.", "uses": ["P3", "P6", "SVC-D37"], "do": "Find a place for it on the top storey."}, {"to": "mech", "part": "plumb", "text": "L1: 1 drain joins another square on. Rule SVC-D39: every junction is 45 degrees or a sweep, in the direction of flow.", "uses": ["SVC-D39"], "do": "Turn the last part of the pipe to 45 degrees."}, {"to": "mech", "part": "fire", "text": "Not drawn: a dry pipe up the building for the firemen, and hose reels on every storey.", "uses": ["A3", "MEC-01", "MEC-43"], "do": "Leave a place for them by each stair."}], "confirm": [{"text": "A mechanical engineer: the cooling load, the plant and the duct sizes.", "uses": ["MEC-34"], "part": "air"}, {"text": "A licensed plumber: the water supply.", "uses": ["SVC-D37"], "part": "plumb"}, {"text": "A fire engineer: sprinklers, pumps and tanks.", "uses": ["MEC-09"], "part": "fire"}], "parts": [{"id": "air", "name": "Air conditioning and ventilation", "say": "Air from eight plant rooms", "how": "I have only this one system, so nothing was compared.", "more": 0}, {"id": "plumb", "name": "Plumbing", "say": "", "how": "A fixed step ran the pipes. It compared no other way.", "more": 0}, {"id": "fire", "name": "Fire services", "say": "Sprinklers on every floor", "how": "The rules decided the sprinklers. It was not a choice.", "more": 0}], "more": 0},
  {"v": 1, "who": "elec", "title": "Electrical engineer", "by": "fixed", "say": "9 boards, 1,126 outlets", "how": "A fixed step placed them from the rooms. It compared nothing.", "chose": [{"text": "9 electrical boards, 1,126 power or data outlets and 1,465 lights, from one main board.", "uses": ["E2", "E3", "E4"]}], "why": [{"text": "Up to 280 kVA of power needs no substation. Here that is only 36 VA for each m². Above it, two rooms of about 52 m² must be found, and none is drawn.", "uses": ["A4", "E1", "ELE-01", "ELE-05"]}, {"text": "The telecom room is 20 m² on L2. The rule asks for at least 20 m², counting the gross floor area.", "uses": ["E5", "E6", "A4", "ELE-23", "ELE-24"]}], "gives": [], "assumed": [{"text": "How much power it needs is not worked out. No rule in use gives a figure.", "uses": ["ELE-01"]}], "asks": [{"to": "mech", "text": "How much power will the cooling need? It decides the substation.", "uses": ["E1", "ELE-01"]}], "finds": [{"to": "arch", "text": "No fire command centre is drawn, the room the firemen work from.", "uses": ["A3", "ELE-29", "A4", "ELE-27"], "do": "Find a room for it on the first storey."}], "confirm": [{"text": "A licensed electrical worker: the load, and any substation with SP before the ground floor is fixed.", "uses": ["ELE-01", "ELE-02"]}], "more": 0}]}
}
```

(`notes.figures` and `notes.rules` are the same lists as on the sheet, and are left out here.)

## The building that was picked from the options (AC-2)

The brief's answers carry `form` once one of the options is shown on the plan (`486-options-a-make.js`), and it is kept in the plan with the agreed brief:
`{"k": "tower", "n": 8, "size": [35.7, 23.8], "up": {"from": 3, "size": [22.5, 18]}, "shape": "l", "was": 4, "mark": "..."}`. `k` is one of `slab`, `l`, `u`, `tower`, `step`, `tall`, `block`; `n` storeys;
`size` in metres, along the wings for `l` and `u`; `up` only where the upper floors are smaller, from which floor; `was` the storeys answered before it was picked. It holds only while `mark` equals the mark
of the brief: any other answer drops it. The brief's `options.up` is the same as `up`. The team's site step draws it with `stack_floors`, the app's own command, which is not offered to an AI.
