/* ================= the consultants that are ready to use =================
   Owner, 25 Dec 2026: "cant we get some agents already set up for them to select if they want to use them or not?" and "these agents should already be pre-trained by us,
   just an option for them to use". Five, six with the Cost consultant (471-cost-help.js), all on until the person switches one off, which asks first (his words the same day); the choice stays in this browser. Used by the AI Connector (585), and read by the tests.
   A pack is what StoreyBook gives an AI that works as one of them. It is put together here from what the app already has, so there is no second copy to go stale: the
   role and the two stages from the design team (476), StoreyBook's own routing, the checks of the design review, the lessons from the trial buildings, and the rules in
   use of its discipline. It does not change the AI model itself, so the page says "Ready-made by StoreyBook", not trained, until a pack has a score behind it */
/* the C&S engineer's first example names the spacing of the columns that are drawn, when there is one */
function teamBay(){const L=(S.objs||[]).filter(isCol).map(o=>[o.x+(o.w||0)/2,o.y+(o.h||0)/2]),n={};[0,1].forEach(k=>{const by={};L.forEach(p=>{const q=Math.round(p[1-k]/50);(by[q]=by[q]||[]).push(p[k])});Object.values(by).forEach(R=>{R.sort((a,b)=>a-b).forEach((v,i)=>{const d=i?Math.round((v-R[i-1])/100)*100:0;if(d>=3000&&d<=20000)n[d]=(n[d]||0)+1})})});const b=Object.keys(n).sort((a,c)=>n[c]-n[a]||c-a)[0];return b?`is ${+(b/1000).toFixed(1)} m between columns sensible here?`:'is this column spacing sensible?'}
/* id: the word an AI gives. slug: its address if it gets an AI of its own. arch-9 is one that every version of the site knows already, so the link object needs no change. d: its disciplines */
const TEAM_READY=[
  {id:'arch',slug:'arch',name:'Architect',line:'Floors, rooms, doors and furniture',does:'plans the floors, rooms, doors and furniture, with our rules and what our trial buildings taught us',stay:'Design the whole building still draws floors and rooms.',ask:['is there enough room for everyone here?','what would you change first, and why?'],d:['arch']},
  {id:'facade',slug:'arch-9',name:'Facade designer',line:'Outside walls, windows, roof, entrance',does:'draws the outside only, the walls, windows, roof and entrance, and cannot move a room',stay:'Design the whole building still gives a new building its outside.',ask:['which look would suit this building, and why?','is the way in easy to find?'],d:['facade']},
  {id:'struct',slug:'struct',name:'C&S engineer',line:'Columns, beams and slab thickness',does:'places columns and beams, sets the slab thickness, and keeps the frame clear of doors and corridors',stay:'Design the whole building still draws columns and beams.',ask:[teamBay,'which columns are in the way of a room or a door?','what is still missing from the frame?'],d:['struct']},
  {id:'mech',slug:'mech',name:'Mechanical engineer',line:'Air conditioning, water, drains, sprinklers',does:'lays out air conditioning and ventilation, water and drainage, and sprinklers where our fire rules ask for them',stay:'Design the whole building still draws the air conditioning, water, drainage, and sprinklers where they are needed.',ask:['is there room above the ceiling for the ducts?','does this building need sprinklers, and why?','can every toilet drain to a stack?'],d:['mech','plumb','fire']},
  {id:'elec',slug:'elec',name:'Electrical engineer',line:'Power, lighting, data, security',does:'lays out power, lighting, data and security, and finds desks and rooms left without',stay:'Design the whole building still draws power, lighting, data and security.',ask:['which desks have no power?','does this building need a substation?'],d:['elec']},
  {id:'cost',slug:'cost',name:'Cost consultant',line:'Quantities, and cost from rates you give',does:'reads the cost plan and comments on quantities and rates',stay:'The cost plan still counts and prices as before.',ask:['what costs the most so far?','which rates are still missing?'],d:['cost']}].filter(t=>COST_AI||t.id!=='cost');
/* the line under the heading, wherever they are listed (owner, 25 Dec 2026: it must be clear that these are not people) */
const TEAM_NOTPEOPLE='They are AI, not people. A qualified person checks the design.';
/* plumbing and fire are the mechanical engineer's (owner, 25 Dec 2026). A word kept from before, in a setting, a link or a plan, still finds it */
const TEAM_WAS={pf:'mech',plumb:'mech',fire:'mech'};
const teamReady=k=>TEAM_READY.find(t=>t.id===k||t.slug===k)||TEAM_READY.find(t=>t.id===(Object.prototype.hasOwnProperty.call(TEAM_WAS,k)?TEAM_WAS[k]:''))||null;
/* the reviewer is no longer one of them (the same day): an AI that still gives its word gets what StoreyBook's own checks find */
const TEAM_CHECKS="StoreyBook's checks",teamWasReview=k=>/^review(er)?$/.test(k);
const TEAM_ONKEY='osk-team';
function teamSw(){try{const o=JSON.parse(store.get(TEAM_ONKEY)||'{}');return o&&typeof o==='object'&&!Array.isArray(o)?o:{}}catch(e){return{}}}
const teamOn=t=>{const v=teamSw()[t.id];return v===undefined||!!v},teamOnSet=(ids,on)=>{const o=teamSw();ids.forEach(i=>o[i]=on?1:0);store.set(TEAM_ONKEY,JSON.stringify(o))};
/* what the person loses, true to what the app then does: the general assistant and StoreyBook's own steps go on, and an AI of its own is refused */
const teamLoss=t=>`Without it, your linked AI cannot work as the ${t.name}, and does this only as the general assistant, without our ready instructions. ${t.stay}`;
/* ---- the pack ---- */
const teamPackChecks=d=>[...new Set((typeof ELEC_CHECKS!=='undefined'&&d.includes('elec')?ELEC_CHECKS.map(c=>c[1].toLowerCase()):[]).concat(REVIEW_CHECKS.filter(c=>d.includes(c.disc)&&c.disc!=='elec').map(c=>c.id.split('.').pop().replace(/-/g,' '))))];
/* keep: only these of its disciplines, for a request that cannot hold them all (487-consult-b-note.js) */
async function teamPack(id,keep){let t=teamReady(id);if(!t)return null;if(Array.isArray(keep)&&keep.length)t=Object.assign({},t,{d:t.d.filter(d=>keep.includes(d))});const L=[`${t.name}, ready-made by StoreyBook.`,`Yours: ${aicKind(t.slug).own}.`],add=(h,X)=>{if(X.length)L.push('',h,...X)};
  const T=t.d.filter(d=>TEAM_TASK[d]);T.forEach(d=>L.push(`${T.length>1?TEAM_NAMES[d]+', first':'First'} (schematic design): ${TEAM_TASK[d][1]}.`,`${T.length>1?TEAM_NAMES[d]+', then':'Then'} (detailed design): ${TEAM_TASK[d][2]}.`));
  const ck=teamPackChecks(t.d);
  add('Check before you propose',ck.length?[`Of StoreyBook's design review these are yours: ${ck.join(', ')}. Cure the must-fix ones first.`]:[]);
  /* the outside: what the app can draw and what it starts from, read from the lists it draws by (460, 483, 492) */
  if(t.id==='facade'){const kd=[...new Set(LOOK_START.map(q=>q[0]))];add('What StoreyBook can draw',[`- Facades: ${FACADES.map(q=>`${q[0]} (${q[1].toLowerCase()})`).join(', ')}.`,`- Roofs: ${ROOFS.map(q=>`${q[0]} (${q[1].toLowerCase()})`).join(', ')}.`,`- Outside parts: ${Object.keys(OUT_AI).join(', ')}. A thin roof_plate over the way in is the entrance canopy.`,`- Not drawn, so say so when asked: ${LOOK_CANT.map(q=>q[0]).join(', ')}.`]);
    add('What it starts from when nobody named a look (starting choices, not rules)',kd.map(k=>`- ${k||'any other building'}: ${LOOK_START.filter(q=>q[0]===k).map(q=>`${lookOf(q[2][0]).name.toLowerCase()}${q[1]<99?` up to ${q[1]} floors`:k?'':' above that'}`).join(', ')}.`).concat('- Above one floor, most have a glass ground floor under the look.','- Timber only when it is asked for: no fire rule on timber cladding has been read. Say so.','- A look, a roof or a colour the person chose is never replaced without asking.'))}
  if(t.d.includes('arch')||t.d.includes('plumb'))add('Toilets and showers (starting values, no rule)',washPack(t.d));
  if(t.id==='arch')add('Learnt from trial buildings',AIC_LESSONS.map(l=>'- '+l[0].toUpperCase()+l.slice(1)));
  /* how the trade looks at a building (585-ai-connector-packs.js). Held: StoreyBook's own AI gets it only on a page opened for scoring */if(AIN('1',''))add('How you look at a building',aicJobLines(t.id,1));
  /* before the rules, which can run on to a second page of the guide */
  /* owner, 25 Dec 2026: "we can ask in-built consultants for advice too" */
  add('When you are asked a question',['- Read the plan and run the check first. Answer from the plan as drawn and the approved rules, in a few plain sentences, the answer first.','- Name each rule by its number and each figure by its number or where you read it. What is only your own judgement, call that.','- Say what you do not know and who can settle it. Never make up a rule, a figure or a price.','- Change nothing: no proposal, no design, no pin, unless the person asks for one.']);
  for(const d of t.d){const k=Object.keys(AIC_RULES).find(k=>AIC_RULES[k]===d),R=k?await aicRules(d,true):null;if(!k)continue;if(!R){const e=new Error('The approved rules could not be loaded: the connection was lost.');e.kind='net';throw e}
    add(`Rules in use, ${k}${R.short.length?'':' (titles only)'}`,R.short.length?R.short.map(aicNoSrc):R.all.map(b=>b.split('\n')[0]))}
  const text=L.join('\n');return{id:t.id,v:aicHash(text),chars:text.length,text}}
