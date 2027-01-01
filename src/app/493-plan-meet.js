/* ================= a plan on its way into My plans =================
   Two windows on one plan hear of each other through the tabs' storage. When that is full they do not, and the last one to write My plans took the other's work out without a word (independent
   review, 25 Dec 2026). So what is there is looked at in the same transaction that writes (PLANS, 670), and a version this one did not grow from is never written over: this window's becomes a
   plan of its own, and it is said. Nothing is guessed and nothing put together here: an extra plan is a nuisance, lost work is not acceptable. */
/* the mark of a row of My plans. One written by an earlier version, or brought in from a file, has none: then the time it was written, only to know it again */
const verTag=r=>r.rev||'d'+(r.updated||0);
const meetId=(pid,t)=>((t?twinPid(pid,t):String(pid).slice(0,50))+'-'+uid()).slice(-64);
/* tg: the version that is there; w: the record to be written. Is w that one, or later work on it? */
const planOurs=(tg,w)=>!w.rev||tg===w.rev||PLANS.has(w.pid)===tg||PLANS.made(tg)||verIn(w.base,tg);
const meetRead=d=>{try{return Object.assign(blankPlan(),migratePlan(JSON.parse(d),true).plan)}catch(e){return null}};
/* the second plan has a name of its own, or two rows of My plans look the same */
const verName=n=>{const m=/^(.*) \(version (\d+)\)$/.exec(n=n||'Untitled plan');return m?`${m[1]} (version ${+m[2]+1})`:n+' (version 2)'};
/* and so has the plan in a tab, in the steps Undo goes back to as well */
function verNamed(t,n){const P=t===curTab?S:t.S,a=JSON.stringify(P.name)+',"north":',b=JSON.stringify(n)+',"north":',w=keptPre(P),f=L=>(L||[]).map(s=>s.replace('"name":'+a,()=>'"name":'+b));P.name=n;if(w){w.pre.S.name=n;w.pre.str=f([w.pre.str])[0]}
  if(t===curTab){past=f(past);future=f(future);$('#pname').value=n;renderTabs()}else{t.past=f(t.past);t.future=f(t.future)}}
const metSay=(k,a,b,here)=>tellSoon(k,[a,b],L=>`${nameAll(L.map(x=>x[0]))} ${L.length>1?'were':'was'} changed in another window too. ${here} kept as ${nameAll(L.map(x=>x[1]))}; My plans keeps the other${L.length>1?'s':''} under the old name`);
/* My plans was found to hold r, which w did not grow from; nothing was written */
function planMet(w,r){const pid=w.pid,t=planTab(pid),kept=meetRead(r.data);if(kept&&keptSame(kept,meetRead(w.data))){PLANS.know(pid,verTag(r));planFine(w);return}
  if(!t){/* its tab has been closed */const q=JSON.parse(w.data);q.pid=meetId(pid,null);q.name=verName(w.name);return PLANS.save(q,{rev:uid()}).then(()=>metSay('shut',w.name,q.name,'The one whose tab was closed is a plan of its own,'))}
  /* where the tabs' storage works, the other window's change is on its way through it: once round */if(!t.met&&t.as!=='fail'){t.met=true;setTimeout(()=>{if(tabs.includes(t))planBoth(t)},1500);return}
  t.met=false;t.twin=pid;t.fork=meetId(pid,t);const nm=verName(w.name);twinEdited(t);verNamed(t,nm);/* at once: it is nowhere yet */saveTabData(t,t!==curTab?t.S:AI.pending?AI.pending.pre.S:S);PLANS.flush();metSay('met',w.name,nm,'What is in this window is now a plan of its own,')}
/* ---- the page is being left ---- no answer can be waited for, so the plan itself is not written over then. A tab stored whole has it all, and is compared at the next start. Of any other the work
   goes in beside the plan, under pid~window, and joins it when the plan is next opened, if it grew from what is there; if not, it becomes a plan of its own */
const WIN_ID=uid(),sideId=pid=>pid+'~'+WIN_ID;
const tabWhole=pid=>tabs.some(t=>{const k='osk-tab-'+t.id;return(t===curTab?S:t.S).pid===pid&&t.as==='full'&&!t.mod&&store.get(k)===SYNC_BASE[k]});
function planSides(st,r,L,say){let nm=r&&r.name;L.sort((a,b)=>a.updated-b.updated).forEach(s=>{const as=(pid,name=s.name)=>Object.assign({},s,{pid,name,data:JSON.stringify(Object.assign(JSON.parse(s.data),{pid,name}))}),pid=s.pid.slice(0,s.pid.lastIndexOf('~'));
  if(!r||verIn(s.base,verTag(r)))st.put(r=picKeep(as(pid),r));else if(verTag(r)!==s.rev&&!verIn(r.base,s.rev)&&!keptSame(meetRead(r.data),meetRead(as(pid).data))){st.put(picKeep(as(meetId(pid,null),nm=verName(nm)),r));say.push([s.name,nm])}else{/* in it already, but for the picture, maybe */const q=picKeep(r,s);if(q!==r)st.put(r=q)}st.delete(s.pid)})}
/* a tab that another window has closed since this one last looked */
const goneTab=t=>{const k='osk-tab-'+t.id;return SYNC_BASE[k]!=null&&store.get(k)==null};
/* ---- a write that failed, or was not answered ---- while the tab's own copy is good nothing is lost, and the next save tries again. Where that has no room either, the plan is in this window only */
function planFail(pid,e){console.warn('plan store',e);const t=planTab(pid);if(!t)return;t.owes=true;if(t.as!=='full'&&t.as!=='lite')keepSay('only'+t.id,`"${(t===curTab?S:t.S).name}" is in this window only: this browser has not stored it. Save it to a file before you close it`,()=>t===curTab?S:t.S)}
function planFine(w){const t=planTab(w.pid);if(!t)return;t.met=false;if(t.rev!==w.rev)return;/* the plan has gone into a file while this was being written: that it was in it is still owed */if(String(t.files||[])!==String(w.files||[]))return;t.owes=false;keepDone('only'+t.id)}
/* no answer in ms is a failure as well; late: the answer, if it comes after all */
const inTime=(p,ms)=>new Promise((res,rej)=>{const t=setTimeout(()=>rej(Object.assign(new Error('My plans did not answer'),{late:p})),ms);p.then(v=>{clearTimeout(t);res(v)},e=>{clearTimeout(t);rej(e)})});
/* ---- a tab is being closed ---- that its plan was kept is said only when My plans has said so; if it did not, that is said, and a file is offered */
const closeTold=(K,p,msg)=>p.then(()=>{if(msg)toast(msg)},x=>{const id='shut'+uid();keepSay(id,`The tab of "${K.name||'Untitled plan'}" is closed, but My plans has not kept its last changes. Save it to a file, or they are lost`,()=>K);/* it was slow, not lost */if(x&&x.late)x.late.then(()=>{keepDone(id);if(msg)toast(msg)},()=>{})});
/* ---- My plans cannot be read ---- said when it has not answered for five seconds: three more tries have failed by then */
const READS=new Set();
function readTold(on){const id={},t=setTimeout(()=>{if(!on())return;READS.add(id);keepSay('read','My plans cannot be read at the moment. Your work is kept with this tab only: save it to a file to be safe',()=>S)},5000);return()=>{clearTimeout(t);if(READS.delete(id)&&!READS.size)keepDone('read')}}
