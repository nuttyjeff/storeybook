/* ================= services: the plant rooms and what stands in them =================
   A consultant's design is a system: where the water comes in, where the tanks and pumps are, and the rooms they stand in. This file
   1. asks the floor planner (468-arch-plan.js, ARCH_PLANT) for the plant rooms the rules in use ask for, in every building it plans (owner, 23 Dec 2026), but for a tenant's floor:
        sprinkler pump room, on the first storey or above, where sprinklers are drawn: MEC-09 (its floor not lower than the main floor level)
        sprinkler tank room: MEC-04 asks for it, no rule in use places it. In the basement where there is one, else beside the pumps (owner, 23 Dec 2026)
        wet riser pump room and tank room above 60 m habitable height: MEC-02, MEC-47 (at least 27 L/s for 30 minutes, 48.6 m3, for each wet rising main)
        high level water tank room on the top storey, and a low level tank room and water pump room on the first storey, by the site's height: SVC-D37, MEC-46 (duplicate pumps)
        MDF room on the first or second storey of a building that is not homes: ELE-23 (its least size), ELE-24 (where)
      They go in what the rooms asked for leave, behind or beside the core and never across the front, and take the place of no room asked for. Where there is no space the reply says so.
      Every room size and place that no rule gives is a starting value and the reply says so.
   2. puts the equipment in them (as the rooms are planned; the design steps plumb.plant and fire.plant do it for rooms drawn by hand): sectional tank modules, a duty and a standby
      pump, clear of the door. Nothing is sized: tank sizes wait for SS CP 52 and the plumbing engineer.
   3. joins each riser to its plant (steps plumb.plantpipe and fire.plantpipe) and gives a one-line diagram of each system for the sheets (plantRiserDiagram).
   4. reviews it: a plant room missing or empty, a riser that reaches no plant, a shaft that does not line up.
   5. keeps what the app laid out apart from what a person drew (svcAuto), so that planning rooms afresh takes only its own away.
   No figure here is a rule unless it names one. Advisory: a qualified person must check it. */
/* starting values, not rules: room areas in m2, and the access space kept round equipment in mm (SVC-D36, plant room clearances, is not read) */
const PLANT_START={sprPump:30,sprTank:40,wrPump:30,wrTank:40,hiTank:30,loTank:30,wPump:20,access:600,gap:600,aisle:1200};
/* MEC-47: 27 L/s for at least 30 minutes, for each wet rising main */
const PLANT_WR_M3=27*30*60/1000;
/* ELE-23: the least MDF floor area by the development's usable floor area (m2): [up to, area]; up to 2,000 m2 the room is 3 x 2 m */
const PLANT_MDF=[[2000,6],[5000,12],[12000,20],[25000,30],[50000,40],[75000,60],[100000,80],[125000,100],[150000,120],[175000,140],[200000,160]];
const PLANT_ADV='Advisory only: a qualified person must check it.';
/* the kinds of plant room, by name: key, the equipment, who owns it, its label */
const PLANT_KINDS=[
  {k:'sprPump',tag:'Spr. pumps',re:/sprinkler.*pump|fire pump/i,disc:'fire',eq:'pumps',label:'Sprinkler pump',rule:'MEC-09'},
  {k:'wrPump',tag:'WR pumps',re:/wet riser.*pump/i,disc:'fire',eq:'pumps',label:'Wet riser pump',rule:'MEC-02'},
  {k:'sprTank',tag:'Spr. tank',re:/sprinkler.*tank/i,disc:'fire',eq:'tanks',label:'Sprinkler tank, not sized (SS CP 52 is not read)',rule:'MEC-04'},
  {k:'wrTank',tag:'WR tank',re:/wet riser.*tank|hydrant.*tank/i,disc:'fire',eq:'tanks',label:`Wet riser tank, at least ${Math.round(PLANT_WR_M3*10)/10} m3 for each wet rising main (MEC-47)`,rule:'MEC-47'},
  {k:'hiTank',tag:'HL water tank',re:/high.?level.*tank|roof.*tank/i,disc:'plumb',eq:'tanks',label:'High level water tank, not sized (about one day\'s use, SVC-D37)',rule:'SVC-D37'},
  {k:'loTank',tag:'LL water tank',re:/low.?level.*tank|transfer.*tank/i,disc:'plumb',eq:'tanks',label:'Low level water tank, not sized (MEC-46)',rule:'MEC-46'},
  {k:'wPump',tag:'Water pumps',re:/water pump|transfer pump|booster pump/i,disc:'plumb',eq:'pumps',label:'Water pump',rule:'MEC-46'}];
/* the short name a plant room shows on the plan (the full one stays in Details and the schedule), and the equipment that shows no label of its own */
const plantTag=n=>{n=String(n||'');const K=PLANT_KINDS.find(q=>q.re.test(n));return K?K.tag:/^mdf room$/i.test(n.trim())?'MDF':null},plantQuiet=o=>!!o&&o.t==='item'&&/^(PUMP|TANK)$/.test(o.code||'')&&PLANT_KINDS.some(K=>String(o.label||'').startsWith(K.label.split(',')[0]));
const plantKind=r=>r&&r.t==='room'?PLANT_KINDS.find(q=>q.re.test(r.name||''))||null:null;
/* the habitable height of a brief (mm): the top storey's floor over the first's */
function plantTop(c){ensureBld(S);const L=S.bld.levels,st=levelStack(S.bld),up=L.map((l,i)=>[l,st[i]]).filter(([l])=>l.kind!=='B');if(up.length===(c.storeys||1))return up[up.length-1][1].ffl-up[0][1].ffl;return Math.max(0,(c.storeys||1)-1)*SPR_FTF()}
/* the rooms the rules ask for, for the planner, when it is asked to plan them (always, but for a tenant's floor; "plant":false leaves them out). c: see archPlantRooms */
function plantRooms(c){if(!c||c.tenant||c.plant===false||!c.floors.includes('L1'))return[];const out=[],n=c.storeys||1,sv=a=>`about ${a} m2 is a starting value, not a rule`,top=plantTop(c),bs=c.basements>0,all=c.floors.length>=n,
    /* where: the first storey, or the second when the first has no space for it and the rule lets it */add=(name,area,floor,why,x)=>out.push(Object.assign({name,area,floor,why},x||{})),up={or:n>1?['L2']:[]};
  if(c.sprinklers){add('Sprinkler pump room',PLANT_START.sprPump,'L1',`rule MEC-09 puts the sprinkler pumps in a fire pump room whose floor is not lower than the main floor level; ${sv(PLANT_START.sprPump)}`,up);
    const say=`rule MEC-04 asks for a sprinkler tank room. No rule in use says which floor it goes on or how large the tank is (SS CP 52 is not read), so ${bs?'the basement':'the first storey, near its pumps,'} is a starting position and ${sv(PLANT_START.sprTank)}`;
    if(bs)add('Sprinkler tank room',PLANT_START.sprTank,'B1',say,{say:' It takes the place of a room in the basement.'});else add('Sprinkler tank room',PLANT_START.sprTank,'L1',say,up)}
  if(top>60000){add('Wet riser pump room',PLANT_START.wrPump,'L1',`over 60 m a wet rising main is needed and its pumps go in a fire pump room not lower than the main floor level (rule MEC-02); ${sv(PLANT_START.wrPump)}`,up);
    add('Wet riser tank room',PLANT_START.wrTank,'L1',`each wet rising main needs a tank of at least ${Math.round(PLANT_WR_M3*10)/10} m3 (rule MEC-47); ${sv(PLANT_START.wrTank)} and the floor is a starting position`,up)}
  const amsl=dsAmsl();if(amsl!=null){const at=top/1000+amsl,mode=at<=DS_WATER.main?'direct':at<=DS_WATER.tank?'tank':'pumped',est='worked out from the top storey\'s floor until the fittings are drawn';
    if(mode!=='direct'&&all)add('High level water tank room',PLANT_START.hiTank,'top',`the top storey is ${fmt(Math.round(at*10)/10)} m above mean sea level, so the water comes from a high level tank (rule SVC-D37, ${est}); no approved rule gives a day's use of water, so ${sv(PLANT_START.hiTank)}`);
    if(mode==='pumped'){add('Low level water tank room',PLANT_START.loTank,'L1',`above ${DS_WATER.tank} m a low level tank and pumps lift the water to the high level tank (rules SVC-D37 and MEC-46); ${sv(PLANT_START.loTank)}`);add('Water pump room',PLANT_START.wPump,'L1',`the duplicate pumps of rule MEC-46; ${sv(PLANT_START.wPump)}`)}}
  if(!sprHomes([S.name,c.text,S.brief&&S.brief.title].filter(Boolean).join(' '))&&c.area>0){const A=c.area*(n+(c.basements||0)),row=PLANT_MDF.find(r=>A<=r[0]);
    if(row)add('MDF room',row[1],'L1',`rule ELE-23 gives at least ${row[1]===6?'3 x 2 m':row[1]+' m2'} for ${fmt(Math.round(A))} m2 of floor (all the floor area, as the usable area is not known yet), 3.5 m high, and rule ELE-24 puts it on the first or second storey`,Object.assign({fix:1},up))}
  return out}
/* ---- where they go: behind or beside the core, never across the front, where the entrance lobby is ---- */
/* one floor's plant rooms into what is left of its rows (archLay, 468). strips: the rows; K: the core. Gives the rooms with no place. A building of one storey (K.plant) has its ways in at the ends of its
   corridor and no lobby in front, so there the row across the corridor is not a front */
function plantRow(L,strips,K){const un=[];L.forEach(r=>{const C=[];strips.forEach(s=>{if(!K.plant&&!s.v&&s.d0>=K.y1-1)return;(s.pl||s.band?[2500,3000,4000,5000,s.dep].filter(d=>d===s.dep||d<=s.dep-(s.pl?0:3000)):[s.dep]).forEach(d=>{/* a small room in a deep row is wider than it need be, so that it is a room and not a slot */const w=Math.max(ARCH_R(r.area*1e6/d),ARCH_R(Math.max(2000,d/3.3))),q=w/d;if(w>s.len-s.use+1||q>3.4||w*d>Math.max(20e6,r.area*1.6e6))return;
      const p=Math.abs(Math.log(q/1.2))+w*d/(r.area*1e6)-1+(s.pl?0.1:0)-0.15*(s.use+w)/s.len;C.push({s,w,d,p})})});
    /* the best shape first; r.alt: that many places further down the list, for a plan that loses less */C.sort((a,b)=>a.p-b.p);const best=C[r.alt||0];
    if(best){best.s.list.push({r,w:best.w,d:best.d});best.s.use+=best.w}else un.push(r)});return un}
/* every plant room to a floor: first where it takes nothing asked for, on its own floor or another its rule allows; then where it takes only space the desks had, which the reply says as for any
   desk that does not fit; else it is left out and the reply says why. need: archNeed's; lay: the floors laid out; again(j, need): one floor laid out again */
function plantPlace(need,lay,names,again){(need.plant||[]).forEach(r=>{const n0=fmt(Math.round(r.area)),why=r.why.replace(/\.$/,'');if(!names.includes(r.floor)){need.start.push(`${r.name} of ${n0} m2 is wanted on ${r.floor}${why?': '+why:''}.${r.say||' The planner does not lay out that floor: draw it there by hand.'}`);return}
    const J=[r.floor,...r.or].map(f=>names.indexOf(f)).filter(j=>j>=0);let hit=null;for(const desks of[false,true])for(const j of J)for(const f of r.fix?[1]:[1,0.85,0.7])for(let alt=0;alt<(desks?1:5);alt++){if(hit)break;const q={name:r.name,k:'plant',area:r.area*f,seats:null,one:true,j:0,alt},t=Object.assign({},need.floors[j],{plantIn:(need.floors[j].plantIn||[]).concat(q)}),a=again(j,t),L=lay[j];
        if(!a||a.unp.length||a.un.length>L.un.length||a.lost>L.lost+0.1||a.noDoor>L.noDoor||!desks&&Math.min(a.seats,a.want)<Math.min(L.seats,L.want))continue;hit={j,t,a,q}}
    if(hit){need.floors[hit.j]=hit.t;lay[hit.j]=hit.a;const s=hit.a.ids.find(s=>s.name===r.name),m=s?Math.round(s.area):Math.round(hit.q.area);need.start.push(`${r.name} of ${fmt(m)} m2 added on ${names[hit.j]}${why?': '+why:''}${m<Math.round(r.area)-1?`; drawn smaller than its starting ${n0} m2, so that nothing you asked for is left out`:''}.`);need.plantAt=true}
    else need.start.push(`${r.name} is not drawn: behind and beside the core of ${J.map(j=>names[j]).join(' and ')} no ${n0} m2 is left without taking a room you asked for or the entrance. It is wanted because ${why||'another part of the app asks for it'}. Make the floor larger or ask for fewer rooms there, or draw it by hand.`)});if(need.plantAt)need.start.push('The plant rooms stand behind or beside the core, away from the entrance: a starting position, as no rule in use says where on a floor they go.')}
/* after the rooms are drawn: the sprinkler tank in the basement, and the equipment in every plant room. F: [{l, base, name}] the floors just planned. Gives lines for the reply */
function plantAfter(F,o){const say=[],t=plantBasement(true);if(t)say.push(t);let n=0;if(o.furniture===false)return say;const put=(l,base)=>base.filter(r=>plantKind(r)).forEach(r=>{const K=plantKind(r),q=plantFit(r,base.concat(l.fit||[]),K);if(q.note)say.push(q.note);q.cmds.forEach(c=>{const x=placeObjs(aiLib(c.code),c.x,c.y,c.rotation)[0];x.label=c.label;x.pl=1;(l.fit=l.fit||[]).push(x);n++})});
  F.forEach(f=>put(f.l,f.base));if(n)say.push(`Tanks and pumps stand in the plant rooms: nothing is sized, that waits for the engineer.`);return say}
/* a tank room of A m2 cut out of an open office of the floor in base, against one of its walls and not where wet() says drains go: {add: [room, door], a, of} or null */
function plantCut(base,A,wet){const rooms=base.filter(q=>q.t==='room'),l=aiLib('DR1000');let best=null;if(!l)return null;rooms.filter(q=>q.pl&&/^(open|spare)$/.test(archKind(q.name))||/^flexible space/i.test(q.name||'')&&q.pl).forEach(q=>{const b=bboxPts(q.pts);[[8000,A*125],[A*125,8000]].forEach(([w,d])=>{for(let x=b.x0;x+w<=b.x1+1;x+=500)for(let y=b.y0;y+d<=b.y1+1;y+=500){const L=x-b.x0<1,R=b.x1-x-w<501,B=y-b.y0<1,T=b.y1-y-d<501,n=L+R+B+T;if(!n)continue;const p={pts:rectP(x,y,x+w,y+d)};let ok=true;for(let i=0;i<=4&&ok;i++)for(let j=0;j<=4&&ok;j++)ok=pointInPoly(x+20+(w-40)*i/4,y+20+(d-40)*j/4,q.pts);
      if(!ok||wet(p)||base.some(o=>o.t==='item'&&isOpening(o)&&!isWin(o)&&o.x>x-900&&o.x<x+w+900&&o.y>y-900&&o.y<y+d+900))continue;if(best&&n<=best.n)continue;/* the door on a side that faces the office */const S=[[x+w/2,y+d,180,x+w/2,y+d+900],[x+w/2,y,0,x+w/2,y-900],[x+w,y+d/2,90,x+w+900,y+d/2],[x,y+d/2,270,x-900,y+d/2]].find(s=>pointInPoly(s[3],s[4],q.pts));if(S)best={n,q,p,S}}})});
  if(!best)return null;const S=best.S,D=placeObjs(l,Math.round(S[0]),Math.round(S[1]),S[2]);D.forEach(o=>{o.pl=1});return{a:A,of:best.q.name,add:[{id:uid(),t:'room',name:'Sprinkler tank room',pts:best.p.pts.map(p=>p.map(Math.round)),gid:null,pl:1},...D]}}
/* the sprinkler tank room of a building the planner laid out, in its upper basement: a basement starts as a copy of a floor above, so one of the rooms copied there becomes it. Gives a line, or ''. raw: the plan's
   floors are already the ones to change (the planner is at work on them) */
function plantBasement(raw){const b=S.bld;let R0=null;if(!b||!raw&&!b.arch||b.arch&&b.arch.opts&&b.arch.opts.plant===false)return'';const l=b.levels.filter(q=>q.kind==='B').pop();if(!l)return'';if(!raw)syncFloorOut(S);if(!sprNow().on.size)return'';const all=b.levels.map(q=>q.unique?q.base||[]:b.typical||[]),tank=q=>q.t==='room'&&/sprinkler.*tank/i.test(q.name||'');if(all.flat().some(tank))return'';
  /* not under the way from a fitting of the floor above to the pipe shaft: rule SVC-D21 keeps drains from over tanks */const up=b.levels[b.levels.indexOf(l)+1],U=up?(up.unique?up.base||[]:b.typical||[]).concat(up.fit||[]).filter(isSan):[],pit=(b.cores||[]).filter(q=>isCore(q)&&q.shape==='shaft'&&/plumb/i.test(q.label||''))[0],wet=q=>{const z=bboxPts(q.pts);return U.some(f=>boxHit(z,pit?{x0:Math.min(f.x,pit.x)-600,y0:Math.min(f.y,pit.y)-600,x1:Math.max(f.x,pit.x)+600,y1:Math.max(f.y,pit.y)+600}:{x0:f.x-600,y0:f.y-600,x1:f.x+600,y1:f.y+600}))};
  const base=l.unique?l.base||[]:clone(b.typical||[]).map(q=>{if(q.t==='room'&&l.names&&l.names[q.id]!=null)q.name=l.names[q.id];return q}),A=PLANT_START.sprTank,R=base.filter(q=>q.t==='room'&&q.pl&&/^(meet|store|office|server|other|plant|class|consult)$/.test(archKind(q.name))&&!plantKind(q)&&!/\b(ahu|m&e|electrical|comms|mdf)\b/i.test(q.name||'')).map(q=>({q,a:Math.abs(polyArea(q.pts))/1e6}))./* any that takes a tank */filter(x=>x.a>=A*0.33&&x.a<=A*2.5&&plantGrid(x.q,3000,2000,1,base.filter(o=>isOpening(o)&&!isWin(o))).length).map(x=>Object.assign(x,{v:Math.abs(x.a-A)+(wet(x.q)?200:0)})).sort((x,y)=>x.v-y.v)[0]||null,cut=!R||R.v>=200?plantCut(base,A,wet):null;
  const nm=levelNames(b)[l.id];if(cut){base.push(...cut.add);R0={q:cut.add[0],a:cut.a};}else R0=R;if(!R0)return base.some(q=>q.t==='room'&&q.pl)?`No room copied to ${nm} is near ${A} m2, so the sprinkler tank room that rule MEC-04 asks for is not drawn: draw it there by hand.`:'';
  const was=R0.q.name;R0.q.name='Sprinkler tank room';l.unique=true;l.base=base;l.names={};l.fit=(l.fit||[]).filter(q=>!(q.t==='item'&&!isRiser(q)&&!isDev(q)&&pointInPoly(q.x,q.y,R0.q.pts)));const q=plantFit(R0.q,base.concat(l.fit),plantKind(R0.q));q.cmds.forEach(c=>{const x=placeObjs(aiLib(c.code),c.x,c.y,c.rotation)[0];x.label=c.label;x.pl=1;l.fit.push(x)});if(!raw&&l.id===b.active&&!roofMode)syncFloorIn(S);
  return`The sprinkler tank stands in the basement: ${cut?`the Sprinkler tank room (${fmt(Math.round(R0.a))} m2) is cut out of "${cut.of}" on ${nm}, where no drain from the floor above has to cross it (rule SVC-D21)`:`"${was}" on ${nm}, copied from the floor above, becomes the Sprinkler tank room (${fmt(Math.round(R0.a))} m2)`}. A starting position: no rule in use says which floor it goes on. The pumps stay on the first storey or above (rule MEC-09).`}
var ARCH_PLANT=ARCH_PLANT||[];ARCH_PLANT.push(plantRooms);
/* ---- the equipment ---- */
/* where n pieces of w x d go in a room (its box, less the access space), in rows along its longer side: [[x, y, rotation]], as many as fit up to n */
function plantGrid(r,w,d,n,doors){const b=bboxPts(r.pts),m=PLANT_START.access,g=PLANT_START.gap,W0=b.x1-b.x0,D0=b.y1-b.y0,rot=W0<D0,L=Math.max(W0,D0)-2*m,D=Math.min(W0,D0);
  /* clear of where a door swings, and of the way in through it */const keep=(doors||[]).filter(o=>o.x>b.x0-300&&o.x<b.x1+300&&o.y>b.y0-300&&o.y<b.y1+300).map(o=>{const k=(+o.w||900)+150;return{x0:o.x-k,x1:o.x+k,y0:o.y-k,y1:o.y+k}}),at=(u,v)=>rot?[b.x0+v,b.y0+u]:[b.x0+u,b.y0+v];
  /* along the long side: in rows either side of an aisle down the middle, where the room's name is written; else against one long wall, whichever takes more; else across the whole room */
  const lay=bands=>{const out=[],nx=Math.max(0,Math.floor((L+g)/(w+g))),u0=m+(L-(nx*w+(nx-1)*g))/2+w/2;for(const[v0,bd,far]of bands){const ny=Math.max(0,Math.floor((bd+g)/(d+g)));for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){if(out.length>=n)return out;const[x,y]=at(u0+i*(w+g),far?v0+bd-d/2-j*(d+g):v0+d/2+j*(d+g)),hx=(rot?d:w)/2,hy=(rot?w:d)/2;
      if([[-1,-1],[1,-1],[1,1],[-1,1]].every(([s,t])=>pointInPoly(x+s*hx,y+t*hy,r.pts))&&!keep.some(k=>k.x0<x+hx&&k.x1>x-hx&&k.y0<y+hy&&k.y1>y-hy))out.push([Math.round(x),Math.round(y),rot?90:0])}}return out};
  const band=(D-PLANT_START.aisle)/2-m,half=D/2-m-300,T=[];if(band>=d)T.push([[m,band]],[[D-m-band,band,1]],[[m,band],[D-m-band,band,1]]);if(half>=d)T.push([[m,half]],[[D-m-half,half,1]]);T.push([[m,D-2*m]]);let best=[];for(const t of T){const q=lay(t);if(q.length>best.length)best=q}return best}
/* ================= what the app laid out, and what a person drew =================
   A run, riser or ceiling device the app lays out carries o.auto, a key of what it is and where. One a person draws has none, and one they move, redraw or resize no longer
   matches its key: both are theirs. Planning rooms afresh takes out only what the app laid out for the old ones. Plans saved before the mark existed have none, so everything
   in them counts as drawn by hand (owner, 23 Dec 2026) */
const svcMark=o=>!!o&&(svcRun(o)||isRiser(o)||isDev(o)),svcAutoKey=o=>svcRun(o)?[o.sys,o.w,o.h,...o.pts.flat().map(Math.round)].join():[o.shape,svcSys(o)||'',o.w,o.d,Math.round(o.x),Math.round(o.y)].join(),
  svcAuto=o=>svcMark(o)&&(o.auto!=null?o.auto===svcAutoKey(o):svcRun(o)&&!!o.laid&&o.laid===elecLaid(o)),svcAutoSet=o=>{if(svcMark(o))o.auto=svcAutoKey(o)};
const svcEvery=()=>{ensureBld(S);if(!roofMode)syncFloorOut(S);return(S.bld.cores||[]).concat(S.objs,...S.bld.levels.map(l=>l.fit||[]),...S.bld.levels.map(l=>l.base||[]),S.bld.typical||[]).filter(svcMark)};
/* the ids of what a person drew, and everything but those marked as laid out */
const svcByHand=()=>new Set(svcEvery().filter(o=>!svcAuto(o)).map(o=>o.id)),svcAutoAll=mine=>svcEvery().forEach(o=>{if(!mine.has(o.id))svcAutoSet(o)});
/* fn changes runs of the open floor for the app's own reasons: what was laid out before it still is after, the pieces it cut from such a run too */
function svcAutoKeep(fn){const I=new Set(S.objs.map(o=>o.id)),A=new Set(S.objs.filter(svcAuto).map(o=>o.id)),R=fn();S.objs.forEach(o=>{if(A.has(o.id)||(!I.has(o.id)&&o.auto!=null))svcAutoSet(o)});return R}
/* the line for the reply when rooms were planned afresh over services a person drew: how many stay, and what they run into now. ids: the floors planned */
function svcKept(ids){const nm=levelNames(S.bld),L=S.bld.levels.filter(l=>ids.includes(l.id)).map(l=>({f:nm[l.id],n:(floorObjsOf(S,l.id)||[]).filter(o=>svcMark(o)&&!isRiser(o)&&!svcAuto(o))})).filter(x=>x.n.length),R=(S.bld.cores||[]).filter(o=>isRiser(o)&&!svcAuto(o)),n=L.reduce((a,x)=>a+x.n.length,0)+R.length;if(!n)return'';
  const my=new Set(L.flatMap(x=>x.n.map(o=>o.id)).concat(R.map(o=>o.id))),c=svcClashAll().reduce((a,f)=>a+f.list.filter(q=>my.has(q.a)||my.has(q.b)).length,0);
  return`${n} service${n>1?'s':''} you drew or moved by hand (ducts, pipes, trays, risers or devices${L.length?', on '+L.slice(0,8).map(x=>x.f).join(', ')+(L.length>8?' and more':''):''}) ${n>1?'are':'is'} kept as drawn. ${c?`With the new rooms they make ${c} clash${c>1?'es':''}: the Review tab lists each one for you to move or delete.`:'They run into nothing in the new plan.'}`}
/* the equipment one room still needs: [{do:'place',...}] and a note when it does not fit */
function plantFit(r,objs,K){const has=objs.some(o=>o.t==='item'&&/^(PUMP|TANK)$/.test(o.code||'')&&pointInPoly(o.x,o.y,r.pts));if(has)return{cmds:[],n:0};
  const code=K.eq==='pumps'?'PUMP':'TANK',l=aiLib(code);if(!l)return{cmds:[],n:0};const at=plantGrid(r,l.w,l.d,K.eq==='pumps'?2:99,objs.filter(o=>isOpening(o)&&!isWin(o)));
  if(K.eq==='pumps'&&at.length<2)return{cmds:[],n:0,note:`"${r.name}" has no space for a duty and a standby pump with ${PLANT_START.access} mm round them: make it larger.`};if(!at.length)return{cmds:[],n:0,note:`"${r.name}" has no space for a tank with ${PLANT_START.access} mm round it: make it larger.`};
  return{cmds:at.map(([x,y,rot],i)=>({do:'place',code,x,y,rotation:rot,label:K.eq==='pumps'?`${K.label}, ${i?'standby':'duty'}`:K.label})),n:at.length}}
/* the design step for one discipline: equipment in each of its plant rooms on every floor */
function plantPlan(disc){const F=[],notes=[];let rooms=0,n=0;dsEach((objs,f)=>{const cmds=[];objs.forEach(r=>{const K=plantKind(r);if(!K||K.disc!==disc)return;rooms++;const q=plantFit(r,objs,K);cmds.push(...q.cmds);n+=q.n;if(q.note)notes.push(`${f}: ${q.note}`)});F.push({name:f,cmds})});
  const cmds=elecCmds(F),what=disc==='fire'?'sprinkler and wet riser':'water';
  notes.unshift(!rooms?`No ${what} tank or pump room is on the plan.`:n?`${n} piece${n>1?'s':''} of ${what} plant in ${rooms} room${rooms>1?'s':''}: tanks as sectional modules filling the room, a duty and a standby pump in each pump room. Not sized: the sizes wait for the engineer. ${PLANT_START.access} mm round them is a starting value, not a rule.`:`The ${what} plant rooms already have their equipment.`);
  notes.push(PLANT_ADV);return{cmds,notes}}
DESIGN_STEPS.push({id:'plumb.plant',disc:'plumb',stage:1,label:'Water tanks and pumps in their plant rooms',needs:[],plan:()=>plantPlan('plumb')},
  {id:'fire.plant',disc:'fire',stage:1,label:'Sprinkler and wet riser tanks and pumps in their plant rooms',needs:[],plan:()=>plantPlan('fire')});
/* ---- the review ---- */
REVIEW_CHECKS.push({id:'svc.plant',disc:'plumb',run:()=>{const out=[],seen=new Set(),w=sprNow();ensureBld(S);const nUp=S.bld.levels.filter(l=>l.kind!=='B').length;
  dsEach((objs,f)=>objs.forEach(r=>{const K=plantKind(r);if(!K)return;seen.add(K.k);if(objs.some(o=>o.t==='item'&&/^(PUMP|TANK)$/.test(o.code||'')&&pointInPoly(o.x,o.y,r.pts)))return;
    out.push({id:'svc.plant:empty:'+r.id,disc:K.disc,sev:'should',rule:K.rule,floor:f,ids:[r.id],at:(b=>[Math.round((b.x0+b.x1)/2),Math.round((b.y0+b.y1)/2)])(bboxPts(r.pts)),text:`"${r.name}" has no ${K.eq==='pumps'?'pumps':'tank'} in it yet: lay out the plant.`,fix:null})}));
  const want=[];if(w.on.size){want.push(['sprPump','Sprinkler pump room','MEC-09','fire'],['sprTank','Sprinkler tank room','MEC-04','fire'])}if(plantTop({storeys:nUp})>60000)want.push(['wrPump','Wet riser pump room','MEC-02','fire'],['wrTank','Wet riser tank room','MEC-47','fire']);
  want.forEach(([k,name,rule,disc])=>{if(!seen.has(k))out.push({id:'svc.plant:none:'+k,disc,sev:'should',rule,floor:'',ids:[],at:null,text:`No ${name.toLowerCase()} is on the plan, and rule ${rule} asks for one. Plan the rooms again or draw it, then lay out the plant.`,fix:null})});return out}});
/* ================= slice 2: the risers joined to their plant =================
   The floors' mains already join their riser (the layout, and the review's mep.source check names a main that reaches no riser and no plant). This joins the
   foot or the head of each riser to the plant that feeds it, on the floor where that plant stands, with a pipe at the system's own level and a drop to each
   piece of plant:
     spm  the sprinkler riser to the sprinkler pumps and tanks (MEC-09, MEC-04)
     dw   by the site's height (SVC-D37): the low level tanks and water pumps to the riser on their floor, and the high level tank to the riser's head;
          with a supply straight from the public main there is no plant to join
   Not sized: the pipe takes the system's drawing size. */
const PLANT_LINK={spm:{disc:'fire',kinds:['sprPump','sprTank'],say:'sprinkler'},dw:{disc:'plumb',kinds:['hiTank','loTank','wPump'],say:'water'}};
/* the plant of one system on the open floor: [{o, K}] */
const plantOn=(objs,sys)=>{const R=objs.filter(r=>{const K=plantKind(r);return K&&PLANT_LINK[sys].kinds.includes(K.k)});return objs.filter(o=>o.t==='item'&&/^(PUMP|TANK)$/.test(o.code||'')).map(o=>({o,K:plantKind(R.find(r=>pointInPoly(o.x,o.y,r.pts))||null)})).filter(x=>x.K)};
/* the risers of a system on the floor of index i */
const plantRisers=(sys,i)=>(S.bld.cores||[]).filter(o=>isRiser(o)&&svcSys(o)===sys&&(([a,z])=>a<=i&&z>=i)(coreRange(S.bld,o)));
/* the runs of the system on the open floor that are joined to riser q, one through another */
function plantNet(q,sys){const P=S.objs.filter(o=>svcPiece(o)&&svcFam(o.sys)===svcFam(sys)),near=(p,o)=>{const[a,b]=o.pts,dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy,t=L?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L)):0;return Math.hypot(a[0]+dx*t-p[0],a[1]+dy*t-p[1])<=Math.max(50,(+o.w||0)/2)};
  const seen=new Set(),todo=P.filter(o=>o.pts.some(p=>svcInItem(q,p,Math.max(50,(+o.w||0)/2))));todo.forEach(o=>seen.add(o));while(todo.length){const o=todo.pop();P.forEach(x=>{if(!seen.has(x)&&(x.pts.some(p=>near(p,o))||o.pts.some(p=>near(p,x)))){seen.add(x);todo.push(x)}})}
  return[...seen]}
/* is a piece of plant reached from riser q? By a run of the system itself: a sprinkler branch that passes over a pump is no joint */
const plantJoined=(q,sys,plant)=>plantNet(q,sys).some(o=>o.sys===sys&&o.pts.some(p=>plant.some(x=>svcInItem(x.o,p,Math.max(50,(+o.w||0)/2)))));
/* the commands that join one riser to its plant on the open floor: [] when there is nothing to join or it is joined already, null when no way is clear.
   It leaves the riser itself, or tees off a main already joined to it: in a shaft full of stacks the main is out already and the riser's own sides are taken. Each start is
   tried at a few heights and in the router's ways of stepping aside, and only a way with no clash is drawn */
function plantLinkCmds(sys,q,plant,f){if(!plant.length||plantJoined(q,sys,plant))return[];const w=svcSpec(sys).w,R=dsRooms(S.objs),at=p=>plant.some(x=>Math.hypot(x.o.x-p[0],x.o.y-p[1])<1),T=plant.map(x=>({x:x.o.x,y:x.o.y,q:1})),far=p=>Math.min(...T.map(t=>Math.abs(t.x-p[0])+Math.abs(t.y-p[1]))),
    lim=svcSoffit()-SVC_HEAD.min-w,own=dsLv(sys),lv=[0,1,2,3,4,5,6,8,10].map(k=>own+k*100),src=[{p:[q.x,q.y],lv}];
  const mains=plantNet(q,sys).filter(o=>o.sys===sys&&!svcLevel(o).fall).flatMap(o=>{const[a,b]=o.pts,sd=Math.round(svcLevel(o).sd);return[[(a[0]+b[0])/2,(a[1]+b[1])/2],a,b].map(p=>({p:p.map(Math.round),lv:[sd]}))}).filter(x=>Math.hypot(x.p[0]-q.x,x.p[1]-q.y)>300&&!S.objs.some(o=>o.t==='item'&&!isRiser(o)&&svcTakes(o)&&svcInItem(o,x.p,50))).sort((a,b)=>far(a.p)-far(b.p)).slice(0,8);
  for(const s of src.concat(mains))for(const sd of s.lv){if(sd<0||sd>lim)continue;const D=dsBand(sd,w,svcFam(sys));
    for(const way of[{jog:true},{jog:true,aside:true},{}]){const rt=svcRouteFloor(Object.assign({src:[s.p],to:T,w,solids:D.solids,runs:D.runs,cost:dsCost(R,'pipe'),spine:false,turn:400,snap:60},way));if(!rt||rt.left.length||!rt.runs.length)continue;
      const cmds=rt.runs.map(r=>{const c={do:'service',system:sys,pts:[r.a.map(Math.round),r.b.map(Math.round)],level:{below_soffit:sd},laid:true},s0=at(r.a),s1=at(r.b);if(s0||s1)c.drop=s0&&s1?true:s0?'start':'end';return c});
      if(!elecDraftClash(f,cmds).some(c=>!/^(gap|above|stack)$/.test(c.kind)))return cmds}}
  return null}
/* the design step: every riser of the discipline's systems joined to its plant */
function plantLinkPlan(disc){const notes=[],F=[];let n=0,miss=0;ensureBld(S);const W=disc==='plumb'?dsSupply():null;
  /* elecEach: S.objs and the heights are each floor's in turn */elecEach(({name:f,i,objs})=>{const cmds=[];Object.keys(PLANT_LINK).forEach(sys=>{if(PLANT_LINK[sys].disc!==disc)return;const plant=plantOn(objs,sys);if(!plant.length)return;{
      /* the high level tank feeds the riser's head; the low level plant its foot */const Q=plantRisers(sys,i);if(!Q.length){notes.push(`${f}: no ${PLANT_LINK[sys].say} riser passes this floor, so its plant is joined to nothing: lay out the ${PLANT_LINK[sys].say} system first.`);return}
      const fo={objs};const q=Q.slice().sort((a,b)=>Math.min(...plant.map(x=>Math.hypot(x.o.x-a.x,x.o.y-a.y)))-Math.min(...plant.map(x=>Math.hypot(x.o.x-b.x,x.o.y-b.y))))[0],c=plantLinkCmds(sys,q,plant,fo);if(c===null){miss++;notes.push(`${f}: no clear way was found from the ${SVC_SYS[sys].n.toLowerCase()} riser to its plant, so no pipe is drawn between them: join them by hand.`);return}cmds.push(...c);n+=c.length}});F.push({name:f,cmds})});
  const cmds=elecCmds(F);notes.unshift(n?`${n} piece${n>1?'s':''} of pipe join${n>1?'':'s'} the ${disc==='fire'?'sprinkler':'water'} riser${disc==='fire'?'':'s'} to ${disc==='fire'?'the sprinkler pumps and tanks':'the tanks and pumps'}, with a drop to each. Not sized: the size waits for the engineer.`:miss?'':`The ${disc==='fire'?'sprinkler':'water'} plant is joined to its riser already, or there is none to join.`);
  if(W&&W.mode==='direct')notes.push('The water comes straight from the public main (rule SVC-D37), so no tank or pump is joined.');notes.push(PLANT_ADV);return{cmds,notes:notes.filter(Boolean)}}
DESIGN_STEPS.push({id:'plumb.plantpipe',disc:'plumb',stage:2,label:'The water risers joined to their tanks and pumps',/* after the drains and sprinklers: a stack put in later would stand in the pipe */needs:['plumb.drainage','fire.sprinklers'],plan:()=>plantLinkPlan('plumb')},
  {id:'fire.plantpipe',disc:'fire',stage:2,label:'The sprinkler riser joined to its pumps and tanks',needs:['plumb.plantpipe'],plan:()=>plantLinkPlan('fire')});
/* ---- the review: a riser that reaches no plant, a shaft that does not line up ---- */
REVIEW_CHECKS.push({id:'svc.riser',disc:'plumb',run:()=>{const out=[];ensureBld(S);const b=S.bld,nm=levelNames(b),W=dsSupply();
  Object.keys(PLANT_LINK).forEach(sys=>{if(sys==='dw'&&W.mode!=='tank'&&W.mode!=='pumped')return;const L=PLANT_LINK[sys],Q=(b.cores||[]).filter(o=>isRiser(o)&&svcSys(o)===sys);if(!Q.length)return;
    const on=dsEach((objs,f,i)=>({f,i,plant:plantOn(objs,sys),objs})).filter(x=>x.plant.length);
    if(!on.length){out.push({id:'svc.riser:noplant:'+sys,disc:L.disc,sev:'should',rule:sys==='spm'?'MEC-09':'SVC-D37',floor:'',ids:Q.map(o=>o.id),at:[Q[0].x,Q[0].y],text:`The ${SVC_SYS[sys].n.toLowerCase()} riser reaches no plant: there is no ${sys==='spm'?'sprinkler pump or tank':'water tank or pump'} on the plan. Lay out the plant.`,fix:null});return}
    on.forEach(x=>{const keep=S.objs;let ok=false;S.objs=x.objs;try{ok=plantRisers(sys,x.i).some(q=>plantJoined(q,sys,x.plant))}finally{S.objs=keep}
      if(!ok)out.push({id:`svc.riser:join:${sys}:${x.f}`,disc:L.disc,sev:'should',rule:sys==='spm'?'MEC-09':'SVC-D37',floor:x.f,ids:x.plant.map(p=>p.o.id),at:[Math.round(x.plant[0].o.x),Math.round(x.plant[0].o.y)],text:`${x.f}: the ${SVC_SYS[sys].n.toLowerCase()} riser is not joined to the ${L.say} plant on this floor.`,fix:{label:'Join the riser to its plant',cmds:plantLinkPlan(L.disc).cmds}})})});
  /* a shaft that does not line up: a riser inside a shaft on some of its floors and outside it on others */
  (b.cores||[]).filter(isRiser).forEach(q=>{const[lo,hi]=coreRange(b,q);let inn=[],outF=[];dsEach((objs,f,i)=>{if(i<lo||i>hi)return;/* a shaft is one item through the floors it serves */const sh=(b.cores||[]).some(o=>isCore(o)&&o.shape==='shaft'&&(([m,z])=>m<=i&&z>=i)(coreRange(b,o))&&svcInItem(o,[q.x,q.y],-Math.min(q.w||0,q.d||0)/2));(sh?inn:outF).push(f)});
    if(inn.length&&outF.length)out.push({id:'svc.riser:shaft:'+q.id,disc:TEAM_SYS&&TEAM_SYS[svcSys(q)]||'mech',sev:'should',rule:'',floor:outF[0],ids:[q.id],at:[Math.round(q.x),Math.round(q.y)],text:`The ${SVC_SYS[svcSys(q)].n.toLowerCase()} riser is in a shaft on ${inn.join(', ')} but not on ${outF.join(', ')}: the shafts do not line up. Line them up, or move the riser.`,fix:null})});
  return out}});
/* ================= slice 3: a one-line riser diagram for each system =================
   plantRiserDiagram(sys) -> {id, sys, title, svg, w, h, notes} or null when the system has no riser: the floors as lines, bottom first, the riser(s) up through
   the floors they serve, the plant where it stands, and on each floor the length of that system's runs there. Nothing is sized: it says so on the drawing.
   For the drawing sheets: SHEET_DIAGRAMS lists {id, disc, title, make()} for every system; a sheet calls make() and places the svg (mm-free: a schematic,
   not to scale). */
var SHEET_DIAGRAMS=SHEET_DIAGRAMS||[];
const PLANT_DIAG_SYS=['spm','dw','dr','chw','sa','ea','ct','dt'];
function plantRiserDiagram(sys){ensureBld(S);if(!roofMode)syncFloorOut(S);const b=S.bld,L=b.levels,nm=levelNames(b),T=SVC_SYS[sys];if(!T)return null;const Q=(b.cores||[]).filter(o=>isRiser(o)&&svcSys(o)===sys);if(!Q.length)return null;
  const fam=svcFam(sys),rows=dsEach((objs,f,i)=>{const P=objs.filter(o=>svcRun(o)&&svcHas(o.sys)&&svcFam(o.sys)===fam);return{f,i,len:P.reduce((a,o)=>a+svcLen(o),0)/1000,n:P.length,plant:objs.filter(o=>o.t==='item'&&SVC_PLANT[o.code]&&SVC_PLANT[o.code].includes(sys)).map(o=>plantTag((objs.find(r=>r.t==='room'&&pointInPoly(o.x,o.y,r.pts))||{}).name)||o.name)}});
  const lh=44,top=56,n=L.length,w=640,h=top+n*lh+56,y=i=>top+(n-1-i)*lh+lh/2,X0=170,dx=44,E=v=>esc(String(v)),out=[];out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="sans-serif" font-size="12">`,`<rect width="${w}" height="${h}" fill="#fff"/>`,
    `<text x="12" y="22" font-size="15" font-weight="600">${E(T.n)}: one-line riser diagram</text>`,`<text x="12" y="40" fill="#555">Schematic, not to scale. Not sized: sizes wait for the engineer. Advisory only: a qualified person must check it.</text>`);
  rows.forEach(r=>{out.push(`<line x1="12" x2="${w-12}" y1="${y(r.i)+lh/2-4}" y2="${y(r.i)+lh/2-4}" stroke="#ccc"/>`,`<text x="12" y="${y(r.i)+4}" font-weight="600">${E(r.f)}</text>`)});
  Q.forEach((q,k)=>{const[lo,hi]=coreRange(b,q),x=X0+k*dx;out.push(`<line x1="${x}" x2="${x}" y1="${y(lo)}" y2="${y(hi)}" stroke="${T.col||'#246'}" stroke-width="3"/>`,`<text x="${x}" y="${y(hi)-10}" text-anchor="middle" fill="#333">${E(T.code)}${Q.length>1?' '+(k+1):''}</text>`);
    rows.forEach(r=>{if(r.i<lo||r.i>hi||!r.n)return;out.push(`<circle cx="${x}" cy="${y(r.i)}" r="3.5" fill="${T.col||'#246'}"/>`)})});
  const xr=X0+Q.length*dx+20;rows.forEach(r=>{const t=[];if(r.n)t.push(`${fmt(Math.round(r.len))} m of ${T.n.toLowerCase()} on this floor`);if(r.plant.length){const c=new Map();r.plant.forEach(p=>c.set(p,(c.get(p)||0)+1));t.push('Plant: '+[...c].map(([p,v])=>v>1?`${p} (${v})`:p).join(', '))}
    if(!t.length)return;out.push(`<line x1="${X0+(Q.length-1)*dx}" x2="${xr-6}" y1="${y(r.i)}" y2="${y(r.i)}" stroke="${T.col||'#246'}" stroke-dasharray="${r.plant.length?'':'4 3'}"/>`);if(r.plant.length)out.push(`<rect x="${xr-6}" y="${y(r.i)-9}" width="10" height="18" fill="none" stroke="#333"/>`);t.forEach((q,k)=>out.push(`<text x="${xr+10}" y="${y(r.i)+4+(t.length>1?k*16-7:0)}">${E(q)}</text>`))});
  out.push(`<text x="12" y="${h-14}" fill="#555">${E(Q.length)} riser${Q.length>1?'s':''}. Lengths are drawn lengths. ${sys==='dw'?E(dsSupply().text.slice(0,140)):''}</text>`,'</svg>');
  return{id:'riser-'+sys,sys,title:T.n+': one-line riser diagram',svg:out.join(''),w,h,notes:[PLANT_ADV]}}
PLANT_DIAG_SYS.forEach(sys=>SHEET_DIAGRAMS.push({id:'riser-'+sys,disc:{spm:'fire',dw:'plumb',dr:'plumb',chw:'mech',sa:'mech',ea:'mech',ct:'elec',dt:'elec'}[sys],title:()=>SVC_SYS[sys].n+': one-line riser diagram',make:()=>plantRiserDiagram(sys)}));
