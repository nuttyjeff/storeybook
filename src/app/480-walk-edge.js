/* ================= walkthrough: no walking on air =================
   Walls, doors and furniture stop the walker (480-walkthrough.js), and nothing else did: at the open edge of an upper floor, a balcony, a sky garden, a bridge or a slab with no wall, you
   walked out and stood in the air (owner, 26 Dec 2026). Above the ground, and on the roof, the floor itself is the limit: he stops a little inside its edge, slides along it, and is told
   why once. What he may stand on: this floor's slab, its stairs and lifts, and the roof of the floor below where that one reaches further out (a podium).
   On the ground floor and in a basement nothing changes. Someone who is already off the floor is left free to walk back on to it, and C (walls off) turns this off as it does the walls.
   Worked out once for each build of the model, so a step costs a look at one floor's outline whatever the height of the building. */
const WALK_EDGE={/* how near the edge he may stand, mm: a wall there keeps him further in */near:190,tight:90,/* how much round a stair or a lift counts as floor: the thickness of the wall it stands behind */core:350,/* a gap between two slabs narrower than this is stepped over */gap:120,piece:600,/* two rooms this near each other count as one floor, open sides or not */slot:700};
const weHit=(L,x,y)=>L.some(q=>pointInPoly(x,y,q.o)&&!q.h.some(h=>pointInPoly(x,y,h)));
const weLoops=P=>P.map(p=>{const l=cvLoops(p);return{o:l[0],h:l.slice(1)}}).filter(q=>q.o&&q.o.length>2);
/* the floor in S as {q: its outlines, hit(x,y): is there floor}. The outline runs across a gap of up to 1.85 m, for a corridor nobody drew as a room (floorPlate). Between two balconies, or beside one, that gap is
   open air: the outline with only narrow gaps closed tells where it is, and the nearest room there says whether it has walls */
function weFloor(){const q=weLoops(floorPlate()),op=S.objs.filter(o=>o.t==='room'&&o.pts&&visible(o)&&!o.court),all={q,hit:(x,y)=>weHit(q,x,y)};if(!q.length||!op.some(o=>o.nowall))return all;
  const kd=P.det;let t;try{P.det=Object.assign({},kd,{gap:WALK_EDGE.slot});t=weLoops(floorPlate())}finally{P.det=kd}if(!t.length)return all;
  const air=(x,y)=>{let b=1e12,w=null;op.forEach(o=>o.pts.forEach((a,i)=>{const d=segDist(x,y,a,o.pts[(i+1)%o.pts.length]);if(d<b){b=d;w=o}}));return!!w&&!!w.nowall};
  return{q:q.concat(t),hit:(x,y)=>weHit(q,x,y)&&(weHit(t,x,y)||!air(x,y))}}
/* a path or a paved area drawn on this floor, or on the roof, is floor too, also where it runs out past the rooms (a deck, a link from one wing to the other) */
const wePaths=()=>(WALK.roof?S.bld.roofFit||[]:S.objs).filter(o=>pvIs(o)&&o.fl&&visible(o)).map(o=>{const L=pvOutline(o,null).sort((a,b)=>Math.abs(polyArea(b))-Math.abs(polyArea(a)));return{o:L[0],h:L.slice(1)}});
/* {on: may he stand here, segs: the pieces of edge with nothing past them}, or null where there is no limit */
function walkEdgeMake(){const b=S.bld;if(!b||roofMode)return null;const i=b.levels.indexOf(bldLevel(S)),gi=groundI(b);if(i<=gi&&!WALK.roof)return null;const here=weFloor();if(!here.q.length)return null;
  let below=null;if(!WALK.roof&&i>gi){const keep=S.objs;try{S.objs=bldObjs(b.levels[i-1],keep);below=weFloor()}catch(e){below=null}finally{S.objs=keep}}
  const g=WALK_EDGE.core,ways=wePaths(),cores=ways.concat(S.objs.filter(o=>isCore(o)&&(o.shape==='stair'||o.shape==='lift')).map(o=>({o:toW(o,rectP(-o.w/2-g,-o.d/2-g,o.w/2+g,o.d/2+g)),h:[]}))),
    /* a hole in this floor stays a hole, whatever lies under it */on=(x,y)=>here.hit(x,y)||weHit(cores,x,y)||!!below&&!here.q.some(q=>q.h.length&&pointInPoly(x,y,q.o))&&below.hit(x,y);
  const segs=[],add=l=>l.forEach((a,k)=>{const c=l[(k+1)%l.length],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<1)return;const ux=(c[0]-a[0])/L,uy=(c[1]-a[1])/L,n=Math.max(1,Math.ceil(L/WALK_EDGE.piece));let s=null;
    for(let j=0;j<n;j++){const m=(j+.5)/n*L,x=a[0]+ux*m,y=a[1]+uy*m,G=WALK_EDGE.gap,open=!on(x-uy*G,y+ux*G)||!on(x+uy*G,y-ux*G);if(open&&s==null)s=j;if(s!=null&&(!open||j===n-1)){const e=open?j+1:j;segs.push([a[0]+ux*L*s/n,a[1]+uy*L*s/n,a[0]+ux*L*e/n,a[1]+uy*L*e/n]);s=null}}});
  here.q.concat(ways,below?below.q:[]).forEach(q=>[q.o].concat(q.h).forEach(add));return{on,segs:segs.filter(q=>{/* an edge of the roof below that lies under this floor is no edge */const m=[(q[0]+q[2])/2,(q[1]+q[3])/2],G=WALK_EDGE.gap,L=Math.hypot(q[2]-q[0],q[3]-q[1])||1,nx=-(q[3]-q[1])/L*G,ny=(q[2]-q[0])/L*G;return on(m[0]+nx,m[1]+ny)||on(m[0]-nx,m[1]-ny)})}}
/* kept with the walls of the same build */
function walkEdges(){if(!WALK.collide||!T3||!T3.cols)return null;if(T3.walkE&&T3.walkE.of===T3.cols&&T3.walkE.roof===WALK.roof)return T3.walkE.E;let E=null;try{E=walkEdgeMake()}catch(e){console.error(e)}T3.walkE={of:T3.cols,roof:WALK.roof,E};return E}
const weNear=(q,p)=>{const dx=q[2]-q[0],dy=q[3]-q[1],t=Math.max(0,Math.min(1,((p[0]-q[0])*dx+(p[1]-q[1])*dy)/(dx*dx+dy*dy||1)));return[q[0]+dx*t,q[1]+dy*t]};
/* did a straight move from a to b go through the middle of a wall */
const weCross=(a,b)=>{const ex=b[0]-a[0],ey=b[1]-a[1];return T3.cols.some(c=>{if(!c.a)return false;const dx=c.b[0]-c.a[0],dy=c.b[1]-c.a[1],D=ex*dy-ey*dx;if(Math.abs(D)<1e-9)return false;const t=((c.a[0]-a[0])*dy-(c.a[1]-a[1])*dx)/D,u=((c.a[0]-a[0])*ey-(c.a[1]-a[1])*ex)/D;return t>=0&&t<=1&&u>=0&&u<=1})};
/* after a step from pp to p (walls already seen to): p is moved back on to the floor, along its edge where that can be done, or back to pp. True when the edge stopped him */
function walkEdge(pp,p){const E=walkEdges();if(!E||!E.segs.length)return false;const M=WALK_EDGE.near,x0=Math.min(pp[0],p[0])-M,x1=Math.max(pp[0],p[0])+M,y0=Math.min(pp[1],p[1])-M,y1=Math.max(pp[1],p[1])+M,
    near=E.segs.filter(q=>Math.max(q[0],q[2])>=x0&&Math.min(q[0],q[2])<=x1&&Math.max(q[1],q[3])>=y0&&Math.min(q[1],q[3])<=y1);if(!near.length)return false;/* off the floor already: free to come back */if(!E.on(pp[0],pp[1]))return false;
  if(E.on(p[0],p[1])&&near.every(q=>{const n=weNear(q,p);return Math.hypot(p[0]-n[0],p[1]-n[1])>=M-0.5}))return false;
  for(const m of[M,WALK_EDGE.tight]){const c=p.slice();if(!E.on(c[0],c[1])){/* a step past the edge: only the part of it along the edge is kept */let b=null;near.forEach(q=>{const n=weNear(q,c),d=Math.hypot(c[0]-n[0],c[1]-n[1]);if(!b||d<b.d)b={d,n}});c[0]=b.n[0]+(b.n[0]-c[0])/(b.d||1)*2;c[1]=b.n[1]+(b.n[1]-c[1])/(b.d||1)*2;if(!E.on(c[0],c[1]))continue}
    for(let k=0;k<3;k++){let was=false;near.forEach(q=>{const n=weNear(q,c),dx=c[0]-n[0],dy=c[1]-n[1],d=Math.hypot(dx,dy);if(d<m&&d>1e-6){c[0]=n[0]+dx/d*m;c[1]=n[1]+dy/d*m;was=true}});if(!was)break;walkResolve(c)}
    if(E.on(c[0],c[1])&&!weCross(pp,c)){p[0]=c[0];p[1]=c[1];return true}}
  p[0]=pp[0];p[1]=pp[1];return true}
/* said once on each floor of a walk */
function walkEdgeSay(){const k=WALK.roof?'roof':S.bld?S.bld.active:'';if(WALK.edgeSaid===k)return;WALK.edgeSaid=k;toast(WALK.roof?'The roof ends here, so you stop at its edge':'The floor ends here, so you stop at its edge')}
/* a place picked in the air above the ground (the start, or a click on the small map) becomes the nearest place on the floor */
function walkOnFloor(p){const E=walkEdges();if(!E||!E.segs.length||E.on(p[0],p[1]))return p;const L=E.segs.map(q=>{const n=weNear(q,p);return{n,q,d:Math.hypot(p[0]-n[0],p[1]-n[1])}}).sort((a,b)=>a.d-b.d);
  for(const s of L.slice(0,12)){const l=Math.hypot(s.q[2]-s.q[0],s.q[3]-s.q[1])||1,nx=-(s.q[3]-s.q[1])/l,ny=(s.q[2]-s.q[0])/l;for(const m of[450,300,WALK_EDGE.near])for(const k of[1,-1]){const c=[s.n[0]+nx*m*k,s.n[1]+ny*m*k];if(!E.on(c[0],c[1]))continue;walkResolve(c);if(E.on(c[0],c[1])){p[0]=c[0];p[1]=c[1];return p}}}return p}
