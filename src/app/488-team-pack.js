/* ================= the consultants that are ready to use =================
   Owner, 25 Dec 2026: "cant we get some agents already set up for them to select if they want to use them or not?" and "these agents should already be pre-trained by us,
   just an option for them to use". Eight, all off until the person switches one on; the choice stays in this browser. Used by the AI Connector (585), and read by the tests.
   A pack is what StoreyBook gives an AI that works as one of them. It is put together here from what the app already has, so there is no second copy to go stale: the
   role and the two stages from the design team (476), StoreyBook's own routing, the checks of the design review, the lessons from the trial buildings, and the rules in
   use of its discipline. It does not change the AI model itself, so the page says "Ready-made by StoreyBook", not trained, until a pack has a score behind it */
/* id: the word an AI gives. slug: its address if it gets an AI of its own. arch-9 is one that every version of the site knows already, so the link object needs no change. d: its disciplines */
const TEAM_READY=[
  {id:'arch',slug:'arch',name:'Architect',line:'Floors, rooms, doors and furniture',d:['arch']},
  {id:'facade',slug:'arch-9',name:'Facade designer',line:'Outside walls, windows, roof, entrance',d:['facade']},
  {id:'struct',slug:'struct',name:'C&S engineer',line:'Columns, beams, slabs, foundations',d:['struct']},
  {id:'mech',slug:'mech',name:'Mechanical engineer',line:'Air conditioning and ventilation',d:['mech']},
  {id:'elec',slug:'elec',name:'Electrical engineer',line:'Power, lighting, data, security',d:['elec']},
  {id:'pf',slug:'pf',name:'Plumbing and fire engineer',line:'Water, drainage, sprinklers',d:['plumb','fire']},
  {id:'cost',slug:'cost',name:'Cost consultant',line:'Quantities, and cost from rates you give',d:['cost']},
  {id:'review',slug:'review',name:'Reviewer',line:'Finds what is wrong and whose it is',d:[]}];
const teamReady=k=>TEAM_READY.find(t=>t.id===k||t.slug===k)||null;
const TEAM_ONKEY='osk-team';
function teamSw(){try{const o=JSON.parse(store.get(TEAM_ONKEY)||'{}');return o&&typeof o==='object'&&!Array.isArray(o)?o:{}}catch(e){return{}}}
/* on: switched on here; or never touched, and made an agent of its own before there were switches, so that nothing already set up stops */
const teamOn=t=>{const v=teamSw()[t.id];return v===undefined?!!aicAgent(t.slug):!!v},teamOnSet=(ids,on)=>{const o=teamSw();ids.forEach(i=>o[i]=on?1:0);store.set(TEAM_ONKEY,JSON.stringify(o))};
/* ---- the pack ---- */
const teamPackChecks=d=>[...new Set((typeof ELEC_CHECKS!=='undefined'&&d.includes('elec')?ELEC_CHECKS.map(c=>c[1].toLowerCase()):[]).concat(REVIEW_CHECKS.filter(c=>d.includes(c.disc)&&c.disc!=='elec').map(c=>c.id.split('.').pop().replace(/-/g,' '))))];
/* the lines of the facade commands: the same text StoreyBook's own assistant reads */
const TEAM_FACDO=/^(building|floor|windows?|outside|paint|reset_colour)$/;
async function teamPack(id){const t=teamReady(id);if(!t)return null;const L=[`${t.name}, ready-made by StoreyBook.`,`Yours: ${aicKind(t.slug).own}.`],add=(h,X)=>{if(X.length)L.push('',h,...X)};
  const T=t.d.filter(d=>TEAM_TASK[d]);T.forEach(d=>L.push(`${T.length>1?TEAM_NAMES[d]+', first':'First'} (schematic design): ${TEAM_TASK[d][1]}.`,`${T.length>1?TEAM_NAMES[d]+', then':'Then'} (detailed design): ${TEAM_TASK[d][2]}.`));
  const ck=teamPackChecks(t.d);
  add('Check before you propose',ck.length?[`Of StoreyBook's design review these are yours: ${ck.join(', ')}. Cure the must-fix ones first.`]:t.id==='review'?['Run the whole design review, every discipline. Then look for what no check sees, and say that it is your view and not a rule.']:[]);
  if(t.id==='arch')add('Learnt from trial buildings',AIC_LESSONS.map(l=>'- '+l[0].toUpperCase()+l.slice(1)));
  for(const d of t.d){const k=Object.keys(AIC_RULES).find(k=>AIC_RULES[k]===d),R=k?await aicRules(d):null;if(!k)continue;if(!R){const e=new Error('The approved rules could not be loaded: the connection was lost.');e.kind='net';throw e}
    add(`Rules in use, ${k}${R.short.length?'':' (titles only)'}`,R.short.length?R.short.map(aicNoSrc):R.all.map(b=>b.split('\n')[0]))}
  const text=L.join('\n');return{id:t.id,v:aicHash(text),chars:text.length,text}}
