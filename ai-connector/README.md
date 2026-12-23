# StoreyBook connector for Claude (trial, not deployed)

Lets a person's own Claude (its web, desktop and phone apps, on their own plan) read the plan open in their StoreyBook tab and propose changes to it. Proposals show
as a preview in StoreyBook; only the person can press Accept. StoreyBook never sees or handles their Claude account, makes no AI request, and uses no key.

- `service.js`: what the site answers on `/api/connector/*` and `/.well-known/oauth-*`. The Pages Functions in `functions/` are one line each and import it.
- `mcp.js`: the Model Context Protocol (both the style with `initialize` and 2026-07-28) and the five tools.
- `page.js`: the sign-in page.
- `link.js`: the Durable Object, one for each linked browser, where Claude's request and the open tab meet. It stores hashes of tokens and never a plan.
- `worker.js`, `wrangler.toml`: the Worker that holds that class. It has no public address.
- `common.js`: the limits, in one place.
- The app's side is `src/app/583-connector*.js`, shown only with `?connector=1` in the address.

**Off by default.** Every address answers 404 until the Pages project has a Durable Object binding named `LINK` to the class `Link` of the Worker `storeybook-link`.
Deploying the Worker and adding the binding are the owner's decisions. There is no secret to set.

**Only Claude can link.** A sign-in returns only to `https://claude.ai/api/mcp/auth_callback`. On `localhost` or `127.0.0.1`, and nowhere else, `CONNECTOR_TEST_CALLBACK`
(and `CONNECTOR_TEST_CLIENT`) may name a stand-in for checks.

## Run it on one computer

With wrangler installed outside the repository, from a copy of the repository:

    cd connector && wrangler dev --local --port 8798
    wrangler pages dev deploy --port 8799 --do LINK=Link@storeybook-link -b CONNECTOR_TEST_CALLBACK=http://127.0.0.1:8797/callback

Claude itself cannot reach an address on your own computer: linking the real Claude needs a public https address.
The checks `smoke` (ids `connector-*`) run the server's code without wrangler, with a small stand-in for the Durable Object runtime.
