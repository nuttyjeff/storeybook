# The app's logic, one file to a section

StoreyBook ships as a single HTML file. Its logic is kept here as about 70 files so that several people or agents can work at once without overwriting each other (owner's decision, 11 Dec 2026).

**How it is built.** `build.js` joins every `NNN-name.js` in this folder in file-name order, inside one function, and puts the result in the page. Nothing else changes: the dev build and the web build came out byte for byte the same before and after the cut.

**What that means for editing**
- All files share one scope. A name defined in one file is visible in all the others, as it was in the single `app.js`. Order matters only for code that runs as the page loads.
- A file is not a module: no `import`, no `export`. Do not add them.
- The files for a condominium's sales kit (`590-kit-*`, `591-kit-*`, `468-homes-e-change.js`) are a script of their own on the website, so that the app script stays within its budget (27 Dec 2026). They use the app's names as any other file does; the build passes them over (`src/kit-split.js`). The other files may use theirs only through `KITX` (`013-kit-part.js`, `591-kit-z.js`): the web build stops on anything else.
- One piece of work should touch as few files as it can. Say in your brief or pull request which files you own.
- To add a section, add a file whose number puts it where it belongs (numbers go up in tens so there is room). Keep the banner comment on its first line.
- `700-testhook.js` is the test hook (`window.__osp`), removed from the web build. Adding an entry there is the commonest cause of two changes clashing: add yours on its own line at the end of the list.

**Sizes.** The largest are `390-sketchup.js` (106 KB), `400-tutorial.js` (81 KB), `300-detection.js`, `230-tools-pointer.js` and `430-view-3d.js` (about 60 KB each). They are candidates for a second cut along their own sub-headings.

**Re-cutting an old branch.** A branch that still has `app.js` can be cut the same way: `node test/tools/app-split.mjs app.js src/app`. It writes the files and refuses unless, joined, they equal the input exactly.
