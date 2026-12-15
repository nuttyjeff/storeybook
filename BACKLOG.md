# StoreyBook backlog

Ranked. Top unblocked item first. Each item has a "done when". Tick with [x] and the commit or PR when finished. Rules for working this list are in CLAUDE.md.

## Now

- [ ] **Standing: the AI builds facades from a prompt** (owner, 15 Dec 2026: "a core aspect of this app"). Every nightly run: run the reference suite on the preview with the real AI, add at least one new reference building with photos we may use, fix the biggest gap the judge names, report the mean and movers. Never ticked.
- [ ] **Glass missing between fins** (owner, 15 Dec): a fins facade shows the fins with nothing between them. In progress.
- [ ] **Wrong reference photo** (owner, 15 Dec): "CMPB building" fetched an aerial photo of the old Kallang Airport terminal; only use photos whose page or file names the building, else none and ask. In progress.
- [ ] **Build within a plot drawn on a map** (owner, 15 Dec): upload a map image with a plot outlined in red, "build a building similar to the new CMPB ... bounded by this plot". Being tested; design to follow.

- [x] **Rule files legible for discipline owners** (11 Dec): one layout, one block per rule, `test/tools/rules-check.mjs` passes on all five; 275 in use, 18 not read.
- [x] **Prompt caching in the AI service** (11 Dec): Sonnet about US$0.12 a build (was 0.16), Opus about 0.34 (was 0.39).
- [x] **Make the cache carry from one build to the next.** Every build still writes about 12,000 tokens to the cache and reads about 19,000 back, so nothing is reused between builds. Find what differs in the instructions from build to build and move it after the cached part. Done when: the second build within five minutes shows no cache write for the instructions. **Done 11 Dec (coder agent):** `test/tools/check-ai-cache.mjs`, 21 assertions.
- [x] **Area for cost: CFA and URA GFA** (11 Dec, first job done by a coder agent in its own worktree): `test/tools/check-gfa.mjs`, 24 assertions.
- [x] **Floor outline reads about 0.5% low.** The tracer in `src/app/440-models-3d.js` works on a 100 mm grid and misses a corner cell: 205.03 m2 where the hand figure is 206.04. It affects every area the app reports. Done when: a 20.2 m x 10.2 m outline reads 206.04 m2 to within 0.01. **Done 11 Dec (coder agent):** exact for plans square to the axes (206.04), `test/tools/check-floor-outline.mjs`.
- [x] **Cost total shows float noise on the GFA basis** (1,667,999.70 where 1,668,000 is meant): round the area before multiplying. **Done 12 Dec:** area to 0.01 m², total to cents; assertion in `test/tools/check-gfa.mjs`.
- [ ] **Room types for URA GFA**, if the QS owner asks for them (see Gaps in `docs/rules/quantity-surveying.md`).
- [ ] **Facade proof for ten Singapore buildings.** Done when: a sheet per building shows the real photo, the result before and the result after, each graded match, close or not close, and every "not close" has a named missing function added to this backlog.
- [ ] **Re-run NTU Gaia** (OCBC Centre and the shophouse row were re-run and fixed on 11 Dec, PR #31)
- [ ] ~~Re-run the two that regressed (OCBC Centre, shophouse row) and NTU Gaia~~ on the build with rooms-on-a-run-of-floors and the floating-floor check. Done when: OCBC is one unbroken tower with side cores, the shophouse row has its tiled roof, Gaia is timber.
- [x] **Automated checks for rooms on a run of floors and the floating-floor report.** Done when: a smoke check covers both.
- [x] **Automated checks for balconies, piers, shutter colours and floor colour.** Done when: the facade check in `test/release/checks/smoke.mjs` covers each and the gate is green.
- [x] **Photo lookup waits for a connection.** Today it looks up photos before finding the passcode is missing. Done when: no request goes to Wikipedia unless the AI is connected. **Done 11 Dec (coder agent):** no lookup unless the AI is connected.
- [x] **Floor labels on tall towers (phone).** The labels form their own column beside a 50-storey tower. Done when: labels thin out (every fifth floor, plus top and current) above 20 floors.
- [x] **Tinted textured facades look muddy.** A colour on timber or brick multiplies into a dark tone. Done when: the chosen colour reads as that colour on every facade.
- [ ] **Pale hairlines at floor joints in distant views.** (12 Dec: fixed at normal distances; speckle from about 650 m is its own item below) Done when: a 30-storey coloured facade shows no light lines between floors from any distance.

- [x] **Move more smoke checks out of the two big groups.** `desktop` holds 85 checks on one page and takes about 6 minutes to reach one check; each check needs its own setup first. The three tutorial checks take 7.8 of the 16.6 minutes.
- [ ] **Coders must each build in their own folder.** Agents of one session share the scratch folder; one coder's run was spoiled by another's build. Put `SB_OUT=<worktree>/out` in every coder brief.
- [x] **Shophouse walkway reads as thin posts.** Judge, 11 Dec: "an open colonnade of thin posts, whereas the real shophouses have a solid shopfront with a covered five-foot-way and awnings". Done when: the walkway shows a shopfront wall set back behind wide piers, and the shophouse row scores 80 or more.
- [x] **Stepped and terraced massing** (Golden Mile Complex, People's Park podium): the judge's top difference on both. Done when: a floor can step back from the one below and the AI uses it.
- [ ] **Stepped buildings still read as flat to the judge.** Correction (13 Dec): the 12 Dec Golden Mile build did step its floors (2 m a floor, L6 to L13), floor by floor rather than with `step`; the judge still names the missing stepping. Done when: both builds use it and neither score drops.
- [ ] **Score the five specialists** with `test/tools/spec-suite.mjs` on the preview (architecture cases exist; write the case files for the other four to the format at the top of the tool).
- [ ] **Router misses.** 18 of 24 fresh sentences routed correctly; the six misses are listed in the coder's report (exit discharge, clear height under beams, 13A points, bin point, "price the fit-out", parking lots as a plain edit).
- [ ] **Shophouse roof and front.** Judge, 12 Dec: a bare gable with no parapet or pediment; the real row hides its roof behind a flat front.
- [ ] **A door drawn on the plan shows on every upper floor in Building view.**
- [ ] **Floor-joint speckle from about 650 m**: the camera's near plane should scale with distance.
- [ ] **Intermittent: redo after fuzz leaves one extra object (SketchUp keys).** `mx-rb-fz-desktop-redo@su`, seed 20261109, differs in bld and objs with one object added; failed once on a98242e in the gate, passed on the re-run and locally. Done when: the cause is found (a real undo/redo race, or the test), fixed, and the check passes 20 runs in a row.
- [x] **A sliver of a window at the end of some walls** with punched windows (seen on colonial with mixed shutters, left end of the long side). Done when: no partial window shows at any wall end.
- [x] **Phone top bar wraps to two rows** in Building view when the floor label reads "typical" (emulated iPhone 13). Done when: one row at 390 px.

- [x] **Cost per AI build** (11 Dec): read from the token counts the service streams back; `ref-suite.mjs` prints US dollars per build. Sonnet about 0.16, Opus about 0.39.
- [x] **Turn on prompt caching in the AI service.** All 30 measured requests had zero cache reads although each build sends the same long instructions three or four times within a minute. Done when: the suite shows cache reads on the second and later requests of a build and the cost per build is re-measured. A change to the Cloudflare function's code, not its settings.

## Next (the step-back audit's ranked plan, 11 Dec 2026; line numbers in it are for commit e3c4f3a)

- [x] **0. Stop the 3D scene rebuilding on every finger lift and every click.** Since 27 Nov (commit 31190fc) a pointer-up anywhere while 3D, Walk or Building is open redraws the plan and rebuilds the scene (app.js about 4403, 903, 4937); a click in 3D rebuilds because the highlight is baked into materials (about 4927). Done when: lifting a finger or clicking rebuilds nothing unless the plan changed, measured by a check that counts build3D calls. Pulled ahead of the rest of step 5 because users feel it today. **Done 11 Dec (coder agent):** the scene rebuilds only when what it shows has changed; `test/tools/check-3d-rebuilds.mjs`.
- [x] **1. Test kit plumbing.** `--check=<regex>` in runner.mjs sets SB_CHECK and smoke honours it (run only the groups whose source holds a matching `add(R,'id'`); new checks go in `checks/smoke/<area>.mjs` as `{id,name,run(page)}` on a fresh page; `add()` records milliseconds; SB_NORETRY documented; a build output folder per checkout (build.js:7 and lib.mjs:9 default to one shared folder; ref-render.mjs:9 hard-codes it). Done when: one smoke check runs alone in under two minutes and two checkouts can build and test at once. **Done 11 Dec (coder agent):** `--check=<regex>`, `checks/smoke/<area>.mjs`, timings, retry of failed checks only; see `test/release/KIT.md`.
- [x] **Split app.js** (11 Dec, owner: "the biggest change today, let's go with it"): 70 files in `src/app/`, joined by `build.js`; dev and web builds byte for byte the same as before. Each checkout other than the main one now builds into its own `out/`. Line numbers quoted elsewhere in this file as `app.js:N` are from before the cut.
- [ ] **Second cut and data files** (rest of the audit's step 2): head.html the same way; the test hook one entry to a line; library rows to `data/library/<discipline>.csv`; cut the five largest files along their sub-headings.
- [ ] ~~2. Mechanical split.~~ Done above; original note: **2. Mechanical split.** app.js cut at its banners into about 31 files that build.js joins in order inside the same function, proven by the joined text hashing equal to today's app.js; head.html the same; the test hook one entry per line; library rows to `data/library/<discipline>.csv`, rule tables to `data/rules/<discipline>.json`, AI rules to `data/ai/<discipline>.md`, inlined by build.js, with a build-time validator. Done when: hash equal, gate green, screenshots unchanged. Land it when no other branch is open.
- [ ] **3. Gate under 15 minutes.** Smoke split across three or four jobs, npm and browser caches with a lockfile, retry failed ids only, gate triggered on pull requests. Done when: a typical pull request has a verdict in under 15 minutes without a manual dispatch.
- [x] **Scoring of reference builds** (11 Dec): `test/tools/ref-suite.mjs`, `ref-score.mjs`, specs in `test/tools/refs/`. Measured half from the plan, judged half by the shared AI against photos.
- [ ] **Check the facts in `test/tools/refs/*.json`** (storeys, heights) against cited sources and note the source in each file.
- [ ] **4. Golden renders and budgets.** test/tools/ref-render.mjs promoted to a test layer: a commands file per facade, roof and reference building; a canvas-only picture plus storeys, bounding box, mesh and draw-call counts; Building-view numbers in perf.mjs. Done when: a reference build gets a score without a person looking.
- [ ] **5. Building-view cost.** One rebuild per batch of AI commands (a room on a run of floors now rebuilds once per floor); slider ticks rebuild facade groups only and keep textures; identical typical floors built once and cloned; fins, piers and wall pieces merged or instanced; floor outline cached by level and revision. Done when: the budgets from step 4 hold on a 52-storey finned tower.
- [ ] **Small fixes found by the audit.** build.js:41 minifies only `<style>` without attributes (3.6 KB recoverable against the 128 KB index budget); the facade material cache ignores the theme and never empties; dead code `doorVariants`, `doorVariantSVG`.

- [x] **Verify the discipline rule drafts at source** (11 Dec): `docs/rules/`, 116 confirmed, 39 corrected, 59 not found, 66 new rules confirmed.
- [x] **Second pass on the not-found rules** (11 Dec): 59 down to 18. Totals in `docs/rules/README.md`: 148 confirmed, 48 corrected, 76 new, 18 not read.
- [ ] **Owners to settle five cautions** listed in `docs/rules/README.md` (CNS-26, CNS-67, MEC-26, ARC-11, toilet counts).
- [ ] **The 18 rules still not read** need the owner's copies of the paid standards or a second cost publisher.
- [ ] **Confirm with the owner before changing: how the app measures and presents cost.** From the QS draft, unverified: published rates are per m2 of construction floor area (outside face of walls) while the app labels cost per m2 GFA; URA GFA has been measured to the middle of the wall since 1 Jun 2023 and the app has no such option; no GST, preliminaries, contingency or fees lines.

- [x] **Book landing page** (owner, 12 Dec): the site opens on a latched, intricate book. Click the latch, pull the cover to the left, and the app is inside as the book folds away. Drawn with HTML-in-Canvas, with a simpler version for browsers without it. A setting turns the book off for next time and is remembered. Prototype first, as a separate page. Chosen (12 Dec): the architect's folio book with the green version's brass hasp, wooden coffee table and lamp (artifact QsFcWRjSBddcu5KpPwmjye). Shown on every visit unless the person ticks "Open straight away"; the real app loads inside the book. Done when: the prototype is approved, the landing is on the main preview, the app loads no slower behind it, and phone, reduced motion and browsers without HTML-in-Canvas are covered.

- [x] **Book checks are slow on GitHub** (12 to 13 Dec): fixed by the plain tier for behaviour checks and a gate job of their own; the full gate now takes about 13 minutes.
- [ ] **Intermittent: mx-rb-ps-quota-toast** (robust job, 13 Dec): the storage-full message showed in the status bar but the check saw no toast; passed on re-run. Done when: cause found or the check made steady; 20 clean runs.
- [ ] **Book: new scene, bolt, zoom, silk tassel** (owner, 13 Dec, with a screenshot of the shophouse design): round walnut table framed with a small corner of floor top-left and more floor on the right; floor a low-pile sand rug with highs and lows; the shophouse design's brass door bolt in place of the hasp; zoom a little in and out (wheel, pinch, + and -); a ribbon bookmark with a silk tassel the pointer pushes and can drag, moving smoothly and slowly. The architect's folio cover stays. In progress.
- [ ] **Book: premium touches** (owner, 12 Dec), in this order once the iPhone fix is live: (1) a hand-held lamp that follows the pointer over the table, and a 360 degree turn of the book by dragging the table; (2) the real app usable on the page in 3D (HTML-in-Canvas hit testing, proof first); (3) feature pages that turn; (4) real text on the cover that find-in-page and translate can read.
- [ ] **Book step 2:** the real app drawn inside the book as it opens.

## Later

- [ ] **Agent team.** Role files for the orchestrator, five discipline agents (architecture, electrical and security, mechanical, C&S, QS), implementers, UI/UX, tester and performance. Blocked on: the module split.
- [ ] **Discipline specialists in the in-app AI.** Steps A1 to A7, the same list and words as sheet 09 of the StoreyBook Architecture page and the to-do list on the status page. Keep the three in step.
  - [x] **A1 · Building agent.** Opus for reference builds, drawing import and design from requirements. On main; reference builds by Opus reach the live site at the next release.
  - [x] **A2 · Discipline rules.** Five rule files read at source: 275 in use, 18 not read. Approved for use, open to change.
  - [ ] **A3 · Five cautions in the rules.** Waiting on owners.
  - [x] **A4 · Router.** Reads a request and picks the discipline; falls back to today's assistant. Done when: it picks correctly on a test set of requests.
  - [x] **A5 · Five specialists** (owner, 12 Dec: "do all disciplines"): architecture, electrical and security, mechanical, C&S, QS, built together on the preview only. Done when: each answers from its own rules with every rule cited.
  - [x] **A6 · Score each specialist** against the plain assistant on its own set of cases before it is offered on the live site. Scored 12 Dec on the branch preview with `test/tools/spec-suite.mjs`, 20 cases each (specialist on / off, out of 100): architecture 88 / 29, electrical and security 88 / 22, mechanical 92 / 34, C&S 89 / 27, QS 55 / 27.
  - [ ] **A6b · QS specialist is weak** (55 against 88 to 92 for the others). It gives figures its rules do not hold, and five QS requests were not sent to it (me-floor-gfa, eaves-gfa, ac-ledge-gfa, rlb-prelims, gst-2023). Done when: those five route to QS and it scores 80 or more without a figure it cannot cite.
  - [ ] **A4b · Router misses outside QS:** one electrical case and the LPG case (mechanical) went to the plain assistant. Add them to `router.json` and fix.
  - [ ] **A7 · Design review panel.** All five review one design and report by discipline. Later.
  - [ ] **A8 · Specialists that design, not only answer** (owner's vision, 12 Dec 2026). Each specialist places its own discipline's work in the model, in order, each starting from what the one before left:
    - **Architecture:** the interior: rooms, partitions, doors, furniture and workstations.
    - **Electrical:** cable trunking routes, a power point for each workstation and along walls, distribution boards, lighting; from the furniture layout.
    - **Mechanical:** ACMV: duct runs, fan coil units, condensing units and their outdoor positions; plumbing and drainage to pantries and toilets.
    - Then a coordination pass: clashes between services and with the structure (beams, columns), as a list to fix.
    - Needs first: library items the app lacks (power points, distribution boards, light fittings, condensing units, duct and pipe runs, sanitary fittings); trunking already exists as a command and drawn runs. Design rules beyond what `docs/rules/` holds (for example how many power points per workstation) come from the owner's or the disciplines' own standards, never invented.
    - Order of work: A5 to A6 (answer, scored) before A8; then one discipline at a time, electrical first, because trunking and workstations already exist in the app.
