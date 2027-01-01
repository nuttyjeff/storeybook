/* ================= which copy of a plan is the later one =================
   A plan is stored twice: in its tab (localStorage) and in My plans (IndexedDB). The two are written apart, and either can be missing the last work: the tab's when browser storage was
   full, My plans' when the page closed too soon. No clock decides between them: a time says when a copy was saved, not how old the work in it is, and the clock itself is put right now
   and then (independent review, 25 Dec 2026). Each stored copy has a mark instead, and says which one it grew from:
     the tab      _sync {rev, par: the tab's copy before it, anc: the last ones before it, my: the last one this window knows to be in My plans, twin: 1 a copy only looked at, 2 one that differs and is nowhere else}
     My plans     rev, base: the tab's copies it grew from, the last VER_N of them (after a crash the browser may give back a tab as it was some saves before)
   A plan file opened by hand: 493-plan-file.js and twinCheck (493-plan-guard.js).
   A copy that is as it was keeps its mark, so a window only looked at, or a page left early, never passes for later work. On a tab in memory: t.mod changed since stored, t.rev the
   last mark given, t.owes My plans has not been given it, t.sync as stored */
const VER_N=20,/* 1 only when it is known that nothing is lost with it: not while My plans has not answered, nor when it has been worked on */twinMark=t=>!twinOf(t)?0:t.twinKeep||t.lookEdit||t.twinWait&&(t.mod||(t.sync||{}).twin!==1)?2:1;
const verTake=(t,y)=>{t.sync=y;t.files=fileList(y.files);t.rev=y.rev||null;t.twinKeep=y.twin===2;t.anc=Array.isArray(y.anc)?y.anc:y.par?[y.par]:[]};
const verMark=(t,plan,rev,par)=>{const m={rev,par,at:Date.now()},my=PLANS.has(plan.pid),tw=twinMark(t);if(t.anc&&t.anc.length)m.anc=t.anc;if(my)m.my=my;if(tw)m.twin=tw;if(t.files&&t.files.length)m.files=t.files;return m};
/* is the plan as its tab's stored copy has it: 2 to the letter, 1 the same work written otherwise (another view, a new way of writing it), 0 no */
function verStill(t,plan,key,body){const base=SYNC_BASE[key],was=SYNC_REV[key];if(!base||!was||t.rev!==was||store.get(key)!==base)return 0;const i=base.lastIndexOf(',"_sync":');if(i<0||((t.sync||{}).twin||0)!==twinMark(t))return 0;
  if(body.length===i+1&&base.startsWith(body.slice(0,-1)))return 2;if(t.mod)return 0;
  try{const p=JSON.parse(base);delete p._sync;const q=Object.assign(blankPlan(),migratePlan(p,true).plan);return q.pid===plan.pid&&keptSame(q,plan)?1:0}catch(e){return 0}}
/* a plan into My plans, with its marks */
const planMark=(t,plan,rev)=>({rev,files:t.files||[],base:(t.anc||[]).concat([SYNC_REV['osk-tab-'+t.id],PLANS.has(plan.pid)].filter(v=>v&&v!==rev)).slice(-VER_N)});
/* a new plan nobody has drawn in, named or saved is not yet one of My plans: every file opened beside other work left an "Untitled plan" with nothing in it there (26 Dec 2026). One that has been
   there, and was emptied, is written as any other. Nothing in it means as a blank one in every part (review, 26 Dec 2026: a programme, a brief, a snapshot, scenes, costs or a map alone were
   not kept, and closing the tab lost them); the wall thickness follows the setting and is no work */
const planBlank=p=>{const f=q=>{q=clone(q);delete q.name;delete q.wallT;return planForm(q)};try{return f(p)===f(blankPlan())}catch(e){return false}};
const planNew=(t,plan)=>t.inPlans!==plan.pid&&!PLANS.has(plan.pid)&&!(t.sync||{}).my&&/^Untitled plan( \d+)?$/.test(plan.name||'Untitled plan')&&!planWork(plan)&&planBlank(plan);
function planPut(t,plan,rev,text){t.inPlans=plan.pid;/* owed until it is there (planFine) */t.owes=true;PLANS.put(plan,planMark(t,plan,rev),text)}
/* My plans has not got it, or not under this id: both copies are written */
function planBoth(t){t.owes=true;if(t===curTab)autosave();else saveTabData(t,t.S)}
/* the copy in My plans (r) beside the tab's (y): the same one, My plans' the later (mine), the tab's the later (tab), or neither grew from the other as far as they say (apart) */
const verIn=(L,v)=>!!v&&Array.isArray(L)&&L.includes(v);
function verOf(r,y){return!y.rev?'apart':r.rev&&r.rev===y.rev?'same':verIn(r.base,y.rev)?'mine':r.rev&&(r.rev===y.my||r.rev===y.par||verIn(y.anc,r.rev))?'tab':'apart'}
/* a plan of My plans. A read that fails is not "not there": it is tried again for as long as on() says, and nothing is written over the plan until it has worked */
function planRead(pid,on){return new Promise(ans=>{let n=0;const told=readTold(on),res=r=>{told();ans(r)},go=()=>{if(!on())return res(null);PLANS.join(pid).then(r=>res(r||null),()=>setTimeout(go,[300,1000,3000,10000][n++]||30000))};go()})}
/* ---- when the page opens ---- nothing goes to My plans for this plan until the two are compared (t.look). The later one goes on; the other is one Undo away. Where neither grew from
   the other, or work has begun before the answer, the tab is a copy: it becomes a plan of its own at its next change or when it is closed, and My plans keeps what it has */
/* messages of one kind that come together are one message, which names the plans; after the autosave of a plan just put there has said what it has to say */
const TELL={};function tellSoon(k,x,say){const L=TELL[k]||(TELL[k]=[]);L.push(x);clearTimeout(L.t);L.t=setTimeout(()=>toastSoon(say(L.splice(0))),1500)}
const nameAll=L=>L.map(n=>`"${n||'Untitled plan'}"`).slice(0,3).join(', ')+(L.length>3?` and ${L.length-3} more`:'');
function laterSay(name){tellSoon('later',name,L=>`My plans had later work on ${nameAll(L)} than ${L.length>1?'their tabs':'its tab'}, so that is what you see. Undo shows the older copy; this one stays under Snapshots`)}
/* a tab that differs from My plans, and nobody can say which is the later: a line that stays, at each start for as long as it is so, with the other version a press away */
function twinTell(t){if(!t.twinSay||t!==curTab)return;t.twinSay=false;const pid=t.twin;if(!twinOf(t))return;PLANS.get(pid).then(r=>{const k=r&&meetRead(r.data);if(!k||t.twin!==pid||!twinOf(t)||!tabs.includes(t))return;const live=t===curTab?S:t.S;if(keptSame(k,live))return;
  keepSay('twin'+t.id,`My plans has another version of "${live.name}", and it may have later work. Both are kept. If you change this one, it becomes a plan of its own`,null,['Open the other version',()=>openStoredPlan(pid)])}).catch(e=>console.warn('plan store',e))}
function planLater(t){const p=t===curTab?S:t.S,pid=p.pid;if(!pid||!PLANS.ok())return;if(twinOf(t)){if(!t.twinWait)forkBack(t);return}const y=t.sync||{},txt=store.get('osk-tab-'+t.id);t.look=pid;t.lookMiss=false;
  planRead(pid,()=>t.look===pid&&tabs.includes(t)).then(r=>{const mine=t.look===pid;if(mine)t.look=null;if(!mine||!tabs.includes(t))return;const live=t===curTab?S:t.S;if(live.pid!==pid||twinOf(t))return;let now=t.lookMiss||t.mod;
    if(!r){if(now||planWork(live))planBoth(t);return}const v=verOf(r,y),owed=()=>{planKnown(t,pid,r);if(now)planBoth(t)};
    if(v==='same'){/* the tab's copy may have had no room for the picture */if(live.underlay&&!live.underlay.src)planPicture(t,live,r);owed();return}
    let kept=null,was=null;try{kept=Object.assign(blankPlan(),migratePlan(JSON.parse(r.data),true).plan)}catch(e){}if(!kept){PLANS.know(pid,verTag(r));planBoth(t);return}try{const q=JSON.parse(txt);delete q._sync;was=Object.assign(blankPlan(),migratePlan(q,true).plan)}catch(e){was=live}
    planPicture(t,live,r,kept);if(keptSame(kept,was)){owed();return}now=now&&!keptSame(live,was);
    if(v==='tab'){planKnown(t,pid,r);planBoth(t);return}
    if(v==='mine'&&!now){planKnown(t,pid,r);planSwap(t,kept,r.updated);laterSay(kept.name);return}
    /* a site and its blocks stay together, so none of them can become a copy by itself: the tab goes on, and what My plans had is kept in the plan as a snapshot */if(live.blocks||live.part){const k=Object.assign({},kept,{snaps:live.snaps});laterSnap(k,r.updated);live.snaps=k.snaps;planKnown(t,pid,r);planBoth(t);toast(`My plans had another version of "${live.name}". It is kept under Snapshots`);return}
    t.twin=pid;t.twinKeep=true;if(now)t.lookEdit=true;forkBack(t)})}
/* a copy whose last change went to My plans under an id of its own while the tab's stored copy had no room for it goes on from there. If another plan has that id, the next change takes a new one */
function forkBack(t){const pid=t.twin,y=t.sync||{},own=twinPid(pid,t);t.twinWait=true;planRead(own,()=>twinOf(t)&&tabs.includes(t)).then(r=>{t.twinWait=false;if(!twinOf(t)||!tabs.includes(t))return;
  if(r){let kept=null;if(verIn(r.base,y.rev)&&!t.lookEdit)try{kept=Object.assign(blankPlan(),migratePlan(JSON.parse(r.data),true).plan)}catch(e){}
    if(kept){t.twin=null;t.twinKeep=t.twinSay=false;t.ownOf=pid;t.own=own;planKnown(t,own,r);planSwap(t,kept,r.updated);laterSay(kept.name);return}t.fork=own+'-'+uid()}
  if(t.lookEdit){t.lookEdit=false;twinEdited(t);planBoth(t);return}t.twinSay=t.twinKeep;twinTell(t);if(t===curTab)autosave();else saveTabData(t,t.S)})}
/* a tab that My plans has not got the work of is being closed. What is there and nowhere else is stored under an id of its own; a file only looked at is not */
function closeKeep(t,live){const was=live.pid,K=Object.assign(clone(planKept(live)),{lookDisc:t===curTab?discNow():t.show});if(!planWork(K))return;const wait=t.look||t.twinWait,y=t.sync||{},now=t.lookMiss||t.lookEdit||t.mod;
  const own=()=>{K.pid=t.fork||twinPid(was,t);closeTold(K,PLANS.save(K,{rev:uid()}),`"${K.name}" differs from the plan of that name in My plans. It is kept there too, as a plan of its own`)};
  if(!wait){if(t.twinKeep)own();return}if(t.twinWait&&!t.look&&!now&&!t.twinKeep&&y.twin===1)return;
  inTime(PLANS.get(was),4000).then(r=>{const v=r&&verOf(r,y);if(r&&!now&&(v==='same'||v==='mine'))return;const kept=r&&meetRead(r.data);if(kept&&keptSame(kept,K))return;
    if(!r||v==='same'||v==='tab')closeTold(K,PLANS.save(K,{rev:uid(),files:fileList(r&&r.files,t.files),base:r?[verTag(r)]:[]}));else own()}).catch(own)}
/* the picture under the plan, from My plans, when it is the same drawing and the tab's copy was stored without it */
function planPicture(t,live,r,kept){try{const u=live.underlay;if(!u||u.src)return;const k=(kept||JSON.parse(r.data)).underlay;if(!k||!k.src||k.uid&&u.uid&&k.uid!==u.uid)return;u.src=k.src;if(u.uid)underCache[u.uid]=k.src;if(t===curTab){syncUnder();render()}}catch(e){console.error(e)}}
/* a drawing under the plan whose picture is not in this copy. A map's never is (296-map-ground.js) */
const picGone=p=>{const u=p&&p.underlay;return !!u&&!u.map&&!u.src};
/* ---- a copy without the picture never takes the place of one that has it ---- with a large drawing the tabs pass the plan on without its picture, and the next save of another window wrote that
   over My plans: the picture was gone for good (1 Jan 2027). w: a record to be written, r: one that is there. The picture of the same drawing goes along; one taken away or replaced does not */
function picKeep(w,r){if(!r||!w.data.includes('"underlay":{')||!w.data.includes('"src":null'))return w;try{const q=JSON.parse(w.data),u=q.underlay;if(!picGone(q))return w;const k=JSON.parse(r.data).underlay;if(!k||!k.src||k.uid!==u.uid)return w;u.src=k.src;const data=JSON.stringify(q);return Object.assign({},w,{data,size:data.length})}catch(e){console.warn('plan store',e);return w}}
/* a plan whose picture is not in this window: it is asked for in My plans, a few times, as the window that has it may still be writing it. If it is not there, that is said, once for a drawing in a tab.
   After that a change from another window is a reason to look one more time, once what that window writes has had time to land, and nothing is said. t.pic: it is being looked for, t.picNo: the drawing that was not found */
function picWant(t){if(t.pic||!PLANS.ok())return;t.pic=true;const live=()=>t===curTab?S:t.S,need=()=>tabs.includes(t)&&picGone(live()),again=t.picNo&&t.picNo===(live().underlay||{}).uid,ms=again?[]:[500,1000,2000,4000],go=()=>{if(!need()){t.pic=false;return}PLANS.join(live().pid).catch(()=>null).then(r=>{if(!need()){t.pic=false;return}const p=live(),u=p.underlay,w=keptPre(p);if(r){planPicture(t,p,r);if(w&&picGone(w.pre.S)&&u.src&&w.pre.S.underlay.uid===u.uid)w.pre.S.underlay.src=u.src}
  if(!picGone(p)){t.pic=false;t.picNo=null;if(t===curTab){renderUnderPanel();if(is3D)build3D()}return}if(ms.length){setTimeout(go,ms.shift());return}t.pic=false;if(t.picNo===u.uid)return;t.picNo=u.uid;toastSoon(`The picture of the drawing under "${p.name}" is not in this window, and My plans does not have it. Load the drawing again to see it here`)})};setTimeout(go,again?3000:0)}
/* the later copy also as a snapshot: whoever presses Undo to look at the older one and leaves has not lost it. The last three of these are kept */
function laterSnap(q,when){const d=clone(q);delete d.snaps;delete d._sync;if(d.underlay&&d.underlay.src)Object.assign(d.underlay,{src:null,imgKept:true});const L=Array.isArray(q.snaps)?q.snaps:[],mine=L.filter(s=>s.later);if(mine.some(s=>planSame(s.data,d)))return;
  const drop=mine.slice(0,-2);q.snaps=L.filter(s=>!drop.includes(s)).concat([{id:uid(),name:'From My plans, '+fmtWhen(when||Date.now()),time:when||Date.now(),kb:Math.round(JSON.stringify(d).length/1024),data:d,later:1}])}
/* another version of the plan takes the place of the one in the tab, as a step that Undo takes back */
function planSwap(t,q,when){delete q.lookDisc;ensureBld(q);laterSnap(q,when);const into=p=>{const act=p.bld&&p.bld.active;Object.keys(p).forEach(k=>{delete p[k]});Object.assign(p,q);if(p.bld.levels.some(l=>l.id===act))p.bld.active=act;syncFloorIn(p)};if(q.underlay&&q.underlay.src){q.underlay.uid=q.underlay.uid||uid();underCache[q.underlay.uid]=q.underlay.src}
  if(t===curTab){leaveRoof();histPush(t,snapState());into(S);blkLink();$('#pname').value=S.name;restoreState(snapState());renderInspector();updateHint()}else{histPush(t,withPlan(t,()=>snapState()));into(t.S);blkLink();saveTabData(t,t.S);renderTabs()}}
