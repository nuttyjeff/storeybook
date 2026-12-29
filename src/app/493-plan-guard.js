/* ================= plan guard: the same plan in two tabs, and files too big to open safely =================
   My plans, window sync and the tutorial know a plan by its id (pid), and a plan file carries that id. So a file opened while the plan is open in another tab
   (or opened when My plans holds newer work than the file) gives two different layouts one id, and each one's save to My plans wrote over the other's.
   So such a file is a separate plan with an id of its own as soon as it is opened (twinCheck). Two tabs may still be found with one id when the page opens (left by an earlier version, or by a save
   that did not fit). The copy then keeps the id while it is only looked at. It is not written to My plans in that time, so the plan already there stays as it is. Its first
   edit gives it an id of its own: from then on it is a separate plan, with its own row in My plans. The new id is made from the tab's id, which every
   window shares, so two windows that edit the copy at the same moment give it the same one.
   A tab's mark is the id it was opened with: once the plan's id is another one the mark means nothing, so it needs no clearing. */
const twinOf=t=>!!(t&&t.twin&&t.twin===(t===curTab?S:t.S).pid);
const twinPid=(pid,t)=>(pid+'-'+t.id).slice(-64),twinKin=(a,b,t)=>[twinPid(b,t),b+'-f'].some(x=>String(a).startsWith(x));
/* the tab that holds the plan My plans keeps under this id */
const planTab=pid=>tabs.find(t=>!twinOf(t)&&(t===curTab?S:t.S).pid===pid);
/* a plan as compared: what the file format adds on saving, and which floor is on screen, are not differences a person made */
const planNorm=p=>{const q=Object.assign({},syncNorm(p));['saved','app','appVersion','v','rs'].forEach(k=>delete q[k]);/* Undo writes the empty parts (notes, pins) that a new plan leaves out */for(const k in q)if(q[k]===''||Array.isArray(q[k])&&!q[k].length)delete q[k];if(q.bld)delete q.bld.active;
  const srt=v=>Array.isArray(v)?v.map(srt):v&&typeof v==='object'?Object.keys(v).sort().reduce((o,k)=>{if(v[k]!=null)o[k]=srt(v[k]);return o},{}):v;return JSON.stringify(srt(q))};
function planSame(a,b){try{return planNorm(a)===planNorm(b)}catch(e){return false}}
/* the message that the file opened is still up: say this after it, in one message, so that neither is lost (nor the notes on what an older file was changed to) */
function openedAlso(m){const t=$('#toast'),was=!t.hidden&&/^Opened /.test(t.textContent);if(!was){toast(m);return}const h=t.innerHTML,notes=/<br>/.test(h);toast(t.innerText.trim().replace(/\s*\n\s*/g,' ').replace(/[.\s]+$/,'')+'. '+m);if(notes)t.innerHTML=h+'<br>'+esc(m)}
/* called when a plan has just been opened into the tab t: from a file, or (stored) from My plans. A file opened by hand never replaces a different version in My plans (5.1.2, 25 Dec 2026).
   It is the plan itself when My plans has no copy, the very same one, or one that is known to have grown from the other (493-plan-file.js); of those two the later one is shown. Without that
   proof it is a separate plan and says so, the same one each time the same file is opened. The date in a file tells nothing: it is the day it was saved, not how old the work in it is */
function twinCheck(t,stored,filed){t.twin=null;keepDone('twin'+t.id);t.ownOf=null;t.twinKeep=t.twinSay=t.twinWait=t.lookEdit=false;t.fork=t.look=null;t.sync={};t.mod=true;t.files=fileList(filed);const live=()=>t===curTab?S:t.S,plan=live(),pid=plan.pid;if(stored)return;
  /* a tab still waiting for My plans to answer (twinWait) holds the plan too: the same file opened twice in quick succession left two tabs with one id */const other=tabs.find(x=>x!==t&&(x.twinWait||!twinOf(x))&&(x===curTab?S:x.S).pid===pid);
  if(other){/* both tabs opened from one file on disk: Save here would write over the other's file, so this one asks for a file of its own */const h=other.fileHandle;if(h&&t===curTab&&fileHandle&&h.name===fileHandle.name){fileHandle=null;dirty=true;AS.fileNote='a separate copy, not saved to a file'}}
  const be=id=>{t.twin=null;t.twinWait=t.lookEdit=false;if(id!==pid){live().pid=id;t.ownOf=pid;t.own=id}},
    apart=()=>openedAlso(other?'This plan is open in another tab already: the file opened as a separate plan':'It opened as a separate plan: this browser already has another version of it, and that one is kept');
  if(!PLANS.ok()){if(other){be(twinPid(pid,t));planBoth(t);setTimeout(apart,60)}return}t.twin=pid;t.twinWait=true;const as=clone(plan);/* what this browser holds, the last second included */PLANS.flush();
  const look=(id,n)=>planRead(id,()=>twinOf(t)&&tabs.includes(t)).then(r=>{if(!twinOf(t)||!tabs.includes(t))return;const first=id===pid,H=fileHash(as),HO=fileHash(as,true),kept=r&&meetRead(r.data),K=kept&&fileHash(kept),
      /* the file as it was opened, though it may have been worked on since *//* another picture under it is another plan; one that is missing here is not */pic=!!kept&&picOther(as,kept)&&picOther(kept,as),same=!r||!!kept&&!pic&&(K===H||keptSame(kept,as)),mine=!!kept&&!same&&!pic&&fileKnown(r.files,as),newer=!!kept&&!same&&!mine&&!pic&&fileKnown(t.files,kept);
    if((first?other:planTab(id))||!(same||newer||mine&&!t.lookEdit)){if(n<5){look(fileId(pid,HO,n+1),n+1);return}id=meetId(pid,t);r=null}
    be(id);t.files=fileList(t.files,[H]);if(r)planKnown(t,id,r);
    if(r&&mine){planSwap(t,kept,r.updated);openedAlso(`My plans ${first?'':'has it as a separate plan, and '}had later work on it than this file, so that is what you see. Undo shows the file as it was`)}else if(id!==pid)apart();planBoth(t)});look(pid,0)}
/* two tabs with one id found at start. A tab's stored copy says when it is the copy (080). Where none says so (saved by an earlier version) the order of the tabs proves nothing: the
   plan is the one that is as My plans has it, and where neither is, both are copies and My plans keeps its own */
function twinScan(){/* a site is never such a copy (483-site-1-open.js) */siteTwins();const G=new Map();tabs.forEach(t=>{const pid=(t===curTab?S:t.S).pid;if(pid&&!twinOf(t)){if(!G.has(pid))G.set(pid,[]);G.get(pid).push(t)}});
  G.forEach((L,pid)=>{if(L.length<2)return;if(!PLANS.ok()){L.slice(1).forEach(t=>{t.twin=pid});return}L.forEach(t=>{t.twin=pid;t.twinWait=true});
    planRead(pid,()=>L.some(t=>tabs.includes(t))).then(r=>{L.forEach(t=>{t.twinWait=false});const P=t=>t===curTab?S:t.S,M=L.filter(t=>tabs.includes(t)&&twinOf(t));let kept=null;try{kept=r&&migratePlan(JSON.parse(r.data),true).plan}catch(e){}
      const own=r?M.find(t=>/^(same|mine)$/.test(verOf(r,t.sync||{})))||kept&&M.find(t=>keptSame(kept,P(t))):M[0];if(own){own.twin=null;/* compared first: until then a save does not go to My plans */planLater(own);if(own===curTab)autosave();else saveTabData(own,own.S)}
      /* one that differs is kept when its tab is closed */M.forEach(t=>{if(t===own)return;if((kept?!keptSame(kept,P(t)):own&&!keptSame(P(own),P(t))))t.twinKeep=true;if(t.mod)t.lookEdit=true;forkBack(t)});if(blkLink()){renderTabs();saveTabIndex()}})})}
/* the same work in two stored copies: the picture under the plan may be missing from one, and a plan stored before it had floors was given them later, with other ids */
function keptSame(a,b){const w=p=>{const q=Object.assign({},p);if(q.underlay){q.underlay=Object.assign({},q.underlay);delete q.underlay.uid}return q};a=w(a);b=w(b);if(!planWork(a)&&!planWork(b)&&a.name===b.name)return true;
  if(!a.bld!==!b.bld){const f=p=>{const q=clone(p);ensureBld(q);if(q.bld.levels.length===1)q.bld.levels[0].id='one';return q};a=f(a);b=f(b)}
  return planSame(a,b)&&(!!a.bld||JSON.stringify(a.objs||[])===JSON.stringify(b.objs||[]))}
/* the first edit of a copy (called for every edit, so the quick way out comes first) */
function twinEdited(tab){const t=tab||curTab;if(!t||!t.twin)return;keepDone('twin'+t.id);const plan=t===curTab?S:t.S;if(!twinOf(t)){t.twin=null;return}const was=t.twin;
  /* an edit made before My plans has answered: the answer takes milliseconds, and until then nothing is written to My plans */if(t.twinWait){t.lookEdit=true;return}
  plan.pid=t.fork||twinPid(was,t);t.fork=null;t.twinKeep=t.twinSay=false;t.twin=null;t.ownOf=was;t.own=plan.pid;if(TUT&&TUT.pid===was&&TUT.on)TUT.pid=plan.pid;
  toast(`This copy of "${plan.name}" is now a plan of its own in My plans`)}
/* asked before a tab's plan is written to My plans: true while it is a copy that has not been edited. A rejected AI preview, or anything else that puts back
   the plan as it was before the copy got its own id, brings the old id back with it: the copy's own is put on again */
function twinHolds(plan,t){if(!t)return false;if(t.ownOf&&plan.pid===t.ownOf)plan.pid=t.own;/* the page has just opened, and My plans has not said yet whether its copy is the later one */if(t.look&&t.look===plan.pid)return true;return !!(t.twin&&t.twin===plan.pid)}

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
const PLAN_LIM={computer:{ask:{floor:8000,all:100000},max:{floor:40000,all:300000}},phone:{ask:{floor:2000,all:60000}/* 40,000 until 27 Dec 2026: homes of 45,000 pieces in 31 storeys open on an emulated phone in a second and then work; it freezes at 90,000, and is asked about again before it is drawn */,max:{floor:7500,all:80000}}},PLAN_TEXT=250*1024*1024,PLAN_LEVELS=1000;
const planLim=()=>PLAN_LIM[PHONE()||TOUCH?'phone':'computer'];
/* n: the whole building; floor: the fullest floor with the furniture it shares with others; own: the fullest without it. Furniture that floors share is kept once (071-shared-fit.js) and drawn on the open floor only: it is not in n or own */
function planPieces(o){let n=0,top=0,own=0;/* a long outline weighs as its corners do: ten corners to a piece */
  const L=a=>{if(!Array.isArray(a))return 0;let c=0;for(const x of a)if(x&&Array.isArray(x.pts))c+=x.pts.length;return a.length+Math.floor(c/10)};
  const objs=L(o.objs)+L(o.extraObjs),b=o.bld,lv=b&&Array.isArray(b.levels)?b.levels:[];
  if(lv.length){const ty=L(b.typical);n=L(b.cores)+L(b.roofFit);for(const l of lv)if(l&&typeof l==='object'){const f0=L(l.fit)+(l.unique?L(l.base):ty),f=f0+(Array.isArray(l.fits)?l.fits.reduce((a,k)=>a+L((b.fits||{})[k]),0):0);n+=f0;if(f0>own)own=f0;if(f>top)top=f}}
  return{n:Math.max(n,objs),floor:Math.max(top,objs),own:lv.length?own:objs,levels:lv.length}}
/* true: go on. Throws with the reason, or returns false when the person says no. mine: the plan is already kept in this browser */
function planSizeOk(o,name,mine){const c=planPieces(o),l=planLim(),ph=l===PLAN_LIM.phone,f=v=>v.toLocaleString('en-SG'),over=(k,m)=>m>k.floor?[m,k.floor,' on one floor']:c.n>k.all?[c.n,k.all,'']:null;
  if(c.levels>PLAN_LEVELS&&!mine)throw new Error(`It has ${f(c.levels)} floors. StoreyBook opens plans of up to ${f(PLAN_LEVELS)}, so the file is probably damaged. Nothing was opened.`);
  const no=over(l.max,c.floor);if(no&&!mine)throw new Error(`It holds about ${f(no[0])} pieces${no[2]}, more than the ${f(no[1])} StoreyBook can open on a ${ph?'phone or tablet. Open it on a computer':'computer'}. Nothing was opened.`);
  /* the question at opening leaves furniture that floors share out: such a plan opens and works at once, and a very full floor is asked about just before it is drawn in 3D */const q=over(l.ask,c.own);return !q||confirm(`"${name||'This plan'}" holds about ${f(q[0])} pieces${q[2]}. Over ${f(q[1])}${q[2]}, ${ph?'a phone or tablet':'the page'} can stop answering for several seconds at a time, most of all in 3D.\n\nOpen it anyway?`)}
