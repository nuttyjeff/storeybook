/* ================= the versions of a plan =================
   Owner, 29 Dec 2026: "when AI makes a change, the version changes and timestamp changes, i can just scroll through a timeline to select what version i wanted before".
   A version is the whole plan at a moment: a number, the time, who made it, a line on what changed and a small picture. One is made after each change by an AI (and one of the plan before it, where
   that is not kept yet), when a plan is opened as this browser has not kept it, and every VER_EVERY minutes of a person's own work, if something changed. They are in this browser only, beside My
   plans, in a database of their own (storeybook-versions), packed; not in the plan or its file. The timeline is 693-versions-view.js; docs/versions.md says how it all fits.
   Nothing here may cost the person anything while drawing: the plan's text is taken when the browser has nothing to do, and packed off the main thread where it can be */
const VER_EVERY=10/* minutes */,VER_MAX=120/* automatic versions of one plan */,VER_MB=40/* of one plan */,VER_ALL=200/* MB, of all plans */,VER_NEAR=30/* the last so many stay whoever made them, until those before them are gone */;
/* the plan as a version keeps it: without what is a record beside it (snapshots, revisions, the talk with the assistant), without what is only how it is looked at, and without the picture under it.
   The same plan gives the same text, so two versions that are alike are told by it */
const VER_NOT=['snaps','revs','saved','extraObjs','ailog','_sync','filed','lookDisc','app','appVersion','v','locked','name','part','pid','imgKept'];
function verText(p){if(p===S)syncFloorOut(S);const o={},q=Object.assign({},p,{wallT:wallTOk(p.wallT)?p.wallT:WALL_T});if(p.bld&&Array.isArray(p.bld.levels)&&p.bld.levels.length){delete q.objs;q.bld=Object.assign({},p.bld);delete q.bld.active}
  if(q.underlay){q.underlay=Object.assign({},q.underlay,{src:null,imgKept:true})}Object.keys(q).sort().forEach(k=>{if(!VER_NOT.includes(k)&&q[k]!=null&&!(Array.isArray(q[k])&&!q[k].length)&&q[k]!=='')o[k]=q[k]});return JSON.stringify(o)}
/* what tells two versions apart. The things that stand through all floors are put in another order when another floor is opened (syncFloorOut, 070), so their order does not count: a look at L3 was kept as a change by the person */
const verKey=t=>{try{const p=JSON.parse(t),c=p.bld&&p.bld.cores;if(Array.isArray(c)&&c.length>1){const id=o=>String(o&&o.id||'');c.sort((a,b)=>id(a)<id(b)?-1:id(a)>id(b)?1:0);return textKey(JSON.stringify(p))}}catch(e){}return textKey(t)};
/* is a version kept the plan of this text? Those kept before 6.1.0 have the plain key */
const verSame=t=>{const a=verKey(t),b=textKey(t);return m=>!!m&&(m.key===a||m.key===b)};
/* and back: a whole plan again, open on the floor it was left on (or on the one asked for) */
function verPlan(text,floor,name,pid,v){const p=migratePlan(Object.assign({app:'layout-planner',v:v||PLAN_V,name:name||'Plan',pid,objs:[]},JSON.parse(text))).plan;if(p.bld&&Array.isArray(p.bld.levels)&&p.bld.levels.length)verFloor(p,floor);ensureBld(p);return p}
function verFloor(p,id){const L=p.bld.levels,l=L.find(x=>x.id===id)||L.find(x=>x.kind!=='B')||L[0];p.bld.active=l.id;p.objs=floorObjsOf(p,l.id)||[]}
/* ---- packed: gzip where the browser has it, else what is alike written once (012-store-pack.js), else as it is ---- */
async function verPack(t){if(typeof CompressionStream==='function')try{return await new Response(new Blob([t]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()}catch(e){console.warn('versions',e)}return packText(t)||t}
async function verUnpack(d){if(typeof d==='string')return unpackText(d);return new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('gzip'))).text()}
/* ---- a small picture of the floor that is open, or of the first with something on it ---- */
function verPic(p,floor){try{let L=p.objs||[];const b=p.bld;if(b&&Array.isArray(b.levels)&&b.levels.length&&(!L.length||p===S&&roofMode||floor)){L=floorSeen(p,floor||b.active)||[];if(!L.length)for(const l of b.levels.filter(x=>x.kind!=='B').concat(b.levels)){L=floorSeen(p,l.id)||[];if(L.length)break}}
  const W=240,H=150,pts=[];L.forEach(o=>{if((o.t==='room'||o.t==='wall'&&!o.site)&&o.pts)o.pts.forEach(q=>pts.push(q));else if(o.t==='item'&&o.w>0)pts.push([o.x-o.w/2,o.y-o.d/2],[o.x+o.w/2,o.y+o.d/2])});if(pts.length<2)L.forEach(o=>{if(o.pts)o.pts.forEach(q=>pts.push(q))});if(pts.length<2)return'';
  const B=bboxPts(pts),k=Math.min((W-14)/Math.max(1,B.x1-B.x0),(H-14)/Math.max(1,B.y1-B.y0)),X=x=>(x-(B.x0+B.x1)/2)*k+W/2,Y=y=>(y-(B.y0+B.y1)/2)*k+H/2,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.fillStyle='#ffffff';g.fillRect(0,0,W,H);
  const path=(q,shut)=>{g.beginPath();q.forEach((a,i)=>i?g.lineTo(X(a[0]),Y(a[1])):g.moveTo(X(a[0]),Y(a[1])));if(shut)g.closePath()};
  L.forEach(o=>{if(o.t==='wall'&&o.site&&o.pts){path(o.pts,o.closed);g.strokeStyle='#b9c3cc';g.lineWidth=Math.max(1,Math.min(8,(o.th||100)*k));g.stroke()}});
  L.forEach(o=>{if(o.t==='room'&&o.pts&&o.pts.length>2){path(o.pts,true);g.fillStyle=/^#[0-9a-f]{6}$/i.test(o.col||'')?o.col:'#dfe7f0';g.fill();if(!o.nowall){g.strokeStyle='#1d3d63';g.lineWidth=1;g.stroke()}}});
  g.fillStyle='rgba(110,135,163,.65)';L.forEach(o=>{if(o.t!=='item'||!(o.w>0)||isDev(o)||isCeil(o))return;g.save();g.translate(X(o.x),Y(o.y));g.rotate((o.r||0)*Math.PI/180);g.fillRect(-o.w*k/2,-o.d*k/2,Math.max(1,o.w*k),Math.max(1,o.d*k));g.restore()});
  L.forEach(o=>{if(o.t==='wall'&&!o.site&&o.pts&&o.pts.length>1){path(o.pts,o.closed);g.strokeStyle='#1d3d63';g.lineWidth=Math.max(1.2,(o.th||100)*k);g.stroke()}});
  const u=c.toDataURL('image/webp',.75);return/^data:image\/webp/.test(u)?u:c.toDataURL('image/png')}catch(e){console.warn('versions',e);return''}}
/* ---- where they are kept. meta: {pid,n,t,who,ai,what,name,key,floor,size,...}; data and pic: the plan and its picture, under the same [pid,n] ---- */
const VERS=(()=>{let dbp=null;const ST=['meta','data','pic'],ALL=pid=>IDBKeyRange.bound([pid,0],[pid,Infinity]);
  const open=()=>dbp||(dbp=new Promise((res,rej)=>{try{const q=indexedDB.open('storeybook-versions',1);q.onupgradeneeded=()=>{ST.forEach(s=>{if(!q.result.objectStoreNames.contains(s))q.result.createObjectStore(s,s==='meta'?{keyPath:['pid','n']}:undefined)})};q.onsuccess=()=>{q.result.onclose=()=>{dbp=null};q.result.onversionchange=()=>{q.result.close();dbp=null};res(q.result)};q.onerror=()=>rej(q.error)}catch(e){rej(e)}}).catch(e=>{dbp=null;throw e}));
  /* fn works on the three stores in one transaction, so another window cannot come between; give(v) is the answer once it is all safely there */
  const tx=async(mode,fn)=>{const db=await open();return new Promise((res,rej)=>{let t,out;try{t=db.transaction(ST,mode)}catch(e){dbp=null;rej(e);return}const s={};ST.forEach(k=>{s[k]=t.objectStore(k)});const safe=f=>e=>{try{f(e.target.result)}catch(x){rej(x);try{t.abort()}catch(y){}}};try{fn(s,safe,v=>{out=v})}catch(e){rej(e);try{t.abort()}catch(y){}return}t.oncomplete=()=>res(out);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error||new Error('stopped'))})};
  const rub=(s,m)=>{const k=[m.pid,m.n];ST.forEach(q=>s[q].delete(k))},auto=L=>L.filter((m,i)=>!m.name&&i<L.length-1);
  /* which go first when there are too many: the person's own work before the last VER_NEAR, oldest first, then any, oldest first. Never one with a name, never the newest */
  const order=L=>{const A=auto(L),old=A.filter(m=>L.indexOf(m)<L.length-VER_NEAR);return old.filter(m=>!m.ai).concat(A.filter(m=>!(old.includes(m)&&!m.ai)))},kb=L=>L.reduce((n,m)=>n+(m.size||0),0);
  const thin=(s,L)=>{let n=auto(L).length,z=kb(L);for(const m of order(L)){if(n<=VER_MAX&&z<=VER_MB*1048576)break;rub(s,m);n--;z-=m.size||0}};
  return{ok:()=>{try{return typeof indexedDB!=='undefined'&&!!indexedDB}catch(e){return false}},
    /* adds one, unless the newest is the same plan already. mild: a person's own work, which waits until the newest is VER_EVERY minutes old. The answer is the newest there is now, with made: whether it is this one */
    add:(m,data,pic,mild)=>tx('readwrite',(s,safe,give)=>{s.meta.getAll(ALL(m.pid)).onsuccess=safe(L=>{const last=L.at(-1);if(last&&last.key===m.key){give(Object.assign({},last,{made:false}));return}if(mild&&last&&m.t-last.t<VER_EVERY*6e4-3e3){give(Object.assign({},last,{made:false,late:true}));return}
      const r=Object.assign({},m,{n:last?last.n+1:1,t:Math.max(m.t,last?last.t+1:0),size:(data.byteLength||data.length)+(pic||'').length});s.data.put(data,[r.pid,r.n]);if(pic)s.pic.put(pic,[r.pid,r.n]);s.meta.put(r);thin(s,L.concat(r));give(Object.assign({},r,{made:true}))})}),
    list:pid=>tx('readonly',(s,safe,give)=>{s.meta.getAll(ALL(pid)).onsuccess=safe(give)}),
    last:pid=>tx('readonly',(s,safe,give)=>{s.meta.openCursor(ALL(pid),'prev').onsuccess=safe(c=>give(c?c.value:null))}),
    text:async(pid,n)=>{const d=await tx('readonly',(s,safe,give)=>{s.data.get([pid,n]).onsuccess=safe(give)});return d==null?null:verUnpack(d)},
    pics:pid=>tx('readonly',(s,safe,give)=>{const O={};s.pic.openCursor(ALL(pid)).onsuccess=safe(c=>{if(c){O[c.key[1]]=c.value;c.continue()}else give(O)})}),
    /* a name, or a line worked out later */set:(pid,n,o)=>tx('readwrite',(s,safe,give)=>{s.meta.get([pid,n]).onsuccess=safe(m=>{if(!m){give(null);return}Object.assign(m,o);if('name'in o&&!o.name)delete m.name;s.meta.put(m);give(m)})}),
    drop:pid=>tx('readwrite',s=>{ST.forEach(k=>s[k].delete(ALL(pid)))}),clear:()=>tx('readwrite',s=>{ST.forEach(k=>s[k].clear())}),
    /* of all plans together: down to so many bytes, the oldest first; the answer is how many went */
    free:to=>tx('readwrite',(s,safe,give)=>{s.meta.getAll().onsuccess=safe(R=>{const by=new Map();R.forEach(m=>{if(!by.has(m.pid))by.set(m.pid,[]);by.get(m.pid).push(m)});let z=kb(R),n=0;const goal=to<1?z*to:to,A=[];by.forEach(L=>order(L).forEach(m=>A.push(m)));A.sort((a,b)=>a.t-b.t);for(const m of A){if(z<=goal)break;rub(s,m);z-=m.size||0;n++}give(n)})})}})();
const verFull=e=>/quota/i.test(String(e&&(e.name+' '+e.message))),verRoom=async()=>{let q=0;try{q=(await navigator.storage.estimate()).quota||0}catch(e){}return Math.min(VER_ALL*1048576,q?q/4:Infinity)};
/* ---- making one ---- */
/* the timeline while it is open (693): S, tab and ed, the plan it was opened on; P, the version on show, or null for the plan as it is now; cmp, what differs in it */let VW=null;
/* bad: why none can be kept now. of: for each plan the newest version, and the count of changes (edN) at which the plan on screen was that version */
const VER={bad:'',told:false,of:new Map(),run:Promise.resolve(),ch:null,t:0},verHave=pid=>{let o=VER.of.get(pid);if(!o)VER.of.set(pid,o={last:null,ed:-1,tab:null});return o};
const verIdle=f=>typeof requestIdleCallback==='function'?requestIdleCallback(f,{timeout:4000}):setTimeout(f,60);
/* one version of the plan p (as it is now, or its text t). m: who, ai, what, and so on. One after another, so their numbers are in the order they were asked for. Never throws: the answer is the
   newest version there is, or null where none could be kept */
function verKeep(p,m,o){o=o||{};if(!VERS.ok()){VER.bad=VER.bad||'this browser has no storage for them (a private window?)';verBadge();return Promise.resolve(null)}
  let text,pic,floor;try{if(!p.pid)p.pid=uid();text=o.text||verText(p);floor=p.bld&&p.bld.active;pic=verPic(p)}catch(e){console.error('versions',e);return Promise.resolve(null)}
  const live=p===planKept(S)||p===S,pid=p.pid,tab=curTab,ed=live&&tab?tab.edN||0:-1,row=Object.assign({pid,t:Date.now(),who:'You',ai:0,what:'',key:verKey(text),raw:text.length,v:Math.max(PLAN_V,num(p.v,PLAN_V))},floor?{floor}:null,m);
  return VER.run=VER.run.then(async()=>{const at=verHave(pid);/* the plan as it is kept already: nothing to pack */const same=verSame(text);if(same(at.last)){const l=await VERS.last(pid);if(same(l)){verNow(pid,l,tab,ed);return Object.assign({},l,{made:false})}}
    const data=await verPack(text);let r=null;for(let i=0;;i++)try{r=await VERS.add(row,data,pic,o.mild);break}catch(e){/* no room: the oldest automatic ones of every plan give way first */if(!verFull(e)||i>2||!await VERS.free([.7,.4,0][i]))throw e}
    VER.bad='';VER.told=false;if(!r.late)verNow(pid,r,tab,ed);if(r.made){verTell(pid);if(r.n%10===0){const z=await verRoom();if(isFinite(z))await VERS.free(z)}}return r}).catch(e=>{console.warn('versions',e);VER.bad=verFull(e)?'the storage of this browser is full':'this browser did not store the last one';
      if(!VER.told){VER.told=true;toastSoon(`This version of the plan was not kept: ${VER.bad}. The plan itself is not affected. Save it to a file to be safe`)}verBadge();return null})}
function verNow(pid,r,tab,ed){const at=verHave(pid);at.last=r;if(ed>=0){at.tab=tab&&tab.id;at.ed=ed}verBadge()}
/* the version the plan on screen is, as far as this window knows: mostly the newest; after Undo an older one, so the number goes back with the plan. null: it is changed since */
const verKnown=()=>{const a=VER.of.get(S.pid),at=o=>!!o&&!!curTab&&o.tab===curTab.id&&o.ed===(curTab.edN||0);return!a||!a.last?null:at(a)?a.last:at(a.is)?a.is.m:null},verEdited=()=>!verKnown();
/* the plan on screen as a version: the one it is already, or a new one */const verBefore=what=>{const m=verKnown();return m?Promise.resolve(m):verKeep(S,{what})};
/* the other windows look again */function verTell(pid){try{if(VER.ch)VER.ch.postMessage(pid)}catch(e){}verMore(pid)}
try{if(typeof BroadcastChannel==='function'){VER.ch=new BroadcastChannel('storeybook-versions');VER.ch.onmessage=e=>{const pid=e&&e.data;if(typeof pid!=='string'||pid!==S.pid)return;setTimeout(()=>verIdle(()=>{if(S.pid===pid)verLook()}),1500);verMore(pid)}}}catch(e){}
/* what the newest one is, and whether the plan on screen is it. Nothing is added */
async function verLook(){try{const pid=S.pid,t=curTab;if(!pid||!VERS.ok())return null;const L=await VERS.list(pid),l=L.at(-1)||null;if(S.pid!==pid||curTab!==t)return null;const at=verHave(pid);at.last=l;if(l&&!verHands()){const m=L.filter(verSame(verText(S))).pop(),ed=t.edN||0;if(m===l){at.tab=t.id;at.ed=ed}else if(m)at.is={m,tab:t.id,ed}}verBadge();return l}catch(e){console.warn('versions',e);return null}}
/* after Undo and Redo the plan is often a version again: it is looked up when they have stopped */
let verUnT=null;const verSoon=()=>{clearTimeout(verUnT);verUnT=setTimeout(()=>verIdle(()=>{if(verEdited())verLook()}),350)};
{const u=undo,r=redo;undo=function(){const x=u.apply(this,arguments);verSoon();return x};redo=function(){const x=r.apply(this,arguments);verSoon();return x}}
/* the person is in the middle of something, or the assistant is */
const verHands=()=>!!(drag||polyPts||typeof SU!=='undefined'&&SU&&suBusy()||AI.busy||AI.pending||WALK.on||VW);
/* ---- when: a person's own work. Looked at once a minute; costs nothing while the plan is as it was ---- */
function verTick(){const a=VER.of.get(S.pid);if(!a||VER.t||verHands()||!verEdited()||!planWork(S)||a.last&&Date.now()-a.last.t<VER_EVERY*6e4)return false;VER.t=1;verIdle(()=>{VER.t=0;if(!verHands())verKeep(S,{},{mild:true})});return true}
setInterval(verTick,60000);
/* a plan that comes on screen, and is not as it was kept last */
let verOpT=null;function verOpened(){clearTimeout(verOpT);verOpT=setTimeout(function go(){verIdle(async()=>{if(verHands()){verOpT=setTimeout(go,3000);return}const pid=S.pid,l=await verLook();if(!pid||S.pid!==pid||verHands())return;
    /* known in this window already: its own work, kept every so often as before */const seen=verHave(pid).seen;verHave(pid).seen=true;if(seen||!planWork(S)||!verEdited())return;verKeep(S,{what:l?'As it was opened':'The first version kept'})})},2500)}
{const f=applyTab;applyTab=function(){const r=f.apply(this,arguments);verBadge();verOpened();return r}}
/* ---- when: a change by an AI, or by the app's own planner, that was accepted ---- */
const verWho=p=>{if(p.aic){const w=p.aicE&&p.aicE.who||{};return w.app?w.app+(w.name&&!/^general/i.test(w.name)?`, as ${w.name}`:''):w.name||'Linked AI'}return p.own?'StoreyBook':aiIsP()?'AI by copy and paste':'StoreyBook AI'};
const verWords=p=>{let t=String(p.aic&&p.aicE?p.aicE.note||'':p.prompt||'').replace(/\s+/g,' ').trim();if(p.kit)t=aiKeptName(p).replace(/^./,c=>c.toUpperCase());return t.length>140?t.slice(0,139)+'\u2026':t};
const verCount=c=>[c.added&&`${c.added} added`,c.modified&&`${c.modified} changed`,c.removed&&`${c.removed} removed`].filter(Boolean).join(', ');
function verAfter(p,plan,counts){const what=verWords(p),n=counts?verCount(counts):'';let was=null;try{was=p.pre.data?verText(p.pre.data):null}catch(e){console.error(e)}
  if(was&&!verSame(was)(verHave(plan.pid).last))verKeep(Object.assign({},p.pre.data,{pid:plan.pid}),{what:'Before the change by '+verWho(p)},{text:was});
  /* the text of it once the button has let go: a next change may be on show by then, and is not in it (585) */
  setTimeout(()=>{const K=planKept(plan);onKeptOf(K,()=>verKeep(S,{who:verWho(p),ai:1,what:what||'A change to the plan',c:n}))},0)}
/* fn with K in the place of the plan on screen, as onKept does */
function onKeptOf(K,fn){if(K===S)return fn();const S0=S,r0=roofMode;S=K;roofMode=false;try{return fn()}finally{S=S0;roofMode=r0}}
{const f=aiAccept;aiAccept=function(){const p=AI.pending,plan=S,c=p&&cmp&&cmp.snapId==null?cmp.counts:null,r=f.apply(this,arguments);if(p&&AI.pending!==p)try{verAfter(p,plan,c)}catch(e){console.error('versions',e)}return r}}
/* ---- a plan deleted from this browser takes its versions with it, and so does clearing the browser's data ---- */
{const del=PLANS.del,clear=PLANS.clear;PLANS.del=async function(pid){const r=await del.call(PLANS,pid);VER.of.delete(pid);if(VERS.ok())await VERS.drop(pid).catch(e=>console.warn('versions',e));return r};PLANS.clear=async function(){try{return await clear.call(PLANS)}finally{if(VERS.ok())await VERS.clear().catch(e=>console.warn('versions',e))}}}
/* My plans comes first: when there was no room for a plan, versions give way and it is written again, once */
{const f=planFail;let busy=false;planFail=function(pid,e){const r=f.apply(this,arguments);if(verFull(e)&&!busy&&VERS.ok()){busy=true;VERS.free(.4).then(n=>{const t=n&&planTab(pid);if(t)return PLANS.save(t===curTab?S:t.S,planMark(t,t===curTab?S:t.S,t.rev))}).catch(x=>console.warn('versions',x)).finally(()=>{setTimeout(()=>{busy=false},5000)})}return r}}
/* ---- the number and time of the version on screen, beside the line on saving. Opens the timeline ---- */
const verTime=(t,long)=>{const d=new Date(t),h=d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});return new Date().toDateString()===d.toDateString()&&!long?h:d.toLocaleDateString([],{day:'numeric',month:'short'})+(d.getFullYear()!==new Date().getFullYear()?' '+d.getFullYear():'')+(long?', ':' ')+h};
function verBadge(){const b=$('#ver-now');if(!b||!curTab)return;const a=VER.of.get(S.pid),k=verKnown(),l=k||a&&a.last,ed=l&&!k,t=VER.bad?'Versions not kept':l?`v${l.n} \u00b7 ${verTime(l.t)}${ed?', edited':''}`:'Versions';if(b.textContent!==t){b.textContent=t;const i=t.indexOf(' \u00b7 ');if(i>0){/* the time gives way on a narrow computer screen: how the plan is kept is read whole there */const v=document.createElement('span');v.className='vt';v.textContent=t.slice(i);b.textContent=t.slice(0,i);b.append(v)}}b.classList.toggle('bad',!!VER.bad);b.classList.toggle('no',t==='Versions');
  b.title=VER.bad?`Versions of this plan are not being kept: ${VER.bad}`:l?`Version ${l.n}, ${verTime(l.t,true)}, by ${l.who}${ed?'. You have changed the plan since':''}. Click for the timeline of versions`:'The timeline of versions of this plan'}
{const f=setStatus;setStatus=function(){const r=f.apply(this,arguments);try{verBadge()}catch(e){console.error(e)}return r}}
/* made here and not in head.html, whose size is limited */
{const c=document.createElement('style');c.textContent='.stline{display:flex;align-items:center;gap:6px;min-width:0}.stline .status{min-width:0;flex:0 1 auto}.ver-now{order:-1;border:0;background:none;padding:0 0 0 9px;font:inherit;font-size:12px;color:var(--muted);white-space:nowrap;cursor:pointer;flex:none;font-variant-numeric:tabular-nums}@media (pointer:coarse){/* a line of text and no button of the bar: the header stays as high as it was, and the finger has room under the words */#ver-now.ver-now.ver-now.ver-now{min-height:0!important;min-width:0!important;position:relative;line-height:13px;margin-top:-4px}#ver-now::after{content:"";position:absolute;inset:-4px -8px -20px 0}}@media (pointer:fine) and (min-width:821px) and (max-width:1535px){.ver-now .vt,.ver-now.no{display:none}}.ver-now:hover{text-decoration:underline dotted;color:var(--ink)}.ver-now.bad{color:var(--danger)}';document.head.appendChild(c);const s=$('#status'),l=document.createElement('div');l.className='stline';s.replaceWith(l);l.append(s);l.insertAdjacentHTML('beforeend','<button type="button" class="ver-now" id="ver-now">Versions</button>');$('#m-snaps').insertAdjacentHTML('beforebegin','<button class="mi" type="button" id="m-versions"><svg class="ic" viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/></svg>Versions…</button>')}
$('#ver-now').addEventListener('click',e=>{e.stopPropagation();closePops();verOpen()});$('#m-versions').addEventListener('click',()=>{closePops();verOpen()});
/* ---- a version on show: everything that draws reads the plan S, so while the timeline is open (VW) each drawing is made with the version in its place, and the plan itself is put back before
   anything else can run. Nothing of the plan is touched, saved or sent: what would follow from a drawing (panels, warnings, the review) is still meanwhile ---- */
let verRev=1e9;
function verShown(fn){const w=VW;if(!w||!w.P||w.in)return fn();const k={S,roofMode,roofRefObjs,sel,cmp,RS,drag,rev:PLAN_REV,clash:P.clash,cd:clashDirty,cc:clashCache},no=()=>{},
    ui=[svcDropWatch,svcClashPanel,svcEndsPanel,svcFallPanel,strPanel,drvLive,rvStrip,typWatch,renderSchedule,renderSecz,renderFloorUI,renderInspector,wallTShow,blkCheck,toast,toastSoon,markDirty,autosave,checkpoint];
  svcDropWatch=svcClashPanel=svcEndsPanel=svcFallPanel=strPanel=drvLive=rvStrip=typWatch=renderSchedule=renderSecz=renderFloorUI=renderInspector=wallTShow=blkCheck=toast=toastSoon=markDirty=autosave=checkpoint=no;
  w.in=true;S=w.P;roofMode=false;roofRefObjs=[];sel=new Set();cmp=w.cmp||null;RS=null;drag=null;P.clash=false;teamFresh();PLAN_REV=++verRev;clashDirty=false;
  try{return fn()}finally{[svcDropWatch,svcClashPanel,svcEndsPanel,svcFallPanel,strPanel,drvLive,rvStrip,typWatch,renderSchedule,renderSecz,renderFloorUI,renderInspector,wallTShow,blkCheck,toast,toastSoon,markDirty,autosave,checkpoint]=ui;
    S=k.S;roofMode=k.roofMode;roofRefObjs=k.roofRefObjs;sel=k.sel;cmp=k.cmp;RS=k.RS;drag=k.drag;P.clash=k.clash;teamFresh();PLAN_REV=k.rev;clashDirty=true;clashCache=k.cc;w.in=false}}
/* the plan itself changed meanwhile (another window, a linked AI): the timeline closes, and says so */
const verMoved=()=>VW&&!VW.in&&(VW.S!==S||VW.tab!==curTab||VW.ed!==(curTab.edN||0)||AI.pending);
{const f=draw;draw=function(){if(verMoved())verShut('The plan has changed, so the timeline of versions has closed.');return verShown(()=>f())}}
{const f=drawOverlay;drawOverlay=function(){return verShown(()=>f())}}
{const f=build3D;build3D=function(tg){if(tg||!VW)return f.apply(this,arguments);const a=arguments;return verShown(()=>f.apply(this,a))}}
verOpened();
