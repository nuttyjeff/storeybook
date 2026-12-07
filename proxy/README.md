# StoreyBook AI proxy

Lets anyone you share StoreyBook with use the AI assistant on your Claude API credits. Your Anthropic key lives only in
Cloudflare as a secret. People type a passcode instead; nobody ever sees the key.

The proxy is a **Cloudflare Pages Function** in the StoreyBook Pages project itself:
`functions/api/ai/[[path]].js`, served at `https://storeybook.pages.dev/api/ai/...`. It deploys with the site, from the
same git pushes; there is no separate Worker to create or deploy.

| Rule | Where to change it |
|---|---|
| Only the StoreyBook website (and its preview addresses) may call it; copies opened from a file may not | `ALLOWED_ORIGINS`, `ALLOW_PREVIEWS`, top of the function file |
| Passcode in the `X-App-Pass` header | secret `APP_PASS` |
| Models: Claude Haiku 5.5 and Claude Sonnet 5.5; anything else becomes Haiku | `MODELS`, `FALLBACK_MODEL` |
| At most 16,000 tokens per answer, thinking off | `MAX_TOKENS`, `THINKING_OFF` |
| Per IP address, per day (UTC): 50 quick requests, 5 drawing imports | `QUICK_PER_DAY`, `IMPORTS_PER_DAY`, kept in the KV namespace `LIMITS` |

A "quick request" is one call to Claude. One question in StoreyBook makes 1 call, plus 1 more when the self-check finds
problems (Settings > Check its own work, 1 round by default). Requests Anthropic rejects or fails are not counted.

Everything here is on Cloudflare's free plan.

## Set up (once), in the Cloudflare dashboard

The menu names below are as I last knew them; Cloudflare renames things from time to time.

1. **Make the KV namespace for the daily counts.** Storage & Databases > KV > Create a namespace. Name it, for
   example, `storeybook-ai-limits`.
2. **Open the Pages project.** Workers & Pages > **storeybook**.
3. **Bind the KV namespace.** Settings > Bindings > Add > KV namespace. Variable name `LIMITS`, namespace
   `storeybook-ai-limits`. Do it for **Production**, and again for **Preview** if you want to try it on
   `main.storeybook.pages.dev` first.
4. **Add the two secrets.** Settings > Variables and Secrets > Add, type **Secret**:
   - `ANTHROPIC_API_KEY`: your key from console.anthropic.com
   - `APP_PASS`: the passcode you hand out. Make it long; there is no lockout after wrong guesses.

   Again for Production, and for Preview if you want to test there.
5. **Redeploy.** Bindings and secrets apply to new deployments only: Deployments > the latest deployment > Retry
   deployment (or push any change).

Until all three (`LIMITS`, `ANTHROPIC_API_KEY`, `APP_PASS`) are set, the Claude tab says "The shared AI is not set up yet."

## Test it

```bash
curl -s -X POST https://storeybook.pages.dev/api/ai/check \
  -H 'Origin: https://storeybook.pages.dev' -H 'X-App-Pass: your-passcode' -d '{}'
```

It should print the two models and what is left today. A wrong passcode gives `Wrong passcode.`; a missing secret or
binding gives `The shared AI is not set up yet.`

In StoreyBook: open the AI assistant, choose the Claude tab, open Settings, type the passcode. It should say
`Connected · 2 models · 50 requests and 5 drawing imports left today`.

## Drawing import (POST /api/ai/import)

When someone attaches a floor plan drawing and asks StoreyBook to build it, the app sends the picture to `/api/ai/import`.
The function reads it with Claude Sonnet 5.5 into walls, columns, doors and windows, grid lines and one dimension
written on the drawing. It works out the scale itself from that dimension, checks the result, and runs a second Sonnet
call that compares the trace with the drawing. The answer follows `docs/geometry-schema.md`. Each import counts once
against `IMPORTS_PER_DAY`; an import that fails is not counted. One import makes two Sonnet calls with the picture.

Later, the reading step can run as a Claude Managed Agent session instead, without any change to StoreyBook: add
`IMPORT_AGENT_ID` and `IMPORT_ENVIRONMENT_ID` as variables and fill in `extractWithManagedAgent` in the function file.
Until that function is written, setting them makes imports fail with a clear message, so leave them unset.

## Keep the bill in check

- In the Anthropic Console (console.anthropic.com), set a monthly spend limit for the key you used.
- Everyone behind one office internet connection shares one IP address, so they share one daily allowance.
- The counts are in KV, which is not locked between requests: two requests at the same moment can both take the last
  one, so a limit can be passed by one or two. Cloudflare's free plan also caps KV writes per day across the account
  (1,000 a day when I last checked); each counted request is one write, so shared use stops being counted correctly
  beyond roughly that many requests a day. If you outgrow it, the paid Workers plan raises the cap.
- To change the passcode, edit the `APP_PASS` secret, redeploy, and tell people the new one. To cut everyone off at
  once, delete the `ANTHROPIC_API_KEY` secret and redeploy.

## Your own key, for testing

The website never sends an API key. For your own testing, open the single-file StoreyBook (not the website) with
`#ai-direct` at the end of the address: the Claude tab then asks for your own Anthropic key and calls Anthropic
directly. `#ai-proxy` switches back. This setting is left out of the website build.
