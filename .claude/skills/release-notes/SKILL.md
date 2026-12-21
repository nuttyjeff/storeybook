---
name: release-notes
description: Make or update the StoreyBook release book, the infographic release notes kept for every release since 4.6.0 (A4 pages, PDF). Use whenever a new version goes live, or Jeff asks for release notes, the release book, an infographic of what changed, or the release notes PDF.
---

# StoreyBook release book

The owner's format (21 Dec 2026). One book, kept and grown at every release. Never start a new book: update the same one.

- **Master:** the Design canvas "StoreyBook release book", https://claude.ai/artifact/C37rTsShkENMgM5TSggaFP. Read it first (`project/canvas.json` and every page) and edit in place: the owner may have edited pages by hand, and those edits stay.
- **Copy in the repository:** `docs/release-book/` holds the page sources as of the last release. Use it to rebuild the canvas only if the master is gone. Refresh it from the master after each release.
- **PDF:** `node test/tools/release-book-pdf.cjs <folder holding canvas.json and the pages> "<out>.pdf"`. It prints every page in `order` at A4 (794 x 1123 px), writes a PNG of each page beside the PDF, and warns if a page runs past A4. Look at each PNG before sending.

## The pages, in this order

1. **Timeline** (`Main.dc.html`). The owner likes this page: keep its look. Title "StoreyBook so far", "Live now: <version, date>". Two bar charts: feature checks run before every merge, and the app's own code size, one bar per release with the newest in the accent colour. Then a vertical timeline from 4.6.0, oldest at the top, one entry per release: version, date, a headline and a two-line summary. The live release's card is navy. A dashed "Where it is heading" box at the foot. Add the new release at the bottom. When it no longer fits, shorten the oldest summaries to one line; never drop a release.
2. **Latest release, in detail** (`Page2.dc.html`). One full A4 page, in the style of the 5.0.0 release notes PDF the owner supplied:
   - A navy cover card (#1E3354): the app icon, "RELEASE NOTES · CHANGES SINCE <previous version>", "StoreyBook <version>", an edition name ("The services edition"), a two-line summary, and four stat tiles of real counts.
   - Sections, each headed by a green NEW pill (or CHANGED) and a heading, holding icon cards: a small soft-blue icon square, a bold title and two or three lines of plain text. Use 2 columns for the main feature and 3 columns for smaller ones.
   - One tinted band (green, #E3F2EE) for the feature that matters most, with numbered chips.
   - An outlined box at the foot: an orange FIXED pill with a ticked list of bugs fixed (security first), beside "Good to know before you update".
   - The footer reads "StoreyBook <version> · Release notes · Designed by Jeff Ying, BI".
   - No diagrams that need explaining. The owner removed a services cross-section as confusing.
3. **Earlier releases, summarised** (`Page3.dc.html`, then more pages as needed). Newest first, one card per release: a coloured block with the version, date and pull requests, then a headline and up to five bullets. At a new release, the version that was on page 2 is cut down to a card at the top of this page. When the page is full, continue on a new page; add it to `boards` and `order` in `canvas.json`.

## At each release

1. Work out what changed from the commits and pull requests between the previous release and this one (`git log` on `release`), never from memory. Interim updates without a version number are labelled `<major>.<minor>.x` (for example 5.0.x).
2. Every count on the page must come from the build or the tests: the feature-check count from the smoke layer's total, code size from `src/app/*.js`, pull request numbers from GitHub. Never invent a number. If a figure is not known, leave it out.
3. Update the pages in the order above, then do a fit pass: add up the heights against 1123 px, or run the PDF script and read its warning and PNGs.
4. Make the PDF, show the owner the link and the PDF, and send it only to the addresses the owner names.
5. Copy the updated page sources into `docs/release-book/` and commit them with the release.

## Writing

- Plain words, short lines, what a user sees and does. No buzzwords, no em dashes, no emojis.
- Name things the way the app names them (Tags, Push/Pull, Checks, Details).
- Building-code references appear only as the app's approved rule ids or the published source (ARC-51, PUB 1:20 to 1:60).
