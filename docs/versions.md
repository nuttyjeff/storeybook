# Versions of a plan

The code: `src/app/692-versions.js` (making, keeping, drawing one in the place of the plan) and `src/app/693-versions-view.js` (the timeline, the part `vers`, fetched when it is first opened).

## What a version is

The whole plan at a moment: a number (v1, v2, ...), date and time, who made it, a line on what changed, and a small picture of the floor that was open.

| Made | By | The line |
|---|---|---|
| after a change by an AI (it goes in at once; with "Ask me before AI changes" on, after Accept) | the linked AI by its name, "StoreyBook AI", or "StoreyBook" for its own planner | what was asked, or the AI's own note, and the counts |
| of the plan just before that change, if it is not kept yet | You | "Before the change by ..." |
| of a person's own work, every 10 minutes if something changed (`VER_EVERY`) | You | counts, worked out when the timeline is open |
| 2.5 seconds after a plan is opened, if it is not as it was kept last | You | "As it was opened" |
| before and after going back | You | "Before going back to ...", "Went back to ..." |

The same plan is never kept twice in a row. Nothing is made while the person is in the middle of drawing.

The number under the plan's name (`verKnown`) is the version the plan on screen is. On a computer screen narrower than 1,536 px its time shows only under the pointer and in the timeline, so that the line on saving is read whole; an empty new plan shows nothing there yet. After an Undo or a Redo it is looked up again a moment later: when the plan is as an older version, that number shows, and nothing new is kept. "edited" stands beside it only when the plan is as no version.

## Where they are

In this browser only: IndexedDB, database `storeybook-versions`, stores `meta`, `data` and `pic`, all under `[plan id, number]`. They are not in the plan, its file or the autosave. The number is given inside one transaction, so two windows on one plan never give the same one; a `BroadcastChannel` tells the other window.

A version leaves out what is a record beside the plan (snapshots, issued revisions, the talk with the assistant), the padlock, the plan's name, and the picture under the drawing, which is taken from the plan as it is now.
The text is packed with gzip (`CompressionStream`), off the main thread. A browser without it uses `012-store-pack.js`.

**Limits.** 120 automatic versions and 40 MB for one plan; 200 MB, or a quarter of what the browser allows, for all. When there are too many, a person's own work older than the last 30 versions goes first, oldest first, then the rest, oldest first. One with a name is never cleared, nor the newest one. When the storage is full the oldest automatic ones of all plans make room; if that is not enough the person is told once, and the line by the plan's name says "Versions not kept". My plans comes first: if a plan cannot be written, versions make room for it.

Deleting a plan in My plans deletes its versions. "Clear this browser's data" deletes them all.

## The timeline

Opened by **Versions** in the menu, by Search, by More on a phone, or by the number and time under the plan's name (`#ver-now`). It is a strip below the drawing (`#ver-bar`, the last row of `.app`), oldest on the left, newest on the right. Snapshots, which are in the plan, stand in it by their time. It opens at the version the plan is, which after an Undo is an older one: what was undone stands to its right and can be gone forward to. If the plan is as no version, the last card is "Now". Opened on the roof, it leaves the person on the roof when it closes.

The version in the middle is on the drawing, in 2D and in 3D. The plan itself is never touched: `verShown(fn)` puts the version in the place of `S` while something is drawn and puts the plan back before anything else runs. Panels, warnings, saving and Undo do nothing meanwhile. The drawing is behind a pane of glass (`#ver-glass`) that pans, zooms and orbits, and everything else is `inert`. If the plan changes meanwhile (another window), the timeline closes and says so.

- **Go back to this version**: `planBackTo` (320), one Undo step. The plan as it was is kept first, unless it is a version already, and the version becomes the newest.
- **What changed**: against the version before it on the strip, with the marks and counts of Snapshots & compare.
- **Open as a copy**: a plan of its own in a new tab.
- **Name it**: an empty name takes it off. A snapshot is renamed in the plan.

On a site with several buildings the versions are of the plan that is open. The other buildings are shown as they are now.

## An AI's change goes in at once

`694-ai-keeps.js`: every road of an AI ends in `aiShow`, and the preview it puts up is accepted by the app itself in the same turn of the page. So one change is one Undo step and one version. It waits while the person draws or types (`aiHands`). The bar `#ai-did` says what was done and what was removed. The switch **Ask me before AI changes** (`P.aiAsk`, off at first) brings Accept back.

Ctrl+Z and Ctrl+Y with the cursor in the assistant's box (or the one of a pin) mean the plan's when the app has emptied the box. With words in it, or when the person emptied it, they are the box's own.

Two windows on one plan: a change comes over to the other window, and does not come back as a step of its own (`syncEq`, 690).

`694-ai-words-back.js`: "undo that", "back to version 4" and "the version before the cafe", typed to the assistant, are done in the app with no request to an AI. A linked AI has `undo_last` (606), `versions` and `back_to`.
