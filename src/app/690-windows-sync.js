/* ================= several windows on one plan =================
   Every window of StoreyBook in this browser shows the same tabs and the same plans. A change made in one window is written to this
   browser's storage by autosave; the others hear of it (the storage event) and merge it in, object by object, so changes made in two
   windows at once are both kept. A change from another window is a normal step: Undo in any window takes back the latest change,
   whichever window made it (Jeff, 25 Nov 2026). The floor, the selection, the view and the open panels stay each window's own.
   A change waits while this window is in the middle of something (a finger or button down, an operation in hand, typing, the roof,
   an AI preview) and goes in as soon as it is free. Settings, the library, room templates and the clipboard follow too. */
const SYNC={q:new Map(),down:new Set(),t:null,said:0};
/* three-way merge of plain JSON: what this window had last agreed with the others (b), what it has now (m), what another window wrote (t).
   Lists of things with ids merge per id; everything else takes whichever side changed it, and the other window's version when both did */
const syncIdList=a=>Array.isArray(a)&&a.every(x=>x&&typeof x==='object'&&(typeof x.id==='string'||typeof x.id==='number'))&&new Set(a.map(x=>x.id)).size===a.length;
/* guides and scenes have no ids: each is a value, there or not. What a window added is kept and what it took away goes (26 Dec 2026: only the other window's list was kept) */
const SYNC_VALS=new Set(['guides','scenes','extraObjs']);
function syncVals(b,m,t){const S=L=>new Set((L||[]).map(x=>JSON.stringify(x))),B=S(b),M=S(m),T=S(t),k=x=>JSON.stringify(x);return(t||[]).filter(x=>!B.has(k(x))||M.has(k(x))).concat((m||[]).filter(x=>!B.has(k(x))&&!T.has(k(x))))}
/* the order of a list both windows changed: the one that moved things (the other window's when both did), and what only the other list has goes after the neighbour it has there, not to the end:
   a floor put in the middle here went to the top, and a floor moved here went back (26 Dec 2026). Something added at the end stays at the end */
function syncOrder(b,m,t,out){const I=L=>(L||[]).map(x=>x.id),ib=I(b),im=I(m),it=I(t),all=new Set(ib.filter(i=>im.includes(i)&&it.includes(i))),q=L=>L.filter(i=>all.has(i)).join('|'),mine=q(im)!==q(ib)&&q(it)===q(ib),lead=mine?im:it,other=mine?it:im,has=new Map(out.map(x=>[x.id,x])),seq=lead.filter(i=>has.has(i)),inSeq=new Set(seq);
  const last=other.reduce((n,i,k)=>inSeq.has(i)?k:n,-1);other.forEach((i,k)=>{if(!has.has(i)||inSeq.has(i))return;if(k>last)seq.push(i);else{let j=k-1;while(j>=0&&!inSeq.has(other[j]))j--;if(j>=0)seq.splice(seq.indexOf(other[j])+1,0,i);else{const n=other.slice(k).find(x=>inSeq.has(x)&&x!==i);seq.splice(seq.indexOf(n),0,i)}}inSeq.add(i)});return seq.map(i=>has.get(i))}
function syncMerge(b,m,t,k){const sb=JSON.stringify(b),sm=JSON.stringify(m),st=JSON.stringify(t);if(sm===sb||sm===st)return t;if(st===sb)return m;
  if(SYNC_VALS.has(k)&&[b,m,t].every(v=>v===undefined||Array.isArray(v))){/* a scene goes by its name, which no two have: the same one changed in both windows stays one */const nm=L=>(L||[]).map(x=>({id:x&&x.name,s:JSON.stringify(x)})),N=[b,m,t].map(nm);if(k==='scenes'&&N.every(syncIdList)){const L=syncMerge(...N,'').map(x=>JSON.parse(x.s));return L.length?L:undefined}const L=syncVals(b,m,t);return L.length?L:undefined}
  if(syncIdList(m)&&syncIdList(t)&&(b===undefined||syncIdList(b))){const B=new Map((b||[]).map(x=>[x.id,x])),M=new Map(m.map(x=>[x.id,x])),T=new Map(t.map(x=>[x.id,x])),out=[];
    t.forEach(x=>{if(M.has(x.id))out.push(syncMerge(B.get(x.id),M.get(x.id),x));else if(!B.has(x.id)||JSON.stringify(B.get(x.id))!==JSON.stringify(x))out.push(x)/* added there, or changed there after this window deleted it */});
    m.forEach(x=>{if(T.has(x.id))return;if(!B.has(x.id)||JSON.stringify(B.get(x.id))!==JSON.stringify(x))out.push(x)/* added here, or changed here after the other window deleted it */});const L=syncOrder(b,m,t,out);return k==='levels'?L.sort((x,y)=>(x.kind==='B'?0:1)-(y.kind==='B'?0:1))/* basements stand under the ground floor */:L}
  const obj=v=>v&&typeof v==='object'&&!Array.isArray(v);
  if(obj(m)&&obj(t)&&(b===undefined||obj(b))){const out={};new Set([...Object.keys(m),...Object.keys(t)]).forEach(k=>{const v=syncMerge(b?b[k]:undefined,m[k],t[k],k);if(v!==undefined)out[k]=v});return out}
  return t}
/* a plan as it is compared: its active floor written out into the building (objs is only a view of it) and the drawing's picture left out */
function syncNorm(p){const q=clone(p);delete q.objs;delete q._sync;/* what is on show is each window's own (492-ease-disc.js) */delete q.lookDisc;if(q.underlay)q.underlay=Object.assign({},q.underlay,{src:null});return q}
/* the same plan with its fields written in another order is no change: it was a step for Undo that did nothing, and it made a copy only looked at a plan of its own */
/* nor is an empty note or list where there was none (a plan written out once more has them): with the plan open in two windows every change came back as one, and the first Ctrl+Z after it did nothing (29 Dec 2026) */
function syncEq(a,b){if(a&&b&&typeof a==='object'&&typeof b==='object'&&!Array.isArray(a)&&!Array.isArray(b)){const q=o=>Object.fromEntries(Object.entries(o).filter(([,v])=>v!==''&&v!=null&&!(Array.isArray(v)&&!v.length)));a=q(a);b=q(b)}if(JSON.stringify(a)===JSON.stringify(b))return true;const w=v=>Array.isArray(v)?v.map(w):v&&typeof v==='object'?Object.keys(v).sort().reduce((o,k)=>{if(v[k]!==undefined)o[k]=w(v[k]);return o},{}):v;return JSON.stringify(w(a))===JSON.stringify(w(b))}
function syncBusy(t){if(t!==curTab)return !!t.aiPend;/* a preview waiting on another tab: the change is merged in once it is kept or undone, as on the plan on screen */if(SYNC.down.size||AI.pending)return true;if(typeof SU!=='undefined'&&SU&&suBusy())return true;
  const a=document.activeElement;return !!(a&&a.matches&&a.matches('input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]):not([type=file]),textarea,[contenteditable=true]'))}
function syncApply(t,text){/* a tower comes packed from storage (012-store-pack.js) */text=store.text(text);
  let raw;try{raw=JSON.parse(text)}catch(e){return}if(!raw||!Array.isArray(raw.objs))return;
  const key='osk-tab-'+t.id,sy=raw._sync||null,h=SYNC_HIST[key];delete raw._sync;
  /* already seen (this window's own save, or one merged in before) */if(sy&&sy.rev&&(sy.rev===SYNC_REV[key]||h&&h.has(sy.rev)))return;
  let theirs;try{theirs=Object.assign(blankPlan(),migratePlan(raw,true).plan)}catch(e){return}
  /* whether this tab is a copy is said by the window that wrote it */if(sy&&sy.at){if(sy.twin){t.twin=theirs.pid;t.twinKeep=sy.twin===2}else if(t.twin===theirs.pid)t.twin=null}
  const cur=t===curTab,plan=cur?S:t.S;try{syncFloorOut(plan)}catch(e){}
  const mine=syncNorm(plan),bt=sy&&sy.par&&h&&h.get(sy.par)||SYNC_BASE[key];let base;try{base=bt?syncNorm(JSON.parse(bt)):mine}catch(e){base=mine}
  /* another window put a different plan in this tab (it opened a file): show that plan, not a mix of the two. This window's plan is still in My plans */
  const swapped=!!(theirs.pid&&plan.pid&&theirs.pid!==plan.pid&&/* a copy given its own id there, or here (493-plan-guard.js), is still the same plan */!twinKin(theirs.pid,plan.pid,t)&&!twinKin(plan.pid,theirs.pid,t));
  const merged=swapped?syncNorm(theirs):syncMerge(base,mine,syncNorm(theirs));SYNC_BASE[key]=text;if(sy&&sy.rev){SYNC_REV[key]=sy.rev;syncSeen(key,sy.rev,text);t.rev=sy.rev;t.sync=sy;if(Array.isArray(sy.anc))t.anc=sy.anc;t.files=fileList(t.files,sy.files)}
  /* the floor on screen is this window's own */if(merged.bld&&mine.bld&&Array.isArray(merged.bld.levels)&&merged.bld.levels.some(l=>l.id===mine.bld.active))merged.bld.active=mine.bld.active;
  if(syncEq(merged,mine))return;
  /* the drawing under the plan: the other window's picture, or this one's if it is the same drawing (a save too big for storage leaves the picture out) */
  if(merged.underlay){const u=merged.underlay,src=theirs.underlay&&theirs.underlay.uid===u.uid&&theirs.underlay.src||plan.underlay&&plan.underlay.uid===u.uid&&plan.underlay.src||underCache[u.uid]||null;u.src=src;if(u.uid&&src)underCache[u.uid]=src;/* My plans may have it (493) */if(!src)picWant(t)}
  const into=p=>{const rf=p===S&&roofMode;Object.keys(p).forEach(k=>{if(!(k in merged))delete p[k]});Object.assign(p,merged);if(rf)p.objs=clone(p.bld.roofFit||[]);else syncFloorIn(p)};
  if(cur){histPush(t,snapState(),sy&&sy.step);into(S);blkLink(true);restoreState(snapState())/* redraws everything and autosaves the merged plan, so all windows end up the same */;renderInspector();updateHint()}
  else{const keepS=S,keepR=roofMode;let snap=null;try{S=t.S;roofMode=false;snap=snapState()}finally{S=keepS;roofMode=keepR}histPush(t,snap,sy&&sy.step);into(t.S);t.dirty=true;t.edN=(t.edN||0)+1;blkLink(true);
    if(!syncEq(syncNorm(t.S),syncNorm(theirs)))saveTabData(t,t.S);renderTabs()}
  if(Date.now()-SYNC.said>15000){SYNC.said=Date.now();toast(cur?'Updated with changes from another window':`"${(t.S||S).name}" was changed in another window`)}}
function syncTabs(){
  let idx=null;try{idx=JSON.parse(store.get('osk-tabs')||'null')}catch(e){}if(!idx||!Array.isArray(idx.ids))return;const ids=idx.ids;/* a block taken off its site here that another window has as a tab of its own is one here too */if(tabs.some(t=>t.loose&&ids.includes(t.id))){tabs.forEach(t=>{if(ids.includes(t.id))t.loose=false});blkLink();renderTabs()}
  if(ids.length===tabs.length&&ids.every((id,i)=>tabs[i].id===id))return;
  /* tabs opened in another window */
  ids.forEach(id=>{if(tabs.some(t=>t.id===id))return;const txt=store.get('osk-tab-'+id);let raw=null;try{raw=JSON.parse(txt||'null')}catch(e){}if(!raw||!Array.isArray(raw.objs))return;
    const sy=raw._sync;delete raw._sync;let pl;try{pl=Object.assign(blankPlan(),migratePlan(raw,true).plan)}catch(e){return}SYNC_BASE['osk-tab-'+id]=txt;if(sy&&sy.rev){SYNC_REV['osk-tab-'+id]=sy.rev;syncSeen('osk-tab-'+id,sy.rev,txt)}/* a copy, as that window says; and a plan already open here cannot be this new tab's */const tw=sy&&sy.twin||!pl.blocks&&planTab(pl.pid);tabs.push({id,S:pl,sel:new Set(),past:[],future:[],dirty:false,V:null,twin:tw?pl.pid:null});verTake(tabs[tabs.length-1],sy||{});if(picGone(pl))picWant(tabs[tabs.length-1])});siteTwins();blkLink();
  /* tabs closed in another window (only once that window has said so: a tab this window has just opened is not in the list yet) */
  const gone=tabs.filter(t=>!ids.includes(t.id)&&!t.loose&&store.get('osk-tab-'+t.id)==null);let curGone=false;
  gone.forEach(t=>{if(t===curTab){curGone=true;return}clearTimeout(t.asT);tabs.splice(tabs.indexOf(t),1);delete SYNC_BASE['osk-tab-'+t.id]});if(gone.length)blkLink();
  tabs.sort((a,b)=>{const i=ids.indexOf(a.id),j=ids.indexOf(b.id);return(i<0?1e9:i)-(j<0?1e9:j)});
  /* the plan on screen closes only once another tab can take its place: the tab the other window opened instead may not be stored yet, and opening a blank one here would close that one there */
  if(curGone&&planTabs().some(x=>x!==curTab)){const t=curTab,i=Math.max(0,planTabs().indexOf(t)),h=tabHost(t);lineKeep();leaveRoof();clearTimeout(asT);/* drawn here in the moment it was closed there: into My plans, as when a tab is closed here */if(t.mod&&!AI.pending&&planWork(S)&&!twinHolds(S,t)){t.owes=true;saveTabData(t,S);PLANS.flush();store.del('osk-tab-'+t.id)}if(h!==t){h.past=past;h.future=future}tabs.splice(tabs.indexOf(t),1);delete SYNC_BASE['osk-tab-'+t.id];blkLink();{const L=planTabs();applyTab(h!==t&&L.includes(h)?h:L[Math.min(i,L.length-1)])}
    toast(`"${t.S.name||'That plan'}" was closed in another window`)}
  renderTabs()}
function syncFlush(){clearTimeout(SYNC.t);SYNC.t=null;for(const[id,list]of[...SYNC.q]){const t=tabs.find(x=>x.id===id);if(!t){SYNC.q.delete(id);continue}if(syncBusy(t))continue;SYNC.q.delete(id);
    /* every copy another window wrote, in order, then what storage holds now */const now=store.get('osk-tab-'+id);if(now&&!list.includes(now))list.push(now);for(const text of list){try{syncApply(t,text)}catch(e){console.error('sync',e)}}}
  if(SYNC.q.size)SYNC.t=setTimeout(syncFlush,400)}
addEventListener('storage',e=>{if(store.off)return;const k=e.key;
  /* everything cleared in another window: this one must not write it all back */
  if(k===null||(k==='osk-tabs'&&e.newValue==null)){store.off=true;clearTimeout(asT);toast('StoreyBook was cleared in another window. Reloading…');setTimeout(()=>location.reload(),800);return}
  try{
    if(k==='osk-tabs'){syncTabs();return}
    if(k.startsWith('osk-tab-')){if(e.newValue==null)return;const id=k.slice(8);if(!tabs.some(t=>t.id===id)){syncTabs();return}{const l=SYNC.q.get(id)||[];l.push(e.newValue);SYNC.q.set(id,l)}syncFlush();return}
    if(k==='osk-prefs'&&e.newValue){const q=JSON.parse(e.newValue);delete q.wall;/* who answers is of each window: a choice or a connection made in another one never sends the words typed here to an AI that this one does not name */const w=NCP.was,bi=w?w.bi:wordsBuiltIn(),pv=aiCfg().prov,had=JSON.stringify(P.ai);Object.assign(P,q);if(P.ai){const n=P.ai.prov||AI_DEF.prov,h=w?w.prov:pv;P.ai.prov=pv;AI.far=n===h?null:{prov:n,here:h}}if(bi){WORDS.own=true;if(w)w.own=true}render();/* only shown again: a connection tried here would save, tell the other window, and so on without end */if(!AI.busy&&JSON.stringify(P.ai)!==had){AI.told=true;try{aiSetUI()}finally{AI.told=false}}return}
    if(k==='osk-lib'&&e.newValue){LIB=libFromCSV(e.newValue);try{renderLib()}catch(x){}return}
    if(k==='osk-rtpl'){const u=JSON.parse(e.newValue||'[]');if(Array.isArray(u))UTPL=u.filter(t=>t&&t.code&&Array.isArray(t.pts)&&Array.isArray(t.items));return}
    if(k==='osk-clip'){clip=null/* what was copied last, in any window, is what pastes */;return}
  }catch(err){console.error('sync',err)}});
addEventListener('pointerdown',e=>SYNC.down.add(e.pointerId),true);
{const up=e=>{SYNC.down.delete(e.pointerId);if(SYNC.q.size&&!SYNC.down.size)setTimeout(syncFlush,0)};addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true);addEventListener('blur',()=>SYNC.down.clear())}
document.addEventListener('focusout',()=>{if(SYNC.q.size)setTimeout(syncFlush,50)});
document.title=`StoreyBook ${APP_VERSION}${APP_FORK?' ('+APP_FORK+')':''}${APP_TEST?' · '+APP_TEST:''}`;
/* on the website, a newer build shows a reload banner; the single file skips this */
if(/^https?:$/.test(location.protocol)){const chk=()=>fetch('version.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{if(j&&j.v&&j.v!==APP_VERSION){const b=$('#upd');if(b){b.hidden=false;b.querySelector('b').textContent=j.v}}}).catch(()=>{});
  setTimeout(chk,2500);document.addEventListener('visibilitychange',()=>{if(!document.hidden)chk()});$('#upd-go')&&$('#upd-go').addEventListener('click',()=>location.reload());$('#upd-x')&&$('#upd-x').addEventListener('click',()=>{$('#upd').hidden=true})}
{const all=libNotes.concat(bootNotes);if(OSP_MOVED.tabs||OSP_MOVED.keys)all.unshift(`Your ${OSP_MOVED.tabs===1?'open plan':OSP_MOVED.tabs+' open plans'} and settings from StoreyBook 4.6 were brought across. 4.6 keeps its own copy.`.replace('Your 0 open plans and','Your'));if(OSP_MOVED.later)all.push(`Changes made in StoreyBook 4.6 to ${OSP_MOVED.later===1?'a plan':OSP_MOVED.later+' plans'} since the update were brought across.`);if(OSP_MOVED.both)all.push(`${OSP_MOVED.both===1?'A plan was':OSP_MOVED.both+' plans were'} changed both here and in StoreyBook 4.6. The 4.6 version is open as a tab of its own, marked (from 4.6).`);if(OSP_MOVED.missed)all.push(`${OSP_MOVED.missed} item${OSP_MOVED.missed===1?'':'s'} from 4.6 did not fit in this browser's storage and stayed with 4.6. My plans still lists every plan.`);/* what is odd in a plan is no update: its heading names the plan */const odd=bootSaid.length>1||all.length?bootSaid.flatMap(([n,N])=>N.map(q=>`"${n}": ${q}`)):bootSaid.flatMap(q=>q[1]);if(all.length)setTimeout(()=>notice('Updated to version '+APP_VERSION,all.concat(odd),''),400);else if(odd.length)setTimeout(()=>notice(bootSaid.length>1?'About your open plans':`About "${bootSaid[0][0]}"`,odd,''),400)}
/* on-screen keyboard: when it opens (the visual viewport shrinks) the field being typed in is scrolled into the part still visible, inside its own
   panel or sheet only. The page itself is never scrolled (owner's report, 21 Dec 2026, iPhone: after typing an AI request and the keyboard closing, the
   page stayed shifted up and no tap landed where it was aimed, Accept included). It used scrollIntoView, which also scrolls the page, and iOS scrolls
   the page by itself to show a field: so whenever no field is being typed in (the keyboard has gone), the page is put back to the top */
{const typing=()=>{const a=document.activeElement;return !!a&&!!a.matches&&a.matches('input,textarea,select,[contenteditable=true]')};
  const home=()=>{if(typing())return;const r=document.scrollingElement||document.documentElement;if(r.scrollTop||r.scrollLeft||window.scrollY||window.scrollX){r.scrollTop=0;r.scrollLeft=0;try{window.scrollTo(0,0)}catch(e){}}
    if(document.body.scrollTop||document.body.scrollLeft){document.body.scrollTop=0;document.body.scrollLeft=0}};
  const vv=window.visualViewport;const keep=()=>{if(!vv)return;const a=document.activeElement;if(!typing())return;const r=a.getBoundingClientRect(),top=vv.offsetTop,bot=vv.offsetTop+vv.height;if(r.bottom<=bot-8&&r.top>=top)return;
    /* scrollIntoView finds every panel or sheet that has to scroll to show the field; the page's own scroll that it also makes is taken back at once,
       so only the panels move (the check mx-ly-*-kbd-det: a Details field must stay above the keyboard on small iPads and phones) */
    const R=document.scrollingElement||document.documentElement,x0=R.scrollLeft,y0=R.scrollTop,bx=document.body.scrollLeft,by=document.body.scrollTop;
    try{a.scrollIntoView({block:'center',inline:'nearest'})}catch(e){}R.scrollTop=y0;R.scrollLeft=x0;document.body.scrollTop=by;document.body.scrollLeft=bx};
  if(vv){vv.addEventListener('resize',()=>{setTimeout(keep,50);setTimeout(keep,200);setTimeout(home,250)});vv.addEventListener('scroll',()=>setTimeout(home,250))}
  window.addEventListener('resize',()=>{setTimeout(keep,120);setTimeout(home,250)});document.addEventListener('focusin',()=>setTimeout(keep,300));document.addEventListener('focusout',()=>setTimeout(home,300))}
/* accessibility: every control gets a name (from its label row, title or placeholder) as panels are drawn,
   and closing a dialog, sheet or popover hands the focus back to the control that opened it */
{const named=new WeakSet();const nameOf=el=>{if(el.getAttribute('aria-label')||el.getAttribute('aria-labelledby'))return null;/* cheap test first: asking a control for its labels searches the whole page, which froze the app on a 20,000-row library */if(el.tagName==='BUTTON'&&el.textContent.trim())return null;if(el.labels&&el.labels.length&&el.labels[0].textContent.trim())return null;
    const t=el.getAttribute('title')||el.getAttribute('placeholder');if(t)return t;
    const row=el.closest('.set,.fld label,label,.row,.ck');const txt=row?[...row.childNodes].filter(n=>n!==el&&!(n.nodeType===1&&n.matches('input,select,textarea,button'))).map(n=>n.textContent).join(' ').replace(/\s+/g,' ').trim():'';
    return txt||(el.type==='color'?'Colour':el.dataset&&el.dataset.f?el.dataset.f:null)};
  const pass=root=>{(root.querySelectorAll?root:document).querySelectorAll('input:not([type=hidden]),select,textarea,button').forEach(el=>{if(named.has(el))return;named.add(el);const n=nameOf(el);if(n)el.setAttribute('aria-label',n.slice(0,80))})};
  let qd=false;new MutationObserver(ms=>{if(qd||ms.every(m=>m.target.closest&&m.target.closest('svg,#v3c')))return;qd=true;requestAnimationFrame(()=>{qd=false;pass(document)})}).observe(document.body,{childList:true,subtree:true});pass(document);
  let opener=null;document.addEventListener('pointerdown',e=>{const b=e.target.closest('button,[role=button]');if(b)opener=b},true);document.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){const b=document.activeElement;if(b&&b.matches&&b.matches('button'))opener=b}},true);
  /* phones: while a text field has focus the on-screen keyboard is up; the bottom bar steps aside so it cannot cover the field */
  const kbdEl=e=>e&&e.matches&&e.matches('input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]):not([type=file]),textarea,[contenteditable=true]');
  /* Safari sends no focusout when the field itself is taken off the page (a pin's reply box redrawn, the strip's box after Send), and the bottom bar stayed away for good.
     So while the bar is away, and only then, a quick look twice a second puts it back once no field has the cursor */
  let kbdT=0;const kbdWatch=()=>{clearInterval(kbdT);kbdT=setInterval(()=>{const h=document.documentElement;if(kbdEl(document.activeElement)&&h.classList.contains('kbd'))return;h.classList.remove('kbd');clearInterval(kbdT)},500)};
  let upAt=0;window.addEventListener('pointerup',()=>upAt=performance.now(),true);
  document.addEventListener('focusin',e=>{if(TOUCH&&PHONE()&&kbdEl(e.target)){document.documentElement.classList.add('kbd');kbdWatch()}});document.addEventListener('focusout',e=>{if(kbdEl(e.target))setTimeout(()=>{if(!kbdEl(document.activeElement))document.documentElement.classList.remove('kbd')},/* a press that ends the typing lands first: the bar and the panel going back moved the button from under the finger, and the first tap did nothing */performance.now()-upAt<150?120:0)});
  /* switch toggles in Settings take their name from the row text */
  $$('.set .sw input').forEach(i=>{if(!i.getAttribute('aria-label')){const t=i.closest('.set').querySelector(':scope>span');if(t)i.setAttribute('aria-label',t.textContent.trim())}});
  const dlg='.keys-modal,.pop,#msheet,#snap-modal,#plans-modal,#ctxmenu,#ai-panel';const back=new Map();
  new MutationObserver(ms=>ms.forEach(m=>{const el=m.target;if(!el.matches||!el.matches(dlg))return;if(!el.hidden){if(opener&&!el.contains(opener)){/* opened from inside a menu or sheet: focus goes back to what opened that menu */const d=opener.closest(dlg);back.set(el,d&&d!==el&&back.get(d)||opener)}}else{const o=back.get(el);if(o&&o.isConnected&&o.offsetParent&&(document.activeElement===document.body||el.contains(document.activeElement)))try{o.focus({preventScroll:true})}catch(x){}lost=performance.now()}})).observe(document.body,{attributes:true,attributeFilter:['hidden'],subtree:true});
  /* a menu or dialog closed by a tap on the plan: the tap itself then takes focus off the button that opened it and would leave it nowhere (on the page body), so it goes to the work area that was tapped. Keys keep working as before */
  let lost=0;const mainEl2=$('#main');if(mainEl2){mainEl2.tabIndex=-1;mainEl2.style.outline='none';const keep=()=>setTimeout(()=>{if(lost&&performance.now()-lost<1200&&(document.activeElement===document.body||!document.activeElement)){try{mainEl2.focus({preventScroll:true})}catch(x){}}},0);document.addEventListener('pointerup',keep,true);document.addEventListener('click',keep,true)}}
