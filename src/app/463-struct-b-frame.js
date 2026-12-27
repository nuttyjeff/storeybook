/* ================= structure: a column grid and a frame proposed from the floor plans ================= */
/* What it does, in the order it does it:
     1. reads every floor's outline, stairs and lifts, doors and corridors
     2. grid lines: one against the inside of each long outside wall, then equal bays between them, none over the span limit set, on the
        100 mm module (CNS-12, "In use"). A line moves off equal bays only to keep its columns out of door swings and corridors
     A line also keeps off sanitary fittings, risers, shafts and fixed counters or plant, and out of toilets and riser rooms; loose furniture
        counts for little, because regular bays matter more than a desk
     3. a column at each crossing, running through every floor it stands in, down to the lowest: a column that would start on an upper floor is not made.
        One that still lands in a door swing or corridor, or on a fitting, is moved along its line, up to 1,000. Stairs and lifts count as core walls and take its place
     4. beams along each grid line from column to column or core wall, on every floor that has a slab over them
   The bay, the limit and the sizes are the user's own settings (structCfg): starting values, not rules. No load is worked out here. */
const STR_MOD=100,STR_SHIFT=1000,STR_CORR=/corridor|passage|hallway|walkway/i,STR_WET=/toilet|\bwc\b|washroom|restroom|shower|riser|shaft|\bduct\b/i;
/* what stands on a floor, for a column to keep off. 'fit': plumbed or built through floors (sanitary fittings, risers, shafts); 'eq': fixed in place (counters,
   plant, racks, joinery); 'loose': furniture anyone can move; '' when it is nothing to a column */
function strThing(o){if(o.t!=='item'||isCol(o)||isBeam(o)||isOpening(o)||isCeil(o)||isDev(o)||isSite(o)||o.cat==='Partition')return'';if(isRiser(o)||o.cat==='Sanitary'||(isCore(o)&&!strBig(o)))return'fit';if(isCore(o)||(o.mount&&+o.z>0))return'';if(isCarp(o)||['Plant','IT','Electrical','Equipment'].includes(o.cat)||(o.cat==='Pantry'&&!/chair|stool/i.test(o.name||'')))return'eq';return o.cat==='Services'?'':'loose'}
const strOn=(L,sq,x,y,h)=>L.find(q=>q.bb.x0<x+h&&q.bb.x1>x-h&&q.bb.y0<y+h&&q.bb.y1>y-h&&strHit(sq,q.P,20));
/* run fn on each floor with S.objs that floor's objects, and put everything back */
function strEach(fn){ensureBld(S);if(!roofMode)syncFloorOut(S);const b=S.bld,keep=S.objs,st=levelStack(b),nm=levelNames(b);try{b.levels.forEach((l,i)=>{const objs=l.id===b.active&&!roofMode?keep:floorObjsOf(S,l.id);if(!objs)return;S.objs=objs;const r=st[i];svcDatum={ceil:r.ceiling,sof:r.ceiling+r.void};svcCcLv=l;fn({l,i,name:nm[l.id],objs,row:r,ceil:r.ceiling,sof:r.ceiling+r.void})})}finally{S.objs=keep;svcDatum=null;svcCcLv=null}}
const strIn=(P,x,y)=>P.some(p=>pointInPoly(x,y,p));
const strBig=o=>isCore(o)&&!isRiser(o)&&o.shape!=='riser'&&o.w>=1000&&o.d>=1000;
const strDoorPts=o=>[toW(o,rectP(-o.w/2,-Math.max(o.d,100)/2,o.w/2,Math.max(o.d,100)/2))].concat(zoneLocal(o).map(z=>toW(o,z)));
/* do two convex outlines overlap by more than tol */
function strHit(A,B,tol){tol=tol||0;/* most pairs are far apart: a quick look first */{let a0=1e99,a1=-1e99,b0=1e99,b1=-1e99,c0=1e99,c1=-1e99,d0=1e99,d1=-1e99;for(const p of A){if(p[0]<a0)a0=p[0];if(p[0]>a1)a1=p[0];if(p[1]<c0)c0=p[1];if(p[1]>c1)c1=p[1]}for(const p of B){if(p[0]<b0)b0=p[0];if(p[0]>b1)b1=p[0];if(p[1]<d0)d0=p[1];if(p[1]>d1)d1=p[1]}if(a0>=b1||b0>=a1||c0>=d1||d0>=c1)return false}for(const P of[A,B])for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1e-6)continue;const nx=(b[1]-a[1])/L,ny=(a[0]-b[0])/L;let a0=1e99,a1=-1e99,b0=1e99,b1=-1e99;for(const p of A){const v=p[0]*nx+p[1]*ny;if(v<a0)a0=v;if(v>a1)a1=v}for(const p of B){const v=p[0]*nx+p[1]*ny;if(v<b0)b0=v;if(v>b1)b1=v}if(Math.min(a1,b1)-Math.max(a0,b0)<=tol)return false}return true}
/* the clear width left past something [c0,c1] in a room, along the room's narrow way at x,y: {clear, wide} or null when it is not in the room */
function strClearBy(pts,x,y,hw,hd){let best=null;[[0,x-hw,x+hw,y],[1,y-hd,y+hd,x]].forEach(([ax,c0,c1,at0])=>{const at=at0+0.37,hits=[];pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length],a=p[1-ax],b=q[1-ax];if((a>at)!==(b>at))hits.push(p[ax]+(at-a)/(b-a)*(q[ax]-p[ax]))});hits.sort((a,b)=>a-b);
    for(let i=0;i+1<hits.length;i+=2){const a=hits[i],b=hits[i+1];if(Math.min(b,c1)-Math.max(a,c0)<=20)continue;if(!best||b-a<best.wide)best={wide:b-a,clear:Math.max(0,c0-a,b-c1)}}});return best}
const strSq=(x,y,c)=>rectP(x-c/2,y-c/2,x+c/2,y+c/2);
/* one floor as the proposal sees it */
function strReadFloors(){const F=[];strEach(f=>{const pl=floorPlate().map(p=>p.map(q=>[q[0],q[1]]));F.push({i:f.i,lid:f.l.id,name:f.name,bas:f.l.kind==='B',pl,sof:f.sof,ceil:f.ceil,
    cores:f.objs.filter(strBig).map(o=>({o,P:svcCcItemPoly(o)})),doors:f.objs.filter(o=>isOpening(o)&&o.cat!=='Window').flatMap(o=>strDoorPts(o)),
    corr:f.objs.filter(o=>o.t==='room'&&STR_CORR.test(o.name||'')).map(o=>o.pts),things:f.objs.map(o=>[o,strThing(o)]).filter(q=>q[1]).map(([o,k])=>{const P=svcCcItemPoly(o);return{o,k,P,bb:bboxPts(P)}}),rooms:f.objs.filter(o=>o.t==='room'&&o.pts),cols:f.objs.filter(o=>isCol(o)&&!o.bldCol).map(o=>({x:o.x,y:o.y,w:o.w,d:o.d})),beams:f.objs.filter(o=>isBeam(o)&&!o.bldCol)})});return F}
const strCoreAt=(f,x,y,g)=>{const h=Math.max(2,g||2);let q=null;return f.cores.find(c=>strNear(c.P,x,y,h/2)&&strHit(q||(q=strSq(x,y,h)),c.P,1))};
/* what is wrong with a column at x,y over the floors it would stand on: {door, corr, free} counts. A floor given as f.n counts as that many like it (floor planner) */
/* the box round an outline, kept: the planner looks at the same doors and cores many thousand times */const STR_BB=new WeakMap(),strBB=P=>{let b=STR_BB.get(P);if(!b)STR_BB.set(P,b=bboxPts(P));return b},strNear=(P,x,y,h)=>{const b=strBB(P);return b.x0<x+h&&b.x1>x-h&&b.y0<y+h&&b.y1>y-h};
function strCost(F,x,y,c,cor){const r={door:0,corr:0,free:0,core:0,fit:0,eq:0,loose:0,wet:0};const sq=strSq(x,y,c);F.forEach(f=>{const n=f.n||1;if(!f.pl.length||!strIn(f.pl,x,y))return;if(strCoreAt(f,x,y)){return}if(strCoreAt(f,x,y,c))r.core+=n;if(f.doors.some(D=>strNear(D,x,y,c/2)&&strHit(sq,D,20)))r.door+=n;
    /* the boxes round the rooms of this reading: most are nowhere near */if(!f.bbR){f.bbR=f.rooms.map(o=>bboxPts(o.pts));f.bbC=f.corr.map(p=>bboxPts(p))}const by=(b,h)=>b.x0<x+h&&b.x1>x-h&&b.y0<y+h&&b.y1>y-h;if(f.corr.some((p,i)=>{if(!by(f.bbC[i],c/2+1))return false;const q=strClearBy(p,x,y,c/2,c/2);return q&&q.clear<cor}))r.corr+=n;
    const h=c/2,on={};for(const q of f.things)if(!on[q.k]&&q.bb.x0<x+h&&q.bb.x1>x-h&&q.bb.y0<y+h&&q.bb.y1>y-h&&strHit(sq,q.P,20)){on[q.k]=1;r[q.k]+=n}
    const at=f.rooms.filter((o,i)=>by(f.bbR[i],1)&&pointInPoly(x,y,o.pts));if(at.some(o=>STR_WET.test(o.name||'')))r.wet+=n;
    /* standing clear of every wall, in the middle of a room */
    const rm=at[0];if(rm&&!rm.pts.some((p,i)=>segDist(x,y,p,rm.pts[(i+1)%rm.pts.length])<=c/2+(P.wall||150)))r.free+=n});return r}
const strBad=r=>r.door*6+r.corr*4+r.core*1+r.fit*5+r.eq*2+r.wet*1.5+r.free*0.15+r.loose*0.05;
/* what is worth moving one column off its crossing for */
const strHard=r=>r.door*6+r.corr*4+r.fit*5+r.eq*2;
/* the long straight edges of the outlines that a line of columns can stand against, as positions on axis ax (0: x) */
/* C.half: how far the outlines given stand in from the outside face of the walls (the floor planner reads them on the middle of the walls); 0 here */
function strAnchors(F,ax,C){const ins=C.col/2+(P.wall||150)-(C.half||0),E=[],seen=new Set();let lo=1e99,hi=-1e99;F.forEach(f=>f.pl.forEach(p=>p.forEach((a,i)=>{lo=Math.min(lo,a[ax]);hi=Math.max(hi,a[ax]);const b=p[(i+1)%p.length];if(Math.abs(a[ax]-b[ax])>5)return;const L=Math.abs(a[1-ax]-b[1-ax]);if(L<3000)return;const m=(a[1-ax]+b[1-ax])/2,t=v=>ax?pointInPoly(m,v,p):pointInPoly(v,m,p),up=t(a[ax]+60),dn=t(a[ax]-60);if(up===dn)return;const v=Math.round(a[ax]+(up?ins:-ins));const k=v+'|'+Math.round(L);const e=E.find(q=>Math.abs(q.v-v)<2);if(e)e.s+=L;else E.push({v,s:L})})));
  if(!(hi>lo))return[];const out=[];if(hi-lo<2*ins+500)out.push(Math.round((lo+hi)/2));else out.push(Math.round(lo+ins),Math.round(hi-ins));E.sort((a,b)=>b.s-a.s||a.v-b.v).forEach(e=>{if(e.v>out[0]&&e.v<out[1]&&out.every(v=>Math.abs(v-e.v)>=0.35*C.bay))out.push(e.v)});return out.sort((a,b)=>a-b)}
/* the lines between two anchors: equal bays unless a column would land badly; no bay over the limit. bad(v): the cost of a line at v */
function strFill(a,b,C,bad){const N=b-a;if(N<=C.bay*1.12&&N<=C.max)return[];let n=Math.max(1,Math.round(N/C.bay));while(N/n>C.max)n++;const eq=N/n,M=STR_MOD,K=Math.floor(N/M),max=Math.min(C.max,eq*1.5),min=Math.max(M,eq*0.5),INF=1e18,best=new Array(K+1).fill(INF),prev=new Array(K+1).fill(-1),own=[];best[0]=0;
  for(let k=1;k<=K;k++){const end=k===K,pos=end?N:k*M,o=end?0:own[k]=bad(a+k*M);for(let j=k-1;j>=0;j--){const g=pos-j*M;if(g>max+0.5)break;if(g<min-0.5||best[j]>=INF)continue;const v=best[j]+Math.pow((g-eq)/1000,2)*0.6+o;if(v<best[k]-1e-9){best[k]=v;prev[k]=j}}}
  const out=[];if(best[K]>=INF)for(let q=1;q<n;q++)out.push(Math.round(a+eq*q));else for(let k=prev[K];k>0;k=prev[k])out.unshift(a+k*M);return out}
function strLines(F,ax,C,other,cor){const A=strAnchors(F,ax,C),out=[],mem=new Map();const bad=v=>{if(!other.length)return 0;if(mem.has(v))return mem.get(v);let s=0;other.forEach(u=>{s+=strBad(ax?strCost(F,u,v,C.col,cor):strCost(F,v,u,C.col,cor))});mem.set(v,s);return s};A.forEach((v,i)=>{if(i)out.push(...strFill(A[i-1],v,C,bad));out.push(v)});return out}
/* the proposal, nothing changed yet: {X, Y, cols:[{x,y,lo,hi,moved}], kept, bad} or {err} */
function strGridPlan(C){return archAll(strGridPlanG(C))}
/* in parts, for work that lets the page live (480-interview-g-breathe.js): the same work in the same order */
function* strGridPlanG(C){const F=strReadFloors(),b=S.bld,cor=fireCfg().corridor,gi=groundI(b);if(!F.some(f=>f.pl.length))return{err:'There is no floor plan yet: draw rooms or walls first.'};
  let X=strLines(F,0,C,[],cor),Y=strLines(F,1,C,[],cor);for(let k=0;k<2;k++){yield;X=strLines(F,0,C,Y,cor);yield;Y=strLines(F,1,C,X,cor)}yield;
  const cols=[],bad=[],loose=[],n=b.levels.length,/* floors planned from an exact list */X1=!!(b.arch&&b.arch.opts&&b.arch.opts.exact);let kept=0,moved=0;
  const put=(x,y,mv)=>{const on=F.map(f=>strIn(f.pl,x,y));const hi=on.lastIndexOf(true);if(hi<0)return;let lo=on.indexOf(true);/* a floor that stands out over the one below: its column goes down to the ground, outside the floors under it */if(lo>gi)lo=gi;
    if(F.some(f=>f.i>=lo&&f.i<=hi&&f.cols.some(c=>Math.hypot(c.x-x,c.y-y)<Math.max(300,c.w/2)))){kept++;return}
    /* a stair or lift there carries the floor: no column on those floors */let s=-1;for(let i=lo;i<=hi+1;i++){const need=i<=hi&&!strCoreAt(F[i],x,y,C.col*0.5)&&!/* a hall with a clear span: what stands over it is carried across (468-arch-rooms.js) */(X1&&F[i].rooms.some(o=>archClear(o.name||'',Math.abs(polyArea(o.pts))/1e6)&&pointInPoly(x,y,o.pts)&&!o.pts.some((p,j)=>segDist(x,y,p,o.pts[(j+1)%o.pts.length])<=C.col/2+(P.wall||150)+250)));if(need&&s<0)s=i;if(!need&&s>=0){cols.push({x,y,lo:s,hi:i-1,moved:mv||0});s=-1}}};
  X.forEach((x,ix)=>Y.forEach((y,iy)=>{const c0=strCost(F,x,y,C.col,cor);let px=x,py=y,mv=0;
    if(strHard(c0)){/* along either line, the shortest move that is clear (or, failing that, the one that leaves least wrong), keeping both bays beside it under the limit */let best=null;const okX=v=>(!ix||v-X[ix-1]<=C.max)&&(ix===X.length-1||X[ix+1]-v<=C.max),okY=v=>(!iy||v-Y[iy-1]<=C.max)&&(iy===Y.length-1||Y[iy+1]-v<=C.max),on=F.filter(f=>strIn(f.pl,x,y)).length;
      for(let d=STR_MOD;d<=STR_SHIFT&&!(best&&!best[3]);d+=STR_MOD)[[d,0],[-d,0],[0,d],[0,-d]].forEach(q=>{if(best&&!best[3])return;const u=x+q[0],v=y+q[1];if(!okX(u)||!okY(v)||F.filter(f=>strIn(f.pl,u,v)).length<on)return;const c=strCost(F,u,v,C.col,cor);const h=strHard(c)+c.core;if(h<(best?best[3]:strHard(c0)+c0.core))best=[u,v,d,h]});
      if(best){px=best[0];py=best[1];mv=best[2];moved++}
      const c1=best?strCost(F,px,py,C.col,cor):c0;if(strHard(c1))bad.push({x:px,y:py,door:c1.door,corr:c1.corr,fit:c1.fit})}
    if(F.some(f=>strIn(f.pl,px,py)&&!strCoreAt(f,px,py)&&strOn(f.things.filter(q=>q.k==='loose'),strSq(px,py,C.col),px,py,C.col/2)))loose.push([px,py]);
    put(px,py,mv)}));
  return{X,Y,cols,kept,moved,bad,loose,F,floors:n}}
/* '8400 x 3, 7200' */
const strBays=A=>{const g=[];for(let i=1;i<A.length;i++){const v=Math.round(A[i]-A[i-1]),q=g[g.length-1];if(q&&q[0]===v)q[1]++;else g.push([v,1])}return g.map(q=>q[1]>1?q[0]+' x '+q[1]:String(q[0])).join(', ')};
/* put building-wide pieces in: on the open floor into the objects being edited, the rest into the building store */
function strPut(list){const b=S.bld;if(roofMode){b.cores=b.cores.concat(list);return}const li=b.levels.indexOf(bldLevel(S));list.forEach(o=>(coreOn(b,o,li)?S.objs:b.cores).push(o))}
/* whole lowest-to-highest runs keep no floor ids, so a floor added on top later takes the column up with it */
function strSpan(o,lo,hi){const L=S.bld.levels;o.bldCol=true;o.from=lo<=0?null:L[lo].id;o.to=hi>=L.length-1?null:L[hi].id;return o}
function strDrop(test){const b=S.bld;S.objs=S.objs.filter(o=>!(o.t==='item'&&o.bldCol&&test(o)));b.cores=(b.cores||[]).filter(o=>!(o.t==='item'&&o.bldCol&&test(o)))}
function* strGridApplyG(C){const G=yield* strGridPlanG(C);if(G.err)return G;const b=S.bld;strDrop(()=>true);
  b.grid={X:G.X.slice(),Y:G.Y.slice()};b.gridSpec={xs:strBays(G.X),ys:strBays(G.Y),ox:G.X[0],oy:G.Y[0],size:C.col,round:false,cols:true,inside:true};
  strPut(G.cols.map(c=>strSpan(makeColumn(false,C.col,C.col,c.x,c.y),c.lo,c.hi)));return G}
/* the frame: beams on the grid lines, floor by floor, one object for a run of floors where it is the same */
function strFramePlan(C){const b=S.bld,g=b&&b.grid;if(!g||!g.X||!g.X.length||!g.Y||!g.Y.length)return{err:'There is no column grid yet: propose the grid first, or set one under Column grid.'};
  const L=b.levels,F=strReadFloors(),segs=new Map();const colsOn=[];strEach(f=>{colsOn[f.i]=f.objs.filter(isCol).map(o=>({x:o.x,y:o.y,hx:o.w/2}))});
  F.forEach((f,k)=>{const up=F[k+1],slab=(x,y)=>strIn(f.pl,x,y)||(up&&strIn(up.pl,x,y));
    [0,1].forEach(ax=>{const lines=ax?g.Y:g.X;/* ax 0: a line at x = v, running along y */
      const near=(v,all)=>all.reduce((m,q)=>Math.abs(q-v)<Math.abs(m-v)?q:m,all[0]);
      lines.forEach((v,li)=>{const at=c=>ax?c.y:c.x,al=c=>ax?c.x:c.y,pts=colsOn[f.i].filter(c=>near(at(c),lines)===v&&Math.abs(at(c)-v)<=STR_SHIFT+5).map(c=>({a:al(c),b:al(c),p:[c.x,c.y]}));
        f.cores.forEach(c=>{const B=bboxPts(c.P),n0=ax?B.y0:B.x0,n1=ax?B.y1:B.x1;if(v<n0-1||v>n1+1)return;const a=ax?B.x0:B.y0,z=ax?B.x1:B.y1;pts.push({a,b:z,core:1})});
        pts.sort((p,q)=>p.a-q.a);const m=[];pts.forEach(p=>{const q=m[m.length-1];if(q&&p.a-q.b<300&&(q.core||p.core)){q.b=Math.max(q.b,p.b);q.core=1;delete q.p}else m.push(Object.assign({},p))});
        for(let i=1;i<m.length;i++){const p=m[i-1],q=m[i],A=p.core?(ax?[p.b,v]:[v,p.b]):p.p,B=q.core?(ax?[q.a,v]:[v,q.a]):q.p,D=Math.hypot(B[0]-A[0],B[1]-A[1]);if(D<500)continue;
          /* a slab over it all the way */let ok=true;for(let t=1;t<8&&ok;t++)ok=slab(A[0]+(B[0]-A[0])*t/8,A[1]+(B[1]-A[1])*t/8);if(!ok)continue;
          if(f.beams.some(o=>{const e=beamLine(o);return Math.min(Math.hypot(e[0][0]-A[0],e[0][1]-A[1])+Math.hypot(e[1][0]-B[0],e[1][1]-B[1]),Math.hypot(e[1][0]-A[0],e[1][1]-A[1])+Math.hypot(e[0][0]-B[0],e[0][1]-B[1]))<600}))continue;
          const key=[ax,li,Math.round(A[0]),Math.round(A[1]),Math.round(B[0]),Math.round(B[1])].join('|');let s=segs.get(key);if(!s)segs.set(key,s={ax,li,a:A,b:B,on:[]});s.on.push(f.i)}})})});
  /* secondary beams across the bays whose slab would span more than the setting (463-struct-e-scheme.js) */strSecAdd(F,g,C,segs);
  const out=[];segs.forEach(s=>{let i=0;while(i<s.on.length){let j=i;while(j+1<s.on.length&&s.on[j+1]===s.on[j]+1)j++;out.push({ax:s.ax,li:s.li,a:s.a,b:s.b,lo:s.on[i],hi:s.on[j],sec:!!s.sec});i=j+1}});
  out.sort((p,q)=>p.lo-q.lo||p.ax-q.ax||p.li-q.li||(p.ax?p.a[0]-q.a[0]:p.a[1]-q.a[1]));return{beams:out}}
function strFrameApply(C){const R=strFramePlan(C);if(R.err)return R;strDrop(isBeam);let n=beamMark(),m=strSecMark();/* secondary beams numbered line by line, so that a run along one line has marks in a row (SB4–SB7) */const at=s=>s.ax?s.a[1]:s.a[0],al=s=>s.ax?s.a[0]:s.a[1],sb=R.beams.filter(s=>s.sec).sort((p,q)=>p.lo-q.lo||p.ax-q.ax||at(p)-at(q)||al(p)-al(q));R.beams=R.beams.filter(s=>!s.sec).concat(sb);strPut(R.beams.map(s=>strSpan(makeBeam(s.a,s.b,C.bw,C.bd,s.sec?'SB'+(++m):'B'+(++n)),s.lo,s.hi)));return R}
const strMax=B=>B.reduce((m,s)=>Math.max(m,Math.hypot(s.b[0]-s.a[0],s.b[1]-s.a[1])),0);
/* both, for the panel, the command and the design steps. part: all, grid or frame. Returns {err} or {text, notes, grid, frame} */
function strPropose(part,over){return archAll(strProposeG(part,over))}
function* strProposeG(part,over){if(roofMode)return{err:'Structure is set on a floor, not on the roof.'};ensureBld(S);const C=structCfg(over),notes=[];let G=null,Fr=null;
  if(part!=='frame'){G=yield* strGridApplyG(C);yield;if(G.err)return G;if(G.kept)notes.push(`${G.kept} crossing${G.kept>1?'s already have':' already has'} a column of its own, kept as drawn.`);if(G.moved)notes.push(`${G.moved} column${G.moved>1?'s are':' is'} off the crossing, moved up to ${fmt(STR_SHIFT)} along the line to clear a door, a corridor or a fitting.`);G.bad.slice(0,6).forEach(c=>notes.push(`The column at (${Math.round(c.x)},${Math.round(c.y)}) is ${c.door?'in a door swing':c.corr?'in a corridor':c.fit?'on a sanitary fitting, riser or shaft':'on a fixed counter or plant'} and nowhere within ${fmt(STR_SHIFT)} was clear: move that, or the grid line.`));if(G.bad.length>6)notes.push(`and ${G.bad.length-6} more like it.`);if(G.loose.length)notes.push(`${G.loose.length} column${G.loose.length>1?'s stand':' stands'} on loose furniture, left where it is for the regular grid: move the furniture at ${G.loose.slice(0,6).map(p=>`(${Math.round(p[0])},${Math.round(p[1])})`).join(', ')}${G.loose.length>6?' and more':''}.`)}
  if(part!=='grid'){Fr=strFrameApply(C);yield;if(Fr.err)return Fr;const Sz=Fr.size||{big:[],slabs:[],low:[]},deep=Math.max(C.bd,...Sz.big.map(q=>q.h));if(Fr.beams.length)notes.push(`Beams hang ${fmt(C.bd)}${deep>C.bd?` to ${fmt(deep)}`:''} below the slab: services that cross them must run with their top below the beam they cross.`);strSizeSay(Sz).forEach(q=>notes.push(q))}
  const t=[];if(G)t.push(`grid ${G.X.length} x ${G.Y.length} lines, bays ${strBays(G.X)||'none'} across and ${strBays(G.Y)||'none'} down, ${G.cols.length} column${G.cols.length===1?'':'s'} ${fmt(C.col)} square through every floor they stand on`);if(Fr){const ns=Fr.beams.filter(s=>s.sec).length;t.push(`${Fr.beams.length} beam${Fr.beams.length===1?'':'s'} ${fmt(C.bw)} x ${fmt(C.bd)} below the slab${Fr.size&&Fr.size.big.length?`, and ${Fr.size.big.length} of them deeper for their span or for what stands on them`:''}, longest ${fmt(Math.round(strMax(Fr.beams)))}${ns?`, ${ns} of them secondary beams (SB) so that no slab panel spans more than ${fmt(C.sec)}`:''}`)}
  notes.push(`Bay ${fmt(C.bay)}, span limit ${fmt(C.max)} and member sizes are the building's settings: starting values, not rules.`);clashDirty=true;/* services already drawn: what the new frame goes through (465-mech-design.js) */svcClashDirty=true;svcCC.oth=null;svcHC.oth=null;const svc=dsStructNote();if(svc)notes.push(svc);return{svc,text:t.join('; '),notes,grid:G,frame:Fr,C}}
/* why the bays are not the spacing typed: a line of columns stands inside each long straight outside wall, and only whole bays go between two of those (audit, 23 Dec 2026: 6,000 typed, the same grid drawn, no
   reason given). '' when they are near it */
function strBayWhy(short){const b=S.bld,g=b&&b.grid;if(!g||!g.X||!g.Y)return'';const C=structCfg(),B=[g.X,g.Y].flatMap(A=>A.slice(1).map((v,i)=>Math.round(v-A[i])));if(!B.length)return'';const lo=Math.min(...B),hi=Math.max(...B);if(hi<=C.bay*1.08&&lo>=C.bay*0.75)return'';
  const say=`You asked for ${fmt(C.bay)} between columns; the bays are ${lo===hi?fmt(lo):`${fmt(lo)} to ${fmt(hi)}`}.`;if(short)return say;
  return`${say} A line of columns stands inside each long straight outside wall, and only whole bays, as near ${fmt(C.bay)} as they come, go between two of those.${hi>C.bay*1.08?` To split the widest bay, type less than ${fmt(hi)} in Longest span allowed, under More sizes.`:''}`}
/* the panel's button: one undo step, or nothing changed */
function strProposeUI(part){ensureBld(S);const g0=S.bld.grid?JSON.stringify([S.bld.grid.X,S.bld.grid.Y]):'',snap=snapState(),R=strPropose(part);if(R.err)return toast(R.err);pushPast(snap);future=[];sel.clear();markDirty();if(!LY('beams')&&R.frame)strShowTag();render();renderInspector();renderBldPanel();schedule3D();const why=R.grid?strBayWhy(true):'';if(R.grid)gridReveal();/* the reason itself stands under the button: a message this size covered the plan */toast(why?`${g0&&g0===JSON.stringify([S.bld.grid.X,S.bld.grid.Y])?'The columns are where they were. ':''}${why} The reason is under the button. ${R.svc?R.svc+' ':''}${STR_ADV}`:`${R.text.charAt(0).toUpperCase()+R.text.slice(1)}. ${R.svc?R.svc+' ':''}${STR_ADV}`)}
function strShowTag(){P.layers.beams=true;savePrefs()}
function strPanelHTML(){const b=S.bld,cs=strCounts(),has=cs.cols||cs.beams,F=(k,lab)=>`<label>${lab}<span class="str-u"><input type="number" data-strc="${k}" min="${STR_LIM[k][0]}" max="${STR_LIM[k][1]}" step="50" value="${structCfg()[k]}" aria-label="${lab}, mm"><span>mm</span></span></label>`;
  return`<div class="sec">Structure</div><p class="muted">Columns through every floor and beams between them, fitted to your rooms, stairs and lifts. What you drew yourself stays. The sizes are starting values, not rules: type your engineer's.</p>
  <div class="fld">${F('bay','Column spacing')}${F('bd','Beam depth')}</div>
  <details class="str-more" data-strmore${strMoreOpen?' open':''}><summary>More sizes</summary><div class="fld">${F('col','Column size')}${F('bw','Beam width')}${F('max','Longest span allowed')}${F('sec','Longest slab span')}</div><p class="muted">Beam depth is measured below the slab. A slab that would span more than its limit gets a secondary beam; 0 turns those off.</p><div></div></details>
  <div class="row str-btns"><button class="btn sm primary" type="button" data-strgo="all">${has?'Redraw columns and beams':'Draw columns and beams'}</button>${b.grid?'<button class="btn sm" type="button" data-strgo="frame" title="Keeps the columns and the grid; draws the beams again">Redraw beams only</button>':''}</div>${has?`<p class="muted">Now: ${cs.cols} column${cs.cols===1?'':'s'}, ${cs.beams} beam${cs.beams===1?'':'s'}${cs.sec?` (${cs.sec} secondary)`:''}. Checks lists spans and transfers; Schedule lists every member.</p>`:''}${(w=>w?`<p class="muted" data-strwhy>${w}</p>`:'')(has?strBayWhy():'')}<p class="muted">${STR_ADV}</p>`}
let strMoreOpen=false;document.addEventListener('toggle',e=>{const t=e.target;if(t.matches&&t.matches('[data-strmore]'))strMoreOpen=t.open},true);
function strCounts(){const c=new Set(),m=new Set();const sb=new Set(),see=o=>{if(isCol(o))c.add(o.id);else if(isBeam(o)){m.add(o.id);if(strIsSec(o))sb.add(o.id)}};S.objs.forEach(see);const b=S.bld;if(b){(b.cores||[]).forEach(see);b.levels.forEach(l=>((l.unique?l.base:b.typical)||[]).forEach(see))}return{cols:c.size,beams:m.size,sec:sb.size}}
$('#p-bld').addEventListener('click',e=>{const t=e.target.closest('[data-strgo]');if(t)strProposeUI(t.dataset.strgo)});
