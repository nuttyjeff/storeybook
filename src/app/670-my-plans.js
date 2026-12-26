/* ================= My plans: every plan ever edited in this browser, in IndexedDB =================
   Keyed by the plan's pid. Written on every autosave (debounced), listed in the My plans dialog. Independent of the tab autosave in localStorage, which only covers open tabs and is capped at ~5 MB. */
const PLANS=(()=>{
  let dbp=null;const open=()=>dbp||(dbp=new Promise((res,rej)=>{try{const q=indexedDB.open('storeybook-sku',1);q.onupgradeneeded=()=>{const db=q.result;if(!db.objectStoreNames.contains('plans'))db.createObjectStore('plans',{keyPath:'pid'})};q.onsuccess=()=>{/* a connection the browser closed, or one that did not open, is opened again the next time */q.result.onclose=()=>{dbp=null};res(q.result)};q.onerror=()=>rej(q.error)}catch(e){rej(e)}}).catch(e=>{dbp=null;throw e}).then(db=>fromOld(db).catch(e=>{console.warn('plan store: 4.6 copy',e)}).then(()=>db)));
  /* each start: a plan in 4.6's My plans (database storeybook) saved since it was last brought across is copied in, unless this browser has it saved later.
     4.6's database is only read; if it does not exist it is not created (the open is cancelled), so 4.6 still starts clean */
  const fromOld=async db=>{let done={};try{done=JSON.parse(store.get('osk-from-osp-plans')||'{}')||{}}catch(e){}
    const old=await new Promise(res=>{let q;try{q=indexedDB.open('storeybook',1)}catch(e){res(null);return}q.onupgradeneeded=()=>{try{q.transaction.abort()}catch(e){}};q.onsuccess=()=>res(q.result);q.onerror=()=>res(null);q.onblocked=()=>res(null)});
    if(old){try{if(old.objectStoreNames.contains('plans')){const rows=await new Promise((res,rej)=>{const r=old.transaction('plans','readonly').objectStore('plans').getAll();r.onsuccess=()=>res(r.result||[]);r.onerror=()=>rej(r.error)});
      for(const r of rows){if(!r||!r.pid)continue;const have=await new Promise(res=>{const g=db.transaction('plans','readonly').objectStore('plans').get(r.pid);g.onsuccess=()=>res(g.result);g.onerror=()=>res(null)});
        if((done[r.pid]||0)>=(r.updated||0))continue;/* already brought across (and perhaps deleted here since) */done[r.pid]=r.updated||0;
        if(have&&(have.updated||0)>=(r.updated||0))continue;await new Promise((res,rej)=>{const t=db.transaction('plans','readwrite');t.objectStore('plans').put(r);t.oncomplete=res;t.onerror=()=>rej(t.error)});OSP_MOVED.plans++}}}finally{old.close()}}
    store.set('osk-from-osp-plans',JSON.stringify(done));store.set('osk-from-osp-idb',new Date().toISOString())};
  /* safe(f): f runs when the browser answers. What it throws (a full disk can throw there, and not only answer with an error) makes the whole transaction fail, and nobody's promise hears of it otherwise */const tx=async(mode,fn)=>{const db=await open();return new Promise((res,rej)=>{let t;try{t=db.transaction('plans',mode)}catch(e){dbp=null;rej(e);return}const st=t.objectStore('plans');const safe=f=>()=>{try{f()}catch(e){rej(e);try{t.abort()}catch(x){}}};let out;try{out=fn(st,safe)}catch(e){rej(e);return}t.oncomplete=()=>res(out&&typeof IDBRequest!=='undefined'&&out instanceof IDBRequest?out.result:out);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})};
  let putT=null;const /* what waits to be written, and what is being written: {pid, m: its mark, text} */pending=new Map(),going=new Map(),/* the mark of the last one this window knows to be there, and those it made itself */known=new Map(),made=new Set();
  /* a small picture of the plan: room fills, walls and item footprints, scaled into 160 x 100 */
  const thumb=p=>{try{const pts=[];p.objs.forEach(o=>{if((o.t==='room'||o.t==='wall')&&o.pts)o.pts.forEach(q=>pts.push(q));else if(o.t==='item'&&o.x!=null)pts.push([o.x-o.w/2,o.y-o.d/2],[o.x+o.w/2,o.y+o.d/2])});if(pts.length<2)return '';
      let x0=1e12,y0=1e12,x1=-1e12,y1=-1e12;pts.forEach(([x,y])=>{if(x<x0)x0=x;if(y<y0)y0=y;if(x>x1)x1=x;if(y>y1)y1=y});const W=160,H=100,k=Math.min((W-8)/Math.max(1,x1-x0),(H-8)/Math.max(1,y1-y0));
      const X=x=>((x-x0)*k+(W-(x1-x0)*k)/2).toFixed(1),Y=y=>((y-y0)*k+(H-(y1-y0)*k)/2).toFixed(1);let g='';
      p.objs.forEach(o=>{if(o.t==='room'&&o.pts&&o.pts.length>2)g+=`<path d="M${o.pts.map(q=>X(q[0])+' '+Y(q[1])).join('L')}Z" fill="${/^#[0-9a-f]{3,8}$/i.test(o.col||'')?o.col:'#dfe7f0'}" fill-opacity=".9"/>`});
      p.objs.forEach(o=>{if(o.t==='item'&&o.x!=null&&o.w>0)g+=`<rect x="${X(o.x-o.w/2)}" y="${Y(o.y-o.d/2)}" width="${(o.w*k).toFixed(1)}" height="${(o.d*k).toFixed(1)}" fill="#8aa0b8" fill-opacity=".6"/>`});
      p.objs.forEach(o=>{if(o.t==='wall'&&o.pts&&o.pts.length>1)g+=`<path d="M${o.pts.map(q=>X(q[0])+' '+Y(q[1])).join('L')}${o.closed?'Z':''}" fill="none" stroke="#1d3d63" stroke-width="${Math.max(1,(o.th||100)*k).toFixed(1)}" stroke-linecap="square"/>`});
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${g}</svg>`}catch(e){return ''}};
  /* the whole building, not only the floor that happened to be open: a tower left on an empty floor read "0 rooms · 0 items" with a blank picture (26 Dec 2026). The shared layout counts on every
     floor that uses it, and the picture is the first floor from the ground with something on it when the open one is empty */
  const summarise=p=>{const b=p.bld,lv=b&&Array.isArray(b.levels)?b.levels:[],T=k=>L=>(L||[]).filter(o=>o&&(!k||o.t===k)).length,all=k=>{const c=T(k);if(!lv.length)return c(p.objs);const ty=c(b.typical);
      return c(b.roofFit)+lv.reduce((n,l,i)=>n+(l.unique?c(l.base):ty)+c(l.fit)+c((b.cores||[]).filter(o=>coreOn(b,o,i))),0)};let show=p;
    if(!p.objs.length&&lv.length){const up=lv.filter(l=>l.kind!=='B').concat(lv.filter(l=>l.kind==='B'));for(const l of up){const o=floorObjsOf(p,l.id);if(o&&o.length){show={objs:o};break}}}
    return{pid:p.pid,name:p.name||'Untitled plan',updated:Date.now(),floors:lv.length||1,objs:all(),items:all('item'),rooms:all('room'),thumb:thumb(show)}};
  /* a plan as it is now, with the mark it has now: what is written later is this, not what the plan has become */
  const entry=(plan,m,text)=>{if(!plan.pid)plan.pid=uid();if(!text){const p=planKept(plan);try{syncFloorOut(p)}catch(e){}text=JSON.stringify(discOut(p))}return{pid:plan.pid,m:m||{},text}};
  const record=e=>Object.assign(summarise(JSON.parse(e.text)),e.m,{size:e.text.length,data:e.text});
  /* a plan goes in only over the version it grew from; what is there is looked at in the same transaction, so no other window can come between (493-plan-meet.js). The promise is kept when this version is safe */
  const write=e=>{const pid=e.pid,p=inTime((async()=>{let met=null;const w=record(e);if(w.rev)made.add(w.rev);await tx('readwrite',(st,safe)=>{const g=st.get(pid);g.onsuccess=safe(()=>{const r=g.result;if(r&&!planOurs(verTag(r),w))met=r;else{st.delete(sideId(pid));st.put(w)}})});if(met)return planMet(w,met);known.set(pid,verTag(w));planFine(w)})(),4000);
    going.set(pid,e);const off=()=>{if(going.get(pid)===e)going.delete(pid)};e.p=p;p.then(off,x=>{off();planFail(pid,x)});return p};
  return {
    ok:()=>'indexedDB' in window,
    /* debounced: the last plan wins; the whole plan goes in as JSON text so snapshots, notes and the underlay travel with it */
    has:pid=>known.get(pid),know(pid,rev){if(rev)known.set(pid,rev);else known.delete(pid)},
    made:rev=>made.has(rev),
    /* m: {rev, base}, see 493-plan-later.js */put(plan,m,text){if(!plan||!PLANS.ok())return;const e=entry(plan,m,text);pending.set(e.pid,e);clearTimeout(putT);putT=setTimeout(()=>PLANS.flush(),1500)},
    /* at once; the promise says whether it is there */save(plan,m){if(!PLANS.ok())return Promise.reject(new Error('no plan store'));const e=entry(plan,m);pending.delete(e.pid);return write(e)},
    /* the write of this plan that is under way, if any */wait(pid){const g=going.get(pid);return g?g.p:PLANS.ok()?Promise.resolve():Promise.reject(new Error('no plan store'))},
    /* beside the plan, when the page goes: see planSides, 493 */side(text,m){if(!PLANS.ok())return;const p=JSON.parse(text);p.pid=sideId(p.pid);tx('readwrite',st=>{st.put(record({text:JSON.stringify(p),m}));/* now, not once this page has heard how it went */try{st.transaction.commit()}catch(e){}}).catch(e=>console.warn('plan store',e))},
    /* when the app opens, and before the plans are listed: also those of plans that are not open */async sweep(){if(!PLANS.ok())return;try{for(const pid of new Set((await tx('readonly',st=>st.getAllKeys())).filter(k=>/~[^~]+$/.test(k)).map(k=>k.slice(0,k.lastIndexOf('~')))))await PLANS.join(pid)}catch(e){console.warn('plan store',e)}},
    async join(pid){const say=[];try{await tx('readwrite',(st,safe)=>{const g=st.get(pid),a=st.getAll(IDBKeyRange.bound(pid+'~',pid+'~\uffff'));a.onsuccess=safe(()=>planSides(st,g.result,a.result,say))});say.forEach(x=>tellSoon('side',x,L=>`Work on ${nameAll(L.map(x=>x[0]))} from a window that was closed did not grow from the version in My plans. Both are kept there: that work is now ${nameAll(L.map(x=>x[1]))}`))}catch(e){console.warn('plan store',e)}return PLANS.get(pid)},
    async list(){if(!PLANS.ok())return[];await PLANS.sweep();const all=await tx('readonly',st=>st.getAll());return (all||[]).map(r=>{const{data,...m}=r;return m}).sort((a,b)=>b.updated-a.updated)},
    async get(pid){return tx('readonly',st=>st.get(pid))},
    async del(pid){pending.delete(pid);/* and what lies beside it, or the next start would bring it back */return tx('readwrite',st=>{st.delete(IDBKeyRange.bound(pid+'~',pid+'~\uffff'));return st.delete(pid)})},
    async clear(){if(!PLANS.ok())return;clearTimeout(putT);return tx('readwrite',st=>st.clear())},
    flush(leave){clearTimeout(putT);const l=[...pending.values()];pending.clear();if(leave)[...going.values(),...l].forEach(e=>{if(!tabWhole(e.pid))PLANS.side(e.text,e.m)});l.forEach(write)},
    /* the whole store as one file, and back (493-plan-file.js, plansIn): records keep their pid, time and marks */
    async exportAll(){await PLANS.sweep();const all=await tx('readonly',st=>st.getAll());return JSON.stringify({app:'storeybook-plans',v:1,exported:new Date().toISOString(),plans:(all||[]).map(r=>({pid:r.pid,name:r.name,updated:r.updated,rev:r.rev,base:r.base,files:r.files,data:r.data}))})},
    /* that file has been written: each plan remembers it was in it, as with a file of its own */async exported(text){for(const x of JSON.parse(text).plans){const h=fileHash(JSON.parse(x.data)),t=planTab(x.pid);if(t){fileIn(t,h);continue}
      await tx('readwrite',(st,safe)=>{const g=st.get(x.pid);g.onsuccess=safe(()=>{const r=g.result;if(r&&verTag(r)===verTag(x))st.put(Object.assign(r,{files:fileList(r.files,[h])}))})})}},
    /* one plan of such a file; f(what is there under an id, put) decides in the same transaction, so nothing can come between */async bring(ids,f){return tx('readwrite',(st,safe)=>{const R={},go=i=>{if(i===ids.length){f(R,(w,p)=>st.put(Object.assign(summarise(p),w)));return}const g=st.get(ids[i]);g.onsuccess=safe(()=>{R[ids[i]]=g.result;go(i+1)})};go(0)})},
    importAll:text=>plansIn(text)
  }})();
const fmtWhen=t=>{const d=new Date(t),now=new Date();const same=d.toDateString()===now.toDateString();return (same?'Today ':d.toLocaleDateString([],{day:'numeric',month:'short'})+' ')+d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})};
async function openPlans(){closePops();$('#plans-modal').hidden=false;$('#plans-list').innerHTML='<div class="plans-empty">Loading…</div>';
  if(!PLANS.ok()){$('#plans-list').innerHTML='<div class="plans-empty">This browser does not offer local plan storage (private window?). Use Save to a file.</div>';return}
  let rows=[];try{rows=await PLANS.list()}catch(e){$('#plans-list').innerHTML='<div class="plans-empty">Could not read local storage: '+esc(String(e&&e.message||e))+'</div>';return}
  const openIds=new Set(tabs.filter(t=>!twinOf(t)).map(t=>(t===curTab?S:t.S).pid)),nowPid=twinOf(curTab)?null:S.pid;
  $('#plans-list').innerHTML=rows.length?rows.map(r=>`<div class="plan-row${r.pid===nowPid?' cur':''}" data-pid="${esc(r.pid)}"><div class="pt">${r.thumb||''}</div><div class="pn">${esc(r.name)}${r.pid===nowPid?' <span class="muted">· open now</span>':openIds.has(r.pid)?' <span class="muted">· open in a tab</span>':''}</div><div class="pm">${r.floors} ${r.floors===1?'floor':'floors'} · ${r.rooms} rooms · ${r.items} items · ${fmtWhen(r.updated)} · ${Math.max(1,Math.round(r.size/1024))} KB</div><div class="pa"><button class="btn sm primary" type="button" data-pact="open">Open</button><button class="btn sm" type="button" data-pact="dup">Duplicate</button><button class="btn sm" type="button" data-pact="rename">Rename</button><button class="btn sm ghost" type="button" data-pact="del">Delete</button></div></div>`).join(''):'<div class="plans-empty">Nothing here yet. Plans are kept automatically as you work.</div>';
  const kb=Math.round(rows.reduce((a,r)=>a+(r.size||0),0)/1024);$('#plans-use').textContent=rows.length?`${rows.length} ${rows.length===1?'plan':'plans'} · ${kb.toLocaleString()} KB`:''}
async function openStoredPlan(pid){let r;try{r=await PLANS.join(pid)}catch(x){toast('Could not read that plan from this browser: '+(x&&x.message||x));return}if(!r){toast('That plan is no longer in this browser');return}
  const live=planTab(pid);if(live){if(live!==curTab)switchTab(live);$('#plans-modal').hidden=true;toast(`Switched to "${r.name}"`);return}
  try{if(openPlanText(r.data,null,r.name,true)===true)planKnown(curTab,pid,r)}catch(e){toast('Could not open: '+(e.message||e));return}
  $('#plans-modal').hidden=true}
$('#m-plans').addEventListener('click',()=>openPlans());
$('#f-plans')&&$('#f-plans').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{PLANS.flush();const r=await PLANS.importAll(await f.text());toast(plansInSay(r));openPlans()}catch(err){toast('Could not import: '+(err.message||err))}});
$('#plans-modal').addEventListener('click',async e=>{
  if(e.target.id==='plans-modal'||e.target.closest('[data-pclose]')){$('#plans-modal').hidden=true;return}
  if(e.target.closest('[data-pnew]')){$('#plans-modal').hidden=true;newTab(blankPlan(),true);toast('New blank plan');return}
  if(e.target.closest('[data-popen]')){$('#plans-modal').hidden=true;$('#m-open').click();return}
  if(e.target.closest('[data-pexport]')){try{PLANS.flush();const t=await PLANS.exportAll();const n=JSON.parse(t).plans.length;if(!n){toast('Nothing to export yet');return}const r=await saveText('storeybook-plans.json',t,'application/json','.json','StoreyBook plans');if(r){await PLANS.exported(t);toast(`${n} ${n===1?'plan':'plans'} exported${keptAny()}`)}}catch(err){toast('Export failed: '+(err.message||err))}return}
  if(e.target.closest('[data-pimport]')){$('#f-plans').click();return}
  const b=e.target.closest('[data-pact]');if(!b)return;const pid=b.closest('[data-pid]').dataset.pid,act=b.dataset.pact;
  if(act==='open'){await openStoredPlan(pid);return}
  if(act==='del'){const r=await PLANS.get(pid);if(!r)return;if(pid===S.pid&&!twinOf(curTab)){toast('This plan is open now: switch to another tab or start a new plan first');return}
    /* open in another tab: deleting it closes that tab too, so its autosave cannot bring it back */
    const other=tabs.find(t=>t!==curTab&&t.S&&t.S.pid===pid&&!twinOf(t));if(!confirm(`Delete "${r.name}" from this browser?${other?' It is open in another tab, which will close.':''} Plan files you saved are not touched.`))return;
    if(other){clearTimeout(other.asT);store.del('osk-tab-'+other.id);tabs.splice(tabs.indexOf(other),1);saveTabIndex();renderTabs()}try{await PLANS.del(pid)}catch(x){toast('Could not delete that plan: '+(x&&x.message||x))}openPlans();return}
  if(act==='rename'){const r=await PLANS.get(pid);if(!r)return;const n=prompt('Plan name',r.name);if(!n||!n.trim())return;const p=JSON.parse(r.data);p.name=n.trim();const live=planTab(pid);if(live){(live===curTab?S:live.S).name=p.name;{const w=keptPre(live===curTab?S:live.S);if(w)w.pre.S.name=p.name}/* the tab and My plans together, or the tab would pass for another version at the next start */live.mod=true;if(live===curTab){$('#pname').value=p.name;renderTabs();clearTimeout(asT)}saveTabData(live,live===curTab?(AI.pending?AI.pending.pre.S:S):live.S);renderTabs()}else PLANS.put(p,{rev:uid(),files:fileList(r.files),base:(r.base||[]).concat(verTag(r)).slice(-VER_N)});PLANS.flush();setTimeout(openPlans,120);return}
  if(act==='dup'){const r=await PLANS.get(pid);if(!r)return;const p=JSON.parse(r.data);p.pid=uid();p.name=(p.name||'Untitled plan')+' copy';delete p.saved;newTab(Object.assign({wallT:P.wallNew},migratePlan(p).plan));$('#plans-modal').hidden=true;toast(`Opened "${p.name}"`);return}
});
