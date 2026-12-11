# Decisions waiting for the owner

Newest first. Each entry: the question, the options, my recommendation, and what I did meanwhile. The owner answers in the conversation or by editing this file; answered entries move to the bottom.

## Open

- **11 Dec 2026 · Opus for building, now with cost.** Measured on five photo-judged buildings, list prices of 3 Nov 2026, web searches not priced. Sonnet: about US$0.16 a build (five runs, judged mean 48). Opus: about US$0.39 a build (three runs, judged mean about 56). So Opus costs about 2.4 times as much for a lead of 6 to 8 points, just above the 6-point noise. Neither reaches the bar of 80. No request used prompt caching (cache reads were zero on all 30 requests), so both figures can probably come down. Options: (a) offer Opus as a choice for reference builds on the live site, Sonnet the default; (b) Opus the default for reference builds; (c) stay on Sonnet; (d) turn on prompt caching first, re-measure, then decide. Recommendation: (d), then (a). Meanwhile: Opus stays on preview sites only.
- **11 Dec 2026 · Approve the discipline rules?** `docs/rules/` holds 272 rules read at source (148 confirmed, 48 corrected, 76 new) and 18 that could not be read (paid standards, or cost publishers out of reach). Options: (a) approve the read-at-source rules discipline by discipline as you review them; (b) approve them all for use with each rule's citation shown to the user; (c) hold everything until your own documents arrive. Recommendation: (a), starting with architecture and C&S, which have the most confirmed rules. Meanwhile: nothing is used by the app.
- **11 Dec 2026 · How should the app measure and label area for cost?** Confirmed at source: the app's "External" area is construction floor area but is labelled GFA; URA has measured GFA to the middle of the wall since 1 Jun 2023 (circular DC22-09) and the app has no such basis, nor URA's exclusions; there are no GST, preliminaries or fees lines. Options: (a) relabel the current measure as construction floor area and add a true URA GFA basis with its exclusions, plus GST and fees lines; (b) relabel only; (c) leave as is. Recommendation: (a). Meanwhile: nothing changed. **Owner, 11 Dec: no GST line is needed.** Still open: relabel only, or relabel and add a true URA GFA basis.

## Answered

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
