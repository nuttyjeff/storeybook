# The StoreyBook film, version 2 (owner, 22 Dec 2026)

A 95 second film for DSTA colleagues, in two shapes: 1920 x 1080 for screens and 1080 x 1920 for phones. Cinematic, music and on-screen text, no voice.
Version 2 answers the owner's notes on version 1: a CMPB that looks like the real one, a sample office with doors and a proper layout, and a plot drawn on a map
with a building in the CMPB's style rising on it. Features that are not on the live site (5.1.1) carry a gold "Coming soon" chip.

## The story

| Time (s) | Scene | Words on screen |
|---|---|---|
| 0 to 7 | The book opens | Every building begins with a story. |
| 7 to 15.5 | A brief typed into the Design team window, then the run | Say what you want. / Worked out, step by step. By StoreyBook itself: no AI in this run. Chips: Coming soon; 15 seconds, sped up |
| 15.5 to 23 | The building made from that brief, then one of its floors | A brief becomes a building. / Rooms, structure, services. Coming soon |
| 23 to 32 | The sample office, plan to 3D | Or draw it yourself. / From plan to 3D, at once. New sample office: coming soon |
| 32 to 37.5 | Schedule and exit distances of the sample | Seats, areas and checks. |
| 37.5 to 43 | Services in one ceiling | Then the services. |
| 43 to 49.5 | A clash and its fix | A clash? Found. / Fixed in one click. |
| 49.5 to 54 | Bends and hangers | Bends and hangers, like the real thing. Coming soon |
| 54 to 68 | A plot drawn on a map, a style and a number of floors, the building rises | Draw your land on a real map. / Choose the style and the floors. / It rises on your plot. Coming soon; © OpenStreetMap contributors |
| 68 to 78.5 | The new CMPB, front and field | The new CMPB, drawn in StoreyBook. Outside only, modelled from published photos. Coming soon |
| 78.5 to 83 | Fusionopolis Connexis | Fusionopolis Connexis, drawn in StoreyBook. Outside only, from public maps and photos. Map shapes © OpenStreetMap contributors. Coming soon |
| 83 to 88 | Laptop, iPad, iPhone | In your browser. Nothing to install. |
| 88 to 95 | End card | StoreyBook, storeybook.pages.dev, Designed by Jeff Ying, BI, Scan to open it |

The phone version shortens three: StoreyBook works it out in steps. No AI in this run. / Draw the land on a map. / Pick a style and floors.

## What is real

- Every 3D shot is the app's own model of a plan, drawn frame by frame.
- The brief: the exact sentence was typed into the app's Design team window and run as "StoreyBook, no AI". The numbers in the window are that run's, with its 6 open must-fix issues.
  The building shown next is that run's result.
- The map: the app's own map window, clicked corner by corner. The plot (99.8 x 75.6 m, 7,550 m²) is an unnamed green block at Marina South, between Marina Boulevard and
  Central Boulevard (about 1.2757 N, 103.8604 E). It was picked because the map gives it no name or owner. It is an example and says nothing about that land.
  The building is what the app's "Build on this plot" made: civic style, 6 floors, starting values for the setback and floor height.
- The schedule, exit distances, clash card and its fix are the app's own.

## What is staged

- Connexis: the street trees are the app's own part, added for the film; a lighting fault on two storeys, where the wall outline has tiny kinks, is evened out in `plates.cjs`.
- Skies, ground, slab under the brief's building, sun and light, and all camera moves. The clouds are made in `plates.cjs`; no photograph is shown.
- Buildings rising floor by floor: a cutting plane moves up a finished model. The app itself shows its own shorter rise.
- The pointer and the finger ring are drawn on, at the places the real clicks were made. In the phone version's map the settings change without a tap shown.
- The run of about 15 seconds is shown in about 2, and says so. The laptop, iPad and iPhone frames are drawn; the screens in them are the app at those sizes.

No crest, no photographs, and no claim that CMPB, MINDEF, DSTA, JTC or an architect approved anything. Nothing here is described as made by AI.

## Credits

Map and the plan shapes of the Connexis towers: © OpenStreetMap contributors, ODbL (openstreetmap.org/copyright). The credit stays on screen through the map scene and the Connexis scene.
Music: original, synthesised by `music.py`. Type: Barlow and Barlow Condensed (OFL).

## To make it again

The scripts work in one folder (`V` in `lib.cjs`; the built app goes in its `app/`). mp4 files, frames, map tiles and captures are not kept here.
1. `node build.js`; `node uinew.cjs` for the Design team window, plan, panels and devices; `uicap3.cjs` for the clash card; a QR code of the site as `ui/qr.png`.
2. The model of Connexis (`connexis.json`) comes from `connexis.mjs`. `bash allplates.sh` draws the 3D scenes and the map (`mapcap.cjs`: serves the app on this machine, fetches each map tile once and keeps it), then `node plates.cjs connexis wide` and `tall`. 3D is drawn at twice the size and scaled down.
   `svc`, `clashA`, `clashB` and `bends` in `plates.cjs` are unchanged from version 1.
3. `python3 music.py` writes the score. `node comp.cjs wide 0/1` and `tall 0/1` draw the frames of `film.html` (2,850 at 30 a second); ffmpeg joins them with the music.

## The CMPB from outside (`cmpb-2026.json`)

`node test/tools/cmpb-2026.mjs` writes the file: the building's outside as a list of the app's own commands. `node test/tools/cmpb-2026.mjs render <folder>`
builds it in the dev build and photographs it from the two viewpoints of the published photographs (front and sports field), and at 1920 x 1080 and 1080 x 1920 for the film. The photographs are copyright and are not kept here.

Exterior only: the floors are plain blocks, nothing inside is drawn or guessed, and the State Crest on the real front block is left out.

Published: 68 tapered concrete fins about 32 m tall, each at its own angle; 90 prefabricated panels on the front block; designed by DP Architects.
Estimated from the two photographs, not surveyed: the bar 198 x 34 m and 30 m high; fins 2.7 m apart; the front block 30 m wide with its top at 36 m; the wings 12 to 15 m high at the street, their roofs falling to the back;
the gap between them 24 to 32 m; the stair 16 m long with a 5.3 m rise; the canopy 60 m wide at 14 m; seven storeys and every floor height; the depth of everything behind the front;
all colours, planting and street furniture. The 68 fins are split 30 a side with 4 on each end return, which is an estimate too.

## The Connexis towers

`connexis.mjs` makes `connexis.json`, Fusionopolis One in Singapore as a list of the app's own commands (exterior only), and draws it from the places three public photographs were
taken from: `node docs/film/connexis.mjs`, then `node docs/film/connexis.mjs after <folder>` on a built app. Plan shapes (c) OpenStreetMap contributors, ODbL. The photographs are other
people's and are not kept here. Storey heights, belt levels and the places of the sky gardens are estimates read off photographs.
