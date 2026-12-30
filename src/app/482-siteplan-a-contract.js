/* ================= the site brief: what the interview (480) hands to the drawing of the site (482-siteplan-b onward) =================
   Agreed between two coders. Change it only together. Person's sizes are metres, areas m2, places on the plan mm. No screen, no plan: plain data in, plain data out.
   src says where a value came from: person (said or chosen), start (a starting value, marked as one everywhere it shows), rule (a rule in use), plan (read off the open plan).
   null means nobody has settled it; a "none" is an answer. */
/* rules in use, docs/rules/architecture.md, metres: ARC-25 to ARC-29, ARC-33, ARC-34, ARC-53, ARC-57. side and road are for commercial buildings only; road by category 1, 2, 3, 4 to 5 and slip roads */
const SP_RULE={lot:[2.4,4.8],obst:[2.7,3],endLot:3,past:4.8,aisle1:6,aisle2:6.6,acc:[3.6,4.8],moto:[1,2.5],motoGap:0.5,head:2.2,ramp:0.1,rampMax:0.12,lane1:3.6,lanes:3,mscp:[6,4.5],side:3,road:[15,7.5,5,5]};
/* STARTING VALUES, not rules; metres. floor: the most m2 on one floor when there is no site to limit it. core: the bay at each end of a car park building for a stair, one of them with a lift */
const SP_START={lots:20,floor:1000,square:[50,30],court:[28,15],garden:[15,15],dropoff:[24,12],guard:[4,3],gap:10,deck:3,decks:6,core:3,wall:1.1,parapet:1};
/* an auditorium, starting values: m2 a seat with its aisles, and the stage */
const HALL_START={seat:1.5,stage:[10,6]};
const hallArea=(seats,stage)=>Math.round(seats*HALL_START.seat+(stage?HALL_START.stage[0]*HALL_START.stage[1]:0));
const SP_SRC=['person','start','rule','plan'],SP_PARK=['none','open','multi','basement','best'],SP_FRONT=['south','north','east','west'],SP_THING=['dropoff','court','garden','guardhouse','reserve'];
/* only this shape passes: from the interview, from a saved plan, from the AI Connector */
function siteplanClean(a){if(!a||typeof a!=='object'||Array.isArray(a)||a.v!==1)return null;
  const n=(v,lo,hi)=>typeof v==='number'&&isFinite(v)&&v>=lo&&v<=hi?v:null,i=(v,lo,hi)=>{const x=n(v,lo,hi);return x==null?null:Math.round(x)},src=v=>SP_SRC.includes(v)?v:'start',txt=(v,k)=>String(v==null?'':v).replace(/[\u0000-\u001f<>]+/g,' ').trim().slice(0,k),
    size=v=>Array.isArray(v)&&v.length===2&&n(v[0],1,1000)&&n(v[1],1,1000)?[v[0],v[1]]:null,back=v=>v&&typeof v==='object'&&n(v.m,0,100)!=null?{m:v.m,src:src(v.src)}:null,q=a.plot||{},b=q.setback||{},h=a.height,p=a.parking,s=a.square;
  const o={v:1,military:a.military===true,plot:{from:['drawn','size','area','none'].includes(q.from)?q.from:'none',size:size(q.size),area:n(q.area,30,5e6),setback:{side:back(b.side),road:back(b.road)},front:SP_FRONT.includes(q.front)?q.front:'south',src:src(q.src)},height:null,parking:null,square:null,things:[],halls:[]};
  if((o.plot.from==='size'&&!o.plot.size)||(o.plot.from==='area'&&!o.plot.area))o.plot.from='none';
  if(h&&h.none===true)o.height={none:true};else if(h&&n(h.limit,3,600)!=null)o.height={limit:h.limit,datum:h.datum==='sea'?'sea':'ground',ground:n(h.ground,-20,200),src:src(h.src)};
  if(p&&SP_PARK.includes(p.kind))o.parking=p.kind==='none'?{kind:'none',src:src(p.src)}:{kind:p.kind,lots:i(p.lots,1,3000)||SP_START.lots,lotsSrc:i(p.lots,1,3000)?src(p.lotsSrc):'start',accessible:i(p.accessible,0,100),motorcycles:i(p.motorcycles,0,2000)||0,decks:i(p.decks,2,12),src:src(p.src),/* basements of it, more than one */...(i(p.floors,2,20)?{floors:i(p.floors,2,20)}:{})};
  if(s)o.square=s.none===true?{none:true}:{name:txt(s.name,40)||'Parade square',size:size(s.size)||SP_START.square.slice(),src:size(s.size)?src(s.src):'start'};
  const id=(v,d)=>/^[a-z0-9-]{1,30}$/.test(v||'')?v:d;
  (Array.isArray(a.things)?a.things:[]).slice(0,20).forEach((t,k)=>{if(!t||!SP_THING.includes(t.kind))return;const z=size(t.size);let d=id(t.id,t.kind+(k+1));while(o.things.some(x=>x.id===d))d=d.slice(0,26)+'-'+(k+1);o.things.push({id:d,kind:t.kind,name:txt(t.name,40)||{dropoff:'Drop-off',court:'Sports court',garden:'Garden',guardhouse:'Guardhouse',reserve:'Kept clear'}[t.kind],size:z||(SP_START[t.kind==='guardhouse'?'guard':t.kind]||[20,20]).slice(),src:z?src(t.src):'start'})});
  (Array.isArray(a.halls)?a.halls:[]).slice(0,6).forEach(t=>{const seats=t&&i(t.seats,10,5000);if(seats)o.halls.push({room:txt(t.room,60)||'Auditorium',seats,stage:t.stage!==false,rake:t.rake==='stepped'?'stepped':'flat',src:src(t.src)})});
  return o}
/* accessible lots, on top of the others (ARC-59, other buildings) */
const siteAccLots=n=>n<1?0:n<=50?1:n<=100?2:2+Math.ceil((n-100)/200);
/* 90 degree lots both sides of two-way aisles, set out in metres from one corner: {size:[length,depth], lots:[{k:'car'|'acc'|'moto',x,y,w,d,up}], aisles:[{x,y,w,d}]}. up: the lot opens toward +y.
   deck: a floor of a car park building, where a cross aisle at each end leads to the ramp beside the block. More than one aisle, or a deck: a two-way aisle across each end joins them. One open aisle: it
   runs 4.8 m past the last lot, and the lots at its dead end are 3.0 m wide (ARC-27). The land asked for and the drawing both use this, so they cannot disagree */
function siteLotPlan(cars,acc,moto,rows,deck){const R=SP_RULE,S=Array.from({length:2*rows},()=>({w:0,L:[]})),loop=rows>1||deck,end=loop?R.aisle2:R.past,put=(k,w,g)=>{const s=S.reduce((a,b)=>b.w<a.w-1e-9?b:a);if(g&&s.L.length&&s.L[s.L.length-1].k!==k)s.w+=g;s.L.push({k,at:s.w,w});s.w+=w};
  for(let i=0;i<acc;i++)put('acc',R.acc[0]);for(let i=0;i<moto;i++)put('moto',R.moto[0],R.motoGap);const mo=S.map(s=>s.L.length&&s.L[s.L.length-1].k==='moto');S.forEach((s,i)=>{if(mo[i])s.w+=R.motoGap});for(let i=0;i<cars;i++)put('car',R.lot[0]);
  if(!loop)S.forEach(s=>{const e=s.L[s.L.length-1];if(e&&e.k==='car'){e.w=R.endLot;s.w+=R.endLot-R.lot[0]}});
  const len=Math.max(...S.map(s=>s.w)),D=2*R.lot[1]+R.aisle2,lots=[],aisles=[];S.forEach((s,j)=>{const r=j>>1,low=j%2===0;s.L.forEach(q=>{const d=q.k==='moto'?R.moto[1]:R.lot[1];lots.push({k:q.k,x:end+q.at,y:r*D+(low?R.lot[1]-d:R.lot[1]+R.aisle2),w:q.w,d,up:low})})});
  for(let r=0;r<rows;r++)aisles.push({x:0,y:r*D+R.lot[1],w:len+2*end,d:R.aisle2});if(loop)[0,end+len].forEach(x=>aisles.push({x,y:0,w:end,d:rows*D}));return{size:[len+2*end,rows*D],lots,aisles}}
/* the block that takes least land, no more than four times as long as deep: {rows, size, m2}. least: the shortest run of lots, for the ramp beside a deck */
function siteLotBest(cars,acc,moto,deck){let b=null,z1=null;for(let r=1;r<=8;r++){const z=siteLotPlan(cars,acc,moto,r,deck).size;let L=z[0],W=z[1];if(deck){/* the ramp stands beside the block: two lanes, long enough to climb a deck at the preferred slope, with the cross aisles at its ends. Then a bay at each end for a stair */L=Math.max(L,SP_START.deck/SP_RULE.ramp+2*SP_RULE.aisle2)+2*SP_START.core;W+=2*SP_RULE.lanes}
    const o={rows:r,size:[Math.ceil(L*10-1e-6)/10,Math.ceil(W*10-1e-6)/10]};o.m2=Math.ceil(o.size[0]*o.size[1]-1e-6);if(!z1)z1=o;if(Math.max(L,W)/Math.min(L,W)<=4&&(!b||o.m2<b.m2))b=o}return b||z1}
/* land each thing needs: for the warnings and the choices in the interview. saves: whether a car park building takes less land than an open one */
function siteNeed(sp){const p=sp.parking,out={parking:null,square:0,things:0,total:0};
  if(p&&(p.kind==='open'||p.kind==='best'||p.kind==='multi')&&p.lots){const acc=p.accessible==null?siteAccLots(p.lots):p.accessible,moto=p.motorcycles||0,open=siteLotBest(p.lots,acc,moto,false),ways=[];
    /* decks: the fewest that take no more than half of the land of the open one, or as many as were asked for */for(let k=p.decks||2;k<=(p.decks||SP_START.decks);k++)ways.push(Object.assign(siteLotBest(Math.ceil(p.lots/k),Math.ceil(acc/k),Math.ceil(moto/k),true),{decks:k,top:Math.round(((k-1)*SP_START.deck+SP_START.wall)*10)/10}));
    const multi=ways.find(w=>w.m2<=open.m2/2)||ways.sort((a,b)=>a.m2-b.m2)[0];out.parking={kind:p.kind,accessible:acc,open,multi,saves:multi.m2<open.m2}}
  if(sp.square&&!sp.square.none)out.square=Math.round(sp.square.size[0]*sp.square.size[1]);out.things=Math.round(sp.things.reduce((a,t)=>a+t.size[0]*t.size[1],0));
  out.total=(out.parking?(p.kind==='multi'?out.parking.multi.m2:out.parking.open.m2):0)+out.square+out.things;return out}
/* metres above the ground at the building that may be used: null when there is no limit or none is known, NaN when it is given above sea level and the ground is not known */
const siteCap=h=>!h||h.none?null:h.datum==='sea'?h.ground==null?NaN:h.limit-h.ground:h.limit;
/* whole storeys of ftf metres under the limit, with the parapet counted in. null: no limit, or not known */
function siteFloors(h,ftf,extra){const c=siteCap(h);if(c==null||isNaN(c)||!(ftf>0))return null;return Math.max(0,Math.floor((c-(extra==null?SP_START.parapet:extra))/ftf+1e-6))}
