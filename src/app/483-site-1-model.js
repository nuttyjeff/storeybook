/* ================= a site of several blocks, 1: the data and the one history =================
   The design is docs/proposals/blocks.md. A site is an ordinary plan that also holds S.blocks: the list of its blocks' designs. Each design is a whole plan of its own (a tab
   record with t.inSite, 680-plan-tabs.js) that carries S.part, the id of the site's plan. Where a block stands is an object on the site's ground, {t:'item', shape:'xblock',
   block:'<plan id>'}: two of them with one plan id are two copies of one design, as components are in SketchUp.
   A plan without S.blocks or S.part never comes past the first line of anything here. */
/* every number a site starts with or stops at. None is a rule of any code: "limit" is a limit of the app, "start" is a starting value a person can change (DECISIONS.md) */
const SITE_NUM={designs:20/* limit: different designs on one site */,placed:100/* limit: blocks placed on one site, copies counted */,box:[20000,12000]/* start: mm, the rectangle of a block with nothing drawn in it */,gap:SP_START.gap*1000/* start: mm between blocks set side by side; the figure the site plan already uses */};
const isBlk=o=>!!o&&o.t==='item'&&o.shape==='xblock';
const planOf=t=>t===curTab?S:t.S,sitePlan=p=>!!(p&&p.blocks),inASite=t=>!!t&&!!(t.inSite||sitePlan(planOf(t)));
const PID_OK=v=>typeof v==='string'&&/^[\w-]{1,64}$/.test(v)&&!(v in{});
const blkText=(v,n)=>typeof v==='string'?v.replace(/[\u0000-\u001f]/g,' ').slice(0,n):'';

/* ---- cleaning, on opening a file (060-migrations.js) ---- */
/* the box of a placed block. Null: it names no plan, so it is not a block */
function blkNorm(n){if(!PID_OK(n.block))return null;n.cat='Site';n.at=isPair(n.at)?[+n.at[0],+n.at[1]]:[0,0];const g=blkText(n.tag,40).trim();if(g)n.tag=g;else delete n.tag;/* where blocks may not stand is worked out from their outlines (blkCheck), not by the furniture check */n.nests=true;n.pts=null;return n}
/* the list of designs: undefined when there is none */
function blocksClean(b,objs,notes){if(!b||typeof b!=='object'||Array.isArray(b)||!b.defs||typeof b.defs!=='object'||Array.isArray(b.defs))return undefined;const out={v:1,defs:{},links:[]},K=Object.keys(b.defs).filter(PID_OK);
  if(K.length>SITE_NUM.designs&&notes)notes.push(`This site has ${K.length} designs. The first ${SITE_NUM.designs} were kept as blocks`);
  K.slice(0,SITE_NUM.designs).forEach((k,i)=>{const d=b.defs[k]&&typeof b.defs[k]==='object'?b.defs[k]:{},n={name:blkText(d.name,NAME_MAX)||'Block '+(i+1),no:/^\w{1,6}$/.test(d.no)?String(d.no):String(i+1),state:['box','done','stopped'].includes(d.state)?d.state:'done'};
    if(typeof d.use==='string'&&/^[\w -]{1,40}$/.test(d.use))n.use=d.use;if(typeof d.mark==='string'&&/^[\w.]{1,80}$/.test(d.mark))n.mark=d.mark;
    /* the record of a block's questions is not read yet, so it is not kept: what reads it brings its own cleaning */out.defs[k]=n});
  const ids=new Set(objs.filter(isBlk).map(o=>o.id)),L=(Array.isArray(b.links)?b.links:[]).filter(l=>l&&typeof l==='object'),ok=L.filter(l=>ids.has(l.a)&&ids.has(l.b)&&l.a!==l.b);
  if(ok.length<L.length&&notes)notes.push(`${L.length-ok.length} ${L.length-ok.length===1?'link':'links'} to a block that is not there ${L.length-ok.length===1?'was':'were'} left out`);
  out.links=ok.slice(0,SITE_NUM.placed).map(l=>({id:typeof l.id==='string'&&SAFE_ID.test(l.id)?l.id:uid(),a:l.a,b:l.b,level:/^\w{1,6}$/.test(l.level)?String(l.level):'L1',w:Math.max(1000,Math.min(30000,num(l.w,3000)))}));return out}
/* both keys of a plan being opened. A site cannot itself be a block, nor stand on itself. A placed block stands on the ground of a site and names a design of its list: one anywhere
   else (a floor, the roof, a component), one that names nothing (a damaged file, a plan that is no site) and any past the limit stand for nothing and are left out */
function siteClean(out,notes){const b=out.bld;if(out.blocks!==undefined){const q=blocksClean(out.blocks,(b&&b.cores||[]).concat(out.objs||[]),notes);if(q){if(typeof out.pid==='string')delete q.defs[out.pid];out.blocks=q}else delete out.blocks}
  const D=out.blocks?out.blocks.defs:{},kept=new Set(),no=new Set();let many=0,off=0;
  const ground=o=>{if(!isBlk(o)||kept.has(o.id))return true;const past=kept.size>=SITE_NUM.placed;if(!past&&Object.prototype.hasOwnProperty.call(D,o.block)){kept.add(o.id);return true}if(!no.has(o.id)){no.add(o.id);past?many++:off++}return false},floor=o=>!isBlk(o)||(no.has(o.id)||(no.add(o.id),off++),false),F=(L,f)=>Array.isArray(L)&&L.some(isBlk)?L.filter(f):L;
  if(b)b.cores=F(b.cores,ground);out.objs=F(out.objs,ground);
  if(b){['typical','roofFit'].forEach(k=>{b[k]=F(b[k],floor)});b.levels.forEach(l=>{l.fit=F(l.fit,floor);if(l.base)l.base=F(l.base,floor)})}
  if(out.comps)Object.keys(out.comps).forEach(k=>{out.comps[k].objs=F(out.comps[k].objs,floor)});
  if(no.size){if(out.blocks)out.blocks.links=out.blocks.links.filter(l=>kept.has(l.a)&&kept.has(l.b));if(many)notes.push(`This site has more than ${SITE_NUM.placed} blocks placed. The first ${SITE_NUM.placed} were kept`);if(off)notes.push(`${off} placed block${off===1?' belongs':'s belong'} to no design of this site and ${off===1?'was':'were'} left out`)}
  if(out.part!==undefined){const p=out.part;if(!out.blocks&&p&&typeof p==='object'&&PID_OK(p.site)&&p.site!==out.pid)out.part={site:p.site};else delete out.part}}

/* ---- which plans in memory belong to which site ----
   A plan is a block of a site while the site is open and lists it: t.inSite is the id of the site's plan, t.hostT its tab. It then has no tab of its own on show, and its steps of
   Undo stand in the site's one list. A plan the site does not list (a file whose list does not name it, a copy that got an id of its own, a site that is closed) is a tab like any
   other and takes its own steps with it. Nothing else hides a plan, with one exception, "loose": the person has just taken the block off its site (Undo of adding it, or a step such
   as Purge). One that was a tab of its own before it joined (t.wasOwn) is that again after Undo. A loose plan is kept in memory for the way back, off the strip and not saved, and is never the plan on screen. My plans keeps what it last held */
const hasOwn=(o,k)=>!!o&&Object.prototype.hasOwnProperty.call(o,k),idIs=(t,pid)=>planOf(t).pid===pid||!!t.ownOf&&t.ownOf===pid;
/* histTab: the tab whose steps are in past and future. blkHold: another plan stands in for the one on screen for a moment (470, 476), so nothing may be read from it here */
let histTab=null,blkHold=0,siteActs=0,stepActs=0;
const blkHeld=f=>function(){blkHold++;try{return f.apply(this,arguments)}finally{blkHold--}};
/* act: a step of the person's has just changed what the site lists, here or in another window */
function blkLink(act){act=act||siteActs>0;if(blkHold||!tabs.some(t=>t.inSite||planOf(t)&&planOf(t).blocks))return false;
  /* a rejected preview brings back the plan with the id from before the copy got its own (493) */tabs.forEach(t=>{const p=planOf(t);if(t.ownOf&&p.pid===t.ownOf)p.pid=t.own});
  const X=new Map(),put=(k,t)=>{if(k&&!X.has(k))X.set(k,t)},H=tabs.filter(t=>sitePlan(planOf(t)));H.forEach(t=>{if(!twinOf(t))put(planOf(t).pid,t)});H.forEach(t=>put(planOf(t).pid,t));H.forEach(t=>put(t.ownOf,t));
  const had=new Set(),out=[],into=[],gone=[];
  tabs.filter(t=>t.inSite).concat(tabs.filter(t=>!t.inSite)).forEach(t=>{const p=planOf(t),w=p.part&&!p.blocks&&!twinOf(t)&&X.get(p.part.site)||null;
    if(w&&hasOwn(planOf(w).blocks.defs,p.pid)&&!had.has(p.pid)){had.add(p.pid);t.loose=false;if(t.inSite&&t.hostT===w){t.inSite=planOf(w).pid;return}t.wasOwn=!t.inSite&&!!t.shown;if(t.inSite)out.push(t);into.push([t,w]);return}
    if(!t.inSite)return;const h=t.hostT,here=h&&tabs.includes(h);
    if((t.loose||stepActs||act&&!t.wasOwn)&&t!==curTab&&p.part&&!p.blocks&&(!here||idIs(h,p.part.site))){if(here){if(stepActs)t.wasOwn=false;t.loose=true;t.inSite=planOf(h).pid;return}/* the site is closed, and the steps that could bring it back with it */if(t.loose){gone.push(t);return}}out.push(t)});
  gone.forEach(blkDrop);
  if(out.length||into.length){if(histTab){histTab.past=past;histTab.future=future}
    out.forEach(t=>{const h=t.hostT,stay=!!h&&tabs.includes(h),was=t.loose;if(h){const a=histPart(h.past,t,stay),b=histPart(h.future,t,stay);t.past=(t.past||[]).concat(a.own);t.future=b.own.concat(t.future||[]);if(stay){h.past=a.rest;h.future=b.rest}}
      t.inSite=t.hostT=null;t.loose=false;t.left=stay&&planOf(t).pid?{h,p:blkBare(t)}:null;if(was)t.dirty=true;if(act&&stay&&t===curTab)setTimeout(()=>toast(`"${planOf(t).name}" was taken off its site. It is a plan of its own now, in this tab`),0)});
    into.forEach(([t,h])=>{const id=planOf(t).pid,st=L=>(L||[]).map(e=>histStamp(e,id));h.past=(h.past||[]).concat(st(t.past));h.future=st(t.future).concat(h.future||[]);t.past=[];t.future=[];t.shown=false;t.inSite=planOf(h).pid;t.hostT=h;t.left=null});
    if(histTab){histTab=tabHost(curTab);past=histTab.past||(histTab.past=[]);future=histTab.future||(histTab.future=[]);pastBytes=histBytes(past)}
    if(out.length)setTimeout(()=>{out.forEach(t=>{if(tabs.includes(t)&&t!==curTab)saveTabData(t,t.S)});saveTabIndex()},0)}
  return true}
/* a plan as it stood when it left its site, to see later whether it has been worked on since */
const blkBare=t=>withPlan(t,()=>{try{syncFloorOut(S)}catch(e){}return JSON.parse(snapState())});
/* what the browser keeps for a plan taken off its site goes too, unless another window has it as a tab of its own */
function blkForget(t){let ids=[];try{ids=JSON.parse(store.get('osk-tabs')||'{}').ids||[]}catch(e){}if(!ids.includes(t.id))store.del('osk-tab-'+t.id)}
window.addEventListener('pagehide',()=>{if(!store.off)tabs.forEach(t=>{if(t.loose)blkForget(t)})});
/* a plan that no step can bring back leaves memory. An answer of the assistant that waited for it ends, as when a tab is closed (680) */
function blkDrop(t){tabs.splice(tabs.indexOf(t),1);blkForget(t);if(AI.wait&&AI.wait.tab===t){const w=AI.wait;AI.wait=null;w.rej(new Error(AI_CLOSED))}}
/* a plan made by a run that worked on a copy (475, 481) comes back: its place among the plans is that of the plan it goes on, not the one of the copy */
function blkRunTake(R,same){R.pid=S.pid;['part','blocks'].forEach(k=>{if(same&&S[k])R[k]=S[k];else delete R[k]});if(!R.blocks&&R.bld)R.bld.cores=(R.bld.cores||[]).filter(o=>!isBlk(o));return R}
/* a snapshot brings back where the blocks stood; the list keeps every design it has now, so none is left without a place */
const siteSnap=p=>S.blocks?{v:1,defs:Object.assign({},p.blocks&&p.blocks.defs,S.blocks.defs),links:p.blocks?p.blocks.links:[]}:p.blocks;
/* a site's blocks: the plans, not the copies placed */
const blkTabs=h=>{const id=planOf(h).pid;return tabs.filter(t=>t.inSite===id)};
/* the plan with this id, in the site on screen */
const blkTab=(pid,h)=>{h=h||tabHost(curTab);return planOf(h).pid===pid?h:blkTabs(h).find(t=>planOf(t).pid===pid)||null};
/* plans no step of the history can bring back any more are let go */
function blkPrune(h){const L=blkTabs(h).filter(t=>t.loose&&t!==curTab);if(!L.length)return;const live=tabHost(curTab)===h,all=(live?past:h.past||[]).concat(live?future:h.future||[]),me=planOf(h).pid;
  L.forEach(t=>{const id=planOf(t).pid;if(all.some(e=>e.includes(id)))return;blkDrop(t)})}

/* ---- one history for the site ----
   The site's own tab holds the one list of steps, whichever of its plans is on screen (captureTab and applyTab read and write it there). A step is a text, as in any plan. In a
   site it also says whose it is ("pid", at its end), or it holds several plans: {"group":[{"pid","st"}],"label","pid"} */
const siteUndoPart=()=>S&&(S.blocks||S.part)?Object.assign({},S.blocks?{blocks:S.blocks}:null,S.part?{part:S.part}:null):null;
const histPid=e=>{const m=/,"pid":"([\w-]+)"(?:,"show":\{[^{}]*\})?(?:,"ai":1)?\}$/.exec(e.slice(-400));return m?m[1]:null};
const histRead=e=>{if(e.startsWith('{"group":')){const g=JSON.parse(e);return{list:g.group,label:g.label||'',group:true,at:g.at}}return{list:[{pid:histPid(e),st:e}],label:''}};
/* the same step with whose it is */
const histStamp=(e,pid)=>e.startsWith('{"group":')||histPid(e)?e:e.replace(/((?:,"show":\{[^{}]*\})?(?:,"ai":1)?)\}$/,(m,x)=>`,"pid":"${pid}"${x}}`);
const histSited=e=>!!e&&(e.startsWith('{"group":')||!!histPid(e));
/* the steps of the plan t in a list, and the others. A step made on several plans stays with the site while that is open; when it closes, each plan keeps its own part */
function histPart(L,t,stay){const own=[],rest=[];(L||[]).forEach(e=>{if(!e.startsWith('{"group":')){const k=histPid(e);(k&&idIs(t,k)?own:rest).push(e);return}if(stay){rest.push(e);return}const x=histRead(e).list.find(q=>q.pid&&idIs(t,q.pid));if(x)own.push(histStamp(x.st,x.pid))});return{own,rest}}
/* the plan a step was made in: one of this site, by its id or the one it had before it became a copy of its own; else any open plan. A step with no id is the site's own, from before it was one */
function stepTab(pid,h){if(!pid)return h;const F=[h].concat(blkTabs(h));return F.find(t=>planOf(t).pid===pid)||F.find(t=>t.ownOf===pid)||tabs.find(t=>!twinOf(t)&&planOf(t).pid===pid)||null}
const histBytes=L=>L.reduce((n,s)=>n+s.length,0);
const histLive=t=>tabHost(t)===tabHost(curTab);
/* a step of a plan that may not be the one on screen: a change from another window (690), a place set in Campus (470). step: the mark of a step made on several plans at once */
function histPush(t,e,step){if(inASite(t))underKeep(planOf(t));const h=tabHost(t),live=histLive(t),L=live?past:h.past||(h.past=[]);
  if(step&&h.step===step&&L.length&&L[L.length-1]===h.stepAt){const g=histRead(h.stepAt);if(!g.list.some(x=>x.pid===planOf(t).pid))g.list.push({pid:planOf(t).pid,st:e});const n=JSON.stringify({group:g.list,label:g.label,at:g.at,pid:g.list[0].pid});L[L.length-1]=n;h.stepAt=n;if(live)pastBytes=histBytes(past);return}
  if(live&&t===curTab){pushPast(e);future=[]}else if(live){histAdd(e);future=[]}else{L.push(e);h.future=[]}h.step=step||null;h.stepAt=step?e:null}
/* the picture under a plan is not in a step, only its name: kept here for the way back (080) */
function underKeep(p){const u=p&&p.underlay;if(u&&u.src){u.uid=u.uid||uid();underCache[u.uid]=u.src}}
/* the steps to go back to when a preview of the plan t is kept or undone: those from before it, and what other plans of the site have done or undone since */
const histOwn=(e,t)=>{const L=histRead(e).list,h=tabHost(t);return L.every(x=>x.pid?idIs(t,x.pid):t===h)},histCur=t=>histLive(t)?[past,future]:[tabHost(t).past||[],tabHost(t).future||[]];
function histKeep(pre,t){t=t||curTab;const id=planOf(t).pid;if(!inASite(t)&&!planOf(t).part)return pre.past;const now=histCur(t)[0],P0=t===tabHost(t)?pre.past:pre.past.map(e=>now.includes(e)?e:histStamp(e,id));if(!inASite(t))return P0.filter(e=>histOwn(e,t));
  return P0.filter(e=>histOwn(e,t)||now.includes(e)).concat(now.filter(e=>!histOwn(e,t)&&!P0.includes(e)))}
/* and what Redo has: as before the preview, unless another plan of the site has moved on since. after: the preview itself, for Redo */
function histNext(pre,t,after){t=t||curTab;if(!inASite(t)&&!planOf(t).part)return after?[after]:pre.future;const[now,f]=histCur(t),moved=now.some(e=>!histOwn(e,t)&&!pre.past.includes(e))||pre.past.some(e=>!histOwn(e,t)&&!now.includes(e))||f.some(e=>!histOwn(e,t)&&!pre.future.includes(e)),L=(moved?f:pre.future).filter(e=>inASite(t)||histOwn(e,t));return after?(moved?L:[]).concat([after]):L}
/* a plan that is not on screen, put back to a step: what restoreState does, with nothing drawn */
function blkPut(t,st){if(t===curTab)return restoreState(st);const o=JSON.parse(st),p=t.S;['objs','locked','name','bld'].forEach(k=>{if(o[k]!=null)p[k]=o[k]});p.locked=!!o.locked;p.north=num(o.north,0);p.notes=o.notes||'';p.pins=o.pins||[];
  ['style','section','fire','cost','brief','prog','site','axes','sheets','elec','design','blocks','part'].forEach(k=>{if(o[k])p[k]=o[k];else delete p[k]});['guides','scenes'].forEach(k=>{if(Array.isArray(o[k])&&o[k].length)p[k]=o[k];else delete p[k]});
  /* the agreed brief (485): a step from before it was kept says nothing of it */if(o.agreed)p.agreed=o.agreed;else if(o.agreed===null)delete p.agreed;if(o.comps&&Object.keys(o.comps).length)p.comps=o.comps;else delete p.comps;if(o.svz===1)p.svz=1;else delete p.svz;if(wallTOk(o.wallT))p.wallT=o.wallT;withPlan(t,()=>rvRestore(o.rv));
  p.underlay=o.u?Object.assign({},o.u,{src:underCache[o.u.uid]||p.underlay&&p.underlay.uid===o.u.uid&&p.underlay.src||null}):null;/* a step made with the roof open holds what stands on the roof as its objects (080) */if(o.roof){p.bld.roofFit=o.objs;syncFloorIn(p)}t.dirty=true;return null}
/* a preview waits on this plan, or the assistant is part way through an answer in it: its first changes are in the plan and are not yet shown as a preview */
const blkLive=t=>!!AI.busy&&!!AI.run&&(AI.run.live===planOf(t)||AI.tab===t),blkBusy=t=>(t===curTab?!!AI.pending:!!t.aiPend)||blkLive(t);
const blkBusySay=t=>blkLive(t)?`The assistant is still working in "${planOf(t).name}". Wait for it, or stop it first`:'';
/* change several plans of a site in one step. fn does the work and returns false when there was nothing to do; whatever it changed in these plans is then put back */
function siteStep(label,L,fn){try{rsPending()}catch(e){console.error(e)}L=[...new Set(L)];/* the plan on screen, where the step is made: it need not be one of those it changes (a block's name, typed on the site) */const on=S.pid,b=L.find(blkBusy);if(b){toast(blkBusySay(b)||`Accept or undo the preview in "${planOf(b).name}" first`);return false}
  L.forEach(t=>underKeep(planOf(t)));const h=tabHost(curTab),was=L.map(t=>({t,pid:planOf(t).pid,st:withPlan(t,()=>snapState())})),back=()=>was.forEach(w=>{if(withPlan(w.t,()=>snapState())!==w.st)blkPut(w.t,w.st)});
  let r;try{r=fn()}catch(e){back();blkLink();throw e}if(r===false){back();blkLink();return false}
  L.forEach(t=>{try{withPlan(t,()=>syncFloorOut(S))}catch(e){console.error(e)}});const chg=was.filter(w=>withPlan(w.t,()=>snapState())!==w.st);blkLink(true);if(!chg.length)return r;
  {const e=JSON.stringify({group:chg.map(w=>({pid:w.pid,st:w.st})),label,at:on,pid:chg[0].pid});/* the step is the site's, also when the plan on screen has just left it */if(h===histTab||h===tabHost(curTab)){histAdd(e);future=[]}else{(h.past||(h.past=[])).push(e);h.future=[]}}siteWrote(chg.map(w=>w.t));blkPrune(h);return r}
/* these plans were changed together: saved with one mark, so another window makes one step of them */
function siteWrote(L){const id=uid();L.forEach(t=>{t.step=id;if(t===curTab)markDirty();else{t.dirty=true;saveTabData(t,t.S)}})}
/* Undo and Redo in a site: the step goes back to the plan it was made in, and the view goes there, as it goes to another floor. A step that cannot go back whole stays where it is,
   and what stands in its way is said */
function siteGo(redo){const e=(redo?future:past).slice(-1)[0],h=tabHost(curTab),W=redo?'Redo':'Undo',no=m=>toast(`${W} stopped: ${m}. Nothing has changed`),nm=x=>{try{return JSON.parse(x.st).name||'a plan'}catch(z){return'a plan'}};
  let E;try{E=histRead(e);if(!E.list.length||!E.list.every(x=>Array.isArray(JSON.parse(x.st).objs)))throw 0}catch(z){return no('that step is damaged')}
  const L=E.list.map(x=>({x,t:stepTab(x.pid,h)})),off=L.find(q=>!q.t),in1=q=>tabHost(q.t)===h,b=L.find(q=>q.t&&blkBusy(q.t));if(off)return no(`that step was made in "${nm(off.x)}", which is not open here`);
  if(b){const m=blkBusySay(b.t);if(m)return toast(m);if(b.t!==curTab)switchTab(b.t);return toast('Accept or undo the AI preview first')}
  /* a plan that has left the site since may go back with it, but not over work done in it meanwhile */const far=L.find(q=>!in1(q)&&!(q.t.left&&q.t.left.h===h&&planSame(q.t.left.p,blkBare(q.t))));if(far)return no(`that step also changes "${planOf(far.t).name}", which is a plan of its own now and has been worked on since`);
  if(redo)future.pop();else pastBytes-=past.pop().length;
  const from=curTab;if(!L.some(q=>q.t===curTab)&&!(E.at&&E.at===S.pid)){const q=L.find(in1);if(q)switchTab(q.t)}const now=L.map(q=>({pid:planOf(q.t).pid,st:withPlan(q.t,()=>snapState())}));let at=null;/* all of the plans first, then what belongs where */blkHeld(()=>L.forEach(q=>{const a=blkPut(q.t,q.x.st);if(a)at=a}))();
  const o=E.group?JSON.stringify({group:now,label:E.label,at:E.at,pid:now[0].pid}):redo||!at?now[0].st:now[0].st.slice(0,-1)+',"show":'+JSON.stringify(at)+'}';if(redo)histAdd(o);else future.push(o);
  /* the block on screen has just been taken off its site: back to the site first */{const c=curTab,p=S;if(c!==h&&c.inSite&&!c.wasOwn&&p.part&&!p.blocks&&!hasOwn((planOf(h).blocks||{}).defs,p.pid)){switchTab(h);c.loose=!!c.inSite}}
  blkLink(true);siteWrote(L.map(q=>q.t));saveTabIndex();renderTabs();renderFloorUI();
  if(redo&&e.endsWith(',"ai":1}'))toast('The AI changes are back and kept. Undo removes them again');else if(curTab!==from)toast(`Back ${sitePlan(S)?'on the site':`in "${S.name}"`}, where that change was made`);else if(E.label)toast(`${redo?'Done again':'Undone'}: ${E.label}`)}
/* while another plan stands in for the one on screen, what belongs to which site is not read */
withPlan=blkHeld(withPlan);teamIn=blkHeld(teamIn);
/* whatever a step of the site takes off its list is the person's doing */
{const acts=f=>function(){siteActs++;try{return f.apply(this,arguments)}finally{siteActs--}};{const f=siteStep;siteStep=acts(function(){stepActs++;try{return f.apply(this,arguments)}finally{stepActs--}})}siteGo=acts(siteGo)}
