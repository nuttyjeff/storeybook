/* ================= electrical, lighting, IT and security: the layout ================= */
/* Workstream "elec" (22 Dec 2026). From the rooms and the furniture, the app lays out on every floor, with no AI:
     elec.power        an outlet at each workstation, outlets along the walls and by the equipment, a distribution board (DB) on each floor in or by the
                       core, and one main switchboard (SWB)
     elec.containment  the cable riser, the tray from the switchboard or riser to each board and along the corridor, and trunking to each cluster of desks
     elec.lighting     a grid of lights in each room that keeps off diffusers and sprinkler heads, exit signs and emergency lights
     elec.elv          data outlets, and at the entrances cameras, access card readers and door contacts
   Each is a DESIGN_STEPS row (the design team runs them) and an AI command (elec_power, elec_containment, elec_elv, elec_data, elec_lighting; elec_all runs the four).
   plan() reads the plan and gives back plain commands (place, service, riser, set), as the AI writes them; it changes nothing. Running a step again adds only
   what is missing: nothing the user drew is moved or deleted.

   RULES. Only rules in use in docs/rules/ are applied, and the notes name them:
     SEC-11  a camera at every external door and emergency exit (both directions); a detector on every emergency exit door
     SEC-13  a camera over every lobby                            SEC-06  an access point at a door between zones of different level
     ELE-09, ELE-10, ELE-30  exits and escape routes have emergency lighting, and no single failure leaves an area dark
     SVC-D21 no sanitary pipe over switchgear                     ARC-51  2,000 headroom under containment
     ELE-06, ELE-01  45 kVA and 280 kVA, shown beside a load the user typed
   EVERYTHING ELSE IS A SETTING. How many outlets a desk has, how far apart wall outlets and lights are, the lighting level and every load are the user's: S.elec,
   saved in the plan. The starting values below are for drawing: NOT rules, and shown as "starting value, not a rule". A lighting level (lux) and loads start
   empty, because the rule for lighting levels (ELE-12, SS 531) and the one for containment (SVC-D30, SS 638) have not been read. */
var DESIGN_STEPS=DESIGN_STEPS||[];
/* wp, wd: power and data outlets at each seat; wall: spacing of wall outlets round a room (0: none along walls); lx: spacing of lights; fit: a light's code, or
   '' to choose by room; lux, lm, uf: lighting level, one light's output in lumens, the share of it that reaches the desk (all three typed: the number of
   lights comes from lux x area / (lumens x share)); va: the load of one point, VA, by kind */
/* pv, pc: the highest voltage of the power cables, V, and whether they are single-core or multi-core. The user's to type; 0 and '' mean not known */
const ELEC_DEF={wp:1,wd:1,wall:6000,lx:2400,fit:'',lux:0,lm:0,uf:0,pv:0,pc:'',va:{}};
const ELEC_LIM={wp:[0,8],wd:[0,8],wall:[0,50000],lx:[600,20000],lux:[0,5000],lm:[0,200000],uf:[0,1],pv:[0,1000000]};
const ELEC_ADV='Advisory only: a licensed electrical worker or engineer must check it.';
/* the kinds of point on a board, in the order of the schedule */
const ELEC_KINDS=[['desk','Outlets at desks'],['wall','Wall outlets'],['light','Lights'],['emg','Emergency lights and exit signs'],['sec','Security devices'],['plant','Mechanical plant and units']];
const ELEC_LIGHTS=/^(LP6060|LL1200|DL150|PD400)$/;
/* drawing defaults of the layout, in mm. Not from a code: g is the gap kept round other services, desk how far off the desk's back edge an outlet sits */
const ELEC_DRAW={g:50,desk:70,data:170,corner:300,front:800};
/* the gap the power cables' voltage and type ask for between them and the data cables (ELE-35): {mm} or, where no figure can be given, {mm:null, why}.
   The source gives figures for over 400 V and for under 400 V and none for exactly 400 V: that is the engineer's to settle, so no figure is used there */
function elecTelGap(c){c=c||elecCfg();if(!(c.pv>0))return{mm:null,why:'volt'};if(c.pv<400)return{mm:50,kind:'low'};if(c.pv===400)return{mm:null,why:'at400'};return c.pc==='single'?{mm:460,kind:'single'}:c.pc==='multi'?{mm:300,kind:'multi'}:{mm:null,why:'core'}}
const elecTelWhy=w=>({volt:'the voltage of the power cables is not set',core:'the power cables are over 400 V and it is not set whether they are single-core or multi-core',at400:'the power cables are at exactly 400 V, and the source gives figures only for over and for under 400 V: a point for the engineer'})[w];
/* between trays one above the other, the lowest of which carries the data cables (ELE-36) */
const ELEC_STACK=100;
/* racks and data cabinets: where the data tray starts, or goes to */
function elecHub(o){return !!o&&o.t==='item'&&/^(RK|WMC)\d/.test(o.code||'')}
const elecDataRun=o=>svcRun(o)&&o.sys==='dt';
/* the electrical points the Library gains (025-services-library.js) */
function isElecPt(o){return !!o&&o.t==='item'&&/^e(sk|dt|rd|dc)$/.test(o.shape||'')}
const elecPower=o=>!!o&&o.t==='item'&&o.shape==='esk',elecData=o=>!!o&&o.t==='item'&&o.shape==='edt';
const elecBoard=o=>!!o&&o.t==='item'&&(o.code==='DB'||o.code==='SWB');
const elecIsLight=o=>isCeil(o)&&o.code!=='EXIT'&&o.code!=='EML'&&/^(panel|linear|dl|pend)$/.test(o.shape||'');
function elecCfg(){const c=S&&S.elec&&typeof S.elec==='object'?S.elec:{};return Object.assign({},ELEC_DEF,c,{va:Object.assign({},c.va)})}
/* a saved plan's settings, cleaned (060-migrations.js): numbers in range, a light that exists as a code, and only what differs from the start; or undefined */
function elecClean(v){if(!v||typeof v!=='object'||Array.isArray(v))return undefined;const o={};
  for(const k in ELEC_LIM){const n=v[k];if(typeof n==='number'&&isFinite(n)&&n>=ELEC_LIM[k][0]&&n<=ELEC_LIM[k][1]&&n!==ELEC_DEF[k])o[k]=k==='uf'||k==='pv'?n:Math.round(n)}
  if(typeof v.fit==='string'&&ELEC_LIGHTS.test(v.fit))o.fit=v.fit;
  if(v.pc==='single'||v.pc==='multi')o.pc=v.pc;
  if(v.va&&typeof v.va==='object'){const a={};ELEC_KINDS.forEach(([k])=>{const n=v.va[k];if(typeof n==='number'&&isFinite(n)&&n>0&&n<=1e7)a[k]=n});if(Object.keys(a).length)o.va=a}
  return Object.keys(o).length?o:undefined}
/* every floor in turn, bottom first, with S.objs and the floor's heights set to that floor's while fn reads them */
/* elecGone: ids read as if they were not there, while a layout without them is worked out */
var elecGone=null;/* elecAdd: floor id -> objects read as if they were there, for the same reason */var elecAdd=null;
function elecEach(fn){ensureBld(S);if(!roofMode)syncFloorOut(S);const b=S.bld,nm=levelNames(b),keep=S.objs,kd=svcDatum,kl=svcCcLv,out=[];
  try{b.levels.forEach((l,i)=>{const act=!roofMode&&l.id===b.active;let objs=act?keep:floorObjsOf(S,l.id);if(!objs)return;if(elecGone)objs=objs.filter(o=>!elecGone.has(o.id));if(elecAdd&&elecAdd.has(l.id))objs=objs.concat(elecAdd.get(l.id));S.objs=objs;const c=lvVal(b,l,'ceiling');svcDatum={ceil:c,sof:c+Math.max(0,lvVal(b,l,'void'))};svcCcLv=l;out.push(fn({l,i,lid:l.id,name:nm[l.id],objs,act}))})}
  finally{S.objs=keep;svcDatum=kd;svcCcLv=kl}return out}
/* commands for several floors: go to each, and come back to the floor that is open */
function elecCmds(F){const b=S.bld,nm=levelNames(b),here=nm[bldLevel(S).id],cmds=[];let on=here;F.forEach(f=>{if(!f.cmds.length)return;if(f.name!==on)cmds.push({do:'go_floor',floor:f.name});on=f.name;cmds.push(...f.cmds)});if(on!==here)cmds.push({do:'go_floor',floor:here});return cmds}
/* ---- rooms ---- */
const elecRooms=objs=>objs.filter(o=>o.t==='room'&&!o.court&&o.pts&&o.pts.length>=3);
function elecRoomKind(r){const n=String(r&&r.name||'').toLowerCase();
  if(/\b(void|shaft|lift|atrium)s?\b/.test(n)&&!/lobby/.test(n))return'shaft';/* a riser cupboard is a shaft; one big enough to stand in is a service room */if(/\b(riser|duct)\b/.test(n))return elecAreaOf(r)<4?'shaft':'elec';if(/\bstair/.test(n))return'stair';if(/toilet|\bwc\b|washroom|restroom|shower/.test(n))return'wet';
  if(/corridor|passage|circulation|hallway|walkway/.test(n))return'corr';if(/lobby|foyer|reception|entrance/.test(n))return'lobby';
  if(/switch|electric|\blv\b|\bmsb\b|meter/.test(n))return'elec';if(/plant|m&e|mechanical|\bahu\b|utility|services?\b/.test(n))return'plant';if(/store|storage|server|comms|\bmdf\b|\bict?\b|hub/.test(n))return'util';return'room'}
const elecInRooms=(R,x,y)=>R.some(r=>pointInPoly(x,y,r.pts));
const elecAreaOf=r=>Math.abs(polyArea(r.pts))/1e6;
/* the inside faces of a room's walls: [{a, b, L, u, n}] with n pointing into the room */
function elecWalls(r){if(r.nowall)return[];const P=r.pts,s=polyArea(P)>0?1:-1,out=[];P.forEach((a,i)=>{const b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<700)return;const u=[(b[0]-a[0])/L,(b[1]-a[1])/L];out.push({a,b,L,u,n:[-u[1]*s,u[0]*s]})});return out}
/* does a rectangle on the floor (world corners) touch any of these items */
const elecPolys=items=>items.map(o=>{const Q=svcCcItemPoly(o);return{Q,bb:bboxPts(Q)}}),elecHits=(P,polys,bb)=>{bb=bb||bboxPts(P);return polys.some(o=>boxHit(bb,o.bb)&&svcCcDepth(P,o.Q)>1)};
/* a rectangle standing on a wall face: centred at d along the wall, w wide, from the face out to dep */
const elecWallRect=(W,d,w,dep)=>{const p=(x,y)=>[W.a[0]+W.u[0]*x+W.n[0]*y,W.a[1]+W.u[1]*x+W.n[1]*y];return[p(d-w/2,0),p(d+w/2,0),p(d+w/2,dep),p(d-w/2,dep)]};
/* the openings that keep a wall item off a place: every door, and glazing that comes down to the item */
const elecOpens=(objs,z)=>objs.filter(o=>isOpening(o)&&(!isWin(o)||(+o.sill||0)<=z));
const elecOffOpen=(W,d,half,ops)=>{const x=W.a[0]+W.u[0]*d,y=W.a[1]+W.u[1]*d;return!ops.some(o=>{const al=(o.x-W.a[0])*W.u[0]+(o.y-W.a[1])*W.u[1],ac=Math.abs((o.x-W.a[0])*W.n[0]+(o.y-W.a[1])*W.n[1]);return ac<400&&Math.abs(al-d)<o.w/2+half+50&&Math.hypot(o.x-x,o.y-y)<o.w/2+half+400})};
/* the same note on several floors is said once, with the floors: "L2 to L5: ..." */
function elecSay(notes){const m=new Map(),out=[],nm=S.bld.levels.map(l=>levelNames(S.bld)[l.id]);notes.forEach(t=>{const q=typeof t==='string'?null:t;if(!q){out.push(t);return}if(!m.has(q.t)){const e={t:q.t,f:[]};m.set(q.t,e);out.push(e)}m.get(q.t).f.push(q.f)});
  return out.map(e=>{if(typeof e==='string')return e;const I=e.f.map(f=>nm.indexOf(f)),run=I.length>2&&I.every((v,i)=>!i||v===I[i-1]+1);return(run?e.f[0]+' to '+e.f[e.f.length-1]:e.f.join(', '))+': '+e.t})}
/* ---- step 1: power ---- */
/* the seats of a workstation as places on its top, by its back edge (a bench: either side of its middle line): [[x, y]] for the slots of each seat.
   side: which side of the seat's middle the outlets start (power one side, data the other, far enough apart for a cable tray to come down at the one and the data tray at the other) */
function elecSeats(o,per,side){const n=Math.max(1,Math.round(+o.seats||1)),two=n>1&&o.d>=1200,cols=two?Math.ceil(n/2):n,out=[];
  for(let k=0;k<n;k++){const c=two?k%cols:k,row=two?Math.floor(k/cols):0,x0=(c+0.5)*o.w/cols-o.w/2,y=two?(row?ELEC_DRAW.desk:-ELEC_DRAW.desk):-o.d/2+ELEC_DRAW.desk;
    for(let j=0;j<per;j++){const q=rotPt(x0+side*((side>0?ELEC_DRAW.data:90)+j*140),y,0,0,o.r||0);out.push([Math.round(o.x+q[0]),Math.round(o.y+q[1])])}}return out}
const elecDesks=objs=>objs.filter(o=>o.t==='item'&&o.cat==='Workstation');
const elecDeskHas=(o,pts)=>pts.filter(p=>svcInItem(o,[p.x,p.y],60)).length;
/* the missing outlets at the desks of a floor */
function elecDeskCmds(objs,per,is,code,side){const have=objs.filter(is),cmds=[];if(!per)return cmds;elecDesks(objs).forEach(o=>{const at=elecSeats(o,per,side),h=have.filter(p=>svcInItem(o,[p.x,p.y],60));let need=at.length-h.length;
    for(const p of at){if(need<=0)break;if(h.some(q=>Math.hypot(q.x-p[0],q.y-p[1])<70))continue;cmds.push({do:'place',code,x:p[0],y:p[1],rotation:((o.r||0)%360+360)%360});need--}});return cmds}
/* what is in the way of a tray that comes down at (x, y) from under the soffit to the height zc: the footprint of the drop, m each way from its middle, on everything between. Cables are not
   looked at here: the router keeps the two kinds apart */
const elecOver=(sol,x,y,zc,m)=>sol.some(s=>s.z1>zc+1&&s.bb.x0<x+m&&s.bb.x1>x-m&&s.bb.y0<y+m&&s.bb.y1>y-m&&svcCcDepth(rectP(x-m,y-m,x+m,y+m),s.P)>1);
/* a group of desks takes one drop of the data tray, at any of its outlets. Where a duct, a diffuser, a sprinkler or a beam is over every one of them, one of the new outlets goes along the edge
   of its own desk to the nearest place with nothing over it; where there is none they stay. cmds: the outlets about to be placed, changed in place. Gives how many went */
/* the last way out, where a duct, a diffuser and the power outlet leave no room over a whole group of desks: a supply diffuser that StoreyBook laid out itself goes aside, along the duct it hangs from
   with its short branch, or along that branch, also to the other side of the duct. Only where nothing new clashes for it and no power outlet comes under it. seek(sol) looks for a place for an outlet. Gives {b: the place, cmd: the
   move} or null. moved: the diffusers that have gone aside already. ELEC_AIR: starting values, mm */
const ELEC_AIR={reach:900,step:50,most:900,end:200};
function elecAirAside(f,N,seek,keep,moved,safe){const L=f.objs.filter(o=>o.shape==='ddf'&&devSysOf(o)==='sa'&&svcAuto(o)&&!moved.has(o.id)&&N.some(c=>Math.hypot(c.x-o.x,c.y-o.y)<ELEC_AIR.reach)),runs=f.objs.filter(o=>svcRun(o)&&svcSys(o)==='sa'&&o.pts.length===2),A=ELEC_AIR,cl=()=>svcClashFloor().map(c=>[c.a,c.b].sort().join('|')),all=svcCcSolids().out.filter(keep);let base=null,nt=0;
  for(const D of L){const B=runs.filter(o=>o.pts.some(p=>Math.hypot(p[0]-D.x,p[1]-D.y)<5))[0];if(B&&!svcAuto(B)||f.objs.some(o=>o!==B&&svcRun(o)&&o.pts.some(p=>Math.hypot(p[0]-D.x,p[1]-D.y)<5)))continue;/* no branch: it hangs from the duct itself, and goes along that */const at=B&&Math.hypot(B.pts[0][0]-D.x,B.pts[0][1]-D.y)<5?0:1,e=B?B.pts[1-at]:[D.x,D.y],T=runs.find(o=>o!==B&&segDist(e[0],e[1],o.pts[0],o.pts[1])<5&&o.pts.every(p=>Math.hypot(p[0]-e[0],p[1]-e[1])>5));if(!T)continue;
    const[a,b]=T.pts,l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l],s0=(e[0]-a[0])*u[0]+(e[1]-a[1])*u[1],h=Math.hypot(D.x-e[0],D.y-e[1]),n=[(D.x-e[0])/h,(D.y-e[1])/h],R=elecRooms(f.objs).filter(r=>pointInPoly(D.x,D.y,r.pts)).sort((p,q)=>elecAreaOf(p)-elecAreaOf(q))[0],go=[];
    for(let d=A.step;d<=A.most;d+=A.step)for(const k of[d,-d]){if(s0+k>=A.end&&s0+k<=l-A.end)go.push([d,u[0]*k,u[1]*k,!!B]);if(!B)continue;/* along the branch: not under the duct, on either side of it */if(Math.abs(h+k)>=((+T.w||0)+Math.max(D.w,D.d))/2)go.push([d,n[0]*k,n[1]*k,false])}(B?[-h-h]:[]).filter(k=>-k<=A.most).forEach(k=>go.push([Math.abs(k),n[0]*k,n[1]*k,false]));go.sort((p,q)=>p[0]-q[0]);
    for(const[,x,y,both]of go){const dx=Math.round(x),dy=Math.round(y),was=[D.x,D.y,B&&B.pts],mv=p=>[p[0]+dx,p[1]+dy];if(R&&![[-1,-1],[1,-1],[1,1],[-1,1]].every(q=>pointInPoly(D.x+dx+q[0]*D.w/2,D.y+dy+q[1]*D.d/2,R.pts)))continue;
      /* the quick look first: is there a place, with the diffuser alone moved */{const Q0=all.filter(s=>s.id!==D.id&&!(B&&s.id===B.id)).concat(all.filter(s=>s.id===D.id).map(s=>Object.assign({},s,{P:s.P.map(mv),bb:{x0:s.bb.x0+dx,x1:s.bb.x1+dx,y0:s.bb.y0+dy,y1:s.bb.y1+dy}})));if(!safe(Q0)||!seek(Q0))continue}
      /* the clashes of the floor take a while to count: each a part of its own in a design run (breathPart, 480) */if(!base)base=new Set(breathPart('aside '+D.id,cl));let best=null;try{D.x+=dx;D.y+=dy;if(B)B.pts=was[2].map((p,i)=>both||i===at?mv(p):p);const Q=svcCcSolids().out.filter(keep);best=safe(Q)?seek(Q):null;if(best&&breathPart('aside '+D.id+' '+nt++,cl).some(k=>!base.has(k)))best=null}finally{D.x=was[0];D.y=was[1];if(B)B.pts=was[2]}
      if(best){moved.add(D.id);return{b:best,cmd:Object.assign({do:'move',ids:both?[D.id,B.id]:[D.id],dx,dy,laid:true},both||!B?null:{with:[B.id]})}}}}return null}
/* in a team run the diffusers and ducts are the mechanical engineer's: this one small move of what StoreyBook laid out is let through (teamApply, 476) */
const elecAirMoved=(a,z)=>(a.shape==='ddf'||svcRun(a)&&a.sys==='sa')&&a.sys===z.sys&&a.shape===z.shape&&svcAuto(a)&&svcAuto(z)&&(p=>{const q=z.pts||[[z.x,z.y]];return p.length===q.length&&p.every((v,i)=>Math.hypot(v[0]-q[i][0],v[1]-q[i][1])<=ELEC_AIR.most+1)})(a.pts||[[a.x,a.y]]);
/* air: a list for the moves of diffusers, where that may be tried */
function elecDeskClear(f,cmds,is,col,air){if(!cmds.length)return 0;/* col: the power outlets, which are placed first: only a column that stands at the desk counts */const m=svcSpec(col?'tr':'dt').w/2+ELEC_DRAW.g,keep=s=>col?s.k==='col':!((s.k==='run'||s.k==='set'||s.k==='riser')&&/^(ct|dt)$/.test(svcFam(s.sys))),sol=svcCcSolids().out.filter(keep),moved=new Set(),l=aiLib(cmds[0].code);if(!l||!sol.length)return 0;
  const zc=svcDropAt(itemFromLib(l,0,0,0)),/* a beam that runs along the whole edge of a desk: a tray can come down from below it, never through a duct */low=sol.filter(s=>s.k!=='beam'),have=f.objs.filter(is),pw=f.objs.filter(elecPower),apart=(x,y,L,d)=>!L.some(q=>Math.hypot(q.x-x,q.y-y)<d);let n=0;
  elecClusters(f.objs).forEach(C=>{const on=p=>C.some(o=>svcInItem(o,[p.x,p.y],60)),N=cmds.filter(on);if(!N.length)return;const seek=(Q,stay)=>{const clear=(x,y)=>!elecOver(Q,x,y,zc,m);let best=null;if(stay){const c=N.find(c=>clear(c.x,c.y));if(c)return{c,x:c.x,y:c.y}}
    N.forEach(c=>{const o=C.find(o=>svcInItem(o,[c.x,c.y],0))||C.find(o=>svcInItem(o,[c.x,c.y],60)),q=rotPt(c.x-o.x,c.y-o.y,0,0,-(o.r||0)),e=o.w/2-l.w/2;
      for(let d=50;d<=o.w;d+=50)for(const u of d<=o.w-50?[q[0]+d,q[0]-d]:[q[0]+d,q[0]-d,/* and the very ends of the desk */e,-e]){if(Math.abs(u)>e||(best&&d>=best.d))continue;const p=rotPt(u,q[1],0,0,o.r||0),x=Math.round(o.x+p[0]),y=Math.round(o.y+p[1]);
        /* as far from a power outlet as the outlets of a seat stand, so that both trays can come down */if(apart(x,y,pw,ELEC_DRAW.data+90)&&apart(x,y,N.filter(z=>z!==c).concat(have),70)&&clear(x,y))best={c,x,y,d}}});return best};
    let best=null;for(const Q of low.length<sol.length?[sol,low]:[sol]){const clear=p=>!elecOver(Q,p.x,p.y,zc,m);if(N.some(clear)||have.some(p=>on(p)&&clear(p)))return;best=seek(Q);if(best)break}
    if(!best&&air){/* a power outlet with nothing over it keeps that */const mp=svcSpec('tr').w/2+5,P0=pw.filter(p=>N.some(c=>Math.hypot(p.x-c.x,p.y-c.y)<2500)&&!elecOver(sol,p.x,p.y,zc,mp)),safe=Q=>P0.every(p=>!elecOver(Q,p.x,p.y,zc,mp));const r=elecAirAside(f,N,Q=>seek(Q,true)||seek(Q.filter(s=>s.k!=='beam'),true),keep,moved,safe);if(r){best=r.b;air.push(r.cmd)}}
    if(best&&(best.c.x!==best.x||best.c.y!==best.y)){best.c.x=best.x;best.c.y=best.y;n++}});return n}
/* equipment that plugs into the wall, and the ones that also take a data outlet. By library code; what a thing draws is not known here */
const ELEC_PLUG=/^(MFD|SHR|FR7070|WD4040|VM9080|DSP\d\d|TV75|WMC6045|AVR6060|PRJ-W|SBAR)$/,ELEC_NET=/^(MFD|DSP\d\d|TV75|AVR6060)$/;
/* the place on a room's walls nearest an item, with room for an outlet: {x, y} just off the wall's face, or null */
function elecNearWall(r,o,ops,z,off,reach,offB){let best=null;elecWalls(r).forEach(W=>{const d0=(o.x-W.a[0])*W.u[0]+(o.y-W.a[1])*W.u[1],ac=(o.x-W.a[0])*W.n[0]+(o.y-W.a[1])*W.n[1];if(ac<0||d0<-reach||d0>W.L+reach)return;
    for(const s of[0,300,-300,600,-600]){const d=Math.max(ELEC_DRAW.corner,Math.min(W.L-ELEC_DRAW.corner,d0+off+s));if(!elecOffOpen(W,d,75,ops))continue;const p=elecWallPt(W,d);if(offB&&!offB(p))continue;const dist=Math.hypot(p[0]-o.x,p[1]-o.y);if(dist<=Math.max(o.w,o.d)/2+reach&&(!best||dist<best.dist))best={x:p[0],y:p[1],dist};break}});return best}
/* a point just off the face of a wall, where "place" seats a wall item */
const elecWallPt=(W,d)=>[Math.round(W.a[0]+W.u[0]*d+W.n[0]*140),Math.round(W.a[1]+W.u[1]*d+W.n[1]*140)];
function elecWallCmds(objs,cfg,note,brd){const R=elecRooms(objs),B=objs.filter(elecBoard).concat(brd||[]),offB=p=>!B.some(b=>Math.hypot(b.x-p[0],b.y-p[1])<b.w/2+200),ops=elecOpens(objs,300),cmds=[],pts=objs.filter(elecPower).map(o=>[o.x,o.y]);let away=0;
  R.forEach(r=>{const k=elecRoomKind(r);if(k==='shaft'||k==='stair'||k==='wet')return;const add=(x,y)=>{pts.push([x,y]);cmds.push({do:'place',code:'PWO',x,y})};
    /* the equipment first */objs.filter(o=>o.t==='item'&&ELEC_PLUG.test(o.code)&&pointInPoly(o.x,o.y,r.pts)&&!R.some(q=>q!==r&&elecAreaOf(q)<elecAreaOf(r)&&pointInPoly(o.x,o.y,q.pts))).forEach(o=>{if(pts.some(p=>Math.hypot(p[0]-o.x,p[1]-o.y)<Math.max(o.w,o.d)/2+700))return;const p=elecNearWall(r,o,ops,300,0,900,offB);if(p)add(p.x,p.y);else away++});
    /* then round the walls; a corridor is left to the user */if(!(cfg.wall>0)||k==='corr')return;const Ws=elecWalls(r),per=Ws.reduce((a,W)=>a+W.L,0),n=Math.max(1,Math.round(per/cfg.wall));
    for(let i=0;i<n;i++){let t=(i+0.5)*per/n,W=null;for(const q of Ws){if(t<=q.L){W=q;break}t-=q.L}if(!W)continue;
      for(const s of[0,300,-300,600,-600,900,-900,1200,-1200]){const d=t+s;if(d<ELEC_DRAW.corner||d>W.L-ELEC_DRAW.corner||!elecOffOpen(W,d,75,ops))continue;const p=elecWallPt(W,d);if(!offB(p))continue;if(pts.some(q=>pointInPoly(q[0],q[1],r.pts)&&Math.hypot(q[0]-p[0],q[1]-p[1])<cfg.wall/2))break;add(p[0],p[1]);break}}});
  if(away)note(`${away} piece${away>1?'s':''} of equipment stand${away>1?'':'s'} away from every wall: place a floor outlet there by hand.`);return cmds}
/* where the core is on a floor: the cable riser if there is one, else a shaft, else a lift or a stair, else nothing */
function elecCore(objs){const ri=objs.find(o=>isRiser(o)&&svcFam(svcSys(o))==='ct');if(ri)return ri;const C=objs.filter(isCore),by=s=>C.filter(o=>o.shape===s);
  const sh=by('shaft');return sh.find(o=>/elec|cable|\bct\b/i.test(o.label||''))||sh[0]||by('lift')[0]||by('stair')[0]||elecRooms(objs).filter(r=>elecRoomKind(r)==='elec').map(r=>{const b=bboxPts(r.pts);return{x:(b.x0+b.x1)/2,y:(b.y0+b.y1)/2}})[0]||null}
/* a place against a wall for a board: w wide, dep deep with front clear in front of it. floor: it stands on the floor (a switchboard), so furniture under it counts.
   Best is near the core, in an electrical, plant or service room, then a corridor. Never in a toilet, a stair or a shaft, never under a drainage pipe (SVC-D21) */
function elecBoardSpot(objs,w,dep,main,data){const R=elecRooms(objs),ops=elecOpens(objs,2100),core=elecCore(objs),its=elecPolys(objs.filter(o=>o.t==='item'&&!isCeil(o)&&!isOpening(o)&&!isDev(o)&&!isElecPt(o)&&!isRiser(o))),
    dr=objs.filter(o=>svcRun(o)&&o.sys==='dr'),half=(+P.wall||150)/2;let best=null;
  const all=[].concat(...R.map(r=>r.pts)),B=all.length?bboxPts(all):null;if(!B)return null;const c=core?[core.x,core.y]:[(B.x0+B.x1)/2,(B.y0+B.y1)/2];
  const pen=data?{util:0,elec:1000,plant:1500,corr:9000,lobby:9000,room:9000}:main?{elec:0,plant:1500,util:4000,room:30000,corr:60000,lobby:60000}:{elec:0,plant:1000,util:1500,corr:2500,lobby:9000,room:9000};
  R.forEach(r=>{const k=elecRoomKind(r);if(pen[k]==null)return;if(R.some(q=>q!==r&&elecAreaOf(q)<elecAreaOf(r)*0.9&&q.pts.every(p=>pointInPoly(p[0],p[1],r.pts))&&k==='room'))return;
    elecWalls(r).forEach(W=>{if(W.L<w+100)return;for(let d=w/2+half+50;d<=W.L-w/2-half-50;d+=150){const x=W.a[0]+W.u[0]*d+W.n[0]*(half+dep/2+5),y=W.a[1]+W.u[1]*d+W.n[1]*(half+dep/2+5);
      /* the score first: a place no better than the best so far need not be looked at */const s=pen[k]+Math.hypot(x-c[0],y-c[1]);if(best&&s>=best.s)continue;if(!elecOffOpen(W,d,w/2,ops))continue;const P0=elecWallRect(W,d,w,half+dep+ELEC_DRAW.front);
      if(!P0.slice(2).every(p=>pointInPoly(p[0],p[1],r.pts))||elecHits(P0,its))continue;const Q=elecWallRect(W,d,w,half+dep);if(dr.some(o=>svcSegItem({x,y,w,d:dep,r:Math.atan2(W.u[1],W.u[0])*180/Math.PI},o.pts[0],o.pts[o.pts.length-1],(+o.w||0)/2)))continue;
      /* a swing of a door over it */if(ops.some(o=>!isWin(o)&&zoneLocal(o).some(z=>svcCcDepth(toW(o,z),Q)>1)))continue;
      best={s,x:Math.round(x),y:Math.round(y),r:Math.round((Math.atan2(W.n[1],W.n[0])*180/Math.PI-90)*10)/10,k,room:r.name,W,d}}})});
  return best}
function elecPowerPlan(){const cfg=elecCfg(),notes=[],F=elecEach(f=>({f})).map(x=>x.f),b=S.bld,g=groundI(b);let nd=0,nw=0,nb=0,hasSwb=false,swbRoom='';
  elecEach(f=>{if(f.objs.some(o=>o.code==='SWB'))hasSwb=true});
  const out=elecEach(f=>{const cmds=[],R=elecRooms(f.objs);if(!R.length)return{name:f.name,cmds};const note=t=>notes.push({f:f.name,t}),extra=[];
    /* the main switchboard, on the ground floor */
    if(!hasSwb&&f.i===g){const l=aiLib('SWB'),p=l&&elecBoardSpot(f.objs,l.w,l.d,true);if(p){hasSwb=true;swbRoom=p.room;cmds.push({do:'place',code:'SWB',x:p.x,y:p.y,rotation:p.r});extra.push(Object.assign(itemFromLib(l,p.x,p.y,p.r),{id:'elec-swb'}));if(!/^(elec|plant|util)$/.test(p.k))note(`no electrical, plant or store room with space for the main switchboard, so it stands in "${p.room}": give it a switch room. ELE-08 asks for fire separation round one.`)}
      else if(l)note('no wall has space for the main switchboard: draw a switch room and place it by hand.')}
    /* a board on each floor */
    if(!f.objs.some(o=>o.code==='DB')){const l=aiLib('DB');S.objs=f.objs.concat(extra);const p=l&&elecBoardSpot(S.objs,l.w,l.d,false);S.objs=f.objs;if(p){nb++;const q=elecWallPt(p.W,p.d);cmds.push({do:'place',code:'DB',x:q[0],y:q[1]});extra.push({x:q[0],y:q[1],w:l.w});if(!elecCore(f.objs))note('there is no riser, shaft, lift, stair or electrical room on this floor, so the board is near the middle of it.')}else note('no wall has space for a distribution board: place one by hand.')}
    const d=elecDeskCmds(f.objs,cfg.wp,elecPower,'PWD',-1);elecDeskClear(f,d,elecPower,true);const w=elecWallCmds(f.objs,cfg,note,extra);nd+=d.length;nw+=w.length;cmds.push(...d,...w);return{name:f.name,cmds}});
  const cmds=elecCmds(out);
  notes.unshift(cmds.length?`Power: ${nd} outlet${nd===1?'':'s'} at desks (${cfg.wp} for each seat), ${nw} on walls (about every ${fmt(cfg.wall)} mm and by equipment), ${nb} distribution board${nb===1?'':'s'}${swbRoom?`, and the main switchboard in "${swbRoom}"`:''}. The numbers for each seat and the spacing are starting values, not rules; change them in the Services tool.`:'Power: nothing to add.');
  notes.push(ELEC_ADV);return{cmds,notes:elecSay(notes)}}
/* ---- step 2: containment ---- */
/* how the cable network joins up. A run joins another where an end of one is on the other; a board, a riser or an outlet where a run ends in it. Risers join
   the floors they pass. Gives root(floorId, id) -> a name for the group it is in, and fed: is it joined to a main switchboard */
/* fam: 'ct' the power cables, 'dt' the data cables, which start from a rack or a data cabinet */
function elecNet(fam){fam=fam||'ct';const dt=fam==='dt',up=new Map(),find=k=>{while(up.get(k)!==k){up.set(k,up.get(up.get(k)));k=up.get(k)}return k},add=k=>{if(!up.has(k))up.set(k,k)},join=(a,b)=>{add(a);add(b);up.set(find(a),find(b))},swb=[];
  elecEach(f=>{const key=o=>isRiser(o)?'R|'+o.id:f.lid+'|'+o.id,runs=f.objs.filter(o=>svcRun(o)&&svcFam(svcSys(o))===fam&&svcHas(o.sys)),its=f.objs.filter(o=>(dt?elecHub(o)||elecData(o):elecBoard(o)||isElecPt(o))||(isRiser(o)&&svcFam(svcSys(o))===fam));
    its.forEach(o=>{add(key(o));if(dt?elecHub(o):o.code==='SWB')swb.push(key(o))});runs.forEach(o=>add(key(o)));
    runs.forEach((o,i)=>{const E=[o.pts[0],o.pts[o.pts.length-1]],tol=Math.max(50,(+o.w||0)/2);
      runs.forEach((q,j)=>{if(j===i)return;for(const p of E)for(let s=0;s<q.pts.length-1;s++)if(segDist(p[0],p[1],q.pts[s],q.pts[s+1])<=Math.max(+q.w||0,+o.w||0)/2+5){join(key(o),key(q));return}});
      its.forEach(q=>{if(E.some(p=>svcInItem(q,p,isElecPt(q)?tol+100:tol)))join(key(o),key(q))})})});
  const roots=new Set(swb.map(find));return{root:(lid,o)=>{const k=isRiser(o)?'R|'+o.id:lid+'|'+o.id;return up.has(k)?find(k):null},fed(lid,o){const r=this.root(lid,o);return r!=null&&roots.has(r)},swb:swb.length}}
/* desks that stand together (300 apart or less) take one feed: [[desk]] */
function elecClusters(objs){const D=elecDesks(objs),bb=D.map(o=>bboxPts(svcCcItemPoly(o))),p=D.map((_,i)=>i),f=i=>{while(p[i]!==i)i=p[i]=p[p[i]];return i};
  for(let i=0;i<D.length;i++)for(let j=i+1;j<D.length;j++)if(bb[i].x0-300<=bb[j].x1&&bb[j].x0-300<=bb[i].x1&&bb[i].y0-300<=bb[j].y1&&bb[j].y0-300<=bb[i].y1)p[f(i)]=f(j);
  const m=new Map();D.forEach((o,i)=>{const r=f(i);if(!m.has(r))m.set(r,[]);m.get(r).push(o)});return[...m.values()]}
/* ---- the tray router: the shortest way over a grid of the floor, in several levels under the soffit, clear of everything already there ----
   The grid lines are every 250 (more on a large floor) and through every place a run starts, ends or can join, so runs meet exactly. A step along a corridor
   costs its length, through a room more, through a toilet much more; each turn and each change of level costs extra. Blocked: outside every room, structure,
   and any other service nearer than ELEC_DRAW.g. This is a drawing router: it sizes nothing */
/* fam: 'ct' or 'dt'. The other of the two is an obstacle with rules of its own: the gap ELE-35 gives (where it is known; else the drawing gap), and the data tray always
   under the power tray, 100 or more below it (ELE-36) */
function elecGrid(f,keys,W,H,fam,near){fam=fam||'ct';const oth=fam==='dt'?'ct':'dt',tg=near?ELEC_DRAW.g:Math.max(ELEC_DRAW.g,elecTelGap().mm||0),tv=Math.max(ELEC_STACK,tg),isTel=s=>(s.k==='run'||s.k==='set'||s.k==='riser')&&svcFam(s.sys)===oth;const objs=f.objs,R=elecRooms(objs),P0=[].concat(...R.map(r=>r.pts)),B=bboxPts(P0),sof=svcSoffit(),st=Math.max(250,Math.ceil(Math.max(B.x1-B.x0,B.y1-B.y0)/140/50)*50);
  const lines=(a,b,K)=>{K=[...new Set(K.map(v=>Math.round(v)))].filter(v=>v>=a&&v<=b).sort((x,y)=>x-y);const out=K.slice();for(let v=a+st/2;v<b;v+=st){if(!K.some(k=>Math.abs(k-v)<st*0.35))out.push(Math.round(v))}return out.sort((x,y)=>x-y)};
  const xs=lines(B.x0,B.x1,keys.map(k=>k[0])),ys=lines(B.y0,B.y1,keys.map(k=>k[1])),g=ELEC_DRAW.g;
  const sol=svcCcSolids().out.filter(s=>!((s.k==='run'||s.k==='set'||s.k==='riser')&&svcFam(s.sys)===fam));
  /* lights and the rest of the ceiling items, where they hang */objs.forEach(o=>{if(isCeil(o)){const z=elecCeilZ(o,R),P=svcCcItemPoly(o);sol.push({k:'ceil',P,bb:bboxPts(P),z0:z[0],z1:z[1]})}});
  /* a line through each narrow thing that no line passes (a drop to a desk, a pipe): only the places on the grid are looked at, so a step from one line to the next would go straight through it */
  [[xs,'x0','x1'],[ys,'y0','y1']].forEach(([L,a,b])=>{const add=[];sol.forEach(s=>{const m=W/2+(isTel(s)?tg:g),lo=s.bb[a]-m,hi=s.bb[b]+m;if(hi<L[0]||lo>L[L.length-1])return;let i=0,j=L.length;while(i<j){const c=(i+j)>>1;if(L[c]<lo)i=c+1;else j=c}if(i<L.length&&L[i]<=hi||add.some(v=>v>=lo&&v<=hi))return;add.push(Math.round((s.bb[a]+s.bb[b])/2))});if(add.length){L.push(...add);L.sort((p,q)=>p-q)}});
  const nx=xs.length,ny=ys.length,N=nx*ny;
  /* the levels to try: where the cable runs already are, the level the Services tool starts at, and just under each kind of service that is in the way */
  const min=SVC_HEAD.min,own=objs.filter(o=>svcRun(o)&&svcHas(o.sys)&&svcFam(o.sys)===fam).map(o=>[Math.round(svcLevel(o).sd),svcLen(o)]),by=new Map();own.forEach(([s,L])=>by.set(s,(by.get(s)||0)+L));
  const first=[...by.entries()].sort((a,b)=>b[1]-a[1]).map(e=>e[0]).slice(0,1),under=[...new Set(sol.filter(s=>s.k==='run'||s.k==='dev'||s.k==='beam').map(s=>Math.ceil((sof-s.z0+(isTel(s)?tv:g))/10)*10))].sort((a,b)=>a-b);
  let lev=[...new Set(first.concat([svcSpec(fam).sd]))];const deep=under[under.length-1];if(deep)lev.push(deep);under.forEach(v=>{if(lev.length<7&&!lev.some(x=>Math.abs(x-v)<H))lev.push(v)});
  lev=[...new Set(lev)].filter(sd=>sd>=0&&sof-sd-H>=min).sort((a,b)=>a-b);if(!lev.length)return null;const nl=lev.length;
  /* the room under each grid point */const cost=new Float32Array(N),ceil=new Float32Array(N),kindCost={corr:1,lobby:1.2,elec:1.1,plant:1.2,util:1.5,room:1.6,wet:5,stair:6,shaft:1.2},corr=new Uint8Array(N);
  const RR=R.map(r=>({r,bb:bboxPts(r.pts),a:elecAreaOf(r),k:elecRoomKind(r),h:roomCeil(r).kind==='open'?1e9:roomCeil(r).h})).sort((a,b)=>a.a-b.a);
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=xs[i],y=ys[j],q=RR.find(q=>x>=q.bb.x0&&x<=q.bb.x1&&y>=q.bb.y0&&y<=q.bb.y1&&pointInPoly(x,y,q.r.pts)),n=j*nx+i;if(!q)continue;cost[n]=kindCost[q.k]||1.6;ceil[n]=q.h;corr[n]=q.k==='corr'||q.k==='lobby'?1:0}
  /* what is in the way: at each level, and between each two levels next to each other (a change of level) */
  const bands=[];for(let k=0;k<nl;k++)bands.push([sof-lev[k]-H,sof-lev[k]]);for(let k=0;k<nl-1;k++)bands.push([sof-lev[k+1]-H,sof-lev[k]]);const blk=bands.map(()=>new Uint8Array(N));
  const mark=(M,s)=>{const m=W/2+(isTel(s)?tg:g),bb=s.bb;let i0=0;while(i0<nx&&xs[i0]<bb.x0-m)i0++;let j0=0;while(j0<ny&&ys[j0]<bb.y0-m)j0++;
      const sq=s.P.length===4&&s.P.every((p,q)=>{const r=s.P[(q+1)%4];return Math.abs(p[0]-r[0])<1||Math.abs(p[1]-r[1])<1});
      for(let j=j0;j<ny&&ys[j]<=bb.y1+m;j++)for(let i=i0;i<nx&&xs[i]<=bb.x1+m;i++){if(!sq&&!pointInPoly(xs[i],ys[j],s.P)&&!s.P.some((p,q)=>segDist(xs[i],ys[j],p,s.P[(q+1)%s.P.length])<m))continue;M[j*nx+i]=1}};
  bands.forEach(([z0,z1],k)=>{const M=blk[k];sol.forEach(s=>{if(isTel(s)?(fam==='dt'?s.z0<z1+tv-1:s.z1>z0-tv+1):s.z1>z0-g/2&&s.z0<z1+g/2)mark(M,s)});
    /* it never cuts a ceiling */for(let n=0;n<N;n++)if(ceil[n]>z0+1&&ceil[n]<z1-1)M[n]=1});
  /* the cables themselves, those there and those just routed: a run may join one, so they are not closed, but passing through one at another level, or through a
     riser or a drop, costs a lot. s: {P, bb, z0, z1}; the level it runs at is left open, as that is where others join it */
  const pen=bands.map(()=>new Uint8Array(N)),own1=s=>bands.forEach(([z0,z1],k)=>{if(s.z1<=z0-g/2||s.z0>=z1+g/2||(k<nl&&s.lvl!=null&&Math.abs(s.lvl-lev[k])<1))return;mark(pen[k],s)});
  svcCcSolids().out.forEach(s=>{if((s.k==='run'||s.k==='set'||s.k==='riser')&&svcFam(s.sys)===fam)own1(s.k==='run'?Object.assign({lvl:Math.round(sof-s.z1)},s):s)});
  const ix=v=>xs.indexOf(Math.round(v)),iy=v=>ys.indexOf(Math.round(v));
  return{sol,xs,ys,nx,ny,N,nl,lev,cost,ceil,corr,blk,pen,own1,sof,W,H,node:p=>{const i=ix(p[0]),j=iy(p[1]);return i<0||j<0?-1:j*nx+i},pt:n=>[xs[n%nx],ys[(n/nx)|0]]}}
/* from any of the sources to any of the goals. src: Map(state -> 1 for "level may change here" or 0), goal(node, level) -> true. A state is node x levels x 2 (the way it last
   moved). soft: what is in the way costs a lot instead of being closed. Gives [[node, level]] from source to goal, or null */
/* aim: the goals' nodes, to look towards them first (the data tray, which is laid on a floor already full) */
function elecSearch(G,src,goal,soft,turn,aim){turn=turn||500;const{nx,ny,N,nl,xs,ys,cost,blk,pen,ceil,sof,lev,H}=G,M=N*nl*2,dist=new Float64Array(M).fill(Infinity),prev=new Int32Array(M).fill(-1);
  /* the heap: costs and states side by side in plain arrays, which is several times quicker than one small array for each entry. The comparisons are the ones it always
     made, so equal costs still come out in the same order and every run is laid where it was */
  let hn=0,hD=new Float64Array(4096),hS=new Int32Array(4096);const push=(d,s)=>{if(hn===hD.length){const a=new Float64Array(hn*2),b=new Int32Array(hn*2);a.set(hD);b.set(hS);hD=a;hS=b}let i=hn++;while(i){const p=(i-1)>>1;if(hD[p]<=d)break;hD[i]=hD[p];hS[i]=hS[p];i=p}hD[i]=d;hS[i]=s},
    drop=()=>{const d=hD[--hn],s=hS[hn];if(!hn)return;let i=0;for(;;){let a=2*i+1;if(a>=hn)break;if(a+1<hn&&hD[a+1]<(hD[a]<d?hD[a]:d))a++;if(!(hD[a]<d))break;hD[i]=hD[a];hS[i]=hS[a];i=a}hD[i]=d;hS[i]=s};
  /* is the straight just drawn, up to state s, shorter than a tray needs between two turns (its width and half again)? Such a jog runs into itself */
  const stub=s=>{const n0=(s>>1)/nl|0,d=s&1;let t=s,L=0;for(;;){const q=prev[t];if(q<0)break;const a=(t>>1)/nl|0,b=(q>>1)/nl|0;if(a!==b&&(t&1)!==d)break;L=Math.abs(xs[b%nx]-xs[n0%nx])+Math.abs(ys[(b/nx)|0]-ys[(n0/nx)|0]);if(L>=G.W*1.5)return 0;t=q}return L>0?8000:0};
  /* and a run that turns just before the board it ends at: the next one, going on from that board, would run into it */const tail=(s,m,k,dd,len)=>{if(!G.tail||len>=G.W*1.5||!goal(m,k))return 0;let t=s,L=len;for(;;){const q=prev[t];if(q<0)return 0;if((t&1)!==dd)return 8000;L+=Math.abs(xs[((q>>1)/nl|0)%nx]-xs[((t>>1)/nl|0)%nx])+Math.abs(ys[((q>>1)/nl/nx)|0]-ys[((t>>1)/nl/nx)|0]);if(L>=G.W*1.5)return 0;t=q}};
  const T=aim&&aim.size?[...aim].map(n=>[xs[n%nx],ys[(n/nx)|0]]):null,ho=T?new Float64Array(N).fill(-1):null,hd=s=>{if(!T)return 0;const n=((s>>1)/nl)|0;if(ho[n]<0){const x=xs[n%nx],y=ys[(n/nx)|0];let m=Infinity;for(const p of T){const v=Math.abs(p[0]-x)+Math.abs(p[1]-y);if(v<m)m=v}ho[n]=m}return ho[n]};
  const free=new Set();src.forEach((v,k)=>{free.add(Math.floor(k/nl));for(let d=0;d<2;d++){const s=k*2+d;dist[s]=G.tight&&G.tight.get(k)||0;push(dist[s]+hd(s),s)}});
  /* the same sets, as flags: they are asked about millions of times */const freeA=new Uint8Array(N),tightA=G.tight&&G.tight.size?new Uint8Array(N*nl):null;free.forEach(n=>{freeA[n]=1});if(tightA)G.tight.forEach((v,q)=>{tightA[q]=1});let hotA=null;if(G.hot){hotA=G.hotA;if(!hotA||G.hotOf!==G.hot||G.hotN!==G.hot.size){hotA=G.hotA=new Uint8Array(N);G.hotOf=G.hot;G.hotN=G.hot.size;G.hot.forEach(n=>{if(n>=0)hotA[n]=1})}}
  const pay=(k,n)=>{if(!cost[n])return Infinity;if(blk[k][n])return soft?25:freeA[n]?1:Infinity;/* hot: places other runs are to come down at, so this one does not lie over them */return pen[k][n]||(hotA&&hotA[n]&&!goal(n,k))?12:1};
  /* one step from state s (cost d, last moved way dir, level k, place n) to the place m next to it */const go=(m,dd,len,s,d,dir,k,n)=>{/* never back the way it came: out and back again along one line passed for a straight long enough to turn after, and hid a short jog from stub and tail */if(prev[s]>=0&&((prev[s]>>1)/nl|0)===m)return;/* already on a run of its own: it starts there, it does not run along it */if(tightA&&tightA[m*nl+k]&&!goal(m,k))return;const q=pay(k,m),p=q<1?1:q;if(q===Infinity)return;const t=(m*nl+k)*2+dd,c0=d+len*Math.max(cost[n],cost[m])*p*(ceil[m]<sof-lev[k]-1?2:1);/* already dearer than what is there, before what a jog adds */if(c0+(dd!==dir?turn:0)>=dist[t]-1e-6)return;const c=c0+(dd!==dir?turn+stub(s):0)+tail(s,m,k,dd,len);if(c<dist[t]-1e-6){dist[t]=c;prev[t]=s;push(c+hd(t),t)}};
  while(hn){const f0=hD[0],s=hS[0];drop();const d=dist[s];if(f0>d+hd(s)+1e-6)continue;const dir=s&1,nk=s>>1,k=nk%nl,n=(nk/nl)|0;
    if(goal(n,k)){const out=[];for(let q=s;q>=0;q=prev[q])out.push([((q>>1)/nl)|0,(q>>1)%nl]);return out.reverse().filter((v,i,a)=>!i||v[0]!==a[i-1][0]||v[1]!==a[i-1][1])}
    const i=n%nx,j=(n/nx)|0;
    if(i>0)go(n-1,0,xs[i]-xs[i-1],s,d,dir,k,n);if(i<nx-1)go(n+1,0,xs[i+1]-xs[i],s,d,dir,k,n);if(j>0)go(n-nx,1,ys[j]-ys[j-1],s,d,dir,k,n);if(j<ny-1)go(n+nx,1,ys[j+1]-ys[j],s,d,dir,k,n);
    /* a change of level: not where it leaves another run (a branch leaves at its run's level), and not twice in one place */
    const p=prev[s];if(p>=0&&((p>>1)/nl|0)!==n)for(let m=0;m<nl;m++){if(m===k)continue;let ok=true;for(let q=Math.min(k,m);q<Math.max(k,m);q++)if(blk[nl+q][n])ok=false;if(!ok&&!soft)continue;let own=0;for(let q=Math.min(k,m);q<Math.max(k,m);q++)if(pen[nl+q][n])own=6000;const c=d+900+own+Math.abs(lev[m]-lev[k])+(ok?0:9000),t=(n*nl+m)*2+dir;if(c<dist[t]-1e-6){dist[t]=c;prev[t]=s;push(c+hd(t),t)}}}
  return null}
/* the cable runs of one floor. want.riser: the place is a riser, met at any level. root: the runs and items the network starts from; f.objs holds the floor. want: [{to:[[x, y]], main, name}] in order.
   Gives {cmds, miss:[name], soft} */
function elecRouteFloor(f,root,want,opt){opt=opt||{};const fam=opt.fam||'ct',dt=fam==='dt',H=dt?0:100,W=dt?svcSpec('dt').w:Math.max(svcSpec('ct').w,svcSpec('tr').w),its=root.filter(o=>o.t==='item'),runs=root.filter(svcRun),keys=its.map(o=>[o.x,o.y]);
  runs.forEach(o=>o.pts.forEach(p=>keys.push(p)));want.forEach(w=>keys.push(...w.to));const Hh=dt?svcSpec('dt').h:Math.max(svcSpec('ct').h,svcSpec('tr').h,H),G=elecGrid(f,keys,W,Hh,fam,opt.near);if(!G)return{cmds:[],miss:want.map(w=>w.name),soft:0,why:'there is no level for a tray with 2,000 headroom under it (ARC-51)'};
  /* the sources: a riser or a board at every level, a run where the grid meets it at its own level */
  const src=new Map(),from=new Map(),{nl,lev,nx}=G;/* the grid places over a board (a riser or an outlet: its middle): a run may start or end at any of them, so no short jog is drawn to its middle */(opt.avoid||[]).forEach(p=>{const h=W,P=rectP(p[0]-h,p[1]-h,p[0]+h,p[1]+h);G.own1({P,bb:bboxPts(P),z0:0,z1:1e6,lvl:null})});const over=o=>{const n0=G.node([o.x,o.y]),L=n0>=0?[n0]:[];if((elecBoard(o)||elecHub(o))&&!opt.mid){const b=bboxPts(svcCcItemPoly(o));G.xs.forEach((x,i)=>{if(x>b.x0+20&&x<b.x1-20)G.ys.forEach((y,j)=>{if(y>b.y0+20&&y<b.y1-20&&j*nx+i!==n0)L.push(j*nx+i)})})}return L},from0=new Map();
  /* a board a run already comes down to is joined at that run, not with a second drop beside it */const served=o=>!isRiser(o)&&runs.some(q=>[q.pts[0],q.pts[q.pts.length-1]].some(p=>svcInItem(o,p,50)));its.forEach(o=>{if(served(o))return;const L=over(o);L.forEach(n=>{from0.set(n,{o,L});for(let k=0;k<nl;k++)src.set(n*nl+k,1)})});
  runs.forEach(o=>{const v=svcLevel(o),k=lev.findIndex(s=>Math.abs(s-v.sd)<1);if(k<0||v.fall)return;const a=o.pts[0],b=o.pts[o.pts.length-1],n0=G.node(a),n1=G.node(b);if(n0<0||n1<0)return;const i0=n0%nx,j0=(n0/nx)|0,i1=n1%nx,j1=(n1/nx)|0;
    if(j0===j1)for(let i=Math.min(i0,i1);i<=Math.max(i0,i1);i++)src.set((j0*nx+i)*nl+k,0);else if(i0===i1)for(let j=Math.min(j0,j1);j<=Math.max(j0,j1);j++)src.set((j*nx+i0)*nl+k,0)});
  /* places on the runs just routed where another should not leave: at a bend, and close to a bend or to the drop at an end (within a tray's width and half again) */G.tight=new Map();
  const paths=[],miss=[];let soft=0;
  /* the nearest first, so later ones branch off them */
  const unit=new Set([...from0.keys()].concat(...want.map(w=>w.to.map(G.node))));const c0=its[0]||{x:runs[0].pts[0][0],y:runs[0].pts[0][1]},near=w=>Math.min(...w.to.map(p=>Math.abs(p[0]-c0.x)+Math.abs(p[1]-c0.y)));want=want.slice().sort((a,b)=>(b.main?1:0)-(a.main?1:0)||near(a)-near(b));
  if(dt)G.hot=new Set([].concat(...want.map(w=>w.to.map(G.node))));
  /* the power tray leaves the data outlets clear, those there and those still to come: drawn along the middle of a bench it covers them all, and the data tray has nowhere to come down */
  else{const m=W/2+svcSpec('dt').w/2+ELEC_DRAW.g;G.hot=new Set();(opt.data||[]).forEach(p=>{for(let j=0;j<G.ny;j++)if(Math.abs(G.ys[j]-p[1])<m)for(let i=0;i<nx;i++)if(Math.abs(G.xs[i]-p[0])<m)G.hot.add(j*nx+i)})}
  const dropShut=w=>{const memo=new Map(),m=(dt?svcSpec('dt').w:W)/2;return(n,k)=>{if(w.riser)return false;const q=n*nl+k;let v=memo.get(q);if(v==null){const[x,y]=G.pt(n),o=w.item||f.objs.find(o=>isElecPt(o)&&Math.round(o.x)===x&&Math.round(o.y)===y),zc=o?svcDropAt(o):null,z1=G.sof-lev[k]-Hh;v=zc!=null&&zc<z1&&elecOver(G.sol.filter(s=>s.z0<z1-1),x,y,zc,m);memo.set(q,v)}return v}};
  want.forEach(w=>{const at=new Set(w.to.map(p=>G.node(p)).filter(n=>n>=0));/* not a place another run already lies over: no run would be left to draw */if(dt)[...at].forEach(n=>{for(let k=0;k<nl;k++)if(src.has(n*nl+k)){at.delete(n);break}});if(w.item)over(w.item).forEach(n=>at.add(n));at.forEach(n=>unit.add(n));if(!at.size||!src.size){miss.push(w.name);return}/* first a place where nothing is in the way of the drop itself, from the level the tray is at down to what it serves; only where there is none, any of them */const shut=dropShut(w),any=n=>at.has(n),open=(n,k)=>at.has(n)&&!shut(n,k);let goal=open;G.tail=!!(w.item||w.riser);let sft=false,p=elecSearch(G,src,goal,false,opt.turn,dt&&at);if(!p){goal=any;p=elecSearch(G,src,goal,false,opt.turn,dt&&at)}if(!p){p=elecSearch(G,src,goal,true,opt.turn,dt&&at);sft=!!p}/* a run laid just before passes right over one of the outlets, so the search ended where it began, with nothing to draw: another outlet of the same desks */if(!dt&&p&&p.length<2){[...at].forEach(n=>{for(let k=0;k<nl;k++)if(src.has(n*nl+k)){at.delete(n);break}});sft=false;p=at.size?elecSearch(G,src,goal,false,opt.turn):null;if(!p&&at.size){p=elecSearch(G,src,goal,true,opt.turn);sft=!!p}}if(!p||p.length<2){miss.push(w.name);return}if(sft)soft++;
    const id=paths.length,s0=p[0][0]*nl+p[0][1];/* own: it leaves a board or a riser itself, not a run that passes over it */paths.push({p,w,use:p.map(()=>1),own:src.get(s0)===1&&!from.has(s0)});/* those it branches from carry it too */let q=p[0][0]*nl+p[0][1];for(let hop=0;hop<200;hop++){const fr=from.get(q);if(!fr)break;const P1=paths[fr[0]];for(let i=0;i<=fr[1];i++)P1.use[i]++;q=P1.p[0][0]*nl+P1.p[0][1]}
    p.forEach(([n,k],i)=>{const s=n*nl+k;if(!src.has(s)){src.set(s,0);from.set(s,[id,i])}});
    {let L=0;const at0=p.map(([n],i)=>{if(i){const a=G.pt(p[i-1][0]),b=G.pt(n);L+=Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])}return L}),hz=i=>p[i][0]===p[i-1][0]?2:G.pt(p[i][0])[1]===G.pt(p[i-1][0])[1]?0:1,bend=p.map((_,i)=>i>0&&i<p.length-1&&hz(i)!==hz(i+1));
      p.forEach(([n,k],i)=>{const near=(j,v)=>Math.abs(at0[j]-at0[i])<v,end=j=>unit.has(p[j][0])&&near(j,W*1.5)&&at0[j]!==at0[i];if(end(0)||end(p.length-1)||bend.some((b,j)=>b&&near(j,W*1.5)))G.tight.set(n*nl+k,8000)})}/* the next ones keep off it, and off its drop */const seg=(a,b,z0,z1,lvl)=>{const A=G.pt(a),B=G.pt(b),h=W/2,P=rectP(Math.min(A[0],B[0])-h,Math.min(A[1],B[1])-h,Math.max(A[0],B[0])+h,Math.max(A[1],B[1])+h);G.own1({P,bb:bboxPts(P),z0,z1,lvl})};for(let i=1;i<p.length;i++){const za=G.sof-lev[p[i-1][1]],zb=G.sof-lev[p[i][1]];if(p[i][1]===p[i-1][1])seg(p[i-1][0],p[i][0],zb-Hh,zb,lev[p[i][1]]);else seg(p[i][0],p[i][0],Math.min(za,zb)-Hh,Math.max(za,zb),null)}
    [p[0],p[p.length-1]].forEach(([n,k],i)=>{const F0=from0.get(n);if(!i&&!F0)return;const rz=(F0&&isRiser(F0.o))||(i&&w.riser);if(rz){for(let m=0;m<nl;m++)src.set(n*nl+m,1);return}seg(n,n,0,G.sof-lev[k]-Hh,lev[k]);/* the others join it at this level */(i?[n]:F0.L).forEach(q=>{for(let m=0;m<nl;m++)if((q!==n||m!==k)&&!from.has(q*nl+m))src.delete(q*nl+m)})})});
  /* each path as straight lines: a new line where the level changes, or where tray becomes trunking (tray in a corridor and where it serves more than one place) */
  /* one drop only where several runs meet at a unit: the first to reach it goes down, the others join it at its level */const down=new Set(),dropAt=([n,k])=>{const t=n*nl+k;if(!unit.has(n)||down.has(t))return false;down.add(t);return true};paths.forEach(P1=>{P1.end=dropAt(P1.p[P1.p.length-1])});
  const cmds=[];paths.forEach(({p,w,use,end,own})=>{const c0=cmds.length;const cls=i=>dt?'dt':w.main||use[i]>1||(G.corr[p[i][0]]&&G.corr[p[i-1][0]])?'ct':'tr';let cur=null;const done=()=>{if(cur&&cur.pts.length>1)cmds.push({do:'service',system:cur.sys,pts:cur.pts,level:{below_soffit:lev[cur.k]}});cur=null};
    for(let i=1;i<p.length;i++){const[a,ka]=p[i-1],[b,kb]=p[i];if(ka!==kb){done();continue}const sys=cls(i),A=G.pt(a),Bp=G.pt(b);if(cur&&(cur.sys!==sys||cur.k!==kb))done();if(!cur)cur={sys,k:kb,pts:[A]};const L=cur.pts.length,u=cur.pts[L-2],v=cur.pts[L-1];
      if(u&&(Math.abs(u[0]-Bp[0])<0.5&&Math.abs(v[0]-Bp[0])<0.5||Math.abs(u[1]-Bp[1])<0.5&&Math.abs(v[1]-Bp[1])<0.5))cur.pts[L-1]=Bp;else cur.pts.push(Bp)}done();const a=cmds[c0],z=cmds[cmds.length-1];if(a&&own&&dropAt(p[0]))a.drop='start';if(z&&end)z.drop=z.drop?true:'end'});
  return{cmds,miss,soft}}
/* which ends of piece i of n drop for "drop": "start" (of the first piece), "end" (of the last) or true (both) */
const svcDropWant=(d,i,n)=>[0,1].filter(e=>(d!=='end'&&!e&&!i)||(d!=='start'&&e&&i===n-1));
/* the runs a list of service commands would draw, for looking at before they are run */
function elecDraft(cmds,bend){const out=[];cmds.forEach(c=>{if(c.do!=='service')return;const L=svcMake(c.pts.map(p=>p.slice()),c.system);L.forEach((o,i)=>{o._dn=svcDropWant(c.drop,i,L.length);o.sd=c.level.below_soffit;delete o.z;if(bend)o.bend=bend;out.push(o)})});return out}
/* the clashes those runs would make on the floor in f */
const elecDraftClash=(f,cmds,bend)=>breathPart('clash',()=>elecDraftClashOne(f,cmds,bend));
function elecDraftClashOne(f,cmds,bend){const add=elecDraft(cmds,bend),ids=new Set(add.map(o=>o.id)),keep=S.objs;S.objs=f.objs.concat(add);try{add.forEach(o=>o._dn.forEach(e=>{const x=svcDropEnd(o,e);if(x&&x.state==='plan')o.dn=[...new Set(svcDn(o).concat(e))].sort()}));return svcClashFloor().filter(c=>ids.has(c.a)||ids.has(c.b)).concat(elecTelFloor().list.filter(c=>ids.has(c.a)||ids.has(c.b)))}finally{S.objs=keep}}
/* set for a second try at the containment: the power riser, whose straight ways out the data riser then stays off */let elecOff=null;
/* where the cable riser goes: in a shaft if there is one, else against a wall by the core; clear of everything on every floor it passes. {x, y, shaft} or null */
function elecRiserSpot(W,D,fam){fam=fam||'ct';const dt=fam==='dt',tg=Math.max(ELEC_DRAW.g,elecTelGap().mm||0),tel=s=>(s.k==='run'||s.k==='set'||s.k==='riser')&&svcFam(s.sys)===(dt?'ct':'dt'),g=ELEC_DRAW.g,FL=elecEach(f=>({R:elecRooms(f.objs),sol:svcCcSolids().out.filter(s=>s.k!=='run'||svcFam(s.sys)!==fam),its:elecPolys(f.objs.filter(o=>o.t==='item'&&!isCeil(o)&&!isDev(o)&&!isRiser(o)&&!(isCore(o)&&o.shape==='shaft')&&!isElecPt(o))),objs:f.objs,boards:f.objs.filter(elecBoard),bpoly:elecPolys(f.objs.filter(elecBoard))})).filter(F=>F.R.length);if(!FL.length)return null;
  const G=FL[0],rect=(x,y,m)=>rectP(x-W/2-m,y-D/2-m,x+W/2+m,y+D/2+m),ok=(x,y)=>FL.every(F=>{if(!elecInRooms(F.R,x,y))return false;const Q=rect(x,y,g/2),bb=bboxPts(Q);return!elecHits(Q,F.its,bb)&&/* room for a tray to turn between it and a board */!elecHits(rect(x,y,500),F.bpoly)&&!F.sol.some(s=>boxHit(bb,s.bb)&&svcCcDepth(Q,s.P)>1)&&!F.sol.some(s=>tel(s)&&(q=>boxHit(bboxPts(q),s.bb)&&svcCcDepth(q,s.P)>1)(rect(x,y,tg)))}),far=(x,y)=>FL.reduce((a,F)=>a+(F.boards.length?Math.min(...F.boards.map(b=>Math.abs(b.x-x)+Math.abs(b.y-y))):0),0);
  /* the data riser: a place its tray has a way out of, on every floor, past the power riser and the pipes that share the shaft */const way=(x,y)=>!dt||FL.every(F=>[[1,0],[-1,0],[0,1],[0,-1]].some(([ux,uy])=>{const m=Math.max(W,D)/2,q=k=>rectP(Math.min(x,x+ux*1500)-m-k,Math.min(y,y+uy*1500)-m-k,Math.max(x,x+ux*1500)+m+k,Math.max(y,y+uy*1500)+m+k),A=q(g/2),B=q(tg),ab=bboxPts(A),bb=bboxPts(B);return!F.sol.some(s=>s.k!=='run'&&s.k!=='set'&&s.k!=='beam'&&s.k!=='dev'&&(tel(s)?boxHit(bb,s.bb)&&svcCcDepth(B,s.P)>1:boxHit(ab,s.bb)&&svcCcDepth(A,s.P)>1))}));
  let best=null;const take=(x,y,p,shaft)=>{x=Math.round(x);y=Math.round(y);if(dt&&elecOff&&(Math.abs(x-elecOff.x)<W/2+elecOff.m||Math.abs(y-elecOff.y)<D/2+elecOff.m))return;if(dt&&!way(x,y))p+=20000;const s=far(x,y)+p;if((!best||s<best.s)&&ok(x,y))best={s,x,y,shaft}};
  G.objs.filter(o=>isCore(o)&&o.shape==='shaft').forEach(o=>{const lb=o.label||'',tl=/comms|telecom|\bdata\b|\bict\b/i.test(lb),el=dt?(tl?0:3000):tl?1500:/elec|cable/i.test(lb)?0:500,b=bboxPts(svcCcItemPoly(o));for(let x=b.x0+W/2+100;x<=b.x1-W/2-100;x+=50)for(let y=b.y0+D/2+100;y<=b.y1-D/2-100;y+=50)take(x,y,el,true)});if(best)return best;
  const half=(+P.wall||150)/2,ops=elecOpens(G.objs,2100);G.R.forEach(r=>{const k=elecRoomKind(r),p={elec:0,plant:500,util:800,corr:2500,shaft:0,lobby:9000,room:20000}[k];if(p==null)return;elecWalls(r).forEach(w=>{const hz=Math.abs(w.u[0])>0.99,vt=Math.abs(w.u[1])>0.99;if(!hz&&!vt)return;const off=half+20+(hz?D:W)/2;for(let d=W;d<=w.L-W;d+=150)if(elecOffOpen(w,d,W/2+100,ops))take(w.a[0]+w.u[0]*d+w.n[0]*off,w.a[1]+w.u[1]*d+w.n[1]*off,p,false)})});return best}
/* the runs this file laid carry a mark of how they were laid (o.laid). One that was moved, resized or dipped since no longer matches it, and is treated as drawn by hand */
function elecLaid(o){const t=JSON.stringify([o.pts,o.w,o.h,o.sd==null?-1:o.sd,o.z==null?-1:o.z,o.bend||0,svcSys(o),svcDn(o),o.label||'']);let h=5381;for(let i=0;i<t.length;i++)h=(h*33^t.charCodeAt(i))>>>0;return h.toString(36)}
/* a riser for the cables of one family that passes the floors lo to hi: one that is there, or a new one with the command that draws it. {o, cmd, shaft} or null */
const elecRiserFor=(fam,lo,hi)=>breathPart('riser '+fam,()=>elecRiserForOne(fam,lo,hi));
function elecRiserForOne(fam,lo,hi){const b=S.bld;let r=null;(b.cores||[]).concat(S.objs).forEach(o=>{if(r||!isRiser(o)||svcFam(svcSys(o))!==fam)return;const[a,z]=coreRange(b,o);if(a<=lo&&z>=hi)r=o});if(r)return{o:r};
  const sp=svcSpec(fam),p=elecRiserSpot(sp.w,sp.h,fam);if(!p)return null;const o=svcRiserNew([p.x,p.y],fam),nm=levelNames(b);o.id=fam==='dt'?'elec-data-riser':'elec-riser';return{o,shaft:p.shaft,cmd:{do:'riser',laid:true,system:fam,x:p.x,y:p.y,from:nm[b.levels[lo].id],to:nm[b.levels[hi].id]}}}
const elecCable=o=>svcRun(o)&&svcHas(o.sys)&&svcFam(o.sys)==='ct',elecCableClash=ids=>c=>ids.has(c.a)||ids.has(c.b);
/* the tray goes in early, before the ducts, pipes and heads; those are laid round it, but on some floors they cannot all miss it. This looks once they are in: a floor where
   its tray now clashes is laid out again round what is there, and the new layout is kept only when it clashes less and reaches as much. A floor with any cable run drawn or
   changed by hand is left alone */
function elecRefitPlan(){const F=[],notes=[],skip=[];elecEach(f=>{const run=f.objs.filter(elecCable),ids=new Set(run.map(o=>o.id));if(!ids.size)return;const n=svcClashFloor().filter(elecCableClash(ids)).length;if(!n)return;
    if(run.some(o=>o.locked||o.laid!==elecLaid(o))){skip.push({f:f.name,t:`${n} clash${n>1?'es':''} of cable tray or trunking left: some of the runs were drawn or changed by hand, so they stay as they are. Move them, or use Redo tray.`});return}F.push({f,n,ids})});
  notes.push(...skip);if(!F.length){notes.unshift('Cable tray looked at again after the ducts, pipes and sprinklers: '+(skip.length?'nothing was laid again.':'no floor needs it laid again.'));return{cmds:[],notes:elecSay(notes).concat(ELEC_ADV)}}
  let P;elecGone=new Set(F.flatMap(x=>[...x.ids]));try{P=elecContainmentPlan({refit:new Map(F.map(x=>[x.f.lid,x.n]))})}finally{elecGone=null}
  const out=[];let a=0,z=0,k=0;F.forEach(x=>{const q=P.floors.find(p=>p.lid===x.f.lid);a+=x.n;if(!q||!q.cmds.length||q.miss||q.clash>=x.n){z+=x.n;notes.push({f:x.f.name,t:`${x.n} clash${x.n>1?'es':''} of cable tray or trunking left: no better way round was found.`});return}
    k++;z+=q.clash;if(q.clash)notes.push({f:x.f.name,t:`${q.clash} clash${q.clash>1?'es':''} of cable tray or trunking left.`});out.push({name:x.f.name,cmds:[{do:'delete',ids:[...x.ids]}].concat(q.cmds)})});
  notes.unshift(`Cable tray looked at again after the ducts, pipes and sprinklers: laid again round them on ${k} floor${k===1?'':'s'}, clashes ${a} before, ${z} after.`);return{cmds:elecCmds(out),notes:elecSay(notes).concat(ELEC_ADV)}}
/* a floor's runs, tried a few ways: {R: what elecRouteFloor gives, c: the clashes and gaps left} */
/* two floors with the very same things on them get the same runs: worked out once. The key is all that is read: the things by place and size, and where the runs go */
const ELEC_SAME=new Map();
function elecSameKey(f,root,want,base,first){const at=new Map(f.objs.map((o,i)=>[o,i])),n=o=>o?at.has(o)?at.get(o):f.objs.findIndex(q=>q.id===o.id):-1,t=JSON.stringify([f.objs.map(o=>{const q=Object.assign({},o);['id','gid','link','on','auto','laid'].forEach(k=>delete q[k]);return q}),root.map(n),want.map(w=>[w.to,w.name,!!w.main,!!w.riser,n(w.item),(w.also||[]).map(n)]),base,first&&first.opt||0,/* a riser that goes on up is as high as the storey, one that stops here as the soffit */(levelStack(S.bld)[f.i]||{}).ftf,f.objs.filter(isRiser).map(o=>coreRange(S.bld,o)[1]>f.i),svcDatum,svcCeil(),svcSoffit(),elecTelGap(),elecCfg(),P.wall]);let a=5381,b=52711;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=(a*33^c)>>>0;b=(b*31+c)>>>0}return t.length+'.'+a+'.'+b}
function elecTriesSame(f,root,want,base,first){const k=elecSameKey(f,root,want,base,first);let q=ELEC_SAME.get(k);if(!q){q=elecTriesOne(f,root,want,base,first);if(ELEC_SAME.size>40)ELEC_SAME.clear();ELEC_SAME.set(k,clone(q))}else q=clone(q);return q}
function elecTries(f,root,want,base,first){const q=breathPart('tries '+f.lid,()=>elecTriesSame(f,root,want,base,first));if(first&&!q.R.miss.length&&!q.c.length)first.opt=q.R.opt;return q}
function elecTriesOne(f,root,want,base,first){/* a real clash weighs ten gaps that are too small */const wt=L=>L.reduce((a,x)=>a+(/^(gap|above|stack)$/.test(x.kind)?1:10),0);let R=null,c=[];
    /* looked at before it is drawn, and tried a few ways (how much a turn costs, whether it leaves a board at its middle, curved or square bends): the one that
       reaches the most places with the fewest clashes is kept, the first of them where they are equal */
    let last=[];const attempt=opt=>{const q=breathPart('tray',()=>elecRouteFloor(f,root,want,Object.assign({},base,opt)));last=[];for(const bend of[null,'90']){const cl=q.cmds.length?elecDraftClash(f,q.cmds,bend):[];if(!R||q.miss.length<R.miss.length||(q.miss.length===R.miss.length&&wt(cl)<wt(c))){R=q;c=cl;R.bend=bend;R.opt=opt}if(!bend||wt(cl)<wt(last))last=cl;if(!cl.length)break}return!R.miss.length&&!c.length};
    const ways=[{},{turn:2000},{mid:1},{turn:2000,mid:1},{turn:6000},{turn:100}];/* floors are often alike: what worked on the floor below is tried first */if(first&&first.opt)ways.unshift(first.opt);
    if(!ways.some(attempt)){/* then again, keeping off the places where it still clashes: two branches that leave one run side by side, say */last=c;const o1=R.opt;for(let i=0,av=[];i<8&&last.length;i++){av=av.concat(last.map(x=>[x.x,x.y]));if(attempt(Object.assign({},o1,{avoid:av})))break}}
    /* the full gap cannot be had: the drawing gap instead, where that leaves less wrong */if(c.some(x=>x.kind!=='gap')&&(elecTelGap().mm||0)>ELEC_DRAW.g)[{near:1},{near:1,turn:2000}].some(attempt);
    return{R,c}}
/* the data riser is placed before the trunking is: where it then stands in the way of a run from the power riser, the layout is done once more with it out of line of that riser, and kept if fewer clashes are left and it is still in a shaft */
function elecContainmentPlan(o){const p=elecContainOnce(o);if(!p.dtHit||elecOff)return p;try{elecOff={x:p.dtHit.x,y:p.dtHit.y,m:75+ELEC_DRAW.g};const q=elecContainOnce(o);return q.left<p.left&&q.miss<=p.miss&&q.dtIn?q:p}finally{elecOff=null}}
function elecContainOnce(o){const refit=o&&o.refit||null;/* replace: the tray and trunking drawn so far are taken away first (not the risers), and the layout starts from the boards */if(o&&o.replace){const cable=q=>elecCable(q)||elecDataRun(q),old=[];let dts=0;elecEach(f=>{dts+=f.objs.filter(elecDataRun).length;old.push({name:f.name,ids:f.objs.filter(cable).map(q=>q.id)})});const n=old.reduce((a,f)=>a+f.ids.length,0);if(n)return{cmds:elecCmds(old.map(f=>({name:f.name,cmds:f.ids.length?[{do:'delete',ids:f.ids}]:[]}))),notes:[`Containment: the ${n} tray and trunking run${n>1?'s':''} drawn before ${n>1?'were':'was'} taken away to lay it out again.`],then:true,data:dts>0}}
  const notes=[],net=elecNet(),b=S.bld,cfg=elecCfg();let riser=null,made=null,nt=0,miss=0,left=0,wet=false,dmade=null,dtHit=null,dtIn=false;
  const has=elecEach(f=>({lid:f.lid,name:f.name,i:f.i,swb:f.objs.find(o=>o.code==='SWB')||null,db:f.objs.filter(o=>o.code==='DB')})),sw=has.find(h=>h.swb),need=has.filter(h=>h.swb||h.db.length);
  if(!need.length)return{cmds:[],notes:['Containment: there is no switchboard or distribution board yet. Lay out power first.',ELEC_ADV]};
  if(!sw)notes.push('There is no main switchboard, so nothing feeds the boards. Lay out power, or place one, then run this again.');
  if(sw&&need.length>1){const lo=Math.min(...need.map(h=>h.i)),hi=Math.max(...need.map(h=>h.i));
    const p=elecRiserFor('ct',lo,hi);if(!p)notes.push('No place is clear on every floor for a cable riser: draw a riser shaft and run this again.');else{riser=p.o;if(p.cmd){made=p.o;made.cmd=p.cmd;wet=p.shaft&&S.objs.some(o=>isRiser(o)&&SVC_SYS[svcSys(o)].round&&Math.hypot(o.x-made.x,o.y-made.y)<2000);if(!p.shaft)notes.push('There is no shaft with space for a cable riser on every floor, so it stands against a wall: draw a shaft for it.')}}
    /* the data riser too, now, while the shafts still have space: the data tray itself comes with the data outlets */if(!refit&&cfg.wd>0&&elecEach(f=>elecDesks(f.objs).length).filter(Boolean).length){const k0=elecAdd;try{if(made)elecAdd=new Map(b.levels.map(l=>[l.id,((k0&&k0.get(l.id))||[]).concat(made)]));/* from the lowest to the highest floor with desks or a rack, not to a floor that has a board alone; and the ground, where only one floor has them */const dF=elecEach(f=>elecDesks(f.objs).length||f.objs.some(elecHub)?f.i:-1).filter(i=>i>=0);if(new Set(dF).size===1)dF.push(Math.max(0,groundI(b)));const q=elecRiserFor('dt',Math.min(...dF),Math.max(...dF));if(!q)notes.push(ELEC_NODR);else if(q.cmd){dmade=q.o;dmade.cmd=q.cmd;dtIn=!!q.shaft;if(!q.shaft)notes.push('There is no shaft with space for a data riser on every floor, so it stands against a wall: draw a telecom riser shaft for it.')}}finally{elecAdd=k0}}}
  const out=elecEach(f=>{const h=has.find(x=>x.lid===f.lid),cmds=[],note=t=>notes.push({f:f.name,t});if(!h||(!h.swb&&!h.db.length)||(refit&&!refit.has(f.lid))||(o&&o.only&&o.only!==f.lid))return{name:f.name,cmds};if(made||dmade)S.objs=f.objs=f.objs.concat(made||[],dmade||[]);
    /* the network on this floor starts from the switchboard's side; where there is none, from the riser */
    const mine=o=>(svcRun(o)&&svcHas(o.sys)&&svcFam(o.sys)==='ct')||elecBoard(o)||(isRiser(o)&&svcFam(svcSys(o))==='ct'),cab=f.objs.filter(mine),start=h.swb||(riser&&f.objs.find(o=>o.id===riser.id))||h.db[0];if(!start)return{name:f.name,cmds};
    const gr=o=>net.root(f.lid,o),r0=gr(start),root=cab.filter(o=>o===start||(r0!=null&&gr(o)===r0)),inR=o=>root.some(q=>q.id===o.id),want=[];
    if(riser&&h.swb){const q=f.objs.find(o=>o.id===riser.id);if(q&&!inR(q))want.push({to:[[q.x,q.y]],main:true,riser:true,name:'the cable riser'})}
    const seen=new Set();h.db.forEach(o=>{if(inR(o))return;const g=gr(o)||o.id;if(seen.has(g))return;seen.add(g);want.push({to:[[o.x,o.y]],main:true,item:o,name:svcItemName(o),also:cab.filter(q=>q.id!==o.id&&g===gr(q))})});
    /* each cluster of desks that no run ends on yet: any of its outlets will do */
    const pts=f.objs.filter(isElecPt);let bare=0;elecClusters(f.objs).forEach(C=>{const P1=pts.filter(p=>C.some(o=>svcInItem(o,[p.x,p.y],60)));const pw=P1.filter(elecPower);if(!pw.length){if(cfg.wp>0||!P1.length)bare++;return}if(P1.some(p=>r0!=null&&gr(p)===r0)||P1.some(p=>want.some(w=>(w.also||[]).some(q=>gr(q)===gr(p)))))return;want.push({to:pw.map(p=>[p.x,p.y]),name:`the ${C.length>1?C.length+' desks':'desk'} at (${Math.round(C[0].x)},${Math.round(C[0].y)})`})});
    if(bare)note(`${bare} group${bare>1?'s':''} of desks ha${bare>1?'ve':'s'} no outlet to run to: lay out power first.`);
    if(!want.length)return{name:f.name,cmds};const data=pts.filter(elecData).map(p=>[p.x,p.y]);if(cfg.wd>0)elecDesks(f.objs).forEach(o=>{if(!elecDeskHas(o,pts.filter(elecData)))data.push(...elecSeats(o,cfg.wd,1))});const{R,c}=elecTries(f,root,want,{data});
    R.cmds.forEach(x=>{x.laid=true;if(R.bend)x.bend=R.bend});nt+=R.cmds.length;if(c.length){left+=c.length;if(dmade&&riser&&c.some(x=>/^Data cable tray riser|through Data cable tray riser/.test(x.txt)))dtHit={x:riser.x,y:riser.y};note(`${c.length} clash${c.length>1?'es':''} to settle: ${c.slice(0,3).map(x=>x.txt).join('; ')}${c.length>3?' and more':''}. Redo tray may clear it if beams, ducts or lights were drawn after the tray.`)}
    if(R.miss.length){miss+=R.miss.length;note(`no way found for a run to ${R.miss.slice(0,3).join(', ')}${R.miss.length>3?` and ${R.miss.length-3} more`:''}${R.why?': '+R.why:''}.`)}
    return{name:f.name,lid:f.lid,cmds:R.cmds,miss:R.miss.length,clash:c.length}});if(refit)return{floors:out};
  /* each on the lowest floor it passes: a riser is drawn from a floor of its own */[dmade,made].forEach(m=>{if(!m)return;const lo=out.find(x=>x.cmds.length)||out[0],o=out.find(x=>x.name===m.cmd.from)||lo;o.cmds.unshift(m.cmd)});
  const cmds=elecCmds(out);
  notes.unshift(cmds.length?`Containment: ${made?'a cable riser from '+made.cmd.from+' to '+made.cmd.to+', ':''}${dmade?'a riser of its own for the data cables, ':''}${made||dmade?'and ':''}${nt} tray and trunking run${nt===1?'':'s'}: tray to each board and along the corridor, trunking to each group of desks, with a drop to the desk. Inside the desks and to the wall outlets the cables are not drawn. Sizes are drawing sizes, not worked out from the cables (rule SVC-D30 is not read).`:'Containment: nothing to add.');
  if(wet)notes.push('The cable riser shares a shaft with water pipes. No approved rule gives a separation between them: ask the engineer whether it needs its own shaft.');
  notes.push(ELEC_ADV);return{cmds,notes:elecSay(notes),left,miss,dtHit,dtIn}}
const ELEC_NODR='No place is clear on every floor for a data riser: draw a telecom riser shaft and run this again.';
/* ---- the data tray: telecommunication and data cables on a tray of their own, never with power ----
   ELE-36: under the power tray where one is over the other, 100 or more below it. ELE-35: clear of the power cables by the figure for their voltage and type, once the user
   has typed them. Until then it is drawn with the drawing gap, and says that no figure was applied */
function elecDataPlan(o){if(o&&o.replace){const old=[];elecEach(f=>{old.push({name:f.name,ids:f.objs.filter(elecDataRun).map(q=>q.id)})});const n=old.reduce((a,f)=>a+f.ids.length,0);if(n)return{cmds:elecCmds(old.map(f=>({name:f.name,cmds:f.ids.length?[{do:'delete',ids:f.ids}]:[]}))),notes:[`Data tray: the ${n} run${n>1?'s':''} drawn before ${n>1?'were':'was'} taken away to lay it out again.`],then:true}}
  const notes=[],b=S.bld,gap=elecTelGap(),net=elecNet('dt');let nt=0,made=null,riser=null,cab='',hubs=0;const first={};const isR=o=>isRiser(o)&&svcSys(o)==='dt';
  const has=elecEach(f=>{const pts=f.objs.filter(elecData),h=f.objs.filter(elecHub);hubs+=h.length;return{lid:f.lid,i:f.i,name:f.name,desk:elecClusters(f.objs).some(C=>pts.some(p=>C.some(q=>svcInItem(q,[p.x,p.y],60)))),hub:h.length}}),need=has.filter(h=>h.desk);
  if(!need.length)return{cmds:[],notes:['Data tray: there are no data outlets at desks yet. Lay out data and security first.',ELEC_ADV]};
  const all=has.filter(h=>h.desk||h.hub);if(all.length>1){const p=elecRiserFor('dt',Math.min(...all.map(h=>h.i)),Math.max(...all.map(h=>h.i)));if(!p)notes.push(ELEC_NODR);else{riser=p.o;if(p.cmd){made=p.o;made.cmd=p.cmd;if(!p.shaft)notes.push('There is no shaft with space for a data riser on every floor, so it stands against a wall: draw a telecom riser shaft for it.')}}}
  const out=elecEach(f=>{const h=has.find(x=>x.lid===f.lid),cmds=[],note=t=>notes.push({f:f.name,t});if(!h||(!h.desk&&!h.hub))return{name:f.name,cmds};if(made)S.objs=f.objs=f.objs.concat(made);
    let start=(riser&&f.objs.find(o=>o.id===riser.id))||f.objs.find(isR)||null;const H=f.objs.filter(elecHub);if(!start)start=H[0]||null;
    if(!start&&h.desk){/* nothing for the tray to start from: a wall cabinet, in a comms, store or electrical room first */const l=aiLib('WMC6045'),p=l&&elecBoardSpot(f.objs,l.w,l.d,false,true);if(p){cmds.push({do:'place',code:'WMC6045',x:p.x,y:p.y,rotation:p.r});start=Object.assign(itemFromLib(l,p.x,p.y,p.r),{id:'elec-cab'});S.objs=f.objs=f.objs.concat(start);cab=p.room}else note('no place for a data cabinet, so the data tray has nothing to start from: place a rack or a cabinet and run this again.')}
    if(!start)return{name:f.name,cmds};
    const mine=o=>elecDataRun(o)||elecHub(o)||isR(o),kin=f.objs.filter(mine),gr=o=>net.root(f.lid,o),r0=gr(start),root=kin.filter(o=>o===start||(r0!=null&&gr(o)===r0)),inR=o=>root.some(q=>q.id===o.id),want=[];
    /* from the riser to the nearest rack or cabinet on the floor; the others are joined inside the room */if(isR(start)&&H.length&&!H.some(inR)){const q=H.slice().sort((x,y)=>Math.hypot(x.x-start.x,x.y-start.y)-Math.hypot(y.x-start.x,y.y-start.y))[0];want.push({to:[[q.x,q.y]],main:true,item:q,name:svcItemName(q)})}
    const pts=f.objs.filter(elecData);elecClusters(f.objs).forEach(C=>{const P1=pts.filter(p=>C.some(o=>svcInItem(o,[p.x,p.y],60)));if(!P1.length||P1.some(p=>r0!=null&&gr(p)===r0))return;want.push({to:P1.map(p=>[p.x,p.y]),name:`the ${C.length>1?C.length+' desks':'desk'} at (${Math.round(C[0].x)},${Math.round(C[0].y)})`})});
    if(!want.length)return{name:f.name,cmds};const{R,c}=elecTries(f,root,want,{fam:'dt'},first);R.cmds.forEach(x=>{x.laid=true;if(R.bend)x.bend=R.bend});nt+=R.cmds.length;
    if(c.length)note(`${c.length} place${c.length>1?'s':''} of the data tray to settle: ${c.slice(0,3).map(x=>x.txt).join('; ')}${c.length>3?' and more':''}.`);if(R.miss.length)note(`no way found for a data run to ${R.miss.slice(0,3).join(', ')}${R.miss.length>3?` and ${R.miss.length-3} more`:''}${R.why?': '+R.why:''}.`);
    return{name:f.name,cmds:cmds.concat(R.cmds)}});
  if(made){const o=out.find(x=>x.name===made.cmd.from)||out[0];o.cmds.unshift(made.cmd)}
  const cmds=elecCmds(out);notes.unshift(cmds.length?`Data tray: ${made?'a data riser from '+made.cmd.from+' to '+made.cmd.to+', and ':''}${nt} run${nt===1?'':'s'} on a tray of ${nt===1?'its':'their'} own to each group of desks, apart from the power cables and never over them (ELE-36)${cab?`, from a data cabinet in "${cab}"`:''}. Sizes are drawing sizes, not worked out from the cables.`:'Data tray: nothing to add.');
  if(cmds.length)notes.push(gap.mm?`Kept ${gap.mm} mm from the power cables where there was a way, for the voltage and type you typed (ELE-35).`:`No gap from ELE-35 was applied: ${elecTelWhy(gap.why)}. ${gap.why==='at400'?'':'Set it in Layout settings and use Redo tray. '}Drawn at least ${ELEC_DRAW.g} mm clear where there was a way, a drawing gap and not a rule.`);
  if(cmds.length&&!hubs&&!cab)notes.push('No rack or data cabinet is drawn, so the data riser has nothing at its foot: place one and run this again.');
  notes.push(ELEC_ADV);return{cmds,notes:elecSay(notes)}}
/* power and data cables on the floor in S.objs: what the two rules say about each pair, clear face to clear face.
   list: [{a, b, d, kind:'gap'|'above'|'stack', x, y, txt}]   near: the closest pair, or null. Pairs that run into each other are the clash check's, not said again here.
   A stack is two trays along each other with one over the other on the plan. Where they only cross, ELE-36 is not asked, ELE-35 is */
function elecTelFloor(){const gap=elecTelGap(),mx=Math.max(ELEC_STACK,gap.mm||0),A=[],B=[];svcCcSolids().out.forEach(s=>{if(s.k!=='run'&&s.k!=='set'&&s.k!=='riser')return;const f=svcFam(s.sys),L=f==='ct'?A:f==='dt'?B:null;if(L)(s.parts||[s]).forEach(p=>{const q=p===s?s:Object.assign({},s,p,{parts:null});if(!q.bb)q.bb=svcCcBB(q.P);L.push(q)})});if(!A.length||!B.length)return{list:[],near:null};
  const hard=new Set(svcClashFloor().map(c=>[c.a,c.b].sort().join('|'))),best=new Map();let near=null;const mid=(p,q,r,s)=>(Math.max(p,r)+Math.min(q,s))/2,dir=s=>{const p=s.ends[0],q=s.ends[1],L=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return[(q[0]-p[0])/L,(q[1]-p[1])/L]};
  B.forEach(t=>A.forEach(p=>{const dz=Math.max(0,p.z0-t.z1,t.z0-p.z1),dx=Math.max(0,p.bb.x0-t.bb.x1,t.bb.x0-p.bb.x1),dy=Math.max(0,p.bb.y0-t.bb.y1,t.bb.y0-p.bb.y1),low=Math.hypot(dx,dy,dz);const far=low>=mx&&near&&low>=near.d;if(far&&(dx||dy))return;const key=[p.id,t.id].sort().join('|');if(hard.has(key))return;
    const put=(k,d,txt)=>{const id=key+k,o=best.get(id);if(!o||d<o.d)best.set(id,{a:p.id,b:t.id,pr:p.k==='riser',tr:t.k==='riser',kind:k,d,x:mid(p.bb.x0,p.bb.x1,t.bb.x0,t.bb.x1),y:mid(p.bb.y0,p.bb.y1,t.bb.y0,t.bb.y1),txt})},nm=SVC_SYS[p.sys].n.toLowerCase();
    if(!dx&&!dy&&p.k==='run'&&t.k==='run'&&p.sys==='ct'&&dz>0){const u=dir(p),v=dir(t);if(Math.abs(u[0]*v[1]-u[1]*v[0])<0.26&&svcCcDepth(p.P,t.P)>1){if(t.z0>=p.z1)put('above',dz,'the data cable tray is over the power cable tray');else if(dz<ELEC_STACK-SVC_CLASH_TOL)put('stack',dz,`the data cable tray is ${fmt(Math.round(dz))} mm under the power cable tray`)}}
    const d=Math.max(0,Math.hypot(svcCcDist(t.C,p.C),dz));if(!near||d<near.d)near={a:p.id,b:t.id,d,x:mid(p.bb.x0,p.bb.x1,t.bb.x0,t.bb.x1),y:mid(p.bb.y0,p.bb.y1,t.bb.y0,t.bb.y1)};if(gap.mm&&d<gap.mm-SVC_CLASH_TOL)put('gap',d,`the data cable tray is ${fmt(Math.round(d))} mm from the ${nm}`)}));
  return{list:[...best.values()],near}}
/* the objects a list of commands would leave, floor by floor, for planning on before they are run: {gone, add} for elecEach */
function elecSim(cmds){const nm=levelNames(S.bld),by=new Map(S.bld.levels.map(l=>[nm[l.id],l.id])),gone=new Set(),raw=new Map();let on=bldLevel(S).id;cmds.forEach(c=>{if(c.do==='go_floor'){on=by.get(c.floor)||on;return}if(c.do==='delete'){(c.ids||[]).forEach(i=>gone.add(i));return}if(!raw.has(on))raw.set(on,[]);const L=raw.get(on);if(c.do==='place'){const l=aiLib(c.code);if(l)L.push(itemFromLib(l,c.x,c.y,c.rotation||0))}else if(c.do==='service')L.push(...elecDraft([c],c.bend))});
  const g0=elecGone,a0=elecAdd;elecGone=gone;elecAdd=raw;try{elecEach(f=>(raw.get(f.lid)||[]).forEach(o=>{if(!o._dn)return;o._dn.forEach(e=>{const x=svcDropEnd(o,e);if(x&&x.state==='plan')o.dn=[...new Set(svcDn(o).concat(e))].sort()});delete o._dn}))}finally{elecGone=g0;elecAdd=a0}return{gone,add:raw}}
/* the detailed design's tray step: the power tray looked at again, then the data tray round it and to the data outlets, which the step beside this one places */
function elecTrayPlan(){const A=breathPart('refit',elecRefitPlan),V=elecSim(A.cmds.concat(breathPart('elv',elecElvPlan).cmds));let D;elecGone=V.gone;elecAdd=V.add;try{D=elecDataPlan()}finally{elecGone=null;elecAdd=null}return{cmds:A.cmds.concat(D.cmds),notes:A.notes.filter(t=>t!==ELEC_ADV).concat(D.notes)}}
/* ---- step 3: lighting ---- */
/* which light a room takes, unless the user chose one: a downlight in small and service rooms, a linear light hung in an open ceiling, else a panel */
function elecFitting(r,cfg){if(cfg.fit)return cfg.fit;const k=elecRoomKind(r);if(k==='wet'||k==='corr'||k==='stair'||k==='shaft')return'DL150';return roomCeil(r).kind==='open'?'LL1200':'LP6060'}
/* how many rows and columns: from the spacing, or from the lighting level when the user typed the level, the light's lumens and the share that arrives */
function elecLightGrid(r,cfg){const b=bboxPts(r.pts),w=b.x1-b.x0,h=b.y1-b.y0;let nx=Math.max(1,Math.round(w/cfg.lx)),ny=Math.max(1,Math.round(h/cfg.lx)),by='spacing',need=0;
  if(cfg.lux>0&&cfg.lm>0&&cfg.uf>0){need=Math.ceil(cfg.lux*elecAreaOf(r)/(cfg.lm*cfg.uf)-1e-9);const fill=elecAreaOf(r)*1e6/(w*h),q=Math.min(2500,need/Math.max(0.2,fill));nx=Math.max(1,Math.round(Math.sqrt(q*w/h)));ny=Math.max(1,Math.ceil(q/nx-1e-9));by='lux'}
  return{b,w,h,nx,ny,by,need}}
/* everything on the ceiling, or that comes down through it, that a light keeps off: outlines */
function elecCeilObst(objs){const out=[];objs.forEach(o=>{if(o.t==='item'&&(isCeil(o)||(isDev(o)&&!isDevFloor(o))||isCol(o)||(isCore(o)&&o.shape!=='shaft')||isRiser(o)))out.push(svcCcItemPoly(o));else if(svcPiece(o))svcDn(o).forEach(e=>{const p=svcEndPt(o,e),k=Math.max(60,(+o.w||150)/2);out.push(rectP(p[0]-k,p[1]-k,p[0]+k,p[1]+k))})});const L=out.map(Q=>({Q,bb:bboxPts(Q)}));/* a beam that comes below the ceiling; in an open ceiling the lights hang under the beams instead (elecHang) */const sof=svcSoffit();objs.forEach(o=>{if(isBeam(o)&&beamBot(o,sof)<svcCeil()){const Q=svcCcItemPoly(o);L.push({Q,bb:bboxPts(Q),beam:1})}});return L}
/* the free place nearest to (x, y) for a light w by d turned r, no further than sx, sy from it, wholly in the room: [x, y] or null */
function elecFree(r,x,y,w,d,rot,obs,sx,sy){if(roomCeil(r).kind==='open')obs=obs.filter(o=>!o.beam);const g=30,hw=(rot%180?d:w)/2,hd=(rot%180?w:d)/2,ok=(x,y)=>{const Q=rectP(x-hw-g,y-hd-g,x+hw+g,y+hd+g),bb=bboxPts(Q);return Q.every(p=>pointInPoly(p[0],p[1],r.pts))&&!obs.some(o=>boxHit(bb,o.bb)&&svcCcDepth(Q,o.Q)>1)};if(ok(x,y))return[x,y];
  const c=[];for(let i=-Math.floor(sx/100);i<=sx/100;i++)for(let j=-Math.floor(sy/100);j<=sy/100;j++)if(i||j)c.push([Math.hypot(i,j)*100+(i&&j?60:0),x+i*100,y+j*100]);c.sort((a,b)=>a[0]-b[0]);const q=c.find(q=>ok(q[1],q[2]));return q?[q[1],q[2]]:null}
/* places along a room of any shape (a corridor that turns has no middle to aim at): the centres of a coarse grid that lie inside, the pair furthest apart first, then the rest */
function elecSpread(r){const b=bboxPts(r.pts),st=Math.max(600,Math.min(1500,Math.max(b.x1-b.x0,b.y1-b.y0)/12)),P=[];for(let x=b.x0+st/2;x<b.x1;x+=st)for(let y=b.y0+st/2;y<b.y1;y+=st)if(pointInPoly(x,y,r.pts))P.push([x,y]);
  let m=null,d=-1;for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const q=Math.hypot(P[i][0]-P[j][0],P[i][1]-P[j][1]);if(q>d){d=q;m=[P[i],P[j]]}}return m?m.concat(P.filter(p=>p!==m[0]&&p!==m[1])):P}
/* how far lights hang in a room that is open to the soffit: under its lowest service or beam, never with their underside below ARC-51's 2,000 */
function elecHang(r,h){if(roomCeil(r).kind!=='open')return 0;const sof=svcSoffit(),L=fcRoomSvc(r).map(x=>({bot:x.bot})),bb=bboxPts(r.pts);S.objs.forEach(o=>{if(isBeam(o)&&boxHit(bb,bboxPts(svcCcItemPoly(o)))){const[a,b]=beamLine(o);for(let k=0;k<=20;k++)if(pointInPoly(a[0]+(b[0]-a[0])*k/20,a[1]+(b[1]-a[1])*k/20,r.pts)){L.push({bot:beamBot(o,sof)});break}}});if(!L.length)return 0;return Math.max(0,Math.min(Math.round((sof-Math.min(...L.map(x=>x.bot))+50)/10)*10,sof-SVC_HEAD.min-h))}
/* where a light hung dr below the soffit in room r would be at the level of a run: the light cannot go lower (headroom), so it keeps out of the way of the run in plan instead */
function elecHangObs(r,h,dr){if(roomCeil(r).kind!=='open')return[];const t=svcSoffit()-dr,b=t-Math.max(10,+h||0),bb=bboxPts(r.pts),out=[];svcCcSolids().out.forEach(s=>{if((s.k==='run'||s.k==='set')&&s.z0<t+5&&s.z1>b-5&&boxHit(bb,s.bb))out.push({Q:s.P,bb:s.bb})});return out}
/* rooms people walk through to get out: corridors, lobbies and stairs */
const elecEscape=k=>k==='corr'||k==='lobby'||k==='stair';
/* lights, exit signs and emergency lights that stand on something newly put on the ceiling move to the nearest free place in their room: how many moved */
function elecAside(L){let n=0;const was=S.bld.active;try{L.forEach(l=>{dsGo(l);const R=elecRooms(S.objs);S.objs.filter(o=>o.t==='item'&&(elecIsLight(o)||o.code==='EML'||o.code==='EXIT')).forEach(o=>{const obs=elecCeilObst(S.objs.filter(q=>q!==o)),Q=svcCcItemPoly(o),bb=bboxPts(Q);if(!obs.some(q=>boxHit(bb,q.bb)&&svcCcDepth(Q,q.Q)>1))return;const r=R.filter(q=>pointInPoly(o.x,o.y,q.pts)).sort((a,b)=>elecAreaOf(a)-elecAreaOf(b))[0],p=r&&elecFree(r,o.x,o.y,o.w,o.d,(o.r||0)%180,obs,1500,1500);if(p){o.x=Math.round(p[0]);o.y=Math.round(p[1]);n++}})})}finally{dsGo(S.bld.levels.find(l=>l.id===was)||S.bld.levels[0])}return n}
function elecLightingPlan(){const cfg=elecCfg(),notes=[];let n=0,rooms=0,em=0,ex=0,byLux=0,off=0,short=0;
  /* a floor is one part (480-interview-g-breathe.js); the counts so far go with it */
  const out=elecEach(f=>breathPart('light '+f.lid,()=>{const cmds=[],obs=elecCeilObst(f.objs),R=elecRooms(f.objs),put=(code,x,y,rot,drop,w,d)=>{const c={do:'place',code,x:Math.round(x),y:Math.round(y)};if(rot)c.rotation=rot;if(drop>0)c.drop=drop;cmds.push(c);const hw=(rot%180?d:w)/2,hd=(rot%180?w:d)/2,Q=rectP(x-hw,y-hd,x+hw,y+hd);obs.push({Q,bb:bboxPts(Q)})};
    const inner=(r,x,y)=>!R.some(q=>q!==r&&elecAreaOf(q)<elecAreaOf(r)&&pointInPoly(x,y,q.pts));
    /* exit signs first: over each exit door, on the side people come from */
    const X=aiLib('EXIT');if(X)f.objs.filter(o=>o.exit&&isOpening(o)).forEach(o=>{if(f.objs.some(q=>q.code==='EXIT'&&Math.hypot(q.x-o.x,q.y-o.y)<1500))return;const s=elecDoorSides(o,R),side=s.a||s.b;if(!side)return;const r=side.room,rot=Math.round((o.r||0)%180/90)*90%180;const xd=elecHang(r,X.h),p=elecFree(r,o.x+side.n[0]*350,o.y+side.n[1]*350,X.w,X.d,rot,obs.concat(elecHangObs(r,X.h,xd)),600,600);if(p){put('EXIT',p[0],p[1],rot,xd,X.w,X.d);ex++}});
    R.forEach(r=>{const k=elecRoomKind(r);if(k==='shaft')return;const has=f.objs.filter(o=>o.t==='item'&&pointInPoly(o.x,o.y,r.pts)&&inner(r,o.x,o.y));
      /* two emergency lights at least on an escape route, so that one failing does not leave it dark (ELE-30) */
      const E=aiLib('EML');if(E&&elecEscape(k)&&elecAreaOf(r)>=2){const ed=elecHang(r,E.h),eo=elecHangObs(r,E.h,ed),ob=()=>obs.concat(eo);let need=2-has.filter(o=>o.code==='EML').length;const G=bboxPts(r.pts),lg=G.x1-G.x0>=G.y1-G.y0;/* a second round for a stair, whose landing has to take both: they came one at a time, on two runs of the step */for(const t of[0.25,0.75,0.25,0.75]){if(need<=0)break;const p=elecFree(r,G.x0+(G.x1-G.x0)*(lg?t:0.5),G.y0+(G.y1-G.y0)*(lg?0.5:t),E.w,E.d,0,ob(),1500,1500);if(p&&inner(r,p[0],p[1])){put('EML',p[0],p[1],0,ed,E.w,E.d);em++;need--}}
        /* a corridor that turns: its middle line may lie outside it */if(need>0){const mine=()=>cmds.filter(c=>c.code==='EML'&&pointInPoly(c.x,c.y,r.pts)).concat(has.filter(o=>o.code==='EML'));for(const q of elecSpread(r)){if(need<=0)break;const p=elecFree(r,q[0],q[1],E.w,E.d,0,ob(),600,600);if(p&&inner(r,p[0],p[1])&&!mine().some(o=>Math.hypot(o.x-p[0],o.y-p[1])<2000)){put('EML',p[0],p[1],0,ed,E.w,E.d);em++;need--}}}}
      if(has.some(elecIsLight))return;const l=aiLib(elecFitting(r,cfg));if(!l)return;const G=elecLightGrid(r,cfg),rot=l.shape==='linear'&&G.h>G.w?90:0,sx=G.w/G.nx,sy=G.h/G.ny,dr=elecHang(r,l.h),ho=elecHangObs(r,l.h,dr);let got=0,want=0;
      for(let j=0;j<G.ny;j++)for(let i=0;i<G.nx;i++){const x=G.b.x0+(i+0.5)*sx,y=G.b.y0+(j+0.5)*sy;if(!pointInPoly(x,y,r.pts)||!inner(r,x,y))continue;want++;const p=elecFree(r,x,y,l.w,l.d,rot,obs.concat(ho),Math.max(0,sx/2-100),Math.max(0,sy/2-100));if(!p)continue;if(p[0]!==x||p[1]!==y)off++;put(l.code,p[0],p[1],rot,dr,l.w,l.d);got++}
      if(!want||!got){/* a shape the grid misses, or a room too tight for it: one light where there is space */const c=G.b,p=elecFree(r,(c.x0+c.x1)/2,(c.y0+c.y1)/2,l.w,l.d,rot,obs.concat(ho),G.w/2,G.h/2);if(p&&inner(r,p[0],p[1])){put(l.code,p[0],p[1],rot,dr,l.w,l.d);got++;want=Math.max(1,want)}}
      if(got<want)short+=want-got;if(G.by==='lux'){byLux++;if(got<G.need)notes.push({f:f.name,t:`"${r.name}" has ${got} lights of the ${G.need} its lighting level needs: there is no space for the rest.`})}n+=got;if(got)rooms++;else notes.push({f:f.name,t:`no space for a light in "${r.name}".`})});
    return{name:f.name,cmds}},()=>[notes,n,rooms,em,ex,byLux,off,short],k=>{notes.splice(0,notes.length,...k[0]);[,n,rooms,em,ex,byLux,off,short]=k}));
  const cmds=elecCmds(out);
  notes.unshift(cmds.length?`Lighting: ${n} lights in ${rooms} room${rooms===1?'':'s'}${byLux?`, counted from the ${fmt(cfg.lux)} lux, ${fmt(cfg.lm)} lumens and ${cfg.uf} share you typed`:`, about every ${fmt(cfg.lx)} mm (a starting value, not a rule; the lighting level is not checked)`}${off?`; ${off} moved off a diffuser, a sprinkler head or something else on the ceiling`:''}${short&&!byLux?`; ${short} left out for want of space`:''}.${ex?` ${ex} exit sign${ex>1?'s':''} at exit doors (ELE-09).`:''}${em?` ${em} emergency light${em>1?'s':''}, two in each corridor, lobby and stair, so that one failing does not leave it dark (ELE-30); their spacing and level (0.5 lux, ELE-10) are for the engineer.`:''}`:'Lighting: nothing to add.');
  if(!byLux&&n)notes.push('Lighting levels: rule ELE-12 (SS 531) has not been read, so no level is applied. Type the level, the lumens and the share in the Services tool to count lights by it.');
  notes.push(ELEC_ADV);return{cmds,notes:elecSay(notes)}}
/* ---- step 4: data and security ---- */
/* the two sides of a door: a is the side it opens to (its front), b behind it: {room, n} with n pointing to that side, or null where there is no room */
function elecDoorSides(o,R){const g=(o.r||0)*Math.PI/180,n=[-Math.sin(g),Math.cos(g)],at=s=>{const p=[o.x+n[0]*s*500,o.y+n[1]*s*500],L=R.filter(r=>pointInPoly(p[0],p[1],r.pts)).sort((x,y)=>elecAreaOf(x)-elecAreaOf(y));return L.length?{room:L[0],n:[n[0]*s,n[1]*s]}:null};return{a:at(1),b:at(-1),n}}
/* the doors that lead outside, and the doors marked as an exit: [{o, ext, exit, s}] */
function elecEntrances(f){const R=elecRooms(f.objs),b=S.bld,g=f.i===groundI(b);return f.objs.filter(o=>isOpening(o)&&!isWin(o)).map(o=>{const s=elecDoorSides(o,R);return{o,s,exit:!!o.exit,ext:g&&(!!s.a!==!!s.b)}}).filter(e=>e.ext||e.exit)}
/* does a camera on this floor see a point */
function elecSeen(objs,p){return objs.filter(isCCTV).some(o=>{if(Math.hypot(o.x-p[0],o.y-p[1])<300)return true;return pointInPoly(p[0],p[1],cctvPoly(o))})}
/* where people stand at a door, on one side of it */
const elecStand=(o,n)=>[o.x+n[0]*900,o.y+n[1]*900];
const ELEC_ZRANK={white:0,green:1,red:2,black:3};
/* the doors between rooms of different security zones: [{o, low}] with the side of the lower zone */
function elecZoneDoors(objs){const R=elecRooms(objs),out=[];objs.filter(o=>isOpening(o)&&!isWin(o)).forEach(o=>{const s=elecDoorSides(o,R);if(!s.a||!s.b)return;const a=ELEC_ZRANK[s.a.room.zone],b=ELEC_ZRANK[s.b.room.zone];if(a==null||b==null||a===b)return;out.push({o,low:a<b?s.a:s.b,high:a<b?s.b:s.a})});return out}
const elecNearCode=(objs,code,o,d)=>objs.some(q=>q.code===code&&Math.hypot(q.x-o.x,q.y-o.y)<=o.w/2+d);
/* a place beside a door for a wall device, on the side n: just off the wall's face */
const elecBeside=(o,n,off)=>{const u=[-n[1],n[0]];return[Math.round(o.x+u[0]*(o.w/2+off)+n[0]*140),Math.round(o.y+u[1]*(o.w/2+off)+n[1]*140)]};
function elecElvPlan(){const cfg=elecCfg(),notes=[];let nd=0,nw=0,nc=0,nr=0,nz=0,nk=0,ent=0,noz=0;
  const out=elecEach(f=>{const cmds=[],R=elecRooms(f.objs),virt=f.objs.slice(),put=(code,x,y,rot,extra)=>{cmds.push(Object.assign({do:'place',code,x:Math.round(x),y:Math.round(y)},rot!=null?{rotation:rot}:null,extra));const l=aiLib(code);if(l)virt.push(itemFromLib(l,x,y,rot||0))};if(!R.length)return{name:f.name,cmds};
    const d=elecDeskCmds(f.objs,cfg.wd,elecData,'DTD',1);nd+=d.length;const air=[],mv=elecDeskClear(f,d,elecData,false,air);if(air.length){cmds.push(...air);notes.push({f:f.name,t:`${air.length} supply diffuser${air.length>1?'s':''} moved aside with ${air.length>1?'their':'its'} duct, so that a data tray can come down to the desks below.`})}if(mv)notes.push({f:f.name,t:`${mv} data outlet${mv>1?'s':''} moved along the desk to where a tray can come down: something is over the usual place.`});cmds.push(...d);
    const ops=elecOpens(f.objs,300);R.forEach(r=>f.objs.filter(o=>o.t==='item'&&ELEC_NET.test(o.code)&&pointInPoly(o.x,o.y,r.pts)).forEach(o=>{if(virt.some(q=>elecData(q)&&Math.hypot(q.x-o.x,q.y-o.y)<Math.max(o.w,o.d)/2+900))return;const p=elecNearWall(r,o,ops,300,200,900);if(p){put('DTO',p.x,p.y);nw++}}));
    /* cameras are looked at with the ones already chosen in place */
    const seen=p=>{const k=S.objs;S.objs=virt;try{return elecSeen(virt,p)}finally{S.objs=k}},obs=elecCeilObst(f.objs),CD=aiLib('CCTV-D'),CB=aiLib('CCTV-B');
    const dome=(r,x,y,tx,ty)=>{const p=elecFree(r,x,y,CD.w,CD.d,0,obs,1500,1500);if(!p)return false;put('CCTV-D',p[0],p[1],((Math.round(Math.atan2(ty-p[1],tx-p[0])*180/Math.PI-90)%360)+360)%360,(h=>h>0?{drop:h}:null)(elecHang(r,CD.h)));nc++;return true};
    const E=elecEntrances(f);ent+=E.length;E.forEach(({o,s,exit})=>{[s.a||{n:s.n},s.b||{n:[-s.n[0],-s.n[1]]}].forEach(q=>{const p=elecStand(o,q.n);if(q.room){/* inside: over the way in, looking back at the door */if(!CD||seen(p))return;const B=bboxPts(q.room.pts),dep=Math.abs(q.n[0])>0.5?B.x1-B.x0:B.y1-B.y0,t=Math.max(600,Math.min(3500,dep-500));/* nearer the door where the room turns or is narrower there than its outline */if(![t,2500,1500,900].some(d=>d<=t&&dome(q.room,o.x+q.n[0]*d,o.y+q.n[1]*d,o.x,o.y)))notes.push({f:f.name,t:`no space for a camera at the door at (${Math.round(o.x)},${Math.round(o.y)}).`})}
        else if(exit&&CB&&f.i===groundI(S.bld)&&!seen(p)){/* outside an emergency exit: over the door, looking out */put('CCTV-B',o.x+q.n[0]*250,o.y+q.n[1]*250,((Math.round(Math.atan2(q.n[1],q.n[0])*180/Math.PI-90)%360)+360)%360);nc++}});
      const inn=s.a||s.b;if(!inn)return;if(exit&&!elecNearCode(virt,'DCT',o,300)){const u=[-inn.n[1],inn.n[0]];put('DCT',o.x+u[0]*(o.w/2-100)+inn.n[0]*140,o.y+u[1]*(o.w/2-100)+inn.n[1]*140);nk++}
      if((!s.a||!s.b)&&!elecNearCode(virt,'ACR',o,500)){const n=s.a?[-s.n[0],-s.n[1]]:s.n,p=elecBeside(o,n,250);put('ACR',p[0],p[1]);nr++}});
    elecZoneDoors(f.objs).forEach(z=>{if(elecNearCode(virt,'ACR',z.o,500))return;const p=elecBeside(z.o,z.low.n,250);put('ACR',p[0],p[1]);nz++});noz+=R.filter(r=>!r.zone&&elecRoomKind(r)!=='shaft').length;
    /* lobbies */if(CD)R.filter(r=>elecRoomKind(r)==='lobby').forEach(r=>{const B=bboxPts(r.pts),c=[(B.x0+B.x1)/2,(B.y0+B.y1)/2];if(!pointInPoly(c[0],c[1],r.pts)||virt.some(o=>isCCTV(o)&&pointInPoly(o.x,o.y,r.pts)))return;dome(r,B.x0+600,B.y0+600,c[0],c[1])});
    return{name:f.name,cmds}});
  const cmds=elecCmds(out);
  notes.unshift(cmds.length?`Data and security: ${nd} data outlet${nd===1?'':'s'} at desks (${cfg.wd} for each seat, a starting value, not a rule) and ${nw} by equipment; ${nc} camera${nc===1?'':'s'} at entrances, exits and lobbies (SEC-11, SEC-13); ${nk} door contact${nk===1?'':'s'} on emergency exits (SEC-11); ${nr} card reader${nr===1?'':'s'} at doors to the outside (the usual place, not a rule) and ${nz} at doors between security zones (SEC-06).`:'Data and security: nothing to add.');
  if(!ent)notes.push('No door to the outside and no exit was found. Draw the entrance door, or mark a door as Final exit, and run this again for its camera, card reader and door contact.');
  if(noz)notes.push(`${noz} room${noz>1?'s have':' has'} no security zone, so card readers between zones are placed only where both rooms have one (Checks, Security zones).`);
  notes.push(ELEC_ADV);return{cmds,notes:elecSay(notes)}}
/* ---- the steps ---- */
DESIGN_STEPS.push(
  {id:'elec.power',disc:'elec',stage:1,label:'Outlets, distribution boards and the main switchboard',needs:[],plan:()=>elecPowerPlan()},
  {id:'elec.containment',disc:'elec',stage:1,label:'Cable riser, tray and trunking, and the data riser',needs:['elec.power'],plan:()=>elecContainmentPlan()},
  {id:'elec.elv',disc:'elec',stage:2,label:'Data outlets, cameras, card readers and door contacts',/* with elec.tray, so that the two are one request to the electrical agent; before it, as the data tray ends at these outlets */needs:['elec.power','elec.containment','mech.ducts','mech.exhaust','plumb.water','plumb.drainage','fire.sprinklers'],plan:()=>elecElvPlan()},
  {id:'elec.tray',disc:'elec',stage:2,label:'Cable tray, laid again where ducts and pipes now cross it, and the data tray',needs:['elec.containment','mech.ducts','mech.exhaust','plumb.water','plumb.drainage','fire.sprinklers','plumb.plantpipe','fire.plantpipe'],plan:()=>elecTrayPlan()},
  {id:'elec.lighting',disc:'elec',stage:2,label:'Lights, exit signs and emergency lights',/* last on the ceiling: lights move aside for heads and diffusers, not the other way round */needs:['elec.containment','elec.tray','elec.elv','mech.ducts','mech.exhaust','plumb.water','plumb.drainage','fire.sprinklers'],plan:()=>elecLightingPlan()});
const ELEC_STEP={elec_power:elecPowerPlan,elec_containment:elecContainmentPlan,elec_elv:elecElvPlan,elec_data:elecDataPlan,elec_lighting:elecLightingPlan};
/* run one step, or all five, on the plan: each is planned on what the one before left. No undo step here. {n, err, notes} */
function elecRun(which,opt){const L=which==='elec_all'?Object.keys(ELEC_STEP):[which],R={n:0,err:[],notes:[]},rs=RS;
  const one=(k,o)=>{const p=ELEC_STEP[k](o);p.notes.forEach(t=>{if(t!==ELEC_ADV)R.notes.push(t)});for(let i=0;i<p.cmds.length;i+=3000){const part=p.cmds.slice(i,i+3000),r=aiRun(part);R.n+=part.filter(c=>c.do!=='go_floor').length-r.err.length;R.err.push(...r.err)}return p};L.forEach(k=>{const p=one(k,opt);if(p.then)one(k);/* the data tray went with it: laid out again too, round the new power tray */if(p.data)one('elec_data')});RS=rs;R.notes.push(ELEC_ADV);return R}
/* {"do":"elec_power",["per_desk":n],["wall_spacing":mm]}  {"do":"elec_containment",["replace":true]}  {"do":"elec_lighting",["spacing":mm],["code":"LP6060"]}  {"do":"elec_elv",["per_desk":n]}  {"do":"elec_data",["replace":true]}
   {"do":"elec_all"}. Loads, a lighting level and the power cables' voltage and type are only the user's to type, so a command cannot set them. The log line, or null when d is not one of them */
/* where a board under a drain can go on its own floor (the open one, or the one elecEach has in hand): against a wall with no drain over it, or null. A locked one stays */
function elecBoardAway(o){return o.locked?null:elecBoardSpot(S.objs.filter(q=>q!==o),o.w,o.d,o.code==='SWB')}
/* {"do":"elec_board","id":"..."}: the review's own fix for a drain over a board that found no way round it (SVC-D21). The board keeps its name and its loads; the
   tray the app laid on this floor is laid again from its new place, and tray drawn or changed by hand is left as it is */
function elecBoardCmd(c,info){const o=byId(c.id);if(!elecBoard(o))throw new Error('id must be a switchboard or a distribution board on the open floor');if(o.locked)throw new Error('the board is locked');const p=elecBoardAway(o);if(!p)throw new Error('no other wall on this floor has clear space for it: move the pipe, or the toilets above');
  const q=elecWallPt(p.W,p.d),was=new Set(S.objs.map(x=>x.id)),sw=o.code==='SWB',r=aiRun([Object.assign({do:'place',code:o.code},sw?{x:p.x,y:p.y,rotation:p.r}:{x:q[0],y:q[1]})]),n=S.objs.find(x=>!was.has(x.id)&&x.code===o.code);if(!n)throw new Error(r.err[0]||'the board could not be placed');
  const old=S.objs.filter(elecCable),own=old.every(x=>!x.locked&&x.laid===elecLaid(x)),b=byId(o.id);Object.assign(b,{x:n.x,y:n.y,r:n.r});S.objs=S.objs.filter(x=>x.id!==n.id&&!(own&&elecCable(x)));svcClashDirty=clashDirty=true;const R=own?elecRun('elec_containment',{}):null;
  info.push(`${svcItemName(b)} moved to "${p.room}", clear of the drain (SVC-D21). ${own?'Its cable tray was laid again.':'The cable tray on this floor was drawn or changed by hand, so it stays: join it to the board again.'}${R&&R.err.length?` ${R.err.length} could not be drawn: ${R.err.slice(0,3).join('; ')}`:''}`);return'electrical: board moved'}
function elecAiCmd(d,c,info){if(d==='elec_board')return elecBoardCmd(c,info);if(!ELEC_STEP[d]&&d!=='elec_all')return null;if(roofMode)throw new Error(d+' works on the floors, not on the roof');const set={},take=(f,k)=>{if(c[f]==null)return;const v=aiNum(c[f],NaN),q=ELEC_LIM[k];if(!(v>=q[0]&&v<=q[1]))throw new Error(`${f} must be ${q[0]} to ${q[1]}`);set[k]=Math.round(v)};
  if(d==='elec_power'){take('per_desk','wp');take('wall_spacing','wall')}if(d==='elec_elv')take('per_desk','wd');if(d==='elec_lighting'){take('spacing','lx');if(c.code!=null){if(!ELEC_LIGHTS.test(String(c.code)))throw new Error('code must be LP6060, LL1200, DL150 or PD400');set.fit=String(c.code)}}
  if(Object.keys(set).length){const v=elecClean(Object.assign({},S.elec,set));if(v)S.elec=v;else delete S.elec}
  const R=elecRun(d,{replace:c.replace===true});info.push(R.notes.join(' ')+(R.err.length?` ${R.err.length} could not be drawn: ${R.err.slice(0,3).join('; ')}`:''));return`${d.replace('elec_','electrical: ')}, ${R.n} added`}
