# Which map should "draw a plot and build on it" use in the long run?

Draft for the owner's decision, 22 Dec 2026. Nothing here changes until the owner chooses.

## What this is

Site plot now has **Draw the plot on a map**. The user finds the land, clicks its corners, says how many floors and which style, and a
building goes up inside the plot, on the map, at true scale. The pictures of the map have to come from somebody. Today they come from
OpenStreetMap, a street map drawn by volunteers. This question came up because the owner asked for Google Maps, and because a map with an
aerial photograph (satellite) would look better in the advertising film.

The map's supplier is one entry in one file, so changing it later is a small job. Plans already made keep their plot and building; the
supplier's name is kept with each plan's map.

## The three choices

### A. Stay with OpenStreetMap (in use now; recommended for now)

- **For a user:** a clear street map, no account and no key. No aerial photograph. Land use is drawn in flat colours.
- **Cost:** nothing.
- **The film:** allowed. OpenStreetMap's guide covers films: where the map is a major part of what is shown, the credit should typically be in a corner
  of the map and also in the end credits or the description; in those two it must include openstreetmap.org/copyright. The credit must be on
  screen long enough to be read. [Attribution guidelines](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines)
- **Limits:** the map server is free and donated, with no promise that it will be up. Its policy says commercial services "should be
  especially aware that access may be withdrawn at any point". It allows no offline use, so a saved plan keeps where the map is and not the picture,
  and the map is fetched again when asked for. [Tile usage policy](https://operations.osmfoundation.org/policies/tiles/)
- **No address search.** The free search service allows one search a second for all of an app's users together, and warns commercial apps in the
  same way. The app has a latitude and longitude box instead. [Search policy](https://operations.osmfoundation.org/policies/nominatim/)
- **If use grows:** the same map can be bought from a company that hosts it. [List of hosts](https://switch2osm.org/providers/)

### B. OneMap, Singapore's national map (recommended next, once the owner has registered)

- **For a user:** the official map of Singapore, made by the Singapore Land Authority, so plots and names should be the most trustworthy here.
  An aerial photograph layer is expected, but **I could not confirm it**: see "Not checked". It covers Singapore only, so OpenStreetMap would stay for anywhere else.
  [About OneMap](https://sla.gov.sg/geoworks/sla-products/onemap)
- **Cost:** thought to be free. Not confirmed at source.
- **What the owner must do:** register, read and accept the terms, and ask the Singapore Land Authority two things: may an advertising film show the map, and may a commercial
  app keep a picture of it in a saved plan or a drawing. Its page gives geoworks@sla.gov.sg for licence questions.
- **Work:** about one new entry for the supplier, plus a small service to hold the login if the layer needs one. A login must never be inside the app.

### C. Google Maps with a billed key (not recommended)

- **For a user:** the best known map, with aerial photographs worldwide.
- **The film:** Google's guidance for entertainment, as quoted in a web search, leaves out "promotional films, advertisements or commercials" and says
  Google Earth may not be used for them under any conditions. Other uses may need a request that takes up to two weeks.
  [Entertainment guidance](https://about.google/brand-resource-center/guidance/entertainment),
  [Geo guidelines](https://about.google/brand-resource-center/products-and-services/geo-guidelines/)
- **The feature itself:** Google's terms say a customer "will not create content based on Google Maps Content", and give tracing building outlines from
  the satellite map as an example. Drawing round a plot may be caught by that; the owner would need Google's or a lawyer's answer first. They
  also forbid storing the map's pictures. [Google Maps Platform terms, 3.2.3](https://cloud.google.com/maps-platform/terms)
- **Cost:** a billing account, a key, and a charge that grows with use. A web search of the price list showed flat map pictures at US$0.60 a
  thousand in the first paid band; the free amount was unclear. [Price list](https://developers.google.com/maps/billing-and-pricing/pricing)

## Side by side

| | OpenStreetMap | OneMap | Google |
|---|---|---|---|
| Aerial photograph | No | Expected, not confirmed | Yes |
| Where | World | Singapore | World |
| Cost | Free | Thought free, not confirmed | Billed by use |
| Account or key | None | Owner registers | Owner's billed key |
| Advertising film | Yes, with the credit | Ask first | Guidance points against it |
| Drawing round a plot | Yes, with the credit | Read the terms | Terms may forbid it |

## Recommendation

Keep OpenStreetMap now and shoot the film with it. Register for OneMap in the meantime, and add it as a second map for Singapore if its terms allow. Do not
use Google for this. This can be changed at any time, and no plan is lost by changing it.

## Not checked

The sites of OneMap and of Google's developer and brand pages could not be opened from where this was written. What is said about them, apart from
Google's terms (read at source) comes from search results and must be read at source before anyone relies on it. OpenStreetMap's three pages were read in full
on 22 Dec 2026.
