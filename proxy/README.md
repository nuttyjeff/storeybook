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
| Which deployment is answering (the live site or a preview: it sets the models, the specialists and the daily allowance). Never read from the request's Origin | optional setting `SB_DEPLOYMENT`, see below |
| At most 16,000 tokens per answer, thinking off | `MAX_TOKENS`, `THINKING_OFF` |
| Per IP address, per day (UTC): 50 quick requests, 5 agent jobs (drawing imports and designs). Each reply inside a design job, the user's or StoreyBook's own check results, is one quick request. Files sent up are not counted. Preview sites only: 300 and 20 | `QUICK_PER_DAY`, `IMPORTS_PER_DAY`, `PREVIEW_QUICK_PER_DAY`, `PREVIEW_IMPORTS_PER_DAY`, kept in the KV namespace `LIMITS` |

A "quick request" is one call to Claude. One question in StoreyBook makes 1 call, plus 1 more when the self-check finds
problems (Settings > Check its own work, 1 round by default). Requests Anthropic rejects or fails are not counted.

Everything here is on Cloudflare's free plan. Claude usage is billed to your Anthropic account as usual.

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

### Optional: say which environment is which

Settings > Variables and Secrets > Add, type **Text**, name `SB_DEPLOYMENT`: value `live` for **Production**, `preview` for
**Preview**. Without it the function decides by the address the request reached (`storeybook.pages.dev` is live,
`<anything>.storeybook.pages.dev` is a preview), which Cloudflare sets by choosing the deployment. The setting closes one
gap: a live deployment also has an address of its own (`<hash>.storeybook.pages.dev`), and without the setting a request
to that address gets the preview allowance.

### When the daily count cannot be written

The request is refused with "could not record this request against the daily limit" and nothing is spent. Cloudflare's
free plan allows 1,000 KV writes a day for the whole account; past that, the shared AI stops until 8am Singapore time.

## Test it

```bash
curl -s -X POST https://storeybook.pages.dev/api/ai/check \
  -H 'Origin: https://storeybook.pages.dev' -H 'X-App-Pass: your-passcode' -d '{}'
```

It should print the two models and what is left today. A wrong passcode gives `Wrong passcode.`; a missing secret or
binding gives `The shared AI is not set up yet.`

In StoreyBook: open the AI assistant, choose the Claude tab, open Settings, type the passcode. It should say
`Connected · 2 models · 50 requests and 5 drawing imports left today`.

## Reference builds (web search)

When someone asks for a building modelled on a real one ("identical to the new CMPB building", "like this photo"), the
app's quick request offers Claude Anthropic's **web search** tool, and any attached photos go along as reference
pictures. The function allows that one server tool only and sets it itself: at most `WEB_SEARCHES` (4) searches a
request. Anthropic bills each search on top of the tokens (about one US cent a search at list price), so a reference
build costs a few cents more than an ordinary request. It counts as one of the 50 quick requests a day. Web search
must be enabled for your organization in the Claude Console (Settings > Privacy); if it is off, Claude answers from the
photos and what it already knows.

## Photos from the open web (POST /api/ai/photos)

When a reference build names a building and Wikipedia and Wikimedia Commons (looked up in the user's own browser) have
no photo that names it, the app asks `/api/ai/photos` with the building's name. The function runs one small request on
Claude Haiku 5.5 with web search (at most `PHOTO_SEARCHES`, 2, searches) for pages about that building, puts them in
order (architecture and design sites and award pages first, the architect's own site next, news and event pages last),
and reads up to eight of them itself, four at a time, until it has enough pictures (http and https only, public
addresses only, robots.txt obeyed, 8 seconds and 800 KB a page, a StoreyBook User-Agent). It keeps pictures (JPEG, PNG
or WebP, at least 700 px wide, under 3 MB) whose page title, heading, caption or alt text names the building, drops
pictures of people, an event or the inside by their alt text, caption or file name, and fetches at most two from one
page. One more Haiku call looks at up to eight of them together and keeps the ones that show the OUTSIDE of the
building, most of the building first. The answer has up to four photos, each with its page, and `dropped`: every
picture left out with the reason. If that look fails, the photos that passed the text checks are sent as before. About
US$0.025 a lookup (the searches are US$0.02; the tokens of both Haiku calls, the photos at about 1,600 tokens each, cost
a fraction of a cent). It counts as one quick request. Nothing is cached or stored: the photos go to
the model for that one request, and the user sees a small thumbnail and a link to each page in their own chat.

## Design from requirements (POST /api/ai/design)

Attach requirements on the Claude tab, in any form (Excel, Word, PDF, text, several files, with or without drawings), and
send. The app uploads the original files (`/api/ai/upload`) and starts a design job on the **design agent**: the same
Claude Managed Agent as drawing import, on Claude Opus 5.5 at high effort with a Python sandbox.

- It reads every file in full with Python (every Excel sheet, Word tables, PDF pages, pictures) and works out a brief:
  spaces, quantities, areas, people, zones, floors, site limits, adjacencies.
- If something that changes the design is missing or contradictory, it **asks in the chat first**: up to five short
  questions, each with the assumption it would otherwise make. The answer typed in the chat box goes back to it
  (`/api/ai/design/reply`); **Use its assumptions** tells it to carry on.
- It then designs the building, works the layout out with Python and checks it, and answers with the brief and
  StoreyBook commands. StoreyBook runs them as a preview, sets the Brief, checks the result against the brief and its own
  rules, and sends the problems back for one round of fixes (Settings > Check its own work).
- Each design counts once against the 5 agent jobs a day (20 on preview sites), shared with drawing imports, and is capped at **$5**
  (`DESIGN_BUDGET_CENTS`). Sessions show in the Claude Console under Managed Agents > Sessions, titled
  "StoreyBook design from requirements".

StoreyBook's own Excel requirements form is still read by StoreyBook itself, into the Programme; any other Excel goes to
the AI as its tables.

## Drawing import (POST /api/ai/import)

When someone attaches floor plan drawings and asks StoreyBook to build them, the app sends a sharp copy of each sheet
(up to 3200 px; every page of a PDF and every picture, eight sheets at most) to `/api/ai/import`. By default a
**drawing-reader agent** reads them: a Claude Managed Agent session on Claude Opus 5.5 at high effort, with a Python
sandbox. It finds every floor plan among any elevations and sections, reads each plan's level from its title, measures
the wall lines and one written dimension in pixels with image tools, and sends a draft. Then it always runs a
**checking pass**: it draws its trace over the drawing, compares the two region by region with zoomed crops (missed
walls, invented walls, doors and windows with no symbol), checks that every room name sits in a closed space, and
answers. Each plan is traced once as a whole; crops are for checking only, so no walls are doubled at tile joins, and
the function merges any wall that was still traced twice. Doors and windows are reported only where their symbol is drawn. The function then works out the scale from that dimension in code and checks the result. The
answer follows `docs/geometry-schema.md`.

- **Nothing to set up by hand.** On the first import the function creates the agent ("StoreyBook design agent"; an existing "StoreyBook drawing reader" is renamed and updated in place) and
  its environment ("storeybook-drawing-reader") in your Anthropic account and keeps their ids in the `LIMITS` KV
  namespace. If the agent's instructions change in a later release, it updates that agent in place.
  A preview site has its own agent, "StoreyBook design agent (preview)", with its own sandbox and saved ids, so nothing
  tried on a preview changes the agent the live site uses.
- **Managed Agents must be available to your API key's organization** (it is a beta). If it is not, imports fail with
  a message saying the drawing reader could not start; set `IMPORT_MODE` below to keep imports working.
- **It runs in the background.** The app starts the job, asks every 4 seconds how it is going, and shows the review
  when it is done, usually within a few minutes. People can keep working meanwhile, and Stop ends the session.
- **Cost:** each import is capped at **$5 for each sheet** at list price (`IMPORT_BUDGET_CENTS`, so at most $40 for
  eight sheets), covering Opus 5.5 tokens and sandbox time ($0.08 an hour). It counts once against the daily 5 imports;
  an import that fails is given back. **At the cap a draft still comes out:** the app shows the trace the agent sent
  before checking, marked "not fully checked". Only a job that reached the cap before its first draft fails.
- **Watching it work:** every import is a session you can open in the Claude Console under Managed Agents > Sessions,
  with each crop, measurement and check it made. Sessions are kept until you delete them there.

To read drawings with one direct Opus 5.5 call instead (thinking on, high effort, plus a second checking call), add
the Pages variable `IMPORT_MODE` with the value `messages` and redeploy. It is quicker and cheaper but less exact on
large sheets.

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
