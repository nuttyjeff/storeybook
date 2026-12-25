# The contract: sheet, choices, note

The exact forms the AI consultants work with, so that the app (`src/app/487-consult-*.js`) and the tests and marking can be built at the same time.
A change to a form changes this file in the same commit.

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
  figures:  [{id, who, name, value, unit, text, from, rules}],
  rules:    [{id, say}],
  joins:    [{who, id, text, uses, must?}]
}
```

**figures.** `id` belongs to that figure for good: `A3` is always the height of the top floor. A figure that cannot be measured is left out, so numbers may be missing in the row.
The letter says whose it is: A architect, S structure, M mechanical, E electrical, P plumbing and fire, C cost. Any consultant may use any figure.
`value` is a plain number in `unit` (`m`, `mm`, `m²`, `%`, `VA`, `S$`, or empty for a count or a ratio). `text` is the same as a reader sees it.
`from` is one of:

| from | meaning |
|---|---|
| `drawn` | measured on the plan |
| `brief` | the person said it |
| `worked` | worked out from other figures |
| `start` | a starting value of the app. Not a rule, and never to be called one |
| `rule` | a figure of a rule in use, named in `rules` |

**rules.** Only rules marked "In use" in `docs/rules/`. `say` is what the rule is about, in plain words. The full rule text is sent to the AI beside the sheet.

**joins.** Sentences the app has already worked out by putting facts together, each true for this plan. `uses` lists the figure and rule ids it stands on. `must: 1` marks one that decides something. `who` and `id` name it, for example `pf` and `spr`.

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
The list is empty until the slice "Choices compared" is in. The first entry is `struct.bay`, three spacings of columns.

## The note

The same form whether a fixed step wrote it (`by: 'fixed'`) or the AI (`by: 'ai'`).

```
note = {
  v: 1, who: 'arch'|'struct'|'mech'|'elec'|'pf'|'cost', title, by: 'fixed'|'ai',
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
notes = {v: 1, at, client, notes: [six notes, in the order above], figures, rules}
client = {v: 1, by, is: [..], why: [..], gives: [..], settle: [..]}   // each a list of {text, uses}
```

**finds.** `to` is the consultant who must put it right: one of the six, and it may be the writer. `text` says what is wrong, with the floor. `do` is the change, in one sentence.
With no AI they come from the app's own design review: each open must-fix or should-fix issue goes in the note of the consultant it belongs to, the must-fix ones first.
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
- more than five finds: the first five are kept;
- a sentence with a number that is neither on the sheet (in `text`, `value`, or a join) nor in the text of a rule it was given is taken out, and the note says how many were;
- an unknown choice falls back to the one drawn, and the note says so;
- `to` must be one of the six, or `client`.

What was taken out is kept in `note.checked = {removed: [{text, why}], fellback: [choice ids]}`, so a test can count it. `text` is the sentence that was removed, word for word.

## The AI notes on a saved plan, with nobody at the screen

```js
const r = await page.evaluate(async p => {
  window.__consultAsk = async req => ({text: JSON.stringify(myAnswer(req)), usage: null})   // the stand-in
  return window.__osp.consultRun(p, {ask: window.__consultAsk})
}, plan)
// r = {sheet, choices, notes, asked: [{who, chars, ms, usage, err}], usd, why}
```

- `consultRun(plan, opts)` is in the test build only. It works on a copy, as `consultSheets` does, runs the architect first and then the other five at once, checks every answer, and gives back the notes. The plan is not redrawn and nothing is shown.
- `opts.ask(req)` stands in for the network call. `req = {who, title, system: {core, own}, user, sheet, choices}`: `core` is the text shared by all six, `own` is that consultant's, `user` is what is asked. It gives back `{text, usage}`: the raw answer as a string, and the tokens or null. To test a failure it throws; to test a slow answer it waits.
- With no `opts.ask` the real AI service is called, by the same path a person's press takes. That spends money and is only for an approved run, with `?ainext=1` and the AI's switch on.
- `opts.wait` is the longest one answer may take, in seconds. After it, or after a failure, that consultant's note is the fixed one (`by: 'fixed'`), and `asked` says why.

`consultRun` comes with the slice "The AI chooses and explains". Its form here is what will be built.

## A full example

An office of eight storeys for 600 people on a site of 60 x 40 m. Made by the app from the drawn building, not written by hand.
