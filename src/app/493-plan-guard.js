/* ================= plan guard: the same plan in two tabs, and files too big to open safely =================
   My plans, window sync and the tutorial know a plan by its id (pid), and a plan file carries that id. So a file opened while the plan is open in another tab
   (or opened when My plans holds newer work than the file) gives two different layouts one id, and each one's save to My plans wrote over the other's.
   The copy keeps the file's id while it is only looked at. It is not written to My plans in that time, so the plan already there stays as it is. Its first
   edit gives it an id of its own: from then on it is a separate plan, with its own row in My plans. The new id is made from the tab's id, which every
   window shares, so two windows that edit the copy at the same moment give it the same one.
   A tab's mark is the id it was opened with: once the plan's id is another one the mark means nothing, so it needs no clearing. */
const twinOf=t=>!!(t&&t.twin&&t.twin===(t===curTab?S:t.S).pid);
const twinPid=(pid,t)=>(pid+'-'+t.id).slice(-64);
/* the tab that holds the plan My plans keeps under this id */
const planTab=pid=>tabs.find(t=>!twinOf(t)&&(t===curTab?S:t.S).pid===pid);
/* a plan as compared: what the file format adds on saving, and which floor is on screen, are not differences a person made */
function planSame(a,b){const n=p=>{const q=Object.assign({},syncNorm(p));['saved','app','appVersion','v','rs'].forEach(k=>delete q[k]);if(q.bld)delete q.bld.active;
  const srt=v=>Array.isArray(v)?v.map(srt):v&&typeof v==='object'?Object.keys(v).sort().reduce((o,k)=>{if(v[k]!=null)o[k]=srt(v[k]);return o},{}):v;return JSON.stringify(srt(q))};
  try{return n(a)===n(b)}catch(e){return false}}
/* the message that the file opened is still up: say this after it, in one message, so that neither is lost (nor the notes on what an older file was changed to) */
function openedAlso(m){const t=$('#toast'),was=!t.hidden&&/^Opened /.test(t.textContent);if(!was){toast(m);return}const h=t.innerHTML,notes=/<br>/.test(h);toast(t.innerText.trim().replace(/\s*\n\s*/g,' ').replace(/[.\s]+$/,'')+'. '+m);if(notes)t.innerHTML=h+'<br>'+esc(m)}
/* called when a file has just been opened into the tab t */
function twinCheck(t,stored){t.twin=null;t.ownOf=null;const plan=t===curTab?S:t.S;if(stored)return;/* a tab still waiting for My plans to answer (twinWait) holds the plan too: the same file opened twice in quick succession left two tabs with one id */const other=tabs.find(x=>x!==t&&(x.twinWait||!twinOf(x))&&(x===curTab?S:x.S).pid===plan.pid);
  if(other){t.twin=plan.pid;t.twinWith=other;
    setTimeout(()=>{if(twinOf(t))openedAlso(`"${plan.name}" is also open in another tab. Change this one and it becomes a plan of its own; neither writes over the other`)},60);return}
  /* not open, but kept in this browser: work done here since the file was saved must not be replaced by the older file */
  if(!PLANS.ok())return;const pid=plan.pid;t.twin=pid;t.twinWith=null;t.twinWait=true;
  PLANS.get(pid).catch(()=>null).then(r=>{t.twinWait=false;if(!twinOf(t))return;const live=t===curTab?S:t.S;let kept=null;try{kept=r&&migratePlan(JSON.parse(r.data),true).plan}catch(e){}
    if(!kept||Date.parse(plan.saved||'')>=r.updated||planSame(kept,live)){t.twin=null;/* the same plan: it goes on as itself */if(tabs.includes(t))PLANS.put(live);return}
    openedAlso(`My plans has newer work on "${live.name}" than this file. It stays there: change this one and it becomes a plan of its own`)})}
/* two tabs with one id found at start (saved by an earlier version), or in a tab another window opened: the later tab is the copy */
function twinScan(){const seen=new Set();tabs.forEach(t=>{if(twinOf(t))return;const pid=(t===curTab?S:t.S).pid;if(!pid)return;if(seen.has(pid)){t.twin=pid;t.twinWith=null}else seen.add(pid)})}
/* the first edit of a copy (called for every edit, so the quick way out comes first) */
function twinEdited(tab){const t=tab||curTab;if(!t||!t.twin)return;const plan=t===curTab?S:t.S;if(!twinOf(t)){t.twin=null;return}const was=t.twin,o=t.twinWith;
  /* an edit made before My plans has answered: the answer takes milliseconds, and until then nothing is written to My plans */if(t.twinWait)return;
  plan.pid=twinPid(was,t);t.twin=null;t.twinWith=null;t.ownOf=was;t.own=plan.pid;if(plan.blocks)blkTwin(t);if(TUT&&TUT.pid===was&&TUT.on)TUT.pid=plan.pid;
  /* both tabs opened from one file on disk: Save here would write over the other's file, so this copy asks for a file of its own */
  const ofh=o&&tabs.includes(o)&&o.fileHandle;if(t===curTab&&ofh&&fileHandle&&ofh.name===fileHandle.name){fileHandle=null;AS.fileNote='a separate copy, not saved to a file'}
  toast(`This copy of "${plan.name}" is now a plan of its own in My plans`)}
/* asked before a tab's plan is written to My plans: true while it is a copy that has not been edited. A rejected AI preview, or anything else that puts back
   the plan as it was before the copy got its own id, brings the old id back with it: the copy's own is put on again */
function twinHolds(plan,t){if(!t)return false;if(t.ownOf&&plan.pid===t.ownOf)plan.pid=t.own;return !!(t.twin&&t.twin===plan.pid)}

/* ---- a cap on pieces, on opening (security review, 21 Dec 2026; limits measured 22 Dec 2026) ----
   A damaged or hostile file can hold millions of objects, or a few thousand on a typical floor repeated over thousands of floors, and the tab would freeze with no
   word. The pieces are counted, before anything is copied or drawn, as the building would hold them: a typical floor counts once for every floor that uses it.
   Two counts matter, because only the open floor is drawn in the plan and in 3D: the pieces on the fullest floor, and the pieces in the whole building.
   The owner asked for limits set from where the app freezes. A freeze: the page does not answer for more than 5 seconds in one stretch, or it crashes. Measured on
   the test machine (no graphics card) with a mix of rooms, furniture and services, and as a phone with the processor slowed six times:
                                                          computer          phone
     fullest floor, going to 3D freezes at about            9,000            2,300
     fullest floor, opening the file freezes at about      47,000            9,000
     whole building freezes at about     over 320,000 (640,000 crashed)     90,000
   Between the two a plan can still freeze in 3D: 494-ask-3d.js asks again just before that floor is drawn.
   Over "ask" the person is asked, so their own very large plan can still be opened: it is just under where 3D freezes. Over "max" it is refused: just under where
   the file cannot even be opened and worked on in the plan. Touch devices take the phone's limits.
   Work already in this browser, an autosaved tab or a plan in My plans, is never refused. */
const PLAN_LIM={computer:{ask:{floor:8000,all:100000},max:{floor:40000,all:300000}},phone:{ask:{floor:2000,all:40000},max:{floor:7500,all:80000}}},PLAN_TEXT=250*1024*1024,PLAN_LEVELS=1000;
const planLim=()=>PLAN_LIM[PHONE()||TOUCH?'phone':'computer'];
/* n: the whole building; floor: the fullest floor */
function planPieces(o){let n=0,top=0;/* a long outline weighs as its corners do: ten corners to a piece */
  const L=a=>{if(!Array.isArray(a))return 0;let c=0;for(const x of a)if(x&&Array.isArray(x.pts))c+=x.pts.length;return a.length+Math.floor(c/10)};
  const objs=L(o.objs)+L(o.extraObjs),b=o.bld,lv=b&&Array.isArray(b.levels)?b.levels:[];
  if(lv.length){const ty=L(b.typical);n=L(b.cores)+L(b.roofFit);for(const l of lv)if(l&&typeof l==='object'){const f=L(l.fit)+(l.unique?L(l.base):ty);n+=f;if(f>top)top=f}}
  return{n:Math.max(n,objs),floor:Math.max(top,objs),levels:lv.length}}
/* true: go on. Throws with the reason, or returns false when the person says no. mine: the plan is already kept in this browser */
function planSizeOk(o,name,mine){const c=planPieces(o),l=planLim(),ph=l===PLAN_LIM.phone,f=v=>v.toLocaleString('en-SG'),over=k=>c.floor>k.floor?[c.floor,k.floor,' on one floor']:c.n>k.all?[c.n,k.all,'']:null;
  if(c.levels>PLAN_LEVELS&&!mine)throw new Error(`It has ${f(c.levels)} floors. StoreyBook opens plans of up to ${f(PLAN_LEVELS)}, so the file is probably damaged. Nothing was opened.`);
  const no=over(l.max);if(no&&!mine)throw new Error(`It holds about ${f(no[0])} pieces${no[2]}, more than the ${f(no[1])} StoreyBook can open on a ${ph?'phone or tablet. Open it on a computer':'computer'}. Nothing was opened.`);
  const q=over(l.ask);return !q||confirm(`"${name||'This plan'}" holds about ${f(q[0])} pieces${q[2]}. Over ${f(q[1])}${q[2]}, ${ph?'a phone or tablet':'the page'} can stop answering for several seconds at a time, most of all in 3D.\n\nOpen it anyway?`)}
