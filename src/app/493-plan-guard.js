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
    if(!kept||Date.parse(plan.saved||'')>=r.updated||planSame(kept,live)){t.twin=null;/* the same plan: it goes on as itself, and its stored copy says so */if(tabs.includes(t)){PLANS.put(live);if(t===curTab)autosave();else saveTabData(t,t.S)}return}
    openedAlso(`My plans has newer work on "${live.name}" than this file. It stays there: change this one and it becomes a plan of its own`)})}
/* two tabs with one id found at start. A tab's stored copy says when it is the copy (080). Where none says so (saved by an earlier version) the order of the tabs proves nothing: the
   plan is the one that is as My plans has it, and where neither is, both are copies and My plans keeps its own */
function twinScan(){/* a site is never such a copy (483-site-1-open.js) */siteTwins();const G=new Map();tabs.forEach(t=>{const pid=(t===curTab?S:t.S).pid;if(pid&&!twinOf(t)){if(!G.has(pid))G.set(pid,[]);G.get(pid).push(t)}});
  G.forEach((L,pid)=>{if(L.length<2)return;if(!PLANS.ok()){L.slice(1).forEach(t=>{t.twin=pid;t.twinWith=null});return}L.forEach(t=>{t.twin=pid;t.twinWith=null;t.twinWait=true});
    PLANS.get(pid).catch(()=>null).then(r=>{L.forEach(t=>{t.twinWait=false});const M=L.filter(t=>tabs.includes(t)&&twinOf(t));let kept=null;try{kept=r&&migratePlan(JSON.parse(r.data),true).plan}catch(e){}const own=kept?M.find(t=>keptSame(kept,t===curTab?S:t.S)):M[0];if(own)own.twin=null;M.forEach(t=>{if(t===curTab)autosave();else saveTabData(t,t.S)});if(blkLink()){renderTabs();saveTabIndex()}})})}
/* the same work in two stored copies: the picture under the plan may be missing from one, and a plan stored before it had floors was given them later, with other ids */
function keptSame(a,b){const w=p=>{const q=Object.assign({},p);if(q.underlay){q.underlay=Object.assign({},q.underlay);delete q.underlay.uid}return q};a=w(a);b=w(b);if(!planWork(a)&&!planWork(b)&&a.name===b.name)return true;
  if(!a.bld!==!b.bld){const f=p=>{const q=clone(p);ensureBld(q);if(q.bld.levels.length===1)q.bld.levels[0].id='one';return q};a=f(a);b=f(b)}
  return planSame(a,b)&&(!!a.bld||JSON.stringify(a.objs||[])===JSON.stringify(b.objs||[]))}
/* ---- when the page opens ----
   The tab's stored copy and the one in My plans are written apart, and either can be missing the last work: the tab's when browser storage was full, My plans' when the page closed too soon.
   Nothing goes to My plans for this plan until the two are compared (t.look). The later one goes on; the other is one Undo away. Where it cannot be known which is later, or work has
   begun before the answer, the tab is a copy: it becomes a plan of its own at its next change, and My plans keeps what it has */
const LATER=[];
function planLater(t){const p=t===curTab?S:t.S,pid=p.pid;if(!pid||twinOf(t)||!PLANS.ok())return;let y={},txt=store.get('osk-tab-'+t.id);try{y=JSON.parse(txt)._sync||{}}catch(e){txt=null}t.look=pid;t.lookMiss=false;
  PLANS.get(pid).catch(()=>null).then(r=>{const mine=t.look===pid;t.look=null;if(!mine||!tabs.includes(t))return;const live=t===curTab?S:t.S;if(live.pid!==pid||twinOf(t))return;const put=()=>{if(t.lookMiss||planWork(live))PLANS.put(live)};if(!r){put();return}
    if(r.rev&&r.rev===y.rev){/* the tab's copy may have had no room for the picture */if(live.underlay&&!live.underlay.src)planPicture(t,live,r);if(t.lookMiss)PLANS.put(live);return}
    let kept=null,was=null;try{kept=Object.assign(blankPlan(),migratePlan(JSON.parse(r.data),true).plan)}catch(e){}if(!kept){put();return}try{const q=JSON.parse(txt);delete q._sync;was=Object.assign(blankPlan(),migratePlan(q,true).plan)}catch(e){was=live}
    planPicture(t,live,r,kept);if(keptSame(kept,was)){if(t.lookMiss)PLANS.put(live);return}
    if(y.at&&!(r.updated>y.at)){put();return}
    if(y.at&&!t.lookMiss&&keptSame(live,was)){planSwap(t,kept);LATER.push(kept.name||'Untitled plan');clearTimeout(LATER.t);/* after the autosave of the plan just put there has said what it has to say */LATER.t=setTimeout(()=>{const L=LATER.splice(0);toastSoon(`The last work on ${L.map(n=>`"${n}"`).slice(0,3).join(', ')}${L.length>3?` and ${L.length-3} more`:''} did not fit in this browser's tab storage. My plans had it, so that is what you see. Undo shows the older copy`)},1500);return}
    /* a site and its blocks stay together, so none of them can become a copy by itself: the tab goes on, and what My plans had is kept in the plan as a snapshot */if(live.blocks||live.part){const d=Object.assign({},kept);delete d.snaps;delete d._sync;if(d.underlay&&d.underlay.src)d.underlay=Object.assign({},d.underlay,{src:null,imgKept:true});const sn={id:uid(),name:'From My plans, '+fmtWhen(r.updated),time:r.updated,kb:Math.round(r.data.length/1024),data:clone(d)};live.snaps=(Array.isArray(live.snaps)?live.snaps:[]).concat([sn]);if(t===curTab)autosave();else saveTabData(t,t.S);toast(`My plans had another version of "${live.name}". It is kept under Snapshots`);return}
    t.twin=pid;t.twinWith=null;if(t.lookMiss||!keptSame(live,was)){twinEdited(t);if(t===curTab)autosave();else saveTabData(t,t.S);return}if(t===curTab)autosave();else saveTabData(t,t.S);
    if(t===curTab)toast(`My plans has another version of "${live.name}". It stays there: change this one and it becomes a plan of its own`)})}
/* the picture under the plan, from My plans, when it is the same drawing and the tab's copy was stored without it */
function planPicture(t,live,r,kept){try{const u=live.underlay;if(!u||u.src)return;const k=(kept||JSON.parse(r.data)).underlay;if(!k||!k.src||k.uid&&u.uid&&k.uid!==u.uid)return;u.src=k.src;if(u.uid)underCache[u.uid]=k.src;if(t===curTab){syncUnder();render()}}catch(e){console.error(e)}}
/* another version of the plan takes the place of the one in the tab, as a step that Undo takes back */
function planSwap(t,q){ensureBld(q);const into=p=>{const act=p.bld&&p.bld.active;Object.keys(p).forEach(k=>{delete p[k]});Object.assign(p,q);if(p.bld.levels.some(l=>l.id===act))p.bld.active=act;syncFloorIn(p)};if(q.underlay&&q.underlay.src){q.underlay.uid=q.underlay.uid||uid();underCache[q.underlay.uid]=q.underlay.src}
  if(t===curTab){leaveRoof();histPush(t,snapState());into(S);blkLink();$('#pname').value=S.name;restoreState(snapState());renderInspector();updateHint()}else{histPush(t,withPlan(t,()=>snapState()));into(t.S);blkLink();saveTabData(t,t.S);renderTabs()}}
/* the first edit of a copy (called for every edit, so the quick way out comes first) */
function twinEdited(tab){const t=tab||curTab;if(!t||!t.twin)return;const plan=t===curTab?S:t.S;if(!twinOf(t)){t.twin=null;return}const was=t.twin,o=t.twinWith;
  /* an edit made before My plans has answered: the answer takes milliseconds, and until then nothing is written to My plans */if(t.twinWait)return;
  plan.pid=twinPid(was,t);t.twin=null;t.twinWith=null;t.ownOf=was;t.own=plan.pid;if(TUT&&TUT.pid===was&&TUT.on)TUT.pid=plan.pid;
  /* both tabs opened from one file on disk: Save here would write over the other's file, so this copy asks for a file of its own */
  const ofh=o&&tabs.includes(o)&&o.fileHandle;if(t===curTab&&ofh&&fileHandle&&ofh.name===fileHandle.name){fileHandle=null;AS.fileNote='a separate copy, not saved to a file'}
  toast(`This copy of "${plan.name}" is now a plan of its own in My plans`)}
/* asked before a tab's plan is written to My plans: true while it is a copy that has not been edited. A rejected AI preview, or anything else that puts back
   the plan as it was before the copy got its own id, brings the old id back with it: the copy's own is put on again */
function twinHolds(plan,t){if(!t)return false;if(t.ownOf&&plan.pid===t.ownOf)plan.pid=t.own;/* the page has just opened, and My plans has not said yet whether its copy is the later one */if(t.look&&t.look===plan.pid){t.lookMiss=true;return true}return !!(t.twin&&t.twin===plan.pid)}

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
