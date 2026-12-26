/* ================= floors: what stays right when the list of floors changes =================
   One place for what the Floors panel (660), the commands (500, 502), the floor planner (468) and two windows on one plan (690) have in common (26 Dec 2026):
   each did it by hand and each forgot something else: a room's name, a stair, a pin, the number of storeys in the brief */
/* a floor gets walls, doors and rooms of its own. The names its rooms had on this floor go with it */
function flrOwn(b,l){if(l.unique)return false;const nm=l.names||{};l.base=clone(b.typical||[]).map(o=>{if(o.t==='room'&&nm[o.id]!=null)o.name=nm[o.id];return o});l.unique=true;l.names={};return true}
/* the last floor above ground is not deleted: a building of basements alone is no building */
const flrLast=(b,l)=>l.kind!=='B'&&b.levels.filter(q=>q.kind!=='B').length<2;
/* the outline of the nearest floor below that has one */
function flrUnder(b,l){for(let i=b.levels.indexOf(l)-1;i>=0&&b.levels[i].kind!=='B';i--){const p=archOutline(floorObjsOf(S,b.levels[i].id)||[]);if(p)return p}return null}
/* the furniture, labels and room names of floor f on floor d. A room is the same room by its id, or by the same outline; a room with no match keeps its name */
function flrFitTo(b,f,d){const key=o=>JSON.stringify((o.pts||[]).map(p=>p.map(Math.round))),real=l=>(l.unique?l.base||[]:b.typical||[]).filter(o=>o.t==='room').map(o=>({id:o.id,k:key(o),n:!l.unique&&l.names&&l.names[o.id]!=null?l.names[o.id]:o.name}));
  const from=real(f),ids=new Map(from.map(q=>[q.id,q.n])),ks=new Map(from.map(q=>[q.k,q.n])),nameOf=o=>ids.has(o.id)?ids.get(o.id):ks.get(key(o));d.fit=flrFit(f.fit);
  if(d.unique){d.base=(d.base||[]).map(o=>{const n=o.t==='room'?nameOf(o):null;return n!=null&&n!==o.name?Object.assign({},o,{name:n}):o});return}
  const nm=Object.assign({},d.names);(b.typical||[]).forEach(o=>{if(o.t!=='room')return;const n=nameOf(o);if(n==null)return;if(n===o.name)delete nm[o.id];else nm[o.id]=n});d.names=nm}
/* stairs, lifts and shafts stand where they stand: when floors change places, one that ran from the lowest to the sixth still does. Call it before, and what it gives after */
function flrHold(b){const R=(b.cores||[]).map(c=>[c,coreRange(b,c)]);return()=>R.forEach(([c,[lo,hi]])=>{if(c.from)c.from=b.levels[lo].id;if(c.to)c.to=b.levels[hi].id})}
/* the Floors panel's buttons: called before the list changes; what it gives is called after, with {the new floor's id: the floor it was copied from}. The planner's brief keeps step (flrBrief, 502), and cores hold when floors only changed places */
function flrWatch(b){const ids=b.levels.map(l=>l.id),up0=flrUps(b).map(l=>l.id),hold=flrHold(b),rooms={};if(b.arch)b.levels.forEach(l=>{rooms[l.id]=(floorObjsOf(S,l.id)||[]).filter(o=>o.t==='room').map(o=>o.name)});
  return src=>{const now=b.levels.map(l=>l.id);if(now.length===ids.length&&now.every(i=>ids.includes(i)))hold();if(!flrSame(up0,flrUps(b).map(l=>l.id)))flrBrief(b,up0,src||{},rooms)}}
/* pins on a floor. They go with it when it is deleted (Undo brings both back): left in the list they could never be seen again */
const flrPins=id=>(S.pins||[]).filter(p=>p&&!p.roof&&p.lv===id);
function flrPinsOff(id){const n=flrPins(id).length;if(n)S.pins=S.pins.filter(p=>!p||p.roof||p.lv!==id);return n}
/* the core when only some floors are planned. was: what the planner drew before (or, with "replace", all of it); now: the new pieces; on: the floors planned.
   A floor that is not planned keeps its stairs, lifts and shafts, and a piece in the same place on both is one piece all the way. Gives what to say, or null */
function flrCores(b,was,now,on){const L=b.levels,key=c=>[c.code||c.shape,Math.round(c.x/5),Math.round(c.y/5),Math.round(c.w/5),Math.round(c.d/5),(((+c.r||0)%360)+360)%360].join('|'),M=new Map(),add=(c,fl)=>{const k=key(c);if(!M.has(k))M.set(k,{c,fl:new Set()});fl.forEach(i=>M.get(k).fl.add(i))};
  const P=[],rest=c=>{const[lo,hi]=coreRange(b,c),o=[];for(let i=lo;i<=hi;i++)if(!on.has(L[i].id))o.push(i);return o};L.forEach((l,i)=>{if(on.has(l.id))P.push(i)});now.forEach(c=>add(c,P));const same=was.length&&was.every(c=>M.has(key(c)));was.forEach(c=>{const o=rest(c);if(o.length)add(c,o)});
  let cut=0;M.forEach(({c,fl})=>{const s=[...fl].sort((p,q)=>p-q);let a=0;for(let i=1;i<=s.length;i++)if(i===s.length||s[i]!==s[i-1]+1){const q=a?Object.assign(clone(c),{id:uid()}):c;delete q.from;delete q.to;if(s[a]>0||s[i-1]<L.length-1){q.from=L[s[a]].id;q.to=L[s[i-1]].id}if(a)cut++;b.cores.push(q);a=i}});
  if(!was.length||same&&!cut)return null;const left=L.filter(l=>l.kind!=='B'&&!on.has(l.id));if(!left.length)return null;const nm=levelNames(b);return`The core on ${left.length>6?`${left.length} other floors`:left.map(l=>nm[l.id]).join(', ')} is as it was, and the one planned now is not the same: check that the stairs and lifts line up, or plan every floor again.`}
/* two windows changed the list of floors at once (690): the order is height, so an added floor goes beside the floor it was put by, and the order of the window that changed it stands */
function flrOrder(b,m,t,out){const has=new Map(out.map(x=>[x.id,x])),B=(b||[]).map(x=>x.id),ids=a=>a.map(x=>x.id),both=new Set(B.filter(i=>ids(m).includes(i)&&ids(t).includes(i))),seq=a=>a.filter(i=>both.has(i)).join('|'),mine=seq(ids(m))!==seq(B)&&seq(ids(t))===seq(B),[A,C]=mine?[m,t]:[t,m],o=ids(A).filter(i=>has.has(i));
  ids(C).forEach((i,k,L)=>{if(!has.has(i)||o.includes(i))return;let p=k-1;while(p>=0&&!o.includes(L[p]))p--;if(p>=0){o.splice(o.indexOf(L[p])+1,0,i);return}let n=k+1;while(n<L.length&&!o.includes(L[n]))n++;o.splice(n<L.length?o.indexOf(L[n]):o.length,0,i)});
  return o.map(i=>has.get(i)).sort((x,y)=>(x.kind==='B'?0:1)-(y.kind==='B'?0:1))}
/* the part of the outlines A that none of the outlines B covers, as pieces that never overlap: level strips between the corners and crossings, each cut where a side goes through it. Exact for straight sides, whatever their angle */
function flrOpenTo(A,B){if(!A||!A.length)return[];B=B||[];const S1=[];A.concat(B).forEach(p=>p.forEach((a,i)=>{const c=p[(i+1)%p.length];if(Math.abs(a[1]-c[1])>0.01)S1.push(a[1]<c[1]?[a,c]:[c,a])}));const X=(s,y)=>s[0][0]+(s[1][0]-s[0][0])*(y-s[0][1])/(s[1][1]-s[0][1]),ys=A.concat(B).flat().map(p=>p[1]);
  if(S1.length<400)for(let i=0;i<S1.length;i++)for(let j=i+1;j<S1.length;j++){const p=S1[i],q=S1[j],lo=Math.max(p[0][1],q[0][1]),hi=Math.min(p[1][1],q[1][1]);if(hi<=lo)continue;const d0=X(p,lo)-X(q,lo),d1=X(p,hi)-X(q,hi);if(d0*d1<0)ys.push(lo+(hi-lo)*d0/(d0-d1))}
  const Y=[...new Set(ys.map(v=>Math.round(v)))].sort((p,q)=>p-q),out=[];let open=[];
  for(let j=0;j+1<Y.length;j++){const y0=Y[j],y1=Y[j+1],ym=(y0+y1)/2,C=S1.filter(s=>s[0][1]<ym&&s[1][1]>ym).sort((p,q)=>X(p,ym)-X(q,ym)),row=[];
    for(let i=0;i+1<C.length;i++){const x=(X(C[i],ym)+X(C[i+1],ym))/2;if(X(C[i+1],ym)-X(C[i],ym)<1||!A.some(p=>pointInPoly(x,ym,p))||B.some(p=>pointInPoly(x,ym,p)))continue;const l=[X(C[i],y0),X(C[i],y1)],r=[X(C[i+1],y0),X(C[i+1],y1)],w=row[row.length-1];if(w&&Math.abs(w.r[0]-l[0])<1&&Math.abs(w.r[1]-l[1])<1)w.r=r;else row.push({l,r,y0,y1})}
    /* the same piece carried on from the strip below is one piece */open=row.map(q=>{const v=Math.abs(q.l[0]-q.l[1])<1&&Math.abs(q.r[0]-q.r[1])<1,w=v&&open.find(z=>z.v&&Math.abs(z.l[1]-q.l[0])<1&&Math.abs(z.r[1]-q.r[0])<1);if(w){w.y1=q.y1;return w}q.v=v;out.push(q);return q})}
  /* a rim thinner than a wall, where one floor's walls are thicker than the next one's, is no roof */return out.filter(q=>q.y1-q.y0>350&&Math.max(q.r[0]-q.l[0],q.r[1]-q.l[1])>350).map(q=>[[q.l[0],q.y0],[q.r[0],q.y0],[q.r[1],q.y1],[q.l[1],q.y1]].filter((p,i,Z)=>{const n=Z[(i+1)%4];return Math.hypot(p[0]-n[0],p[1]-n[1])>1}))}
