# AI building agent: improvement log

Each cycle changes the AI's instructions (or its commands) once, rebuilds the reference buildings with the real AI on the branch preview, and keeps the change only when the mean moves beyond noise and no building falls more than 5 points unexplained. Scores are from `test/tools/ref-suite.mjs` (overall = 40% measured + 60% judged; judged = a Sonnet judge comparing two Building-view shots with the Commons photos on a fixed six-point rubric). Builds use Opus (`REF_MODEL=claude-opus-5-5`). Same-model noise is about 4 to 6 points a building; only means over the set count.

The measured half sits at 99 to 100 on every building, so it no longer tells builds apart: every movement below is in the judged half.

## 21 Dec 2026, Monday night run (SGT 21:22 to about 23:40)

Preview: https://claude-clever-curie-5kb34m.storeybook.pages.dev, branch `claude/clever-curie-5kb34m`. Opus builds (`REF_MODEL`), US$10 cap; spent about US$9.23.

**Buildings, baseline (main with the AI services commands, PR 85):** mean 76 over 11 judged (judged half 60), up from 73.6 on 16 Dec.

| Building | Overall | Judged | Biggest difference the judge named |
|---|---|---|---|
| Capital Tower | 76 | 60 | upper glass shaft lacks the bulging taper |
| Empire State | 78 | 63 | blotchy facade colours instead of uniform limestone |
| Golden Mile | 72 | 53 | no stepped terrace profile or diagonal struts |
| Hill Street | 78 | 63 | shutters in mixed colours instead of the real ones |
| OCBC | 78 | 63 | window bands too small and uniform |
| Pinnacle | 80 | 67 | sky bridges thin and flat |
| People's Park | 76 | 60 | tower too thin; no wide slab on a podium |
| Raffles | 76 | 60 | one big hipped roof instead of stepped roofs and a pediment |
| Seagram | 68 | 47 | adds a side annex and rooftop pieces the tower does not have |
| Shophouse row | 74 | 57 | gabled tiled roof instead of low roofs behind parapets |
| Trellick | 80 | 67 | lift tower too thin and too tall |

Measured-only cases: factory 100, Gaia 85, HDB 100, Kampung Admiralty 100, site office 100.

**New reference buildings (first scores, on tonight's code):** Pearl Bank Apartments 63 (judged 47: a near-closed cylinder instead of an open horseshoe), Tiong Bahru walk-up flats 68 (judged 47: solid drums instead of open curved balcony bays). Both are curved-plan buildings: the AI has no command for a curved or C-shaped plan, which is the next gap to work on.

**Services cases (new tool, `test/tools/svc-score.mjs`, measured from the app's own services checks):**

| Case | Before | After | What changed it |
|---|---|---|---|
| 2-storey clinic | 82 | 100 | 6 clashes to 0 |
| Office duct and sprinkler crossing | 91 | 100 | open ends fixed |
| "put the services in" | 70 | 81 | clashes fixed; still only 1 of 2 floors served |
| Mean | 81 | 94 | |

Fixes kept:
1. App, clash check: a doubled run (one piece of a system drawn over another along its length) is now listed as "drawn over". Before, it counted as joined: the AI had redrawn five sprinkler branches over the old ones, and every automatic dip under the duct then hit the copy and was refused (12 crossings left). A vertical piece at its own riser or fitting, and a fitting on its own system, are now joints. That took 6 false clashes off tonight's plans.
2. AI instructions: the last correction round says it is the last (the model had promised "another check is queued" on the last round); to change a run, move it or delete it, never draw over it.

**Layout cases (new tool, `test/tools/layout-suite.mjs`), first baseline:** office floor 94 (2 overlapping rooms), GP clinic 98, 3-bedroom apartment 97 (1 overlap); mean 96 over 3. Not run tonight to stay inside the cap: the school floor, the attached drawing and the Programme form.

**Next:** a curved or C-shaped plan for the AI (Pearl Bank, Tiong Bahru); services on every floor when the request does not say which; Seagram's extra annex.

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

## 15 Dec 2026, night run (SGT 16 Dec, 02:24 to 04:15)

Preview: https://claude-clever-curie-5kb34m.storeybook.pages.dev, branch `claude/clever-curie-5kb34m`; work on branch `nightly-facade`. Opus builds (`REF_MODEL=claude-opus-5-5`), 11 judged buildings (9 as before, plus Raffles Hotel and the Empire State Building, new tonight).

| Run | Code | Capital | ESB | GMC | Hill St | OCBC | Pinnacle | PPC | Raffles | Seagram | Shophouse | Trellick | Mean of 11 (judged) | Mean of the old 9 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| b, 02:24 | preview 1ad77c1 (main + web photo failure reason) | 68 | 70 | 70 | 74 | 80 | 80 | 71 | 74 | 78 | 70 | 76 | 73.7 (57.7) | 74.1 |
| c1, 03:03 | + roof behind a parapet, crowns, bridge rooms, rules for the top, shophouse parapet and linked blocks (efdcae9) | 68 | 70 | 68 | 74 | 78 | 76 | 80 | 76 | 76 | 72 | 72 | 73.6 (56.7) | 73.8 |
| c2, 03:42 (6 only) | + bridges drawn as open decks, look-again photos framed on the whole building (90e021c) | | 66 | | | 68 | 74 | | 70 | | 74 | 77 | | |
| c3, 04:00 (3 only) | same code; judge views of towers framed whole (harness fix, below) | | 82 | | | 79 | 76 | | | | | | | |

Judge's six marks, mean over 11: b massing 3.09, proportions 3.00, cladding 2.82, colour 3.09, windows 3.09, roof 2.18; c1 3.09, 2.91, 2.73, 2.91, 2.91, roof 2.45.

**Change 1 (kept, except the linked-blocks rule): the top of the building.** New in the app and the AI's commands: `roof_parapet` (a pitched roof with no overhang behind a parapet on the front, or all sides, each unit's parapet in its own colour, with a coping; also "Parapet in front of the roof" in the Floors panel); `crown` on a flat roof (band = a screen of fins with a rim, lantern, dome, pyramid, spire; height and colour; "Crown" and "Crown height" in the Floors panel); a room with `"bridge":true` (a sky bridge or link deck) is not reported as floating and gets no columns under it, and from c2 is drawn as an open planted deck with a railing and an edge beam on its open sides, with no walls, facade or roof across the gap. Rules: THE TOP (draw how the building ends against the sky; roof_parapet; crown kinds) and a shophouse row's roof as a tiled gable behind a front parapet. Smoke checks `s-factop-parapet`, `s-factop-crown`, `s-factop-bridge`.
Effect: mean 73.7 to 73.6 over 11, inside the noise; the roof mark rose 2.18 to 2.45. The builds used what they were aimed at: the shophouse row and Raffles took the parapet, Pinnacle drew six bridge rooms (c1), the ESB took a 62 m spire. Shophouse 70 to 72 and 74 (roof mark 2 to 3); Raffles 74 to 76 and 70 (mixed); ESB unchanged while the judge could not see its top (below), 82 with it framed (roof mark 1 to 4).
**The linked-blocks rule (taken back).** It told the model to draw linked towers as separate blocks with gaps and bridge rooms between; Pinnacle fell 80 to 76, 74 and 76 in three builds, and the judge said "seven separate slim towers instead of blocks fused into two slabs". Removed after c3; the bridge command and its deck drawing stay, documented in the command list only.
OCBC fell 80 to 68 in c2 without using any new command (no crown, no bridge), and was 79 in c3: build-to-build noise, the size the earlier log records.

**Change 2 (kept): the AI's look-again photos frame the whole building.** The Building view had been framed on the empty plan, so after a tall build the three photos the model gets of its own result showed the foot of the tower; the ESB model replied "the top and the antenna are cropped out of these views, so I couldn't check them". `aiRefShots` now aims at the building's middle, far enough back for its full height, with the camera's depth range opened to suit. Smoke check `s-factop-shots` (fails before the fix). In c2 the model then discussed and corrected its mast and needle.

**Harness finding: the judge never saw the top of a tower.** `test/tools/ref-ai.mjs` decided "tower" by counting floor labels with selectors that match nothing in the app (`.blabs`, `[class*=lab]`; the labels are `#v3 .bld-lbl`), so every tower was zoomed in seven steps like a low building, its top cut off. That is part of why the roof mark is lowest on towers (OCBC, ESB, Pinnacle, Capital all 1 or 2). Fixed: towers are found by their labels and framed whole with Perspective first; low buildings keep their old views; `REF_FRAME=0` keeps the old tower views. ESB with the fix: 82 (roof 4) against 66 to 70 (roof 1). **Scores for towers before and after this fix are not comparable: the next run needs a fresh baseline.**

**Reference set.** Added Raffles Hotel (3 storeys, white colonial with red tiled hip roofs over a parapet and pediment; 2 photos) and the Empire State Building (102 storeys, 381 m to the roof, setbacks at the 6th, 21st, 25th, 30th, 72nd, 81st and 85th storeys, 62 m spire; 2 photos). Photos from Wikimedia Commons (credited in `test/tools/refs/photos/ATTRIBUTION.md`), facts from the cited Wikipedia articles. Commons' API rate-limited this network again; file pages read as raw wikitext and thumbnails from thumb.wikimedia.org still worked.

**Cost.** b US$4.27 (11 builds), c1 US$3.87 (11), c2 US$2.07 (6), c3 US$1.15 (3): US$11.36, about US$0.37 a build including judging.
