# AI Connector (MCP) for StoreyBook

Claude, ChatGPT, Gemini and others. You ask in your own app, and the plan goes to its company.

Lets a person connect an AI they already have, on their own plan with its maker, to the plan open in their StoreyBook tab. The AI reads the plan, asks StoreyBook's own
planner and checks, leaves pins and proposes changes. A change goes into the plan as one Undo step and one version; a person who turned on "Ask me before AI changes" gets a preview with Accept and Undo first. It is a standard MCP server with standard sign-in
(OAuth 2.1 with PKCE) and relies on nothing that only one vendor does. StoreyBook never sees or handles anyone's account with their AI, makes no AI request, and uses no key.

- `service.js`: what the site answers on `/api/ai-connector/*` and `/.well-known/oauth-*`. The Pages Functions in `functions/` are one line each and import it.
- `mcp.js`: the Model Context Protocol (the style with `initialize`, and 2026-07-28) and the nine tools: read_plan, see_plan, check_plan, propose_changes, design, requirements, comment,
  read_pin, guide. An agent is only told of the tools it may use.
- `agents.js`: a person's own agents. Each has an address, `/api/ai-connector/mcp/<word>`, a name, a permission (read, comment, change) and disciplines.
- `identity.js`: who is asking. `known.js`: the AIs whose addresses were read on their makers' own pages. Data only; no AI is treated in any other way in the code.
- `page.js`: the sign-in page.
- `link.js`: the Durable Object, one for each linked browser, where the AI's request and the open tab meet. It stores hashes of tokens and
  each sign-in's own seal secret, and never a plan.
- `worker.js`, `wrangler.toml`: the Worker that holds that class. It has no public address.
- `common.js`: the limits, in one place. They are starting values, not from a source.
- The app's side is `src/app/582-ai-connector-agents.js`, `583-ai-connector-guard.js` (what keeps the person in charge of a change), `583-ai-connector.js`, `583-ai-connector-say.js` (what an answer says, kept short), `584-ai-connector-wish.js` (sprinklers, fence and the side of the core; what a shorter brief leaves out), `585-ai-connector-touchfit.js` (windows, furniture and devices that no longer suit where they stand), `583-ai-connector-finish.js` (whether the building is finished, and what is left by consultant), `583-ai-connector-fields.js` (what a command takes, in one table: anything else is refused by name), `584-ai-connector-exact.js` (the building from a whole list of rooms, exactly as it was sent), `485-brief-e-sent.js` (that list kept with the plan, and marked against), `583-ai-connector-find.js` (a thing found by any word for it, and by its id on any floor), `583-ai-connector-full.js` (a check of one floor, in full, and what the walls of a room are), `584-ai-connector-options.js` (two or three buildings side by side for one brief), `584-ai-connector-agree.js` (the agreed brief brought up to date with nothing drawn), `505-ai-rooms-move.js` (a desk moved with its chairs, and what a moved room pushed), `498-balcony-cmd.js` (a balcony on any floor), `469-review-truth.js` (checks that were missing or untrue), `584-ai-connector-long.js` (services laid out floor by floor: what is finished is kept, and the answer has the commands for the rest) `584-ai-connector-again.js` (one command that lays out again whatever is out of date), `584-ai-connector-yours.js` (a change that waits is never replaced in silence), `585-ai-connector-when.js` (the services now or later: asked once the building is accepted; a whole building is drawn without them unless the person asked), `585-ai-connector-see.js` (a picture of the plan), `583-ai-connector-outside.js` (what design drew on the ground, and the front of each floor), `584-ai-connector-asked.js` (roads, floor heights, men only, the land and rooms beside each other in a list; whose words a line is), `584-ai-connector-review.js` (the review in parts, always readable), `584-ai-connector-short.js` (the whole building on one page, floors alike once), `469-review-counts.js` and `469-review-site.js` (plain counts of what a person sees at a glance) `585-ai-connector-packs.js`, `-seen`, `-serv`, `-sight` and `-since` (how each consultant works, and what it is shown), `585-ai-connector-have.js` (what there is on the plan for each consultant, and what the Library has, read from the Library: no guide says in its own words that StoreyBook has no item for a thing), `585-ai-connector-unlike.js` (check_plan differs), `585-ai-connector-touch.js` and `585-ai-connector-touchmore.js` (check_plan meets), `585-ai-connector-worth.js` (the general assistant's review of a large building in its time) and `584-ai-connector-link.js`. Since 6.0.0 it is shown to everyone on the website, and suggested first where the site has it. `?aiconnector=0` in the address puts it away; a copy opened from a file has none.

**Nothing without the binding.** Every address answers 404 until the Pages project has a Durable Object binding named `LINK` to the class `Link` of the Worker
`storeybook-ai-connector`. Deploying the Worker and adding the binding are the owner's decisions; the steps are under "Put it on the live site" below. There is no secret to set.
**The live site** answers too since 6.0.0 (owner, 25 December 2026), once the binding is under Production. Until then the page is sound: it asks once, is told 404, and says "Not available on this site"
beside AI Connector (MCP) in the assistant. Nothing suggests it, and nobody can start a link. With `LIVE_SITE` in `common.js` set to false the live site is shut whatever is bound.

**Who may sign in.** Three kinds, each shown to the person before they press Connect:

- *known*: its identity document or return address is in `known.js`.
- *on this computer*: the sign-in returns to `127.0.0.1` or `localhost`. The page says that its name is not checked.
- *another AI*: it needs a public identity document on the same web address as its return. The page shows that address in large type, the person must have chosen
  "Another AI" and must type the letters StoreyBook shows. It starts as read only.

**Where a permission is looked at.** By the site, by the link object, and again by the tab. The AI is never relied on to keep to it. Each change of an agent carries the time
the person made it (`rev`), so that an older tab that reconnects cannot give back what was taken away.

**A plan for a military camp** is open to a linked AI like any other plan (owner, 24 December 2026).

**The letters.** Most AIs come back to the browser that is already open, and the sign-in page and the tab know each other. When they do not (an app on this computer, another
browser), the person types the eight letters StoreyBook shows. Letters can be read out to somebody, so on their own they open nothing: the AI waits, StoreyBook asks the person
to allow it, and it starts as read only. What is not solved: a stranger can still talk a person into typing the *stranger's* letters on a real StoreyBook page, and so link the
person's AI to the stranger's plan. The page warns of it; it cannot tell.

**A lost answer, and a stolen sign-in.** A refresh token just replaced works again for 30 seconds, for an app that never got its answer or asked twice at once. The answers of
one renewal, up to four, are equal: each works until one of them has been used for the next renewal, and for 30 seconds after that. Any other use of an older one, however old, ends that sign-in, as the standard asks: a copy is about. StoreyBook
knows its own old ones by a seal and a step number in them, and keeps no list. One that somebody made up has no good seal, is refused and ends nothing. An app that runs as two
programs which each keep their own answer for longer than that is taken for a thief, and must be connected again: it should share one sign-in. One that is told to wait
gets a wait that ends while its token is still good (5 seconds), or, when it holds the newest token, one that ends with the minute. Which token was told is kept for five minutes after the wait: it may then be refused, and it does not end the sign-in. One sign-in may be renewed 6
times a minute and 100 times a day, and ends after 90 days however much it is used.

**Limits** (all in `common.js`, all starting values). Counted for each AI by itself: 4,000 requests of any kind a day and 120 a minute, 2,000 calls to the plan a day. Past them it is
slowed, and after 2,000 refusals of its own it is disconnected; the others go on. One that waits for Allow has 60 requests a day, and they are not taken from the others. All
the AIs of one link together have 6,000 a day; past that they are slowed, and one that goes on all the same is disconnected after 4,000 refusals. When a day's figure is reached StoreyBook says so on the screen, by the AI's name and with the hour it
starts again, and the AI is told the same in words it can pass on. One link opens 200 lines and 20 sets of letters an hour. One network
address may do far more than one person needs, since a class, an office or a mobile network may share one. Letters may be tried 20 times a minute and 100 an hour from one
address; an IPv6 network is counted at its /64, and with higher figures at its /56 and /48. When the whole site has had 2,000 tries in a minute or 20,000 in an hour, nobody is shut
out for that alone, but each address may only try 3 a minute and 10 an hour. Tries of letters are written at every one. An AI's own count rides on the
open tab's line; with no tab open it is written at every request of one that waits for Allow, and a moment after the first request of each burst for the others. The count of lines
is written the same way. Nobody is told by message when the site's limit is reached.

**The tab's line.** Its request must show the browser's link key (as a WebSocket protocol, since a page can set no other header), so knowing a link's name, which is in every token,
gives nobody a line, and strangers cannot crowd the person's own tab out.

**Pictures of the plan** (owner, 27 December 2026: "a switch, on at first"). `see_plan` gives one floor as a plan, or the building or one floor in 3D, as an MCP image with its words first. The tab draws it
aside, from the plan alone: a map, a drawing under the plan, sales kit pages, comments and names of people are never in it. Each linked AI has a switch, *May see pictures of the plan*, kept in the person's browser and
looked at by the tab; off, the AI gets the plan in words.

- *The way.* The link object knows seven tools and hands on text of at most 120,000 characters (`out`). So `mcp.js` asks for a picture as a `read_plan` with a field `picture`, and the tab answers with one text that
  holds the picture (JPEG or PNG) in base64. `mcp.js` makes the image of it. **No file of the Worker changed for it, and it does not have to be uploaded again.** Whoever may read may look.
- *The size.* At most 108,000 characters, about 80 KB. A plan goes as a PNG when that fits, being sharper; else the tab lowers the quality, then the size, until it fits. The way is not made wider. Claude takes images of 10 MB
  ([vision](https://platform.claude.com/docs/en/build-with-claude/vision), read 27 December 2026) and counts about one token for 750 pixels: about 300, 800 and up to 1,400 tokens for the three sizes. For ChatGPT, Gemini and others no page of
  their makers was found that says what they do with an image in a tool's answer; the words always come with it. None has been tried.
- *Nothing is kept.* It passes through the memory of the link object like every answer, and the tab does not keep it either: a call that has to be sent again is drawn again.
- *An older page.* A tab that was loaded before this knows no pictures and answers with the plan in words. The AI is told that the page is an older one, and to go on with read_plan.

**What it costs of Cloudflare's free plan.** Three daily figures of the Durable Objects are reached before the site's own 100,000 requests: 100,000 requests to them, 100,000 rows
written and 13,000 GB-s ([pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/), read 24 December 2026). They are for the whole account and start again at
00:00 UTC, 8 am in Singapore. Measured with the stand-in of the checks: a list of tools 1 request, a call of a tool 2, a sign-in 6 requests and 9 writes, one wrong set of letters over
IPv6 5 requests and 8 writes, one line refused by its address 1 request and no write. So about 50,000 calls of tools a day for everybody together.

*The sum for one link* (26 December 2026; it was 20,000, which could take 40 percent of the day):

| | Requests to the objects | Share of the free 100,000 |
|---|---|---|
| A day of work without a stop: 10 hours, 2 calls a minute, each with 2 more requests as many AI apps make them (1,200 calls, 3,600 requests) | 1,200 x 2 + 2,400 = 4,800 | 5% |
| One AI in a loop until it is disconnected: 4,000 (`looksDay`), each a call, then 2,000 refused | 4,000 x 2 + 2,000 = 10,000 | 10% |
| All the AIs of one link: 6,000 (`linkDay`), each a call | 6,000 x 2 = 12,000 | 12% |

So a person at work all day stays under every figure, also `perDay` (2,000 calls), and has half as much again for a second AI. Refusals come on top: an AI that goes on past the
figure of the link, though it is told to wait an hour, costs one request each time and is disconnected after 4,000 (4%). Writes are few: about one for every 50 requests.
One thing is not held by these figures: time. The object is awake while a call is at work, and one kept awake a whole day would take about 11,000 of the 13,000 GB-s. That needs calls that each
last their longest (45 seconds), one after the other all day; it is worked out, not measured.
Each time the website is opened the page asks once whether the connector is there: one of the site's 100,000 requests, and none to these objects.

Past a figure the connector answers with an error until the next day. No bill comes of it, and the AI service, which does not use these objects, goes on.

**What the limits do not do.** They run in our own code, so a refused request has already cost one of the site's 100,000 free requests a day, which the whole site's functions share.
One script on one connection can use those up in a day, and then the connector and the site's AI service stop until 8 am Singapore time. On the free plan that is the whole
harm: no bill comes of it. It can also use up the figure of an address it shares with others for up to an hour. Cloudflare's own rate-limit rules need a domain of our own; the site has none (only pages.dev), so **the
limits in this code are the only guard there is**. The paid plan would need a spending alert first. If a domain is added later, a rule must not be tight for one address on
`/api/ai-connector/mcp`, since one AI's servers send for all its people from few addresses.

## Where the steps on the screen come from

Read on the makers' own pages on 24 December 2026. **None has been tried with StoreyBook.** The steps are data, `AIC_AIS` in `src/app/584-ai-connector-link.js`.

| AI | Who can | Read at |
|---|---|---|
| Claude | Free (one custom connector), Pro, Max, Ultra; on Team and Enterprise an Owner adds it first | [custom connectors](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp), [return address](https://claude.com/docs/connectors/building/authentication) |
| ChatGPT desktop app | Plus, Pro, Business, Enterprise, Edu. The price page does not list MCP for Free and Go | [MCP](https://learn.chatgpt.com/docs/extend/mcp), [plans](https://learn.chatgpt.com/docs/pricing) |
| ChatGPT website | Business (admins and owners), Enterprise and Edu (with permission) | [custom MCP servers](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt), [developer mode](https://developers.openai.com/api/docs/guides/developer-mode), [return address](https://developers.openai.com/plugins/build/auth) |
| Gemini app | People in the US only: 18 or over, a personal Google account, in English, with History on. Not from Singapore | [custom apps](https://support.google.com/gemini/answer/17209137), [sign-in](https://developers.google.com/connected-apps/mcp/oauth) |
| Google Antigravity | A personal Google account on any plan, 18 or over; Singapore is on the list of countries | [MCP](https://antigravity.google/docs/mcp), [countries and plans](https://antigravity.google/docs/faq) |

Antigravity comes back to `https://antigravity.google/oauth-callback`, a page that shows a code to paste into the program. So it is known by its address, but treated as a program on
the person's own computer: the person is asked. The Gemini app comes back to `oauth-redirect.googleusercontent.com/r/...`, which Google gives to many different apps. So it is **not** in
`known.js`: it is asked for the letters, like any AI StoreyBook cannot vouch for, and starts as read only.

## Put it on the live site, and take it away again

Only with the owner's go for the release. The Worker is the one the preview uses; both sites may be bound to it, and a link is good only for the site it was made on.

1. **Upload the Worker again first**, as in step 1 of the preview below. The daily figures and the notice that one is reached are in `common.js` and `link.js`, which run there: until it is uploaded the old
   figures hold (20,000 for one link). The old Worker and the new pages work together, and so do the new Worker and old pages. Open lines drop for a moment and come back by themselves.
2. **Bind it under Production.** Pages project > Settings > choose the environment **Production** > Bindings > Add > Durable Object. Variable name `LINK`, namespace `storeybook-ai-connector`, class `Link`.
3. **Look at the text setting** `SB_DEPLOYMENT` under Production: `live`.
4. **Make a new deployment of the live site.** A binding counts for new deployments only: merge to `release`, or press Retry deployment on the last one. The code must be 6.0.0 or later.
5. **Look.** On `storeybook.pages.dev`: `/.well-known/oauth-authorization-server` gives 200 and JSON whose `issuer` is `https://storeybook.pages.dev`; a POST to `/api/ai-connector/mcp` gives 401.
   Open the site: assistant > Connection shows "Suggested" beside AI Connector (MCP). Without the binding the first address gives 404 and the line there says "Not available on this site".

To take it away from the live site: remove `LINK` under Production and make a new deployment. The app stays as it is and says "Not available on this site"; people who were linked are told the same and use the other ways.
Deployments made earlier keep their binding at their own addresses. In code: `LIVE_SITE = false` in `common.js`, then a deployment. Do **not** delete the Worker for this: the preview uses it too.

## Put it on the preview site, and take it away again

Done on 24 December 2026, with the owner's approval: the Worker is up, with no public address, and `LINK` is bound under Preview only. The walk of step 5 and a whole link (sign in, read,
propose, Accept, Undo, reload, End link) were made there with a stand-in for an AI, on a computer's screen and a phone's. No real AI took part.

Only with the owner's approval. These steps touch the preview only.

1. **Upload the Worker.** From a copy of the repository: `cd ai-connector && wrangler deploy`. It makes the Worker `storeybook-ai-connector`, with no public address and its logs
   off, and the migration `v1` makes the class `Link` with SQLite storage, the kind the free plan has. Without wrangler, the same by Cloudflare's API: upload the module
   scripts `worker.js` (main), `link.js`, `common.js` and `agents.js` with the compatibility date, the binding `LINK` and the migration (`new_tag` v1, `new_sqlite_classes` Link)
   of `wrangler.toml`, then see that its workers.dev address is off. The migration is applied once: leave it out of a later upload by the API.
2. **Bind it, under Preview only.** Pages project > Settings > choose the environment **Preview** > Bindings > Add > Durable Object. Variable name `LINK`, namespace
   `storeybook-ai-connector`, class `Link`.
3. **Say which site is which**, if it is not done yet: the text setting `SB_DEPLOYMENT`, `preview` under Preview and `live` under Production (`proxy/README.md`).
4. **Deploy the preview again.** A binding counts for new deployments only. The code must hold both `functions/` and `ai-connector/`.
5. **Look.** On the fixed preview address (`main.storeybook.pages.dev`): `/.well-known/oauth-authorization-server` gives 200 and JSON whose `issuer` is that address;
   a POST to `/api/ai-connector/mcp` gives 401. 
6. **Use the fixed preview address**, not the address of one deployment: a sign-in is good for the exact address it was made at.

To take it away: remove `LINK` under Preview and deploy the preview again. Deployments made earlier keep their binding. Deleting the Worker
(`wrangler delete` in this folder, or in the dashboard) shuts them too and deletes what was stored, **on the live site as well**. People remove StoreyBook from their AI themselves.

## Run it on one computer

With wrangler installed outside the repository, from a copy of the repository:

    cd ai-connector && wrangler dev --local --port 8808
    wrangler pages dev deploy --port 8809 --do LINK=Link@storeybook-ai-connector

On `localhost` or `127.0.0.1`, and nowhere else, `AI_CONNECTOR_TEST` may hold stand-ins for checks, as JSON: `{"known":[...],"docs":{"https://address":"http://127.0.0.1:port/file"}}`.

An AI that runs on this computer can sign in to it. One that runs on its maker's servers cannot reach this computer: linking those needs a public https address.
`node test/tools/linked-ai.mjs` runs whole jobs as an AI does them, through `mcp.js` and the tab's code, in node: no browser and no AI (ids `b-ai-*` in the build layer).
`node test/tools/linked-cli.mjs` lets an agent, or you, play the linked AI from the command line, one command for one call: `start`, then `read_plan`, `design '<json>'`, `check_plan '{"what":"changes"}'`; `accept` and `undo` are the person. It writes a log with the size of every answer. No AI is asked.
`node test/tools/finish-suite.mjs` plants faults in a finished building, one at a time: each must be named with the consultant whose it is, stop the word finished, and be cured by the tool for it (ids `b-fin-*`).
The smoke checks (ids `s-aic-*`) run the app's side with the calls an AI would send, and no AI; those with `s-aic-srv-*` run the site's side in this process.

**Fields newer than the live StoreyBook.** This server serves every version of the app at once. `sprinklers`, `core` and `fence` of the brief are known to the app after 6.0.0: it names them in the first line of its answer to `design` (`[knows ...]`), which `mcp.js` takes off, and to an answer without that name `mcp.js` adds that the field was not used, so that nothing is dropped in silence. It travels in the words because the link object hands on words only: so the Worker needs no upload for it. An older page asked for `services` later is told of in the same way. A field added later goes into `NEWER` in `mcp.js` and `AIC_TAKES` in the app.
