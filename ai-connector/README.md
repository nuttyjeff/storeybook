# AI Connector (MCP) for StoreyBook (trial, not deployed)

Claude, ChatGPT, Gemini and others. You ask in your own app, and the plan goes to its company.

Lets a person connect an AI they already have, on their own plan with its maker, to the plan open in their StoreyBook tab. The AI reads the plan, asks StoreyBook's own
planner and checks, leaves pins and proposes changes. Proposals show as a preview; only the person can press Accept. It is a standard MCP server with standard sign-in
(OAuth 2.1 with PKCE) and relies on nothing that only one vendor does. StoreyBook never sees or handles anyone's account with their AI, makes no AI request, and uses no key.

- `service.js`: what the site answers on `/api/ai-connector/*` and `/.well-known/oauth-*`. The Pages Functions in `functions/` are one line each and import it.
- `mcp.js`: the Model Context Protocol (the style with `initialize`, and 2026-07-28) and the seven tools: read_plan, check_plan, propose_changes, design, comment,
  read_pin, guide. An agent is only told of the tools it may use.
- `agents.js`: a person's own agents. Each has an address, `/api/ai-connector/mcp/<word>`, a name, a permission (read, comment, change) and disciplines.
- `identity.js`: who is asking. `known.js`: the AIs whose addresses were read on their makers' own pages. Data only; no AI is treated in any other way in the code.
- `page.js`: the sign-in page.
- `link.js`: the Durable Object, one for each linked browser, where the AI's request and the open tab meet. It stores hashes of tokens and
  each sign-in's own seal secret, and never a plan.
- `worker.js`, `wrangler.toml`: the Worker that holds that class. It has no public address.
- `common.js`: the limits, in one place. They are starting values, not from a source.
- The app's side is `src/app/582-ai-connector-agents.js`, `583-ai-connector-guard.js` (what keeps the person in charge of a change), `583-ai-connector.js` and `584-ai-connector-link.js`, shown only with `?aiconnector=1` in the address.

**Off by default.** Every address answers 404 until the Pages project has a Durable Object binding named `LINK` to the class `Link` of the Worker
`storeybook-ai-connector`. Deploying the Worker and adding the binding are the owner's decisions; the steps are under "Put it on the preview site" below. There is no secret to set.
**The live site stays shut even with the binding there**, until `LIVE_SITE` in `common.js` is set to true: the owner has approved the preview site only.

**Who may sign in.** Three kinds, each shown to the person before they press Connect:

- *known*: its identity document or return address is in `known.js`.
- *on this computer*: the sign-in returns to `127.0.0.1` or `localhost`. The page says that its name is not checked.
- *another AI*: it needs a public identity document on the same web address as its return. The page shows that address in large type, the person must have chosen
  "Another AI" and must type the letters StoreyBook shows. It starts as read only.

**Where a permission is looked at.** By the site, by the link object, and again by the tab. The AI is never relied on to keep to it. Each change of an agent carries the time
the person made it (`rev`), so that an older tab that reconnects cannot give back what was taken away.

**A plan for a military camp.** No AI sees one until the person turns it on for that plan. The guard is the assistant's own, `ivAiOff` in
`src/app/480-interview-g-fit.js`, asked by the assistant, the pins and the connector alike; there is no second copy. A plan counts as military by its site plan's mark, by its own
mark on the building (`bld.military`, kept in the plan's file, `src/app/480-interview-h-military.js`), or by what the interview is told. The mark is one of three: `true`, a camp by
the brief; `'maybe'`, a camp whose question nobody answered, or words that may mean one (an armoury, a guardroom, a bunk, a division with a number); `'said'`, the person ticked "This
plan is for a military camp" in the panel. Each of them shuts the plan. The mark stays through Clear, a reload, Undo, a snapshot and a building put in the old one's place; only the
person's own No takes it away. While it is on, the tab refuses every request but the agent's own instructions (which hold nothing of a plan), so one added later is shut by itself;
the AI is told why and nothing of the plan. Turning the AI off again also drops the versions, marks and answers the page kept for the AI. The choice to use an AI is kept for this
visit, not in the plan's file: after a reload it is off (a half-finished interview keeps its own answer with it). One switch counts for StoreyBook's assistant and for every linked
AI, and says so. What is not caught: a plan with a military use that no word gives away and nobody ticked, such as one drawn by hand.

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

**Limits** (all in `common.js`, all starting values). Counted for each AI by itself: 6,000 requests of any kind a day and 120 a minute, 2,000 calls to the plan a day. Past them it is
slowed, and after 2,000 refusals of its own it is disconnected; the others go on. One that waits for Allow has 60 requests a day, and they are not taken from the others. All
the AIs of one link together have 20,000 a day; past that they are slowed and none is disconnected. One link opens 200 lines and 20 sets of letters an hour. One network
address may do far more than one person needs, since a class, an office or a mobile network may share one. Letters may be tried 20 times a minute and 100 an hour from one
address; an IPv6 network is counted at its /64, and with higher figures at its /56 and /48. When the whole site has had 2,000 tries in a minute or 20,000 in an hour, nobody is shut
out for that alone, but each address may only try 3 a minute and 10 an hour. Tries of letters are written at every one. An AI's own count rides on the
open tab's line; with no tab open it is written at every request of one that waits for Allow, and a moment after the first request of each burst for the others. The count of lines
is written the same way. Nobody is told by message when the site's limit is reached.

**The tab's line.** Its request must show the browser's link key (as a WebSocket protocol, since a page can set no other header), so knowing a link's name, which is in every token,
gives nobody a line, and strangers cannot crowd the person's own tab out.

**What it costs of Cloudflare's free plan.** Three daily figures of the Durable Objects are reached before the site's own 100,000 requests: 100,000 requests to them, 100,000 rows
written and 13,000 GB-s ([pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/), read 24 December 2026). They are for the whole account and start again at
00:00 UTC, 8 am in Singapore. Measured with the stand-in of the checks: a list of tools 1 request, a call of a tool 2, a sign-in 6 requests and 9 writes, one wrong set of letters over
IPv6 5 requests and 8 writes, one line refused by its address 1 request and no write. So about 50,000 calls of tools a day for everybody together, and the 20,000 a day of one
link (`linkDay`) may take 40 percent of that: enough for a trial by a few people, **to be lowered before a general release**. Past a figure the connector answers with an error until
the next day. No bill comes of it, and the AI service, which does not use these objects, goes on.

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

## Put it on the preview site, and take it away again

Only with the owner's approval. Preview only: nothing here touches the live site.

1. **Upload the Worker.** From a copy of the repository: `cd ai-connector && wrangler deploy`. It makes the Worker `storeybook-ai-connector`, with no public address and its logs
   off, and the migration `v1` makes the class `Link` with SQLite storage, the kind the free plan has. Without wrangler, the same by Cloudflare's API: upload the module
   scripts `worker.js` (main), `link.js`, `common.js` and `agents.js` with the compatibility date, the binding `LINK` and the migration (`new_tag` v1, `new_sqlite_classes` Link)
   of `wrangler.toml`, then see that its workers.dev address is off. The migration is applied once: leave it out of a later upload by the API.
2. **Bind it, under Preview only.** Pages project > Settings > choose the environment **Preview** > Bindings > Add > Durable Object. Variable name `LINK`, namespace
   `storeybook-ai-connector`, class `Link`. Look at **Production** afterwards: it must have no `LINK`.
3. **Say which site is which**, if it is not done yet: the text setting `SB_DEPLOYMENT`, `preview` under Preview and `live` under Production (`proxy/README.md`).
4. **Deploy the preview again.** A binding counts for new deployments only. The code must hold both `functions/` and `ai-connector/`.
5. **Look.** On the fixed preview address (`main.storeybook.pages.dev`): `/.well-known/oauth-authorization-server` gives 200 and JSON whose `issuer` is that address;
   a POST to `/api/ai-connector/mcp` gives 401. On `storeybook.pages.dev` the first gives no such JSON and the second 404.
6. **Use the fixed preview address for the trial**, with `?aiconnector=1`, not the address of one deployment: a sign-in is good for the exact address it was made at.

To take it away: remove `LINK` under Preview and deploy the preview again. Deployments made earlier keep their binding, so then delete the Worker
(`wrangler delete` in this folder, or in the dashboard): that shuts them too and deletes what was stored. Nothing else depends on it. People remove StoreyBook from their AI themselves.

## Run it on one computer

With wrangler installed outside the repository, from a copy of the repository:

    cd ai-connector && wrangler dev --local --port 8808
    wrangler pages dev deploy --port 8809 --do LINK=Link@storeybook-ai-connector

On `localhost` or `127.0.0.1`, and nowhere else, `AI_CONNECTOR_TEST` may hold stand-ins for checks, as JSON: `{"known":[...],"docs":{"https://address":"http://127.0.0.1:port/file"}}`.

An AI that runs on this computer can sign in to it. One that runs on its maker's servers cannot reach this computer: linking those needs a public https address.
The smoke checks (ids `s-aic-*`) run the app's side with the calls an AI would send, and no AI; those with `s-aic-srv-*` run the site's side in this process.
