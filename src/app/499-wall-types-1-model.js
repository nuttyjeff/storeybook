/* ================= wall types, 1 of 4: what a wall is made of, and where that is kept =================
   A wall can be brick, block, concrete, a drywall partition, a glass partition, or not set. "Not set" is every plan made before 23 Dec 2026: it draws, counts
   and exports exactly as it did.
   Most walls are not objects: they are the edges of rooms. So a drawn wall keeps its type on itself (o.wt = one entry) and a room keeps one entry for each of its
   sides (o.wt = {p: the outline the entries belong to, e: [entry or null, one a side]}). It sits on the object, so undo, copy, typical floors, files and the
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
  if(o.t==='room'&&o.wt&&typeof o.wt==='object'&&Array.isArray(o.wt.p)&&Array.isArray(o.wt.e)){const p=o.wt.p.filter(isPair).map(q=>[+q[0],+q[1]]),e=o.wt.e.slice(0,p.length).map(wtEntry);if(p.length===o.wt.p.length&&p.length>=3&&e.length===p.length&&e.some(Boolean)){o.wt={p,e};return}}delete o.wt}
/* ---------- the entries of a room's sides, kept in step with its outline ---------- */
const wtSameP=(a,b)=>a.length===b.length&&a.every((p,i)=>p[0]===b[i][0]&&p[1]===b[i][1]),wtCopyP=p=>p.map(q=>[q[0],q[1]]);
/* the entry of the old side that a new side lies along: the same line, and the new side's middle on it. From several old outlines the one set last */
function wtAlong(a,b,old){const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1)return null;const ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L,m=[(a[0]+b[0])/2,(a[1]+b[1])/2];let best=null;
  old.forEach(o=>o.p.forEach((p,i)=>{const e=o.e[i];if(!e)return;const q=o.p[(i+1)%o.p.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l<1||Math.abs(((q[0]-p[0])*uy-(q[1]-p[1])*ux)/l)>0.02||segDist(m[0],m[1],p,q)>5)return;best=wtMix(best,e)}));return best}
/* two entries of one wall: each of its three facts from the one set last */
function wtMix(a,b){if(!a)return b;if(!b)return a;const o={},put=(k,n)=>{const x=a[k]!==undefined?a[n]:-Infinity,y=b[k]!==undefined?b[n]:-Infinity;if(x===-Infinity&&y===-Infinity)return;const w=y>x?b:a;o[k]=w[k];o[n]=w[n]};put('k','n');put('f','nf');put('s','ns');return o}
/* one entry a side. The outline changed since: the same number of corners is the same sides moved (a drag, a turn, a mirror); any other is matched by where the sides lie */
function wtSides(r){const w=r.wt;if(!w||!w.e||!Array.isArray(r.pts))return null;if(wtSameP(w.p,r.pts))return w.e;
  const e=w.p.length===r.pts.length?w.e:r.pts.map((a,i)=>wtAlong(a,r.pts[(i+1)%r.pts.length],[w]));if(!e.some(Boolean)){delete r.wt;return null}r.wt={p:wtCopyP(r.pts),e};return e}
const wtOf=(o,i)=>o.t==='wall'?o.wt||null:(e=>e&&e[i]||null)(wtSides(o));
/* which way a side faces: 0 to 3, a quarter turn each */
function wtFace(p,i){const a=p[i],b=p[(i+1)%p.length],s=polyArea(p)<0?-1:1;return Math.round(Math.atan2(-(b[0]-a[0])*s,(b[1]-a[1])*s)*2/Math.PI+4)%4}
/* a box room set out afresh by its width and depth, whose corners may start elsewhere: each side keeps the entry of the side that faced its way */
function wtRect(r,pts){const e=wtSides(r);if(e&&e.length===4&&pts.length===4){const was=r.pts,L=pts.map((p,i)=>e[was.findIndex((q,j)=>wtFace(was,j)===wtFace(pts,i))]||null);r.wt={p:wtCopyP(pts),e:L}}return pts}
/* rooms split or merged along walls (100-rooms.js): the parts take the entries of the sides they lie along */
function wtHold(m){const L=m.filter(r=>r.wt&&wtSides(r)).map(r=>({p:r.wt.p,e:r.wt.e}));return L.length?L:null}
function wtGive(rooms,old){if(old)rooms.forEach(r=>{if(!r)return;const e=r.pts.map((a,i)=>{const x=wtAlong(a,r.pts[(i+1)%r.pts.length],old);return x&&Object.assign({},x)});if(e.some(Boolean))r.wt={p:wtCopyP(r.pts),e};else delete r.wt})}
/* the number the next choice gets: after every one on this floor */
function wtNext(objs){let n=0;const see=e=>{if(e)n=Math.max(n,e.n||0,e.nf||0,e.ns||0)};(objs||S.objs).forEach(o=>{if(!o.wt)return;if(o.t==='wall')see(o.wt);else if(o.t==='room'&&o.wt.e)o.wt.e.forEach(see)});return n+1}
/* write part of an entry: v has any of k, f, s */
function wtPut(o,i,v,n){const old=wtOf(o,i),e=Object.assign({},old||{});if(v.k!==undefined){e.k=v.k;e.n=n}if(v.f!==undefined){e.f=wtTxt(v.f);e.nf=n}if(v.s!==undefined){e.s=wtTxt(v.s);e.ns=n}
  if(o.t==='wall'){o.wt=e;return}const c=wtSides(o),L=c?c.slice():o.pts.map(()=>null);L[i]=e;o.wt={p:wtCopyP(o.pts),e:L}}
/* ---------- the floor's walls with their types ---------- */
const wtHas=objs=>objs.some(o=>o.wt&&(o.t==='room'||o.t==='wall'));
/* pieces that never overlap (toWalls, 472-takeoff.js), each with its entry in w.wt. Kept until a wall, a room or the wall thickness changes */
let WTC={key:'',v:null};
function wtWalls(objs){objs=objs||S.objs;const key=JSON.stringify([+P.wall||0,objs.filter(o=>o.t==='room'||o.t==='wall').map(o=>[o.id,o.pts,o.wt,o.th,o.h,o.bulge,o.spline,o.closed,o.nowall,o.bridge,o.sg,o.site,o.facade])]);if(WTC.key!==key)WTC={key,v:toWalls(objs)};return WTC.v}
/* the sides of a room, or a drawn wall, as [{o, i, a, b, L}] */
const wtSidesOf=o=>o.t==='wall'?(o.site?[]:[{o,i:-1,L:wallSegs(o).reduce((s,[a,b])=>s+Math.hypot(b[0]-a[0],b[1]-a[1]),0)}]):o.t==='room'&&!o.nowall&&o.pts?o.pts.map((a,i)=>{const b=o.pts[(i+1)%o.pts.length];return{o,i,a,b,L:Math.hypot(b[0]-a[0],b[1]-a[1])}}):[];
/* what a side is, with whatever is on its other face taken in: the type of the longest part of it, and mixed when parts differ */
function wtSideNow(q,W){W=W||wtWalls();const segs=q.i<0?wallSegs(q.o):[[q.a,q.b]],by=new Map(),fs2=new Map(),ss=new Map(),add=(m,k,l)=>m.set(k,(m.get(k)||0)+l);let e0=null;
  segs.forEach(([a,b])=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1)return;const ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L;W.forEach(w=>{const pd=p=>Math.abs(-(p[0]-a[0])*uy+(p[1]-a[1])*ux),al=p=>(p[0]-a[0])*ux+(p[1]-a[1])*uy;if(pd(w.a)>5||pd(w.b)>5)return;const s0=al(w.a),s1=al(w.b),l=Math.min(L,Math.max(s0,s1))-Math.max(0,Math.min(s0,s1));if(l<1)return;const e=w.wt||{};add(by,e.k||'',l);add(fs2,e.f||'',l);add(ss,e.s||'',l);if(!e0)e0=e})});
  const top=m=>[...m].sort((p,r)=>r[1]-p[1])[0];const k=top(by),f=top(fs2),s=top(ss);if(!k){const e=wtOf(q.o,q.i)||{};return{k:e.k||'',f:e.f||'',s:e.s||'',mixed:false,start:e.n<0}}return{k:k[0],f:f[0],s:s[0],mixed:by.size>1,mixF:fs2.size>1,mixS:ss.size>1,start:!!e0&&e0.n<0}}
/* ---------- a person's choice: one Undo ---------- */
function wtSet(sides,v,quiet){sides=sides.filter(q=>q&&!fixed(q.o));if(!sides.length){if(!quiet)toast('Those walls are locked');return 0}/* a rating typed for the wall as it was stays, so say so */const had=!quiet&&v.k&&sides.some(q=>{const e=wtOf(q.o,q.i);return e&&(e.f||e.s)&&(e.k||'')!==v.k});if(!quiet)checkpoint();const n=wtNext();sides.forEach(q=>wtPut(q.o,q.i,v,n));if(!quiet){markDirty();render();if(is3D)build3D();renderInspector();if(had)toast('Type changed. The rating typed for this wall was kept: check it still suits')}return had?-1:sides.length}
/* the default for new walls (Details of the Wall type tool, and Settings), given as a wall or a room is drawn. A side that lies on a wall already there with a person's type leaves it be */
const wtDefault=()=>WT[P.wallType]?P.wallType:'';
function wtNew(o){const k=wtDefault();if(!k||!o||o.wt||o.site)return o;if(o.t==='wall')o.wt={k,n:0};else if(o.t==='room'&&!o.nowall&&o.pts)o.wt={p:wtCopyP(o.pts),e:o.pts.map(()=>({k,n:0}))};return o}
/* ---------- starting types ---------- */
/* what a side starts as. kind: '' or a word for the room (core, wet); out: how much of the side is outside (0 to 1); skin: the facade is glass there, so no wall stands behind it */
function wtStart(kind,out,o){o=o||{};if(out>0.5)return o.cellar?WT_START.cellar:o.skin?null:WT_START.outside;if(kind==='core')return WT_START.core;if(o.front)return WT_START.front;return kind==='wet'?WT_START.wet:WT_START.between}
const wtRoomKind=(r,k)=>/^(stair|lift|lobby|riser|shaft|svc)$/.test(k||'')||WT_RE.core.test(r.name||'')?'core':k==='toilet'||k==='acc'||k==='pantry'||WT_RE.wet.test(r.name||'')?'wet':'';
/* give the rooms and walls of one floor their starting types. Only where nobody has chosen. kinds: what the planner says a room is, by its id */
function wtStartAll(objs,o){o=o||{};const rooms=objs.filter(r=>r.t==='room'&&!r.nowall&&!r.bridge&&r.pts&&r.pts.length>2),pl=objs.filter(r=>r.t==='room'&&!r.court&&r.pts&&r.pts.length>2).map(r=>r.pts),glass=objs.filter(d=>isWin(d)&&!(+d.h>0));let n=0;
  const boxes=pl.map(p=>bboxPts(p)),inside=q=>pl.some((p,i)=>{const b=boxes[i];return q[0]>=b.x0&&q[0]<=b.x1&&q[1]>=b.y0&&q[1]<=b.y1&&pointInPoly(q[0],q[1],p)}),outF=(a,b,L,t)=>{const ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L,off=t/2+300,N=Math.max(3,Math.min(24,Math.round(L/1500)));let c=0;for(let i=0;i<N;i++){const f=(i+0.5)/N,p=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];if(inside([p[0]-uy*off,p[1]+ux*off])!==inside([p[0]+uy*off,p[1]-ux*off]))c++}return c/N};
  const frontF=(a,b,L)=>{const ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L;let c=0;glass.forEach(d=>{const dx=d.x-a[0],dy=d.y-a[1],al=dx*ux+dy*uy,an=(+d.r||0)*Math.PI/180;if(al<0||al>L||Math.abs(-dx*uy+dy*ux)>200||Math.abs(Math.cos(an)*ux+Math.sin(an)*uy)<0.95)return;c+=Math.min(d.w,L)});return c/L>0.5};
  rooms.forEach(r=>{const kind=wtRoomKind(r,o.kinds&&o.kinds.get(r.id)),e=wtSides(r),skin=/^(glass|fins)$/.test(FACADES.some(f=>f[0]===r.facade)?r.facade:o.facade||'');const L=r.pts.map((a,i)=>{const was=e&&e[i];if(was&&was.k!==undefined&&was.n>=0)return was;const b=r.pts[(i+1)%r.pts.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<1)return was||null;const q=wtStart(kind,outF(a,b,l,Math.max(+P.wall||0,60)),{cellar:o.cellar,skin,front:frontF(a,b,l)});const x=Object.assign({},was||{});delete x.k;delete x.n;if(q){x.k=q.k;x.n=q.n;n++}return Object.keys(x).length?x:null});if(L.some(Boolean))r.wt={p:wtCopyP(r.pts),e:L};else delete r.wt});
  if(o.walls)objs.forEach(w=>{if(w.t!=='wall'||w.site||w.wt&&w.wt.k!==undefined&&w.wt.n>=0)return;const s=wallSegs(w)[0];if(!s)return;const l=Math.hypot(s[1][0]-s[0][0],s[1][1]-s[0][1]),q=wtStart('',l>1?outF(s[0],s[1],l,w.th||100):0,{cellar:o.cellar,skin:/^(glass|fins)$/.test(o.facade||'')});if(q){w.wt=Object.assign({},w.wt||{},{k:q.k,n:q.n});n++}});return n}
/* ---------- the plan is run again (468-arch-plan.js): what people chose on the old floor goes onto the new one ----------
   A room keeps its choices by its name: the same type on every side goes onto every side, otherwise side by side by the way each faces. A choice whose room is
   gone goes onto the new walls that lie where it was. Returns what was carried, as text, so floors with different choices are not made one typical floor */
function wtPlanned(base,keep,old,ids,o){try{const rooms=base.filter(r=>r.t==='room'),kinds=new Map();rooms.forEach((r,i)=>{if(ids&&ids[i])kinds.set(r.id,ids[i].k)});const got=[];
  const nm=s=>String(s||'').toLowerCase().replace(/\s+/g,' ').trim(),face=wtFace;
  const mine=e=>{if(!e)return null;const x={};if(e.k!==undefined&&e.n>=0){x.k=e.k;x.n=e.n}if(e.f!==undefined){x.f=e.f;x.nf=e.nf}if(e.s!==undefined){x.s=e.s;x.ns=e.ns}return Object.keys(x).length?x:null},lay=(r,i,x)=>{const e=wtSides(r),L=e?e.slice():r.pts.map(()=>null);L[i]=wtMix(L[i],x);r.wt={p:wtCopyP(r.pts),e:L}};
  (old||[]).filter(r=>r.t==='room'&&r.wt).forEach(r=>{const E=(wtSides(r)||[]).map(mine);if(!E.some(Boolean))return;const to=rooms.find(q=>nm(q.name)===nm(r.name)),K=e=>e?[e.k,e.f,e.s].join('|'):'';
    if(to){if(E.every(e=>e&&K(e)===K(E[0]))){to.pts.forEach((p,i)=>lay(to,i,E[0]))}else E.forEach((e,i)=>{if(!e)return;const d=face(r.pts,i);to.pts.forEach((p,j)=>{if(face(to.pts,j)===d)lay(to,j,e)})})}
    else E.forEach((e,i)=>{if(!e)return;const a=r.pts[i],b=r.pts[(i+1)%r.pts.length];rooms.forEach(q=>q.pts.forEach((p,j)=>{const z=q.pts[(j+1)%q.pts.length],l=Math.hypot(z[0]-p[0],z[1]-p[1]),L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<1||L<1||l>L*1.25)return;if(segDist(p[0],p[1],a,b)<300&&segDist(z[0],z[1],a,b)<300)lay(q,j,e)}))});
  });
  rooms.forEach(r=>{if(r.wt)got.push([r.name,r.wt.e])});wtStartAll(base.concat(keep.filter(isWin)),Object.assign({kinds},o));return got.length?JSON.stringify(got):''}catch(e){console.error(e);return''}}
/* what the planner says of it, from the table, so the words and the walls cannot differ */
function wtSay(base){const on=new Set();base.forEach(b=>b.forEach(r=>{if(r.t==='room'&&r.wt)r.wt.e.forEach(e=>{if(e&&e.n<0)on.add(e.n+e.k)})}));const L=Object.entries(WT_START).filter(([,v])=>on.has(v.n+v.k));return L.length?`Wall types are starting values, not rules: ${L.map(([,v])=>`${WT[v.k].name.toLowerCase()} for ${v.say}`).join(', ')}. Change any wall in Details, or with the Wall type tool. No fire or sound rating is set or implied.`:''}
/* the same starting types for a floor already drawn (Search, "Starting wall types") */
function wtStartFloor(){if(roofMode)return toast('Wall types are set on a floor, not on the roof');const l=S.bld?bldLevel(S):null;if(!S.objs.some(o=>o.t==='room'||o.t==='wall'&&!o.site))return toast('Draw a room or a wall first');checkpoint();const n=wtStartAll(S.objs,{walls:true,facade:l?facadeAt(S.bld,l):'',cellar:!!l&&l.kind==='B'});if(!n){past.pop();return toast('Every wall on this floor has a type somebody chose')}
  markDirty();render();if(is3D)build3D();renderInspector();toast(`Starting types put on ${n} wall side${n===1?'':'s'} of this floor. Yours were left as they were. Undo takes them off.`)}
