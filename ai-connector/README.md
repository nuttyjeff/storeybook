# StoreyBook AI Connector (trial, not deployed)

Lets a person connect an AI they already have, on their own plan with its maker, to the plan open in their StoreyBook tab. The AI reads the plan, asks StoreyBook's own
planner and checks, leaves pins and proposes changes. Proposals show as a preview; only the person can press Accept. It is a standard MCP server with standard sign-in
(OAuth 2.1 with PKCE) and relies on nothing that only one vendor does. StoreyBook never sees or handles anyone's account with their AI, makes no AI request, and uses no key.

- `service.js`: what the site answers on `/api/ai-connector/*` and `/.well-known/oauth-*`. The Pages Functions in `functions/` are one line each and import it.
- `mcp.js`: the Model Context Protocol (the style with `initialize`, and 2026-07-28) and the seven tools: read_plan, check_plan, propose_changes, design, comment,
  read_pin, guide. An agent is only told of the tools it may use.
- `agents.js`: a person's own agents. Each has an address, `/api/ai-connector/mcp/<word>`, a name, a permission (read, comment, change) and disciplines.
- `identity.js`: who is asking. `known.js`: the AIs whose addresses were read on their makers' own pages. Data only; no AI is treated in any other way in the code.
- `page.js`: the sign-in page.
- `link.js`: the Durable Object, one for each linked browser, where the AI's request and the open tab meet. It stores hashes of tokens and never a plan.
- `worker.js`, `wrangler.toml`: the Worker that holds that class. It has no public address.
- `common.js`: the limits, in one place. They are starting values, not from a source.
- The app's side is `src/app/582-ai-connector-agents.js`, `583-ai-connector-guard.js` (what keeps the person in charge of a change), `583-ai-connector.js` and `584-ai-connector-link.js`, shown only with `?aiconnector=1` in the address.

**Off by default.** Every address answers 404 until the Pages project has a Durable Object binding named `LINK` to the class `Link` of the Worker
`storeybook-ai-connector`. Deploying the Worker and adding the binding are the owner's decisions. There is no secret to set.

**Who may sign in.** Three kinds, each shown to the person before they press Connect:

- *known*: its identity document or return address is in `known.js`.
- *on this computer*: the sign-in returns to `127.0.0.1` or `localhost`. The page says that its name is not checked.
- *another AI*: it needs a public identity document on the same web address as its return. The page shows that address in large type, the person must have chosen
  "Another AI" and must type the letters StoreyBook shows. It starts as read only.

**Where a permission is looked at.** By the site, by the link object, and again by the tab. The AI is never relied on to keep to it. Each change of an agent carries the time
the person made it (`rev`), so that an older tab that reconnects cannot give back what was taken away.

**The letters.** Most AIs come back to the browser that is already open, and the sign-in page and the tab know each other. When they do not (an app on this computer, another
browser), the person types the eight letters StoreyBook shows. Letters can be read out to somebody, so on their own they open nothing: the AI waits, StoreyBook asks the person
to allow it, and it starts as read only. What is not solved: a stranger can still talk a person into typing the *stranger's* letters on a real StoreyBook page, and so link the
person's AI to the stranger's plan. The page warns of it; it cannot tell.

**A lost answer.** A refresh token just replaced works once more for 30 seconds, for an app that never got its answer or asked twice at once. After that, use of an old one ends
that sign-in, as the standard asks. One that was never given out, or is too old to be remembered, is refused and ends nothing: anyone could make one up. A sign-in ends after 90
days however much it is used.

**Limits** (all in `common.js`, all starting values). One address, or one IPv6 home network, may try letters 10 times a minute and 30 an hour, open 60 lines a minute, and so on; the whole site
takes 200 tries of letters a minute. A line that says more than 60 things in a minute is closed. One AI gets 6,000 requests of any kind a day, then is slowed, then disconnected
if it goes on. The counts are stored, so they hold when Cloudflare drops an idle object. Nobody is told by message when the site's limit is reached.

**What the limits do not do.** They run in our own code, so a refused request has already cost one of the site's 100,000 free requests a day, which the whole site's functions share.
Many addresses together can still use those up, or hold the site's limit on letters full so that nobody can sign in that way. Only something in front of the site stops
that: a Cloudflare rate-limit rule on `/api/ai-connector/*`, or the paid plan with a spending alert. Both are the owner's to set. A rule must not be tight for one address on
`/api/ai-connector/mcp`, since one AI's servers send for all its people from few addresses.

## Run it on one computer

With wrangler installed outside the repository, from a copy of the repository:

    cd ai-connector && wrangler dev --local --port 8808
    wrangler pages dev deploy --port 8809 --do LINK=Link@storeybook-ai-connector

On `localhost` or `127.0.0.1`, and nowhere else, `AI_CONNECTOR_TEST` may hold stand-ins for checks, as JSON: `{"known":[...],"docs":{"https://address":"http://127.0.0.1:port/file"}}`.

An AI that runs on this computer can sign in to it. One that runs on its maker's servers cannot reach this computer: linking those needs a public https address.
The smoke checks (ids `s-aic-*`) run the app's side with the calls an AI would send, and no AI; those with `s-aic-srv-*` run the site's side in this process.
