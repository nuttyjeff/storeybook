# The StoreyBook film (owner, 22 Dec 2026)

An 88 second film for DSTA colleagues, in two shapes: 1920 x 1080 for screens and 1080 x 1920 for phones. Cinematic, music and on-screen text, no voice.
The owner's choices: all four messages (prompt to building, services checked, nothing to install, brief to 3D), the new CMPB as the building, unreleased
features marked "Coming soon", and an ending that asks people to open the website.

What is real: every 3D shot is the app's own view of a plan, drawn frame by frame. The CMPB is one real AI build (`cmpb-ai-plan.json`,
`cmpb-ai-reply.txt`), replayed floor by floor and labelled as a sped-up replay. The status lines in that scene are the ones the app showed. The clash card
and its fix are the app's own, made by a real click on Pass under. The sky, ground, light and the slab over the services shots are staging for the film.

To make it again (the scripts work in one folder, `V` in `lib.cjs`, with `ai/plan.json` in it):
1. `node build.js`, then `uicap.cjs`, `uicap2.cjs`, `uicap3.cjs` for the interface captures; a QR code of the site as `ui/qr.png`.
2. `allplates.sh` renders the 3D scenes; `python3 music.py` writes the score (original, synthesised here).
3. `node comp.cjs wide 0/1` and `tall 0/1` draw the frames of `film.html`; ffmpeg joins them with the music.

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
