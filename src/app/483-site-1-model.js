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
    if(d.iv&&typeof d.iv==='object'&&!Array.isArray(d.iv)&&!tooDeep(d.iv,12))try{n.iv=ivLift(d.iv)}catch(e){console.warn('block record',e)}out.defs[k]=n});
  const ids=new Set(objs.filter(isBlk).map(o=>o.id)),L=(Array.isArray(b.links)?b.links:[]).filter(l=>l&&typeof l==='object'),ok=L.filter(l=>ids.has(l.a)&&ids.has(l.b)&&l.a!==l.b);
  if(ok.length<L.length&&notes)notes.push(`${L.length-ok.length} ${L.length-ok.length===1?'link':'links'} to a block that is not there ${L.length-ok.length===1?'was':'were'} left out`);
  out.links=ok.slice(0,SITE_NUM.placed).map(l=>({id:typeof l.id==='string'&&SAFE_ID.test(l.id)?l.id:uid(),a:l.a,b:l.b,level:/^\w{1,6}$/.test(l.level)?String(l.level):'L1',w:Math.max(1000,Math.min(30000,num(l.w,3000)))}));return out}
/* both keys of a plan being opened. A site cannot itself be a block */
function siteClean(out,notes){{const B=out.bld&&out.bld.cores||[],K=B.filter(isBlk);if(K.length>SITE_NUM.placed){const no=new Set(K.slice(SITE_NUM.placed).map(o=>o.id));out.bld.cores=B.filter(o=>!no.has(o.id));out.objs=out.objs.filter(o=>!no.has(o.id));notes.push(`This site has ${K.length} blocks placed. The first ${SITE_NUM.placed} were kept`)}}
  if(out.blocks!==undefined){const b=blocksClean(out.blocks,(out.bld&&out.bld.cores||[]).concat(out.objs||[]),notes);if(b)out.blocks=b;else delete out.blocks}
  /* a placed block names a design of the list: one that does not (a damaged file, a plan that is no site) stands for nothing */
  {const D=out.blocks?out.blocks.defs:{},no=new Set((out.bld&&out.bld.cores||[]).concat(out.objs||[]).filter(o=>isBlk(o)&&!Object.prototype.hasOwnProperty.call(D,o.block)).map(o=>o.id));
    if(no.size){if(out.bld&&out.bld.cores)out.bld.cores=out.bld.cores.filter(o=>!no.has(o.id));out.objs=out.objs.filter(o=>!no.has(o.id));if(out.blocks)out.blocks.links=out.blocks.links.filter(l=>!no.has(l.a)&&!no.has(l.b));notes.push(`${no.size} placed block${no.size===1?' belongs':'s belong'} to no design of this site and ${no.size===1?'was':'were'} left out`)}}
  if(out.part!==undefined){const p=out.part;if(!out.blocks&&p&&typeof p==='object'&&PID_OK(p.site))out.part={site:p.site};else delete out.part}}

/* ---- which plans in memory belong to which site ----
   A plan with S.part is a block while its site is open. "loose": the site does not list it now, because Undo took back the step that made it. It is kept for Redo and is neither
   shown nor saved */
function blkLink(){let any=false;const site=new Map();tabs.forEach(t=>{const p=planOf(t);if(sitePlan(p)&&!site.has(p.pid))site.set(p.pid,p)});const had=new Set();
  tabs.forEach(t=>{const p=planOf(t),h=p.part&&!p.blocks&&!twinOf(t)&&site.get(p.part.site),on=h&&!had.has(p.pid);if(on){had.add(p.pid);t.inSite=p.part.site;t.loose=!(p.pid in h.blocks.defs);any=true}else if(t.inSite){t.inSite=null;t.loose=false}});return any}
/* a site's blocks: the plans, not the copies placed */
const blkTabs=h=>{const id=planOf(h).pid;return tabs.filter(t=>t.inSite===id)};
/* the plan with this id, in the site on screen */
const blkTab=(pid,h)=>{h=h||tabHost(curTab);return planOf(h).pid===pid?h:blkTabs(h).find(t=>planOf(t).pid===pid)||null};
/* plans no step of the history can bring back any more are let go */
function blkPrune(h){const L=blkTabs(h).filter(t=>t.loose&&t!==curTab);if(!L.length)return;const live=tabHost(curTab)===h,all=(live?past:h.past||[]).concat(live?future:h.future||[]),me=planOf(h).pid;
  L.forEach(t=>{const id=planOf(t).pid;if(all.some(e=>e.includes(id)))return;tabs.splice(tabs.indexOf(t),1);store.del('osk-tab-'+t.id)})}

/* ---- one history for the site ----
   The site's own tab holds the one list of steps, whichever of its plans is on screen (captureTab and applyTab read and write it there). A step is a text, as in any plan. In a
   site it also says whose it is ("pid", at its end), or it holds several plans: {"group":[{"pid","st"}],"label","pid"} */
const siteUndoPart=()=>S&&(S.blocks||S.part)?Object.assign({},S.blocks?{blocks:S.blocks}:null,S.part?{part:S.part}:null,{pid:S.pid}):null;
const histPid=e=>{const m=/,"pid":"([\w-]+)"(?:,"show":\{[^{}]*\})?(?:,"ai":1)?\}$/.exec(e.slice(-400));return m?m[1]:null};
const histRead=e=>{if(e.startsWith('{"group":')){const g=JSON.parse(e);return{list:g.group,label:g.label||'',group:true}}return{list:[{pid:histPid(e),st:e}],label:''}};
const histBytes=L=>L.reduce((n,s)=>n+s.length,0);
const histLive=t=>tabHost(t)===tabHost(curTab);
/* a step of a plan that may not be the one on screen: a change from another window (690), a place set in Campus (470). step: the mark of a step made on several plans at once */
function histPush(t,e,step){const h=tabHost(t),live=histLive(t),L=live?past:h.past||(h.past=[]);
  if(step&&h.step===step&&L.length&&L[L.length-1]===h.stepAt){const g=histRead(h.stepAt);if(!g.list.some(x=>x.pid===planOf(t).pid))g.list.push({pid:planOf(t).pid,st:e});const n=JSON.stringify({group:g.list,label:g.label,pid:g.list[0].pid});L[L.length-1]=n;h.stepAt=n;if(live)pastBytes=histBytes(past);return}
  if(live&&t===curTab){pushPast(e);future=[]}else if(live){histAdd(e);future=[]}else{L.push(e);h.future=[]}h.step=step||null;h.stepAt=step?e:null}
/* the steps to go back to when a preview of the plan on screen is kept or undone: those from before it, and the steps other plans of the site have had since */
function histKeep(pre,t){t=t||curTab;if(!inASite(t))return pre.past;const now=histLive(t)?past:tabHost(t).past||[],me=planOf(t).pid,own=e=>histRead(e).list.every(x=>x.pid===me);
  return pre.past.filter(e=>own(e)||now.includes(e)).concat(now.filter(e=>!own(e)&&!pre.past.includes(e)))}
/* a plan that is not on screen, put back to a step: what restoreState does, with nothing drawn */
function blkPut(t,st){if(t===curTab)return restoreState(st);const o=JSON.parse(st),p=t.S;['objs','locked','name','bld'].forEach(k=>{if(o[k]!=null)p[k]=o[k]});p.locked=!!o.locked;p.north=num(o.north,0);p.notes=o.notes||'';p.pins=o.pins||[];
  ['style','section','fire','cost','brief','prog','site','axes','sheets','elec','design','blocks','part'].forEach(k=>{if(o[k])p[k]=o[k];else delete p[k]});['guides','scenes'].forEach(k=>{if(Array.isArray(o[k])&&o[k].length)p[k]=o[k];else delete p[k]});
  if(o.comps&&Object.keys(o.comps).length)p.comps=o.comps;else delete p.comps;if(o.svz===1)p.svz=1;else delete p.svz;if(wallTOk(o.wallT))p.wallT=o.wallT;withPlan(t,()=>rvRestore(o.rv));
  p.underlay=o.u?Object.assign({},o.u,{src:underCache[o.u.uid]||null}):null;if(o.roof)syncFloorIn(p);t.dirty=true;return null}
/* a preview waits on this plan */
const blkBusy=t=>t===curTab?!!AI.pending:!!t.aiPend;
/* change several plans of a site in one step. fn does the work and returns false when there was nothing to do; whatever it changed in these plans is then put back */
function siteStep(label,L,fn){try{rsPending()}catch(e){console.error(e)}L=[...new Set(L)];const b=L.find(blkBusy);if(b){toast(`Accept or undo the preview in "${planOf(b).name}" first`);return false}
  const h=tabHost(curTab),was=L.map(t=>({t,pid:planOf(t).pid,st:withPlan(t,()=>snapState())})),back=()=>was.forEach(w=>{if(withPlan(w.t,()=>snapState())!==w.st)blkPut(w.t,w.st)});
  let r;try{r=fn()}catch(e){back();blkLink();throw e}if(r===false){back();blkLink();return false}
  L.forEach(t=>{try{withPlan(t,()=>syncFloorOut(S))}catch(e){console.error(e)}});const chg=was.filter(w=>withPlan(w.t,()=>snapState())!==w.st);blkLink();if(!chg.length)return r;
  histAdd(JSON.stringify({group:chg.map(w=>({pid:w.pid,st:w.st})),label,pid:chg[0].pid}));future=[];siteWrote(chg.map(w=>w.t));blkPrune(h);return r}
/* these plans were changed together: saved with one mark, so another window makes one step of them */
function siteWrote(L){const id=uid();L.forEach(t=>{t.step=id;if(t===curTab)markDirty();else{t.dirty=true;saveTabData(t,t.S)}})}
/* Undo and Redo in a site: the step goes back to the plan it was made in, and the view goes there, as it goes to another floor */
function siteGo(redo){const e=(redo?future:past).slice(-1)[0],E=histRead(e),h=tabHost(curTab),L=E.list.map(x=>({x,t:x.pid?blkTab(x.pid,h):curTab})).filter(q=>q.t),b=L.find(q=>blkBusy(q.t));
  if(b){if(b.t!==curTab)switchTab(b.t);return toast('Accept or undo the AI preview first')}
  if(redo)future.pop();else pastBytes-=past.pop().length;if(!L.length)return toast('That step was made in a block that is no longer here');
  const from=curTab;if(!L.some(q=>q.t===curTab))switchTab(L[0].t);const now=L.map(q=>({pid:planOf(q.t).pid,st:withPlan(q.t,()=>snapState())}));let at=null;L.forEach(q=>{const a=blkPut(q.t,q.x.st);if(a)at=a});
  const o=E.group?JSON.stringify({group:now,label:E.label,pid:now[0].pid}):redo||!at?now[0].st:now[0].st.slice(0,-1)+',"show":'+JSON.stringify(at)+'}';if(redo)histAdd(o);else future.push(o);
  blkLink();siteWrote(L.map(q=>q.t));saveTabIndex();renderTabs();renderFloorUI();
  if(redo&&e.endsWith(',"ai":1}'))toast('The AI changes are back and kept. Undo removes them again');else if(curTab!==from)toast(`Back ${sitePlan(S)?'on the site':`in "${S.name}"`}, where that change was made`);else if(E.label)toast(`${redo?'Done again':'Undone'}: ${E.label}`)}
