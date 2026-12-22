# Loading the AI code only when the AI is used: design and measured saving

Status: design only (22 Dec 2026). Nothing in the build has changed. It was stopped here on purpose: nine other people were changing or adding AI files at the
same time, and this moves every one of them.

## What it would save

Measured by minifying the app with and without the AI files (458, 490 to 590), 22 Dec 2026:

| | Minified | As sent (Brotli) |
|---|---|---|
| App script today | 1,342 KB | 392 KB |
| Without the AI files | 1,142 KB | 335 KB |
| Saving on a first visit | 199 KB (15%) | 57 KB (15%) |

The share grows with every specialist added. It is a first-visit and phone start-up saving: later visits read the script from the browser's store. The largest
single part is the drawing import (570, 53 KB minified), which most people never open.

## What stands in the way

The app's files are joined into one function, so a file uses another's names directly. The AI files use 183 names of the rest of the app and write to several
(the plan, the selection, the undo list, roof mode). The rest of the app uses 31 names from the AI files, and some of them on every edit: autosave and Undo ask
whether an AI preview is showing (`AI.pending`). The AI files also wire up buttons as they load.

## How to do it

1. **The rule.** A file is loaded late if its first line is `/* @late ai */`. `build.js` puts those files, in name order, in a second script. A new file needs only
   that line. Several names are possible later (`@late import`).
2. **The switch.** `SB_LATE=1` turns it on for the web build. Off, and always for the single file, the build is joined exactly as today, so the single file and
   offline use do not change.
3. **Names.** `build.js` lists every top-level name in each half. In the late script a core name `S` is written `__c.S`; the core hands over an object `__c` with a
   getter and a setter for each name used. The minifier's `define` option does the rewriting and respects local variables of the same name; it was tried on a
   sample that reads, writes and shadows a name, and the output was right. No `eval`, so the site's content policy stands.
4. **What stays in the first script.** `490-ai-core.js` (the AI's state and settings, 15 KB), the bubble that opens the panel, and stand-ins for the other names
   the core uses. A stand-in for something a person starts (open the panel, send, import a drawing) loads the late script and then calls the real one. A
   stand-in for something asked on every edit answers "nothing showing" until it has loaded. The build stops if the core uses a late name with no stand-in.
5. **Loading.** First press on the bubble, an AI shortcut, or a reload with an AI conversation or preview open. A failed load says "The AI could not be loaded.
   Check the connection and try again" and can be tried again. After the page has been idle for some seconds the script is fetched ahead, so the first press is
   not slow and a page left open keeps working offline.
6. **Checks.** Every AI check runs on the development build in both settings; one on the web build that the late script is not fetched at start, is fetched once on
   the first press, that the panel opens, and that a blocked fetch gives the message; the first script's size gets a limit.

## Order and risk

Do it when the AI files are quiet, in three steps: the rule and the name list with everything still in one script; the stand-ins; then the second script. The main
risk is a name used only in a rare path, which the build catches because it lists names from the source and not from a run.
A smaller first step with about a quarter of the saving and much less risk: only the drawing import (570), which is entered from two places.
