/* ================= AI Connector: what there is, and what StoreyBook has an item for =================
   In the exam of 27 Dec 2026 (the second one) three of ten consultants told the person that something is missing which is drawn. The mechanical engineer's guide said that StoreyBook cannot draw hose reels: it
   could, since that week. Two never opened the list in which the thing stands. So:
     haveLib(id)     what the Library has of the things a trade asks for, and what it has not, read from the Library itself each time the guide is asked for. No guide says it in words of its own
                     (test/tools/linked-ai.mjs, "no-such-item", fails when one does and the Library has it)
     aicHave(id)     what is on the plan for one consultant: each kind of thing of its trade, how many and on which floors, the place of what there are few of; everything on the ground outside and on the
                     roof with its place, whoever it belongs to; and what the Library has of that trade and the plan has none of. It opens the figures of a consultant (aicTeamFacts), so it is in its first read
   Names and labels are data. HAVE holds STARTING VALUES: few, up to how many of a kind are told with their places; kinds, how many kinds; out, how many things outside. */
const HAVE={few:3,kinds:40,out:16};
/* what each trade may be asked for, by plain words. A word is looked for in the names of the Library, of the services and of the outside parts */
const HAVE_ASK={mech:['hose reel','landing valve','rising main','breeching inlet','fire extinguisher','sprinkler head','tank','pump','exhaust fan','vent pipe','grease trap','water heater','chiller','cooling tower','gas cylinder','fire hydrant','kitchen hood'],
  elec:['switchboard','distribution board','UPS','generator','transformer','battery','solar','call point','sounder','alarm panel','smoke detector','exit sign','emergency light','card reader','camera','EV charger','lightning conductor','electricity meter']};
/* the words of a name, each without its s; a name has a word when it stands in it whole: "tank", not "tankless" */
const haveIn=(ask,name)=>{const n=aicWords(name);return aicWords(ask).every(w=>n.includes(w))};
const haveList=()=>{const may=S?aicLibMay():()=>true;return LIB.filter(l=>may(l.code))};
function haveFind(ask,L){/* what a name says in brackets is what the thing goes with: a landing valve (rising main) is no main */const l=L.find(l=>(haveIn(ask,String(l.name).replace(/\(.*?\)/g,''))||haveIn(ask,l.cat))&&!haveNot(ask,l.name))||L.find(l=>String(l.code).toLowerCase()===ask.toLowerCase());if(l)return{code:l.code,name:l.name};const s=Object.values(SVC_SYS).find(s=>haveIn(ask,s.n));if(s)return{name:s.n};const k=Object.values(outKinds()).find(k=>haveIn(ask,k[1]));return k?{code:k[0],name:k[1]}:null}
/* a cylinder that puts a fire out is no gas for a kitchen */const haveNot=(ask,n)=>/^gas cyl/.test(ask)&&/suppress/i.test(n);
function haveLib(id){const A=HAVE_ASK[id];if(!A)return'';const on=[],off=[],L=haveList();A.forEach(a=>{const f=haveFind(a,L);if(f)on.push(a+(f.code?' '+aicT(f.code,20):''));else off.push(a)});
  return`In the Library now: ${on.join(', ')||'none of the usual things'}.${id==='mech'?' {"do":"fire_all"} lays out fire protection.':''}${off.length?` Not in the Library: ${off.join(', ')}. One may be on the plan under a label: search; if none, pin its place.`:''}`}
/* ---- on the plan ---- whose a thing is */
const HAVE_GAS=/\b(?:gas|lpg|fuel|diesel|petrol|oxygen|hydrogen|cylinders?)\b/i,HAVE_POWER=/\b(?:generators?|genset|transformers?|batter(?:y|ies)|switch ?gear|solar|ev charger|lightning)\b/i,HAVE_FIRE=/^(?:fhr|flv|fbi|fex)$/;
/* a cylinder that puts a fire out is no gas, unless its label says so */const haveGas=o=>{const l=haveLab(o);return l&&HAVE_GAS.test(l)||HAVE_GAS.test(o.name||'')&&!/suppress/i.test(o.name||'')};
const haveLab=o=>o.label&&!/^\s*[A-Z]{0,4}[- ]?\d*[a-z]?\s*$/i.test(o.label)?aicT(o.label,40):'';
/* its name without its size: "Workstation 1400 x 700" is a workstation. A label that says what it is comes first */
function haveName(o){if(svcRun(o)||isRiser(o)&&svcSys(o))return SVC_SYS[svcSys(o)].n+(svcRun(o)?'':', riser');const l=haveLab(o),n=aicLikely(o);return l&&l.toLowerCase()!==n.toLowerCase()?`${l} (${n.toLowerCase()})`:n}
function haveOwn(o){const t=tchN(o)+' '+(o.name||'');if(svcRun(o)||isRiser(o))return[srvDisc(svcSys(o))==='elec'?'elec':'mech'];if(isOpening(o))return isWin(o)?['arch','facade']:['arch'];if(isCol(o)||isBeam(o))return['struct'];if(isCore(o))return['arch','struct'];if(HAVE_POWER.test(t))return['elec','struct'];if(HAVE_GAS.test(t))return['mech','arch'];
  if(HAVE_FIRE.test(o.shape||''))return['mech','arch'];if(o.shape==='det'||o.shape==='fcp')return['elec','mech'];if(isSan(o))return['mech','arch'];if(SEEN_AIR.test(o.shape||'')||isDev(o)||sprHead(o)||/^(?:fcu|fan)/.test(o.shape||''))return['mech'];
  if(isElecPt(o)||elecIsLight(o)||elecBoard(o)||/^(?:EXIT|EML|ACR|DCT|CCTV|UPS|RK|WMC|AVR|TCP|MCP)/.test(o.code||'')||/^(?:Electrical|Security|Solar PV)$/.test(o.cat||''))return['elec'];if(/^(?:TANK|PUMP)$/.test(o.code||''))return['mech','struct'];if(o.cat==='Plant'||o.cat==='Services')return['mech'];return['arch']}
/* furniture is told by its kind: thirty names of chairs help nobody. The things of a kind that are not like the rest keep their label */
const haveKind=(o,own)=>own[0]==='arch'&&!isOpening(o)&&!isCore(o)&&!haveLab(o)?String(o.cat||'Things'):haveName(o);
const haveAt=(o,F)=>{const q=F&&F.R.at(o.x,o.y);return`${seenAt(o.x,o.y)}${q?' in '+aicQ(q.name,30):''}`};
function haveFloors(){const nm=levelNames(S.bld),out=[];dsEach((O,n,i,l)=>out.push({O,name:n||nm[l.id],i,R:dsRooms(O)}));return out}
function aicHave(id){const F=haveFloors(),g=groundI(S.bld),n0=F.length,K=new Map(),out=[],top=(roofMode?S.objs:S.bld.roofFit||[]).filter(o=>o&&o.t==='item'),names=new Set(),lib=haveList(),flo=f=>f.length===n0&&n0>1?'every floor':aicFlRun(f);
  const put=(k,f,o,l)=>{const e=K.get(k)||K.set(k,{n:0,l:0,F:[],P:[]}).get(k);e.n++;e.l+=l||0;if(!e.F.includes(f.name))e.F.push(f.name);if(e.P.length<=HAVE.few&&o.x!=null)e.P.push([f.name,haveAt(o,f)])};
  F.forEach(f=>f.O.forEach(o=>{if(isSite(o)||o.t!=='item'&&!svcRun(o))return;names.add(haveName(o)+' '+(o.name||''));const own=haveOwn(o);if(f.i===g&&o.x!=null&&!svcRun(o)&&!isOpening(o)&&!isCol(o)&&!isBeam(o)&&!isCore(o)&&!f.R.at(o.x,o.y)&&!isCeil(o)&&!haveInWall(o,f)){out.push(`${haveName(o)} at ${seenAt(o.x,o.y)} on ${f.name}, in no room`);if(!own.includes(id))return}
    if(own.includes(id)&&!(id==='facade'&&isWin(o)&&f.R.length&&!facOuter(o,f.O)))put(haveKind(o,own),f,o,svcRun(o)?svcLen(o)/1000:0)}));
  top.forEach(o=>names.add(haveName(o)+' '+(o.name||'')));
  const L=[...K].sort((a,b)=>(b[1].l?1:0)-(a[1].l?1:0)),few=[],at=new Map();L.slice(0,HAVE.kinds).forEach(([k,e])=>{const t=`${k} ${e.l?`${Math.max(1,Math.round(e.l))} m`:e.n}`;if(!e.l&&e.n<=HAVE.few&&e.P.length===e.n){const by=new Map();e.P.forEach(([f,p])=>(by.get(p)||by.set(p,[]).get(p)).push(f));few.push(`${t}, ${[...by].map(([p,N])=>`${n0>1?aicFlRun(N)+' ':''}at ${p}`).join(' and ')}`)}else{const f=flo(e.F);(at.get(f)||at.set(f,[]).get(f)).push(t)}});
  const said=[...at].map(([f,T])=>`on ${f}: ${T.join(', ')}`).concat(few);
  /* the ground: every part with its place, the small ones only counted; then what stands out there and is no outside part */const G=aicGroundLines(S).map(t=>t.replace(/ \[[^\]]*\]$/,'').replace(/, no setback set|, assumed by StoreyBook/g,'')),roof=new Map();top.forEach(o=>{const k=haveName(o);(roof.get(k)||roof.set(k,[]).get(k)).push(seenAt(o.x,o.y))});
  const all=out.concat(G),none=(HAVE_ASK[id]||[]).filter(a=>haveFind(a,lib)&&![...names].some(n=>haveIn(a,n)&&!haveNot(a,n)));
  return[`What there is of yours, all floors counted together: ${said.join('; ')||'nothing'}${L.length>HAVE.kinds?`; and ${L.length-HAVE.kinds} more kinds`:''}.`,`Outside on the ground, whoever it belongs to: ${all.slice(0,HAVE.out).join('; ')||'nothing'}${all.length>HAVE.out?`; and ${all.length-HAVE.out} more: read_plan with parts site`:''}.`,`On the roof: ${[...roof].map(([k,P])=>`${P.length>1?P.length+' ':''}${k} at ${P.slice(0,4).join(' and ')}${P.length>4?` and ${P.length-4} more`:''}`).join('; ')||'nothing'}.`,...(none.length?[`Searched on every floor, outside and on the roof, by name and label, and not found: ${none.join(', ')}.`]:[])]}
/* fixed to the outside wall, half in it: no thing that stands outside, but an inlet is told all the same, as its side matters */
const haveInWall=(o,f)=>o.shape!=='fbi'&&f.R.some(q=>q.pts.some((p,i)=>segDist(o.x,o.y,p,q.pts[(i+1)%q.pts.length])<P0Wall()/2+Math.min(+o.w||0,+o.d||0)/2+60))&&(isElecPt(o)||/^(?:ACR|DCT|CCTV|EXIT|EML)/.test(o.code||'')||HAVE_FIRE.test(o.shape||''));
function aicHaveSay(id){try{return aicHave(id)}catch(e){console.error('what there is',e);return['What there is could not be counted. Look for a thing with read_plan before you say that it is missing.']}}
/* the rule for all five */
const HAVE_RULE='- Before you say that something is missing or not drawn, look for it: "What there is" in read_plan, then {"floor":"all","kind":"hose reel"}, every word for it. In the reply name the search: "searched every floor, outside and the roof for hose reel: none".';
