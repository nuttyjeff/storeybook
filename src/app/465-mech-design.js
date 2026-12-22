/* ================= services: air, exhaust, water, drainage and sprinklers laid out through the building ================= */
/* Workstream mech, 22 Dec 2026 (backlog G3; owner: "build the services like the real thing"). designServices(opts) reads the plan (rooms by their names,
   fittings, shafts, plant) and draws whole systems on every floor with the same typed runs, risers, devices and drops a person draws by hand
   (448 to 459), using the router in 464. It is the AI command design_services, five DESIGN_STEPS, and the buttons in the Services tool's Details.
     air         an air handling unit on each floor (the one there, or one placed in the plant room), a supply duct main and branches to a diffuser in every
                 occupied room and lobby, a return duct to a grille outside the plant room, chilled water from a riser
     exhaust     a grille in every toilet and pantry, ducts to a riser, an outlet on the roof
     water       a riser, and a pipe that drops to every sanitary fitting
     drainage    a stack by the toilets; the fittings of a floor drain through the slab to pipes on the floor below, falling to the stack
     sprinklers  a riser, a main and branches to a grid of heads in every room but stairs, lifts, shafts and electrical rooms (named in the report)
   LEVELS. Each system keeps to its own zone under the slab soffit (DS_LV), so systems pass over and under each other without touching. What still
   crosses inside one zone is offset by svcOffsetDo (455); what that cannot solve is reported and stays in Checks.
   RULES USED (docs/rules, in use): SVC-D18 pipe and stack minimum sizes and the fall; SVC-D21 drains kept out of electrical, tank and food rooms;
   SVC-D16 ducts kept out of smoke-free and fire lift lobbies; ARC-51 headroom; and in the notes SVC-D14, D17, D19, D20, D23, MEC-04, MEC-06, MEC-50, SVC-D01.
   NO RULE GIVES head spacing, diffuser spacing, air flow or duct speed (docs/proposals/mech.md), so those are settings the user types (DS_SET): the two
   spacings have a starting value that is not a rule; the flows and the speed are empty, and ducts keep their drawing size until they are typed.
   Everything here is advisory and needs a qualified person's check. */
/* the top of each system below the slab soffit, mm: the app's own zones, not a coordination standard. Ducts 30 to 330; sprinklers 380 to 480; water 425 to
   475 (under the 40 mm sprinkler branches); drains from 490 down. Cable tray and trunking start at 530 (448-services.js) */
const DS_LV={sa:30,ra:30,ea:30,chw:380,spm:380,spb:380,dw:425,dr:490};
/* BEAMS (22 Dec 2026). On a floor with beams each system is tried at more than one height, dsShift mm lower than DS_LV: where it is (up between the beams,
   passing under one it must cross with a dip), just under the beams, and the whole stack under them (dsLay). The tidiest wins. No beams: one try, as before */
var dsShift=0,dsBeamDips=0,dsMoveRisers=false,dsJog=false,dsNoRoom=new Map();
const dsLv=k=>DS_LV[k]+dsShift;
/* the user's settings and their starting values. None is a rule */
const DS_SET={head:{n:'Sprinkler heads up to (mm apart)',v:3000,min:500,max:10000},diff:{n:'Diffusers up to (mm apart)',v:6000,min:1000,max:30000},branch:{n:'Branch duct width (mm)',v:250,min:50,max:3000},
  lps:{n:'Supply air (L/s for each m²)',v:null,min:0.1,max:200},ach:{n:'Toilet exhaust (air changes an hour)',v:null,min:0.1,max:200},vel:{n:'Air speed in ducts (m/s)',v:null,min:0.5,max:30}};
const DS_ADV='Advisory layout from the plan alone: a qualified person must check it.';
const DS_SYS={air:{n:'Air-conditioning ducts',sys:['sa','ra','chw'],dev:/^d(df|rg)$/},exhaust:{n:'Exhaust ducts',sys:['ea'],dev:/^deg$/},water:{n:'Water pipes',sys:['dw'],dev:/^$/},
  drainage:{n:'Drainage pipes',sys:['dr'],dev:/^dco$/},sprinklers:{n:'Sprinklers',sys:['spm','spb'],dev:/^dsp$/}};
const DS_ORDER=['air','exhaust','water','drainage','sprinklers'];
var dsOver=null,dsLast='';
function dsVal(k){const D=DS_SET[k],ok=v=>v!=null&&v!==''&&+v>=D.min&&+v<=D.max;if(dsOver&&ok(dsOver[k]))return+dsOver[k];const u=P.svc&&P.svc.des&&P.svc.des[k];return ok(u)?+u:D.v}
/* ---- what a room is, from its name (and a WC in it) ---- */
const DS_KIND=[['smoke',/smoke|fire.?lift.?lobby|protected lobby/i],['stair',/stair|escape|exit passage/i],['lobby',/lobby|foyer/i],['shaft',/shaft|riser|\bduct\b/i],['lift',/\blifts?\b|elevator/i],['tank',/\btank/i],
  ['elec',/switch|electric|\b[lh]v\b|transformer|substation|telecom|\b[mi]df\b|server|\bups\b|comms/i],['plant',/plant|\bahu\b|m\s?&\s?e|mechanical|\bpump|\bfcu\b/i],['wet',/toilet|\bwcs?\b|wash ?room|rest ?room|bath|shower|lavator|\bladies\b|\bgents\b|powder|cleaner|janitor/i],
  ['pantry',/pantry|kitchen|tea ?room|caf[eé]|canteen/i],['corr',/corridor|passage|hallway|circulation|\baisle/i],['store',/\bstor(e|age)\b|archive|refuse|\bbin\b/i],['out',/terrace|balcony|courtyard|garden|\bvoid\b|\bdeck\b/i],['park',/car ?park|parking/i]];
function dsKind(name){const n=String(name||'');const k=DS_KIND.find(q=>q[1].test(n));return k?k[0]:'occ'}
const DS_AIR=['occ','lobby'],DS_EXH=['wet','pantry'],DS_WET=['occ','lobby','corr','store','plant','wet','pantry','park','smoke','tank'];
/* one floor's rooms with their kind, and the smallest room at a place */
function dsRooms(objs){const L=objs.filter(o=>o.t==='room'&&o.pts&&o.pts.length>2).map(r=>({r,id:r.id,name:r.name||'Room',kind:dsKind(r.name),pts:r.pts,bb:bboxPts(r.pts),area:Math.abs(polyArea(r.pts))/1e6})).sort((a,b)=>a.area-b.area);
  L.at=(x,y)=>L.find(q=>x>=q.bb.x0&&x<=q.bb.x1&&y>=q.bb.y0&&y<=q.bb.y1&&pointInPoly(x,y,q.pts))||null;objs.forEach(o=>{if(o.shape==='wc'){const q=L.at(o.x,o.y);if(q&&(q.kind==='occ'||q.kind==='store'))q.kind='wet'}});return L}
const dsBox=(o,m)=>{const b=bboxPts(svcCcItemPoly(o));m=m||0;return{x0:b.x0-m,y0:b.y0-m,x1:b.x1+m,y1:b.y1+m}};
const dsHit=(x,y,hx,hy,L)=>L.some(s=>s.x0<x+hx&&s.x1>x-hx&&s.y0<y+hy&&s.y1>y-hy);
/* ---- the floor being worked on: the plan's own floor switch, without drawing it ---- */
function dsGo(l){if(l.id!==S.bld.active){syncFloorOut(S);S.bld.active=l.id;syncFloorIn(S)}svcClashDirty=true;clashDirty=true;svcNC.key=''}
/* what is at a level: solids to keep out of, and other runs to cross with care */
function dsBand(top,h,fam){const sof=svcSoffit(),z1=sof-top,z0=z1-h,solids=[],runs=[],seen=new Set();
  svcCcSolids().out.forEach(s=>{if(s.z1<=z0+1||s.z0>=z1-1)return;if(s.k==='run'){if(seen.has(s.id))return;seen.add(s.id);const p=s.o.pts;for(let i=0;i<p.length-1;i++)runs.push({a:p[i],b:p[i+1],w:Math.max(20,+s.o.w||150)});return}
    if(s.k==='riser'&&svcFam(s.sys)===fam)return;if(s.fit==='bend'&&svcFam(s.sys)===fam)return;/* a beam in the way: crossing it is dear (it is then dipped under), and nothing runs along it, turns or hangs under it */if(s.k==='beam'){const[p,q]=beamLine(s.o);runs.push({a:p,b:q,w:s.o.d+40});return}solids.push(s.bb)});return{solids,runs,all:solids.concat(runs.map(r=>({x0:Math.min(r.a[0],r.b[0])-r.w/2,y0:Math.min(r.a[1],r.b[1])-r.w/2,x1:Math.max(r.a[0],r.b[0])+r.w/2,y1:Math.max(r.a[1],r.b[1])+r.w/2})))}}
/* an evenly spaced grid of places in a room, at most step apart and half that from the walls, clear of the boxes; hx: half the size of what goes there */
function dsGrid(R,q,step,hx,L){const b=q.bb,nx=Math.max(1,Math.ceil((b.x1-b.x0)/step)),ny=Math.max(1,Math.ceil((b.y1-b.y0)/step)),cw=(b.x1-b.x0)/nx,ch=(b.y1-b.y0)/ny,out=[],miss=[];
  const ok=(x,y)=>R.at(x,y)===q&&[[-1,-1],[1,-1],[1,1],[-1,1]].every(([i,j])=>pointInPoly(x+i*hx,y+j*hx,q.pts))&&!dsHit(x,y,hx+10,hx+10,L);
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const cx=b.x0+cw*(i+0.5),cy=b.y0+ch*(j+0.5);let best=null;if(ok(cx,cy))best=[cx,cy];
    else{let bd=Infinity,inn=0;for(let u=-4;u<=4;u++)for(let v=-4;v<=4;v++){const x=cx+cw*u/9,y=cy+ch*v/9;if(R.at(x,y)!==q)continue;inn++;const d=Math.hypot(x-cx,y-cy)+(u&&v?step/20:0);if(d<bd&&ok(x,y)){bd=d;best=[x,y]}}if(!best&&inn>20)miss.push([cx,cy])}
    if(best)out.push({x:Math.round(best[0]),y:Math.round(best[1]),room:q})}
  out.miss=miss;return out}
/* centre lines of the corridors: where a main wants to run */
const dsLines=R=>R.filter(q=>q.kind==='corr').map(q=>{const w=q.bb.x1-q.bb.x0,h=q.bb.y1-q.bb.y0;return w>=h?{v:false,c:(q.bb.y0+q.bb.y1)/2,l:w}:{v:true,c:(q.bb.x0+q.bb.x1)/2,l:h}});
const DS_COST={air:{stair:60,lift:60,smoke:60,elec:6,wet:3,shaft:3,out:30,corr:0.8,none:30},pipe:{stair:60,lift:60,elec:12,out:30,corr:0.8,none:30},drain:{stair:60,lift:60,elec:120,tank:120,pantry:60,occ:8,lobby:8,out:30,corr:2.5,store:2,plant:1.5,none:30}};
const dsCost=(R,t)=>{const T=DS_COST[t],m=new Map();return(x,y)=>{const k=Math.round(x)+'|'+Math.round(y);let v=m.get(k);if(v==null){const q=R.at(x,y);v=T[q?q.kind:'none']||1;m.set(k,v)}return v}};
/* ---- drawing what the router gives ---- */
/* sp: {sys, bsys (branches), w, bw, h, bh, sd, fall}; wOf(run): a duct's width, from the user's air flow, or, for drawing only, the main's where it feeds more
   than two devices and the branch width where it feeds one or two. Gives the new pieces */
function dsDraw(rt,sp,wOf){const far=sp.fall?Math.max(0,...rt.runs.map(r=>Math.max(r.d0,r.d1))):0,out=rt.runs.map(r=>{const o=svcNew([r.a.slice(),r.b.slice()],r.main?sp.sys:sp.bsys||sp.sys);o.w=r.main?sp.w:sp.bw||sp.w;o.h=r.main?sp.h:sp.bh||sp.h;if(wOf){const w=wOf(r);if(w)o.w=w}delete o.z;delete o.drop;o.sd=sp.sd;
    if(sp.fall){o.fall=sp.fall;/* the lower end is the end unless this says the start, as the app saves it */if(r.d1>r.d0)o.low=0;else delete o.low;o.sd=Math.round((sp.sd+(far-Math.max(r.d0,r.d1))/sp.fall)*10)/10}return o});out.forEach(o=>S.objs.push(o));return out}
/* a device on the piece that passes under its place */
function dsDevice(code,p,runs){const l=aiLib(code);if(!l||!p)return null;const o=placeObjs(l,p[0],p[1],0)[0];let hit=null;runs.forEach(r=>{const n=devNear(r,p[0],p[1]);if(n&&n.d<2&&!hit)hit={r,n}});if(!hit)return null;o.on=hit.r.id;o.at=hit.n.at;o.sys=hit.r.sys;S.objs.push(o);return o}
/* after a system is drawn: its ends drop to the units under them, and its crossings are offset */
function dsJoin(runs){devSync();svcNC.key='';svcDropApply(svcDropTodo(new Set(runs.map(o=>o.id))));svcClashDirty=true;clashDirty=true;const ids=new Set(runs.map(o=>o.id)),R=svcOffsetDo(ids);if(R.moved.length)devSync();dsBeamDips+=R.moved.filter(m=>m.beam).length;
  /* an angled or curved bend that runs into the next pipe of its own system, where two branches are close: those pieces get square bends, if that clears it */
  const own=()=>svcClashFresh().filter(c=>c.kind==='svc'&&ids.has(c.a)&&ids.has(c.b)),L=own();if(L.length){const n0=svcClashActive().length,keep=new Map();L.forEach(c=>[c.a,c.b].forEach(i=>{const p=byId(i);if(svcRun(p)&&!keep.has(p)){keep.set(p,p.bend);p.bend='90'}}));if(svcClashFresh().length>=n0){keep.forEach((v,p)=>{p.bend=v});svcClashDirty=true}}
  return R.moved.length}
/* ---- risers: the one that is there, or a new one in a shaft, a wet or plant room, a store, a corridor, in that order ---- */
const DS_RK={shaft:0,wet:1500,plant:1500,store:4000,corr:9000,lobby:16000,pantry:16000,park:16000,occ:26000,tank:60000,elec:120000};
function dsRiser(sys,w,d,near,lo,hi,reach,note){const b=S.bld,L=b.levels,fam=svcFam(sys),c=[near.reduce((a,p)=>a+p[0],0)/near.length,near.reduce((a,p)=>a+p[1],0)/near.length],dist=o=>Math.hypot(o.x-c[0],o.y-c[1]);syncFloorOut(S);
  const old=(b.cores||[]).filter(o=>isRiser(o)&&svcSys(o)===sys&&dist(o)<=reach).sort((p,q)=>dist(p)-dist(q))[0];
  /* a riser that a beam now goes through: drawn again on every floor, it moves clear; otherwise it stays and the report says so */
  const inBeam=old&&dsBeams()?L.map(l=>floorObjsOf(S,l.id)).flatMap((objs,i)=>coreOn(b,old,i)?objs.filter(q=>isBeam(q)&&svcCcDepth(svcCcItemPoly(old),svcCcItemPoly(q))>SVC_CLASH_TOL):[])[0]:null,shift=inBeam&&dsMoveRisers;
  if(inBeam&&!shift)note(`The ${SVC_SYS[sys].n.toLowerCase()} riser stands in beam ${beamText(inBeam)}. It is left there: lay out every floor again with "replace" and it moves clear, or move it by hand.`);
  if(shift){w=old.w;d=old.d;reach=0}
  if(old&&!shift){const[a,z]=coreRange(b,old);if(a>lo)old.from=lo?L[lo].id:null;if(z<hi)old.to=hi<L.length-1?L[hi].id:null;syncFloorIn(S);return byId(old.id)||old}
  const F=[];for(let i=lo;i<=hi;i++){const objs=floorObjsOf(S,L[i].id),R=dsRooms(objs),box=[];objs.forEach(o=>{if(o.t!=='item'||o.shape==='shaft'||(isDev(o)&&!isDevFloor(o)))return;if(isOpening(o)){if(/^door/.test(o.shape||''))box.push(dsBox(o,Math.max(300,(+o.w||900)/2)));return}box.push(dsBox(o,isRiser(o)?70:60))});
    /* the runs already drawn on that floor, and drops, are solids too */objs.forEach(o=>{if(svcRun(o)&&svcFam(svcSys(o))!==fam)for(let k=0;k<o.pts.length-1;k++){const p=o.pts[k],q=o.pts[k+1],g=(+o.w||150)/2+40;box.push({x0:Math.min(p[0],q[0])-g,y0:Math.min(p[1],q[1])-g,x1:Math.max(p[0],q[0])+g,y1:Math.max(p[1],q[1])+g,soft:true})}});
    F.push({R,hard:box.filter(q=>!q.soft),soft:box.filter(q=>q.soft),sh:objs.filter(o=>o.t==='item'&&o.shape==='shaft').map(o=>dsBox(o))})}
  const cand=[],add=(x,y,k)=>cand.push([Math.round(x),Math.round(y),k]);
  F[0].sh.forEach(s=>{const lw=s.x1-s.x0,lh=s.y1-s.y0,hz=lw>=lh;[0.5,0.3,0.7].forEach((f,k)=>{for(let t=(hz?w:d)/2+50;t<=(hz?lw-w/2:lh-d/2)-50;t+=50)hz?add(s.x0+t,s.y0+lh*f,k*50):add(s.x0+lw*f,s.y0+t,k*50)})});
  F[0].R.forEach(q=>{if(DS_RK[q.kind]==null)return;const ix=w/2+40,iy=d/2+40,B=q.bb;for(let x=B.x0+ix;x<=B.x1-ix;x+=200){add(x,B.y0+iy,0);add(x,B.y1-iy,0)}for(let y=B.y0+iy;y<=B.y1-iy;y+=200){add(B.x0+ix,y,0);add(B.x1-ix,y,0)}});
  let best=null;cand.forEach(([x,y,k])=>{let s=k+near.reduce((a,p)=>a+Math.abs(p[0]-x)+Math.abs(p[1]-y),0)/near.length;if(best&&s>=best.s)return;
    for(const f of F){if(dsHit(x,y,w/2,d/2,f.hard))return;if(dsHit(x,y,w/2,d/2,f.soft))s+=30000;if(f.sh.some(q=>x-w/2>=q.x0&&x+w/2<=q.x1&&y-d/2>=q.y0&&y+d/2<=q.y1))continue;const q=f.R.at(x,y);if(!q||DS_RK[q.kind]==null||![[-1,-1],[1,-1],[1,1],[-1,1]].every(([i,j])=>pointInPoly(x+i*w/2,y+j*d/2,q.pts)))return;s+=DS_RK[q.kind]*(f===F[0]?1:0.5);if(best&&s>=best.s)return}
    best={s,x,y}});
  if(shift){const o=b.cores.find(q=>q.id===old.id);if(!best){note(`The ${SVC_SYS[sys].n.toLowerCase()} riser stands in beam ${beamText(inBeam)} and no clear place was found for it: move it by hand.`);syncFloorIn(S);return byId(o.id)||o}
    (b.roofFit||[]).forEach(q=>{if(q.code==='ROUT'&&Math.hypot(q.x-o.x,q.y-o.y)<600){q.x=best.x;q.y=best.y}});o.x=best.x;o.y=best.y;note(`The ${SVC_SYS[sys].n.toLowerCase()} riser stood in beam ${beamText(inBeam)}: it was moved clear, on every floor.`);syncFloorIn(S);return byId(o.id)||o}
  if(!best){syncFloorIn(S);return null}
  const o=svcRiserNew([best.x,best.y],sys);o.w=w;o.d=d;o.from=lo?L[lo].id:null;o.to=hi<L.length-1?L[hi].id:null;b.cores=(b.cores||[]).concat(o);const q=F[0].R.at(best.x,best.y);if(q&&(q.kind==='occ'||q.kind==='lobby'||q.kind==='corr')&&!F[0].sh.some(z=>best.x>=z.x0&&best.x<=z.x1&&best.y>=z.y0&&best.y<=z.y1))note(`No shaft or service room for the ${SVC_SYS[sys].n.toLowerCase()} riser on every floor: it stands in ${q.name}. Give it a shaft.`);
  syncFloorIn(S);return byId(o.id)||o}
/* points nearer than r to one another are one group */
function dsCluster(P0,r){const G=[];P0.forEach(p=>{const hit=G.filter(g=>g.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<=r));const n=[p].concat(...hit);hit.forEach(h=>G.splice(G.indexOf(h),1));G.push(n)});return G}
/* a duct's width from the user's own flow and speed: area = flow / speed, to the next 50 mm. No figure of the app's in it */
function dsDuctW(lps,h){const v=dsVal('vel');return lps>0&&v?Math.max(100,Math.ceil(lps/1000/v/(h/1000)*1000/50)*50):0}
/* ---- air handling unit: the one on this floor, or a new one ---- */
function dsAhu(R,near,note,nm){const old=S.objs.find(o=>o.t==='item'&&o.code==='AHU'),hit=old&&dsBeams()&&S.objs.find(q=>isCol(q)&&svcCcDepth(svcCcItemPoly(old),svcCcItemPoly(q))>SVC_CLASH_TOL);if(old&&!(hit&&dsMoveRisers)){if(hit)note(`${nm}: the air handling unit stands in a column: move one of them.`);return old}const l=aiLib('AHU');if(!l)return null;const blk=[];S.objs.forEach(o=>{if(o!==old&&o.t==='item'&&!isBeam(o)&&!(isDev(o)&&!isDevFloor(o))&&mountOf(o)!=='ceiling')blk.push(dsBox(o,isOpening(o)?600:100))});
  const rank=q=>({plant:0,store:1,corr:9,occ:2,lobby:3})[q.kind],L=R.filter(q=>rank(q)<9).sort((a,b)=>rank(a)-rank(b)||b.area-a.area);
  for(const q of L){let best=null;for(const r of[0,90]){const hw=(r?l.d:l.w)/2,hd=(r?l.w:l.d)/2,m=q.kind==='plant'?300:100;for(let x=q.bb.x0+hw+m;x<=q.bb.x1-hw-m;x+=200)for(let y=q.bb.y0+hd+m;y<=q.bb.y1-hd-m;y+=200){if(dsHit(x,y,hw,hd,blk)||![[-1,-1],[1,-1],[1,1],[-1,1]].every(([i,j])=>pointInPoly(x+i*hw,y+j*hd,q.pts)&&R.at(x+i*hw,y+j*hd)===q))continue;
      const s=q.kind==='plant'?Math.hypot(x-near[0],y-near[1]):Math.min(x-q.bb.x0,q.bb.x1-x)+Math.min(y-q.bb.y0,q.bb.y1-y);if(!best||s<best.s)best={s,x,y,r}}}
    if(best&&old){old.x=Math.round(best.x);old.y=Math.round(best.y);old.r=best.r;note(`${nm}: the air handling unit stood in a column: it was moved clear, in ${q.name}.`);return old}
    if(best){const o=placeObjs(l,Math.round(best.x),Math.round(best.y),best.r)[0];S.objs.push(o);if(q.kind!=='plant')note(`${nm}: there is no plant room with space, so the air handling unit stands in ${q.name}. Draw a plant room and run this again.`);return o}}
  if(old)note(`${nm}: the air handling unit stands in a column and no clear place was found: move one of them.`);return old||null}
const dsPt=(o,lx,ly)=>{const g=(o.r||0)*Math.PI/180;return[Math.round(o.x+lx*Math.cos(g)-ly*Math.sin(g)),Math.round(o.y+lx*Math.sin(g)+ly*Math.cos(g))]};
/* ---- the systems, one floor at a time. Each gives {runs, devs, text, left:[room names not served]} or null when the floor has nothing for it ---- */
const DS_DO={
  air(C){const R=C.R,sp=svcSpec('sa'),h=sp.h,rooms=R.filter(q=>DS_AIR.includes(q.kind)&&q.area>=1.5);if(!rooms.length)return null;const B=dsBand(dsLv('sa'),h+150,'sa'),step=dsVal('diff'),T=[],left=[];
    rooms.forEach(q=>{const g=dsGrid(R,q,step,300,B.all);if(!g.length)left.push(q.name);g.forEach(t=>{t.q=dsVal('lps')?q.area*dsVal('lps')/g.length:1;T.push(t)})});if(!T.length)return{runs:[],devs:0,left};
    const c=[T.reduce((a,t)=>a+t.x,0)/T.length,T.reduce((a,t)=>a+t.y,0)/T.length],u=dsAhu(R,c,C.note,C.nm);if(!u){C.note(`${C.nm}: no space was found for an air handling unit, so no ducts were drawn. Draw a plant room.`);return{runs:[],devs:0,left:rooms.map(q=>q.name)}}
    const e=[dsPt(u,-u.w*0.3,0),dsPt(u,u.w*0.3,0)].sort((a,b)=>Math.hypot(a[0]-c[0],a[1]-c[1])-Math.hypot(b[0]-c[0],b[1]-c[1])),tot=dsVal('lps')?T.reduce((a,t)=>a+t.q,0):0,w=dsDuctW(tot,h)||sp.w,bw=Math.min(w,dsVal('branch')),wOf=tot&&dsVal('vel')?r=>dsDuctW(r.load,h):r=>r.load>2?w:bw,box=(p,m)=>({x0:p[0]-m,y0:p[1]-m,x1:p[0]+m,y1:p[1]+m});
    const D=dsBand(dsLv('sa'),h,'sa'),cost=dsCost(R,'air'),rt=svcRouteFloor({jog:dsJog,src:[e[0]],to:T,w,solids:D.solids.concat(box(e[1],w/2)),runs:D.runs,cost,spine:true,lines:dsLines(R),turn:1200,snap:200,snapTo:w+20}),runs=dsDraw(rt,{sys:'sa',w,bw,h,sd:dsLv('sa')},wOf);let devs=0,moved=0;
    rt.at.forEach((p,i)=>{if(p&&dsDevice('DIFS',p,runs))devs++;else left.push(T[i].room.name)});moved+=dsJoin(runs);
    /* the return: one grille, in the nearest room outside the plant room, clear of the supply */
    const own=R.at(u.x,u.y),blk=dsBand(dsLv('ra'),h+100,'ra').all;let g=null;
    R.filter(q=>q!==own&&['occ','corr','lobby'].includes(q.kind)&&q.area>=2).concat(own?[own]:[]).forEach(q=>{if(q===own&&g)return;dsGrid(R,q,1500,320,blk).forEach(t=>{const d=Math.hypot(t.x-u.x,t.y-u.y);if(d>1500&&(!g||d<g.d))g={x:t.x,y:t.y,d,room:q,q:tot||1}})});
    if(g){const B2=dsBand(dsLv('ra'),h,'ra'),r2=svcRouteFloor({jog:dsJog,src:[e[1]],to:[g],w,bw:w,solids:B2.solids,runs:B2.runs,cost,turn:1200}),rr=dsDraw(r2,{sys:'ra',w,h,sd:dsLv('ra')});if(r2.at[0]&&dsDevice('GRLR',r2.at[0],rr))devs++;moved+=dsJoin(rr);runs.push(...rr)}
    else C.note(`${C.nm}: no clear place was found for a return grille: draw the return duct by hand.`);
    /* chilled water: the riser to the unit */
    const cs=svcSpec('chw'),ri=dsRiser('chw',cs.w,cs.w,[[u.x,u.y]],0,S.bld.levels.length-1,40000,C.note);if(ri){const B3=dsBand(dsLv('chw'),cs.w,'chw'),p=dsPt(u,0,-u.d*0.25),r3=svcRouteFloor({jog:dsJog,src:[[ri.x,ri.y]],to:[{x:p[0],y:p[1],end:true}],w:cs.w,solids:B3.solids,runs:B3.runs,cost:dsCost(R,'pipe')}),cr=dsDraw(r3,{sys:'chw',w:cs.w,h:cs.w,sd:dsLv('chw')});moved+=dsJoin(cr);runs.push(...cr)}
    return{runs,devs,left,moved,text:`${rooms.length} rooms, ${devs-(g?1:0)} diffusers${tot?`, ${fmt(Math.round(tot))} L/s at your ${dsVal('lps')} L/s for each m²`:''}`}},
  exhaust(C){const R=C.R,sp=svcSpec('ea'),h=sp.h,rooms=R.filter(q=>DS_EXH.includes(q.kind));if(!rooms.length)return null;const blk=dsBand(dsLv('ea'),h+100,'ea').all,T=[],left=[],ach=dsVal('ach');
    rooms.forEach(q=>{const g=dsGrid(R,q,dsVal('diff'),160,blk);if(!g.length)left.push(q.name);const Q=ach?q.area*svcCeil()/1000*ach/3.6:0;g.forEach(t=>{t.q=Q?Q/g.length:1;T.push(t)})});if(!T.length)return{runs:[],devs:0,left};const runs=[];let devs=0,moved=0,tot=0;
    dsCluster(T,15000).forEach(G=>{const Q=ach?G.reduce((a,t)=>a+t.q,0):0,w=dsDuctW(Q,h)||sp.w,bw=Math.min(w,dsVal('branch')),ri=dsRiser('ea',w,h,G.map(t=>[t.x,t.y]),C.lo,S.bld.levels.length-1,20000,C.note);tot+=Q;if(!ri){left.push(...G.map(t=>t.room.name));return}C.top.push(ri);
      const D=dsBand(dsLv('ea'),h,'ea'),rt=svcRouteFloor({jog:dsJog,src:[[ri.x,ri.y]],to:G,w,solids:D.solids,runs:D.runs,cost:dsCost(R,'air'),turn:1200,snap:200,snapTo:w+20}),rr=dsDraw(rt,{sys:'ea',w,bw,h,sd:dsLv('ea')},Q&&dsVal('vel')?r=>dsDuctW(r.load,h):r=>r.load>2?w:bw);rt.at.forEach((p,i)=>{if(p&&dsDevice('GRLE',p,rr))devs++;else left.push(G[i].room.name)});moved+=dsJoin(rr);runs.push(...rr)});
    return{runs,devs,left,moved,text:`${rooms.length} ${rooms.length===1?'room':'rooms'}, ${devs} ${devs===1?'grille':'grilles'}${tot?`, ${fmt(Math.round(tot))} L/s at your ${ach} air changes an hour`:''}`}},
  water(C){const L=S.objs.filter(isSan);if(!L.length)return null;const w=svcSpec('dw').w,runs=[],left=[];let moved=0;
    dsCluster(L.map(o=>({x:o.x,y:o.y,o})),15000).forEach(G=>{const ri=dsRiser('dw',w,w,G.map(t=>[t.x,t.y]),0,C.hi,20000,C.note);if(!ri){left.push(...G.map(t=>svcItemName(t.o)));return}const B=dsBand(dsLv('dw'),w,'dw'),T=G.map(t=>{/* toward one side of the fitting: its drain leaves on the other */let p=null;for(const f of[-0.3,-0.15,-0.4,0]){const q=dsPt(t.o,0,t.o.d*f);if(!p)p=q;if(!dsHit(q[0],q[1],w/2+10,w/2+10,B.solids)){p=q;break}}return{x:p[0],y:p[1],end:true,o:t.o}});
      const rt=svcRouteFloor({jog:dsJog,src:[[ri.x,ri.y]],to:T,w,solids:B.solids,runs:B.runs,cost:dsCost(C.R,'pipe'),spine:T.length>5,lines:[],snap:75}),rr=dsDraw(rt,{sys:'dw',w,h:w,sd:dsLv('dw')});rt.left.forEach(i=>left.push(svcItemName(T[i].o)));moved+=dsJoin(rr);runs.push(...rr)});
    return{runs,devs:0,left,moved,text:`${L.length} fittings`}},
  /* C.up: the floor above's objects. The pipes are drawn on this floor, under that slab */
  drainage(C){const L=C.up.filter(o=>{const t=svcTakes(o);return t&&t.includes('dr')&&!SVC_PLANT[o.code]});if(!L.length)return null;const w=Math.max(SVC_D18_DIA,svcSpec('dr').w),runs=[],left=[],bad=new Set();let moved=0;
    dsCluster(L.map(o=>({x:o.x,y:o.y,o})),6000).forEach(G=>{const n=C.hi+1,sw=Math.max(w,n>4?150:100),ri=dsRiser('dr',sw,sw,G.map(t=>[t.x,t.y]),0,C.hi,8000,C.note);if(!ri){left.push(...G.map(t=>svcItemName(t.o)));return}
      const B=dsBand(dsLv('dr'),w+200,'dr'),T=G.map(t=>{let p=null;for(const f of[0.2,0.05,0.35,-0.1,0]){const q=dsPt(t.o,0,isDevFloor(t.o)?0:t.o.d*f);if(!p)p=q;if(!dsHit(q[0],q[1],w/2+10,w/2+10,B.solids)){p=q;break}}return{x:p[0],y:p[1],o:t.o}}),
        rt=svcRouteFloor({jog:dsJog,src:[[ri.x,ri.y]],to:T,w,solids:B.solids,runs:B.runs,cost:dsCost(C.R,'drain'),turn:600,snap:w*1.25}),rr=dsDraw(rt,{sys:'dr',w,h:w,sd:dsLv('dr'),fall:SVC_FALL_NEW});
      rr.forEach(o=>{for(const t of[0.02,0.5,0.98]){const q=C.R.at(o.pts[0][0]+(o.pts[1][0]-o.pts[0][0])*t,o.pts[0][1]+(o.pts[1][1]-o.pts[0][1])*t);if(q&&['occ','lobby','pantry','elec','tank'].includes(q.kind))bad.add(q.name)}});
      rt.left.forEach(i=>left.push(svcItemName(T[i].o)));moved+=dsJoin(rr);runs.push(...rr)});
    if(bad.size)C.note(`${C.nm}: drains from the floor above run over ${[...bad].join(', ')}. Rule SVC-D21 keeps sanitary pipes out from over switchgear, tanks and food areas, and WC pipes out of the ceiling of a commercial unit: put toilets over toilets, or have this checked.`);
    return{runs,devs:0,left,moved,text:`${L.length} fittings and floor traps of ${C.un} at 1:${SVC_FALL_NEW}`}},
  sprinklers(C){const R=C.R,sp=svcSpec('spm'),sb=svcSpec('spb'),rooms=R.filter(q=>DS_WET.includes(q.kind)&&q.area>=0.8);if(!rooms.length)return null;const w=sp.w,bw=Math.min(w,sb.w),B=dsBand(dsLv('spb'),bw+60,'sp'),T=[],left=[];
    /* 120 less than the setting: places near one line share it, so a head can move by up to 60 */rooms.forEach(q=>{const g=dsGrid(R,q,Math.max(400,dsVal('head')-120),45,B.all);if(!g.length||g.miss.length)left.push(q.name);T.push(...g)});if(!T.length)return{runs:[],devs:0,left};
    const bb=bboxPts(T.map(t=>[t.x,t.y])),ri=dsRiser('spm',w,w,[[(bb.x0+bb.x1)/2,(bb.y0+bb.y1)/2]],0,C.hi,60000,C.note);if(!ri)return{runs:[],devs:0,left:rooms.map(q=>q.name)};
    const D=dsBand(dsLv('spm'),w,'sp'),rt=svcRouteFloor({jog:dsJog,src:[[ri.x,ri.y]],to:T,w,bw,solids:D.solids,runs:D.runs,cost:dsCost(R,'pipe'),spine:true,lines:dsLines(R),turn:400,snap:60}),runs=dsDraw(rt,{sys:'spm',bsys:'spb',w,bw,h:w,bh:bw,sd:dsLv('spm')});let devs=0;rt.at.forEach((p,i)=>{if(p&&dsDevice('SPRH',p,runs))devs++;else left.push(T[i].room.name)});
    const moved=dsJoin(runs);return{runs,devs,left,moved,text:`${rooms.length} rooms, ${devs} heads`}}};
/* take a system off the open floor: its runs and devices, never the risers or the plant */
function dsClear(k){const D=DS_SYS[k],n=S.objs.length;S.objs=S.objs.filter(o=>!(svcRun(o)&&svcHas(o.sys)&&D.sys.includes(o.sys)&&!(k==='drainage'&&svcIsCond(o)))&&!(isDev(o)&&D.dev.test(o.shape)));return n-S.objs.length}
const dsHas=k=>S.objs.some(o=>svcRun(o)&&svcHas(o.sys)&&DS_SYS[k].sys.includes(o.sys)&&!(k==='drainage'&&svcIsCond(o)));
/* ---- beams ---- */
const dsBeams=()=>!!S.bld&&((S.bld.cores||[]).some(isBeam)||(S.bld.typical||[]).some(isBeam)||S.bld.levels.some(l=>(l.base||[]).some(isBeam))||S.objs.some(isBeam));
/* one system on the open floor. With beams there, every height is tried and scored on the app's own checks: a run through a beam is the worst, then any other
   clash, a run through a ceiling or below the headroom of ARC-51; then a room not served; then many dips under beams (one is fine); then being lower than it need be */
function dsLay(k,C,note){const run=()=>{const own=[],top=[],r=DS_DO[k](Object.assign({},C,{note:q=>own.push(q),top}));return{r,own,top}},put=T=>{T.own.forEach(note);C.top.push(...T.top);return T.r},B=S.objs.filter(isBeam);dsShift=0;if(!B.length)return put(run());
  const base=DS_LV[{air:'sa',exhaust:'ea',water:'dw',drainage:'dr',sprinklers:'spm'}[k]],keep=JSON.stringify(S.objs),roof=JSON.stringify(S.bld.roofFit||[]),D=[...new Set(B.map(o=>Math.ceil(+o.h||0)))].sort((a,b)=>b-a).slice(0,4),
    SH=[...new Set([0,...D.flatMap(d=>[Math.max(0,d+DS_LV.sa-base),d])])].sort((a,b)=>a-b);let best=null;
  for(const[s,jog]of SH.map(s=>[s,false]).concat(SH.map(s=>[s,true]))){/* wider ways round, only where the plain ones left a clash */if(jog&&best.v<100)break;S.objs=JSON.parse(keep);S.bld.roofFit=JSON.parse(roof);svcNC.key='';svcClashDirty=true;dsShift=s;dsJog=jog;dsBeamDips=0;const T=run();dsJog=false;if(!T.r){dsShift=0;return put(T)}
    const L=svcClashFresh(),v=L.reduce((a,c)=>a+(c.kind==='beam'?1000:100),0)+svcHeadFloor().length*100+new Set(T.r.left).size*50+Math.max(0,dsBeamDips-1)*10+T.r.moved+(s?3+s/1000:0);T.r.shift=s;T.r.under=dsBeamDips;T.r.level=base+s;
    if(!best||v<best.v)best={v,T,objs:JSON.stringify(S.objs),roof:JSON.stringify(S.bld.roofFit||[])};if(v<1)break}
  S.objs=JSON.parse(best.objs);S.bld.roofFit=JSON.parse(best.roof);svcNC.key='';svcClashDirty=true;dsShift=0;const was=new Set(JSON.parse(keep).map(o=>o.id));dsShort(k,C.nm,new Set(S.objs.filter(o=>!was.has(o.id)).map(o=>o.id)),D[0]);return put(best.T)}
/* what did not fit on a floor with beams: which, where and by how many mm */
function dsShort(k,nm,ids,deep){const sof=svcSoffit(),worst=new Map(),put=(key,mm,txt)=>{const w=worst.get(key);if(!w||mm>w.mm)worst.set(key,{mm,txt})},n=DS_SYS[k].n.toLowerCase();
  svcClashFresh().forEach(c=>{const o=byId(c.a);if(!ids.has(c.a)||!o||!DS_SYS[k].sys.includes(svcSys(o)))return;if(c.kind==='ceil'){const h=roomCeil(byId(c.b),svcCeil(),sof).h,mm=Math.round(h-svcLevel(o,svcCeil()).mbot);put('c',mm,`the lowest comes ${fmt(mm)} mm below the ceiling of ${byId(c.b).name||'a room'}`)}
    else if(c.kind==='beam'){const q=byId(c.b),lv=svcRun(o)?svcLevel(o,svcCeil()).top:null,mm=lv==null?0:Math.round(lv-beamBot(q,sof));put('b',mm,`${svcRun(o)?svcRunName(o):o.name||'a piece'} still meets beam ${beamText(q)}${mm>0?` and would have to be ${fmt(mm)} mm lower`:''}`)}});
  svcHeadFloor().forEach(c=>{if(ids.has(c.id)){const mm=Math.ceil(SVC_HEAD.min-c.h);put('h',mm,`headroom is ${fmt(mm)} mm short of the ${fmt(SVC_HEAD.min)} of rule ARC-51`)}});
  if(worst.size){const q=`${n}: not enough room with beams ${fmt(deep)} deep: ${[...worst.values()].map(w=>w.txt).join('; ')}. A shallower beam, a higher floor, or a lower or open ceiling would make room.`;dsNoRoom.set(q,(dsNoRoom.get(q)||[]).concat(nm))}}
/* what the structure's own report says when services are already drawn */
function dsStructNote(){const F=svcClashAll().map(f=>({name:f.name,n:f.list.filter(c=>c.kind==='beam'||c.kind==='col').length})).filter(f=>f.n),n=F.reduce((a,f)=>a+f.n,0);return n?`${n} service ${n>1?'runs now go':'run now goes'} through beams or columns (${F.map(f=>f.name+' '+f.n).join(', ')}): they are listed in Checks. Lay the services out again with Replace to clear those the app laid out.`:''}
/* ---- the whole job ----
   o: {systems:[...], floors:[level ids] or null for every floor, replace:true to redraw what is there, set:{head, diff, ...}}
   Gives {lines:[text], floors:[{floor, system, runs, devices, moved, ms}], left:[text], clashes, open, ms}. No undo step and nothing redrawn: the caller does both */
function designServices(o){const t0=performance.now();ensureBld(S);const wasRoof=roofMode;if(wasRoof)switchFloor(S.bld.active);const b=S.bld,L=b.levels,nm=levelNames(b),act=b.active,lines=[],left=[],per=[],notes=new Set(),note=t=>notes.add(t);dsOver=o.set||null;
  dsMoveRisers=!!o.replace&&!o.floors;dsNoRoom=new Map();const beamSay=new Map(),pick=L.filter(l=>!o.floors||o.floors.includes(l.id)),sys=DS_ORDER.filter(k=>!o.systems||o.systems.includes(k));
  /* drawn again on a floor with beams: everything to be replaced goes first, so that nothing is laid round a run that is about to go */const gone=new Set();
  try{if(o.replace&&dsBeams())pick.forEach(l=>sys.forEach(k=>{const i=L.indexOf(l),on=k==='drainage'?L[i-1]:l;if(!on)return;dsGo(on);dsClear(k);gone.add(k+on.id)}));
    sys.forEach(k=>{const D=DS_SYS[k],top=[],done=[];/* the floors this system is on, so a riser goes no further than it is needed */
      let use=L.map((l,i)=>i);if(k!=='air'&&k!=='sprinklers'){syncFloorOut(S);use=use.filter(i=>{const q=floorObjsOf(S,L[i].id);return k==='exhaust'?dsRooms(q).some(r=>DS_EXH.includes(r.kind)):q.some(x=>isSan(x)||(k==='drainage'&&x.shape==='dft'))})}
      else use=use.filter(i=>floorObjsOf(S,L[i].id).some(q=>q.t==='room'));
      if(!use.length){lines.push(`${D.n}: nothing on the plan needs them (${k==='exhaust'?'no room is named as a toilet or pantry':k==='air'||k==='sprinklers'?'there are no rooms':'there are no sanitary fittings'}).`);return}
      const lo=use[0],hi=use[use.length-1];
      pick.forEach(l=>{const i=L.indexOf(l);if(!use.includes(i))return;const t1=performance.now();let on=l;
        if(k==='drainage'){if(!i){note(`${nm[l.id]}: its fittings drain under the ground slab, which is not drawn here: rule SVC-D19, each by its own straight pipe to an inspection chamber.`);return}on=L[i-1]}
        dsGo(on);if(dsHas(k)&&!gone.has(k+on.id)){if(!o.replace){lines.push(`${D.n}, ${nm[on.id]}: already drawn, left as it is ("replace":true draws it again).`);return}dsClear(k)}
        const up=k==='drainage'?floorObjsOf(S,l.id):null,r=dsLay(k,{R:dsRooms(S.objs),nm:nm[on.id],un:nm[l.id],up,lo,hi,top},note);if(!r)return;if(r.shift!=null&&r.runs.length){const q=`${D.n} ${r.shift?`run lower, their top ${fmt(r.level)} below the slab`:'keep their usual height'}${r.under?`, with ${r.under} ${r.under>1?'dips':'dip'} under a beam`:''}`;beamSay.set(q,(beamSay.get(q)||[]).concat(nm[on.id]));if(k==='sprinklers'&&r.shift)note('With beams the sprinkler heads hang lower than the slab between them. How far below a slab a head may be is in SS CP 52, which is not among the approved rules: settle it with the fire engineer.')}
        per.push({floor:nm[on.id],system:k,runs:r.runs.length,devices:r.devs,moved:r.moved||0,shift:r.shift||0,under:r.under||0,ms:Math.round(performance.now()-t1)});if(r.runs.length)done.push(`${nm[on.id]} ${r.text}`);if(r.left.length)left.push(`${D.n}, ${nm[on.id]}: not reached: ${[...new Set(r.left)].join(', ')}`)});
      if(done.length)lines.push(`${D.n}: ${done.join('; ')}.`);
      /* the exhaust risers end at an outlet on the roof */
      if(k==='exhaust'&&top.length){const l=aiLib('ROUT');b.roofFit=b.roofFit||[];[...new Map(top.map(r=>[r.id,r])).values()].forEach(r=>{if(l&&!b.roofFit.some(q=>q.code==='ROUT'&&Math.hypot(q.x-r.x,q.y-r.y)<600))b.roofFit.push(placeObjs(l,r.x,r.y,0)[0])})}
      if(done.length)dsNotes(k,note,L.length)})}
  finally{dsOver=null;dsShift=0;dsMoveRisers=false;dsJog=false;dsGo(L.find(l=>l.id===act)||L[0]);svcCC.oth=null;svcHC.oth=null;svcEC.key='';svcFC.key='';svcDropRebase()}
  const cl=svcClashAll(),n=cl.reduce((a,f)=>a+f.list.length,0),E=svcEndsAll(),open=E.reduce((a,f)=>a+f.list.length+(f.plan||[]).length,0);svcCC.oth=null;svcEC.key='';
  if(beamSay.size)lines.push('Beams: '+[...beamSay].map(([q,F])=>q+' ('+F.join(', ')+')').join('; ')+'.');
  dsNoRoom.forEach((F,q)=>lines.push(F.join(', ')+', '+q));
  lines.push(`Services checks, every floor: ${n?n+' clash'+(n>1?'es':'')+' left ('+cl.filter(f=>f.list.length).map(f=>f.name+' '+f.list.length).join(', ')+')':'no clashes'}, ${open?open+' ends not connected':'every end connected'}.`);left.forEach(t=>lines.push(t+'.'));notes.forEach(t=>lines.push(t));lines.push(DS_ADV);
  if(wasRoof)switchFloor('roof');return{lines,floors:per,left,clashes:n,open,ms:Math.round(performance.now()-t0)}}
/* what each system still needs from a person, with the rule it comes from */
function dsNotes(k,note,n){
  if(k==='air'){note('Duct sizes: '+(dsVal('lps')&&dsVal('vel')?'from the air flow and speed you typed':'drawing sizes, not calculated. No approved rule gives an air flow or a duct speed: type yours in the Services tool and draw again')+'. One return grille serves each floor, so air must be able to get back to it from every room.');note('Fire dampers go where a duct crosses a compartment wall or floor, such as a plant room or shaft wall (SVC-D14); none is drawn. Each air handling unit needs a condensate drain falling at least 1:100 to a floor trap (SVC-D23); it is not drawn. The chilled water line stands for the supply and return pair; the chiller is not drawn.')}
  if(k==='exhaust')note('Exhaust: '+(dsVal('ach')&&dsVal('vel')?'sized from the air changes and speed you typed':'drawing sizes, not calculated. For toilets open to the public rule MEC-50 asks for at least 20 air changes an hour; no approved rule covers other toilets')+'.');
  if(k==='water')note('Water pipes are drawing sizes: pipe sizing (SS 636) is not among the approved rules. The incoming main, meter and tanks are not drawn.');
  if(k==='drainage')note(`Drains are at least ${SVC_D18_DIA} mm at 1:${SVC_FALL_NEW}, stacks 100 mm for up to 4 storeys and 150 mm above that (SVC-D18). Vent pipes are not drawn: the plumbing engineer chooses the system (SVC-D17) and its vents (SVC-D20).`);
  if(k==='sprinklers'){const st=levelStack(S.bld),t=S.bld.levels.reduce((a,l,i)=>l.kind!=='B'?Math.max(a,st[i].ffl):a,0),bs=S.bld.levels.some(l=>l.kind==='B');
    note(`Sprinkler heads are up to ${fmt(dsVal('head'))} apart: ${dsVal('head')===DS_SET.head.v?'a starting value, not a rule':'your setting'}. Spacing, pipe sizes and hazard class come from SS CP 52 (SVC-D01), which is not among the approved rules. Stairs, lifts, shafts and electrical rooms have no heads: settle those with the fire engineer.${t>24000?' The top floor is over 24 m up, where rule MEC-04 asks for sprinklers on every storey (not for homes).':''}${bs?' Rule MEC-06 asks for sprinklers in basements.':''}`)}}
/* ---- the AI command ----
   {"do":"design_services",["system":"all"|"air"|"exhaust"|"water"|"drainage"|"sprinklers", or a list],["floors":"all"|"L1-L4"|["L1","L3"]],["replace":true],["head_spacing":mm],["diffuser_spacing":mm],["branch_width":mm],
    ["supply_lps_m2":n],["exhaust_ach":n],["duct_speed":m/s]} */
function dsFloors(v){if(v==null||/^\s*(all|every.*)?\s*$/i.test(String(v)))return null;const out=[],L=S.bld.levels,get=t=>{const l=aiLevelByName(String(t).trim());if(!l)throw new Error('no floor '+t);return l};
  (Array.isArray(v)?v:String(v).split(/\s*,\s*/)).forEach(t=>{const m=/^\s*([LB]?\d+)\s*(?:-|to|\.\.)\s*([LB]?\d+)\s*$/i.exec(String(t)),fx=q=>/^\d/.test(q)?'L'+q:q;if(m){const a=L.indexOf(get(fx(m[1]))),b=L.indexOf(get(fx(m[2])));for(let i=Math.min(a,b);i<=Math.max(a,b);i++)out.push(L[i].id)}else out.push(get(fx(String(t).trim())).id)});return out}
function dsSystems(v){if(v==null||v==='')return null;const al={all:'*',duct:'air',ducts:'air',aircon:'air','air-conditioning':'air',ac:'air',supply:'air',drains:'drainage',drain:'drainage',sprinkler:'sprinklers',fire:'sprinklers',plumbing:'water,drainage',sanitary:'water,drainage',mechanical:'air,exhaust'};
  const out=(Array.isArray(v)?v:String(v).split(/\s*,\s*/)).flatMap(s=>{const t=String(s).trim().toLowerCase(),k=Object.prototype.hasOwnProperty.call(al,t)?al[t]:t;return k.split(',')});if(out.includes('*'))return null;const bad=out.find(k=>!DS_ORDER.includes(k));if(bad)throw new Error('system must be all, '+DS_ORDER.join(', ')+' (cables and trays are not laid out by this command)');return out}
function svcAiDesign(c,info){ensureBld(S);const set={},put=(k,v)=>{if(v==null)return;const D=DS_SET[k],n=+v;if(!(n>=D.min&&n<=D.max))throw new Error(`${D.n}: give a number from ${D.min} to ${D.max}`);set[k]=n};put('head',c.head_spacing);put('diff',c.diffuser_spacing);put('branch',c.branch_width);put('lps',c.supply_lps_m2);put('ach',c.exhaust_ach);put('vel',c.duct_speed);
  const r=designServices({systems:dsSystems(c.system),floors:dsFloors(c.floors),replace:c.replace===true,set});info.push('Design services:\n'+r.lines.join('\n'));const n=r.floors.reduce((a,f)=>a+f.runs,0);if(!n&&!r.floors.length&&!r.lines.some(t=>/already drawn/.test(t)))throw new Error(r.lines[0]||'nothing to draw');return`design services: ${n} runs on ${new Set(r.floors.filter(f=>f.runs).map(f=>f.floor)).size} floors, ${r.clashes} clashes left`}
/* ---- the design steps the team run takes, in order ---- */
var DESIGN_STEPS=DESIGN_STEPS||[];
[['mech.ducts','mech','air','Air-conditioning: supply and return ducts from an air handling unit on every floor',[]],['mech.exhaust','mech','exhaust','Exhaust from toilets and pantries to the roof',['mech.ducts']],['plumb.water','plumb','water','Water to every sanitary fitting',['mech.exhaust']],
  ['plumb.drainage','plumb','drainage','Drainage: falling pipes to stacks',['plumb.water']],['fire.sprinklers','fire','sprinklers','Sprinklers: a riser, mains, branches and heads',['plumb.drainage']]].forEach(([id,disc,k,label,needs])=>DESIGN_STEPS.push({id,disc,stage:2,label,needs,plan(ctx){const F=dsMissing(k),fl=ctx&&ctx.floors&&ctx.floors.length?ctx.floors.map(f=>f&&f.name||f).filter(f=>typeof f==='string'):null;
    const L=fl?F.filter(n=>fl.includes(n)):F;return L.length?{cmds:[{do:'design_services',system:k,floors:L}],notes:[`${DS_SYS[k].n} on ${L.join(', ')}.`,DS_ADV]}:{cmds:[],notes:[`${DS_SYS[k].n}: nothing left to draw.`]}}}));
/* every floor's objects, bottom first, without going to it */
function dsEach(fn){ensureBld(S);if(!roofMode)syncFloorOut(S);const b=S.bld,nm=levelNames(b),st=levelStack(b);return b.levels.map((l,i)=>fn(!roofMode&&l.id===b.active?S.objs:floorObjsOf(S,l.id)||[],nm[l.id],i,l,st[i]))}
/* the floors that need a system and have none of it yet (for drains: the floor whose fittings have no pipes under them) */
function dsMissing(k){const A=dsEach((objs,name,i)=>({objs,name,i,R:dsRooms(objs)})),has=(f,k)=>f.objs.some(o=>svcRun(o)&&svcHas(o.sys)&&DS_SYS[k].sys.includes(o.sys)&&!(k==='drainage'&&svcIsCond(o,f.objs)));
  return A.filter(f=>k==='air'?f.R.some(q=>DS_AIR.includes(q.kind)&&q.area>=1.5)&&!has(f,k):k==='exhaust'?f.R.some(q=>DS_EXH.includes(q.kind))&&!has(f,k):k==='water'?f.objs.some(isSan)&&!has(f,k):k==='drainage'?f.i>0&&f.objs.some(o=>isSan(o)||o.shape==='dft')&&!has(A[f.i-1],k):f.R.some(q=>DS_WET.includes(q.kind)&&q.area>=0.8)&&!has(f,k)).map(f=>f.name)}
/* ---- checks for the design review ----
   What the plan alone can show: rooms with no air, toilets with no exhaust, rooms with no sprinkler cover, fittings with no water or drain, ends that touch
   nothing, drains outside the fall, headroom, drains over rooms they must keep out of. Clashes are the clash check's own */
var REVIEW_CHECKS=REVIEW_CHECKS||[];
const dsDisc=s=>({sa:'mech',ra:'mech',ea:'mech',chw:'mech',dw:'plumb',dr:'plumb',spm:'fire',spb:'fire'})[s]||null;
const dsFix=(k,f)=>({cmds:[{do:'design_services',system:k,floors:[f]}]});
const dsMid=q=>{const c=centroid(q.pts);return[Math.round(c[0]),Math.round(c[1])]};
/* one issue for a whole floor with none of a system; one for each room or fitting once the floor has some */
function dsIssues(id,disc,sev,rule,k,miss,has,what){return miss.length?has?miss.map(m=>({id:`${id}:${m.f}:${m.id}`,disc,sev,rule,floor:m.f,ids:[m.id],at:m.at,text:what(m.f,[m]),fix:null})):[{id:`${id}:${miss[0].f}`,disc,sev,rule,floor:miss[0].f,ids:miss.map(m=>m.id),at:miss[0].at,text:what(miss[0].f,miss),fix:dsFix(k,miss[0].f)}]:[]}
const dsNames=(L,n)=>[...new Set(L.map(m=>m.name))].slice(0,n||6).join(', ')+(new Set(L.map(m=>m.name)).size>(n||6)?' and more':'');
const dsHasOf=(objs,k)=>objs.some(o=>svcRun(o)&&svcHas(o.sys)&&DS_SYS[k].sys.includes(o.sys));
const dsHeight=()=>{const st=levelStack(S.bld);return S.bld.levels.reduce((a,l,i)=>l.kind!=='B'?Math.max(a,st[i].ffl):a,0)};
REVIEW_CHECKS.push(
  {id:'mech.air',disc:'mech',run:()=>dsEach((objs,f)=>{const R=dsRooms(objs),D=objs.filter(o=>o.shape==='ddf'),miss=R.filter(q=>DS_AIR.includes(q.kind)&&q.area>=1.5&&!D.some(d=>pointInPoly(d.x,d.y,q.pts))).map(q=>({f,id:q.id,name:q.name,at:dsMid(q)}));
    return dsIssues('mech.air','mech','should','SVC-D05',"air",miss,dsHasOf(objs,'air'),(f,L)=>`${f}: no supply air in ${dsNames(L)}. Rule SVC-D05 asks for openings of at least 5% of the floor area, or mechanical ventilation or air-conditioning.`)}).flat()},
  {id:'mech.exhaust',disc:'mech',run:()=>dsEach((objs,f)=>{const D=objs.filter(o=>o.shape==='deg'),miss=dsRooms(objs).filter(q=>q.kind==='wet'&&!D.some(d=>pointInPoly(d.x,d.y,q.pts))).map(q=>({f,id:q.id,name:q.name,at:dsMid(q)}));
    return dsIssues('mech.exhaust','mech','should','MEC-50','exhaust',miss,dsHasOf(objs,'exhaust'),(f,L)=>`${f}: no exhaust from ${dsNames(L)}. Rule MEC-50 asks for mechanical ventilation, or openings of at least 5% of the floor, in toilets open to the public.`)}).flat()},
  {id:'fire.cover',disc:'fire',run:()=>{const tall=dsHeight()>24000,any=dsEach(o=>o.some(q=>q.shape==='dsp')).some(Boolean);return dsEach((objs,f,i,l)=>{const base=l.kind==='B';if(!tall&&!base&&!any)return[];const H=objs.filter(o=>o.shape==='dsp'),far=dsVal('head')/Math.SQRT2+250,miss=[];
      dsRooms(objs).filter((q,i2,R)=>DS_WET.includes(q.kind)&&q.area>=0.8).forEach((q,i2,Q)=>{const n=[],s=Math.max(400,Math.min(1000,Math.sqrt(q.area)*250));for(let x=q.bb.x0+s/2;x<q.bb.x1;x+=s)for(let y=q.bb.y0+s/2;y<q.bb.y1;y+=s)if(pointInPoly(x,y,q.pts)&&!H.some(h=>Math.hypot(h.x-x,h.y-y)<=far&&pointInPoly(h.x,h.y,q.pts)))n.push([x,y]);
        if(n.length)miss.push({f,id:q.id,name:q.name,at:[Math.round(n[0][0]),Math.round(n[0][1])]})});
      return dsIssues('fire.cover','fire',tall?'must':'should',tall?'MEC-04':base?'MEC-06':'',"sprinklers",miss,H.length>0,(f,L)=>`${f}: ${H.length?'part or all of':'no sprinklers in'} ${dsNames(L)}${H.length?` is further from a head than your setting of ${fmt(dsVal('head'))} between heads gives (a setting, not a rule)`:''}.${tall?' Rule MEC-04: every storey has sprinklers where the building is over 24 m (not homes).':base?' Rule MEC-06: basements have sprinklers.':''}`)}).flat()}},
  {id:'plumb.water',disc:'plumb',run:()=>dsEach((objs,f)=>{const E=[];objs.forEach(o=>{if(svcPiece(o)&&o.sys==='dw')E.push(o.pts[0],o.pts[1])});const miss=objs.filter(o=>isSan(o)&&!E.some(p=>svcInItem(o,p,50))).map(o=>({f,id:o.id,name:svcItemName(o),at:[Math.round(o.x),Math.round(o.y)]}));
    return dsIssues('plumb.water','plumb','should','','water',miss,E.length>0,(f,L)=>`${f}: no water pipe to ${L.length>1?L.length+' fittings: ':''}${dsNames(L)}.`)}).flat()},
  {id:'plumb.drainage',disc:'plumb',run:()=>{let low=null;return dsEach((objs,f,i)=>{const P=low;low=objs;if(!i)return[];const D=P.filter(o=>svcPiece(o)&&o.sys==='dr');const miss=objs.filter(o=>(isSan(o)||o.shape==='dft')&&!D.some(r=>svcSegItem(o,r.pts[0],r.pts[1],r.w/2))).map(o=>({f,id:o.id,name:svcItemName(o),at:[Math.round(o.x),Math.round(o.y)]}));
    return dsIssues('plumb.drainage','plumb','should','SVC-D18','drainage',miss,D.length>0,(f,L)=>`${f}: no drain under ${L.length>1?L.length+' fittings: ':''}${dsNames(L)}. The pipe is drawn on the floor below, under the slab.`)}).flat()}},
  {id:'plumb.falls',disc:'plumb',run:()=>svcFallAll().flatMap(F=>F.list.map(c=>({id:`plumb.falls:${F.name}:${c.id}`,disc:'plumb',sev:'must',rule:c.cond?'SVC-D23':'SVC-D18',floor:F.name,ids:[c.id],at:[Math.round(c.x),Math.round(c.y)],text:`${F.name}: ${c.txt}.`,fix:null})))},
  {id:'plumb.over',disc:'plumb',run:()=>dsEach((objs,f)=>{const R=dsRooms(objs),out=[];objs.forEach(o=>{if(!svcPiece(o)||o.sys!=='dr'||svcIsCond(o,objs))return;for(const t of[0.02,0.25,0.5,0.75,0.98]){const x=o.pts[0][0]+(o.pts[1][0]-o.pts[0][0])*t,y=o.pts[0][1]+(o.pts[1][1]-o.pts[0][1])*t,q=R.at(x,y);if(q&&['elec','tank','pantry'].includes(q.kind)){out.push({id:`plumb.over:${f}:${o.id}`,disc:'plumb',sev:'must',rule:'SVC-D21',floor:f,ids:[o.id,q.id],at:[Math.round(x),Math.round(y)],text:`${f}: a drain runs over ${q.name}. Rule SVC-D21 keeps sanitary pipes away from above switchgear, water tanks and places where food is prepared.`,fix:null});break}}});return out}).flat()},
  {id:'mep.ends',disc:'mech',run:()=>{const by=new Map();dsEach((objs)=>objs.forEach(o=>{if(svcRun(o))by.set(o.id,o.sys)}));return svcEndsAll().flatMap(F=>F.list.map(c=>[c,null]).concat((F.plan||[]).map(c=>[c,c.nodrop?null:{cmds:[{do:'go_floor',floor:F.name},{do:'drop',id:c.id}]}])).filter(([c])=>dsDisc(by.get(c.id))).map(([c,fix])=>({id:`mep.ends:${F.name}:${c.id}:${c.e}`,disc:dsDisc(by.get(c.id)),sev:'should',rule:'',floor:F.name,ids:[c.id],at:[Math.round(c.x),Math.round(c.y)],text:`${F.name}: ${c.txt}.`,fix})))}},
  /* a system joined up in itself but cut off from its riser or plant: every end touches something, so the ends check cannot see it */
  {id:'mep.source',disc:'mech',run:()=>dsEach((objs,f)=>{const P=objs.filter(o=>svcPiece(o)&&dsDisc(o.sys)),src=objs.filter(o=>isRiser(o)||SVC_PLANT[o.code]),up=P.map((_,i)=>i),fd=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i},fed=new Set();
    const near=(p,o)=>{const[a,b]=o.pts,dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy,t=L?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L)):0;return Math.hypot(a[0]+dx*t-p[0],a[1]+dy*t-p[1])<=Math.max(50,(+o.w||0)/2)};
    P.forEach((o,i)=>P.forEach((q,j)=>{if(i!==j&&svcFam(o.sys)===svcFam(q.sys)&&fd(i)!==fd(j)&&o.pts.some(p=>near(p,q)))up[fd(i)]=fd(j)}));
    P.forEach((o,i)=>{if(src.some(s=>(isRiser(s)?svcFam(svcSys(s))===svcFam(o.sys):SVC_PLANT[s.code].includes(o.sys))&&o.pts.some(p=>svcInItem(s,p,Math.max(50,(+o.w||0)/2)))))fed.add(fd(i))});const G=new Map();P.forEach((o,i)=>{const r=fd(i);if(!fed.has(r))G.set(r,(G.get(r)||[]).concat(o))});
    return[...G.values()].map(L=>({id:`mep.source:${f}:${L[0].id}`,disc:dsDisc(L[0].sys),sev:'should',rule:'',floor:f,ids:L.map(o=>o.id),at:L[0].pts[0].map(Math.round),text:`${f}: ${L.length} ${L.length>1?'pieces':'piece'} of ${SVC_SYS[L[0].sys].n.toLowerCase()} joined to no riser and no plant.`,fix:null}))}).flat()},
  {id:'mep.headroom',disc:'mech',run:()=>{const by=new Map();dsEach((objs)=>objs.forEach(o=>{if(svcRun(o))by.set(o.id,o.sys);else if(isDev(o))by.set(o.id,devSysOf(o))}));return svcHeadAll().flatMap(F=>F.list.filter(c=>dsDisc(by.get(c.id))).map(c=>({id:`mep.headroom:${F.name}:${c.id}`,disc:dsDisc(by.get(c.id)),sev:'must',rule:SVC_HEAD.rule,floor:F.name,ids:[c.id],at:[Math.round(c.x),Math.round(c.y)],text:`${F.name}: ${c.txt} is ${fmt(Math.round(c.h))} above the floor; rule ARC-51 asks for at least ${fmt(SVC_HEAD.min)}.`,fix:null})))}});
/* ---- the buttons, in the Services tool's Details: the same job without the AI ---- */
function dsHTML(){const f=(k,ph)=>`<label>${DS_SET[k].n}<input type="number" inputmode="decimal" style="min-height:44px!important" data-ds="${k}" value="${P.svc&&P.svc.des&&P.svc.des[k]!=null?P.svc.des[k]:''}" placeholder="${DS_SET[k].v==null?ph:DS_SET[k].v}" min="${DS_SET[k].min}" max="${DS_SET[k].max}"></label>`,bt=(k,t)=>`<button class="btn sm" type="button" data-dsgo="${k}" style="min-height:44px!important">${t}</button>`;
  return`<div class="sec">Lay out from the plan</div><p class="muted">Draws whole systems from the rooms and fittings: mains, branches, risers, devices and drops, joined and offset where they cross. Name rooms so it knows them (Corridor, Toilet, Pantry, Plant room).</p>
    <div class="fld"><label class="full">Floors<select data-ds="floors" style="min-height:44px!important"><option value="all"${dsWhere==='all'?' selected':''}>Every floor</option><option value="this"${dsWhere==='this'?' selected':''}>This floor</option></select></label><label class="full" style="display:flex;flex-direction:row;align-items:center;gap:8px;min-height:44px"><input type="checkbox" data-ds="replace" style="width:auto"${dsRep?' checked':''}> Replace what is drawn</label></div>
    <div class="row" style="flex-wrap:wrap;gap:6px">${bt('all','All systems')}${bt('air','Ducts')}${bt('exhaust','Exhaust')}${bt('water','Water')}${bt('drainage','Drainage')}${bt('sprinklers','Sprinklers')}</div>
    <div class="fld" style="margin-top:8px">${f('head')}${f('diff')}${f('branch')}${f('lps','not set')}${f('ach','not set')}${f('vel','not set')}</div>
    <p class="muted">Grey numbers are starting values, not rules. Ducts are sized only when you type an air flow and a speed. ${DS_ADV}</p>${dsLast?`<div class="muted" data-dsout style="white-space:pre-line;border-left:3px solid var(--line);padding-left:8px">${esc(dsLast)}</div>`:''}${/* the tool's own bar lies over the foot of the sheet on a phone */document.documentElement.classList.contains('touch')?'<div style="height:72px"></div>':''}`}
var dsWhere='all',dsRep=false;
/* one button: one undo step */
function dsRun(k,where){if(roofMode){toast('Go to a floor first: services are laid out on floors');return null}const snap=snapState();let r;try{r=designServices({systems:k==='all'?null:[k],floors:where==='this'?[bldLevel(S).id]:null,replace:dsRep})}catch(e){console.error(e);toast('Services were not laid out: '+e.message);return null}
  dsLast=r.lines.join('\n');const n=r.floors.reduce((a,f)=>a+f.runs,0);if(JSON.stringify(r.floors)!=='[]'){pushPast(snap);future=[];markDirty()}sel=new Set();clashDirty=true;render();renderInspector();renderFloorUI();schedule3D();
  toast(n?`${n} runs drawn on ${new Set(r.floors.filter(f=>f.runs).map(f=>f.floor)).size} floor(s), ${r.clashes?r.clashes+' clashes left in Checks':'no clashes'}. Undo takes it all back`:'Nothing was drawn: the reason is in Details');return r}
$('#p-sel').addEventListener('click',e=>{const b=e.target.closest('[data-dsgo]');if(b)dsRun(b.dataset.dsgo,dsWhere)});
$('#p-sel').addEventListener('change',e=>{const t=e.target,k=t.dataset&&t.dataset.ds;if(!k)return;if(k==='floors'){dsWhere=t.value;return}if(k==='replace'){dsRep=t.checked;return}const D=DS_SET[k],n=num(t.value,NaN),s=P.svc=P.svc||{},d=s.des=s.des||{};if(t.value===''||!(n>=D.min&&n<=D.max)){if(t.value!=='')toast(`${D.n}: from ${D.min} to ${D.max}`);delete d[k];t.value=''}else d[k]=n;savePrefs()});
