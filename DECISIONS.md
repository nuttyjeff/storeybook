# Decisions waiting for the owner

Newest first. Each entry: the question, the options, my recommendation, and what I did meanwhile. The owner answers in the conversation or by editing this file; answered entries move to the bottom.

## Open

- **15 Dec 2026 · Fins drawn no closer than they can read as fins?** The owner's AI build of the CMPB building asked for fins 600 mm apart, 300 mm wide and 900 mm deep, and the long side read as a plain white wall. Fins are now drawn at least 3 fin widths apart, and at least the fin depth plus width less a fifth (so 600/300/900 draws at 1,020 mm; the default 1,500/420/1,200 is unchanged). The Fin spacing slider still offers 600 mm and keeps the value stored. Options: (a) keep the minimum as a drawing rule (recommended: it can only stop a white-wall result); (b) raise the slider's own minimum to match, so the panel never shows a spacing that is not drawn; (c) remove the minimum and trust the setting. Meanwhile: (a), and the AI is told to keep spacing at least 3 widths and more than the depth.
- **15 Dec 2026 · Site plot: may basements sit in the setback?** The new check keeps every room inside the site boundary and, when a setback is typed, inside the setback. For basements I check the boundary only, because whether a basement may extend into a setback is a site rule, and no approved rule in `docs/rules/` says. Options: (a) basements inside the boundary only (what I built); (b) basements inside the setback too; (c) a tick box per site. Recommendation: (a) until a discipline owner adds a cited rule. Meanwhile: (a), one line in `src/app/530-ai-checks.js` to change.
- **15 Dec 2026 · Site plot: offer the road buffer from ARC-33 as a choice?** The setback is only ever typed by the user; the AI says "setback not set" rather than choosing one. ARC-33 (commercial road buffer by road category) and ARC-34 (multi-storey car park) are approved rules, so the site dialog could offer "road category 1 to 5" and fill in the buffer for the side the user marks as the road. Options: (a) typed only (what I built); (b) add the road-category pick per side, from ARC-33/34 only. Recommendation: (b) as a follow-up, the user still choosing the category and the side. Meanwhile: (a).
- **15 Dec 2026 · Site plot: where it differs from SketchUp.** SketchUp has no site boundary object and no outline finder, so this has no SketchUp twin. What follows SketchUp: the scale is set like the Tape Measure (click two points, type the real length, as SketchUp's "resize the model"), corners are dragged like vertices with Move, the boundary is a selectable, editable object on its layer (tag), x red and y green are unchanged. What differs: the outline, scale, north and setback are confirmed in one dialog over the picture, not in the Measurements box, because the picture is not in the model yet; north is a typed angle in that dialog (SketchUp's Solar North is a separate tool). Recommendation: keep. Meanwhile: built this way.
- **15 Dec 2026 · Photos of a building from the open web: on the AI service, and as reference input to the model?** On 11 Dec you chose to keep the photo lookup in the user's browser. Wikipedia and Commons still are looked up there, but a browser cannot read other sites' pages (they do not allow it), so the open-web lookup you asked for today has to run on the AI service: one Haiku web search (about US$0.02 a lookup, counted as one AI request), then the service reads up to five pages about the building and passes up to four photos to the model for that one request. Nothing is stored or published; the user sees a small thumbnail and a link to the page in their own chat. Pages are read with a StoreyBook User-Agent and robots.txt is obeyed; stock photo libraries, social sites and Wikipedia are never read.
  Options: (a) as built: the web lookup runs on the service, only when Wikipedia and Commons found nothing; (b) the same, but only from official, architect and award sites (fewer photos); (c) no open-web lookup: ask the user to attach photos.
  Recommendation: (a). Meanwhile: built as (a) on branch `web-photos`; the settings switch that turns photo lookup off turns this off too.

## Answered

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
