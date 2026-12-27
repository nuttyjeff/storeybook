# Decisions waiting for the owner

Newest first. Each entry: the question, the options, my recommendation, and what I did meanwhile. The owner answers in the conversation or by editing this file; answered entries move to the bottom.

## Open

### BL1. Blocks on a site: four starting numbers (24 Dec 2026)
- **What it is.** The new "Site of several blocks" (menu, under My plans) sets several buildings on one site. Four numbers had to be chosen to start with. None is from a building code, and none says anything about safety.
- **Where it shows.** A block with nothing drawn in it yet is a dashed rectangle of **20 x 12 m**. Blocks set side by side stand **10 m** apart (the figure the site plan already uses between buildings). A site holds up to **20 different designs** and **100 placed blocks**, copies counted; past that the app says so and adds nothing.
- **Why it came up.** The app needs a size to draw before there is a plan, a gap so that blocks do not land on each other, and a limit so that one file stays quick and small.
- **Options.** (a) Keep these. (b) Other sizes, for example a gap that suits the camps you have in mind. (c) Lower limits if phones turn out slow.
- **Cost or risk.** None in money. The 10 m gap could be mistaken for a fire separation; the panel says it is a starting value and that fire separation between blocks is not checked.
- **Can it change later?** Yes, all four stand in one table in the code; sites already made keep their own places.
- **Recommendation:** keep. **Meanwhile:** built with these.

### BL2. Where blocks behave differently from SketchUp components (24 Dec 2026)
- **What it is.** A block is worked as a component is in SketchUp: move, copy and turn it as anything else, double-click to go in, Esc or a click outside to come out, copies change together, Make unique. These are different:
  1. **A building is not stretched, flipped, exploded or pushed and pulled in 3D.** SketchUp does all of these. Here a stretched building would have rooms and stairs of the wrong size. The app says to open the block and change it there.
  2. **Going in zooms to the block and shows its own floors**, with the neighbours in grey on the ground floor. SketchUp leaves the camera where it is.
  3. **The first change in a block that has copies asks once** whether to change them all or make this one unique. SketchUp changes them all without a word.
  4. **A block is turned square inside.** You draw it with its walls level even when it stands at an angle on the site; the neighbours are turned instead. SketchUp keeps the angle.
  5. **In 3D the site shows each block as a plain shape at its height.** Its floors and windows show when you open it. The next stage draws them in full on the site.
  6. **A site cannot stand inside a site.** SketchUp nests components as deep as you like.
- **Options.** Keep them all, or name the ones to bring closer to SketchUp. Number 3 is one line to take out; number 4 is a large piece of work.
- **Cost or risk.** None in money. The risk is only that a SketchUp hand is surprised; the app says each one where it happens.
- **Can it change later?** Yes. Files are the same either way.
- **Recommendation:** keep all six. Number 3 prevents the mistake SketchUp users know best: changing every copy without meaning to. **Meanwhile:** built this way.
- **K1. Starting rooms for schools, shops, laboratories and clinics.** (25 Dec 2026)
  - *What it is.* When someone asks for a building and names no rooms, the app starts with a list of its own. These sizes are mine. They are not rules and no source was read for them.
  - *Where it shows.* In the brief, each marked as assumed with a Change button, and then on the plan.
  - *School.* 10 m² a pupil and at least 1,500 m² in all, about 1,600 m² a floor. Dining 1.9 m² a seat. At most 18 desks in a staff room. 600 pupils gives 24 classrooms on four floors.
  - *Shop.* Store 10% of the floor (supermarket 18%), 10 to 300 m². Supermarket cold store 3%, 10 to 60 m². From 150 m², an office of 10 m² and a staff room of 12 or 20 m². One storey up to 2,000 m². A supermarket with no size gets 400 m² of sales area.
  - *Laboratory.* 20 people if not said. One 60 m² laboratory for every 8 people, write-up rooms of up to 8 desks, equipment room 20 m², chemical store 12 m², reception 15 m², locker room and pantry 12 or 20 m² each, an office, a meeting room and a store.
  - *Clinic.* With only an area given, about one consultation room for every 20 m² left after stairs, lifts and toilets. Hospitals are still not designed: a clinic is offered, with wards, theatres and emergency named as left out.
  - *Office.* To fit every desk, the floor may grow to at most 2.2 times its starting size. 40 people on two floors comes to 18.9 m² a person, over your 13 m², because stairs, lifts and toilets weigh more on a small floor. The reply says so.
  - *Options.* (a) Keep these. (b) Name the ones to change. (c) Ask someone who plans schools or laboratories to correct the list.
  - *Cost and risk.* None in money. A wrong start gives a first plan that is too big or too small until the person changes it. Changed at any time; saved plans stay as they are.
  - *Recommended.* (a) now, and (c) when you know someone to ask.
  - *Meanwhile.* (a).
- **X1. How the see-through building looks, and how long Play runs.** (25 Dec 2026)
  - *What it is.* X-ray in the Building view draws walls and glass faintly and every duct, pipe and cable tray solid, on every floor. Play puts the building together in six steps: floors and rooms, structure, air, water and fire, power and data, outside.
  - *Where it shows.* The X-ray tick box and the Play button in the bar of the Building view.
  - *Why it came up.* The strengths and times were set by eye. Nobody has published figures for this.
  - *Starting values.* Rooms and outside walls about 5% solid, structure 30%, slab edges 60%. A pipe is never thinner than 1.5 pixels on screen. While the view turns, pieces under 30 cm are left out, back a quarter of a second after it stops. Play takes about 12 seconds.
  - *Options.* (a) Keep these. (b) Stronger walls: the building's shape reads better and the services less well. (c) A longer Play, about 20 seconds: easier to follow, slower to sit through each time.
  - *Cost and risk.* None in money. Two short tables in the code (BX_SET, BX_STEP), changed at any time. No saved plan changes.
  - *Recommended.* (a), and adjust after you have used it on main.
  - *Meanwhile.* (a).
  - *Different from SketchUp.* SketchUp's X-ray makes every face see-through. Here the services stay solid, because they are what the view is for.
- **BR1. How close counts as "met" when a design is marked against the brief.** (25 Dec 2026)
  - *What it is.* Every design is now marked line by line against what the person asked for: met, not met with the reason, or cannot be checked. Counts (people, storeys, rooms, car spaces) must be reached in full. Sizes need a margin, because a floor is drawn to whole column bays and a room to its neighbours. No rule gives these margins; they are mine.
  - *Where it shows.* In "Brief: 7 of 9 met" beside Accept, in the list it opens, in the Review tab, and in what a linked AI is told.
  - *Starting values.* Total floor area within 10%. A room is met from 90% of the area asked for. Site area within 3%. Setback within 100 mm.
  - *Options.* (a) Keep these. (b) Tighter, such as 5% for areas: more lines read "not met" although nobody would redesign for it. (c) Wider: a building noticeably off what was asked would read as met.
  - *Cost and risk.* None in money. One table in the code (BRIEF_TOL), changed at any time; no saved plan changes.
  - *Recommended.* (a), and look again after the first real AI runs are scored.
  - *Meanwhile.* (a).
- **BR2. How much a linked AI may ask, and how often it may try again.** (25 Dec 2026)
  - *What it is.* When a person asks Claude or another linked AI for a building, StoreyBook now sends back the questions still open, for the AI to put to the person. After the design, the AI sees what is not met and may correct it.
  - *Where it shows.* In the person's own AI chat.
  - *Starting values.* At most three questions at a time, those that change the building most first. Three rounds of questions at most on a floor that exists, as with the cards in StoreyBook. Three designs at most for one request, and no further one when the marks did not rise. A whole building that takes over 20 seconds answers "still drawing" and the AI asks again; the finished report is kept for 10 minutes.
  - *Options.* (a) Keep these. (b) One question at a time: easier to answer, but many more messages. (c) All questions at once: fewer messages, but a long list many people will not finish.
  - *Cost and risk.* Each round is a message in the person's own AI and counts towards their own allowance there, not ours. One table in the code (AIC_BRIEF, AIC_RUN), changed at any time.
  - *Recommended.* (a).
  - *Meanwhile.* (a). "You decide" is always an answer, and every value then taken is named as assumed.
- **L1. Timber as the starting look of low offices.** (25 Dec 2026)
  - *What it is.* A building designed from a sentence now gets an outside. When the person asks for none, the app picks one by kind, height and shape. A one or two storey office gets timber boards upstairs over a glass ground floor; a community building gets it up to four storeys.
  - *Where it shows.* In the Building view, and in the brief as "Outside: ..., a starting choice" with a Change button.
  - *Why it came up.* Timber on the outside of a building is limited by fire rules in many cases. The app has not read a Singapore rule on cladding and checks none, so its own first choice could be a wall that a fire officer would question.
  - *Options.* (a) White walls as the start for low offices, with timber only when asked for. Safer, a little plainer. (b) Keep timber, and say in the brief that fire rules for cladding are not checked. Looks better, but the app then suggests something it cannot check. (c) Keep timber and say nothing. Not advised.
  - *Cost and risk.* None in money. Either can be changed in one line, at any time; plans already drawn keep their look.
  - *Recommended.* (b): the look is a picture for a first design, the note is honest, and one press changes it.
  - *Meanwhile.* Timber is kept, and the note is added to the brief.
- **Z5. Updating the AI Connector program on Cloudflare.** (25 Dec 2026)
  - *What it is.* The small program on Cloudflare that passes messages between a person's AI and the open plan. It also tells the AI what StoreyBook can be asked. Its list has no site, height limit, shape, look, car park or "whole building".
  - *Where it shows.* In the person's own AI, such as Claude: it could then ask for what is missing in the brief and design the whole building in one request.
  - *Options.* (a) Update it on the preview site once the brief work is on main. (b) Leave it: a linked AI then keeps its short list and designs floors only.
  - *Cost and risk.* One file changes. No new secret, limit, address or cost. The live site stays shut. Someone already linked may have to refresh the connector once in their AI. The old version can be put back.
  - *Recommended.* (a).
  - *Meanwhile.* Nothing is changed on Cloudflare.
- **Q1. Starting sizes of the CMPB-like entrance on a plot.** (24 Dec 2026)
  - *What it is.* The civic look on a drawn plot now gets a front like the CMPB's: a sand-coloured block over a deep porch, two low wings that end in large folded walls, a wide planted stair between them, a canopy and a paved forecourt. It is like the CMPB and not a copy. On a small plot parts shrink or go, and the app says what was left out: first the wide stair, then the wings, then the block.
  - *Where it shows.* Type "Design a building like the new CMPB building in Singapore, on this plot." to the assistant, or press Build on this plot and pick the civic look.
  - *Why it came up.* No published dimensions were used. The sizes were set by eye. The block is about a quarter of the wall behind it, 28 m wide at most. It stands 4 to 10 m forward, 8 m at most without sprinklers, and rises 2.6 to 6 m above the roof line. The porch is two floors high, or three from 5 storeys, and up to 7 m deep. The way in is 12 m wide at least. The stair is one storey high and up to 16 m long. The low wings are 9.4 to 36 m wide and one storey high, or two from 4 storeys. When you do not say, the assistant assumes 6 floors, a 3 m setback and 4 m from floor to floor.
  - *Options.* (a) Keep these and adjust after you have used it. (b) Name the sizes to change. (c) Give a drawing with real sizes, which would be the closest match.
  - *Cost and risk.* None in money. They are drawing sizes and not code rules. They can be changed at any time; buildings already drawn keep their shape.
  - *Recommended.* (a).
  - *Meanwhile.* These sizes are in use.
- **Q2. How many stairs a long open floor gets.** (24 Dec 2026)
  - *What it is.* The civic look on a six-sided test plot of about 16,600 m² has 14 stairs and 5 lifts at 6 floors. You noted before that it draws many. Until now it also drew a lift beside every stair; now lifts stand about 45 m apart.
  - *Where it shows.* On every floor of a building made with the civic look on a plot, before its rooms are drawn.
  - *Why it came up.* With no rooms yet, every part of a floor is kept within 22.5 m walk of a stair without sprinklers, or 37.5 m with them. That is half of the two-way travel distance in rule ARC-41. The 45 m between lifts is a starting value: no rule in use says how many lifts a building needs.
  - *Options.* (a) Keep it: more stairs than you may need, but the plan still holds once rooms are drawn. (b) Assume sprinklers from the start: fewer stairs, but the design then relies on sprinklers. (c) Ask the fire consultant for another starting distance for open floors.
  - *Cost and risk.* Each stair takes floor area. Fewer stairs without a source could fail the fire rules later. It can be changed at any time, for new buildings.
  - *Recommended.* (a) for now, and ask the fire consultant about (c).
  - *Meanwhile.* The distance is unchanged.

- **26 Dec 2026 · DD1. The words the finishes schedule starts with, and how rooms are numbered.** *What it is:* set 2 of Drawing sheets now has a finishes schedule (sheet A-605: floor, walls, ceiling and skirting of every room), and every room has a number on the plans. *Where it shows:* menu ⋮ > Drawing sheets > 2 Detailed design, and in Details with a room selected. *Why it came up:* until somebody chooses a finish the schedule has to say something, and a number has to follow some pattern. *What I did meanwhile:* a room starts with a plain word by the kind of room (an office: carpet tiles, paint, mineral fibre tiles, painted timber; a toilet: tiles). Each such word has a star, the sheet says it is a starting value of this app and not a rule, a product or a price, and nothing is written into the plan. Rooms are numbered by floor, from the top left: 101, 102 on L1, 201 on L2, B101 in the basement. A number typed for a room stays; the others move up when a room is added. *Options:* (a) keep both as they are, recommended: the sheet is useful at once and nothing is claimed; (b) leave finishes blank until somebody types them: nothing to mistake for a choice, but an empty sheet at first; (c) give me your own list or your own numbering pattern, and I put it in. *Cost and risk:* none to run; the risk of (a) is that a reader misses the star. *Can it change later:* yes, at any time, and what people typed is kept.

From the plan for the AI agents and their tools (26 December 2026). None of these stops work.

**AG1. How should a whole building from your AI arrive?** When someone asks their AI for a building, the AI can draw floors, structure and services in one go, or stop after the floors. It shows at the bottom of the plan, where Accept is. *a. All at once, one Accept, then corrections. b. Floors first, Accept, then the engineers work. c. The AI asks each time.* With a, a person who dislikes the floors has waited some minutes for services drawn on them; it costs no money. With b, people see the floors early but a free AI account may run out before the end. Can be changed at any time. **Recommended: a, and b whenever the person says "step by step".** Taken meanwhile: a.

**AG2. Will you, or a colleague, try it with a free Claude account?** Most people who see the film will have a free account, and nobody knows how far one gets: Anthropic publishes no number. We cannot make or use an account. It takes linking StoreyBook on the preview and sending one sentence. *a. Yes. b. We go on without knowing.* **Recommended: a, once the first slice is on the preview.** Until then we do not say that it works for free accounts.

**AG3. What may the app's own Claude spend on one building on the live site?** This is the second way in, for people with no AI account of their own; it is paid by your API key. The live site allows 50 requests a day for each address, and five agents need more for one building. *a. Keep it off the live site. b. Count a building as one job, with a stop in dollars and a number a day. c. Raise the 50.* On paper a building costs US$0.90 to 2.40; not measured. **Recommended: a until it has been scored on a Monday (4 January at the earliest), then b with a stop at US$4.** Taken meanwhile: a.

**AG4. May a picture of the plan go to the person's own AI?** The words and sizes of the plan go there already. A picture lets the AI see mistakes that figures miss, such as a door hidden behind a cupboard. It also shows the plan at a glance to the company behind that AI, which matters most for a camp. Maps, kit pages and drawings laid under the plan would never be in it. *a. A switch for each AI, on from the start. b. The same switch, off from the start. c. No pictures.* **Recommended: b.** Some people will not find the switch, and their AI then judges by figures only. Nothing is built yet.

**AG5. How many toilets and showers where people sleep?** No rule in use gives a number for a barracks or a hostel, so a floor of 108 men gets the toilets of an office floor. *a. We read a public Singapore source and bring you a draft rule to approve. b. A starting value, called that. c. The person is asked each time.* **Recommended: a, with b until then.** Taken meanwhile: b, and the draft is written, for you to approve or change: `docs/rules-drafts/sleeping-sanitary.md`. It comes from the Ministry of Manpower's licence conditions for foreign employee dormitories (29 October 2026): one toilet, one shower and one wash basin for every 15 residents where they are shared (the older set), and for new dormitories one of each for every 6, inside the room. No public Singapore source was found for hostels or barracks, so for those either number is only a comparison. In the app: the Review tab says "Should fix" where a floor has fewer than one of each for 15 people, and calls the 15 a starting value and not a rule. Nothing is added by itself. *Your choice: 1. use 15 as the check (recommended, it is the only public number for shared toilets). 2. use 6, which more than doubles the toilets and so the floor. 3. no number: only say how many there are.* It can be changed at any time.

## Answered

- **26 Dec 2026 · Where the intelligence is.** The owner: "the intelligence ahould be the AI agents we build for it, be it in claude API or through enabling agents via AI MCP. storeybook shall simply hold the tools for AI to execute. the tools and AI Agents are what we have to refine." Written into CLAUDE.md. Taken meanwhile, can be undone: the free Built in designer stays, as a tool the agents may call and for people with no AI; its reading of sentences is not grown further.
- **26 Dec 2026 · Who reads a sales kit.** The owner: "i don't need the app to read the kits, i need the AI to read the kits and then translate them to requirements for the app to build". So the person's AI looks at the pages and writes the requirements; StoreyBook checks that they add up, the person confirms, StoreyBook draws. The app's own reading of words only helps to find pages. No paid reading through our own service. How the kit reaches the AI is between the person and their AI (the owner: "AIs will always prompt the users to upload their kits via a different way like providing a link anyway - so no issue"): StoreyBook passes no pages on.
- **26 Dec 2026 · Version number.** The owner: "with this much addition to the code it should really be v6 not 5.2", then "just change to 6.0.0 now, re live the app. assume 5.2.0 was never meant to go live". Live as 6.0.0 since 23:17 Singapore time (PR 108). Where older notes say 5.2.0, read 6.0.0; where they say 5.3.0, read the next version, 6.1.0.
- **26 Dec 2026 · 5.3.0 widened.** The owner: "for 5.3.0, continue with the full bug hunt, fix everything, they release can wait. also keep working on the AI assistants to improve them and also the building condo from sales kit - add functions to the app where necessary. the details menu on the right also needs some organisation, lets have a whole app organisation management and rethink how we want people to use the app too. some menus like floors are just WAY too long". Four more sales kits given for tests (private). The bug fixes and the 3D speed fix go into 5.3.0, not a 5.2.1, unless the owner asks for one.
- **26 Dec 2026 · Release 5.2.0.** The owner: "release 5.2.0 without it" (their own test of a linked Claude). Live 22:42 Singapore time, with the LINK setting under Production.
- **26 Dec 2026 · How much is tested before a merge.** Asked: match the test to the change for merges to main, and keep the full test for releases to the live site. The risk told: a fix can break an area nobody expected and reach main before the full test finds it. The owner: "yes, switch to that rule". Written into CLAUDE.md. Can be changed back at any time.
- **26 Dec 2026 · Release 5.2.0 and the connector on the live site.** Asked: the go to add the connector's setting to the live site in Cloudflare and release 5.2.0, once the full test passes and the owner's own Claude test works. The owner: "yes, go ahead once the tests pass". Covers this release and this one Cloudflare setting (LINK under Production) only.
- **26 Dec 2026 · 5.3.0.** The owner: after 5.2.0, everything a condominium has (pool, gym, tennis court and so on), so that one can be built by uploading a sales kit.
- **26 Dec 2026 · RH3. HOM-52 and HOM-54.** The owner: "yes use both". HOM-54 as corrected.
- **26 Dec 2026 · Pace.** The owner: use as many agents as help until 3 January 2027, look for bugs, and come as near to the goal as possible.
- **26 Dec 2026 · RH1 and RH2. The drafted rules for flats and condominiums.** The owner: yes. All 28 fire and safety barrier rules, and the 55 others except HOM-52 (how long a block may be) and HOM-54 (pools from the boundary), which are read again first. Homes only, for now, the owner's to change, rule by rule. Goes with it: existing rules that read wrongly for flats get a line saying what flats need. Read by an AI, not by a professional. **Done 26 Dec 2026:** 81 rules in `docs/rules/homes.md`; ten rules for all buildings have a line for homes. No AI uses them yet: StoreyBook cannot be told that a building is homes.
- **26 Dec 2026 · HM1. When to build homes.** The owner: "task for next week, post 5.2.0 - the ability to design identical condos ... i will pass you more sales kits until you can design all of them well." So all of homes is next after 5.2.0 (not the recommended small step). Order and pass marks: BACKLOG.md, "Condominiums from sales kits".

- **26 Dec 2026 · CP1. A whole building pasted from someone's own AI.** The owner: ask questions first (not the recommended option). On an empty plan StoreyBook asks its brief questions before anything is drawn. It was told to the owner that a design pasted before the questions are answered is then not used, and StoreyBook designs from the brief. **Built for 5.2.0:** "Copy prompt" for a new building also asks first, and the request it copies carries the answers, so that an in-house AI can still design. An answer to such a request is drawn as a preview, because the questions have been asked.
- **26 Dec 2026 · SH1. A linked AI may move your screen.** The owner: a switch for each linked AI (not the recommended option). **Built for 5.2.0:** each linked AI has "May move my view". Off: its shows are only offered with "Show me" and "Not now". On from the start, and said where the AI is linked; that start is a default of ours, to be confirmed by the owner.

- **25 Dec 2026 · What 5.2.0 holds.** The owner: "i want all to be shipped in 5.2.0", naming the new assistant layout.
  - **So 5.2.0 waits for all of these:** the assistant as Chat, Consultants and Connection; five ways to connect in this order: Built in, Ollama, Claude API, AI Connector (MCP), Copy and paste; the five ready-made AI consultants and their notes; the saving faults, with the old-file fix once meant for 5.1.2; room names that stay on their own floor; the flicker fix; everything by talking as far as it is built; and what is on the preview already.
  - **Still needed before it goes live:** a full test pass, the owner's own test with Claude on the preview, and their go for the release.

- **25 Dec 2026 · Which ready-made consultants there are.** Decided by the owner after watching the film: "plumbing and fire is under mechanical"; "ignore reviewer - doesn't really match with typical construction consultant's role"; and it must be clear that they are not real people.
  - **So:** five, named "ready-made AI consultants": Architect, Facade designer, C&S engineer, Mechanical engineer (air, plumbing and fire), Electrical engineer. In the app, the consultants' notes and the film.
  - **What stays:** the Review tab and every clash check, shown as StoreyBook's own checks.

- **25 Dec 2026 · LV1. A small fix for the live site now (5.1.2), or wait for 5.2.0?**
  - **What it is.** My plans is the list of designs StoreyBook keeps in the browser. On the live site (5.1.1), opening an older saved file of a design replaces the newer copy in My plans, with no question and no message.
  - **Where it shows.** Open a plan file saved some days ago whose design has been worked on since. Nothing tells the person.
  - **Why it came up.** A review of the saving code on 25 Dec. Tried on the live site with a sample plan: My plans held the design with 5 rooms; after its older file with 2 rooms was opened, it held 2. On the preview site it keeps 5 and the older file opens as a copy.
  - **A. Fix it now as 5.1.2 (recommended).** One small change to live: when an opened file differs from the copy in My plans, it opens as a separate plan. Nothing else changes for users. It costs one more full test pass and a release.
  - **B. Wait for 5.2.0.** No extra release. People on the live site can still lose work this way until then. 5.2.0 waits for the assistant, the saving fixes and the owner's own Claude test.
  - **Risk and changing later.** Low: 5.2.0 replaces it with the fuller version. Work already replaced cannot be brought back by either.
  - **Meanwhile.** B. Live is untouched.
  - **Answered by the owner, 25 Dec 2026:** make the one fix, test it fully and release it to the live site as 5.1.2.
  - **Changed by the owner later on 25 Dec 2026:** do not release 5.1.2 by itself; wait until the new work is done and ship it together, as 5.2.0. Until then the live site (5.1.1) keeps the fault. The tested fix is commit c09e705, not pushed.

- **25 Dec 2026 · BD1. Starting sizes for camps, barracks, hostels and short requests.** Kept: one trainee for every 25 m² of a camp (22 m² over 4,000 m²), one bed for every 14 m² elsewhere, shared rooms per bed, over 1,000 m² with nothing else said is a new building. Starting values, shown as assumed with Change beside them; no military requirement. (owner)
- **25 Dec 2026 · BD2. Spacing of beds, lockers, showers, laundry and serving counters.** Kept: single beds where they fit with a locker each, bunks where they do not. The figures are in the code (search BD2) and can be changed. (owner)
- **25 Dec 2026 · AL1. The assistant in three places: Chat, Consultants, Connection.** The owner, from the pictures: build it. (owner)

- **25 Dec 2026 · What the work is for, and its order.** The owner's words are in CLAUDE.md, "Who it is for, and what comes first": early design by colleagues and people with a plot; the AI consultants are the most important part; offices and military buildings first. Not answered, so assumed: schematic design before detailed design.
- **25 Dec 2026 · How long the continuous work runs.** The owner: "keep running. Keep improving the app nonstop. I'll let you know when to stop." The two-day end (25 Dec, 19:30) no longer holds. The other rules stand: release, AI spending, code and cost rules, keys and Cloudflare stay the owner's.
- **25 Dec 2026 · Setback on a drawn plot.** The owner: "in the brief when drawing a building on a plot of land, do ask if a setback from the drawn plot is required." The app assumed one without asking. It becomes a question.
- **25 Dec 2026 · Q2. Stairs on a floor with no rooms yet.** The owner: "design according to fire code." The half distance the app used is stricter than the code. SCDF Fire Code cl. 2.2.6b (rule ARC-06, in use): the straight line to an exit is at most two thirds of the travel distance on a floor not yet divided. With it: the number and width of stairs for the people on the floor (ARC-10) and the distance between exits (ARC-45).
- **25 Dec 2026 · Q1. Sizes of the CMPB-like front.** Kept.
- **25 Dec 2026 · BR1. How close counts as met.** Kept: total area within 10%, a room from 90%, site area within 3%, setback within 100 mm. Look again after the first real AI runs.
- **25 Dec 2026 · BR2. How much a linked AI may ask.** Kept: three questions at a time, three designs at most.

- **25 Dec 2026 · Z5. The AI Connector program.** The owner: yes, update it for the preview. On looking, nothing had to be uploaded: the four files that run on Cloudflare are the same as those uploaded on 24 Dec. The part that changed (`mcp.js`, the list the linked AI reads) runs with the website and has been on the preview since PR 102. The entry was wrong to say that Cloudflare had to change.
- **25 Dec 2026 · L1. Low offices start with white walls, not timber.** Timber only when asked for. No fire rule on cladding is read or checked.
- **25 Dec 2026 · K1. Starting rooms for schools, shops, laboratories and clinics.** Kept as they are for now. The figures are in the code (480-interview-e-kinds.js, 468-arch-plan.js) and stay marked as assumed.
- **25 Dec 2026 · X1. X-ray and Play.** Kept: faint walls, 12 seconds.

- **I6, I7 and X8 (changed). Military plans and AI.** (24 Dec 2026) "no warning needed. these are just sample layouts and a real camp layout is never intended to be used here. don't limit what ai can do". The block, its word list, its switch, the tick, the question "Is it a military camp?" and every warning are taken out. AI works on a camp as on any plan. One line stays in the site notes: checked against Singapore civilian codes.
- **I8. How large should a small office be?** (24 Dec 2026) "for pure office space, multiply the pax by 13sqm". The floor area of a pure office, when the person gives none, is 13 m² a person, shown on the brief card as a starting value that can be changed. It replaces 1.5 times the area of what stands in it. Built in the batch after this one; the smallest floor the planner can draw is still about 220 m².

- **24 Dec 2026 · I1. Question cards on an existing floor.** Owner: three at most. The rest is assumed and marked, with Change beside it.
- **24 Dec 2026 · I2. Auditorium seat rows.** Owner: keep the marked starting value until a public Singapore source is read and brought to the owner.
- **24 Dec 2026 · I3. Auditorium floor.** Owner: flat for now, and said so.
- **24 Dec 2026 · I4. Multi-storey car park in the elevations.** Owner: leave it out until it is a full building.
- **24 Dec 2026 · I5. Limits on a connected AI.** Owner: keep the starting values for the trial, then adjust from what it felt like.
- **24 Dec 2026 · R1. What the next release waits for.** Owner: "wait for new assistant. i want to test the new assistant linked to claude via MCP, that's the main piece". Release 5.2.0 waits for the new assistant and for the owner's own test of it linked to Claude on the preview site. The live site still needs the owner's go at that time.
- **24 Dec 2026 · C1. Desks beside columns.** Owner: keep it clear. The app says how many places are lost. The 225 mm gap is a starting value, not a rule.
- **24 Dec 2026 · C2. Accepted floors when the whole building is designed.** Owner: leave the desks. The report card counts desks with a column in them.
- **24 Dec 2026 · B1. Plant on a site with several blocks.** Owner: each block its own. The site page says that nothing is shared.
- **24 Dec 2026 · B2. Drawings for several blocks.** Owner: one set, numbered 1-A-101, 2-A-101 and so on, with a tick to print a single block.
- **24 Dec 2026 · B3. The Campus window.** Owner: replace it when ready. It goes only after the new site does everything Campus does and old Campus files are shown to look the same.

### Pill look, the new assistant and the name of the connector (24 Dec 2026)
- **Owner's words:** "happy with the pill. new assistant mockup is great. i like it. but Use your own AI should be changed to soemthing like AI MCP - a noun."
- **Applied:** the pill look goes to main once its checks pass. The new assistant is built as in the mock-up. In its list of AIs, "Your own AI" becomes "AI Connector (MCP)": the name the owner gave the service, with MCP, the standard it uses, beside it. Only a label, so it can be changed at any time.

- **25 Dec 2026 · C1. No costs from the AI for now.** Owner: "users can add costs/gfa themselves. ai does not help with costs for now until i change my mind." The cost plan with the person's own rates stays, and all quantities; no published price range, no Cost consultant. This goes over AC1 (no price for an office under 10 storeys) and answers W1 (windows on an all-glass building stay as billed until costs come back). (owner)
- **25 Dec 2026 · AC3. Monday's test: consultants first,** up to US$5 of the US$10. (owner)
- **25 Dec 2026 · AC4. No real architect or engineer marks the notes for now.** The scorecard says so. (owner)
- **25 Dec 2026 · AC5. What StoreyBook's own AI consultants may cost.** Asked for a limit, the owner said "ignore cost for now." No new limit is set; the present one per internet address stays. To be raised again before they go live. (owner)
- **25 Dec 2026 · SB1. "You decide" for the setback: the two answers stay as they are.** (owner)
- **25 Dec 2026 · ST1. Stairs: keep to the approved rules, no spare stair.** A qualified person confirms the number. (owner)
- **25 Dec 2026 · AC2. A barracks shows its area, "no published rate" and a box for the person's own rate.** (owner)
- **25 Dec 2026 · Z2. The AI Connector goes live with 5.2.0,** "after we fixed a few cosmetic bugs with the ai assistant". It still needs the owner's own Claude test and their go for 5.2.0. (owner)
- **25 Dec 2026 · F1. The film ends with the web address and the code.** No price, no sign-up. (owner)
- **25 Dec 2026 · RC. Ready-made consultants.** Their switches steer a linked AI only, not "Design the whole building"; the Architect is told to leave the outside to the Facade designer but is not blocked; at most eight agents have an AI of their own. Taken by Claude, can be changed. (default)
- **24 Dec 2026 · Z1. AI Connector trial on the preview site.** Owner: "go for it. add the extra program on cloudflare using the mcp". Preview site only, with a limit on floods of requests. The live site needs a separate approval.
- **24 Dec 2026 · Z2. Who tests it.** The owner, with a short step list from Claude.
- **24 Dec 2026 · Z3. Starting wall types.** Owner: keep them (brick outside, concrete core and basement, block round wet rooms, drywall between other rooms).
- **24 Dec 2026 · Z4. Report card.** Owner: mark down for unusable desks and for each thing asked for and not drawn.
- **24 Dec 2026 · X3. Camps.** Owner: one building for now, said on the first card. Several blocks on one site is the next large piece of work, ahead of the full multi-storey car park.
- **24 Dec 2026 · X7. A brief from a person's own AI.** Owner: the person confirms it in StoreyBook.
- **24 Dec 2026 · X8. Military camps and AI.** (Replaced the same day, see the top of this list.) Owner: AI off unless the person turns it on, with the warning at that switch.
- **24 Dec 2026 · X9. Starting values in the interview.** Owner: use them, marked as assumed.
- **24 Dec 2026 · Y1 to Y3. Pill look.** Owner: fields keep a thin outline; the phone bar floats; the assistant's tabs become one menu.
- **24 Dec 2026 · X2. Height limit.** Owner: one figure for the site to start. Several limits by part of the site stay in the backlog.
- **24 Dec 2026 · X4. A car park with no number given.** Owner: draw 20 spaces, marked as assumed.
- **24 Dec 2026 · X5. Multi-storey car park.** Owner: a full building, with structure, services and cost, in a plan of its own; not an outline first. Until it is built, the outline that already exists is drawn and says what it lacks.
- **24 Dec 2026 · X6. "Ask first" switched off.** Owner: the questions are skipped, the filled-in brief is still shown to confirm.
- **24 Dec 2026 · V4. Wall types, four small choices.** (1) A rate typed for a wall with no type carries over to brick, block and the others, marked "your rate for Partition, 150 mm", until a rate is typed for that type. (2) A new plan starts with the wall thickness last set in this browser, or 150 mm. (3) Typed words and the assistant leave locked walls alone and say so. (4) "block" in Search still opens the Shape tool, an older shortcut; "block wall" opens Wall type. Taken by Claude, can be changed. (default)
- **24 Dec 2026 · V3. What restoring a snapshot leaves alone.** Restoring brings back the whole plan except two records: review issues accepted with a reason, and the list of revisions already issued. Bringing those back could erase the record of a drawing that was sent out. The message says so. Taken by Claude, can be changed. (default)
- **24 Dec 2026 · V2. A floor too small for the building asked for (such as 14 x 10 m).** The run stops, gives the size needed and leaves the brief open. A size a person typed is never changed without asking. Taken by Claude, can be changed. (default)
- **24 Dec 2026 · W2. Half-understood swaps, such as "remove the store and add a flurble".** No "Do the part I read" button, because the person could lose the store and gain nothing. Follows from W1; taken by Claude, can be changed. (default)
- **23 Dec 2026 · X1. A real clarification phase before the app designs a building.** The owner: "you should really figure out what they're trying to build before building it - really interview them, how many pax, purpose, what rooms do you need, lecture theatre? auditorium, classrooms? offices? how many closed or opened offices? accommodation? parade square needed? height template of the site? carpark spaces? if so, multistorey or open carpark? ... a clarification phase is quite necessary". This replaces the limit of seven questions (E5, H1). Sprinklers are still never asked about. (owner)
- **23 Dec 2026 · W1. When the free assistant understands only part of a request.** Add a button, "Do the part I read": the reply lists the part it read and names what it could not place, and the button shows the usual preview. Nothing changes without a press. (owner)
- **23 Dec 2026 · V1. People using their own AI subscription.** Build a StoreyBook connector that a person adds to their own Claude; it replaces the Copy & paste tab. Anthropic's rules do not allow Claude login inside StoreyBook. Copy & paste stays until the connector works for real, so that nobody loses the free route. A trial is built on the test copy first; the Cloudflare change and the live site still wait for the owner. (owner)
- **23 Dec 2026 · U1. The walk to an exit in Checks.** Follows rule ARC-41 for the use, the sprinklers and the ways out, on buildings the app planned, and says where the limit comes from. A typed figure always wins; a plan drawn by hand keeps 30 m, a starting value. (owner)
- **23 Dec 2026 · T1. Saving while a change is a preview.** The file holds only what was accepted: the plan from before the preview, and the app says so. Built the same day. (owner)
- **23 Dec 2026 · T2. Room names on floors that share a layout.** Stay linked, like a SketchUp component; make a floor unique to name it differently. (owner)
- **23 Dec 2026 · T3. Plant rooms or desks on a small ground floor.** Plant rooms shrink first, then desks give way, and the reply says so. As built. (owner)
- **23 Dec 2026 · T4. Lights on the architecture plan.** Left out of Architecture; they show under Electrical, Everything and on the ceiling plans. Built the same day. (owner)
- **23 Dec 2026 · Q1. Structural score.** Keep the weights as built, with what is not measured printed beside the mark; the question goes on the structural engineer's request. (owner)
- **23 Dec 2026 · R1. Existing buildings.** No structure is drawn; the app says "Add the columns that are already there: the app does not know them." (owner)
- **23 Dec 2026 · R2. Rooms previewed but not accepted.** Planned again for the whole building, and the app says so. (owner)
- **23 Dec 2026 · Pins with @ai.** With an AI connected, a pin's request goes to it with the exact place; the app answers only when none is connected or "Built in" is picked. The owner: "it should connect to my storeybook agent to do it, no?" (owner)
- **23 Dec 2026 · The pin wording does not wait for scoring.** The owner: "let's not wait for monday scording". It goes on once its tests pass; Monday 28 Dec still scores it. This covers the pin wording only; other unscored AI wording stays held, and the live site still needs a release approval. (owner)
- **23 Dec 2026 · GitHub minutes.** Until 1 January, a full pass of the gate's jobs on the working machine is enough to merge to main. The live site still needs the owner's approval. (owner)
- **23 Dec 2026 · Test kit.** Started by hand, once a batch, not on every push. (owner)
- **23 Dec 2026 · Repository visibility.** Public is fine. No secrets, personal details, plot corners, place names or anything sensitive go in it. (owner)
- **23 Dec 2026 · P1. Our own marks.** Count missing rooms and desks, and exhaust as air where it is the right service. Old and new side by side for one run. (owner)
- **23 Dec 2026 · M3. Once an AI is connected.** AI for everything: typed requests go to it. With none connected, or with the "Built in" tab picked, the app makes the changes itself, free. (owner)
- **23 Dec 2026 · N1. Button sizes on touch.** 44 px for the main actions (Accept, Undo, Exit walk, Done, Send, Next), at least 40 for the rest. (owner)
- **23 Dec 2026 · P2. Starting sizes for military rooms.** Keep for now, labelled as starting values. (owner)
- **23 Dec 2026 · P3. Military requirements.** Civilian codes only; the app says military requirements are not checked. (owner)
- **23 Dec 2026 · I1. Replanning rooms and hand-drawn services.** Keep runs drawn by hand and list them as clashes; laid-out services are removed. (owner)
- **23 Dec 2026 · J1. Cost sheet number.** Its own letter: Q-601. (owner)
- **23 Dec 2026 · K1. "Add a floor".** Same people, more room, as built. (owner)
- **23 Dec 2026 · L1. Secondary beams.** Keep 4,500 mm as a labelled starting value; the figure goes on the structural engineer's request. (owner)
- **23 Dec 2026 · M1. Plant rooms.** Always add them, in the plain floor planner too. (owner) The planner must then fit them without squeezing the entrance lobby.
- **23 Dec 2026 · M2. Sprinkler tank floor.** Basement where there is one; the pumps stay at or above the main floor (MEC-09). (owner)
- **22 Dec 2026 · H1. The height question and the seven.** The height question is an eighth, for existing places only; new buildings stay at seven. (owner)
- **22 Dec 2026 · G1. Sprinklers on a very large single floor.** Draw them on a floor over 4,000 m², naming rule MEC-05. (owner)
- **22 Dec 2026 · G2. Fitting out one floor of an existing building.** Ask one question: is the building over 24 m high, or does it already have sprinklers? (owner)
- **22 Dec 2026 · G3. Shrinking a room nobody gave a size.** Allowed, up to a quarter, and said in the reply. Typed sizes are never changed. (owner)
- **22 Dec 2026 · G4. Extra stairs for the walk to an exit.** Allowed, up to two, with the reason; the reply mentions that sprinklers allow a longer walk. (owner)
- **22 Dec 2026 · E1. Interview designs a day on preview sites.** 20 on previews; the live site stays at 5. The US$10 Monday cap stays. (owner)
- **22 Dec 2026 · E2. The civic style on an odd-shaped plot.** The owner: "when i say use the lot to build the building like cmpb, i meant to match the style of the building, not literally place the building in that plot of land". So: the plot decides the shape of the building; CMPB gives only the style (fins, timber feature block, folded walls, planted terraces). One connected building shaped for the land replaces the main block with loose blocks beside it. (owner)
- **22 Dec 2026 · E3. Sprinklers.** The owner: "dont ask the user then. just follow scdf rule to draw the sprinklers". The assistant no longer asks. Sprinklers are drawn where an approved SCDF rule asks for them, with the rule named, even when the brief says none. This replaces A8 (ask every time). (owner)
- **22 Dec 2026 · E4. Starting rooms when nobody names them.** Keep the guesses, marked as a guess, not a rule. (owner)
- **22 Dec 2026 · E5. How many questions the architect asks.** Seven. (owner)
- **22 Dec 2026 · F1. The new sample office round a planted courtyard.** The owner: "office i had in mind - close enough - use that for sample office layout." It becomes the app's sample floor and the film's office. (owner)
- **22 Dec 2026 · F2. The owner's own land in the film.** With every place and street name removed, the shape of the land and the roads may be shown: "it's ok". Its corners, place name and the owner's screenshot stay out of the repository. (owner)
- **22 Dec 2026 · D1. First-storey drains joining a stack.** Approved in principle: read PUB's four drawings, write the rule with the real zone, build it if clear, else bring it back. Read the same day: clear, all four. Rule SVC-D41 written and built. (owner)
- **22 Dec 2026 · D2. Two plumbing questions for the engineers' request.** Add both: the pantry sink stack's vent, and where the 37 m is measured. (owner)
- **22 Dec 2026 · D3. All the furniture of a big building, on a phone.** Keep 14,000 pieces before the app asks. (owner)
- **22 Dec 2026 · D4. The plot in the film.** The owner's own plot. The place's name must not be readable in the film. (owner)
- **22 Dec 2026 · Services in 3D when a plan opens.** Real finishes, as built. (owner)
- **22 Dec 2026 · A1. Sprinkler spacing.** Not buying SS CP 52 for now (owner, later the same day); on the backlog for the owner to furnish. Until then the spacing stays typed, labelled "starting value, not a rule".
- **22 Dec 2026 · A2. Air for each room and duct speed.** Not buying SS 553 for now (owner, later the same day); on the backlog for the owner to furnish. Until then the boxes stay empty until typed and ducts keep a drawing size.
- **22 Dec 2026 · A3. Floor loads.** Ask a structural engineer. On the one-page request. (owner)
- **22 Dec 2026 · A4. Column and beam starting sizes.** Keep for now. (owner)
- **22 Dec 2026 · A5. Desk outlets and electrical loads.** Ask an electrical engineer. On the one-page request. (owner)
- **22 Dec 2026 · A6. Light level.** Not buying SS 531 for now (owner, later the same day); on the backlog for the owner to furnish. Until then the app says the level is not checked.
- **22 Dec 2026 · A7. Planner figures.** Keep 1 lift for 250 people, 0.4 m² of toilet a person, 1 meeting room for 30 people, labelled as starting values. (owner)
- **22 Dec 2026 · A8. A brief that does not mention sprinklers.** Ask every time, before planning starts. Built the same day. (owner)
- **22 Dec 2026 · B1. Three PUB drainage rules.** Approved: P-MECH-2, P-MECH-3 and P-MECH-4. Built the same day (SVC-D38 to SVC-D40). (owner)
- **22 Dec 2026 · B2. Water supply by height.** Approved: P-MECH-1, with a new input for the site's height above sea level. Built the same day (SVC-D37, "Site height" in Floors). (owner)
- **22 Dec 2026 · B3. Telecommunication cables.** Approved: separation (REV-P4) and stack order (REV-P3). REV-P1 and REV-P2 wait for a telecommunication engineer. Built the same day (ELE-35 and ELE-36). (owner)
- **22 Dec 2026 · B4. Gaps between services.** Ask the engineers. The check stays off until they reply. On the one-page request. (owner)
- **22 Dec 2026 · C1. Which service moves when two clash.** Keep: smaller ones dip, drains stay. (owner)
- **22 Dec 2026 · C2. Limit for one run of the AI design team.** Keep US$4. Come back with the real cost after the run of Monday 28 December. (owner)
- **22 Dec 2026 · C3. What the design team opens on.** "No AI", as built. (owner)
- **22 Dec 2026 · C4. How the design team is marked.** Count the brief more: brief 30, services reaching every room 15; must-fix 25, clashes 15 and the rest 15 unchanged. Earlier results are re-marked. (owner)
- **22 Dec 2026 · C5. A cost figure without a source.** Ask the AI again, as built. (owner)
- **22 Dec 2026 · C6. Old cost rates.** Adjust by the BCA index and show both figures. Built the same day (rule QS-I15): a year is counted as four quarters; fit-out, refurbishment and lift rates are not adjusted. (owner)
- **22 Dec 2026 · C7. The AHU room.** Make it bigger on large floors. Built the same day. (owner)
- **22 Dec 2026 · C8. Daily AI count used up.** Stop until 8 am, as built. (owner)
- **22 Dec 2026 · C9. SB_DEPLOYMENT in Cloudflare.** Yes. The owner added it the same day; checked read-only: Production is `live`, Preview is `preview`. It takes effect when the code that reads it reaches each site. (owner)
- **22 Dec 2026 · C10. Very large files.** The owner: "figure out whats a good value before the app freezes." Measured the same day ("freezes" = no answer for over 5 seconds). What counts is the fullest floor. Computer: asks over 8,000 pieces on one floor or 100,000 in all, refuses over 40,000 or 300,000. Phone or tablet: asks over 2,000 or 40,000, refuses over 7,500 or 80,000. A plan already in My plans is never refused. Phone figures are from an emulated phone. (owner) Between the two limits the app asks again just before 3D, Walk or Building is drawn: over 8,000 pieces on the open floor on a computer, 2,000 on a phone or tablet. "Open 3D anyway" holds until the plan is closed.
- **22 Dec 2026 · C11. "See an example" without the passcode.** Yes. Built the same day. (owner)
- **22 Dec 2026 · C12. Fold the AI window after Accept.** On phones only. Built the same day. (owner)
- **22 Dec 2026 · C13. Outside doors on upper floors.** Only where there is a balcony or roof, as built. (owner)
- **22 Dec 2026 · C14. Drains over the pantry below.** Stays must-fix; the planner then learns to put a store or corridor under the sink. Built the same day: the pantry changes place on alternate floors. (owner)
- **22 Dec 2026 · C15. Services in the sample office.** The first sample stays clean; a second one with full services follows. To build. (owner)
- **22 Dec 2026 · C16. State Crest on the CMPB building in the film.** Keep the wall plain. (owner)
- **22 Dec 2026 · C17. Map for drawing a plot.** OpenStreetMap only. No OneMap registration, no Google Maps. (owner)
- **22 Dec 2026 · C18. Photos of Connexis for marking.** Add up to two from Wikimedia if their licences allow it, with credit. (owner)
- **22 Dec 2026 · C19. "Fix all" in the Review tab.** Corrections only, as built. (owner)
- **22 Dec 2026 · D1. Drawing numbers.** Keep A, S, M, E, P. (owner)
- **22 Dec 2026 · D2. The advisory notice.** On every sheet. (owner)
- **22 Dec 2026 · D3. Services on schematic drawings.** Combined at stage 1, separate at stage 2. (owner)
- **22 Dec 2026 · D4. Layers in the AutoCAD file.** One set for each discipline. (owner)
- **22 Dec 2026 · AI scorecard weights.** Equal: each of the five categories counts one fifth of the overall (owner). Look again once civil and structural and cost are tested on real AI designs, not only rules knowledge.
- **21 Dec 2026 · App script size limit, 5 MB.** The gate's limit on the app script is 5 MB (5,120 KB) from now on (owner, after 5.1.1 went live: "make the app code have a 5mb limit from now on"). Noted to the owner: the limit was the warning for first-load time on phones; "load the AI code only when the AI is used" stays on the backlog.
- **21 Dec 2026 · iPhone AI Accept fix.** Released as 5.1.1 with the iPhone and Safari fixes only (owner); the AI services commands and the bigger ceiling projector wait for scoring and a later release.
- **21 Dec 2026 · Release version.** 5.1.0 (owner). Released with PRs 54 to 62 and 64 to 83 on the owner's instruction of 20 Dec ("make whatever PR i had since the last live, live"); replaces the rule "version stays 5.0.0".
- **21 Dec 2026 · Feedback link.** Kept as the owner's approved exception to "no link in the app"; the owner checks the Google script shows no account email.
- **21 Dec 2026 · App script size limit.** Raised once to 1,408 KB (owner) for the rest of G3; "load the AI code only when the AI is used" goes on the backlog before 1.5 MB.
- **21 Dec 2026 · Drainage riser minimum.** The AI's riser command refuses a drainage riser under 100 mm, naming SVC-D18 (owner).

- **20 Dec 2026 · Drops made by themselves.** Automatic (owner), as built.
- **20 Dec 2026 · Starting fall for new drainage pipes.** 1:60 (owner): a drainage pipe drawn with the Services tool starts at 1:60 toward its last point, each piece carrying on from the one before.
- **20 Dec 2026 · Where a drop meets each unit; drains over a fitting on their own floor.** Keep both as built (owner).
- **20 Dec 2026 · Falling drains: no U-bends, condensate by label or AHU end, 4 mm and 5 mm tolerances.** Keep all three (owner).

- **20 Dec 2026 · "Make this floor unique" on the shared-layout notice.** The change stays on this floor only (owner), as built.
- **20 Dec 2026 · One services zone defaults.** Keep all three (owner): U-bends as you draw, top of the zone 30 mm below the slab, shared side gap at tight tees.
- **20 Dec 2026 · Sanitary fittings.** Under Architecture, drawing sizes kept (owner).
- **20 Dec 2026 · Riser labels in a crowded shaft.** Listed with leader lines (owner), as built.
- **20 Dec 2026 · How see-through services are.** 50 percent (owner); changed from the 60 built.
- **20 Dec 2026 · Open ends.** Keep as built; add an exhaust fan and roof outlet with the design commands, G3 (owner).

- **20 Dec 2026 · Door and window heads with a 3,600 mm slab.** Doors at 2,100 (owner): doors stop at their Library height, windows keep their own head; only full-height joinery and glazing marked full height rise to the slab. Changes the 19 Dec rule for doors and windows.

- **20 Dec 2026 · Which service gives way when two cross.** Smaller dips (owner): drainage never dips; otherwise the smaller section; equal sizes, the one drawn later; under first, over if under does not fit. Editable table, the app's default, not a code rule.
- **20 Dec 2026 · Floor to slab soffit.** 3,600 everywhere (owner), replacing 3,000 for new plans; plans made before keep their heights.
- **20 Dec 2026 · Services on the plan.** See-through (owner).
- **20 Dec 2026 · Services design criteria.** Approve the 27 read at source (owner). Moved to docs/rules/services.md: 26 in use; SVC-D06 (office outdoor air, second-hand) and the 9 not read are kept but not used.

- **20 Dec 2026 · Clash check: which ceilings count.** Both kinds (owner): a run through a room's own false ceiling or through the floor's ceiling is a clash. As built.
- **20 Dec 2026 · Clash check: systems hidden in Tags.** Still count (owner), marked "hidden in Tags". As built.
- **20 Dec 2026 · Clash check: sprinkler branch on the main.** One network, a joint (owner). As built; a branch crossing a main without ending there is not flagged (known limit).
- **20 Dec 2026 · Clash check: services shafts.** Left out (owner). As built.
- **20 Dec 2026 · Minimum gaps between services (soft clashes).** Later, with the agents (owner): hard clashes only for now; cited gap rules drafted for approval when G3 and G4 need them.

- **19 Dec 2026 · Services tag for people who had "Ceiling items" hidden.** Always start shown (owner). Services starts shown for everyone; their lights and other ceiling items stay hidden. Changed in the follow-up to PR 74.
- **19 Dec 2026 · "Layers" or "Tags".** Rename to "Tags" (owner), as in SketchUp. The dock button, the panel title, the phone menu, Search, the tutorial step, the user guide and the messages now say Tags; Search still finds it by "layers". The AI's internal command name ("layer") is not shown to anyone and is unchanged, so the AI's rules did not change and no scored AI run was needed.
- **19 Dec 2026 · Floor trap.** On Services, with Drainage (owner), as built.
- **19 Dec 2026 · Plant.** Leave on Furniture (owner), as built.
- **19 Dec 2026 · Services legend on a phone.** Open at start (owner), as built.
- **19 Dec 2026 · Services legend in 3D and Walk.** Plan only (owner), as built.
- **19 Dec 2026 · Services legend in Plan as PNG image.** Column beside the plan (owner), as built.

- **19 Dec 2026 · Where a false ceiling starts.** Under the room's services (owner): just below the lowest duct, pipe or tray in that room, 2,800 if the room has none. The ceiling does not move by itself when services are added later; Details says which runs pass through it.
- **19 Dec 2026 · Book tests on GitHub.** Both fixes (owner): the book job runs in the gate only when the book's files changed, and its waits are lengthened; I run the book checks locally when it is skipped.
- **19 Dec 2026 · Conference room in an open plan, and the slab height.** Owner: "have the floor to slab height at 3M from now on. all services hang from the open ceiling". So: new plans have the slab soffit 3,000 mm above the floor (was 3,700); the conference kit hangs from the slab, room stays open (as built). My reading, to confirm: 3,000 is floor to the underside of the slab, and plans made before keep their heights.
- **19 Dec 2026 · "Floor to ceiling" in an open plan.** Reword and guide (owner): the number is labelled as the height a false ceiling starts at; Push/Pull on an open room says "This room has an open ceiling. Add a false ceiling first".
- **19 Dec 2026 · Doors, windows and full-height carpentry in an open room.** Owner: "change accordingly. now to 3m". They follow the slab soffit in an open room, 3,000 in a new plan.
- **19 Dec 2026 · Service devices and plant: starting sizes.** Keep as starting sizes (owner). The list is in the entry of 19 Dec in git history and in docs/geometry-schema.md.
- **19 Dec 2026 · Old ceiling sprinkler head and grilles.** Hide from the Library for new placements (owner); ones in saved plans stay as they are.
- **19 Dec 2026 · Floor trap.** A plain floor item now, counted in the schedule, no link to a pipe (owner); the link through the slab comes with the clash check.
- **19 Dec 2026 · Device details.** Keep all four (owner).
- **18 Dec 2026 · Open ceilings by default.** New plans start open (owner); existing plans untouched. With the coder.
- **18 Dec 2026 · Walls of an open room in 3D.** Rise to the soffit (owner). With the coder.
- **18 Dec 2026 · Riser top.** Ends at the soffit (owner).
- **18 Dec 2026 · False ceiling details.** Keep all four (owner): starts at the floor's ceiling height; limits 1,000 mm to the soffit; Remove means open, with Use the floor's ceiling separate; the schedule lists only rooms with their own false ceiling.
- **18 Dec 2026 · Where services sit.** Owner: "most buildings now are designed with open ceilings, so always measured down from slab soffit, have a function to add false ceiling and to be able to push and pull where required." So: the slab soffit is the datum for every service level; a false ceiling is an optional thing the user adds to a room and raises or lowers with Push/Pull; services stay under the soffit and sit in the void when a false ceiling is added. With the coder.
- **18 Dec 2026 · Services starting bands and gaps.** Keep as drawing defaults (owner).
- **18 Dec 2026 · Risers.** Keep all three as built (owner): stops at the top of its top floor, delete removes it on every floor, section with a diagonal on plan.
- **18 Dec 2026 · Services: a line with bends.** One run per straight piece (owner). Saved multi-point service runs convert on load; legacy trunking is left as it is. With the coder.
- **18 Dec 2026 · Services tool after a run.** Stay on until Esc or another tool (owner). With the coder.
- **18 Dec 2026 · Services starting sizes, colours and codes.** Keep (owner).
- **18 Dec 2026 · Old trunking.** Keep both looks (owner): saved trunking is unchanged.
- **18 Dec 2026 · The whole-building goal.** Owner's answers: (a) codes: Singapore only; (b) AI spend: keep the US$10 Monday cap and go slower; (c) the owner approves all engineering rules; (d) stage 1 (schematic) is done when one prompt gives floor plans, sections and a 3D model, a services concept per discipline (plant, risers, main routes), area and room schedules, a design report citing the rules used, and a cost estimate, each exported; stage 2 (detailed) is done when the app gives coordinated services layouts on every floor with sizes, a clash report at zero, equipment and material schedules, a bill of quantities, and drawing sheets per discipline.
- **18 Dec 2026 · Resizing a fitted conference room.** Keep all three as built (owner): the back bench follows its wall; the resize stops at the furniture with a message; the kit stays centred.
- **17 Dec 2026 · Auto arrangement.** Keep (owner): a fit-out on Auto gives the U to any room where it seats 24 or more, bench included.
- **17 Dec 2026 · Screens in a U.** Owner: "Let the user choose displays". The Screen choice applies to a U as well: three wall displays in place of three projector screens. Projector screens stay the default and the presets keep them. Given to the coder.
- **17 Dec 2026 · Refit after a door is added by hand.** Keep the screens where they were (owner), unless that wall now has the door where the screens go. Given to the coder.
- **17 Dec 2026 · Red dot fix live?** No, main only (owner). It waits for the next release.
- **17 Dec 2026 · Door position in the conference room presets.** Owner: "don't make a door - let the user choose where they want the door to be at by adding a door manually. ensure backbenches can be moved etc". The presets place no door; the back bench runs the whole back wall; benches and the rest of the kit must stay movable and editable; a refit reads a door added by hand and keeps clear of it. Given to the coder building the presets.
- **17 Dec 2026 · Projector screen sizing for the 60 to 100 sqm conference rooms.** Approved as drafted (owner): image height = farthest viewer (the back bench) / 6; three 16:10 screens on the long wall the U faces, 80 inch for 60 and 70 sqm, 90 inch for 80 sqm, 100 inch for 90 and 100 sqm; image bottom 1200 mm above the floor. Drafted from public sources (AVIXA's DISCAS calculator pages, Draper, Epson); the paid AVIXA standard was not read. To be marked so in the docs.
- **17 Dec 2026 · Nearest seat to the screens.** Keep 1.5 image heights (owner). A third-party rule of thumb, not AVIXA.
- **17 Dec 2026 · The seven conference room layouts.** Build as drawn (owner): 26 sqm for 12 and 40 sqm for 16 with one table; 60, 70, 80, 90, 100 sqm with a U whose mouth faces the long wall, three projector screens on it, the chairman at the middle of the base, a back bench counted in the headcount (targets 24, 28, 32, 36, 40).
- **17 Dec 2026 · AI tutorial chapter.** Owner: last chapter, the eleventh; "stop them at step 1 until they connect" (no sample path); two real AI builds per learner are acceptable ("Do it for me" uses a stored answer).
- **17 Dec 2026 · Room booking panel?** Outside by the door (owner): on the corridor face of the wall beside the door.
- **17 Dec 2026 · Fitting out a room a second time?** Replace, with a warning first that moved or edited pieces will be reset (owner).
- **17 Dec 2026 · Seats field?** Show "Auto" instead of 0 (owner).
- **16 Dec 2026 · Carpentry default sizes and finishes?** Keep as editable defaults (owner).
- **16 Dec 2026 · Should the padlock also lock carpentry runs?** Leave as furniture (owner): runs stay movable when rooms are locked.
- **16 Dec 2026 · A carpentry line with corners?** One run per straight piece (owner).
- **16 Dec 2026 · Save file format 7 to 8 for mounting?** Keep format 8 (owner). Older builds warn on plans saved from the new version.
- **16 Dec 2026 · Default mounting heights and sizes of the AV items?** Keep as editable defaults (owner).
- **16 Dec 2026 · Where the new items sit in the library?** Owner: "AV items under electrical - sub category Audio Visual". The 20 AV items move from IT to Electrical, group "Audio visual"; acoustic panels, raft, whiteboards and lectern stay under Architecture. Given to the stage 2 coder.
- **16 Dec 2026 · Four behaviour changes that came with mounting?** Keep all four (owner): wall fan coil units snap under Move and paste; a raised item does not clash with one wholly beneath it; items 2 m up do not block Walk; a Mount column in the schedule CSV.
- **16 Dec 2026 · Feedback button on narrower screens?** Owner: "feedback button should be open on all platforms." Done: always in the top bar, on phones beside Save (a tap opens the form), on iPads and laptops with the bar's buttons a little closer; it no longer steps aside into the menu.
- **16 Dec 2026 · The book's quick checks on GitHub?** Longer wait and one retry (owner): on GitHub the book's checks get twice the click wait and time (`SB_BOOK_SLOW=2`), and the book job runs once more if it fails.
- **16 Dec 2026 · Monday API spend?** Owner: "cap API credits to $10". The Monday task stops real AI builds before US$10 and reports the total.
- **16 Dec 2026 · Other nights?** Keep (owner): about 90 minutes, no AI calls.
- **16 Dec 2026 · Fin spacing minimum?** Keep as a drawing rule (owner): the stored value stays as typed.
- **16 Dec 2026 · Basements and the setback?** Inside the setback too (owner): basements are held to the same line as the rest of the building. Check `s-site-ai` covers B1.
- **16 Dec 2026 · Road buffer from ARC-33/34 in the site dialog?** Add as a follow-up (owner): the user picks the road category and the side; the buffer comes from ARC-33/34 only. In BACKLOG.md.
- **16 Dec 2026 · Site plot where it differs from SketchUp?** Keep (owner).
- **16 Dec 2026 · When the AI agents are trained?** Owner: "only train and run the design and layout agents every monday night. my credits reset on tuesday morning, so it doesn't matter if you use all my credits." Done: a Monday task at 21:17 Singapore time runs the design and layout training until about 07:00 Tuesday or until limits stop it; the other nightly runs (not Tuesday) make no AI calls.
- **15 Dec 2026 · Photos from the open web?** Allowed as a fallback (owner): on the server, only when Wikipedia and Commons find nothing; up to 5 pages, up to 4 photos, not stored, each named with its source link.
- **14 Dec 2026 · Where the book's heavy tests run?** Split (owner): the quick book checks stay in the GitHub gate; the heavy interaction checks (orbit, zoom, tassel, open and hand-over, framing, idle, quality, close and relock) run locally before every merge, on one core with painted textures forced, with the result posted on the pull request.
- **13 Dec 2026 · The table lamp: an exact copy of a designer lamp, or an original in its spirit?** I flagged that the reference is a real designer product whose shape may be protected by registered design rights, and recommended an original in the same spirit. Owner: build the exact same lamp. Done that way, with no brand or product name anywhere on the site.
- **13 Dec 2026 · The book's cover?** Cognac tan leather (owner: "the unique colour and texture hits the right spot"), with a shiny brass latch; the drawing debossed, the title in gold, and the credit, version and release date kept subtly on the cover. Table, tassel and light to match the generated blue-leather reference picture.
- **13 Dec 2026 · Which book goes into the new scene?** The blue architect's folio (owner, 13 Dec).
- **12 Dec 2026 · The endpaper grid and the hatches on the book?** Leave them out everywhere, as reviewed.
- **12 Dec 2026 · The book's fonts: Google Fonts or our own site?** Our own site: the four families' Latin woff2 files (about 150 KB, SIL Open Font Licence) in `deploy/fonts/`, cached a year, loaded only when the book shows; nothing is asked of Google.
- **12 Dec 2026 · The book's soft focus on the far table and the brass and lamp glow: keep them?** Keep both as they are.
- **12 Dec 2026 · Should the book landing show on every visit?** Every visit, unless the person ticks "Open StoreyBook straight away next time".
- **12 Dec 2026 · What goes inside the book on the real site?** The real app, loading inside the book; the book must not slow the app's start, and the first page keeps its 128 KB budget.
- **12 Dec 2026 · Which book design?** The architect's folio for the book, with the green version's brass clasp and its table, lamp and background. A combined version is being made.
- **12 Dec 2026 · App script size cap?** Raise it to 1,280 KB (it stood at 1,017 of 1,024).
- **12 Dec 2026 · Daily request limit on preview sites?** 300 quick requests a day per address on preview sites only; the live site stays at 50.
- **12 Dec 2026 · How should the specialists' rules ship?** Separate files, one per discipline, fetched on first use.
- **12 Dec 2026 · Should the ground-floor walkway run on chosen sides only?** "Choices of sides": front, back, left, right in the Floors panel and for the AI. New buildings default to the front; plans saved before the change keep every side.
- **12 Dec 2026 · Which discipline gets the first in-app specialist?** "Do all disciplines": all five specialists are built together (architecture, electrical and security, mechanical, C&S, QS), on preview sites only, each scored before it is offered on the live site.
- **11 Dec 2026 · Tie Opus strictly to reference builds?** Add the guard: the service allows Opus only when the request carries the app's reference-build instructions; otherwise Sonnet.
- **11 Dec 2026 · How long should the AI service keep its cached instructions?** Keep 5 minutes. Revisit when real usage shows how far apart builds come.
- **11 Dec 2026 · Opus for building?** Opus is the default for reference builds (buildings modelled on a real one); everything else stays on Sonnet. About US$0.34 a build against US$0.12.
- **11 Dec 2026 · How should rooms be identified for URA GFA?** Ask the discipline owner. Until the QS owner decides, rooms are left out of GFA by name (void, car park, M&E), and the cost note says which.
- **11 Dec 2026 · Bring the parallel-coding work forward?** Yes: "this seems like the biggest change today, let's go with it." The split of app.js is done first; the single HTML file that ships is unchanged.
- **11 Dec 2026 · Approve the discipline rules?** Approve all 272 read-at-source rules for now, with the option to change later; make the documentation legible for a discipline owner to read and edit.
- **11 Dec 2026 · Area for cost?** Relabel the current measure as construction floor area and add a true URA GFA basis (mid-wall, URA's exclusions). No GST line.
- **11 Dec 2026 · Opus for building?** Turn on prompt caching first, re-measure both models, then decide. Opus stays on preview sites only.
- **11 Dec 2026 · Add Opus for building in the app?** Measure cost per build first, then decide. Opus stays on preview sites only meanwhile.
- **11 Dec 2026 · Which model builds in the app?** Score first, then decide: add Opus on the preview only, run the suite on Sonnet and on Opus, bring the score difference and the cost per build.
- **11 Dec 2026 · Reference photos in the repository?** Yes, with attribution (`test/tools/refs/photos/ATTRIBUTION.md`).
- **11 Dec 2026 · What counts as close enough?** A street-view match: massing, proportions, cladding, colour, window pattern, roof; signage, ornament and custom features excluded. Target: judged score 80 or more.
- **11 Dec 2026 · Photo lookup in the browser or on the server?** Keep it in the user's browser.
- **11 Dec 2026 · Documents for the discipline specialists?** Draft all five disciplines in parallel from cited public sources, for the owner's approval; the owner's own documents replace or correct the drafts as they arrive.

- **11 Dec 2026 · Photo lookup on by default?** Yes.
- **11 Dec 2026 · Discipline agents write code?** No: specs, library data and review. Implementers code.
- **11 Dec 2026 · Merge to main without asking?** Yes, on a green gate. Release stays with the owner.
- **11 Dec 2026 · Decisions while the owner is away?** Queue and carry on. Extended the same day: also when the owner is present.
- **11 Dec 2026 · Unattended cadence?** Nightly.
