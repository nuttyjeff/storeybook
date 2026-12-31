/* ================= a site of several blocks: one file, opened as a whole =================
   A site and the plans of its blocks belong together: a file of a site holds all of them (siteSave), and they are opened together (siteOpen). Opened a second time, or when
   My plans has newer work on any of them, the whole site is a copy at once: the site and every block get new ids, and the links between them, before anything is drawn and before
   there is a step to undo. So a site is never one of the copies that wait for their first change to get an id (493-plan-guard.js), and two sites never share a block's plan */
const siteTabs=h=>[h].concat(blkTabs(h).filter(t=>!t.loose));
/* the outlines of the blocks are brought up to date where they are drawn (483-site-2-draw.js) */
const siteFit=h=>{if(typeof blkFit==='function')blkFit(h)};
function siteFile(h){captureTab();syncFloorOut(S);siteFit(h);return JSON.stringify({app:'layout-planner',campus:1,appVersion:APP_VERSION,saved:new Date().toISOString(),plans:siteTabs(h).map(t=>withPlan(t,()=>JSON.parse(planJSON())))})}
{const f=savePlan;savePlan=function(a){return inASite(curTab)?siteSave(a):f(a)}}
async function siteSave(asNew){nameKeep();const h=tabHost(curTab),L=siteTabs(h),was=L.map(t=>[t,planOf(t),t===curTab?PLAN_REV:0]),nB=`${L.length-1} block${L.length===2?'':'s'}`;if(P.snapOnSave&&h===curTab)snapTake('Save '+new Date().toLocaleString(),true);const text=siteFile(h),n=planOf(h).name||'Site',name=n.replace(/[\\/:*?"<>|]+/g,'-')+' site.json',kept=L.some(blkBusy),also=kept?'. '+KEPT_SAY:'',
    /* a design on the list whose plan is not open is not in the file, and that is said */D=planOf(h).blocks.defs,no=Object.keys(D).filter(k=>!L.some(t=>planOf(t).pid===k)).map(k=>`"${D[k].name}"`),lack=no.length?`. Not in it, because the plan is not here: ${no.join(', ')}`:'';
  const setH=v=>{L.forEach(t=>t.fileHandle=v);if(L.includes(curTab))fileHandle=v},done=()=>{was.forEach(([t,,r])=>{if(t!==curTab)t.dirty=false;else if(!r||PLAN_REV===r)dirty=false});setStatus();renderTabs()};let fh=asNew?null:h===curTab?fileHandle:h.fileHandle;
  if(window.showSaveFilePicker){try{if(!fh)fh=await window.showSaveFilePicker({suggestedName:name,types:[{description:'Site file',accept:{'application/json':['.json']}}]});const w=await fh.createWritable();await w.write(text);await w.close();setH(fh);done();AS.fileAt=Date.now();setStatus();toast(`Saved to ${fh.name}: the site and its ${nB}${lack}${also}`);return}catch(e){if(e&&e.name==='AbortError')return;setH(null)}}
  download(name,text,'application/json');done();AS.fileNote='file copy downloaded '+new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});setStatus();toast(`Site file downloaded: the site and its ${nB}${lack}${also}`)}

/* ---- opening ---- a file is a site when one of its plans holds blocks, whoever saved it last */
const siteFileIs=o=>!!o&&typeof o==='object'&&(Array.isArray(o.plans)&&!!o.campus?o.plans.slice(0,400).some(p=>p&&p.blocks&&p.blocks.defs):!!(o.blocks&&o.blocks.defs&&Array.isArray(o.objs)));
/* a block's plan in the file: the same id; else an id an older app made from it when the plan was edited there (twinPid); else the only plan of that name. Never a guess between two */
function siteMatch(pid,name,L,left){const a=L.filter(p=>left.has(p)),one=q=>q.length===1?q[0]:null;return one(a.filter(p=>p.pid===pid))||one(a.filter(p=>String(p.pid||'').startsWith(pid+'-')))||one(a.filter(p=>!p.blocks&&p.name===name))}
/* a block's plan in memory, with no tab of its own */
const blkNewTab=(p,h)=>{const t={id:uid(),S:p,sel:new Set(),past:[],future:[],dirty:true,fileHandle:null,pdfDoc:null,pdfName:'',V:null,inSite:planOf(h).pid};let i=tabs.indexOf(h)+1;while(i&&i<tabs.length&&tabs[i].inSite===planOf(h).pid)i++;tabs.splice(i||tabs.length,0,t);return t};
function blkOpened(h){blkLink();siteFit(h);[h].concat(blkTabs(h)).forEach(t=>{if(t!==curTab)saveTabData(t,t.S)});if(curTab===h){syncFloorOut(S);markDirty();fit()}saveTabIndex();renderTabs();renderFloorUI();renderInspector();render()}
/* one at a time: the same file opened twice in quick succession must find the first one open. stored: from My plans. opt.fresh: a copy is wanted, under opt.name */
let siteLast=Promise.resolve();
function siteOpen(...a){const r=siteLast.then(()=>siteOpenOne(...a));siteLast=r.catch(()=>{});return r}
async function siteOpenOne(o,handle,name,stored,opt){opt=opt||{};try{const all=Array.isArray(o.plans)?o.plans:[o],raw=all.filter(p=>p&&typeof p==='object');
  /* each plan is measured by itself, with one question for the file: the fullest plan is the one asked about */{const c=raw.map(p=>[p,planPieces(p)]),m=[...c].sort((a,b)=>b[1].floor-a[1].floor)[0],k=[...c].sort((a,b)=>b[1].n-a[1].n)[0];for(const q of new Set([m,k].filter(Boolean).map(x=>x[0])))if(!planSizeOk(q,q.name||name,stored))return}
  const notes=[],L=[],load=p=>{const m=migratePlan(p);m.notes.forEach(n=>{if(!notes.includes(n))notes.push(n)});const q=Object.assign(blankPlan(),m.plan);q.wallT=p.wallT===undefined?(stored?P.wallNew:WALL_T):q.wallT;/* the picture traced under it, for the way back through Undo (080) */underKeep(q);return q};
  /* one damaged plan does not keep the others out */all.forEach((p,i)=>{try{if(!p||typeof p!=='object')throw new Error('it is damaged');L.push(load(p))}catch(e){if(p&&p.blocks)throw e;notes.push(`Not opened: "${String(p&&p.name||'Building '+(i+1)).slice(0,60)}" (${String(e.message||e).replace(/\.$/,'')})`)}});
  const left=new Set(L),here=pid=>tabs.find(t=>!twinOf(t)&&planOf(t).pid===pid),mine=async pid=>{if(!PLANS.ok())return null;try{return await PLANS.get(pid)}catch(e){return null}};let first=null,made=0,copy=false;try{await PLANS.flush()}catch(e){}
  for(const sp of L.filter(p=>p.blocks)){left.delete(sp);if(!PID_OK(sp.pid))sp.pid=uid();const got=[],was=sp.pid,D=sp.blocks.defs;
    /* a block that is open in a tab of its own goes on in it when the site comes from My plans */const own=pid=>{const t=stored&&!opt.fresh&&here(pid),p=t&&planOf(t);return!!p&&!t.inSite&&!p.blocks&&(!p.part||p.part.site===was)};
    for(const pid of Object.keys(D)){if(own(pid)){planOf(here(pid)).part={site:was};continue}let p=siteMatch(pid,D[pid].name,L,left);if(p)left.delete(p);else{const r=await mine(pid);if(r)try{p=load(JSON.parse(r.data));if(!stored)notes.push(`"${p.name}" was not in the file. My plans had it`)}catch(e){p=null}}
      if(p){delete p.blocks;got.push([pid,p])}else notes.push(`"${D[pid].name}": its plan is not in this file or in My plans. It stands as a box`)}
    /* open here already, or older than what My plans has: all of it is a copy */
    let fresh=!!opt.fresh||!!here(was)||got.some(([k,p])=>here(k)||here(p.pid));if(!fresh&&!stored)for(const q of[sp].concat(got.map(g=>g[1]))){const r=await mine(q.pid);if(r&&!(Date.parse(q.saved||o.saved||'')>=r.updated)){let k=null;try{k=migratePlan(JSON.parse(r.data),true).plan}catch(e){}if(k&&!planSame(k,q)){fresh=true;break}}}
    const id=k=>fresh?uid():k,map={};sp.pid=id(was);got.forEach(g=>{map[g[0]]=id(g[0])});if(fresh){copy=true;const E={};Object.keys(D).forEach(k=>{E[map[k]||(map[k]=uid())]=D[k]});sp.blocks.defs=E;const fix=A=>(A||[]).forEach(q=>{if(isBlk(q)&&map[q.block])q.block=map[q.block]});fix(sp.objs);if(sp.bld)fix(sp.bld.cores)}
    if(!sp.name)sp.name=String(name||'Site').replace(/( site)?\.json$/i,'');if(opt.name)sp.name=opt.name;leaveRoof();const h=newTab(sp,false);got.forEach(([k,p])=>{p.pid=map[k];p.part={site:sp.pid};const t=blkNewTab(p,h);t.dirty=!handle});if(typeof blkStale==='function')blkStale();blkOpened(h);h.dirty=!handle;if(curTab===h){dirty=!handle;fileHandle=handle||null;h.fileHandle=fileHandle;AS.fileNote=handle?'':'opened from '+name;autosave();setStatus()}blkTabs(h).forEach(t=>t.fileHandle=handle||null);first=first||h;made+=blkTabs(h).length}
  /* plans no block points at are tabs of their own */const rest=[...left];if(rest.length){rest.forEach(p=>{delete p.part;openPlanText(JSON.stringify(p),null,(p.name||'Plan')+'.json')});notes.push(`Not a block of the site, so ${rest.length===1?'it has a tab of its own':'they have tabs of their own'}: ${rest.map(p=>`"${p.name}"`).join(', ')}`);if(first)switchTab(first)}
  if(copy&&!opt.fresh)notes.push('This site is open already, or My plans has newer work on it. This one is a copy of its own; neither writes over the other');
  const say=`Opened ${name}: a site of ${made} block${made===1?'':'s'}`;if(notes.length)notice(say,notes,'');else toast(say);return first}catch(e){console.error(e);toast('Could not open that file: '+(e&&e.message||e))}}

/* the same site opened from My plans in two windows at the same moment: both windows see two tabs with one id. The later tab, and the block tabs that follow it, get ids made from the
   tabs' own, which every window shares: so every window comes to the same */
function siteRenew(h){const p=planOf(h),was=p.pid,map={},B=[];for(let i=tabs.indexOf(h)+1;i<tabs.length;i++){const q=planOf(tabs[i]);if(q.blocks||!q.part||q.part.site!==was||!hasOwn(p.blocks.defs,q.pid))break;B.push(tabs[i])}
  B.forEach(t=>{const q=planOf(t);map[q.pid]=twinPid(q.pid,t);q.pid=map[q.pid]});p.pid=twinPid(was,h);h.twin=null;B.forEach(t=>{t.twin=null;t.inSite=t.hostT=null;planOf(t).part={site:p.pid}});const D={};Object.keys(p.blocks.defs).forEach(k=>{D[map[k]||k]=p.blocks.defs[k]});p.blocks.defs=D;
  [p.objs,p.bld&&p.bld.cores].forEach(A=>(A||[]).forEach(o=>{if(isBlk(o)&&map[o.block])o.block=map[o.block]}));[h].concat(B).forEach(t=>{if(t===curTab)autosave();else saveTabData(t,t.S)})}
/* every site that is a second one with its id. True when there was one */
function siteTwins(){const seen=new Set(),two=[];tabs.forEach(t=>{const p=planOf(t);if(!p.blocks||twinOf(t))return;if(seen.has(p.pid))two.push(t);else seen.add(p.pid)});two.forEach(siteRenew);return two.length>0}

/* ---- paste ---- a placed block stands for a design on its site's list: in a plan without that design it would be gone the next time the plan is read (siteClean) */
{const f=pasteClip;pasteClip=function(at){let c=clip;if(!c)try{c=JSON.parse(store.get('osk-clip')||'null')}catch(e){}const ok=q=>!isBlk(q)||!curTab.inSite&&!!S.blocks&&hasOwn(S.blocks.defs,q.block);if(!Array.isArray(c)||c.every(ok))return f.apply(this,arguments);
  const L=c.filter(ok),n=c.length-L.length,say=`${n===1?'A placed block':n+' placed blocks'} cannot be pasted here: ${n===1?'it belongs':'they belong'} to the site ${n===1?'it was':'they were'} copied from`;if(!L.length)return toast(say);const keep=clip;clip=L;try{f.apply(this,arguments)}finally{clip=keep}toast(say+'. The rest was pasted')}}
