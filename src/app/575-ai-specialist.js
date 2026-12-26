/* ---- discipline specialists (steps A4 and A5): a router that reads which discipline a request is about, and a specialist for each discipline ----
   The router is word patterns, like AI_REF_WORDS and AI_EXT_WORDS: no extra AI request. It knows all five disciplines, and every one of the five has a specialist (owner, 12 Dec 2026); a request routed to none goes to today's assistant unchanged. Scored by test/tools/router-score.mjs on test/tools/refs/router.json.
   Each specialist's rules come from its docs/rules/<discipline>.md at build time (build.js, src/rules-compact.js): only the blocks marked "In use", never
   hand-copied here. Specialists are on only where the shared AI service lists them in its /check answer (preview sites; never the live site), or where
   the dev-only test hook turns them on (720-testhook-specialist.js). */
/*router:begin*/
/* each discipline: [pattern, weight]. 3 = a term that by itself says the discipline, 2 = a strong hint, 1 = a weak one that needs a question or a rule word with it */
const AI_DISC_TERMS={
  arch:[[/\b(travel distance|means of escape|occupant load|dead[- ]?end|exit (stair(case)?s?|doors?|widths?|capacity|routes?|passageways?)|escape (stair(case)?s?|routes?|corridors?)|two exits|single exit|exits? (be )?(apart|separat\w*)|code on accessibility|accessibility code|wheelchair|turning space|passing space|barrier[- ]free|treads?|headroom|plot ratio|gpr|setbacks?|height control|fire engine access(way)?|accessway|turning facilit\w+|(car|parking|motorcycle|accessible) (parking )?lots?|direct distance|floor[- ]to[- ]floor height|furthest .{0,30}walk|how many (wcs?|toilets|water closets))\b/i,3],
    [/\bhow (wide|narrow) (must|should|does|do|can|is) .{0,30}corridors?\b|\b(parapets?|railings?|guard ?rails?|balustrades?)\b.{0,40}\bheight\b/i,2],
    [/\b(accessible (toilet|wc|washroom|route|lift|cubicle)s?|ramps?|gradient|riser height|handrails?|ura|scdf|lta|fire code|fire safety|gfa|gross floor area|storeys? allowed|building height)\b/i,2],
    [/\b(corridors?|stair(case)?s?|exits?|toilets?|wc|lift lobby|landing|car ?parks?|parking)\b/i,1]],
  elec:[[/\b(substations?|kva|switch ?boards?|switch ?rooms?|lv room|emergency lighting|lux|ev charg\w*|chargers?|mdf|telecom\w*|copif|lightning protection|lightning|cctv|access control|security[- ]by[- ]design|generators?|exit signs?|stand-?off|bomb|blast|power sockets?|power points?|sockets?|earthing|ups|fire command cent(re|er))\b/i,3],
    [/\b(ev|electrical|electric|power supply|db|distribution board|lighting|security|cables?|wiring|data points?)\b/i,2]],
  mech:[[/\b(sprinkler(s|ed)?|(dry|wet) (riser|rising main)s?|rising mains?|outdoor air|fresh air|kitchen exhaust|refuse( chute)?s?|bin cent(re|er)|pressuri[sz]ation|cooling towers?|water tanks?|pump rooms?|grease traps?|hose reels?|hydrants?|ettv|retv|lpg|gas cylinders?|piped gas|smoke (control|purg\w*|stop|extract\w*)|air[- ]?con\w*|acmv|fcus?|ahus?|ducts?|ductwork|chillers?|breeching inlets?|fire lifts?)\b/i,3],
    [/\b(ventilation|exhaust|plumbing|sanitary pipes?|sewers?|mechanical|m&e|cooling|gas)\b/i,2],[/\b(sprinklered)\b/i,-2]],
  cns:[[/\b(imposed (floor |live |super ?)?loads?|dead loads?|live loads?|floor load(s|ing)?|design loads?|superimposed loads?|loading|kn\/m2?|kn|seismic|platform level|crest level|excavation|geotechnical|gbw|buildability|b-score|c-score|drainage reserve|eurocodes?|ss en|ppvc|pbus?|precast|retaining walls?|piles?|piling|foundations?|marine clay|soil|structural|structure|slabs?|beams?|spans?|deflection|column sizes?|(road|accessway) (must )?carry|load .{0,25}(road|accessway)|(road|accessway).{0,25}load)\b/i,3],
    [/\b(pub|drains?|drainage|concrete|steel|rebar|loads?|columns?)\b/i,1]],
  qs:[[/\b(cost (to build|per|plan|estimate|of)|construction cost|how much (will|would|does|is) .{0,40}cost|costs? .{0,20}per (m2|sqm|sq m|square met(re|er))|gst|rlb|arcadis|tender price|tpi|contingenc(y|ies)|land betterment|lbc|development charge|bills? of quantit\w+|boq|bq|professional fees?|preliminaries|construction floor area|cfa|budget|estimate)\b/i,3],
    /* pricing and measuring for price outrank the thing being priced ("price the ductwork", "take off the sprinkler pipes"): 22 Dec 2026, scored on test/tools/refs/router-cost.json */
    [/^\s*((please|can you|could you) )?(re-?)?price\b|\b(when|if) (we|i) price\b|\bpriced (bill|schedule)s?\b|\b(for|in) (the )?costing\b|\bcostings?\b|\btake-?offs?\b|\bquantity take|\btake off (the|all|every)\b|\bcost (break-?down|plan)\b|\b(quantity|quantities) of\b.{0,60}\b(tender|bill|cost|pric)|\bfor the tender\b/i,7],
    [/\b(elemental|prelims|net[- ]to[- ]gross|(construction|building|material|tender) (prices?|rates?)|published rates?|(what|which|my|no|our|the) rates?\b.{0,40}\b(use|from|for|yet|include)|over budget|under budget|cheap(er|est)?|(how much|what) (money|would it (cost|save))|save money|how much per|per (square foot|sq ?ft|ft2))\b/i,3],
    [/\b(pric(e|es|ing)|per (m2|sqm|square met(re|er))|rates?|fit-?out)\b/i,1],
    /* "cost" itself says it, but for a room or a part of the app named after it */[/\bcost(s|ed|ing|ly)?\b(?! (office|room|tab|section|panel|box|cent(re|er)|department|team|work))/i,3],[/\b(the )?cost(s)? (tab|section|panel|box|estimate (section|panel|box|tab))\b/i,-6],
    [/\b(ballpark|value[- ]engineer\w*|consultants['\u2019]? fees?|(for|the) pricing)\b/i,3],[/\bmeasure (up )?(the |all )?(concrete|blockwork|brickwork|steel|rebar|formwork|tiling|plaster\w*|paint\w*|facade|cladding|roofing|partitions?|finishes)\b/i,7],[/\brate (applies|is (on|for|per))\b/i,3]]};
/* a question, a requirement or a rule word: lifts a weak hint to a route */
const AI_DISC_ASK=/\b(need(s|ed)?|requir\w*|minimum|maximum|max|min|allowed|permitted|enough|compl(y|ies|iance|iant)|code|regulations?|rules?|limits?|must|should|how (wide|far|big|many|much|steep|thick|high|deep|long|large|apart)|what (size|width|load|level|height|is the)|check whether|to code|where (should|do|does|must)|can (i|we|the)|is (a|an|the|it) .{0,40}(required|needed|allowed))\b|\?/i;
/* which discipline a request is about: arch, elec, mech, cns or qs, or null for a plain edit, a question about the app or a build request */
function aiDiscipline(q){q=String(q||'');if(!q.trim())return null;const sc={};let ask=AI_DISC_ASK.test(q);
  for(const d in AI_DISC_TERMS){let s=0;for(const [re,w] of AI_DISC_TERMS[d]){const g=new RegExp(re.source,'gi'),m=q.match(g);if(m)s+=w*Math.min(m.length,2)}sc[d]=s}
  let best=null,bs=0;for(const d in sc)if(sc[d]>bs){bs=sc[d];best=d}
  if(!best)return null;return bs>=3||(bs>=2&&ask)?best:null}
/*router:end*/
/* the specialists there are, one for each router label. rules: what the build writes in from docs/rules/<file>.md, only the blocks in use: the compact
   rules text itself (dev build), or {src, bytes} naming the file the web build put them in, fetched the first time a request needs them (the app script
   stays within its size budget). Only the routed discipline's rules go into a request, never all five. extra: what that discipline's answers must also do */
const AI_SPECS={
  arch:{name:'Architecture specialist',field:'architecture',eg:'ARC-05 (document, clause)',rules:/*@rules:architecture*/'',scored:/*@rules-scored:architecture*/''},
  elec:{name:'Electrical and security specialist',field:'electrical and security',eg:'ELE-10 (document, clause)',rules:/*@rules:electrical-security*/'',scored:/*@rules-scored:electrical-security*/''},
  mech:{name:'Mechanical specialist',field:'mechanical',eg:'MEC-04 (document, clause)',rules:/*@rules:mechanical*/'',scored:/*@rules-scored:mechanical*/''},
  cns:{name:'Civil and structural specialist',field:'civil and structural',eg:'CNS-03 (document, clause)',rules:/*@rules:civil-structural*/'',scored:/*@rules-scored:civil-structural*/''},
  qs:{name:'Quantity surveying specialist',field:'quantity surveying',eg:'QS-R01 (publisher, edition, date)',rules:/*@rules:quantity-surveying*/'',scored:/*@rules-scored:quantity-surveying*/'',
    extra:`- Cost rules are the owner's. Quote only the rates, indices and measurement methods in these rules, each with its publisher, edition and date as its Source line gives them.
- Never add, interpolate, update, inflate, convert or otherwise derive a rate, a percentage or an index. You may multiply a quoted rate by an area from the plan, showing the rate, its source and date, and the area used.
- When the rate or allowance asked for is not in these rules, say plainly that the approved rules have no rate for it, and give no figure. StoreyBook checks every figure in your reply against these rules, the request and the plan, and marks any it cannot find.
- A rule that gives the same rate for two dates: use the newest and name its quarter.
- For an area, use the figures StoreyBook measured, given with the request, and say which: construction floor area to the outside face of the wall (QS-12) or GFA. A rate applies only to the area it is quoted on (QS-14). If the plan has no area, ask for one.
- Answer every part of the question. Rates already include or leave out certain things: say which, from the rule.
- StoreyBook's estimate has no GST line: say that figures exclude GST. The user can type rates by element, preliminaries, contingency, fees and a budget in Schedule > Cost plan by element.`+AIN(`
- The figures given with the request may hold a published rate that StoreyBook has adjusted by BCA's tender price index (QS-I15). Quote both rates with their dates, say the adjusted one is used, and pass on that an index is an average. Do not adjust any other rate yourself.`),
    none:'- If the rules do not cover the question, say "The approved rules do not cover this.", give no figure of any kind from general practice, and say what the user can type or ask a quantity surveyor for.'}};
/* which specialists are on: the shared service lists them in its /check answer (AI.specs, read in aiModels); the test hook may override (AI.specForce) */
AI.specs=[];AI.specForce=null;
const aiSpecsOn=()=>Array.isArray(AI.specForce)?AI.specForce:AI.specs||[];
/* the specialist for this request, or null: the router says a discipline that has a specialist with rules, the shared service is connected
   (not Ollama, not a person's own key, not copy and paste) and the service lists that specialist */
function aiSpecFor(q){const d=aiDiscipline(q),sp=d&&AI_SPECS[d];if(!sp||!sp.rules)return null;if(!(aiIsC()&&!aiDirect(aiCfg())))return null;return aiSpecsOn().includes(d)?d:null}
/* the rules text, fetched once on the web build; '' when it cannot be had (the request then goes to today's assistant) */
/* the rules in use; chat: what the specialist in the chat may be given, which is the text last scored until the new one is (docs/rules/scored) */
async function aiSpecRules(d,chat){const sp=AI_SPECS[d];if(!sp)return '';const f=chat&&!AI_NEXT&&sp.scored?'scored':'rules';if(typeof sp[f]==='string')return sp[f];
  if(sp[f]&&sp[f].src)/* three tries: one dropped fetch used to hand the question to the plain assistant without a word */for(const w of[0,500,1500]){if(w)await new Promise(r=>setTimeout(r,w));try{const r=await fetch(sp[f].src);if(r.ok){const t=await r.text();if(t.length>1000){sp[f]=t;return t}}}catch(e){}}return ''}
/* the specialist's block of the instructions. It sits between the core block and the kind-specific block, and is the same on every request to that
   specialist, so it is cached on its own (aiChatClaude marks it) */
async function aiSpecBlock(d){const sp=AI_SPECS[d],rules=sp?await aiSpecRules(d,true):'';if(!rules)return '';return `\n\nSPECIALIST. For this request you are the ${sp.field} specialist on a Singapore building project, as well as the design assistant above. The rules below were read at their sources and approved by the owner; each starts with its ID.
How to answer:
- Apply the rules that bear on the request. Where the request asks for a change to the plan, make it with commands as usual, sized to those rules.
- In your reply, cite every rule you used by its ID and its source clause as its Source line gives it, in the form "${sp.eg}".
- Never state a code figure that is not in these rules. Quote figures exactly as the rule gives them, with their units.
${sp.none||`- If the rules do not cover the question, say so plainly ("The approved rules do not cover this."), then answer from general practice and mark it as general practice, not a code requirement, with no code figure. For a topic under NOT COVERED, give no figure at all.`}
- Where a rule you use has a Caution, pass the caution on in your reply. Where a rule has an Owner note, the owner note outranks the rule's source reading.
${sp.extra?sp.extra+'\n':''}- Keep the reply short: the answer, the rules cited, any caution.

${sp.field.toUpperCase()} RULES IN USE
${rules}`}
/* the reply bubble says which specialist answered: each AI message is stamped when it is first shown, with the specialist of the send that was
   running then (AI.specNow, set by aiSend). Wraps aiRenderLog (530-ai-checks.js) without changing it */
AI.specNow=null;
{const base=aiRenderLog;aiRenderLog=function(){for(const m of AI.log)if(m.who==='ai'&&!('spec' in m))m.spec=AI.specNow&&AI_SPECS[AI.specNow]?AI_SPECS[AI.specNow].name:'';base();
  const el=$('#ai-log');if(!el||!AI.log.some(m=>m.spec))return;const rows=el.querySelectorAll(':scope > .ai-m');if(rows.length!==AI.log.length)return;
  AI.log.forEach((m,i)=>{if(!m.spec)return;const w=rows[i].querySelector('.ai-who');if(w)w.textContent=m.spec})}}
