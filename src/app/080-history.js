/* ================= history ================= */
let past=[],future=[];
let RS=null;/* rooms follow the walls: armed by each recorded step, see roomsFollowWalls */
function snapState(){try{rsPending()}catch(e){console.error(e)}
  const u=S.underlay?Object.assign({},S.underlay,{src:null}):null;
  return JSON.stringify(Object.assign({objs:S.objs,locked:S.locked,name:S.name,north:num(S.north,0),u,style:S.style||null,section:S.section||null,fire:S.fire||null,notes:S.notes||'',pins:S.pins||[],bld:S.bld||null,cost:S.cost||null,brief:S.brief||null,prog:S.prog||null,site:S.site||null,axes:S.axes||0,guides:S.guides||[],scenes:S.scenes||[],comps:S.comps||null,svz:S.svz===1?1:0,sheets:S.sheets||null,elec:S.elec||null,design:S.design||null,wallT:P.wall,rv:rvUndoPart(),roof:!!roofMode},/* a site and its blocks (483-site-1-model.js); whose step it is comes last (487-site-step-id.js) */siteUndoPart()));
}
/* undo history is bounded by total bytes, not a fixed count — effectively unlimited for a normal session without unbounded memory growth */
let pastBytes=0,UNDO_BUDGET=96*1024*1024;
function histAdd(str){if(curTab&&curTab.inSite)str=histStamp(str,S.pid);past.push(str);pastBytes+=str.length;while(past.length>1&&pastBytes>UNDO_BUDGET)pastBytes-=past.shift().length}
function pushPast(str){histAdd(str);rsArm()}
function checkpoint(){pushPast(snapState());future=[];markDirty()}
function restoreState(str){
  /* Undo and Redo make no drops: what they bring back is the new starting point (457-services-drops.js) */svcDropRebase();RS=null;/* a restored step is already settled: rooms are not re-split or merged on the way back */const o=JSON.parse(str);/* one history for the whole building (Jeff, 15 Nov 2026): a step made on another floor, or on the roof, is restored there, and the view follows it */
  const wasFloor=S.bld?S.bld.active:null,wasRoof=roofMode,toRoof='roof' in o?!!o.roof:roofMode;
  S.objs=o.objs;S.locked=o.locked;S.name=o.name;if(o.north!=null&&o.north!==num(S.north,0)){S.north=o.north;try{drawNorth();if(SUN.on)applySun()}catch(e){}}
  S.style=o.style||undefined;S.section=o.section||undefined;S.fire=o.fire||undefined;S.notes=o.notes||'';S.pins=o.pins||[];if(o.bld)S.bld=o.bld;S.cost=o.cost||undefined;S.brief=o.brief||undefined;S.prog=o.prog||undefined;try{progUI()}catch(e){}pinSel=null;
  /* the building's place on the campus site is part of the plan, so Undo takes it back too (steps saved before 5.0.0 test 23 have no site key and leave it alone) */
  if('axes' in o){if(o.axes)S.axes=o.axes;else delete S.axes;try{axesUI()}catch(e){}}
  if('svz' in o){if(o.svz===1)S.svz=1;else delete S.svz}
  if('rv' in o)rvRestore(o.rv);
  if('sheets' in o){if(o.sheets)S.sheets=o.sheets;else delete S.sheets;try{shRefresh()}catch(e){}}
  if('elec' in o){if(o.elec)S.elec=o.elec;else delete S.elec}
  /* the record of a whole building goes and comes back with the building (481-whole-a-run.js) */if('design' in o){if(o.design)S.design=o.design;else delete S.design}
  /* a step from before the plan became a site, or a block of one, says nothing of it, and neither does any step of an ordinary plan */if(o.blocks)S.blocks=o.blocks;else delete S.blocks;if(o.part)S.part=o.part;else delete S.part;
  if(wallTOk(o.wallT)&&o.wallT!==P.wall){S.wallT=o.wallT;clashDirty=true;wallTShow()}
  if('guides' in o){if(Array.isArray(o.guides)&&o.guides.length)S.guides=o.guides;else delete S.guides}
  if('comps' in o){if(o.comps&&Object.keys(o.comps).length)S.comps=o.comps;else delete S.comps}
  if('scenes' in o){if(Array.isArray(o.scenes)&&o.scenes.length)S.scenes=o.scenes;else delete S.scenes;try{suScenesBar()}catch(e){}}
  if('site' in o){S.site=o.site||undefined;try{campusUI();if(bldView&&BV.campus)buildBld3D()}catch(e){}}
  if(toRoof!==wasRoof){roofMode=toRoof;try{roofRefObjs=toRoof?bldObjs(topLevel()).filter(q=>(q.t==='wall'&&!q.site)||q.t==='room'):[]}catch(e){roofRefObjs=[]}if(toRoof&&is3D)bldView=true;sel.clear();clashDirty=true}
  {const nowFloor=S.bld?S.bld.active:null;if(toRoof!==wasRoof||(!toRoof&&nowFloor!==wasFloor)){sel.clear();clashDirty=true;/* a group open for editing stays on its floor */if(typeof SU!=='undefined'&&SU)SU.gctx=SU.cedit=null;try{const nm=levelNames(S.bld);toast(toRoof?'Back on the roof, where that change was made':`Back on ${nm[nowFloor]||'that floor'}, where that change was made`)}catch(e){}}}
  if(o.u){S.underlay=Object.assign({},o.u,{src:underCache[o.u.uid]||null})}else S.underlay=null;
  [...sel].forEach(id=>{if(!byId(id))sel.delete(id)});secSel=false;
  $('#pname').value=S.name;markDirty();syncUnder();/* a turn taken back: its small Angle box and its words go too */if(rotLast)updateHint();if(o.bld){try{renderFloorUI();if(!$('#p-bld').hidden)renderBldPanel();if(is3D&&T3)build3D()}catch(e){}}if(is3D)sectionApply();render();/* Details shows the restored plan, not the values from before Undo or Redo (backlog, 18 Dec) */renderInspector();if(!$('#p-fire').hidden)renderFire();if(!$('#p-notes').hidden)renderNotes();
  /* a redone step asks to be shown where it was made: go there without recording a step */
  if(o.show&&S.bld){try{if(typeof SU!=='undefined'&&SU&&(o.show.roof?!roofMode:roofMode||o.show.floor&&o.show.floor!==S.bld.active))SU.gctx=SU.cedit=null;if(o.show.roof){if(!roofMode)enterRoof()}else{if(roofMode){exitRoof();render();renderFloorUI()}if(o.show.floor&&o.show.floor!==S.bld.active&&S.bld.levels.some(l=>l.id===o.show.floor))switchFloor(o.show.floor)}}catch(e){}}
  try{aiBriefUI()}catch(e){}if(typeof wholeBack==='function')wholeBack();
  return{floor:S.bld?S.bld.active:null,roof:!!roofMode};
}
function undo(){if(typeof SU!=='undefined'&&SU&&suBusy()){/* an operation in hand is put down first, so its own history step is never crossed */suCancelAll();render();updateHint();return}/* a line being drawn: its last corner */if(lineOn()){lineBack();return}/* while an AI preview is showing, Undo means undo the AI's changes */if(AI.pending){aiReject();return}if(!past.length)return toast('Nothing to undo');if(inASite(curTab)||histSited(past[past.length-1]))return siteGo(false);const cur=snapState(),s=past.pop();pastBytes-=s.length;const at=restoreState(s);stepNoteGone();/* a change of the assistant or of a linked AI: named, so that it is seen that this one went and no other */{const k=typeof AI!=='undefined'&&AI.kept&&AI.kept.length?(h=>/* the newest: the same plan may have been changed twice, with an Undo between */AI.kept.filter(q=>q.k===h).pop())(textKey(s)):null;if(k)toast(k.back?`Undone, so this is in the plan again: ${k.back}. Redo takes it out again.`:`Undone: ${String(k.say).replace(/\.(["\u201d]?)$/,'$1')}. Earlier changes stay. Redo brings it back.`);/* the strip that says Kept, with its next steps, is no longer true */if(k&&typeof wordsStripOn==='function'&&wordsStripOn()&&!AI.pending){wordsStrip(null);aiClose()}}/* the step just undone was made where Undo has landed; Redo will show that place again, not wherever the later steps were made */future.push(at?cur.slice(0,-1)+',"show":'+JSON.stringify(at)+'}':cur)}
function redo(){if(typeof SU!=='undefined'&&SU&&suBusy()){/* an operation in hand is put down first, so its own history step is never crossed */suCancelAll();render();updateHint();return}if(lineOn()||lineFirst()){lineAgain();return}if(AI.pending)return toast('Accept or undo the AI preview first');if(!future.length)return toast('Nothing to redo');if(inASite(curTab)||histSited(future[future.length-1]))return siteGo(true);pushPast(snapState());const f=future.pop();restoreState(f);if(f.endsWith(',"ai":1}'))toast('The AI changes are back and kept. Undo removes them again')}

function markDirty(){if(curTab){curTab.mod=true;curTab.edN=(curTab.edN||0)+1}twinEdited();if(RS){try{rsPending()}catch(e){console.error(e)}}PLAN_REV++;dirty=true;setStatus();autosave();if(curTab)ospEdited(curTab.id)}
let asT=null;
/* each save is tied to the tab it came from, so switching tabs mid-way can never write one plan over another */
/* autosave: every change is written to this browser's local storage (not the cache) about half a second later, one entry per tab.
   Returns 'full', 'lite' (saved without the drawing, which did not fit) or false (nothing saved) */
/* SYNC_BASE: what each tab's entry held when this window last wrote or read it, the starting point for merging another window's change */
var SYNC_BASE={};
/* each stored copy carries its own revision and the revision it was made from, and each window remembers the last copies it has seen,
   so a change from another window is always merged against the version both started from (Chrome hands storage between windows
   with a delay, so two windows can each save before seeing the other's save) */
var SYNC_REV={},SYNC_HIST={};
function syncSeen(k,rev,txt){const h=SYNC_HIST[k]||(SYNC_HIST[k]=new Map());h.set(rev,txt);while(h.size>24)h.delete(h.keys().next().value)}
function saveTabData(t,plan,leave){/* a block the person has taken off its site is kept for the way back only (483-site-1-model.js). It is never the plan on screen */if(t&&t.loose&&t!==curTab)return false;/* another window wrote this plan since this one last read it: take its changes in first, or this save would write over them */
  if(t&&typeof syncApply==='function'&&!store.off){const k='osk-tab-'+t.id,now=store.get(k);if(now&&SYNC_BASE[k]!=null&&now!==SYNC_BASE[k]){try{syncApply(t,now)}catch(e){console.error('sync',e)}if(t===curTab&&!AI.pending)plan=S;else if(t!==curTab)plan=t.S}}
  /* the page is being left, and another window has closed this tab: it is not brought back, unless there is work in it that is not stored */if(leave&&goneTab(t)){if(!t.mod&&!t.owes)return t.as;t.mod=true;try{const x=JSON.parse(store.get('osk-tabs'));if(!x.ids.includes(t.id)){x.ids.push(t.id);store.set('osk-tabs',JSON.stringify(x))}}catch(e){}}
  /* a change that is still a preview is not stored; pins written meanwhile are (585) */plan=planKept(plan);
  try{syncFloorOut(plan)}catch(e){console.error(e)}const key=t?'osk-tab-'+t.id:'osk-plan',held=twinHolds(plan,t),/* and the view it is left in (492-ease-disc.js) */out=t?discOut(plan,t):plan,body=JSON.stringify(out);
  if(!t)return store.set(key,body)?'full':false;
  /* what is as it was keeps the mark it had, so a window only looked at never passes for later work (493-plan-later.js) */const was=SYNC_REV[key]||null,still=verStill(t,plan,key,body);if(still===2){if(t.owes&&!held&&!planNew(t,plan))planPut(t,plan,was,body);if(!t.as||t.as==='fail')t.as=picGone(plan)?'lite':'full';return t.as}
  const rev=still?was:uid();t.rev=rev;if(!still){t.owes=true;if(was)t.anc=(t.anc||[]).filter(v=>v!==was).concat(was).slice(-VER_N);if(t.look&&(t.mod||was))t.lookMiss=true}
  /* My plans gets the same mark; and the tab says whether it is a copy */if(!held&&!planNew(t,plan)&&(t.owes||PLANS.has(plan.pid)===rev))planPut(t,plan,rev,body);
  const sy=verMark(t,plan,rev,still?t.sync&&t.sync.par||null:was);/* one step made on several plans of a site */if(t.step){sy.step=t.step;t.step=null}const end=',"_sync":'+JSON.stringify(sy)+'}',done=(txt,how)=>{t.as=how;t.asAt=Date.now();t.sync=sy;t.mod=false;SYNC_BASE[key]=txt;SYNC_REV[key]=rev;syncSeen(key,rev,txt);return how};
  const txt=body.slice(0,-1)+end;if(store.set(key,txt))return done(txt,/* never said to be all there when the picture is not */picGone(plan)?'lite':'full');
  if(plan.underlay&&plan.underlay.src){const lite=JSON.stringify(Object.assign({},out,{underlay:Object.assign({},plan.underlay,{src:null})})).slice(0,-1)+end;if(store.set(key,lite))return done(lite,'lite')}/* only the marks had no room: the tab has the work already, and a row for it at each start would be a copy of nothing new */const same=()=>{try{const q=JSON.parse(store.get(key));delete q._sync;return keptSame(Object.assign(blankPlan(),migratePlan(q,true).plan),plan)}catch(e){return false}};if(leave&&held&&!same())PLANS.side(body,twinOf(t)?{rev,base:[]}:planMark(t,plan,rev));t.as='fail';t.mod=true;return false}
const AS={state:'idle',at:0,fileAt:0,fileNote:''};
function autosave(){clearTimeout(asT);const t=curTab,plan=S;AS.state='pending';setStatus();asT=setTimeout(function go(){/* while this window is in the middle of something, a change from another window cannot be merged in yet, so the save waits for it */if(typeof syncBusy==='function'&&t===curTab&&syncBusy(t)){const now=store.get('osk-tab-'+t.id);if(now&&SYNC_BASE['osk-tab-'+t.id]!=null&&now!==SYNC_BASE['osk-tab-'+t.id]){asT=setTimeout(go,400);return}}/* an AI preview that has not been accepted is not autosaved: the plan as it was before is */const r=saveTabData(t,t===curTab&&AI.pending?AI.pending.pre.S:plan);if(r&&saveTabIndex.owed)saveTabIndex();if(t===curTab){AS.state=r||'fail';AS.at=Date.now();
    /* say it once when the browser stops taking autosaves (My plans may have a copy still, and says so itself when it has not: 493) */
    if(AS.state==='fail'&&!AS.warned){AS.warned=true;/* after the message on screen, not in its place */lostSay(t,plan)}else if(AS.state!=='fail')AS.warned=false}if(!twinOf(t))lostPlan(plan.pid,!r);setStatus();if(t===curTab)cmpAgain()},600)}
/* My plans is kept apart from the tabs, and mostly has the plan when they have no room */
function lostSay(t,plan){const pid=plan.pid,say=has=>toastSoon(has?'Browser storage is full: this plan is no longer autosaved to its tab. All of it is still kept in My plans. Save it to a file to be safe.':'Browser storage is full: this plan is no longer autosaved here. Save it to a file to be safe.');PLANS.flush();PLANS.wait(pid).then(()=>say(!!PLANS.has(pid)),()=>say(false))}
/* the plans whose tab had no room, by id, so that the next start can say where they are (680). The line is written ahead, at its full length, while there is room for it */
const LOST_K='osk-lost',lostIds=()=>{const g=q=>{try{const L=JSON.parse(q());return Array.isArray(L)?L.filter(i=>typeof i==='string'&&SAFE_ID.test(i)):[]}catch(e){return[]}};return[...new Set(g(()=>store.get(LOST_K)).concat(g(()=>sessionStorage.getItem(LOST_K))))]};
function lostPlan(pid,on){const L=lostIds();if(store.off||!pid||L.includes(pid)===on&&store.get(LOST_K))return;const txt=JSON.stringify(on?[pid].concat(L.filter(i=>i!==pid)).slice(0,6):L.filter(i=>i!==pid)).padEnd(240);store.set(LOST_K,txt);try{sessionStorage.setItem(LOST_K,txt)}catch(e){}}
const ago=t=>{const d=Math.round((Date.now()-t)/1000);return d<5?'just now':d<60?d+' s ago':d<3600?Math.round(d/60)+' min ago':new Date(t).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})};
function storageUse(){let n=0;try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('osk-'))n+=(localStorage.getItem(k)||'').length+k.length}}catch(e){}return n*2}
function setStatus(){if(typeof tabs!=='undefined'&&tabs&&tabs.length)renderTabs();
  const el=$('#status');const st=AS.state;
  el.className='status '+(st==='pending'?'pending':st==='fail'?'bad':st==='lite'?'dirty':'saved');
  /* short enough for a laptop, with a time of day in it; the whole of it, with the file's name, is what the pointer shows */const a=st==='pending'?'Saving…':st==='fail'?'Not autosaved: storage full or blocked':st==='lite'?'Autosaved without the drawing '+ago(AS.at):st==='full'?'Autosaved '+ago(AS.at):'Autosave on',nm=fileHandle?(n=>n.length>26?n.slice(0,14)+'…'+n.slice(-11):n)(String(fileHandle.name)):'',where=st==='fail'?'Save to a file to be safe':st==='pending'?'':'Kept in this browser, on this computer only';
  const f=(fileHandle?(dirty?' · Not yet saved to '+nm:' · Saved to '+nm):AS.fileNote?' · '+AS.fileNote:' · not saved to a file')+(AI.pending&&!dirty&&(fileHandle||AS.fileNote)?' (without the preview)':'');
  /* two parts, so that where there is no room for both the second goes whole and is not cut in the middle */const L=el.querySelector('span');if(L.childElementCount!==2)L.innerHTML='<em></em><em></em>';if(L.firstChild.textContent!==a)L.firstChild.textContent=a;if(L.lastChild.textContent!==f)L.lastChild.textContent=f;el.title=a+f+(nm&&nm!==fileHandle.name?` (${fileHandle.name})`:'')+(where?'. '+where:'')+'. Click for how saving works';
}
setInterval(()=>{if(AS.state==='full'||AS.state==='lite')setStatus()},15000);
/* how saving works, from the status line */
function renderSavePop(){const kb=Math.round(storageUse()/1024),pct=Math.min(100,Math.round(kb/5120*100));const st=AS.state;
  $('#pop-save').innerHTML=`<h3 style="margin:0 0 6px">How saving works</h3>
  <p style="margin:0 0 6px"><b>Autosave</b> writes every change to this browser's local storage about half a second later, one copy per tab. Close the browser and the tabs come back as you left them.</p>
  <p style="margin:0 0 6px"><b>Several windows</b> of StoreyBook in this browser show the same tabs and stay in step: a change in one appears in the others within about a second, and changes made in two windows at once are both kept. Undo takes back the latest change, whichever window made it.</p>
  <p class="muted" style="margin:0 0 6px">It stays on this computer, in this browser only. Clearing browsing data, a private window or a work-laptop clean-up removes it, and it is not encrypted.</p>
  <p style="margin:0 0 6px"><b>My plans</b> (in the menu) lists every plan this browser has kept, including ones whose tab you closed. Open, duplicate, rename or delete them there.</p>
  <p style="margin:0 0 6px"><b>Versions</b> (in the menu, or the number by this line) keeps the whole plan before and after each change by an AI and every ten minutes of your own work, to look back at and go back to. They too are in this browser only.</p>
  <p style="margin:0 0 6px"><b>Save</b> writes a .json file. That is your real record: keep it on approved storage, share it, open it on another computer.</p>
  <div class="meter"><i style="width:${pct}%"></i></div><p class="muted" style="margin:4px 0 8px">Browser storage used: ${kb.toLocaleString()} KB of about 5,000 KB${st==='lite'?picGone(S)?'. <b>The picture of the drawing under the plan is not in this window</b>: the plan is autosaved, but load the drawing again to see it':'. <b>The drawing did not fit</b>: the plan is autosaved, but load the drawing again next time, or save to a file':''}${st==='fail'?'. <b>Autosave is failing</b>: save to a file now':''}</p>
  <div class="row"><button class="btn sm primary" type="button" data-sv="save">Save to a file</button><button class="btn sm ghost" type="button" data-sv="wipe">Clear data in this browser…</button></div>`}
function wipeLocal(){if(!confirm('Remove everything StoreyBook keeps in this browser?\n\n· autosaved plans for every tab\n· the plans in My plans and the versions of every plan\n· your settings\n· your library changes\n\nPlan files you saved are not touched. Save any open plan you want to keep first.'))return;
  store.off=true;clearTimeout(asT);try{const ks=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&(k.startsWith('sb-')||k.startsWith('osk-')&&!k.startsWith('osk-from-osp')))ks.push(k)}ks.forEach(k=>localStorage.removeItem(k))}catch(e){}
  teamForget();PLANS.clear().catch(e=>console.warn('plan store',e)).finally(()=>{toast('Cleared. Reloading…');setTimeout(()=>location.reload(),600)})}

