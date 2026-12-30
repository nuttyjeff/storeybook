# The app in parts

*Written on 27 Dec 2026, for whoever adds code to the app or joins branches.*

On the website the app is one main script, which starts the page, and a few **parts**: scripts of their own that come a moment later. The main script is about 3,740 KB. In the single file, and in the checks in node, everything is in one piece as it always was.

**The limits** (owner, 29 Dec 2026; `DECISIONS.md`, SZ1). The build layer stops above any of them (row b7):

| What | At most |
|---|---|
| main script and all parts together | 10,240 KB |
| main script | 3,930 KB |
| any one part | 1,000 KB |

The main script's limit goes down as parts are split off; the aim is 2,000 KB. When the main script is too big, do not raise the limit: move something into a part, as below.

You write code as before: files in `src/app`, all in one scope. `build.js --web` does the sorting. Most of the time you need to do nothing.

| Part | What is in it | Comes when |
|---|---|---|
| `plan` | the planner: every command that draws (`aiRun`), floors and services laid out, the fixes of the review, the options, the whole building | the first request to draw something; it is the first to come by itself |
| `three` | everything that builds and draws the 3D scene | 3D, Building, Walk, a camera's view, the drawing sheets |
| `draw` | drawing sheets, design report, PDF, DXF, IFC | Drawing sheets, a DXF or IFC export |
| `link` | the tools and texts for a linked AI | the first request of a linked AI |
| `help` | the user guide, the tutorial's chapters, the example | one of these is opened |
| `imp` | the reader for drawings and photos given to the assistant, and the tracing of walls from a floor plan under the page | a request with a file, or that names a building; **Detect** in Underlay |
| `vers` | the timeline of versions | it is opened |
| `prog` | the programme of requirements | it is opened, or an Excel form is read |
| `map` | the map, the site plan, a first building on the plot | one of these is opened |
| `kit` | a condominium from its sales kit | the kit page, or words about homes |

Those nobody asked for come by themselves, one after another, from 2.5 seconds after the page is up (not when the browser is set to save data).

## How the build sorts

The table is **`src/parts.js`**.

1. A part has **doors**: the few names of it that the rest of the app may use.
2. What the main script needs, directly or through other functions, stays in the main script.
3. A function, or a plain table, that **only one part uses goes with that part by itself**. If the main script starts to use it, it comes back by itself. There is no list to keep.
4. A statement that wraps a function (`{const f=build3D;build3D=function(){...f()...}}`) goes where that function is.
5. The same under a flag of the app (`if(AIC_ON){const base=aicRead;aicRead=function(){...}}`): it goes where that function is. Several blocks under one flag are read one by one, as long as none of them is a bare `const`, `let` or `function` directly under the flag.
6. A statement that does something at once (a listener, a style sheet, `feature({...})`) stays in the main script, unless its file is under `files`, `roots` or `joins`.

So: a new 3D model, a new drawing sheet, a new tool for a linked AI needs no change in the table.

## A door, before its part is there

| Kind | What happens | For |
|---|---|---|
| `ask` | a short word on the screen, then it goes on. If it fails: a message with **Try again** | something a person pressed |
| `wait` | a promise, refused when the part cannot be fetched | work that waits anyway |
| `quiet` | nothing | what only matters once the part is there, such as `build3D` |
| `after` | an error | code that has waited: `partRun('draw',()=>...)`, or `await partGet('draw')` |

Pressed twice while its part comes, an `ask` door opens once.

An `ask` or `wait` door gives its answer later, so do not use what it returns at once. If you need the answer, put the whole of it in `partRun('part',()=>{...})`: that runs at once when the part is there. `partHere('part')` says whether it is.

Two `ask` doors after one another, or a door and then something that counts on it, need the same: one `partRun` round the whole. Otherwise Try again brings only the last of them back.

Code that goes on by itself and has its own answer when the part cannot be fetched uses `await partWait('part')`: true or false, with the short word on the screen while it takes long.

## Adding code

- **A new window that opens on a press:** in `src/parts.js` give the function that opens it to a part as an `ask` door. All that only it uses follows.
- **A new part:** a line in `src/parts.js` with `say` (what a person reads) and its doors. The build, the page, the cache headers and the checks take it from there. The order in the table is the order of loading.
- **Sales kit files** (`590-kit-*`, `591-kit-*`, `468-homes-e-change`) are under `files`: every name in them is the part's own. The app goes through `KITX` (`013-kit-part.js`, `591-kit-z.js`).
- **`roots` with care:** a file under `roots` loses its listeners and styles until the part comes. `360-user-guide.js` also wires Save and Undo, so it may never be one.

## The planner's part

Rooms, walls and furniture drawn by hand, Undo, the review and the panels need none of it. Whatever draws by itself goes through `aiRun`, and `aiRun` is an `after` door: it gives its result at once, so nothing can wait inside it. The waiting is done where a person starts something:

- A press that does nothing else in the app is an `ask` door (`cfGo`, `optGo`, `wholeStart`, `drvFix` and others).
- `aiSend`, `ivGo`, `aiDesignTurn`, `aiPasteApply` and `pinAsk` are wrapped by files of the main script, so they stay there and wait in `612-planner-late.js`: `partLate('plan',f)`. Pressed twice while the part comes, the thing is done once.
- `link`, `imp`, `prog` and `map` (and `kit` through `link`) need it, so their own code uses `aiRun` freely. `help` does not: a guide opens without the planner.

A new button that calls `aiRun` in the main script: make its function an `ask` door, or put `partRun('plan',()=>{...})` round it. Without that it works on every computer where the part has come, which is nearly always, and throws in the first seconds of a page. `node test/tools/parts-ways.mjs plan` reads every way off the code and names those that do not wait; the check `ways` in `parts-app.mjs` stops on one.

## What the build says

**A name inside a part is used outside it.** The build stops:

    the app uses names that are inside a part of it, which is a script of its own and may not be there yet:
      kitMake (590-kit-c-draw.js, the part "kit") is used in 600-command-search.js (cmdkBuild)

Make it a door, or go through `KITX` for the kit, or put the function in a file that is not under `files`.

**`one statement gives a new value to ... and to ...`** One wrapping block changes a function of a part and one of the main script. Make it two statements.

**`the part "x" uses names of a part it does not wait for`** Add that part to its `needs`, or make the name a door.

**`has a door "x", and nothing in the app is called that`** The function was renamed or removed: put `src/parts.js` right.

**The main script grew.** The build prints the size of every part. To see who keeps something in the main script:

    node build.js --web --nozip --why=shList

It answers with the chain, for example `shModel <- wholeSheets <- wholeCardOpen <- statement (481-whole-c-card.js)`. A door at the right place in that chain moves the rest out.

## Joining branches

Take both sides in `src/app` as usual; the sorting is done again at each build. Then run the web build and look at the sizes. `src/kit-split.js` is gone: `src/parts-split.js` and `src/parts-lex.js` do its work for every part. `VEND.kit` is gone too; `kitPart()`, `kitOpen()` and `KITX` are as they were.

Two places were cut in two and may conflict. In both, take the other branch's words and keep the cut:

- `585-ai-connector-team.js`: the wrappers of `aicCheck`, `aicRead` and `aicGuide` stand at the end of the file, outside `if(AIC_ON){...}`, each a statement of its own.
- `584-ai-connector-brief.js`: the wrapper of `aicTop` (the card a person sees) is apart from those of `aicDesign`, `aicRead` and `aicCheck` (the tools).

Put back together they still work, but some 200 KB of tools then stay in the main script.

## Checks

- `node test/tools/parts-app.mjs`: the parts missing, late, in another order, unfetchable, and an old page after a new version.
- `SB_PARTS=1 node test/tools/<name>.mjs`: any check of the app in node, on the app in its parts.
- `node build.js --hooks`: the website's cut with `window.__osp` in it, in `<outputs>/hooks`. `SB_HOOKS=1` before the runner runs the smoke checks on it.
- The build layer and the served site (`test/release/checks/build.mjs`, `deploy.mjs`) are in every gate.

## When a page is older than the site

When a part does not come, or a page of the site comes in its place, the app asks once more at once, past what the browser keeps. If parts were missed because the line was gone, they come when it is back.

The site keeps only the newest files. A page that was open before a new version asks for a part that is gone. It then reads `version.json`, sees another main script named there, and says: *StoreyBook has a new version, and this page is still the old one*, with **Reload**. The plan is written to the browser as the page goes.

## Before the main script is there

`src/landing/wait.js` and `wait.css` go into index.html on the website only. After 0.6 s a thin line says "Getting ready"; the first press on a button named in its list is kept and done when the script is in. Add to that list only buttons that open or choose something, never one that saves, sends, deletes, undoes or accepts, and none that the app takes away as it starts. The last line of the main script (`window.SB_PART=…`) is how it knows that the script really came. index.html has little room left (limit 128 KB).
