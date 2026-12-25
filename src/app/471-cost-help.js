/* ================= AI help with costs: one switch =================
   Owner, 25 Dec 2026: "users can add costs/gfa themselves. ai does not help with costs for now until i change my mind."
   COST_AI false: no Cost consultant (seven ready-made ones); no AI, linked or built in, gives, estimates or fills in a price, and one that is asked says COST_NO; no published price range on
   the report card, the brief, the consultants' notes or the cost plan. What stays: the cost plan with the person's own rates, every area and every quantity.
   To bring it back: set false to true here, and nothing else. All of it is still in the code, and the checks in test/release/checks/smoke/cost.mjs run with it switched on */
const COST_AI=false/*@dev-only*/||!!window.__costAI/*@end-dev-only*/;
const COST_NO='StoreyBook\'s AI does not give, estimate or fill in costs for now. Type your own rates in Schedule, under Cost plan by element: the areas and quantities are measured there for you.';
/* the same for an AI that is linked: what to tell the person */
const COST_NOL='No costs here for now: do not give, estimate, look up or fill in a price, a rate or a budget, from any source, even if asked. Say so in one line, and that the person can type their own rates in StoreyBook, in Schedule, under Cost plan by element. Areas and quantities you may give.';
/* a request for a price, and not for a building that happens to name one. True: it is answered here with COST_NO and nothing is sent */
const COST_ASK=/\b(?:costs?|costing|costly|price[sd]?|pricing|cheap(?:er|est)?|expensive|how much money|budget|contingency|prelims|preliminaries|tender price|quotation|psf|psm|rates? per (?:m2|sqm|sq ?m|square met(?:re|er)))\b|S?\$ ?\d/i,
  COST_ROOM=/\b(?:cost (?:office|room|centre|center|department|team)|price (?:office|room)|no cost|cost[- ]free)\b/i,
  COST_BUILD=/\b(?:design|draw|build|create|make|add|place|put|lay ?out|plan)\b[^.?!]*\b(?:office|building|rooms?|floors?|storeys?|walls?|desks?|school|house|hall|tower|block|clinic|hotel|shop|factory|warehouse|stairs?|lifts?|toilets?|doors?|windows?|barracks|camp|hostel|pantry|lobby)\b/i,
  COST_Q=/^\W*(?:(?:please|so|and|ok|okay|can you|could you|would you|will you|i want to know|tell me|do you know)\W+)*(?:how much|what|which|estimate|price|cost|give me (?:a|an|the)|is (?:it|this|that)|work out|calculate|set|fill|put (?:in )?(?:a|the|my)? ?(?:rate|price|cost|budget))\b/i;
function costAsked(q){q=String(q||'').trim();if(COST_AI||!q||q.length>400||!COST_ASK.test(q)||COST_ROOM.test(q))return false;return COST_Q.test(q)||!COST_BUILD.test(q)}
/* an answer that names money nobody gave: those sentences are taken out and COST_NO stands in their place. src as costGuard reads it (473-cost-guard.js), without the rules */
function costQuiet(reply,src){const bad=costGuard(reply,Object.assign({},src,{rules:''})).filter(s=>cgFigs(s).some(f=>f.k==='money')||new RegExp(CG_C,'i').test(s)||/\bper (?:m2|m²|sqm|square)|\/ ?m[2²]/i.test(s));if(!bad.length)return reply;
  const hit=s=>bad.some(b=>s.replace(/\*\*/g,'').includes(b)),L=String(reply).split('\n').map(l=>hit(l)?l.split(/(?<=[.!?])\s+/).filter(s=>!hit(s)).join(' '):l).filter((l,i,A)=>l.trim()||A[i-1]&&A[i-1].trim());return`${L.join('\n').trim()}\n\n${COST_NO}`.trim()}
