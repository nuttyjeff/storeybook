/* ================= plan tabs =================
   Each tab is a whole plan with its own undo history, file, underlay and view. Each is autosaved under its own key. */
var tabs=[],curTab=null;
/* `tabs` holds every plan in memory. A block of a site (483-site-1-model.js) is one of them, with the id of its site's plan in t.inSite, and has no tab of its own on
   show. planTabs() is the plans the person sees as tabs: anything that counts, lists, draws or picks "the open plans" uses it. `tabs` itself is for finding a plan by its id, for
   saving, and for keeping windows in step. tabHost() is the tab a plan shows under: its site's, or its own */
function planTabs(){return tabs.some(t=>t.inSite)?tabs.filter(t=>!t.inSite):tabs}
function tabHost(t){return t&&t.inSite&&tabs.find(x=>!x.inSite&&(x===curTab?S:x.S).pid===t.inSite)||t}
/* the tabs on show in the order of these tab ids; each site keeps its blocks behind it */
function tabsOrder(ids){const show=planTabs().slice().sort((a,b)=>ids.indexOf(a.id)-ids.indexOf(b.id)),rest=tabs.filter(t=>t.inSite);if(!rest.length){tabs.splice(0,tabs.length,...show);return}
  const out=[];show.forEach(h=>out.push(h,...rest.filter(t=>tabHost(t)===h)));rest.forEach(t=>{if(!out.includes(t))out.push(t)});tabs.splice(0,tabs.length,...out)}
/* Roof mode belongs to the plan on screen. Leave it before the screen shows another plan, or the next plan is taken for a roof and its rooms are lost (found by the rules layer, 15 Nov 2026; the fault dates from before 5.0.0) */
function leaveRoof(){if(roofMode){try{exitRoof()}catch(e){roofMode=false;roofRefObjs=[]}}}
/* a line in hand is put down first, so that it is in the copy that is stored and the tab knows it was changed */function captureTab(){if(!curTab)return;lineKeep();clearTimeout(asT);saveTabData(curTab,AI.pending?AI.pending.pre.S:S);Object.assign(curTab,{S,sel,fileHandle,dirty,past,future,pdfDoc,pdfName,V:{x:V.x,y:V.y,k:V.k}});/* a site has one history, kept with its own tab */const h=tabHost(curTab);if(h!==curTab){h.past=past;h.future=future;curTab.past=[];curTab.future=[]}}
function applyTab(t){
  /* whatever the caller did, the plan coming on screen is never opened as a roof */if(roofMode){roofMode=false;roofRefObjs=[]}
  /* an AI preview belongs to the plan it was made on: it is parked with that tab and comes back with it */
  if(curTab&&curTab!==t&&AI.pending){curTab.aiPend=AI.pending;AI.pending=null;if(cmp&&cmp.snapId==null)cmp=null}
  /* so does a comparison with a snapshot, which is one of that plan's own */if(curTab&&curTab!==t&&cmp&&cmp.snapId!=null)cmp=null;
  /* a line in the plan of a tab that has gone goes with it: put down now, it stored that tab again */if(curTab&&!tabs.includes(curTab))polyPts=null;
  if(WALK.on)walkStop(true);if(tool!=='select')setTool('select');calib=null;detBox=false;underMove=false;if(walkPick)walkPickEnd();
  /* hidden objects, an open group and the last typed-over step belong to the plan being left */if(typeof SU!=='undefined'&&SU){if(SU.gctx)try{suGroupLeave()}catch(e){}SU.gctx=null;SU.cedit=null;SU.last=null;SU.typed='';SU.fut=null;if(curTab&&curTab!==t){curTab.suHidden=SU.hidden;SU.hidden=t.suHidden||new Set();SU.views=[]}}
  histTab=null;const show=t===curTab||t.show===undefined?t.S.lookDisc:t.show;if(curTab&&curTab!==t)curTab.show=discNow();
  curTab=t;S=t.S;blkLink();sel=t.sel||new Set();fileHandle=t.fileHandle||null;dirty=!!t.dirty;{const h=tabHost(t);past=h.past||[];future=h.future||[];histTab=h}pastBytes=past.reduce((n,s)=>n+s.length,0);pdfDoc=t.pdfDoc||null;pdfName=t.pdfName||'';
  if(S.underlay&&S.underlay.src){S.underlay.uid=S.underlay.uid||uid();underCache[S.underlay.uid]=S.underlay.src}
  $('#pname').value=S.name;syncLock();syncUnder();clashDirty=true;ensureBld(S);discOpen(show);
  if(t.V){V.x=t.V.x;V.y=t.V.y;V.k=t.V.k;applyView();render()}else fit();
  /* what the last save of this plan came to: one that did not fit stays said when its plan comes back on screen */AS.state=t.as==='fail'||t.as==='lite'?t.as:'idle';AS.at=t.asAt||0;AS.fileNote='';ensureBld(S);renderInspector();setStatus();renderTabs();saveTabIndex();updateHint();renderFloorUI();
  if(t.aiPend){AI.pending=t.aiPend;t.aiPend=null;try{cmpWith(AI.pending.pre.data,'before AI',null)}catch(e){}}try{aiBar()}catch(e){}twinTell(t);
  if(is3D&&T3){T3.framed=false;build3D()}
  /* an AI answer that arrived while another plan was open has been waiting for this one */
  if(AI.wait&&AI.wait.tab===t){const w=AI.wait;AI.wait=null;w.res()}
}
/* is there any work in this plan: something drawn on any floor or the roof, a drawing underneath, floors set up, a note or a pin. The floor on screen may be empty and the rest full */
const planWork=p=>{if(!p)return false;if((p.objs||[]).length||p.blocks||(p.underlay&&p.underlay.src)||(p.pins||[]).length||String(p.notes||'').trim())return true;const b=p.bld;if(!b)return false;/* the open floor as it is on screen, in the building too */syncFloorOut(p);
  return[b.typical,b.cores,b.roofFit].some(a=>(a||[]).length)||(b.levels||[]).length>1||(b.levels||[]).some(l=>(l.fit||[]).length||(l.fits||[]).length||(l.unique&&(l.base||[]).length))};
/* only a plan nobody has touched gives up its tab: a plan with a name of its own is kept too, and one that came back after a reload has no undo steps to tell by */
const curUntouched=()=>!planWork(S)&&!past.length&&!fileHandle&&(!S.name||/^Untitled plan( \d+)?$/.test(S.name));
/* always: a new tab is what the person asked for (the + button, New plan), so it is added even when the open plan is still empty.
   Without it (opening a file, the sample), an empty untouched tab is reused instead of leaving a stray blank one behind */
function newTab(plan,always){
  lineKeep();leaveRoof();
  if(always&&plan.name==='Untitled plan'){const used=new Set(planTabs().map(t=>(t===curTab?S:t.S).name));let n=2;if(used.has(plan.name)){while(used.has('Untitled plan '+n))n++;plan.name='Untitled plan '+n}}
  if(!always&&curTab&&!curTab.inSite&&curUntouched()){curTab.V=null;curTab.S=plan;applyTab(Object.assign(curTab,{S:plan,sel:new Set(),past:[],future:[],dirty:false,fileHandle:null,pdfDoc:null,V:null}));autosave();return curTab}
  leaveRoof();captureTab();/* its floors have their ids before it is stored, so every copy of it has the same */ensureBld(plan);const t={id:uid(),S:plan,sel:new Set(),past:[],future:[],dirty:false,fileHandle:null,pdfDoc:null,pdfName:'',V:null};
  {const h=tabHost(curTab);let i=tabs.indexOf(h)+1;while(i<tabs.length&&tabs[i].inSite&&tabHost(tabs[i])===h)i++;tabs.splice(i,0,t)}saveTabData(t,plan);applyTab(t);return t;
}
function switchTab(t){if(!t||t===curTab)return;leaveRoof();captureTab();applyTab(t)}
function closeTab(t,asked){if(t===curTab)lineKeep();
  /* what another window has done in it and this one has not heard of yet goes with it, not away */{const k='osk-tab-'+t.id,now=store.off?null:store.get(k);if(now&&SYNC_BASE[k]!=null&&now!==SYNC_BASE[k])try{syncApply(t,now)}catch(e){console.error('sync',e)}}
  const live=t===curTab?S:t.S,isDirty=(t===curTab?dirty:t.dirty)||!!(t===curTab?AI.pending:t.aiPend);
  if(!asked&&isDirty&&planWork(live)&&!confirm(`"${live.name}" has changes that are not saved to a file. Close the tab anyway?`))return;
  if(t===curTab){clearTimeout(asT);leaveRoof()}keepDone('only'+t.id);keepDone('twin'+t.id);if(!twinOf(t))lostPlan(live.pid,false);
  /* a change made in the last second is in My plans before the tab goes, one that is in a file already (then the plan is not dirty) as well: it was left out, and the file opened again was then "another version" and became a second plan (26 Dec 2026) */if(twinHolds(live,t))closeKeep(t,live);else if((isDirty||t.owes||t.mod)&&(planWork(live)||!planNew(t,live))){const K=planKept(live);if(PLANS.has(K.pid)!==SYNC_REV['osk-tab-'+t.id])t.owes=true;saveTabData(t,live);PLANS.flush();closeTold(K,PLANS.wait(K.pid))}
  store.del('osk-tab-'+t.id);const i=planTabs().indexOf(t);tabs.splice(tabs.indexOf(t),1);/* the blocks of a site that closes are plans of their own again, each with its own steps */blkLink();if(AI.wait&&AI.wait.tab===t){const w=AI.wait;AI.wait=null;w.rej(new Error(AI_CLOSED))}
  if(!planTabs().length){const n={id:uid(),S:blankPlan(),sel:new Set(),past:[],future:[],dirty:false,V:null};tabs.push(n);/* stored before the tab list names it, so other windows can open it */saveTabData(n,n.S);applyTab(n);return}
  if(t===curTab){const L=planTabs();applyTab(L[Math.min(Math.max(i,0),L.length-1)])}else{renderTabs();saveTabIndex();/* a building that was showing in the campus view has gone: draw the site again and frame what is left */if(bldView&&BV.campus&&is3D&&T3){try{T3.framed=false;build3D()}catch(e){console.warn(e)}}}
}
/* owed: there was no room for the list. It is written with the next autosave that has room, or a plan opened meanwhile was in no tab at the next start */
function saveTabIndex(){saveTabIndex.owed=!store.set('osk-tabs',JSON.stringify({ids:tabs.filter(t=>!t.loose).map(t=>t.id),active:curTab&&curTab.id}))}
let tabDragging=false;
function renderTabs(){const el=$('#ptabs');if(!el)return;try{campSync()}catch(e){}setTimeout(()=>{const a=el.querySelector('.ptab.on');if(a&&a.scrollIntoView)a.scrollIntoView({block:'nearest',inline:'nearest'})},0);if(curTab){if(curTab._nm!=null&&curTab._nm!==S.name)campusRenamed(curTab._nm,S.name);curTab._nm=S.name}/* a tab being dragged must not be rebuilt under the pointer (autosave redraws the tabs) */blkLink();if(tabDragging)return;const L=planTabs(),act=tabHost(curTab);L.forEach(t=>{t.shown=true});el.classList.toggle('single',L.length<2);
  /* the keyboard focus stays where it was in the strip: autosave redraws the tabs, and a lost focus made every Tab press after it switch 2D and 3D */
  const fa=document.activeElement,fk=!fa||!el.contains(fa)?null:fa.id==='ptab-add'?'#ptab-add':fa.dataset.tabClose?`[data-tab-close="${fa.dataset.tabClose}"]`:fa.dataset.tab?`[data-tab="${fa.dataset.tab}"]`:null;
  el.innerHTML=L.map(t=>{const on=t===act,cur=t===curTab,nm=cur?S.name:t.S.name,dt=(cur?dirty:t.dirty)||tabs.some(x=>x.inSite&&tabHost(x)===t&&(x===curTab?dirty:x.dirty));
    return `<div class="ptab${on?' on':''}" data-tab="${t.id}" tabindex="0" role="tab" aria-selected="${on}" title="${esc(nm)}${dt?' · not saved to a file':''}${t.as==='fail'||tabs.some(x=>x.inSite&&!x.loose&&tabHost(x)===t&&x.as==='fail')?' · not autosaved, storage is full':''}${L.length>1?' · Alt+← / Alt+→ moves this tab':''}"><span class="nm">${esc(nm||'Untitled plan')}</span>${dt?'<i class="dot" aria-label="Not saved to a file"></i>':''}<button type="button" class="x" data-tab-close="${t.id}" aria-label="Close ${esc(nm)}">×</button></div>`}).join('')+
    `<button type="button" class="ptab-add" id="ptab-add" title="New blank plan in a new tab" aria-label="New tab">+</button>`;
  if(fk){const f=el.querySelector(fk)||el.querySelector('.ptab.on');if(f)f.focus({preventScroll:true})}}
$('#ptabs').addEventListener('click',e=>{const c=e.target.closest('[data-tab-close]');if(c){e.stopPropagation();closeTab(tabs.find(t=>t.id===c.dataset.tabClose));return}
  if(e.target.closest('#ptab-add')){newTab(blankPlan(),true);return}const t=e.target.closest('[data-tab]');if(t)switchTab(tabs.find(x=>x.id===t.dataset.tab))});
/* drag a plan tab sideways to reorder it, the way browser tabs move: the tab follows the pointer and swaps places as it passes a neighbour's middle */
{let td=null,tabNoClick=false;const bar=$('#ptabs');
  bar.addEventListener('pointerdown',e=>{if(e.button)return;const t=e.target.closest('.ptab');if(!t||e.target.closest('.x')||planTabs().length<2)return;td={el:t,pid:e.pointerId,x0:e.clientX,on:false}});
  addEventListener('pointermove',e=>{if(!td||e.pointerId!==td.pid)return;const dx=e.clientX-td.x0;if(!td.on){if(Math.abs(dx)<7)return;td.on=true;tabDragging=true;td.el.classList.add('dragging');try{capPtr(bar,td.pid)}catch(x){}}
    const el=td.el,r=el.getBoundingClientRect(),mid=r.left+r.width/2;const prev=el.previousElementSibling,next=el.nextElementSibling;
    if(prev&&prev.classList.contains('ptab')){const p=prev.getBoundingClientRect();if(mid<p.left+p.width/2){bar.insertBefore(el,prev);td.x0-=p.width+4}}
    if(next&&next.classList.contains('ptab')){const n=next.getBoundingClientRect();if(mid>n.left+n.width/2){bar.insertBefore(next,el);td.x0+=n.width+4}}
    el.style.transform=`translateX(${e.clientX-td.x0}px)`},true);
  const end=e=>{if(!td||e.pointerId!==td.pid)return;const was=td;td=null;if(!was.on)return;tabDragging=false;was.el.classList.remove('dragging');was.el.style.transform='';const order=[...bar.querySelectorAll('.ptab')].map(x=>x.dataset.tab);tabsOrder(order);tabNoClick=true;setTimeout(()=>tabNoClick=false,0);renderTabs();saveTabIndex()};
  addEventListener('pointerup',end,true);addEventListener('pointercancel',end,true);
  bar.addEventListener('click',e=>{if(tabNoClick){e.stopPropagation();e.preventDefault()}},true)}
/* keyboard and search alternative to dragging a tab (WCAG 2.5.7) */
function tabShift(d){const L=planTabs().slice(),i=L.indexOf(tabHost(curTab)),j=i+d;if(i<0||j<0||j>=L.length)return toast(d<0?'This plan is already the first tab':'This plan is already the last tab');L.splice(j,0,L.splice(i,1)[0]);tabsOrder(L.map(t=>t.id));renderTabs();saveTabIndex();const el=$('#ptabs .ptab.on');if(el)el.focus();toast(`${S.name||'Plan'} moved to tab ${j+1} of ${L.length}`)}
$('#ptabs').addEventListener('keydown',e=>{const t=e.target.closest('.ptab');if(!t)return;if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&e.altKey){e.preventDefault();e.stopPropagation();if(t.classList.contains('on'))tabShift(e.key==='ArrowLeft'?-1:1)}else if((e.key==='Enter'||e.key===' ')&&e.target===t){e.preventDefault();switchTab(tabs.find(x=>x.id===t.dataset.tab))}});
$('#ptabs').addEventListener('auxclick',e=>{if(e.button!==1)return;const t=e.target.closest('[data-tab]');if(t){e.preventDefault();closeTab(tabs.find(x=>x.id===t.dataset.tab))}});

resize();
let bootNotes=[],bootSaid=[];
/* what is odd in a plan (from a newer version, a damaged part) is said once for the plan, not at every start */
function notesTold(pid,N){let o=null;try{o=JSON.parse(store.get('osk-told'))}catch(e){}const L=(Array.isArray(o)?o:[]).filter(q=>Array.isArray(q)),k=N.join('|').slice(0,400);/* fewer of the same notes are no news: what was damaged is left out of the stored copy */if(L.some(q=>q[0]===pid&&(q[1]===k||N.every(n=>String(q[1]).split('|').includes(n)))))return true;store.set('osk-told',JSON.stringify([[pid,k]].concat(L.filter(q=>q[0]!==pid)).slice(0,30)));return false}
{ /* restore every tab from the last session; fall back to the single autosave of older versions, then the sample */
  let idx=null;try{idx=JSON.parse(store.get('osk-tabs')||'null')}catch(e){}
  const load=raw=>{try{const m=migratePlan(raw);if(m.fileV>=PLAN_V){if(m.notes.length&&!notesTold(m.plan.pid,m.notes))bootSaid.push([m.plan.name,m.notes])}else m.notes.forEach(n=>{if(!bootNotes.includes(n))bootNotes.push(n)});return Object.assign(blankPlan(),m.plan)}catch(e){return null}};
  if(idx&&Array.isArray(idx.ids))idx.ids.forEach(id=>{let raw=null;try{raw=JSON.parse(store.get('osk-tab-'+id)||'null')}catch(e){}const pl=raw&&Array.isArray(raw.objs)&&load(raw);if(pl)tabs.push({id,S:pl,sel:new Set(),past:[],future:[],dirty:true,V:null})});
  if(!tabs.length){let saved=null;try{saved=JSON.parse(store.get('osk-plan')||'null')}catch(e){}const pl=saved&&Array.isArray(saved.objs)&&load(saved);if(pl)tabs.push({id:uid(),S:pl,sel:new Set(),past:[],future:[],dirty:true,V:null})}
  let fresh=false;if(!tabs.length){S=blankPlan();tabs.push({id:uid(),S,sel:new Set(),past:[],future:[],dirty:false,V:null});fresh=true}
  tabs.forEach(t=>{const k='osk-tab-'+t.id,txt=store.get(k);delete t.S._sync;delete t.S.filed;t.show=t.S.lookDisc;delete t.S.lookDisc;if(!txt)saveTabData(t,t.S);else{SYNC_BASE[k]=txt;try{const y=JSON.parse(txt)._sync||{},r=y.rev;verTake(t,y);if(y.twin)t.twin=t.S.pid;if(r){SYNC_REV[k]=r;syncSeen(k,r,txt)}}catch(e){}}});
  twinScan();blkLink();applyTab(tabs.find(t=>idx&&t.id===idx.active)||planTabs()[0]||tabs[0]);
  /* the tab and My plans each hold a copy of the plan: the later one goes on (493-plan-guard.js) */if(!fresh)tabs.forEach(planLater);PLANS.sweep();
  /* a plan whose tab had no room in the browser's storage is in My plans: it says so, with the way there */lostIds().forEach(pid=>{if(planTab(pid))return;PLANS.get(pid).then(r=>{if(!r)return lostPlan(pid,false);if(!planTab(pid))keepSay('lost'+pid,`"${r.name}" was open when this browser had no room left for its tab. All of it is in My plans`,null,['Open it',()=>openStoredPlan(pid)])}).catch(e=>console.warn('plan store',e))});
  {const f=keepDone;keepDone=function(id){if(/^lost/.test(id))lostPlan(id.slice(4),false);return f.apply(this,arguments)}}
  window.addEventListener('pagehide',()=>{if(curTab&&!store.off){try{nameKeep();/* corners clicked and not ended yet are kept, as by another tool or floor */if(!AI.pending)lineKeep()}catch(e){console.error(e)}clearTimeout(asT);tabs.forEach(t=>{if(t===curTab||t.owes)saveTabData(t,t!==curTab?t.S:AI.pending?AI.pending.pre.S:S,true)});/* and in My plans, where the last change may still be waiting for the autosave */PLANS.flush(true)}});
  $('#status').addEventListener('click',e=>{e.stopPropagation();const p=$('#pop-save'),open=p.hidden;closePops();if(!open)return;renderSavePop();const r=e.currentTarget.getBoundingClientRect();p.style.left=Math.max(8,r.left)+'px';p.style.top=(r.bottom+6)+'px';/* never taller than the room below its button: on a phone the lowest floors and Manage floors ran off the screen (audit B7) */p.style.maxHeight='calc(100dvh - '+Math.round(r.bottom+14)+'px - env(safe-area-inset-bottom,0px))';p.style.overflowY='auto';p.hidden=false});
  $('#pop-save').addEventListener('click',e=>{const b=e.target.closest('[data-sv]');if(!b)return;$('#pop-save').hidden=true;if(b.dataset.sv==='save')$('#m-save').click();else wipeLocal()});
  $('#m-wipe').addEventListener('click',()=>{closePops();wipeLocal()});
}
setTool('select');setStatus();renderInspector();
