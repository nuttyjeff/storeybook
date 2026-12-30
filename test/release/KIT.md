# StoreyBook test kit

One command after every build, and it runs by itself on every push to GitHub. It builds the app, runs the checks at the size you pick, and
writes a report page.

| Command | When | Takes (this container) | Runs |
|---|---|---|---|
| `npm run kit` | after every build; on every push (GitHub) | about 10 min | build, load, old plan files, every shipped feature, **every function**, two windows in sync, **random input with injected faults** (desktop), screenshots, speed, deploy |
| `npm run kit:standard` | before pushing a feature | about 26 min | the above + rules, bad input, simulated users, detection, random input and faults on desktop and iPad, the device checks with SketchUp keys on (desktop and iPad) |
| `npm run kit:full` | before a release | about 60 min | everything: the device checks with StoreyBook keys and with SketchUp keys on every device size, random input and faults on desktop, iPad and iPhone |

The times are printed in each report; `test/release/out/kit-history.json` keeps the last 30 runs.

## What is checked

| Layer | What it does |
|---|---|
| build, load, golden, deploy | the app builds, opens with no errors, opens plan files from every old version unchanged, and the website folder works |
| smoke | one check for every feature that has shipped (add one per backlog item; never delete one) |
| **functions** | **every function a person can reach**, run once through the real interface in a fresh browser: every Search command, every documented shortcut with StoreyBook keys and with SketchUp keys, every right-click entry (empty ground, desk, two desks, group, room, wall, door, both key sets), every Settings control (and settings survive a reload). Each must raise no error and change something visible |
| **chaos** | **random real input** (taps, drags, keys, every visible control, odd values typed into fields) **with faults injected**: storage full, the browser database refusing writes, the network down, the clipboard refused, the 3D graphics lost, the window resized, the page frozen or hidden, a gesture cancelled, a modifier key stuck, garbage pasted or dropped, key storms, very long text. After every action: no page error, the plan still saves and loads, no NaN, no duplicate ids, no dialog without a way out. After every fault: the app draws, saves and stores again. At the end, undo everything gives back the start and redo everything the end. **A new random seed every run**, so each run explores new ground |
| sync | two windows on one plan: a change in one reaches the other, changes made in both at once are both kept, Undo takes back the latest change from either window, tabs opened and closed in one follow in the other, the clipboard works across windows, a busy window takes the change once it is free |
| rules, except, users | rules that hold after every action; broken files, bad CSVs and garbage AI answers; five simulated people doing whole jobs |
| matrix, matrix-su | every basic action on every device and view, with StoreyBook keys and again with SketchUp keys (ids end in `@su`); every library item placed |
| detect, visual, perf | floor plan detection, screenshots against the accepted ones, speed against the recorded numbers |

## Reading the result

The terminal ends with one line, for example `Test kit (Quick): PASS · 0 failed · 1 flaky · 10 min`, and the path of the report,
`test/release/out/report.html`. On GitHub the kit is split over several machines (`kit-shards.mjs`
says which part runs what, and stops when a layer or a book check is in no part or in two); the run page adds the parts up in one table and each part's report is
attached as `kit-report-<part>`. The book's 3D checks run one at a time, so they are dealt out over parts of their own, by their time limits, so that every part ends
inside the job's two hours even when each of its checks uses its whole limit.
The report shows:

- **The verdict.** PASS or BLOCKED; RELEASE OK only from the Full kit.
- **Every layer**, what it checks, its result and how long it took.
- **Each failure**, with a picture of the page, what the check saw, the command that runs just that check again (with a Copy button),
  and whether it is new or also failed last time. For a chaos failure the command includes the seed, so it replays the same run.
- **Flaky checks.** A layer with failures is run once more (chaos with the same seed). A check that fails and then passes is listed as
  flaky and does not block. One that keeps turning up needs its timing fixed.
- **Coverage.** How many checks covered each kind of function in this run, and every row of the core checklist
  (`CORE-CHECKLIST.md`, matched through `coverage.json`). In the Full kit a row with no check is marked red.
- **Known issues** from `known.json`, and the last eight runs.

## What to do

- **Green:** carry on.
- **Red:** open the report, fix each failure, run the kit again. Use the command under a failure to re-run only that check while you work.
- **A chaos failure:** run its command (it has the seed) until you can see what happens, fix the app, then run it again. If the failure was
  in the test's own judgement rather than the app, fix the rule in `checks/matrix/robust.mjs` and say why in a comment.
- **A screenshot changed on purpose:** look at the new picture in `test/release/out/` first, then `npm run kit -- --accept-visual`.
- **You fixed a bug:** add a check that fails before the fix and passes after: a new smoke check goes in `checks/smoke/<area>.mjs`, where
  each check gets its own fresh page and can be run alone in seconds (the file's header says the shape), or in the matrix slice it belongs to.
- **You added a function:** a new Search command, right-click entry or setting is picked up by the functions layer by itself.
  A new shortcut needs a line in `SBKEY`/`SUKEY` in `checks/functions.mjs` (the layer fails until it has one, so it cannot be missed).
  A new checklist row needs a pattern in `coverage.json` if its checks do not carry the row code in their ids.
- **Before a release:** run the release gate on GitHub (Actions › Release gate › Run workflow): 15 parts at once, about 20 minutes. Its parts are core (build, load, old files, smoke, detection, screenshots, deploy), functions and chaos and windows, rules and bad input and simulated users and speed, the device matrix (shell, tablet views, objects and editing, phone and 3D and data, robustness, five layout parts) and the device matrix again with SketchUp keys. `npm run kit:full` runs the same on one machine (about an hour), then work through
  `DEVICE-CHECKLIST.md` on a real iPad with Pencil, iPhone and laptop (about 10 minutes): the things a server browser cannot see.
- **Narrow a run:** `npm run kit -- --only=build,functions` runs just those layers with the same report.
- **Run one check:** `node test/release/runner.mjs --only=build,smoke --check='^s-move-snap$'` (any regex on ids; `--check` needs `--only`).
  Since 12 Dec 2026 almost every smoke check is in `checks/smoke/<area>.mjs` and runs alone on its own page: seconds for most, under about a
  minute for the three tutorial checks (`s-tut-1`, `s-tut-auto`, `s-ipad-tut`). The few groups left in `smoke.mjs` (from46, ipadSteppers,
  roomOrder, ppFloors, roomSplit, roomGaps, ownerFixes, and the two error checks below) are small; a check in one runs its whole group.
  A failing check is retried alone, not with its whole layer (smoke and functions).
- **Where a smoke check lives:** search for its id in `test/release/checks/smoke/`. Files are by area (edit, data, panels, view3d, ai-chat,
  ai-import, programme, campus, library, audits, sketchup, tutorial, phone, audit-blockers, audit-ui, audit-ux, credit, keys, move).
  `smoke/_lib.mjs` holds the shared helpers and the stand-in AI servers; files starting with `_` are not check files.
  A check may record several ids (`also:`); asking for any one of them runs the check and reports only the ids asked for.
- **The two console-error checks** `s-desktop-clean` and `p-phone-clean` also count the errors left on the pages of every check moved out of
  the desktop and phone groups (marked `from:`), so asking for one of them alone runs all of those checks too (a few minutes).
- **Order and speed of the smoke layer:** the groups run first, then the folder checks, `SB_SMOKE_PAR` at a time (default 3; keep it at 3
  or lower on a shared machine), slowest first by the last run's `timings.json`. Several pages busy at once make short fixed waits
  less reliable; a check that fails that way passes on its second run, alone, and is listed as flaky. Fix its wait if it keeps turning up.
- **The tutorial checks are sped up:** they shorten only the tutorial's own pause after a finished step (the green tick, 0.9 s; 0.6 s after
  a step it moved on without its check met) to 50 ms, with `tutQuick` in `smoke/_lib.mjs`, and look for the next step every 20 ms.
  What each step does, its check, and when the tutorial moves on are unchanged.
- **Timings:** every layer prints its ten slowest checks; `test/release/out/timings.json` has them all.

## The book landing page

The website (the web build, `deploy/`) opens with the book (`src/landing/`); the single file has no book. A small loader in `index.html`
skips the book when the browser is driven by a test (`navigator.webdriver`), so every other check sees the app as before.
The book's own checks, `smoke/landing.mjs`, serve `deploy/` themselves and turn it back on with a test-only switch:

- `localStorage['storeybook.forceBook'] = '1'`, set before the page loads (`page.addInitScript`), shows the book under a test browser.
  It does nothing for a person: without webdriver the book shows anyway, and it never overrides "Open StoreyBook straight away next time"
  (`storeybook.openStraightAway = '1'`).
- The book is drawn one of three ways. **HTML-in-Canvas** (Chrome): the WebGL scene with the page's elements drawn straight into its textures.
  **Painted textures** (Safari, so every browser on an iPhone or iPad, and Firefox): the same WebGL scene, its textures painted into 2D canvases
  by `src/landing/book-raster.js` and uploaded the ordinary way. **The CSS book**: only for a browser without WebGL 2. `sbLanding.mode` says which.
- `window.__SB_FORCE_RASTER = true` uses the painted textures even where HTML-in-Canvas exists, so Chromium (and the gate on GitHub) checks the
  way an iPhone draws the book (`s-book-raster`, `p-book-raster`, `p-book-framing-painted-*`). In Safari's engine (`SB_ENGINE=webkit`, the
  kit's Safari job on GitHub) every book check takes that way by itself. This container has no WebKit.
- `window.__SB_FORCE_FALLBACK = true` gives the CSS book.
- The rug's two pictures wait for `window.SB_IN`, the promise that the app's main script is in or will not come (`src/landing/wait.js`). That file also
  makes the page's "Getting ready" line and keeps the first press; `smoke/wait.mjs` checks it by holding the script back (`s-wait-*`).
- The book's fonts are served from the web build (`deploy/fonts/`, from `src/landing/fonts/`); `s-book-no-google` fails if the book asks
  anything of Google Fonts.
- `window.__SB_TIER = 'high' | 'low'` fixes the quality tier; `window.__SB_MEASURE = 1` times each frame's drawing (`sbLanding.perf.drawMs`).
- `window.sbLanding` (the book's one global) has `state`, `mode`, `skip()`, `latchRect()`, `bookRect()` (where the book is on screen), `fx` (effects on and off), `perf`, `gone`,
  and in the WebGL book `textures()` and `probe(x, y)` (the scene's colour at a point on the next frame, read back from `probed`).

The book's checks run on the web build, so they need `deploy/`: run them with the build layer (`--only=build,smoke`), or after `node build.js --web --nozip`.

## Settings for a run

| Variable | What it does |
|---|---|
| `SB_SEED=<n>` | replay a chaos run |
| `SB_CHAOS_DEV`, `SB_CHAOS_N`, `SB_CHAOS_FAULTS` | chaos devices (`desktop,ipad,iphone`), actions per device, chance of a fault per action (0.12) |
| `SB_FN=cmd,key,ctx,set` | which parts of the functions layer run |
| `SB_CHECK=<regex>` | run matching checks only (smoke, functions, and matrix slices that support it); `--check=` sets it for the `--only` layers |
| `SB_SMOKE_PAR=<n>` | how many `checks/smoke/` checks run at once, after the groups (default 3) |
| `SB_SUKEYS=1` | open the app with SketchUp keys (`#osp-debug-su`) for any test |
| `SB_NORETRY=1`, `SB_SHOTS=0` | no second run of a failing layer; no failure pictures |

## Notes

- Pictures are taken of the one page in use when a check records its result. When several pages are busy at once no picture is taken
  rather than a wrong one, and a few checks tidy up before recording, so a picture can show the state after the tidy-up.
- Everything runs in Chromium with a software renderer, plus Safari's engine (WebKit) on GitHub. Real touch, Apple Pencil, on-screen
  keyboards and real graphics cards are covered by `DEVICE-CHECKLIST.md`, by hand.
- On GitHub, screenshots are compared with their own baseline (`baseline-ci`, kept in the artifact): fonts there differ from this machine.
