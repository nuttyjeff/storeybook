/* ================= curved roads and fences in pieces that suit what is built on them; and how high an item stands ================= */
/* The path of a curve comes in some 145 short pieces (wallPathPts). What is spaced along a road or a fence is spaced along its whole length, not along each piece. */
const siteCurved=o=>wallPathPts(o).length>(o.pts||[]).length+(o.closed?1:0);
/* the points of a road or fence, one after the other, the first again at the end when it is closed */
function sitePathPts(o){const P=wallPathPts(o).filter((p,i,a)=>!i||Math.hypot(p[0]-a[i-1][0],p[1]-a[i-1][1])>=1);if(o.closed&&P.length>2&&Math.hypot(P[0][0]-P.at(-1)[0],P[0][1]-P.at(-1)[1])>=1)P.push(P[0]);return P}
/* the point `at` mm along a path */
function pathAt(P,cum,at){let i=1;while(i<P.length-1&&cum[i]<at)i++;const l=cum[i]-cum[i-1]||1,t=Math.max(0,Math.min(1,(at-cum[i-1])/l));return[P[i-1][0]+(P[i][0]-P[i-1][0])*t,P[i-1][1]+(P[i][1]-P[i-1][1])*t]}
const pathCum=P=>{const c=[0];for(let i=1;i<P.length;i++)c.push(c[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));return c};
/* a fence: its points, and which of them carry a post. A straight one keeps its own points, a post at each. A curved one goes in even pieces of about 1.25 m with a post at
   every second, and keeps its sharp corners */
function fencePath(o){let P=wallPathPts(o).slice();if(o.closed)P.push(P[0]);if(!siteCurved(o))return{P,post:null};P=sitePathPts(o);const out=[P[0]],post=[true];let a=0;
  const run=b=>{const R=P.slice(a,b+1),c=pathCum(R),L=c.at(-1),n=2*Math.max(1,Math.ceil(L/2500));for(let k=1;k<=n;k++){out.push(k===n?R.at(-1):pathAt(R,c,L*k/n));post.push(k%2===0)}a=b};
  for(let i=1;i<P.length-1;i++){const u=Math.atan2(P[i][1]-P[i-1][1],P[i][0]-P[i-1][0]),v=Math.atan2(P[i+1][1]-P[i][1],P[i+1][0]-P[i][0]);if(Math.abs(Math.atan2(Math.sin(v-u),Math.cos(v-u)))>0.5)run(i)}
  run(P.length-1);return{P:out,post}}
/* is a post wanted at t mm along piece i of length L? Always at a gate; on a curve one post for each place, not one from each side of it */
const fencePost=(F,i,t,L)=>!F.post||t>1&&t<L-1||(t<=1?F.post[i]:i===F.P.length-2&&F.post[i+1]);
/* the dashes of a curved road's centre line: 2.5 m long, one every 5 m along the road, each as the straight bits [from, to] that follow the curve */
function roadDashes(o){const P=sitePathPts(o),c=pathCum(P),L=c.at(-1),out=[];for(let t=1000;t+2500<L-500;t+=5000)for(let k=0;k<4;k++)out.push([pathAt(P,c,t+k*625),pathAt(P,c,t+(k+1)*625)]);return out}
/* ---- how high an item stands above the slab, mm: its own height above the floor (o.z), and the raised floor of the room it stands in. What belongs to the building or hangs from
   the ceiling is measured from the slab: doors, windows, columns, beams, stairs and lifts, services and what is outside ---- */
const raiseTakes=o=>o.t==='item'&&!isOpening(o)&&!isBldObj(o)&&!isCol(o)&&!isBeam(o)&&!isCeil(o)&&!isDev(o)&&!isRiser(o)&&!isSite(o);
const raisedRooms=()=>S.objs.filter(r=>r.t==='room'&&r.raise>0&&r.pts);
function itemRaise(o,x,y,R){if(!raiseTakes(o))return 0;let h=0;(R||raisedRooms()).forEach(r=>{if(r.raise>h&&pointInPoly(x==null?o.x:x,y==null?o.y:y,r.pts))h=r.raise});return h}
const itemLift=(o,x,y,R)=>(+o.z||0)+itemRaise(o,x,y,R);
/* ---- a drag in 3D: {orig: what moves and where it was, gs: the drawn group of each item, rest: the meshes of the walls, rooms and lines that move with it} ---- */
/* what goes with a drag: the whole selection with what stands in it, as on the plan. The padlock holds rooms and walls here too, and says so */
function mv3List(){const all=selList(),l=all.filter(o=>!fixed(o));return{list:l.concat(carried(l)),held:l.length<all.length}}
/* doors, windows and what hangs on a wall slide along walls only when they are dragged by themselves: with a wall or a room in the drag they go as it goes (seatWindows, 230) */const mv3Seats=m=>m.orig.every(([,o])=>o.t==='item');
function mv3Take(list,kids,p0,pid){const gs={},rest=[],own=new Set(list.filter(o=>o.t!=='item').map(o=>o.id));kids.forEach(c=>{const id=c.userData.id;if(!id)return;gs[id]=c;if(own.has(id))rest.push([c,c.position.x,c.position.z])});
  const id=(list.find(o=>o.t==='item')||list[0]).id;return{p0,pid,id,orig:list.map(o=>[o.id,clone(o)]),gs:Object.fromEntries(Object.entries(gs).filter(([k])=>!own.has(k))),rest,rsd:raisedRooms().filter(r=>!own.has(r.id)),up:raisedRooms().filter(r=>own.has(r.id)),dx:0,dy:0,moved:false}}
/* its height on the way: on the raised floor it passes over, or on the one that moves with it */const mv3Lift=(m,o,x,y)=>Math.max(itemLift(o,x,y,m.rsd),itemLift(o,null,null,m.up));
function mv3Rest(m,dx,dy){m.rest.forEach(([c,x,z])=>{c.position.x=x+dx*0.001;c.position.z=z+dy*0.001})}
