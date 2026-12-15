# AI building agent: improvement log

Each cycle changes the AI's instructions (or its commands) once, rebuilds the reference buildings with the real AI on the branch preview, and keeps the change only when the mean moves beyond noise and no building falls more than 5 points unexplained. Scores are from `test/tools/ref-suite.mjs` (overall = 40% measured + 60% judged; judged = a Sonnet judge comparing two Building-view shots with the Commons photos on a fixed six-point rubric). Builds use Opus (`REF_MODEL=claude-opus-5-5`). Same-model noise is about 4 to 6 points a building; only means over the set count.

The measured half sits at 99 to 100 on every building, so it no longer tells builds apart: every movement below is in the judged half.

## 15 Dec 2026 (SGT)

Preview: https://claude-clever-curie-5kb34m.storeybook.pages.dev, branch `claude/clever-curie-5kb34m`.

| Run | Code on the preview | GMC | Hill St | OCBC | PPC | Shophouse | Seagram | Capital | Trellick | Mean of first 5 | Mean of 6 (with Seagram) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| b0, 15:19 | main 511678f (render fix landed part-way through) | 74 | 77 | 77 | 76 | 70 | | | | 74.8 | |
| b1, 15:50 | 977e284 (facade render fixes) | 70 | 72 | 78 | 80 | 70 | 76 | | | 74.0 | 74.3 |
| c1, 16:30 | + rules A and B | 70 | 76 | 68 | 76 | 70 | 74 | | | 72.0 | 72.3 |
| c2, 17:40 | + rules A only | 70 | 74 | 80 | 74 | 74 | 74 | 74 | 68 | 74.4 | 74.3 |

Judged half, mean of the first 5: b0 59, b1 57, c1 54, c2 57.

**Rules A (kept).** From the owner's CMPB build (15 Dec): storeys and height kept together, with the usual floor-to-floor by use when only one is known (flats 3.0 m, HDB 2.8 m, offices 4.0 m, civic 3.8 m, and how the building command sets it); a published count of fins, bays or windows sets their spacing (face length divided by the count, arithmetic in the reply); materials StoreyBook cannot draw (patterned or woven brick, relief, crests) take the nearest kind and the substitution is named; and with no photos the look-again round checks the build against the facts found instead of sending nothing. Effect on the photo set: none beyond noise (74.3 against 74.3), as expected, since these builds all have photos and few published counts. Kept because the owner asked for it and it costs nothing on the scored set. CMPB itself cannot be scored until the owner sends photos.

**Rules B (taken back).** Projecting porticos, corner bays, pylons and cores drawn as rooms of their own, slab depth 12 to 20 m, and window sizes read from the picture. c1 against b1: mean 72.3 against 74.3; Hill Street +4 (the building it aimed at), OCBC -10 (the model stood its office blocks 900 mm proud and clad them in metal bands, and the judge lost the concrete frame). Not an improvement, so removed in c2.

**Rules C (testing).** The look-again round marks its own build 0 to 5 on the judge's six points (massing, proportions, cladding, colour, windows, roof or top), says the marks, and fixes every mark under 4 with the commands it has. Reason: across 17 judged builds the roof (2.5 of 5) and cladding (2.6) marks are the lowest, and the round often answered "as close as StoreyBook's blocks allow" while a crown band or pylons it could draw were missing (PPC, c1).

**Reference set.** Added Seagram Building (glass curtain wall tower, New York; 2 photos), Trellick Tower (brutalist slab and detached service tower, London; 2 photos), and 2 photos for Capital Tower (glass tower, Singapore), which had none. Judged buildings: 5 to 8. All photos from Wikimedia Commons, credited in `test/tools/refs/photos/ATTRIBUTION.md`; facts from the cited Wikipedia articles. Wikimedia's API rate-limited this session's network for long stretches, so fewer were added than planned (Lever House, Pinnacle@Duxton, an HDB slab and Kampung Admiralty are next).

**Cost.** About US$0.30 an Opus build plus a few cents to judge.
