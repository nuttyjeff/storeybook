/* ================= MIG entitlement check =================
   Ranks found in a room's name (or set on the room) give its entitlement; the room's drawn area is compared with it.
   "COL Tan" -> 16 m2. "2 x ME2" or "ME2 x 2" -> 8 m2. "COL, LTC" -> 28 m2. The table is editable in Settings. */
const MIG_DEF=[{codes:['PS','DS','MG'],area:36},{codes:['BG','ME8'],area:20},{codes:['COL','ME7'],area:16},{codes:['LTC','ME6'],area:12},{codes:['CPT','MAJ','ME4','ME5'],area:8},{codes:['ME1','ME2','ME3'],area:4}];
const migCfg=()=>Object.assign({on:true,tol:10,under:true,table:MIG_DEF},P.mig||{});
function migMap(){const m=new Map();migCfg().table.forEach(r=>r.codes.forEach(c=>m.set(String(c).toUpperCase().replace(/\s+/g,''),+r.area)));return m}
let migRe=null,migKey='';
function migParse(name){const M=migMap(),key=[...M.keys()].join('|');if(key!==migKey){migKey=key;const codes=[...M.keys()].sort((a,b)=>b.length-a.length).map(c=>c.replace(/[^A-Z0-9]/g,''));migRe=codes.length?new RegExp(`(?:(\\d+)\\s*[xX×*]\\s*)?\\b(${codes.join('|')})\\b(?:\\s*[xX×*]\\s*(\\d+))?`,'g'):null}
  if(!migRe||!name)return[];const t=String(name).toUpperCase().replace(/\bME\s+(\d)\b/g,'ME$1');const out=[];let m;migRe.lastIndex=0;
  while((m=migRe.exec(t))){const n=Math.max(1,Math.min(99,+(m[1]||m[3]||1)));out.push({code:m[2],n,area:M.get(m[2])})}return out}
/* the room's entitlement: its own setting, else ranks in its name. null = not checked */
/* rooms: those of its floor, when that is not the open one */
function migRoom(o,rooms){if(!o||o.t!=='room'||!migCfg().on)return null;if(o.ent==='none')return null;const M=migMap();
  const ranks=o.ent&&M.has(o.ent)?[{code:o.ent,n:1,area:M.get(o.ent)}]:migParse(o.name);if(!ranks.length)return null;
  const ent=ranks.reduce((a,r)=>a+r.n*r.area,0),area=roomNetHere(o,rooms),C=migCfg(),tol=(+C.tol||0)/100,diff=area-ent;
  /* over the moment it exceeds the entitlement; still OK down to tol below it (default 10%); under beyond that */
  const st=area>ent+0.05?'over':(C.under&&area<ent*(1-tol)-0.05?'under':'ok');
  return{ranks,ent,area,diff,st,label:ranks.map(r=>(r.n>1?r.n+' x ':'')+r.code).join(' + ')}}
const fixed=o=>isWallish(o)&&!o.site&&S.locked;
/* a blocked action on a locked room or wall says why (audit X3), once for each press: a drag across several locked things does not repeat it */
let lockSaid=false;addEventListener('pointerdown',()=>{lockSaid=false},true);
function lockMsg(){if(lockSaid)return;lockSaid=true;toast('Rooms and walls are locked. '+tT('Click')+' the padlock at the top to change them')}
function lockedHit(ev){const el=ev&&ev.target&&ev.target.closest&&ev.target.closest('[data-id]');const o=el&&byId(el.dataset.id);if(o&&fixed(o)){lockMsg();return true}return false}
/* wall runs: list of [a,b] segments, closing segment included for closed walls */
/* curved walls: o.bulge[i] is how far (mm) the middle of segment i bows out from the straight line; 0 or missing means straight.
   Everything downstream (3D, collisions, rooms, gaps, mini-map) reads wallSegs, which turns arcs into short straight pieces. */
function rawSegs(o){const p=o.pts||[],out=[];for(let i=0;i<p.length-1;i++)out.push([p[i],p[i+1],i]);if(o.closed&&p.length>2)out.push([p[p.length-1],p[0],p.length-1]);return out}
const segBulge=(o,i)=>(o.bulge&&+o.bulge[i])||0;
function arcGeom(a,b,h){const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,m=[(a[0]+b[0])/2,(a[1]+b[1])/2];
  if(Math.abs(h)<1)return{straight:true,m,n:[nx,ny],L,len:L,P:m};
  const r=(L*L/4+h*h)/(2*Math.abs(h)),sg=Math.sign(h),C=[m[0]+nx*(h-sg*r),m[1]+ny*(h-sg*r)],P=[m[0]+nx*h,m[1]+ny*h];
  const ta=Math.atan2(a[1]-C[1],a[0]-C[0]),tp=Math.atan2(P[1]-C[1],P[0]-C[0]);let d=tp-ta;while(d>Math.PI)d-=2*Math.PI;while(d<=-Math.PI)d+=2*Math.PI;
  return{straight:false,m,n:[nx,ny],L,r,C,P,ta,sweep:2*d,len:Math.abs(2*d)*r}}
function arcPoints(a,b,h){const g=arcGeom(a,b,h);if(g.straight)return[a,b];const n=Math.max(8,Math.min(64,Math.ceil(Math.abs(g.sweep)*g.r/250)));const out=[];
  for(let k=0;k<=n;k++){const t=g.ta+g.sweep*k/n;out.push([g.C[0]+Math.cos(t)*g.r,g.C[1]+Math.sin(t)*g.r])}out[0]=a;out[n]=b;return out}
/* free-form curves: a centripetal Catmull-Rom spline through the clicked points (it passes through every point, without loops or cusps) */
function splinePts(P0,closed){const P=P0.filter((p,i,a)=>i===0||Math.hypot(p[0]-a[i-1][0],p[1]-a[i-1][1])>1);const n=P.length;if(n<3)return P.slice();
  const at=i=>closed?P[(i%n+n)%n]:P[Math.max(0,Math.min(n-1,i))];const out=[P[0]];const spans=closed?n:n-1;
  for(let i=0;i<spans;i++){const p0=at(i-1),p1=at(i),p2=at(i+1),p3=at(i+2);const tj=(a,b)=>Math.pow(Math.max(1e-6,Math.hypot(b[0]-a[0],b[1]-a[1])),0.5);
    const t0=0,t1=t0+tj(p0,p1),t2=t1+tj(p1,p2),t3=t2+tj(p2,p3);const L=Math.hypot(p2[0]-p1[0],p2[1]-p1[1]),m=Math.max(6,Math.min(48,Math.ceil(L/200)));
    for(let k=1;k<=m;k++){const t=t1+(t2-t1)*k/m;const lp=(a,b,ta,tb)=>{const u=(tb-ta)||1e-6;return[(tb-t)/u*a[0]+(t-ta)/u*b[0],(tb-t)/u*a[1]+(t-ta)/u*b[1]]};
      const A1=lp(p0,p1,t0,t1),A2=lp(p1,p2,t1,t2),A3=lp(p2,p3,t2,t3),B1=lp(A1,A2,t0,t2),B2=lp(A2,A3,t1,t3),C=lp(B1,B2,t1,t2);out.push(k===m?p2.slice():C)}}
  if(closed)out.pop();return out}
function wallSegs(o){if(o.spline){const q=splinePts(o.pts||[],o.closed),out=[];for(let k=0;k<q.length-1;k++)out.push([q[k],q[k+1]]);if(o.closed&&q.length>2)out.push([q[q.length-1],q[0]]);return out}const out=[];rawSegs(o).forEach(([a,b,i])=>{const h=segBulge(o,i);if(!h){out.push([a,b]);return}const q=arcPoints(a,b,h);for(let k=0;k<q.length-1;k++)out.push([q[k],q[k+1]])});return out}
function wallPathPts(o){if(o.spline)return splinePts(o.pts||[],o.closed);const pts=[];rawSegs(o).forEach(([a,b,i],j)=>{const h=segBulge(o,i);const q=h?arcPoints(a,b,h):[a,b];q.forEach((p,k)=>{if(j>0&&k===0)return;pts.push(p)})});if(!pts.length)return(o.pts||[]).slice();return pts}
const newWallTh=()=>P.wall>0?P.wall:100;
function unionBox(list){const pts=[];list.forEach(o=>{const b=objBox(o);pts.push([b.x0,b.y0],[b.x1,b.y1])});return pts.length?bboxPts(pts):null}
/* a point and direction at distance s along a polyline; and where a point falls along it */
function polyLen(q){let L=0;for(let i=0;i<q.length-1;i++)L+=Math.hypot(q[i+1][0]-q[i][0],q[i+1][1]-q[i][1]);return L}
function polyAt(q,s){for(let i=0;i<q.length-1;i++){const a=q[i],b=q[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(s<=l||i===q.length-2){const f=l?Math.max(0,Math.min(1,s/l)):0;return{p:[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f],ang:Math.atan2(b[1]-a[1],b[0]-a[0])}}s-=l}return{p:q[0],ang:0}}
function polyProj(q,p){let best={s:0,d:1e18},acc=0;for(let i=0;i<q.length-1;i++){const a=q[i],b=q[i+1],dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy||1,l=Math.sqrt(l2);const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l2));const d=Math.hypot(a[0]+dx*t-p[0],a[1]+dy*t-p[1]);if(d<best.d)best={s:acc+t*l,d,i,t};acc+=l}return best}
function polyArea(p){let a=0;for(let i=0;i<p.length;i++){const q=p[i],r=p[(i+1)%p.length];a+=q[0]*r[1]-r[0]*q[1]}return a/2}
function centroid(p){let A=polyArea(p),cx=0,cy=0;if(Math.abs(A)<1){const b=bboxPts(p);return[(b.x0+b.x1)/2,(b.y0+b.y1)/2]}for(let i=0;i<p.length;i++){const q=p[i],r=p[(i+1)%p.length],f=q[0]*r[1]-r[0]*q[1];cx+=(q[0]+r[0])*f;cy+=(q[1]+r[1])*f}return[cx/(6*A),cy/(6*A)]}
function boxHit(a,b){return a.x0<b.x1&&b.x0<a.x1&&a.y0<b.y1&&b.y0<a.y1}
function polysHit(A,B){
  for(const P of[A,B]){for(let i=0;i<P.length;i++){const p1=P[i],p2=P[(i+1)%P.length];const nx=p2[1]-p1[1],ny=p1[0]-p2[0],L=Math.hypot(nx,ny);if(L<1e-9)continue;
    let a0=Infinity,a1=-Infinity,b0=Infinity,b1=-Infinity;
    for(const q of A){const v=(q[0]*nx+q[1]*ny)/L;if(v<a0)a0=v;if(v>a1)a1=v}
    for(const q of B){const v=(q[0]*nx+q[1]*ny)/L;if(v<b0)b0=v;if(v>b1)b1=v}
    if(a1<=b0+2||b1<=a0+2)return false}}
  return true;
}
/* pointInPoly for many points on one line: gives x => is it inside one of the outlines. The same rule, the sides gone through once */
function rowInPolys(L,y){const X=[];L.forEach(p=>{const xs=[];for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>y)!==(p[j][1]>y))xs.push((p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0]);if(xs.length)X.push(xs)});return x=>X.some(xs=>{let c=false;for(let i=0;i<xs.length;i++)if(x<xs[i])c=!c;return c})}
function pointInPoly(x,y,p){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){if(((p[i][1]>y)!==(p[j][1]>y))&&(x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0]))c=!c}return c}

