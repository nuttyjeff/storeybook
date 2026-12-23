/* ================= wall types, 1 of 4: what a wall is made of, and where that is kept =================
   A wall can be brick, block, concrete, a drywall partition, a glass partition, or not set. "Not set" is every plan made before 23 Dec 2026: it draws, counts
   and exports exactly as it did.
   Most walls are not objects: they are the edges of rooms. So a drawn wall keeps its type on itself (o.wt = one entry) and a room keeps one entry for each of its
   sides (o.wt = {p: the outline the entries belong to, e: [entry or null, one a side], x: parts}). x holds the walls this room shares: when a side of one room
   is set, the stretch of each neighbour's side it lies on notes it too, as {i: side, s, f: from and to in mm along it, e: entry}, so the wall that is left
   standing when that room is deleted or moved away is still what it was. It sits on the object, so undo, copy, typical floors, files and the
   version before this one (which keeps fields it does not know) all carry it with no work of their own.
   An entry is {k, n, f, nf, s, ns}: k the type, f the fire rating and s the sound rating, both words a person typed. A wall between two rooms is one wall with an
   entry on each side, and may lie on a drawn wall too: the entry set last (the highest n) is the wall's. n above 0 is a person's choice, 0 the person's default
   for new walls, and below 0 the app's own starting value, which any choice of a person's goes before. An empty k with n above 0 is "not set", chosen.
   The app never fills in a rating, never works one out from a type, and never says that a type meets one. */
const WT={brick:{name:'Brick',item:'Brick',col:'#a65f46',ifc:'Brick'},block:{name:'Block',item:'Block',col:'#a9a9a4',ifc:'Concrete block'},conc:{name:'Concrete',item:'Concrete',col:'#8b8f92',ifc:'Concrete'},
  dry:{name:'Drywall partition',short:'Drywall',item:'Drywall',col:'#e9e6df',ifc:'Gypsum board on studs'},glass:{name:'Glass partition',short:'Glass',item:'Glass',col:'#a9d3ea',ifc:'Glass'}};
const WT_KEYS=Object.keys(WT),wtName=k=>WT[k]?WT[k].name:'Not set';
/* what the app gives the walls of a building it plans itself. STARTING VALUES of this app, not rules and not taken from any code: one place, to be changed here.
   The rank says which goes first where two of them meet on one wall (a toilet beside a stair is the stair's concrete) */
const WT_START={core:{k:'conc',n:-1,say:'stairs, lifts and shafts'},outside:{k:'brick',n:-2,say:'outside walls'},cellar:{k:'conc',n:-2,say:'outside walls of a basement'},front:{k:'glass',n:-3,say:'walls that are drawn as full-height glass'},wet:{k:'block',n:-4,say:'toilets, pantries and other wet rooms'},between:{k:'dry',n:-5,say:'walls between other rooms'}};
const WT_RE={core:/\b(stair(case|well)?s?|lifts?|lift lobby|risers?|shafts?|escape)\b/i,wet:/\b(toilets?|wash ?rooms?|wcs?|showers?|bath(room)?s?|pantry|pantries|kitchens?|cookhouse|laundry|cleaners?|janitor)\b/i};
/* words for a type, as people write them */
function wtKind(t){t=String(t==null?'':t).toLowerCase().trim();if(WT[t])return t;if(/^(none|not set|unset|no type|clear|remove|plain)$/.test(t))return'';return/glaz|glass/.test(t)?'glass':/dry ?wall|gypsum|plaster ?board|stud|partition board|\bdry\b/.test(t)?'dry':/concrete block|cement block|hollow block|block ?work|\bblocks?\b/.test(t)?'block':/brick/.test(t)?'brick':/concrete|\brc\b|\bconc\b/.test(t)?'conc':/^partitions?$/.test(t)?'dry':null}
const WT_TXT=60,wtTxt=v=>String(v==null?'':v).replace(/[<>"'`\\\u0000-\u001f\u007f]/g,'').replace(/\s+/g,' ').trim().slice(0,WT_TXT);
/* a file is not trusted: an entry holds a known type, whole numbers and plain words, or it is dropped */
function wtEntry(e){if(!e||typeof e!=='object'||Array.isArray(e))return null;const o={},int=v=>typeof v==='number'&&isFinite(v)&&Math.abs(v)<1e9?Math.round(v):0;if(typeof e.k==='string'&&(e.k===''||WT_KEYS.includes(e.k))){o.k=e.k;o.n=int(e.n)}
  [['f','nf'],['s','ns']].forEach(([k,n])=>{if(typeof e[k]==='string'&&int(e[n])>0){o[k]=wtTxt(e[k]);o[n]=int(e[n])}});return Object.keys(o).length?o:null}
function wtClean(o){if(o.wt===undefined)return;if(o.t==='wall'&&!o.site){const e=wtEntry(o.wt);if(e)o.wt=e;else delete o.wt;return}
  if(o.t==='room'&&o.wt&&typeof o.wt==='object'&&Array.isArray(o.wt.p)&&Array.isArray(o.wt.e)){const p=o.wt.p.filter(isPair).map(q=>[+q[0],+q[1]]),e=o.wt.e.slice(0,p.length).map(wtEntry);
    if(p.length===o.wt.p.length&&p.length>=3&&e.length===p.length){const x=(Array.isArray(o.wt.x)?o.wt.x:[]).slice(0,WT_PARTS).map(z=>{const q=z&&typeof z==='object'?wtEntry(z.e):null;return q&&Number.isInteger(z.i)&&z.i>=0&&z.i<p.length&&typeof z.s==='number'&&typeof z.f==='number'&&z.s>=0&&z.f>z.s&&z.f<1e9?{i:z.i,s:z.s,f:z.f,e:q}:null}).filter(Boolean);
      if(e.some(Boolean)||x.length){o.wt=wtKeep(p,e,x);return}}}delete o.wt}
/* ---------- the entries of a room's sides, kept in step with its outline ---------- */
const wtSameP=(a,b)=>a.length===b.length&&a.every((p,i)=>p[0]===b[i][0]&&p[1]===b[i][1]),wtCopyP=p=>p.map(q=>[q[0],q[1]]);
/* the entry of the old side that a new side lies along: the same line, and the new side's middle on it. From several old outlines the one set last */
function wtAlong(a,b,old){const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1)return null;const ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L,m=[(a[0]+b[0])/2,(a[1]+b[1])/2];let best=null;
  old.forEach(o=>o.p.forEach((p,i)=>{const e=o.e[i];if(!e)return;const q=o.p[(i+1)%o.p.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l<1||Math.abs(((q[0]-p[0])*uy-(q[1]-p[1])*ux)/l)>0.02||segDist(m[0],m[1],p,q)>5)return;best=wtMix(best,e)}));return best}
/* two entries of one wall: each of its three facts from the one set last */
function wtMix(a,b){if(!a)return b;if(!b)return a;const o={},put=(k,n)=>{const x=a[k]!==undefined?a[n]:-Infinity,y=b[k]!==undefined?b[n]:-Infinity;if(x===-Infinity&&y===-Infinity)return;const w=y>x?b:a;o[k]=w[k];o[n]=w[n]};put('k','n');put('f','nf');put('s','ns');return o}
/* what a room keeps: nothing at all when nothing is set */
const WT_PARTS=400,wtKeep=(p,e,x)=>{const o={p:wtCopyP(p),e};if(x&&x.length)o.x=x.slice(-WT_PARTS);return o};
/* the stretch [s, f] of the line a to b that p to q lies on, in mm from a; null when they are not on one line (within tol) or do not meet */
function wtLie(a,b,p,q,tol){const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1)return null;const ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L,off=r=>Math.abs(-(r[0]-a[0])*uy+(r[1]-a[1])*ux),al=r=>(r[0]-a[0])*ux+(r[1]-a[1])*uy;if(off(p)>tol||off(q)>tol)return null;const s=al(p),f=al(q),lo=Math.max(0,Math.min(s,f)),hi=Math.min(L,Math.max(s,f));return hi-lo>1?[lo,hi]:null}
const wtAt=(p,i,d)=>{const a=p[i],b=p[(i+1)%p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[a[0]+(b[0]-a[0])*d/L,a[1]+(b[1]-a[1])*d/L]};
/* the parts of an outline that changed: a part stays where it is while its side is still on that line, goes along when the room was moved, and is found again by where it lies when corners were added or taken away */
function wtParts(old,pts,by){const out=[];(old.x||[]).forEach(z=>{const P=wtAt(old.p,z.i,z.s),Q=wtAt(old.p,z.i,z.f);let hit=false;pts.forEach((a,j)=>{if(by&&by(z.i)!==j)return;const b=pts[(j+1)%pts.length],g=wtLie(a,b,P,Q,5);if(g){hit=true;out.push({i:j,s:g[0],f:g[1],e:z.e});return}
      if(by&&!wtLie(a,b,old.p[z.i],old.p[(z.i+1)%old.p.length],5)){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),f=Math.min(L,z.f);if(f-z.s>1)out.push({i:j,s:z.s,f,e:z.e})}})});return out}
/* one entry a side. The outline changed since: the same number of corners is the same sides moved (a drag, a turn, a mirror); any other is matched by where the sides lie */
function wtSides(r){const w=r.wt;if(!w||!w.e||!Array.isArray(r.pts))return null;if(wtSameP(w.p,r.pts))return w.e;
  const same=w.p.length===r.pts.length,e=same?w.e:r.pts.map((a,i)=>wtAlong(a,r.pts[(i+1)%r.pts.length],[w])),x=wtParts(w,r.pts,same?i=>i:null);if(!e.some(Boolean)&&!x.length){delete r.wt;return null}r.wt=wtKeep(r.pts,e,x);return e}
const wtX=r=>wtSides(r)&&r.wt.x||[];
const wtOf=(o,i)=>o.t==='wall'?o.wt||null:(e=>e&&e[i]||null)(wtSides(o));
/* which way a side faces: 0 to 3, a quarter turn each */
function wtFace(p,i){const a=p[i],b=p[(i+1)%p.length],s=polyArea(p)<0?-1:1;return Math.round(Math.atan2(-(b[0]-a[0])*s,(b[1]-a[1])*s)*2/Math.PI+4)%4}
/* a box room set out afresh by its width and depth, whose corners may start elsewhere: each side keeps the entry of the side that faced its way */
function wtRect(r,pts){const e=wtSides(r);if(e&&e.length===4&&pts.length===4){const was=r.pts,to=pts.map((p,i)=>was.findIndex((q,j)=>wtFace(was,j)===wtFace(pts,i)));r.wt=wtKeep(pts,to.map(j=>e[j]||null),wtParts(r.wt,pts,i=>to.indexOf(i)))}return pts}
/* rooms split or merged along walls (100-rooms.js): the parts take the entries of the sides they lie along */
function wtHold(m){const L=m.filter(r=>r.wt&&wtSides(r)).map(r=>r.wt);return L.length?L:null}
function wtGive(rooms,old){if(old)rooms.forEach(r=>{if(!r)return;const e=r.pts.map((a,i)=>{const x=wtAlong(a,r.pts[(i+1)%r.pts.length],old);return x&&Object.assign({},x)}),x=old.flatMap(w=>wtParts(w,r.pts,null));if(e.some(Boolean)||x.length)r.wt=wtKeep(r.pts,e,x);else delete r.wt})}
/* the number the next choice gets: after every one on this floor */
function wtNext(objs){let n=0;const see=e=>{if(e)n=Math.max(n,e.n||0,e.nf||0,e.ns||0)};(objs||S.objs).forEach(o=>{if(!o.wt)return;if(o.t==='wall')see(o.wt);else if(o.t==='room'&&o.wt.e){o.wt.e.forEach(see);(o.wt.x||[]).forEach(z=>see(z.e))}});return n+1}
/* an entry from what is chosen (v has any of k, f, s), and an entry without the facts a later choice took the place of */
const wtFacts=(v,n)=>{const e={};if(v.k!==undefined){e.k=v.k;e.n=n}if(v.f!==undefined){e.f=wtTxt(v.f);e.nf=n}if(v.s!==undefined){e.s=wtTxt(v.s);e.ns=n}return e},WT_N={k:'n',f:'nf',s:'ns'};
function wtLess(e,by){const o=Object.assign({},e);['k','f','s'].forEach(k=>{const n=WT_N[k];if(by[k]!==undefined&&o[k]!==undefined&&!(o[n]>by[n])){delete o[k];delete o[n]}});return Object.keys(o).length?o:null}
/* write part of an entry */
function wtPut(o,i,v,n){const add=wtFacts(v,n),e=Object.assign({},wtOf(o,i)||{},add);if(o.t==='wall'){o.wt=e;return}const c=wtSides(o),L=c?c.slice():o.pts.map(()=>null);L[i]=e;o.wt=wtKeep(o.pts,L,(c&&o.wt.x||[]).map(z=>{if(z.i!==i)return z;const q=wtLess(z.e,add);return q&&{i:z.i,s:z.s,f:z.f,e:q}}).filter(Boolean))}
/* write it on a stretch of a side only */
function wtPart(o,i,s,f,add){const c=wtSides(o),L=c?c.slice():o.pts.map(()=>null);let put=Object.assign({},add);const x=(c&&o.wt.x||[]).map(z=>{if(z.i!==i||z.s<s-1||z.f>f+1)return z;const q=wtLess(z.e,add);if(q&&z.s<s+1&&z.f>f-1){put=wtMix(q,put);return null}return q&&{i,s:z.s,f:z.f,e:q}}).filter(Boolean);x.push({i,s,f,e:put});o.wt=wtKeep(o.pts,L,x)}
/* the neighbours' sides that a chosen side lies on note the choice, unless they have a later one of their own */
function wtShare(objs,sides,add){const N=['k','f','s'].filter(k=>add[k]!==undefined),R=objs.filter(r=>r.t==='room'&&!r.nowall&&r.pts).map(r=>({r,b:bboxPts(r.pts)}));sides.forEach(q=>{if(q.i<0||!q.a)return;const x0=Math.min(q.a[0],q.b[0])-6,x1=Math.max(q.a[0],q.b[0])+6,y0=Math.min(q.a[1],q.b[1])-6,y1=Math.max(q.a[1],q.b[1])+6;
  R.forEach(({r,b})=>{if(r===q.o||b.x0>x1||b.x1<x0||b.y0>y1||b.y1<y0)return;r.pts.forEach((a,j)=>{const g=wtLie(a,r.pts[(j+1)%r.pts.length],q.a,q.b,5);if(!g)return;const e=wtOf(r,j);if(e&&N.every(k=>e[k]!==undefined&&e[WT_N[k]]>=add[WT_N[k]]))return;wtPart(r,j,g[0],g[1],add)})})})}
/* a choice on some sides of one floor. A side with part: [s, f] is only that stretch of it */
function wtChoose(objs,sides,v){const n=wtNext(objs);sides.forEach(q=>{if(q.part)wtPart(q.o,q.i,q.part[0],q.part[1],wtFacts(v,n));else wtPut(q.o,q.i,v,n)});wtShare(objs,sides,wtFacts(v,n));return n}
/* ---------- the floor's walls with their types ---------- */
const wtHas=objs=>objs.some(o=>o.wt&&(o.t==='room'||o.t==='wall'));
/* pieces that never overlap (toWalls, 472-takeoff.js), each with its entry in w.wt. Kept until a wall, a room or the wall thickness changes */
let WTC={key:'',v:null};
function wtWalls(objs){objs=objs||S.objs;const key=JSON.stringify([+P.wall||0,objs.filter(o=>o.t==='room'||o.t==='wall').map(o=>[o.id,o.pts,o.wt,o.th,o.h,o.bulge,o.spline,o.closed,o.nowall,o.bridge,o.sg,o.site,o.facade])]);if(WTC.key!==key)WTC={key,v:toWalls(objs)};return WTC.v}
/* the sides of a room, or a drawn wall, as [{o, i, a, b, L}] */
const wtSidesOf=o=>o.t==='wall'?(o.site?[]:[{o,i:-1,L:wallSegs(o).reduce((s,[a,b])=>s+Math.hypot(b[0]-a[0],b[1]-a[1]),0)}]):o.t==='room'&&!o.nowall&&o.pts?o.pts.map((a,i)=>{const b=o.pts[(i+1)%o.pts.length];return{o,i,a,b,L:Math.hypot(b[0]-a[0],b[1]-a[1])}}):[];
/* what a side is, with whatever is on its other face taken in: the type of the longest part of it, and mixed when parts differ */
function wtSideNow(q,W){W=W||wtWalls();const segs=q.i<0?wallSegs(q.o):[[q.a,q.b]],by=new Map(),fs2=new Map(),ss=new Map(),st=new Map(),add=(m,k,l)=>m.set(k,(m.get(k)||0)+l);
  segs.forEach(([a,b])=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1)return;const ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L;W.forEach(w=>{const pd=p=>Math.abs(-(p[0]-a[0])*uy+(p[1]-a[1])*ux),al=p=>(p[0]-a[0])*ux+(p[1]-a[1])*uy;if(pd(w.a)>5||pd(w.b)>5)return;const s0=al(w.a),s1=al(w.b),l=Math.min(L,Math.max(s0,s1))-Math.max(0,Math.min(s0,s1));if(l<1)return;const e=w.wt||{};add(by,e.k||'',l);add(fs2,e.f||'',l);add(ss,e.s||'',l);add(st,e.k&&e.n<0?1:0,l)})});
  const top=m=>[...m].sort((p,r)=>r[1]-p[1])[0];const k=top(by),f=top(fs2),s=top(ss);if(!k){const e=wtOf(q.o,q.i)||{};return{k:e.k||'',f:e.f||'',s:e.s||'',mixed:false,start:e.n<0,some:e.n<0}}return{k:k[0],f:f[0],s:s[0],mixed:by.size>1,mixF:fs2.size>1,mixS:ss.size>1,start:st.has(1)&&!st.has(0),some:st.has(1)}}
/* ---------- a person's choice: one Undo ---------- */
const WT_LOCK='Those walls are locked. Unlock rooms and walls first';
function wtSet(sides,v,quiet){sides=sides.filter(q=>q&&!fixed(q.o));if(!sides.length){if(!quiet)toast(WT_LOCK);return 0}/* a rating typed for the wall as it was stays, so say so */let had=false;if(!quiet&&v.k&&wtRated(S.objs)){const W=wtWalls();had=sides.some(q=>{const e=wtSideNow(q,W);return(e.f||e.s||e.mixF||e.mixS)&&(e.k!==v.k||e.mixed)})}
  if(!quiet)checkpoint();wtChoose(S.objs,sides,v);if(!quiet){wtShown();if(had)toast('Type changed. The rating typed for this wall was kept: check it still suits')}return had?-1:sides.length}
const wtShown=()=>{markDirty();render();if(is3D)build3D();renderInspector()},wtRated=objs=>objs.some(o=>o.wt&&(o.t==='wall'?[o.wt]:[...(o.wt.e||[]),...(o.wt.x||[]).map(z=>z.e)]).some(e=>e&&(e.f||e.s)));
/* the app's starting values made a person's own, on every floor. Their order is kept, or a wall between a stair and an office would change type */
function wtKeepAll(){if(S.locked)return toast(WT_LOCK);const st=wtStores(null).map(s=>s.objs);if(!st.some(wtStarted))return toast('No wall has a starting type');checkpoint();const up=(e,n)=>{if(e&&e.k!==undefined&&e.n<0)e.n=n+6+e.n};st.forEach(L=>{const n=wtNext(L);L.forEach(o=>{if(!o.wt)return;if(o.t==='wall'){o.wt=Object.assign({},o.wt);up(o.wt,n)}else if(o.wt.e&&wtSides(o))o.wt=Object.assign({},o.wt,{e:o.wt.e.map(e=>{const c=e&&Object.assign({},e);up(c,n);return c})})});L.forEach(o=>{if(o.t==='room'&&o.wt)wtSidesOf(o).forEach(q=>{const e=wtOf(o,q.i);if(e&&e.k!==undefined&&e.n>=n)wtShare(L,[q],{k:e.k,n:e.n})})})});syncFloorOut(S);wtShown();toast('The starting wall types are now your own. Undo takes that back')}
const wtStarted=objs=>Array.isArray(objs)&&objs.some(o=>o.wt&&(o.t==='wall'?[o.wt]:o.t==='room'&&o.wt.e||[]).some(e=>e&&e.k&&e.n<0));
/* the default for new walls (Details of the Wall type tool, and Settings), given as a wall or a room is drawn, traced, placed from a template or put in by the assistant. A side that lies on a wall already there with a person's type leaves it be */
const wtDefault=()=>WT[P.wallType]?P.wallType:'';
function wtNew(o){const k=wtDefault();if(!k||!o||o.wt||o.site)return o;if(o.t==='wall')o.wt={k,n:0};else if(o.t==='room'&&!o.nowall&&!o.court&&o.pts)o.wt=wtKeep(o.pts,o.pts.map(()=>({k,n:0})));return o}
/* ---------- starting types ---------- */
/* what a side starts as. kind: '' or a word for the room (core, wet); out: how much of the side is outside (0 to 1); skin: the facade is glass there, so no wall stands behind it */
function wtStart(kind,out,o){o=o||{};if(out>0.5)return o.cellar?WT_START.cellar:o.skin?null:WT_START.outside;if(kind==='core')return WT_START.core;if(o.front)return WT_START.front;return kind==='wet'?WT_START.wet:WT_START.between}
const wtRoomKind=(r,k)=>/^(stair|lift|lobby|riser|shaft|svc)$/.test(k||'')||WT_RE.core.test(r.name||'')?'core':k==='toilet'||k==='acc'||k==='pantry'||WT_RE.wet.test(r.name||'')?'wet':'';
/* give the rooms and walls of one floor their starting types. Only where nobody has chosen. kinds: what the planner says a room is, by its id */
/* how much of a side is outside, 0 to 1: (a, b, L) */
function wtOutside(objs){const pl=objs.filter(r=>r.t==='room'&&!r.court&&r.pts&&r.pts.length>2).map(r=>r.pts),boxes=pl.map(p=>bboxPts(p)),inside=q=>pl.some((p,i)=>{const b=boxes[i];return q[0]>=b.x0&&q[0]<=b.x1&&q[1]>=b.y0&&q[1]<=b.y1&&pointInPoly(q[0],q[1],p)});
  return(a,b,L,t)=>{const ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L,off=(t||Math.max(+P.wall||0,60))/2+300,N=Math.max(3,Math.min(24,Math.round(L/1500)));let c=0;for(let i=0;i<N;i++){const f=(i+0.5)/N,p=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];if(inside([p[0]-uy*off,p[1]+ux*off])!==inside([p[0]+uy*off,p[1]-ux*off]))c++}return c/N}}
function wtStartAll(objs,o){o=o||{};const rooms=objs.filter(r=>r.t==='room'&&!r.nowall&&!r.bridge&&r.pts&&r.pts.length>2),glass=objs.filter(d=>isWin(d)&&!(+d.h>0)),outF=wtOutside(objs);let n=0;
  const frontF=(a,b,L)=>{const ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L;let c=0;glass.forEach(d=>{const dx=d.x-a[0],dy=d.y-a[1],al=dx*ux+dy*uy,an=(+d.r||0)*Math.PI/180;if(al<0||al>L||Math.abs(-dx*uy+dy*ux)>200||Math.abs(Math.cos(an)*ux+Math.sin(an)*uy)<0.95)return;c+=Math.min(d.w,L)});return c/L>0.5};
  rooms.forEach(r=>{const kind=wtRoomKind(r,o.kinds&&o.kinds.get(r.id)),e=wtSides(r),skin=/^(glass|fins)$/.test(FACADES.some(f=>f[0]===r.facade)?r.facade:o.facade||'');const L=r.pts.map((a,i)=>{const was=e&&e[i];if(was&&was.k!==undefined&&was.n>=0)return was;const b=r.pts[(i+1)%r.pts.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<1)return was||null;const q=wtStart(kind,outF(a,b,l,Math.max(+P.wall||0,60)),{cellar:o.cellar,skin,front:frontF(a,b,l)});const x=Object.assign({},was||{});delete x.k;delete x.n;if(q){x.k=q.k;x.n=q.n;n++}return Object.keys(x).length?x:null});const x=e&&r.wt.x||[];if(L.some(Boolean)||x.length)r.wt=wtKeep(r.pts,L,x);else delete r.wt});
  if(o.walls)objs.forEach(w=>{if(w.t!=='wall'||w.site||w.wt&&w.wt.k!==undefined&&w.wt.n>=0)return;const s=wallSegs(w)[0];if(!s)return;const l=Math.hypot(s[1][0]-s[0][0],s[1][1]-s[0][1]),q=wtStart('',l>1?outF(s[0],s[1],l,w.th||100):0,{cellar:o.cellar,skin:/^(glass|fins)$/.test(o.facade||'')});if(q){w.wt=Object.assign({},w.wt||{},{k:q.k,n:q.n});n++}});return n}
/* ---------- the plan is run again (468-arch-plan.js): what people chose on the old floor goes onto the new one ----------
   A side goes to one side: of the room of the same name, facing the same way, outside to outside, on the same line or the nearest to it. A type set on every side
   of a room is on every side of it again; a type set on every outside wall of a floor (or every inside wall, every core wall, every wet room) is on all of them again,
   whatever the new size. A rating goes only with its own side. What finds no side is dropped and said (c.lost), never put on another wall. A room that is gone gives
   its types to the walls now standing exactly where its own stood. c is one object for all the floors: {lost, uni}; a storey added takes the whole-floor choices of the
   floor before it. Returns what was carried, as text, so floors with different choices are not made one typical floor */
function wtPlanned(base,keep,old,ids,o,c){c=c||{};c.lost=c.lost||[];try{const rooms=base.filter(r=>r.t==='room'),kinds=new Map(),nm=s=>String(s||'').toLowerCase().replace(/\s+/g,' ').trim();rooms.forEach((r,i)=>{if(ids&&ids[i])kinds.set(r.id,ids[i].k)});
  const was=(old||[]).filter(r=>r.t==='room'&&!r.nowall&&r.pts&&r.pts.length>2),mine=e=>{if(!e)return null;const x={};if(e.k!==undefined&&e.n>=0){x.k=e.k;x.n=e.n}if(e.f!==undefined){x.f=e.f;x.nf=e.nf}if(e.s!==undefined){x.s=e.s;x.ns=e.ns}return Object.keys(x).length?x:null},
    type=e=>({k:e.k,n:e.n}),lay=(q,x)=>{const e=wtSides(q.r),L=e?e.slice():q.r.pts.map(()=>null);L[q.i]=wtMix(L[q.i],Object.assign({},x));q.r.wt=wtKeep(q.r.pts,L,e&&q.r.wt.x);q.got=wtMix(q.got,x)};
  /* the sides of a floor's rooms, with where each lies in its room: d how far out, u and v from where to where along, all as parts of the room's size */
  const list=(R,all,kd)=>{const out=wtOutside(all);return R.flatMap(r=>{const e=wtSides(r),kind=kd(r);return r.pts.map((a,i)=>{const b=r.pts[(i+1)%r.pts.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1)return null;const ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L,ext=(x,y)=>{const V=r.pts.map(p=>p[0]*x+p[1]*y),lo=Math.min(...V),hi=Math.max(...V);return[lo,Math.max(1,hi-lo)]},[lo,w]=ext(ux,uy),[l2,h]=ext(-uy,ux),at=p=>(p[0]*ux+p[1]*uy-lo)/w;return{r,i,a,b,L,kind,face:wtFace(r.pts,i),out:out(a,b,L)>0.5,d:(-a[0]*uy+a[1]*ux-l2)/h,u:at(a),v:at(b),e:mine(e&&e[i])}}).filter(Boolean)})};
  if(was.length?was.some(r=>r.wt):c.uni){const A=list(was,was,r=>wtRoomKind(r)),B=list(rooms,rooms,r=>wtRoomKind(r,kinds.get(r.id)));
    /* 1. choices for a whole kind of wall */
    const same=L=>L.length&&L.every(q=>q.e&&q.e.k!==undefined&&q.e.k===L[0].e.k)?{k:L[0].e.k,n:Math.max(...L.map(q=>q.e.n))}:null,many=L=>new Set(L.map(q=>q.r)).size>1;
    if(was.length){const I=A.filter(q=>!q.out),K=k=>A.filter(q=>q.kind===k);c.uni={out:same(A.filter(q=>q.out)),in:many(I)?same(I):null,core:many(K('core'))?same(K('core')):null,wet:many(K('wet'))?same(K('wet')):null}}
    const U=c.uni||{};B.forEach(q=>{[q.out?U.out:U.in,U[q.kind]].forEach(e=>{if(e)lay(q,e)})});
    /* 2. room by room */
    const free=new Set(rooms),mid=p=>{const b=bboxPts(p);return[(b.x0+b.x1)/2,(b.y0+b.y1)/2]},to=new Map(),near=[];was.forEach(r=>rooms.forEach(q=>{if(nm(q.name)===nm(r.name)){const a=mid(r.pts),b=mid(q.pts);near.push([Math.hypot(a[0]-b[0],a[1]-b[1]),r,q])}}));near.sort((a,b)=>a[0]-b[0]).forEach(([,r,q])=>{if(!to.has(r)&&free.has(q)){to.set(r,q);free.delete(q)}});
    const lost=(q,e)=>{const w=[e.k?WT[e.k].name.toLowerCase():'',e.f?`fire rating ${e.f}`:'',e.s?`sound rating ${e.s}`:''].filter(Boolean).join(', ');if(w)c.lost.push(`${q.r.name}, ${wtDir({o:q.r,i:q.i})} side: ${w}`)};
    was.forEach(r=>{const M=A.filter(q=>q.r===r),q2=to.get(r);if(!M.some(q=>q.e))return;const pair=new Map();
      if(q2){/* every side of the old room looks for its own, also those with no choice, so none takes another's */const N=B.filter(q=>q.r===q2),C=[];M.forEach(p=>N.forEach(q=>{if(p.face!==q.face||p.out!==q.out)return;if(Math.hypot(p.a[0]-q.a[0],p.a[1]-q.a[1])<5&&Math.hypot(p.b[0]-q.b[0],p.b[1]-q.b[1])<5){C.push([-1,p,q]);return}const on=Math.min(p.v,q.v)-Math.max(p.u,q.u),d=Math.abs(p.d-q.d);if(on<0.5*Math.min(p.v-p.u,q.v-q.u)||d>0.35)return;C.push([d+1-on/(Math.max(p.v,q.v)-Math.min(p.u,q.u)),p,q])}));
        const used=new Set();C.sort((a,b)=>a[0]-b[0]).forEach(([,p,q])=>{if(pair.has(p)||used.has(q))return;pair.set(p,q);used.add(q)})}
      else M.forEach(p=>{const q=p.e&&B.find(q=>{const g=q.out===p.out&&q.face===p.face&&wtLie(q.a,q.b,p.a,p.b,50);return g&&g[1]-g[0]>0.9*Math.max(p.L,q.L)});if(q)pair.set(p,q)});
      const whole=q2&&same(M),cls=new Set(M.map(q=>q.out));
      M.forEach(p=>{if(!p.e)return;const q=pair.get(p);if(q)return lay(q,p.e);/* no side to go to: a type for the whole room, or for the whole kind of wall, is there already */const e=Object.assign({},p.e),kind=p.out?U.out:U.in;if(whole||kind&&kind.k===e.k){delete e.k;delete e.n}if(Object.keys(e).length)lost(p,e)});
      if(whole)B.forEach(q=>{if(q.r===q2&&cls.has(q.out)&&!(q.got&&q.got.k!==undefined))lay(q,whole)})});
    /* 3. a wall kept from a room taken away by hand: the same wall, in the same place */
    was.forEach(r=>{const q2=to.get(r);if(q2)wtX(r).forEach(z=>{const e=mine(z.e);if(!e)return;const P=wtAt(r.pts,z.i,z.s),Q=wtAt(r.pts,z.i,z.f);if(A.some(q=>q.r!==r&&q.e&&['k','f','s'].some(k=>e[k]!==undefined&&q.e[WT_N[k]]===e[WT_N[k]])&&wtLie(q.a,q.b,P,Q,5)))return;const q=B.find(q=>{if(q.r!==q2||q.face!==wtFace(r.pts,z.i))return false;const g=wtLie(q.a,q.b,P,Q,5);return g&&g[1]-g[0]>z.f-z.s-5});if(q){const g=wtLie(q.a,q.b,P,Q,5);wtPart(q2,q.i,g[0],g[1],e)}else lost({r,i:z.i},e)})});
    B.forEach(q=>{if(q.got)wtShare(rooms,[{o:q.r,i:q.i,a:q.a,b:q.b}],q.got)})}
  const got=rooms.filter(r=>r.wt).map(r=>[r.name,r.wt.e,r.wt.x||0]);wtStartAll(base.concat(keep.filter(isWin)),Object.assign({kinds},o));return got.length?JSON.stringify(got):''}catch(e){console.error(e);return''}}
/* what the planner says of it: from the table, so the words and the walls cannot differ; and what it could not carry over */
function wtSay(base){const on=new Set();base.forEach(b=>b.forEach(r=>{if(r.t==='room'&&r.wt)r.wt.e.forEach(e=>{if(e&&e.n<0)on.add(e.n+e.k)})}));const L=Object.entries(WT_START).filter(([,v])=>on.has(v.n+v.k));return L.length?`Wall types are starting values, not rules: ${L.map(([,v])=>`${WT[v.k].name.toLowerCase()} for ${v.say}`).join(', ')}. Change any wall in Details, or with the Wall type tool. No fire or sound rating is set or implied.`:''}
function wtTell(base,c,info){const t=wtSay(base),by=new Map();if(t)info.push(t);((c&&c.lost)||[]).forEach(x=>by.set(x,(by.get(x)||0)+1));if(by.size)info.push(`Wall choices of yours with no matching wall in the new plan, so not carried over: ${[...by].slice(0,8).map(([x,n])=>x+(n>1?` (${n} floors)`:'')).join('; ')}${by.size>8?`; and ${by.size-8} more`:''}. Set them again where you want them.`);
  if(t&&S.cost&&S.cost.plan&&Object.keys(S.cost.plan.br||{}).some(k=>/^Walls and partitions\|((Basement )?[Oo]utside wall|Partition), /.test(k)))info.push('The rates you typed for walls with no type are kept and used for the typed walls in the bill, each marked as yours for the wall before it had a type. Check that they still suit.')}
/* the same starting types for a floor already drawn (Search, "Starting wall types") */
function wtStartFloor(){if(roofMode)return toast('Wall types are set on a floor, not on the roof');if(S.locked)return toast(WT_LOCK);const l=S.bld?bldLevel(S):null;if(!S.objs.some(o=>o.t==='room'||o.t==='wall'&&!o.site))return toast('Draw a room or a wall first');
  /* tried on a copy first: when nothing would change there is no step in the history, and Redo is left alone */const o={walls:true,facade:l?facadeAt(S.bld,l):'',cellar:!!l&&l.kind==='B'},c=clone(S.objs),wt=L=>JSON.stringify(L.map(q=>q.wt||0));wtStartAll(c,o);if(wt(c)===wt(S.objs))return toast('Nothing to do: every wall on this floor has a type already');
  checkpoint();const n=wtStartAll(S.objs,o);wtShown();toast(`Starting types put on ${n} wall side${n===1?'':'s'} of this floor. Yours were left as they were. Undo takes them off.`)}
