/* ================= the consultants that are ready to use =================
   Owner, 25 Dec 2026: "cant we get some agents already set up for them to select if they want to use them or not?" and "these agents should already be pre-trained by us,
   just an option for them to use". Eight, all on until the person switches one off, which asks first (his words the same day); the choice stays in this browser. Used by the AI Connector (585), and read by the tests.
   A pack is what StoreyBook gives an AI that works as one of them. It is put together here from what the app already has, so there is no second copy to go stale: the
   role and the two stages from the design team (476), StoreyBook's own routing, the checks of the design review, the lessons from the trial buildings, and the rules in
   use of its discipline. It does not change the AI model itself, so the page says "Ready-made by StoreyBook", not trained, until a pack has a score behind it */
/* id: the word an AI gives. slug: its address if it gets an AI of its own. arch-9 is one that every version of the site knows already, so the link object needs no change. d: its disciplines */
const TEAM_READY=[
  {id:'arch',slug:'arch',name:'Architect',line:'Floors, rooms, doors and furniture',does:'plans the floors, rooms, doors and furniture, with our rules and what our trial buildings taught us',d:['arch']},
  {id:'facade',slug:'arch-9',name:'Facade designer',line:'Outside walls, windows, roof, entrance',does:'draws the outside only, the walls, windows, roof and entrance, and cannot move a room',d:['facade']},
  {id:'struct',slug:'struct',name:'C&S engineer',line:'Columns, beams, slabs, foundations',does:'places columns, beams, slabs and foundations, and keeps them clear of doors and corridors',d:['struct']},
  {id:'mech',slug:'mech',name:'Mechanical engineer',line:'Air conditioning and ventilation',does:'lays out air conditioning and ventilation: plant, ducts and grilles',d:['mech']},
  {id:'elec',slug:'elec',name:'Electrical engineer',line:'Power, lighting, data, security',does:'lays out power, lighting, data and security, and finds desks and rooms left without',d:['elec']},
  {id:'pf',slug:'pf',name:'Plumbing and fire engineer',line:'Water, drainage, sprinklers',does:'lays out water, drainage and sprinklers, and knows where our fire rules ask for them',d:['plumb','fire']},
  {id:'cost',slug:'cost',name:'Cost consultant',line:'Quantities, and cost from rates you give',does:'reads the cost plan and comments on quantities and rates',d:['cost']},
  {id:'review',slug:'review',name:'Reviewer',line:'Finds what is wrong and whose it is',does:'checks every part of the plan and leaves a pin for whoever must put it right',d:[]}];
const teamReady=k=>TEAM_READY.find(t=>t.id===k||t.slug===k)||null;
const TEAM_ONKEY='osk-team';
function teamSw(){try{const o=JSON.parse(store.get(TEAM_ONKEY)||'{}');return o&&typeof o==='object'&&!Array.isArray(o)?o:{}}catch(e){return{}}}
const teamOn=t=>{const v=teamSw()[t.id];return v===undefined||!!v},teamOnSet=(ids,on)=>{const o=teamSw();ids.forEach(i=>o[i]=on?1:0);store.set(TEAM_ONKEY,JSON.stringify(o))};
/* what the person loses, true to what the app then does: the general assistant and StoreyBook's own steps go on, and an AI of its own is refused */
const TEAM_STAY={cost:'The cost plan itself stays',review:'The design review itself stays'};
const teamLoss=t=>`Without it, your linked AI cannot work as the ${t.name}, and does this only as the general assistant, without our ready instructions. ${TEAM_STAY[t.id]||'StoreyBook\'s own steps still draw this part'}.`;
/* ---- the pack ---- */
const teamPackChecks=d=>[...new Set((typeof ELEC_CHECKS!=='undefined'&&d.includes('elec')?ELEC_CHECKS.map(c=>c[1].toLowerCase()):[]).concat(REVIEW_CHECKS.filter(c=>d.includes(c.disc)&&c.disc!=='elec').map(c=>c.id.split('.').pop().replace(/-/g,' '))))];
async function teamPack(id){const t=teamReady(id);if(!t)return null;const L=[`${t.name}, ready-made by StoreyBook.`,`Yours: ${aicKind(t.slug).own}.`],add=(h,X)=>{if(X.length)L.push('',h,...X)};
  const T=t.d.filter(d=>TEAM_TASK[d]);T.forEach(d=>L.push(`${T.length>1?TEAM_NAMES[d]+', first':'First'} (schematic design): ${TEAM_TASK[d][1]}.`,`${T.length>1?TEAM_NAMES[d]+', then':'Then'} (detailed design): ${TEAM_TASK[d][2]}.`));
  const ck=teamPackChecks(t.d);
  add('Check before you propose',ck.length?[`Of StoreyBook's design review these are yours: ${ck.join(', ')}. Cure the must-fix ones first.`]:t.id==='review'?['Run the whole design review, every discipline. Then look for what no check sees, and say that it is your view and not a rule.']:[]);
  /* the outside: what the app can draw and what it starts from, read from the lists it draws by (460, 483, 492) */
  if(t.id==='facade'){const kd=[...new Set(LOOK_START.map(q=>q[0]))];add('What StoreyBook can draw',[`- Facades: ${FACADES.map(q=>`${q[0]} (${q[1].toLowerCase()})`).join(', ')}.`,`- Roofs: ${ROOFS.map(q=>`${q[0]} (${q[1].toLowerCase()})`).join(', ')}.`,`- Outside parts: ${Object.keys(OUT_AI).join(', ')}. A thin roof_plate over the way in is the entrance canopy.`,`- Not drawn, so say so when asked: ${LOOK_CANT.map(q=>q[0]).join(', ')}.`]);
    add('What it starts from when nobody named a look (starting choices, not rules)',kd.map(k=>`- ${k||'any other building'}: ${LOOK_START.filter(q=>q[0]===k).map(q=>`${lookOf(q[2][0]).name.toLowerCase()}${q[1]<99?` up to ${q[1]} floors`:k?'':' above that'}`).join(', ')}.`).concat('- Above one floor, most have a glass ground floor under the look.','- Timber only when it is asked for: no fire rule on timber cladding has been read. Say so.','- A look, a roof or a colour the person chose is never replaced without asking.'))}
  if(t.id==='arch')add('Learnt from trial buildings',AIC_LESSONS.map(l=>'- '+l[0].toUpperCase()+l.slice(1)));
  for(const d of t.d){const k=Object.keys(AIC_RULES).find(k=>AIC_RULES[k]===d),R=k?await aicRules(d):null;if(!k)continue;if(!R){const e=new Error('The approved rules could not be loaded: the connection was lost.');e.kind='net';throw e}
    add(`Rules in use, ${k}${R.short.length?'':' (titles only)'}`,R.short.length?R.short.map(aicNoSrc):R.all.map(b=>b.split('\n')[0]))}
  const text=L.join('\n');return{id:t.id,v:aicHash(text),chars:text.length,text}}
