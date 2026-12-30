/* ================= services: hard clashes (goal step G2) ================= */
/* Owner's backlog item G2, 19 Dec 2026: "a pipe through a duct, or a tray across a grille, is found, listed and shown, with a count per floor".
   GEOMETRY ONLY. A hard clash is two solids that really overlap, by more than SVC_CLASH_TOL in every direction. That number is a tolerance for
   rounding in the arithmetic, not a clearance: nothing here asks for a gap between services, and no rule from any code is used.
   The solids are the ones the 3D view draws (448-services.js svcBoxes, svcSetBoxes; 451-devices.js devLevel):
     a run       a straight piece: a box, or for a pipe a cylinder along its centre line, from its underside to its top. A piece that falls is cut
                 along its length into short solids that each drop no more than SVC_CLASH_STEP, so a clash at its low end is found and one at its high end is not;
                 a joint (a branch that ends on it) is judged on the whole piece's outline (PJ)
     a set       the short vertical piece where two pieces of one system meet at different levels
     a fitting   a 45° or curved change of level or bend (459-services-bends.js): short slices along its centre line, each the outline of its corners on
                 plan and its height range, so a sloped or curved part is found where it is and not where the square step would have been
     a riser     this floor's piece of it, floor to floor (floor to slab soffit on its top floor), as drawn on the plan
     a device    its box on the plan, from its underside to its top (a sprinkler head is a small upright cylinder)
     structure   columns (round or square) and cores (stairs and lifts), floor to slab soffit. Shafts are left out: services are meant to be in them
     the slab    a run or device whose top is above the slab soffit is through the slab above
     a ceiling   a room's ceiling (its own false ceiling, or the floor's ceiling where the room has it) is a level plane over the room; a run that it
                 cuts (underside below it, top above it) clashes with it. Devices are left out: a diffuser or a sprinkler head sits in the ceiling
   Not clashes: a device and the run it sits on (devSync's link, or the piece of the same line next to it); two pieces of one system that meet end to end
   or where one ends on the other (a bend, a set, a branch); a riser and a run of its own system that ends in it. Sprinkler main and branch count as
   one system for these joints. Everything else that overlaps is listed, systems hidden in Tags included (the row says so).
   Worked out only when the plan has changed (svcCC), with a grid so that a floor with 300 runs takes a few milliseconds. */
const SVC_CLASH_TOL=1,SVC_CLASH_STEP=4;
var svcClashDirty=true,svc3DIds=new Set();
const svcCC={act:null,actKey:'',oth:null,othKey:''};
/* cable trunking that branches off a cable tray is one system with it, as a sprinkler branch is with its main (22 Dec 2026) */
const svcFam=k=>k==='spb'||k==='spm'?'sp':k==='tr'?'ct':k;
/* ---- plan geometry ---- */
const svcCcBB=P=>bboxPts(P);
/* how deep two convex outlines overlap: the least overlap of their shadows on every edge's normal (below 0 when they are apart) */
function svcCcDepth(A,B){let d=Infinity;for(const Q of[A,B])for(let i=0;i<Q.length;i++){const p=Q[i],q=Q[(i+1)%Q.length],nx=q[1]-p[1],ny=p[0]-q[0],L=Math.hypot(nx,ny);if(L<1e-9)continue;let a0=Infinity,a1=-Infinity,b0=Infinity,b1=-Infinity;
  A.forEach(v=>{const t=(v[0]*nx+v[1]*ny)/L;if(t<a0)a0=t;if(t>a1)a1=t});B.forEach(v=>{const t=(v[0]*nx+v[1]*ny)/L;if(t<b0)b0=t;if(t>b1)b1=t});const o=Math.min(a1,b1)-Math.max(a0,b0);if(o<d)d=o}return d}
/* the part of one convex outline inside another (Sutherland and Hodgman), for where to put the marker */
function svcCcClip(A,B){const sg=B.reduce((s,p,i)=>{const q=B[(i+1)%B.length];return s+p[0]*q[1]-q[0]*p[1]},0)>=0?1:-1;let out=A.slice();
  for(let i=0;i<B.length&&out.length;i++){const p=B[i],q=B[(i+1)%B.length],side=v=>sg*((q[0]-p[0])*(v[1]-p[1])-(q[1]-p[1])*(v[0]-p[0])),inp=out;out=[];
    for(let j=0;j<inp.length;j++){const c=inp[j],n=inp[(j+1)%inp.length],sc=side(c),sn=side(n);if(sc>=0)out.push(c);if((sc>=0)!==(sn>=0)){const t=sc/(sc-sn);out.push([c[0]+(n[0]-c[0])*t,c[1]+(n[1]-c[1])*t])}}}return out}
function svcCcSegSeg(a,b,c,d){const r=[b[0]-a[0],b[1]-a[1]],s=[d[0]-c[0],d[1]-c[1]],den=r[0]*s[1]-r[1]*s[0];if(Math.abs(den)>1e-12){const t=((c[0]-a[0])*s[1]-(c[1]-a[1])*s[0])/den,u=((c[0]-a[0])*r[1]-(c[1]-a[1])*r[0])/den;if(t>=0&&t<=1&&u>=0&&u<=1)return 0}
  return Math.min(segDist(a[0],a[1],c,d),segDist(b[0],b[1],c,d),segDist(c[0],c[1],a,b),segDist(d[0],d[1],a,b))}
/* the plan distance between two cores: an outline (poly), a centre line (seg) or a point (pt) */
function svcCcDist(A,B){const segs=C=>C.t==='poly'?C.P.map((p,i)=>[p,C.P[(i+1)%C.P.length]]):C.t==='seg'?[[C.a,C.b]]:[[C.p,C.p]],pts=C=>C.t==='poly'?C.P:C.t==='seg'?[C.a,C.b]:[C.p];
  if(A.t==='poly'&&pts(B).some(p=>pointInPoly(p[0],p[1],A.P)))return 0;if(B.t==='poly'&&pts(A).some(p=>pointInPoly(p[0],p[1],B.P)))return 0;
  let d=Infinity;for(const s of segs(A))for(const t of segs(B)){const v=svcCcSegSeg(s[0],s[1],t[0],t[1]);if(v<d)d=v;if(!d)return 0}return d}
/* an item's outline on the plan, as it is drawn: w along its own x, d along its own y, turned by r */
function svcCcItemPoly(o){const g=(o.r||0)*Math.PI/180,c=Math.cos(g),s=Math.sin(g),hw=o.w/2,hd=o.d/2;return[[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]].map(([x,y])=>[o.x+x*c-y*s,o.y+x*s+y*c])}
/* ---- the solids on one floor (the objects in S.objs, at the levels svcCeil and svcSoffit give) ---- */
function svcCcSolids(){const ceil=svcCeil(),sof=svcSoffit(),J=svcJoints(ceil),out=[];
  S.objs.forEach(o=>{
    if(svcRun(o)){const sys=svcSys(o);svcBoxes(o,ceil,0,J).forEach(b=>{const k=b.w/2,n=b.n,rnd=b.shape==='round',rise=b.rise||0,d0=-(b.e0||0),d1=b.len+(b.e1||0),pt=d=>[b.a[0]+b.u[0]*d,b.a[1]+b.u[1]*d],bot=d=>b.za+(b.len?rise*d/b.len:0),
      N=rise?Math.max(1,Math.min(200,Math.ceil(Math.abs(rise)*(d1-d0)/Math.max(1,b.len)/SVC_CLASH_STEP))):1,A0=pt(d0),E0=pt(d1),PJ=N>1?[[A0[0]+n[0]*k,A0[1]+n[1]*k],[E0[0]+n[0]*k,E0[1]+n[1]*k],[E0[0]-n[0]*k,E0[1]-n[1]*k],[A0[0]-n[0]*k,A0[1]-n[1]*k]]:null;
      for(let i=0;i<N;i++){const s0=d0+(d1-d0)*i/N,s1=d0+(d1-d0)*(i+1)/N,a=pt(s0),e=pt(s1),P=[[a[0]+n[0]*k,a[1]+n[1]*k],[e[0]+n[0]*k,e[1]+n[1]*k],[e[0]-n[0]*k,e[1]-n[1]*k],[a[0]-n[0]*k,a[1]-n[1]*k]],
        z0=rise?Math.min(bot(s0),bot(s1)):b.z0,z1=rise?Math.max(bot(s0),bot(s1))+b.h:b.z1;
        out.push({k:'run',o,id:o.id,sys,P,z0,z1,r:rnd?b.w/2:0,C:rnd?{t:'seg',a,b:e,z0:z0+b.h/2,z1:z1-b.h/2}:{t:'poly',P,z0,z1},ends:[o.pts[0],o.pts[o.pts.length-1]],seg:rise?[a,e]:null,PJ,area:b.w*b.h})}})}
    else if(isRiser(o)){const sys=svcSys(o),rnd=!!SVC_SYS[sys].round,st=S.bld?levelStack(S.bld):null,li=S.bld?S.bld.levels.indexOf(svcCcLv||bldLevel(S)):0,[,hi]=S.bld?coreRange(S.bld,o):[0,0],h=st&&st[li]&&li<hi?st[li].ftf:sof,P=svcCcItemPoly(o);
      out.push({k:'riser',o,id:o.id,sys,P,z0:0,z1:h,r:rnd?o.w/2:0,C:rnd?{t:'pt',p:[o.x,o.y],z0:0,z1:h}:{t:'poly',P,z0:0,z1:h},area:o.w*o.d})}
    else if(isDev(o)){const sys=devSysOf(o),lv=devLevel(o,sof),P=svcCcItemPoly(o),rnd=o.shape==='dsp';
      out.push({k:'dev',o,id:o.id,sys,P,z0:lv.bot,z1:lv.top,r:rnd?Math.min(o.w,o.d)/2:0,C:rnd?{t:'pt',p:[o.x,o.y],z0:lv.bot,z1:lv.top}:{t:'poly',P,z0:lv.bot,z1:lv.top},area:o.w*o.d})}
    else if(isBeam(o))out.push(strBeamSolid(o,sof));
    else if(isCol(o)||(isCore(o)&&o.shape!=='shaft')){const P=svcCcItemPoly(o),top=isCol(o)&&o.h>0?+o.h:sof,rnd=o.shape==='colr';
      out.push({k:isCol(o)?'col':'core',o,id:o.id,P,z0:0,z1:top,r:rnd?o.w/2:0,C:rnd?{t:'pt',p:[o.x,o.y],z0:0,z1:top}:{t:'poly',P,z0:0,z1:top},area:Infinity})}});
  svcSetBoxes(ceil,0,J).forEach(b=>{const P=b.plan,rnd=b.shape==='round';out.push({k:'set',id:b.ids[0],ids:b.ids,sys:b.sys,P,z0:b.z0,z1:b.z1,r:rnd?b.w/2:0,C:rnd?{t:'pt',p:[b.cx,b.cy],z0:b.z0,z1:b.z1}:{t:'poly',P,z0:b.z0,z1:b.z1},area:b.w*b.d})});
  /* a 45° or curved fitting, in short slices along it (459-services-bends.js) */out.push(...svcFitSolids(J));
  /* a drop is a vertical piece of its run (457-services-drops.js) */svcDropBoxes(ceil,0,J).forEach(b=>{const P=b.plan,rnd=b.shape==='round';out.push({k:'set',drop:true,qn:b.qn,id:b.ids[0],ids:b.ids,sys:b.sys,P,z0:b.z0,z1:b.z1,r:rnd?b.w/2:0,C:rnd?{t:'pt',p:[b.cx,b.cy],z0:b.z0,z1:b.z1}:{t:'poly',P,z0:b.z0,z1:b.z1},area:b.w*b.d})});
  out.forEach(s=>{s.bb=svcCcBB(s.P)});return{out,ceil,sof}}
var svcCcLv=null;
/* is this pair a joint rather than a clash */
/* two pieces of one system lying along each other for more than a short stretch: a doubled run (one drawn over another), never a joint
   (Monday AI run, 21 Dec 2026: the AI redrew five sprinkler branches without deleting the old ones; each pair counted as joined, so nothing was
   listed, and every dip under the duct then hit the copy) */
function svcCcDoubled(A,B){if(A.k!=='run'||B.k!=='run'||svcFam(A.sys)!==svcFam(B.sys))return false;const a0=A.o.pts[0],a1=A.o.pts[A.o.pts.length-1],b0=B.o.pts[0],b1=B.o.pts[B.o.pts.length-1];
  const dx=a1[0]-a0[0],dy=a1[1]-a0[1],L=Math.hypot(dx,dy);if(L<1)return false;const ux=dx/L,uy=dy/L,ex=b1[0]-b0[0],ey=b1[1]-b0[1],M=Math.hypot(ex,ey);if(M<1)return false;
  if(Math.abs(ux*ey-uy*ex)/M>0.02)return false;const off=p=>Math.abs((p[0]-a0[0])*uy-(p[1]-a0[1])*ux),w=Math.max(+A.o.w||0,+B.o.w||0,25);if(off(b0)>w/2||off(b1)>w/2)return false;
  const t=p=>(p[0]-a0[0])*ux+(p[1]-a0[1])*uy,s0=Math.min(t(b0),t(b1)),s1=Math.max(t(b0),t(b1)),ov=Math.min(L,s1)-Math.max(0,s0);return ov>Math.max(2*w,100)}
function svcCcJoint(A,B,runEnds){const key=p=>Math.round(p[0])+'|'+Math.round(p[1]);if(svcCcDoubled(A,B))return false;
  if(A.k==='set'&&B.k==='set'&&A.ids.some(i=>B.ids.includes(i)))return true;
  for(const[X,Y]of[[A,B],[B,A]]){
    if(X.k==='set'&&Y.k==='run'&&X.ids.includes(Y.id))return true;
    /* a vertical piece (a set or a drop) that meets its own system's riser or its own system's fitting: that is where it connects (Monday AI run,
       21 Dec 2026: the services cases listed a sprinkler main's vertical piece through its own riser, and a drain's drop through its own cleanout) */
    if(X.k==='set'&&(Y.k==='riser'||Y.k==='dev')&&svcFam(X.sys)===svcFam(Y.sys))return true;
    /* a fitting on a run of its own system, linked or not: a return grille on the return air duct is connected, not a clash */
    if(X.k==='dev'&&Y.k==='run'&&svcFam(Y.sys)===svcFam(X.sys))return true;
    /* a device and its run, or the piece of the same line it touches at a bend */
    if(X.k==='dev'&&Y.k==='run'){const on=X.o.on;if(on===Y.id)return true;if(on&&svcFam(Y.sys)===svcFam(X.sys)){const E=runEnds.get(on);if(E&&Y.ends.some(p=>E.has(key(p))))return true}}
    /* a run that ends in or on another solid of its own system: a bend, a set, a branch, its riser. A cable tray comes to its riser in a short piece from the middle and goes on in one that ends just beside it: within half its own width of the outline of the riser of its own system it is joined too (a hotel for 70: 120 mm, 30 Dec 2026) */
    if(X.k==='run'&&(Y.k==='run'||Y.k==='set'||Y.k==='riser')&&svcFam(X.sys)===svcFam(Y.sys)&&X.ends.some(p=>Y.k==='run'&&Y.ends.some(q=>Math.abs(p[0]-q[0])<1&&Math.abs(p[1]-q[1])<1)||svcCcIn(p,Y.PJ?{P:Y.PJ}:Y)||Y.k==='riser'&&X.sys===Y.sys&&Y.P.some((q,i)=>segDist(p[0],p[1],q,Y.P[(i+1)%Y.P.length])<=(+(X.o&&X.o.w)||0)/2)))return true}
  return false}
/* p in or on the outline of Y. Far from the box round it needs no measuring */
const svcCcIn=(p,Y)=>!svcCcOut(p[0],p[1],Y.P)&&(pointInPoly(p[0],p[1],Y.P)||Y.P.some((q,i)=>segDist(p[0],p[1],q,Y.P[(i+1)%Y.P.length])<=SVC_CLASH_TOL));
function svcCcOut(x,y,P){const m=SVC_CLASH_TOL+1,n=P.length;let a=0,b=0,c=0,d=0;for(let i=0;i<n;i++){const q=P[i];if(q[0]>x+m)a++;if(q[0]<x-m)b++;if(q[1]>y+m)c++;if(q[1]<y-m)d++}return a===n||b===n||c===n||d===n}
/* the overlap test: levels, outlines on plan, and for anything round the true distance between centre lines */
/* a fitting (459-services-bends.js) is one solid made of slices: where the whole is near, each slice is tested */
function svcCcHit(A,B){if(!A.parts&&!B.parts)return svcCcHit1(A,B);const T=SVC_CLASH_TOL;if(Math.min(A.z1,B.z1)-Math.max(A.z0,B.z0)<=T||Math.min(A.bb.x1,B.bb.x1)-Math.max(A.bb.x0,B.bb.x0)<=T||Math.min(A.bb.y1,B.bb.y1)-Math.max(A.bb.y0,B.bb.y0)<=T)return null;
  for(const a of A.parts||[A])for(const b of B.parts||[B]){const h=svcCcHit1(a,b);if(h)return h}return null}
function svcCcHit1(A,B){const T=SVC_CLASH_TOL;if(Math.min(A.z1,B.z1)-Math.max(A.z0,B.z0)<=T)return null;if(Math.min(A.bb.x1,B.bb.x1)-Math.max(A.bb.x0,B.bb.x0)<=T||Math.min(A.bb.y1,B.bb.y1)-Math.max(A.bb.y0,B.bb.y0)<=T)return null;
  if(svcCcDepth(A.P,B.P)<=T)return null;
  if(A.r||B.r){const dz=Math.max(0,A.C.z0-B.C.z1,B.C.z0-A.C.z1),d=Math.hypot(svcCcDist(A.C,B.C),dz);if(A.r+B.r-d<=T)return null}
  const Q=svcCcClip(A.P,B.P),c=Q.length?Q.reduce((s,p)=>[s[0]+p[0]/Q.length,s[1]+p[1]/Q.length],[0,0]):[(Math.max(A.bb.x0,B.bb.x0)+Math.min(A.bb.x1,B.bb.x1))/2,(Math.max(A.bb.y0,B.bb.y0)+Math.min(A.bb.y1,B.bb.y1))/2];
  return{x:c[0],y:c[1],z:(Math.max(A.z0,B.z0)+Math.min(A.z1,B.z1))/2}}
/* plain names, as the user sees them */
function svcCcName(X){const T=X.sys?SVC_SYS[X.sys]:null;
  if(X.k==='run'){const o=X.o;return T.n+' '+svcSize(X.sys,Math.max(20,+o.w||150),Math.max(20,+o.h||100))}
  if(X.k==='set'){const o=byId(X.id);return T.n+(o?' '+svcSize(X.sys,Math.max(20,+o.w||150),Math.max(20,+o.h||100)):'')+(X.drop?', drop to '+X.qn:X.fit==='set'?', change of level':X.fit==='bend'?', bend':', vertical piece')}
  if(X.k==='riser')return T.n.replace(/ (duct|pipe)$/,'')+' riser '+svcSize(X.sys,X.o.w,X.o.d);
  if(X.k==='dev')return SVC_DEV[X.o.shape].n+' ('+T.code+')';
  if(X.k==='beam')return'beam '+beamText(X.o);
  return X.o.name||(X.k==='col'?'Column':'Core')}
/* every hard clash on the floor in S.objs: [{a, b, x, y, z, kind, txt, hidden}] (b is a room's id for a ceiling, absent for the slab) */
function svcClashFloor(){const t0=performance.now(),{out:L,sof,ceil}=svcCcSolids(),res=[],seen=new Set(),runEnds=new Map(),key=p=>Math.round(p[0])+'|'+Math.round(p[1]);
  L.forEach(s=>{if(s.k==='run'){let E=runEnds.get(s.id);if(!E)runEnds.set(s.id,E=new Set());s.ends.forEach(p=>E.add(key(p)))}});
  const svc=s=>s.k!=='col'&&s.k!=='core'&&s.k!=='beam',shown=s=>!svc(s)||svcShown(s.sys),add=(A,B,h)=>{if(!svc(A)||(svc(B)&&B.area<A.area)){const t=A;A=B;B=t}const k=[A.id,B.id].sort().join('|');if(seen.has(k))return;seen.add(k);
    res.push({a:A.id,b:B.id,x:h.x,y:h.y,z:h.z,kind:svc(B)?'svc':B.k,txt:svcCcName(A)+(svcCcDoubled(A,B)?' drawn over ':' through ')+svcCcName(B),hidden:!shown(A)||!shown(B)})};
  const test=(A,B)=>{if(A.id===B.id||(!svc(A)&&!svc(B))||svcCcJoint(A,B,runEnds))return;const h=svcCcHit(A,B);if(h)add(A,B,h)};
  /* a grid finds the neighbours; each pair is tested once, in the cell where their overlap starts */
  const CS=2000,cx=v=>Math.floor(v/CS),grid=new Map(),big=[];
  L.forEach((A,i)=>{A.i=i;const u=A.bb;if((cx(u.x1)-cx(u.x0)+1)*(cx(u.y1)-cx(u.y0)+1)>400){big.push(A);return}for(let x=cx(u.x0);x<=cx(u.x1);x++)for(let y=cx(u.y0);y<=cx(u.y1);y++){const k=x+','+y;let c=grid.get(k);if(!c)grid.set(k,c=[]);c.push(A)}});
  grid.forEach((c,k)=>{if(c.length<2)return;const[gx,gy]=k.split(',').map(Number);for(let i=0;i<c.length;i++)for(let j=i+1;j<c.length;j++){const A=c[i],B=c[j];if(cx(Math.max(A.bb.x0,B.bb.x0))!==gx||cx(Math.max(A.bb.y0,B.bb.y0))!==gy)continue;test(A.i<B.i?A:B,A.i<B.i?B:A)}});
  big.forEach(A=>L.forEach(B=>{if(B===A||(big.includes(B)&&B.i<A.i))return;test(A,B)}));
  /* the slab above, and the ceilings of the rooms */
  const rooms=S.objs.filter(o=>o.t==='room'&&o.pts&&o.pts.length>2).map(r=>({r,c:roomCeil(r,ceil,sof),bb:bboxPts(r.pts)})).filter(x=>x.c.kind!=='open');
  /* and what hangs wholly under a ceiling without touching it: no clash, but seen from the room. One entry for each system in each room, kept beside the list (res.under). A lift or a shaft has no
     ceiling, and a piece under head height is in the headroom list already */const under=new Map(),bare=r=>/^(?:shaft|lift)$/.test(dsKind(r.name));
  L.forEach(A=>{if(!(A.k==='run'||(A.k==='dev'&&!isDevFloor(A.o))))return;const nm=svcCcName(A),hid=!svcShown(A.sys);
    if(A.z1>sof+SVC_CLASH_TOL&&!seen.has(A.id+'|slab')){seen.add(A.id+'|slab');const E=A.seg||A.ends,c=A.k==='run'?[(E[0][0]+E[1][0])/2,(E[0][1]+E[1][1])/2]:[A.o.x,A.o.y];res.push({a:A.id,x:c[0],y:c[1],z:sof,kind:'slab',txt:nm+' through the slab above',hidden:hid})}
    if(A.k!=='run')return;rooms.forEach(R=>{const h=R.c.h,cut=A.z1>h+SVC_CLASH_TOL;if(A.z0>=h-SVC_CLASH_TOL||(!cut&&(A.z0<SVC_HEAD.min||bare(R.r))))return;if(A.bb.x1<R.bb.x0||A.bb.x0>R.bb.x1||A.bb.y1<R.bb.y0||A.bb.y0>R.bb.y1)return;
      const a=(A.seg||A.ends)[0],b=(A.seg||A.ends)[1],N=32,inn=[];for(let i=0;i<=N;i++){const p=[a[0]+(b[0]-a[0])*i/N,a[1]+(b[1]-a[1])*i/N];if(pointInPoly(p[0],p[1],R.r.pts))inn.push(p)}if(!inn.length)return;if(!cut){const uk=R.r.id+'|'+A.sys,c=inn[Math.floor(inn.length/2)],mm=Math.round(h-A.z0);let u=under.get(uk);if(!u)under.set(uk,u={room:R.r.id,name:R.r.name||'a room',own:R.c.kind==='own',h:Math.round(h),sys:A.sys,ids:[],mm:0});if(!u.ids.includes(A.id))u.ids.push(A.id);if(mm>u.mm)Object.assign(u,{mm,x:c[0],y:c[1]});return}const k=A.id+'|'+R.r.id;if(seen.has(k))return;seen.add(k);
      const c=inn[Math.floor(inn.length/2)];res.push({a:A.id,b:R.r.id,x:c[0],y:c[1],z:h,kind:'ceil',txt:nm+' through the '+(R.c.kind==='own'?'false ceiling':'ceiling')+' of '+(R.r.name||'a room'),hidden:hid})})});
  res.sort((p,q)=>p.y-q.y||p.x-q.x);/* a piece that cuts the ceiling further on is in the list above */res.under=[...under.values()].map(u=>Object.assign(u,{ids:u.ids.filter(i=>!seen.has(i+'|'+u.room))})).filter(u=>u.ids.length).sort((p,q)=>q.mm-p.mm);res.ms=performance.now()-t0;return res}
/* ---- caching: the floor being edited is worked out again when anything changed on it (clashDirty, or a new plan revision); the other floors
   when the plan's revision or the floor being edited changes ---- */
const svcCcKey=()=>(typeof PLAN_REV!=='undefined'?PLAN_REV:0)+'|'+(S.bld?S.bld.active:'')+'|'+(roofMode?1:0)+'|'+(curTab?curTab.id:'');
function svcClashActive(){if(roofMode)return[];const k=svcCcKey();if(svcClashDirty||!svcCC.act||svcCC.actKey!==k){svcCC.act=svcClashFloor();svcCC.actKey=k;svcClashDirty=false}return svcCC.act}
/* what the services of a floor are judged by, besides what is on it: its heights, where its risers end, how levels and ceilings are set, and what is hidden in Tags */
const svcFloorKey=(l,c,v)=>{const b=S.bld,i=b.levels.indexOf(l),R=(b.cores||[]).filter(isRiser);return[floorKey(l.id),viewKey(),c,v,/* a riser is as high as the storey, or ends at the soffit on its last floor */R.length?levelStack(b)[i].ftf+':'+R.map(o=>coreRange(b,o)[1]>i?1:0).join(''):'',S.svz||0,S.oc||0,JSON.stringify(P.svc||0)].join('~')};
/* the clashes of a floor that is not open, kept by what they were worked out from */const svcClashKept=keepOf(200);
/* every floor: [{lid, name, list}], bottom floor first */
function svcClashAll(){ensureBld(S);const b=S.bld,nm=levelNames(b),act=roofMode?null:b.active,k=svcCcKey();
  if(!svcCC.oth||svcCC.othKey!==k){syncFloorOut(S);const keep=S.objs,m=new Map();try{floorsOnce(()=>b.levels.forEach(l=>{if(l.id===act)return;const objs=floorObjsOf(S,l.id);if(!objs)return;S.objs=objs;const c=lvVal(b,l,'ceiling');svcDatum={ceil:c,sof:c+Math.max(0,lvVal(b,l,'void'))};svcCcLv=l;m.set(l.id,svcClashKept(svcFloorKey(l,c,svcDatum.sof),svcClashFloor))}))}finally{S.objs=keep;svcDatum=null;svcCcLv=null}svcCC.oth=m;svcCC.othKey=k}
  return b.levels.map(l=>({lid:l.id,name:nm[l.id],list:l.id===act?svcClashActive():svcCC.oth.get(l.id)||[]})).map(f=>Object.assign(f,{under:f.list.under||[]}))}
/* in words: what hangs under which ceiling, and by how much */
function svcUnderSay(u){const n=u.ids.length;return`${SVC_SYS[u.sys]?SVC_SYS[u.sys].n:'Cable trunking'}: ${n} ${n===1?'piece hangs':'pieces hang'} below the ${u.own?'false ceiling':'ceiling'} of ${u.name} (${fmt(u.h)} mm), ${n===1?'':'the lowest '}by ${fmt(u.mm)} mm`}
const SVC_UNDER_DO='raise it, lower that ceiling, or leave the room open to the slab';
/* the ids the 3D view tints red, on the floor being edited. The Building view draws no services, so it tints nothing */
function svcClashIdSet(){const s=new Set(),put=L=>L.forEach(c=>{s.add(c.a);/* and the column, the core or the beam it runs through (backlog, 20 Dec 2026) */if(c.kind==='svc'||c.kind==='col'||c.kind==='core'||c.kind==='beam')s.add(c.b)});if(!bldView)put(svcClashActive());return s}
/* a red version of a colour, for a clashing piece in 3D */
function svcRed(c){try{const h=String(c).replace('#',''),f=h.length===3?h.split('').map(x=>x+x).join(''):h,v=[0,2,4].map(i=>parseInt(f.slice(i,i+2),16)),m=[229,72,77];return'#'+v.map((x,i)=>Math.round(x*0.15+m[i]*0.85).toString(16).padStart(2,'0')).join('')}catch(e){return'#e5484d'}}
/* ---- the plan: a red ring with a cross at each clash on this floor ---- */
function svcClashSVG(){if(!P.clash||roofMode)return'';const L=svcClashActive();if(!L.length)return'';const r=fs(9),w=fs(2.2),q=r*0.55;
  return L.map((c,i)=>`<g class="svcc-m" data-svcc="${i}"><circle cx="${c.x}" cy="${c.y}" r="${r}" style="fill:rgba(229,72,77,.18);stroke:#e5484d;stroke-width:${w}"/><path d="M${c.x-q} ${c.y-q}L${c.x+q} ${c.y+q}M${c.x+q} ${c.y-q}L${c.x-q} ${c.y+q}" style="stroke:#e5484d;stroke-width:${w}"/></g>`).join('')}
/* ---- the Checks tab: a count per floor and a row for each clash ---- */
function svcClashHTML(){let F;try{F=svcClashAll()}catch(e){console.error(e);return''}const tot=F.reduce((a,f)=>a+f.list.length,0),has=S.objs.some(o=>svcRun(o)||isRiser(o)||isDev(o))||F.some(f=>f.list.length);
  let h=`<div class="pv-row ${!has?'na':tot?'bad':'ok'}"><span class="mk">${!has?'?':tot?'✗':'✓'}</span><span style="flex:1"><b>Clashes · services</b><br><span class="muted">${!has?'No services on this floor.':tot?`${tot} hard clash${tot>1?'es':''}: ${F.filter(f=>f.list.length).map(f=>f.name+' '+f.list.length).join(' · ')}`:'None found on any floor.'}</span></span></div>`;
  const und=F.filter(f=>f.under.length);if(und.length)h+=`<div class="pv-row bad" data-svcc-under><span class="mk">✗</span><span style="flex:1"><b>Below a ceiling · services</b>${und.map(f=>f.under.map(u=>`<br><span class="muted">${esc(f.name)} · ${esc(svcUnderSay(u))}</span>`).join('')).join('')}</span></div>`;
  if(!tot)return h;h+='<div class="svcc-list" data-svcc-list>';
  F.forEach(f=>{if(!f.list.length)return;h+=`<div class="sec" data-svcc-floor="${f.lid}">${esc(f.name)} · ${f.list.length} clash${f.list.length>1?'es':''}</div>`;
    const here=!roofMode&&f.lid===S.bld.active;
    f.list.forEach((c,i)=>{h+=`<button type="button" class="svcc-row" data-svcc-row="${i}" data-svcc-lid="${f.lid}" style="display:block;width:100%;min-height:44px;text-align:left;padding:8px 10px;margin:4px 0 0;border:1px solid var(--line,#ccc);border-left:4px solid #e5484d;border-radius:var(--r-m);background:transparent;color:inherit;font:inherit;cursor:pointer">${esc(c.txt)}, ${esc(f.name)}${c.hidden?' <span class="muted">· hidden in Tags</span>':''}</button>`+(here?svcOffWhyHTML(c)+svcClashFixHTML(c):'')})});
  const act=F.find(f=>!roofMode&&f.lid===S.bld.active);if(act&&act.list.some(c=>c.kind==='svc'||c.kind==='beam'))h+=svcOffsetBtnHTML();
  return h+`</div><p class="muted" style="margin-top:6px">Hard clashes only: solids that overlap. Nothing here checks a gap between services. Systems hidden in Tags still count. Click a row to select both and zoom to them. Pass under and Pass over move the first piece named, at that crossing only; Set level opens its level in Details. Offset all crossings does that for every pair of crossing runs on this floor: the smaller run dips under the other, and a run through a beam dips under the beam (drainage keeps its line), one Undo takes it all back.</p>`}
/* the fixes offered on a clash row of the open floor (owner, 20 Dec 2026: "ok" to fix buttons on each clash row): where the first piece is a run
   crossing a service run, Pass under and Pass over (the same as in the run's Details, svcPass); for any first piece that has a level, Set level */
function svcClashFixHTML(c){const A=byId(c.a),B=c.b&&byId(c.b);if(!A)return'';let seg=null;
  if(svcPiece(A)&&B&&(svcRun(B)||isBeam(B))){try{const x=svcCrossings(A).find(x=>x.B.o.id===B.id);if(x)seg=x.B.i}catch(e){}}
  const lv=svcPiece(A)||isDev(A),bt=(k,t,tip)=>`<button class="btn sm" type="button" data-svcc-fix="${k}" data-a="${A.id}"${B?` data-b="${B.id}"`:''}${seg!=null?` data-seg="${seg}"`:''} title="${esc(tip)}">${t}</button>`;
  if(seg==null&&!lv)return'';const nA=svcPiece(A)?svcRunName(A):isDev(A)?SVC_DEV[A.shape].n:(A.name||'piece'),nB=B?svcRunName(B):'';
  return`<div class="row svcc-fix" style="gap:6px;flex-wrap:wrap;margin:4px 0 8px 8px">${seg!=null?bt('under','Pass under',`Drop the ${nA} under the ${nB} at this crossing`)+(isBeam(B)?'':bt('over','Pass over',`Lift the ${nA} over the ${nB} at this crossing`)):''}${lv?bt('level','Set level',`Select the ${nA} and open its level in Details`):''}</div>`}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-svcc-fix]');if(!b)return;e.stopPropagation();const k=b.dataset.svccFix,a=b.dataset.a;
  if(k==='level'){if(!byId(a))return;sel=new Set([a]);showTab('sel',true);if(PHONE()&&!P.insp){P.insp=true;applyDrawers()}render();renderInspector();const i=$('#p-sel [data-f="sd"],#p-sel [data-f="z"],#p-sel [data-f="drop"]');if(i){i.focus();try{i.select()}catch(e){}}return}
  sel=new Set([a]);if(svcPass(a,b.dataset.b,+b.dataset.seg,k==='under'?-1:1)){clashDirty=true;render();renderInspector();svcClashPanel()}});
/* the list follows the plan while the Checks tab is open */
function svcClashPanel(){try{svcHeadPanel();elecPanel()}catch(e){console.error(e)}const el=document.getElementById('chk-svc');if(!el||$('#p-fire').hidden)return;const h=svcClashHTML();if(el.dataset.h!==h){el.innerHTML=h;el.dataset.h=h}}
function svcClashGo(lid,i){ensureBld(S);if(roofMode||lid!==S.bld.active)switchFloor(lid);const c=svcClashActive()[i];if(!c)return;const ids=[c.a,c.b].filter(id=>id&&byId(id));sel=new Set(ids);
  const bs=ids.map(id=>objBox(byId(id))),u=bs.length?{x0:Math.min(...bs.map(b=>b.x0)),y0:Math.min(...bs.map(b=>b.y0)),x1:Math.max(...bs.map(b=>b.x1)),y1:Math.max(...bs.map(b=>b.y1))}:{x0:c.x,y0:c.y,x1:c.x,y1:c.y};
  /* close in on the clash: at most 6 m round it, so a long run does not zoom the whole floor out */const R=3000,b={x0:Math.max(u.x0,c.x-R)-600,y0:Math.max(u.y0,c.y-R)-600,x1:Math.min(u.x1,c.x+R)+600,y1:Math.min(u.y1,c.y+R)+600};
  if(PHONE()&&P.insp){P.insp=false;applyDrawers()}if(is3D)render();else fitBox(b);renderInspector();toast(c.txt+(c.hidden?' (hidden in Tags)':''))}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-svcc-row]');if(!b)return;svcClashGo(b.dataset.svccLid,+b.dataset.svccRow)});
/* the AI's check "clashes": the service clashes as text */
function svcClashText(want){const n=want?1e9:20,F=svcClashAll().filter(f=>!want||f.name===want),act=want?F[0]:F.find(f=>f.lid===S.bld.active&&!roofMode),tot=F.reduce((a,f)=>a+f.list.length,0),und=F.flatMap(f=>f.under.map(u=>f.name+': '+svcUnderSay(u))),low=und.length?` Services below a ceiling: ${und.slice(0,n).join('; ')}${und.length>n?`; and ${und.length-n} more`:''}.`:'';if(!tot)return`Service clashes, ${want||'every floor'}: none.`+low;
  return`Service clashes (solids that overlap): ${F.filter(f=>f.list.length).map(f=>f.name+' '+f.list.length).join(', ')}.${act&&act.list.length?` ${want||'Open floor'}: ${act.list.slice(0,n).map(c=>`${c.txt} (ids ${c.a}${c.b?', '+c.b:''}) at (${Math.round(c.x)},${Math.round(c.y)})`).join('; ')}${act.list.length>n?` and ${act.list.length-n} more`:''}.`:''}${low}`}
