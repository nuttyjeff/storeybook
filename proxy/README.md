# StoreyBook AI proxy

A Cloudflare Worker that lets anyone you share StoreyBook with use the AI assistant on your Claude API credits. Your
Anthropic key lives only in the Worker as a secret. People type a passcode instead; nobody ever sees the key.

| Rule | Where to change it |
|---|---|
| Only the StoreyBook website may call it (copies opened from a file may not) | `ALLOWED_ORIGINS`, top of `worker.js` |
| Passcode in the `X-App-Pass` header | secret `APP_PASS` |
| Models: Claude Haiku 5.5 and Claude Sonnet 5.5; anything else becomes Haiku | `MODELS`, `FALLBACK_MODEL` |
| At most 16,000 tokens per answer, thinking off | `MAX_TOKENS`, `THINKING_OFF` |
| Per IP address, per day (UTC): 50 quick requests, 5 drawing imports | `QUICK_PER_DAY`, `IMPORTS_PER_DAY` |

A "quick request" is one call to Claude. One question in StoreyBook makes 1 call, plus 1 more when the self-check finds
problems (Settings > Check its own work, 1 round by default). Requests that Anthropic rejects or fails are not counted.
The counts live in a Durable Object per IP address, which is exact even when two requests arrive at once.

Everything here is on Cloudflare's free plan.

## 1. Set up (once)

You need Node.js and a free Cloudflare account. In a terminal, in this `proxy` folder:

```bash
npx wrangler login
```

A browser window opens; allow access.

## 2. Check the allowed websites

Open `worker.js` and look at the top:

```js
const ALLOWED_ORIGINS = ['https://storeybook.pages.dev'];
```

Add any other address StoreyBook is served from, such as a custom domain, written exactly as the browser's address bar
shows it, with no slash at the end.

## 3. Add the secrets

```bash
npx wrangler secret put ANTHROPIC_API_KEY
npx wrangler secret put APP_PASS
```

Each command asks you to paste the value. They are stored encrypted in Cloudflare and never appear in any file.
Choose a long passcode: the Worker has no lockout after wrong guesses.

If the first command says the Worker does not exist yet, run step 4 first, then come back to this step.

## 4. Deploy

```bash
npx wrangler deploy
```

This creates the Worker `storeybook-ai` and its Durable Object `DailyCounter`, bound as `LIMITS` (see `wrangler.toml`).
It prints the Worker's address, for example `https://storeybook-ai.your-name.workers.dev`.

Run `npx wrangler deploy` again after any change to `worker.js`.

## 5. Point StoreyBook at it

In `app.js`, set `PROXY_URL` to the address from step 4:

```js
const PROXY_URL='https://storeybook-ai.your-name.workers.dev',...
```

Then build and release StoreyBook as usual. Until `PROXY_URL` is set, the Claude tab says "The shared AI is not set up yet."

## 6. Test it

```bash
curl -s -X POST https://storeybook-ai.your-name.workers.dev/check \
  -H 'Origin: https://storeybook.pages.dev' -H 'X-App-Pass: your-passcode' -d '{}'
```

It should print the two models and what is left today. A wrong passcode gives `Wrong passcode.`; a missing secret gives
`The shared AI is not set up yet.`

In StoreyBook: open the AI assistant, choose the Claude tab, open Settings, type the passcode. It should say
`Connected · 2 models · 50 requests and 5 drawing imports left today`.

## Drawing import (POST /import)

When someone attaches a floor plan drawing and asks StoreyBook to build it, the app sends the picture to `/import`.
The Worker reads it with Claude Sonnet 5.5 into walls, columns, doors and windows, grid lines and one dimension
written on the drawing, works out the scale itself from that dimension, checks the result, and runs a second Sonnet
call that compares the trace with the drawing. The answer follows `docs/geometry-schema.md`. Each import counts once
against `IMPORTS_PER_DAY`; an import that fails is not counted. One import makes two Sonnet calls with the picture.

Later, the reading step can run as a Claude Managed Agent session instead, without any change to StoreyBook: set
`IMPORT_AGENT_ID` and `IMPORT_ENVIRONMENT_ID` (as variables or secrets) and fill in `extractWithManagedAgent` in
`worker.js`. Until that function is written, setting them makes imports fail with a clear message, so leave them unset.

## Keep the bill in check

- In the Anthropic Console (console.anthropic.com), set a monthly spend limit for the key you used.
- Everyone behind one office internet connection shares one IP address, so they share one daily allowance.
- To change the passcode, run `npx wrangler secret put APP_PASS` again and tell people the new one. To cut everyone
  off at once, delete the `ANTHROPIC_API_KEY` secret.

## Your own key, for testing

The website never sends an API key. For your own testing, open the single-file StoreyBook (not the website) with
`#ai-direct` at the end of the address: the Claude tab then asks for your own Anthropic key and calls Anthropic
directly. `#ai-proxy` switches back to the passcode. This setting is left out of the website build.
