# AI building agent: improvement log

Each cycle changes the AI's instructions (or its commands) once, rebuilds the reference buildings with the real AI on the branch preview, and keeps the change only when the mean moves beyond noise and no building falls more than 5 points unexplained. Scores are from `test/tools/ref-suite.mjs` (overall = 40% measured + 60% judged; judged = a Sonnet judge comparing two Building-view shots with the Commons photos on a fixed six-point rubric). Builds use Opus (`REF_MODEL=claude-opus-5-5`). Same-model noise is about 4 to 6 points a building; only means over the set count.

The measured half sits at 99 to 100 on every building, so it no longer tells builds apart: every movement below is in the judged half.

## 15 Dec 2026 (SGT)

Preview: https://claude-clever-curie-5kb34m.storeybook.pages.dev, branch `claude/clever-curie-5kb34m`.

| Run | Code on the preview | GMC | Hill St | OCBC | PPC | Shophouse | Seagram | Capital | Trellick | Mean of first 5 | Mean of 6 (with Seagram) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| b0, 15:33 | main 511678f (render fix landed part-way through) | 74 | 77 | 77 | 76 | 70 | | | | 74.8 | |
| b1, 15:48 | 977e284 (facade render fixes) | 70 | 72 | 78 | 80 | 70 | 76 | | | 74.0 | 74.3 |
| c1, 16:19 | + rules A and B | 70 | 76 | 68 | 76 | 70 | 74 | | | 72.0 | 72.3 |
| c2, 16:43 | + rules A only | 70 | 74 | 80 | 74 | 74 | 74 | 74 | 68 | 74.4 | 74.3 |
| c3, 17:05 to 17:30 | + rules C (site plot and web photos landed part-way) | 70 | 83, 74 on a repeat | 80 | 74 | 70 (repeat; first lost to the site question) | 78 | 74 | 68 | 75.3 (Hill St averaged) | 75.1 |

Judged half, mean of the first 5: b0 59, b1 57, c1 54, c2 57, c3 59 (Hill St averaged).

Over all 8 buildings: c2 73.5, c3 74.1. New in c3b: Pinnacle@Duxton 72 (judged 53: the seven towers read as parallel slabs without the two sky-garden decks); the site-office case 100 measured.

**Rules A (kept).** From the owner's CMPB build (15 Dec): storeys and height kept together, with the usual floor-to-floor by use when only one is known (flats 3.0 m, HDB 2.8 m, offices 4.0 m, civic 3.8 m, and how the building command sets it); a published count of fins, bays or windows sets their spacing (face length divided by the count, arithmetic in the reply); materials StoreyBook cannot draw (patterned or woven brick, relief, crests) take the nearest kind and the substitution is named; and with no photos the look-again round checks the build against the facts found instead of sending nothing. Effect on the photo set: none beyond noise (74.3 against 74.3), as expected, since these builds all have photos and few published counts. Kept because the owner asked for it and it costs nothing on the scored set. CMPB itself cannot be scored until the owner sends photos.

**Rules B (taken back).** Projecting porticos, corner bays, pylons and cores drawn as rooms of their own, slab depth 12 to 20 m, and window sizes read from the picture. c1 against b1: mean 72.3 against 74.3; Hill Street +4 (the building it aimed at), OCBC -10 (the model stood its office blocks 900 mm proud and clad them in metal bands, and the judge lost the concrete frame). Not an improvement, so removed in c2.

**Rules C (taken back).** The look-again round marks its own build 0 to 5 on the judge's six points (massing, proportions, cladding, colour, windows, roof or top), says the marks, and fixes every mark under 4 with the commands it has. Reason: across 17 judged builds the roof (2.5 of 5) and cladding (2.6) marks are the lowest, and the round often answered "as close as StoreyBook's blocks allow" while a crown band or pylons it could draw were missing (PPC, c1). Result: +0.6 over 8 buildings (73.5 to 74.1); Old Hill Street scored 83 and then 74 on a repeat, Seagram +4, nothing fell. Inside the noise, so removed; the marks also showed up in the user's reply, which needs the owner's say before it stays.

**Reference set.** Added Seagram Building (glass curtain wall tower, New York; 2 photos), Trellick Tower (brutalist slab and detached service tower, London; 2 photos), Pinnacle@Duxton (HDB tower cluster with sky-garden decks, Singapore; 2 photos), and 2 photos for Capital Tower (glass tower, Singapore), which had none. Judged buildings: 5 to 9. All photos from Wikimedia Commons, credited in `test/tools/refs/photos/ATTRIBUTION.md`; facts from the cited Wikipedia articles. Wikimedia's API rate-limited this session's network for long stretches, so fewer were added than planned (Lever House, an HDB slab, Kampung Admiralty and NTU Gaia are next).

**The owner's CMPB sentence** ("Build an identical building to the new CMPB building in Singapore", 17:20, no photos, Opus, 104 s, US$0.45): 7 storeys at 5.0 m + 6 x 4.5 m = 32 m, matching the 32 m fins it found (the owner's earlier build had 8 storeys at 4 m); the brick State Crest named as drawn as a terracotta precast wall; the look-again round checked area, height and cladding against the web facts. It did not find the fin count this time, so fin spacing was still an estimate (4.5 m). No photos were looked up at all: `aiRefName` returns nothing for "an identical building to the ...", so neither Wikipedia/Commons nor the new web-photo fallback ran. "Make me a model of Trellick Tower" returns nothing too.

**Harness.** `test/tools/ref-ai.mjs` now answers "No" when a reference photo is asked about as a site plan: since the site-plot feature, the shophouse street photo (a painted front with a closed outline) raises "Is this a site plan?" on attach, which blocked Send and lost the build in c3.

**Cost.** About US$0.30 an Opus build plus a few cents to judge. This session: about 40 builds, roughly US$13 including judging.
