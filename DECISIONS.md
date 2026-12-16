# Decisions waiting for the owner

Newest first. Each entry: the question, the options, my recommendation, and what I did meanwhile. The owner answers in the conversation or by editing this file; answered entries move to the bottom.

## Open

- **16 Dec 2026 · Save file format 7 to 8 for mounting?** Conference room stage 1 stores Mount (wall, ceiling) on items. Old plans load unchanged. A new plan opened in an older StoreyBook (the live site until release) warns that the file is newer. Options: (1) keep format 8 (my recommendation: the warning is the honest behaviour, and an old build would otherwise draw wall items on the floor without saying so); (2) stay on 7 and let older builds ignore the mount silently. Meanwhile: (1).
- **16 Dec 2026 · Default mounting heights and sizes of the new AV items?** The coder chose typical product sizes and heights (displays underside 1000 mm, soundbar 850, whiteboards 900, camera 1900, wall speaker 2200; listed in `docs/geometry-schema.md`). They are editable defaults, not rules, and not from a named catalogue. Options: (1) keep as defaults (my recommendation); (2) give me your office standard heights and I replace them. Meanwhile: (1).
- **16 Dec 2026 · Where the new items sit in the library?** AV under IT in a new group "Audio visual"; acoustic wall panels under Architecture (Partition); acoustic raft under Architecture (Acoustic ceiling); whiteboards and lectern under Architecture (Equipment). Options: (1) keep (my recommendation); (2) a new top-level "AV" discipline chip. Meanwhile: (1).
- **16 Dec 2026 · Four changes to existing behaviour that came with mounting?** (a) wall fan coil units now seat on the wall under the Move tool and on paste or Duplicate; (b) a raised item no longer clashes with one wholly beneath it; (c) items 2 m or more above the floor do not block you in Walk; (d) the schedule CSV has a new last column, "Mount". Options: (1) keep all four (my recommendation; (d) matters if anyone feeds the CSV into a spreadsheet with fixed columns: the new column is last, so existing columns do not move); (2) tell me which to undo. Meanwhile: (1). SketchUp difference to know: Move seats wall items on the nearest wall face; SketchUp's Move is free. Alt-drag or an arrow-key axis lock moves freely here.

## Answered

- **16 Dec 2026 · Feedback button on narrower screens?** Owner: "feedback button should be open on all platforms." Done: always in the top bar, on phones beside Save (a tap opens the form), on iPads and laptops with the bar's buttons a little closer; it no longer steps aside into the menu.
- **16 Dec 2026 · The book's quick checks on GitHub?** Longer wait and one retry (owner): on GitHub the book's checks get twice the click wait and time (`SB_BOOK_SLOW=2`), and the book job runs once more if it fails.
- **16 Dec 2026 · Monday API spend?** Owner: "cap API credits to $10". The Monday task stops real AI builds before US$10 and reports the total.
- **16 Dec 2026 · Other nights?** Keep (owner): about 90 minutes, no AI calls.
- **16 Dec 2026 · Fin spacing minimum?** Keep as a drawing rule (owner): the stored value stays as typed.
- **16 Dec 2026 · Basements and the setback?** Inside the setback too (owner): basements are held to the same line as the rest of the building. Check `s-site-ai` covers B1.
- **16 Dec 2026 · Road buffer from ARC-33/34 in the site dialog?** Add as a follow-up (owner): the user picks the road category and the side; the buffer comes from ARC-33/34 only. In BACKLOG.md.
- **16 Dec 2026 · Site plot where it differs from SketchUp?** Keep (owner).
- **16 Dec 2026 · When the AI agents are trained?** Owner: "only train and run the design and layout agents every monday night. my credits reset on tuesday morning, so it doesn't matter if you use all my credits." Done: a Monday task at 21:17 Singapore time runs the design and layout training until about 07:00 Tuesday or until limits stop it; the other nightly runs (not Tuesday) make no AI calls.
- **15 Dec 2026 · Photos from the open web?** Allowed as a fallback (owner): on the server, only when Wikipedia and Commons find nothing; up to 5 pages, up to 4 photos, not stored, each named with its source link.
- **14 Dec 2026 · Where the book's heavy tests run?** Split (owner): the quick book checks stay in the GitHub gate; the heavy interaction checks (orbit, zoom, tassel, open and hand-over, framing, idle, quality, close and relock) run locally before every merge, on one core with painted textures forced, with the result posted on the pull request.
- **13 Dec 2026 · The table lamp: an exact copy of a designer lamp, or an original in its spirit?** I flagged that the reference is a real designer product whose shape may be protected by registered design rights, and recommended an original in the same spirit. Owner: build the exact same lamp. Done that way, with no brand or product name anywhere on the site.
- **13 Dec 2026 · The book's cover?** Cognac tan leather (owner: "the unique colour and texture hits the right spot"), with a shiny brass latch; the drawing debossed, the title in gold, and the credit, version and release date kept subtly on the cover. Table, tassel and light to match the generated blue-leather reference picture.
- **13 Dec 2026 · Which book goes into the new scene?** The blue architect's folio (owner, 13 Dec).
- **12 Dec 2026 · The endpaper grid and the hatches on the book?** Leave them out everywhere, as reviewed.
- **12 Dec 2026 · The book's fonts: Google Fonts or our own site?** Our own site: the four families' Latin woff2 files (about 150 KB, SIL Open Font Licence) in `deploy/fonts/`, cached a year, loaded only when the book shows; nothing is asked of Google.
- **12 Dec 2026 · The book's soft focus on the far table and the brass and lamp glow: keep them?** Keep both as they are.
- **12 Dec 2026 · Should the book landing show on every visit?** Every visit, unless the person ticks "Open StoreyBook straight away next time".
- **12 Dec 2026 · What goes inside the book on the real site?** The real app, loading inside the book; the book must not slow the app's start, and the first page keeps its 128 KB budget.
- **12 Dec 2026 · Which book design?** The architect's folio for the book, with the green version's brass clasp and its table, lamp and background. A combined version is being made.
- **12 Dec 2026 · App script size cap?** Raise it to 1,280 KB (it stood at 1,017 of 1,024).
- **12 Dec 2026 · Daily request limit on preview sites?** 300 quick requests a day per address on preview sites only; the live site stays at 50.
- **12 Dec 2026 · How should the specialists' rules ship?** Separate files, one per discipline, fetched on first use.
- **12 Dec 2026 · Should the ground-floor walkway run on chosen sides only?** "Choices of sides": front, back, left, right in the Floors panel and for the AI. New buildings default to the front; plans saved before the change keep every side.
- **12 Dec 2026 · Which discipline gets the first in-app specialist?** "Do all disciplines": all five specialists are built together (architecture, electrical and security, mechanical, C&S, QS), on preview sites only, each scored before it is offered on the live site.
- **11 Dec 2026 · Tie Opus strictly to reference builds?** Add the guard: the service allows Opus only when the request carries the app's reference-build instructions; otherwise Sonnet.
- **11 Dec 2026 · How long should the AI service keep its cached instructions?** Keep 5 minutes. Revisit when real usage shows how far apart builds come.
- **11 Dec 2026 · Opus for building?** Opus is the default for reference builds (buildings modelled on a real one); everything else stays on Sonnet. About US$0.34 a build against US$0.12.
- **11 Dec 2026 · How should rooms be identified for URA GFA?** Ask the discipline owner. Until the QS owner decides, rooms are left out of GFA by name (void, car park, M&E), and the cost note says which.
- **11 Dec 2026 · Bring the parallel-coding work forward?** Yes: "this seems like the biggest change today, let's go with it." The split of app.js is done first; the single HTML file that ships is unchanged.
- **11 Dec 2026 · Approve the discipline rules?** Approve all 272 read-at-source rules for now, with the option to change later; make the documentation legible for a discipline owner to read and edit.
- **11 Dec 2026 · Area for cost?** Relabel the current measure as construction floor area and add a true URA GFA basis (mid-wall, URA's exclusions). No GST line.
- **11 Dec 2026 · Opus for building?** Turn on prompt caching first, re-measure both models, then decide. Opus stays on preview sites only.
- **11 Dec 2026 · Add Opus for building in the app?** Measure cost per build first, then decide. Opus stays on preview sites only meanwhile.
- **11 Dec 2026 · Which model builds in the app?** Score first, then decide: add Opus on the preview only, run the suite on Sonnet and on Opus, bring the score difference and the cost per build.
- **11 Dec 2026 · Reference photos in the repository?** Yes, with attribution (`test/tools/refs/photos/ATTRIBUTION.md`).
- **11 Dec 2026 · What counts as close enough?** A street-view match: massing, proportions, cladding, colour, window pattern, roof; signage, ornament and custom features excluded. Target: judged score 80 or more.
- **11 Dec 2026 · Photo lookup in the browser or on the server?** Keep it in the user's browser.
- **11 Dec 2026 · Documents for the discipline specialists?** Draft all five disciplines in parallel from cited public sources, for the owner's approval; the owner's own documents replace or correct the drafts as they arrive.

- **11 Dec 2026 · Photo lookup on by default?** Yes.
- **11 Dec 2026 · Discipline agents write code?** No: specs, library data and review. Implementers code.
- **11 Dec 2026 · Merge to main without asking?** Yes, on a green gate. Release stays with the owner.
- **11 Dec 2026 · Decisions while the owner is away?** Queue and carry on. Extended the same day: also when the owner is present.
- **11 Dec 2026 · Unattended cadence?** Nightly.
