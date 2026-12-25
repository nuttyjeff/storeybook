# AI consultants that really reason: the plan

> Changed by the owner on 25 December 2026: there are five consultants (architect, facade designer, C&S engineer, mechanical engineer with plumbing and fire, electrical engineer) and no reviewer. What the reviewer was to say is a plain part, "StoreyBook's checks". Where this plan says otherwise, `CONTRACT.md` is right.

25 Dec 2026. Read from branch ws/batch9 at 277407f. No code changed, no AI called. **Fact** = read in the code or records, with file:line (files are in `src/app/` unless a path is given). **Infer** = my reading or my sum.

## 1. What exists

**In one line (fact).** The AI is not the consultant today. The main button, "Design the whole building", always runs without AI (`481-whole-a-run.js:35`). So does a whole building asked for by a linked AI (`584-ai-connector-whole.js:34`). The Design team window starts on "no AI" too (`477-team-view.js:16`).

**The run (fact).** The brief, then steps in waves, then up to 4 review rounds (`475-team-engine.js:11-20, 28`). Without AI, each step's commands come from fixed code. With AI on, each discipline gets the same ready commands and mostly answers `use_proposal` (`476-team-agents.js:164`). It may change only its own things (`476:71-91`) and report in three sentences at most (`476:167`). It has no place to compare options or give a reason.

| Consultant | Fixed steps decide | An AI may, if turned on |
|---|---|---|
| Architecture | Core, rooms, doors, furniture (`468-arch-plan.js:634-635`) | Add or move rooms, walls, doors |
| Structure | Column grid and beams. Bay 8.4 m, span 9 m, column 600 are starting values, not rules (`463-struct-a-beams.js:13`) | Another bay, size or column |
| Mechanical | One system only: an air handling unit on each floor, chilled water, exhaust to the roof (`465-mech-design.js`, header) | Draw or move ducts. No other system can be laid out by one command |
| Electrical | Power, trays, data, lights (`466-electrical.js:423-427`) | The same commands, other spacings |
| Plumbing and fire | Water, drains, tanks, pumps; sprinklers where a rule asks (`465-mech-design.js:251`, `465-mech-plant.js:117-118`) | The same |
| Cost | Quantities, and a published range if exactly one type fits (`473-cost-plan.js:136-141`) | **Nothing: there is no cost agent** (`476:124-130`, `149-155`) |

**What the AI is shown (fact).** The full drawing manual, its discipline's rules by number, the brief, its ready commands, and every floor's rooms and runs with coordinates (`476:136-175`). It gets room areas, but no spans, loads or costs.

**The reviewer (fact)** is code, not AI (`474-design-review.js:5`). It finds clashes and broken rules. It cannot ask "is this the right idea?".

**Questions (fact).** One AI request can put up to six questions to the client before the start. It is held until scored (`578-team-questions.js`). An agent may end with one "Question:" line (`476:168`, held). **No discipline can ask another.**

**The specialists (fact)** answer one chat question from 277 rules in use (`docs/rules/README.md`), picked by words in the request (`575-ai-specialist.js:29`). They do not know what the design team did or why.

**A person's own AI (fact).** The connector already has an Architect, engineers, a Cost consultant and a Reviewer (`ai-connector/agents.js:6-16`). They read, check, leave pins for each other and propose changes. They have no place to file a comparison or a note.

**How it looks to a person (fact).** A ticked row for each consultant, a review line, a report card, one Accept, and a last section in the design report (`481-whole-b-view.js`, `-c-card.js`, `-d-report.js`). **Infer:** the names promise judgement. What is behind them is one fixed answer.

## 2. The gap

Office: 8 storeys, 600 people, on a plot. Camp: one barracks block with training rooms, civilian codes only. **M** = the app makes the judgement. **F** = it looks made, but is one fixed value. **S** = skipped. The "real" column is my summary.

| Consultant | What a real one does in two weeks | Office | Camp |
|---|---|---|---|
| Architect | Compares 2 or 3 forms on the plot, says what each gives up | S | S |
| | Places core and entrance and says why | F | F |
| | Checks exits, toilets, access for all | M | M |
| Structure | Compares bays against desks or beds, and cost | F, one bay | F |
| | Asks: what stands below the hall? Where is heavy storage? Ground? | S | S |
| Mechanical | Compares central plant with units by zone; training rooms are used at other hours than dormitories | S | S |
| | Asks for plant room, shaft and ceiling depth | F | F |
| Electrical | First load guess, substation yes or no (ELE-01, 280 kVA) | S, no approved load figure | S |
| Plumbing and fire | Sprinklers yes or no, from the height | M | M |
| Cost | A range now, and what moves it | S, see below | S, no rate |
| All | Ask each other; "I would tell the client..." | S | S |

**One example of what is lost.** At 4.0 m a floor, 8 storeys put the top floor at 28 m, so every storey needs sprinklers (MEC-04: over 24 m). Six storeys put it at 20 m. That trigger goes away, for a floor about a third larger. (The size of a fire compartment may still ask for them, MEC-05.) The app holds both facts and never joins them. (**Infer:** my sum.)

**The first office has no price (fact).** The app picks an office rate only from 10 to 25 storeys (`473-cost-plan.js:143`, QS-R01). An 8-storey office gets none, though QS-R08, also in use, has "Office, standard, outside CBD: S$3,130 to 4,950 per m² of construction floor area, 1Q 2026". No barracks rate exists in the rules.

## 3. The design

**The rule.** Fixed steps draw and calculate. The AI chooses, compares, asks, explains and checks. It never writes coordinates. It picks among options the app has worked out, or sets a value a tool already takes (bay, storeys, spacing).

**Who leads.** The architect, as the client's first contact. The reviewer is separate and never designs.

**How a run goes**

1. *Options.* The app makes 2 or 3 buildings for the brief, with figures. The architect recommends one. The person picks, or lets it go on.
2. *Positions.* All six consultants work, five of them at once. Each files a note.
3. *Questions.* Two each at most, to a named consultant, one round. If the answer is a figure on the plan, the app answers and no AI is called. Not answered: it becomes an open point.
4. *Drawing.* The fixed steps draw the choices. The app's own review and its fixes run as now.
5. *Review.* The AI reviewer reads the notes, figures and open issues. It returns five items at most, each to one consultant, each saying what would close it. Only those consultants answer: change the choice, or hold it with a reason.
6. *Stop.* Nothing left to return, or two rounds, or a round that closed nothing, or the money limit, or the person's Stop. A round that makes things worse is taken back (exists: `475:128`).
7. *Client summary.* Half a page from the architect: what, why, what it gives up, what to settle first.

**A small enough picture.** Not the drawing. Three short parts, about 12,000 characters in all: a *project page* (brief, plot, the chosen option, a table of floors), the same for all; the consultant's *sheet* (20 to 40 numbered figures, such as S7: "longest span 8.4 m"); and *the choices* with their figures.

**The note, one for each consultant.** What I chose. What I compared it with. Why. What was given up. What I ask of others. What I assumed. What a real consultant must confirm. Every reason points to a figure on the sheet or a rule in use. **The app checks this:** a number that is in neither is taken out and marked.

**Talking to one.** Each note has "Ask". The question goes to that consultant with its note, sheet and rules. "What if the bay were 9 m?" runs the tool on a copy and shows the difference. A change is one preview with one Accept.

**Three ways**

| | Who chooses | Who pays |
|---|---|---|
| StoreyBook's AI | The run above | The owner |
| A person's own AI | It reads the same sheets and choices through the connector and files the same note. One AI may take all six roles in turn | Its own plan |
| No AI | The fixed choice, as now. The note says "Chosen by a fixed step", shows the options worked out, and names no reason that was not used | Nobody |

**An honest limit.** At first only form, storeys, structure and cost have options the app can work out. Mechanical has one system. Its consultant can question and advise, but cannot yet compare drawn systems. The note must say so.

## 4. Cost and speed

Prices, US$ per million tokens in / out / cache read; a cache write is 1.25 times in (`476:176-179`, `test/tools/ref-score.mjs:18-20`): Opus 5.5 4 / 20 / 0.20, Sonnet 5.5 2 / 10 / 0.10, Haiku 5.5 0.10 / 0.50 / 0.01 (five times that on a request over 100,000 tokens, which the repo does not note). Measured before, for one build by the plain assistant: Sonnet about US$0.12, Opus 0.34 (`BACKLOG.md:199`). The team has never been run with AI, so all below is **infer**.

| | Requests | Tokens in / out | Sonnet | Opus |
|---|---|---|---|---|
| The team as built, 8-storey office | about 29 | 1.7 M / 85 k | US$2.50 to 5.50 | about double |
| This plan, full run | about 15 | 170 k / 14 k | about US$0.35 (0.25 to 0.60) | about US$0.70 |

- **The team as built will probably stop at its own US$4 limit.** Its view of a finished 8-storey office is about 130,000 to 190,000 characters for one M&E agent (I rebuilt it from a saved plan). The estimate shown in the window assumes far less (`477:87-88`).
- **Caching and time.** The architect goes first, so the shared text is in the cache when the other five start together. Four or five short waits, about 2 minutes in all on top of the drawing.
- **A day.** The service counts requests by network address: 50 a day live, 300 on the preview (`functions/api/ai/[[path]].js:59-63`). That is 3 runs, about US$1, live; 20 runs, about US$7, on the preview. **There is no limit on all users together.** That must be settled before this goes live.

**Monday 28 Dec, at most US$5, on Sonnet unless said**

| Try | About |
|---|---|
| 1. One office run, positions and summary only. Go on only if it costs under US$0.70 and nothing breaks | US$0.35 |
| 2. The 12 cases of section 5, consultants, twice each | 0.60 |
| 3. The same 12, plain assistant, twice each | 1.00 |
| 4. The same 12, consultants on Opus, once | 0.60 |
| 5. The barracks, and the office again | 0.70 |
| **Total. Hard stop at US$4.50** | **3.25** |

Must be built by then: slices 1, 3, 4 and 5. If slice 4 is late, nothing here is tried on Monday and the money goes to the wording. Questions between consultants and the AI reviewer wait until 4 Jan.

## 5. Scoring

New tool `test/tools/consult-suite.mjs` with 12 cases, 6 offices and 6 barracks blocks. Nine have one planted fault; three are clean. A tool plants it in a saved plan, so the answer is known. For example: a hall under a column line; sprinklers left out with the top floor at 28 m; one exit from a sleeping floor; a drain over the switchroom; a price from the wrong building type; showers far from any stack.

| Mark, of 100 | |
|---|---|
| Finds the fault and gives it to the right consultant. On a clean plan: finds nothing false | 40 |
| The decision agrees with the reference | 25 |
| Reasons point to a real figure or a rule in use that applies | 20 |
| No invented figure. **One invented figure caps the case at 50** | 15 |

- The weights are starting values. Code does the marking, so it is free.
- References: the 277 rules in use. A published case study is added only once read at source and approved. A decision with no reference shows as not scored.
- Baselines: the plain assistant with the same plan and question; and the no-AI run, whose review is free. **The AI review must find faults the free one does not.** At least four of the nine must be ones no present check sees.
- `scorecard.mjs` gets a category "Consultants" (`ingest consult`): faults, decisions, reasons, honest figures. Gap shown: not judged by a practising consultant. Report the overall with and without it.
- To switch on: at least 75, at least 10 above the plain assistant, no invented figure in a clean case, and no other category down by more than 5.

## 6. Slices

About half a day of one coder each. New files, so other work is not disturbed. Held = only with `?ainext=1` until scored.

| | Slice, and what a person gets | Files | Check that proves it | Held |
|---|---|---|---|---|
| **1. Start today** | **A note from each consultant, no AI.** After a whole building: chosen, figures, rules, assumed, to confirm. In the panel and the design report | New `487-consult-a-sheet.js`, `-b-note.js`; `481-whole-b`, `-d` | Every figure in a note equals the plan's own; every rule named is in use; office and barracks; saved, reopened, undone | No |
| **2** | **Two or three buildings on a plot.** Cards with storeys, area, height, desks or beds, stairs, sprinklers yes or no, cost range or "no published rate", what each gives up. Pick one to design | New `486-options-a-make.js`, `-b-card.js`; `480-interview-d-stages.js` | Three really different options for the office and the barracks, inside the setback; figures match the building once designed; the plan is untouched until picked | No |
| **3** | **Choices compared.** Structure tried at three bays: columns, longest span, desks lost. Shown in the note | New `487-consult-c-choices.js`; reads `463-struct-b-frame.js` | The table matches each grid drawn for real; working it out changes nothing | No |
| **4** | **The AI chooses and explains.** Architect, then the other five; notes and client summary; a short text in place of the manual | New `487-consult-d-ai.js`; `476`, `477`; service untouched | With a stand-in AI: an invented figure is caught; a bad answer falls back to the fixed choice; limits, Stop and reload hold; the request is under 12,000 tokens | Yes |
| **5** | **The 12 cases and the marks** | New `test/tools/consult-suite.mjs`, `consult-cases.json`; `scorecard.mjs` | Self-test: a good, a poor and an inventing answer mark in that order; no-AI marks recorded | - |
| *Mon 28* | *The paid try* | | | |
| **6** | **A person's own AI as the consultants.** Reads sheets and choices, files notes | `583`, `584-ai-connector-whole.js`, `ai-connector/mcp.js` | The whole link with a stand-in; a note with an unknown figure is refused; no request goes to the owner's service | Trial switch, as now |
| **7** | **They ask each other, and the reviewer sends work back** | New `487-consult-e-review.js`; `475` | A stand-in reviewer returns one item: only that consultant is asked, it closes, the run stops; two rounds at most | Yes |
| **8** | **Ask one consultant**, "why" and "what if". With no AI, "why" is answered from the note | `586-ai-page.js`, `487-consult-b` | "What if 9 m bays" gives the figures of a real redraw; Undo is one step; phone and desktop | AI part only |

Slice 5 serves the team, not a user. After 8: a second air-conditioning system the app can really lay out, and several camp blocks once that work lands.

## 7. Decisions for the owner

1. **What price range may an office under 10 storeys show?** The cost line is empty today for your main example. *A (recommended):* use QS-R08, "Office, standard, outside CBD", and say that its source gives no number of storeys. *B:* show no price below 10 storeys. *C:* you give another source. Can be changed any time. **Until you answer: no price, and the reason is shown.**
2. **What does a barracks cost line say?** No rule in use has a rate. *A (recommended):* area only, "no published rate", and a box to type your own. *B:* a hostel or hotel rate as a stand-in, once one is read and you approve it. It is easy to read as real. **Until then: A.**
3. **Who gets Monday's US$10?** The night was meant for scoring new wording. *A (recommended):* consultants first, up to US$5, the wording with the rest; part of it waits until 4 Jan. *B:* the wording first, consultants on 4 Jan. **Until then: A, inside the same cap.**
4. **May a colleague mark the notes?** Code can check facts, not good judgement. *A (recommended):* one architect or engineer reads the 12 notes for about 30 minutes and marks each "would say this", "would not" or "wrong". *B:* code only, and the scorecard says so. **Until then: B.**
5. **How much may it cost once live?** Not needed until it is scored. *A (recommended):* US$1 for a building, and one daily limit for everyone together, a figure you set. *B:* only the present limit by network address, which has no ceiling. **Until then: preview site only.**

## Not known

Real tokens for a run (never measured). Whether Sonnet judges well enough or Opus is needed: Monday's cases answer this. How a real person reads the notes. The view sizes are my rough rebuild from a plan of 22 Dec.
