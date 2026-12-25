/* ================= a plan on its way into My plans =================
   Two windows on one plan hear of each other through the tabs' storage. When that is full they do not, and the last one to write My plans took the other's work out without a word (independent
   review, 25 Dec 2026). So what is there is looked at inside the same write (PLANS, 670): a version this window has never had in its hands is not written over. The two are put together, the
   way windows always do (syncApply, 690), or, where they have no version in common, both are kept, this one as a plan of its own. */
/* the mark of a row of My plans. One written by an earlier version, or brought in from a file, has none: then the time it was written, only to know it again */
const verTag=r=>r.rev||'d'+(r.updated||0);
const meetTab=pid=>planTab(pid)||null;
/* tg: the version that is there; w: the record to be written. Does w have that one's work in it? */
function planOurs(tg,w){if(!w.rev||tg===w.rev||PLANS.has(w.pid)===tg||PLANS.made(tg)||verIn(w.base,tg))return true;const t=meetTab(w.pid),h=t&&SYNC_HIST['osk-tab-'+t.id];return!!(h&&h.has(tg))}
/* the page is being left, so no answer can be waited for: goes by what the other windows have said. Gives the id to write under, or null: the tab's own copy has it all, and the two are compared at the next start */
function planLeave(w){const tg=PLANS.heard(w.pid);if(!tg||planOurs(tg,w))return w.pid;const t=meetTab(w.pid);if(t&&(t.as==='full'||t.as==='lite'))return null;return meetId(w.pid,t)}
const meetId=(pid,t)=>((t?twinPid(pid,t):String(pid).slice(0,50))+'-'+uid()).slice(-64);
const meetRead=d=>{try{return Object.assign(blankPlan(),migratePlan(JSON.parse(d),true).plan)}catch(e){return null}};
/* My plans was found to hold r, which plan has no part of; nothing was written. The answer is there when this version is safe, or on its way again */
function planMet(plan,w,r){const pid=w.pid,t=meetTab(pid),kept=meetRead(r.data);if(kept&&keptSame(kept,meetRead(w.data))){PLANS.know(pid,verTag(r));return}
  if(!t){/* its tab has been closed */const q=JSON.parse(w.data);q.pid=meetId(pid,null);return PLANS.save(q,{rev:uid()}).then(()=>{toastSoon(`"${q.name}" was changed in another window too. This version is kept in My plans as a plan of its own`)})}
  /* where the tabs' storage works, the other window's change is on its way through it: once round. And never in the middle of something */const busy=syncBusy(t);t.met=(t.met||0)+1;if(busy||t.met<2&&t.as!=='fail'){PLANS.put(plan,{rev:w.rev,base:w.base},busy?4000:0);return}
  t.met=0;planMeet(t,r,kept)}
function planMeet(t,r,kept){const live=()=>t===curTab?S:t.S,pid=live().pid,k='osk-tab-'+t.id,h=SYNC_HIST[k],with0=v=>{try{return!!h&&h.has(v)&&JSON.parse(h.get(v)).pid===pid}catch(e){return false}},par=(Array.isArray(r.base)?r.base:[]).slice().reverse().find(with0);let ok=false;
  if(kept&&r.rev&&par&&SYNC_REV[k])try{syncApply(t,JSON.stringify(Object.assign(JSON.parse(r.data),{_sync:{rev:r.rev,par,anc:r.base}})));ok=true}catch(e){console.error('sync',e)}
  if(ok){PLANS.know(pid,verTag(r));if(!syncEq(syncNorm(live()),syncNorm(kept)))planBoth(t);return}
  const p=live(),own=meetId(pid,t);p.pid=own;t.ownOf=pid;t.own=own;t.twin=null;t.mod=true;if(TUT&&TUT.pid===pid&&TUT.on)TUT.pid=own;planBoth(t);toastSoon(`"${p.name}" was changed in another window too, and the two could not be put together. The one in this window is now a plan of its own; My plans keeps the other`)}
/* another window has just written a plan that is open here: if its work does not come by the tabs' storage, it is fetched */
function planHeard(pid,tg){setTimeout(()=>{const t=meetTab(pid);if(!t||t.look||store.off||PLANS.heard(pid)!==tg)return;const w={pid,rev:t.rev||'-',base:t.anc};if(planOurs(tg,w))return;if(syncBusy(t)){planHeard(pid,tg);return}
  PLANS.get(pid).then(r=>{const t=meetTab(pid);if(!r||!t||planOurs(verTag(r),w))return;const kept=meetRead(r.data);if(!kept)return;if(keptSame(kept,t===curTab?S:t.S)){PLANS.know(pid,verTag(r));return}if(syncBusy(t)){planHeard(pid,tg);return}planMeet(t,r,kept)}).catch(e=>console.warn('plan store',e))},1500)}
/* ---- a write that failed ---- while the tab's own copy is good nothing is lost; the next save tries again. Where that has no room either, the plan is in this window only */
function planFail(pid,e){console.warn('plan store',e);const t=meetTab(pid);if(!t)return;t.owes=true;if(t.as!=='fail')return;const nm=(t===curTab?S:t.S).name;keepSay('only'+t.id,`"${nm}" is in this window only: this browser has no room to store it. Save it to a file before you close it`,()=>t===curTab?S:t.S)}
function planFine(w){const t=meetTab(w.pid);if(!t)return;keepDone('only'+t.id);/* storage full: My plans is how the windows hear of each other, so what went there is remembered to put changes together from */
  if(t.as!=='fail'||!w.rev)return;const k='osk-tab-'+t.id,p=JSON.parse(w.data);if(p.underlay)p.underlay.src=null;const txt=JSON.stringify(p);syncSeen(k,w.rev,txt);const h=SYNC_HIST[k];while(txt.length>1e6&&h.size>6)h.delete(h.keys().next().value)}
/* no answer in ms is a failure as well */
const inTime=(p,ms)=>new Promise((res,rej)=>{const t=setTimeout(()=>rej(new Error('My plans did not answer')),ms);Promise.resolve(p).then(v=>{clearTimeout(t);res(v)},e=>{clearTimeout(t);rej(e)})});
/* ---- a tab is being closed ---- that its plan was kept is said only when My plans has said so; if it did not, that is said, and a file is offered */
function closeTold(K,p,msg){const id='shut'+uid();inTime(p,6000).then(()=>{if(msg)toast(msg)},e=>{console.warn('plan store',e);keepSay(id,`The tab of "${K.name||'Untitled plan'}" is closed, but My plans did not keep its last changes. Save it to a file, or they are lost`,()=>K);/* it may still arrive */Promise.resolve(p).then(()=>keepDone(id),()=>{})})}
/* ---- My plans cannot be read ---- said when it has not answered for five seconds: three more tries have failed by then */
const READ_MS=5000,READS=new Set();
function readTold(on){const id={},t=setTimeout(()=>{if(!on())return;READS.add(id);keepSay('read','My plans cannot be read at the moment. Your work is kept with this tab only: save it to a file to be safe',()=>S)},READ_MS);return()=>{clearTimeout(t);if(READS.delete(id)&&!READS.size)keepDone('read')}}
