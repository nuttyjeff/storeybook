/* ================= which copy of a plan is the later one =================
   A plan is stored twice: in its tab (localStorage) and in My plans (IndexedDB). The two are written apart, and either can be missing the last work: the tab's when browser storage was
   full, My plans' when the page closed too soon. No clock decides between them: a time says when a copy was saved, not how old the work in it is, and the clock itself is put right now
   and then (independent review, 25 Dec 2026). Each stored copy has a mark instead, and says which one it grew from:
     the tab      _sync {rev, par: the tab's copy before it, my: the last one this window knows to be in My plans, ver, twin: 1 a copy only looked at, 2 one that differs and is nowhere else}
     My plans     rev, base: the tab's copy it grew from (its own rev when that was stored too), ver
     a plan file  _ver: the marks it had each time it was saved to a file
   A copy that is as it was keeps its mark, so a window only looked at, or a page left early, never passes for later work. On a tab in memory: t.mod changed since stored, t.rev the
   last mark given, t.owes My plans has not been given it, t.sync as stored */
const twinMark=t=>twinOf(t)?t.twinKeep?2:1:0;
const verTake=(t,y)=>{t.sync=y;t.rev=y.rev||null;t.twinKeep=y.twin===2;t.ver=Array.isArray(y.ver)?y.ver:null};
const verMark=(t,plan,rev,par)=>{const m={rev,par,at:Date.now()},my=PLANS.has(plan.pid),tw=twinMark(t);if(my)m.my=my;if(t.ver&&t.ver.length)m.ver=t.ver;if(tw)m.twin=tw;return m};
/* is the plan as its tab's stored copy has it: 2 to the letter, 1 the same work written otherwise (another view, a new way of writing it), 0 no */
function verStill(t,plan,key,body){const base=SYNC_BASE[key],was=SYNC_REV[key];if(!base||!was||t.rev!==was||store.get(key)!==base)return 0;const i=base.lastIndexOf(',"_sync":');if(i<0||((t.sync||{}).twin||0)!==twinMark(t))return 0;
  if(body.length===i+1&&base.startsWith(body.slice(0,-1)))return t.verNew?1:2;if(t.mod)return 0;
  try{const p=JSON.parse(base);delete p._sync;const q=Object.assign(blankPlan(),migratePlan(p,true).plan);return q.pid===plan.pid&&keptSame(q,plan)?1:0}catch(e){return 0}}
/* a plan into My plans, with its marks */
function planPut(t,plan,rev){t.owes=false;PLANS.put(plan,{rev,base:SYNC_REV['osk-tab-'+t.id]||null,ver:t.ver||undefined})}
/* My plans has not got it, or not under this id: both copies are written */
function planBoth(t){t.owes=true;if(t===curTab)autosave();else saveTabData(t,t.S)}
/* the copy in My plans (r) beside the tab's (y): the same one, My plans' the later (mine), the tab's the later (tab), or neither grew from the other as far as they say (apart) */
function verOf(r,y){return!y.rev?'apart':r.rev&&r.rev===y.rev?'same':r.base&&r.base===y.rev?'mine':r.rev&&(r.rev===y.my||r.rev===y.par)?'tab':'apart'}
/* a plan of My plans. A read that fails is not "not there": it is tried again for as long as on() says, and nothing is written over the plan until it has worked */
function planRead(pid,on){return new Promise(res=>{let n=0;const go=()=>{if(!on())return res(null);PLANS.get(pid).then(r=>res(r||null),()=>setTimeout(go,[300,1000,3000,10000][n++]||30000))};go()})}
/* the file a plan is saved to says which versions the plan went through, so that a later one from another computer is known from an old copy */
const VER_MAX=20;
function verFile(text){const t=curTab;clearTimeout(asT);AS.state=saveTabData(t,AI.pending?AI.pending.pre.S:S)||'fail';AS.at=Date.now();const s=text();if(!t.rev)return s;t.ver=(t.ver||[]).filter(v=>v!==t.rev).concat(t.rev).slice(-VER_MAX);t.verNew=true;autosave();return s.slice(0,-1)+',"_ver":'+JSON.stringify(t.ver)+'}'}
function verRead(o){if(!o||typeof o!=='object')return null;const v=o._ver;delete o._ver;return Array.isArray(v)?v.filter(x=>typeof x==='string'&&x.length<40).slice(-VER_MAX):null}
/* ---- when the page opens ---- nothing goes to My plans for this plan until the two are compared (t.look). The later one goes on; the other is one Undo away. Where neither grew from
   the other, or work has begun before the answer, the tab is a copy: it becomes a plan of its own at its next change or when it is closed, and My plans keeps what it has */
const LATER=[];
function laterSay(name){LATER.push(name||'Untitled plan');clearTimeout(LATER.t);/* after the autosave of the plan just put there has said what it has to say */LATER.t=setTimeout(()=>{const L=LATER.splice(0);toastSoon(`The last work on ${L.map(n=>`"${n}"`).slice(0,3).join(', ')}${L.length>3?` and ${L.length-3} more`:''} did not fit in this browser's tab storage. My plans had it, so that is what you see. Undo shows the older copy`)},1500)}
/* said when the plan is on screen: at once, or when its tab is opened */
function twinTell(t){if(!t.twinSay||t!==curTab)return;t.twinSay=false;if(twinOf(t))toastSoon(`My plans has another version of "${S.name}". It stays there: change this one and it becomes a plan of its own`)}
function planLater(t){const p=t===curTab?S:t.S,pid=p.pid;if(!pid||!PLANS.ok())return;if(twinOf(t)){if(!t.twinWait)forkBack(t);return}const y=t.sync||{},txt=store.get('osk-tab-'+t.id);t.look=pid;t.lookMiss=false;
  planRead(pid,()=>t.look===pid&&tabs.includes(t)).then(r=>{const mine=t.look===pid;if(mine)t.look=null;if(!mine||!tabs.includes(t))return;const live=t===curTab?S:t.S;if(live.pid!==pid||twinOf(t))return;let now=t.lookMiss||t.mod;
    if(!r){if(now||planWork(live))planBoth(t);return}const v=verOf(r,y),owed=()=>{PLANS.know(pid,r.rev);if(now)planBoth(t)};
    if(v==='same'){/* the tab's copy may have had no room for the picture */if(live.underlay&&!live.underlay.src)planPicture(t,live,r);owed();return}
    let kept=null,was=null;try{kept=Object.assign(blankPlan(),migratePlan(JSON.parse(r.data),true).plan)}catch(e){}if(!kept){planBoth(t);return}try{const q=JSON.parse(txt);delete q._sync;was=Object.assign(blankPlan(),migratePlan(q,true).plan)}catch(e){was=live}
    planPicture(t,live,r,kept);if(keptSame(kept,was)){owed();return}now=now&&!keptSame(live,was);
    if(v==='tab'){PLANS.know(pid,r.rev);planBoth(t);return}
    if(v==='mine'&&!now){PLANS.know(pid,r.rev);t.ver=r.ver||t.ver;planSwap(t,kept);laterSay(kept.name);return}
    t.twin=pid;t.twinWith=null;t.twinKeep=true;t.twinSay=!now;if(now)t.lookEdit=true;forkBack(t)})}
/* a copy whose last change went to My plans under an id of its own while the tab's stored copy had no room for it goes on from there. If another plan has that id, the next change takes a new one */
function forkBack(t){const pid=t.twin,y=t.sync||{},own=twinPid(pid,t);t.twinWait=true;planRead(own,()=>twinOf(t)&&tabs.includes(t)).then(r=>{t.twinWait=false;if(!twinOf(t)||!tabs.includes(t))return;
  if(r){let kept=null;if(r.base&&r.base===y.rev&&!t.lookEdit)try{kept=Object.assign(blankPlan(),migratePlan(JSON.parse(r.data),true).plan)}catch(e){}
    if(kept){t.twin=null;t.twinKeep=t.twinSay=false;t.ownOf=pid;t.own=own;PLANS.know(own,r.rev);t.ver=r.ver||t.ver;planSwap(t,kept);laterSay(kept.name);return}t.fork=own+'-'+uid()}
  if(t.lookEdit){t.lookEdit=false;twinEdited(t);planBoth(t);return}twinTell(t);if(t===curTab)autosave();else saveTabData(t,t.S)})}
/* a tab that My plans has not got the work of is being closed. What is there and nowhere else is stored under an id of its own; a file only looked at is not */
function closeKeep(t,live){const was=live.pid,K=Object.assign(clone(planKept(live)),{lookDisc:t===curTab?discNow():t.show});if(!planWork(K))return;const wait=t.look||t.twinWait,y=t.sync||{},now=t.lookMiss||t.lookEdit||t.mod;
  const own=()=>{K.pid=t.fork||twinPid(was,t);PLANS.put(K,{rev:uid()});PLANS.flush();toast(`"${K.name}" differs from the plan of that name in My plans. It is kept there too, as a plan of its own`)};
  if(!wait){if(t.twinKeep)own();return}if(t.twinWait&&!t.look&&!now&&!t.twinKeep)return;
  PLANS.get(was).then(r=>{const v=r&&verOf(r,y);if(r&&!now&&(v==='same'||v==='mine'))return;let kept=null;try{kept=r&&migratePlan(JSON.parse(r.data),true).plan}catch(e){}if(kept&&keptSame(kept,K))return;
    if(!r||v==='same'||v==='tab'){PLANS.put(K,{rev:uid()});PLANS.flush()}else own()}).catch(own)}
/* the picture under the plan, from My plans, when it is the same drawing and the tab's copy was stored without it */
function planPicture(t,live,r,kept){try{const u=live.underlay;if(!u||u.src)return;const k=(kept||JSON.parse(r.data)).underlay;if(!k||!k.src||k.uid&&u.uid&&k.uid!==u.uid)return;u.src=k.src;if(u.uid)underCache[u.uid]=k.src;if(t===curTab){syncUnder();render()}}catch(e){console.error(e)}}
/* another version of the plan takes the place of the one in the tab, as a step that Undo takes back */
function planSwap(t,q){delete q.lookDisc;ensureBld(q);const into=p=>{const act=p.bld&&p.bld.active;Object.keys(p).forEach(k=>{delete p[k]});Object.assign(p,q);if(p.bld.levels.some(l=>l.id===act))p.bld.active=act;syncFloorIn(p)};if(q.underlay&&q.underlay.src){q.underlay.uid=q.underlay.uid||uid();underCache[q.underlay.uid]=q.underlay.src}
  if(t===curTab){leaveRoof();pushPast(snapState());future=[];into(S);$('#pname').value=S.name;restoreState(snapState());renderInspector();updateHint()}else{const s=withPlan(t,()=>snapState());(t.past=t.past||[]).push(s);t.future=[];into(t.S);saveTabData(t,t.S);renderTabs()}}
