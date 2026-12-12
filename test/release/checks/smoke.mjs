/* layer 4: one check per shipped feature. Add a row here whenever a backlog item ships; never delete one. */
import {openApp,row,click,to3D,to2D,scr,touch,ENGINE,devFile,SUKEYS,devices,flushShots,ev,n,C,mdrag,libClick,sleep,http,fs,fakeOllama,FAKE_PLAN,SESS,fakeAnthropic,fakeProxy,fakeLoop,fakeBrief} from './smoke/_lib.mjs';
export const name='smoke';
/* the helpers (ev, n, C, mdrag, libClick, sleep) and the stand-in servers (fakeOllama, fakeAnthropic, fakeProxy, fakeLoop, fakeBrief) are in smoke/_lib.mjs, shared with the checks in smoke/ */
/* every row records how long it took (ms): the time since the group started or since the group's previous row. SB_CHECK=<regex>: rows whose id does not match are not recorded */
const ids=[];let lastT=Date.now(),cur=[];const ONLY=()=>process.env.SB_CHECK?new RegExp(process.env.SB_CHECK):null;
const add=(R,id,name,pass,detail)=>{if(ids.includes(id))throw new Error('duplicate smoke id '+id);ids.push(id);const now=Date.now(),ms=now-lastT;lastT=now;const re=ONLY();if(re&&!re.test(id))return;
  const r=row(id,name,pass,detail,{ms});R.push(r);cur.push(r)};

async function desktop(b){
  const R=[];const pg=await openApp(b);const e0=()=>pg.errs.length;
  add(R,'s-desktop-clean','desktop smoke left no console errors',e0()===0,pg.errs.slice(0,5));
  await pg.ctx.close();return R}

async function phone(b){
  const R=[];const pg=await openApp(b,{phone:true});const t=await touch(pg);const e0=()=>pg.errs.length;
  const vis=s=>ev(pg,s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect();return getComputedStyle(e).display!=='none'&&!e.hidden&&r.width>0&&r.right<=innerWidth+0.5},s);
  add(R,'p-phone-clean','phone smoke left no console errors',e0()===0,pg.errs.slice(0,5));
  await pg.ctx.close();return R}

/* upgrade from 4.6: a browser that has 4.6's tabs, settings and My plans opens 5.0.0 and finds them all, and 4.6's copy is untouched */
export async function from46(b){const R=[];const ctx=await b.newContext({viewport:{width:1400,height:900}});
  try{const url=devFile(),seedUrl=url.replace(/StoreyBook v[^/]*\.html.*$/,'seed-46.html');fs.writeFileSync(decodeURIComponent(seedUrl.replace('file://','')),'<!doctype html><title>seed</title>');
    const pg=await ctx.newPage();pg.on('dialog',d=>d.accept().catch(()=>{}));const errs=[];pg.on('pageerror',e=>errs.push('PE:'+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
    await pg.goto(seedUrl);
    const plan=(id,txt,pid)=>JSON.stringify({v:6,name:txt,pid,objs:[{id:id+'t',t:'text',x:1000,y:1000,text:txt}],underlay:null,locked:false,north:0});
    await pg.evaluate(async([a,c])=>{localStorage.setItem('osp-tabs',JSON.stringify({ids:['old1','old2'],active:'old2'}));localStorage.setItem('osp-tab-old1',a);localStorage.setItem('osp-tab-old2',c);localStorage.setItem('osp-prefs',JSON.stringify({grid:500,snapSize:25}));
      await new Promise((res,rej)=>{const q=indexedDB.open('storeybook',1);q.onupgradeneeded=()=>q.result.createObjectStore('plans',{keyPath:'pid'});q.onsuccess=()=>{const db=q.result,t=db.transaction('plans','readwrite');t.objectStore('plans').put({pid:'pidStored',name:'Only in My plans',updated:Date.now(),floors:1,objs:1,items:0,rooms:0,thumb:'',size:10,data:JSON.stringify({v:6,name:'Only in My plans',pid:'pidStored',objs:[]})});t.oncomplete=()=>{db.close();res()};t.onerror=()=>rej(t.error)};q.onerror=()=>rej(q.error)})},
      [plan('a','Plan one from 4.6','pidA'),plan('b','Plan two from 4.6','pidB')]);
    await pg.goto(url,{waitUntil:'load'});await pg.waitForFunction(()=>window.__osp&&window.__osp.S,{timeout:20000});await pg.waitForTimeout(800);
    const got=await pg.evaluate(async()=>{const o=window.__osp;const names=o.tabsRaw().map(t=>t===o.curTab()?o.S().name:t.S.name);const rows=await o.PLANS.list();
      return {names,cur:o.S().name,grid:o.P().grid,snap:o.P().snapSize,myPlans:rows.map(r=>r.name),old:{tabs:localStorage.getItem('osp-tabs'),t1:!!localStorage.getItem('osp-tab-old1'),prefs:localStorage.getItem('osp-prefs')},
        oldDb:await new Promise(res=>{const q=indexedDB.open('storeybook',1);q.onsuccess=()=>{const g=q.result.transaction('plans').objectStore('plans').count();g.onsuccess=()=>{q.result.close();res(g.result)}};q.onerror=()=>res(-1)}),
        note:document.body.innerText.includes('brought across')}});
    add(R,'s-from-46','Upgrade from 4.6: both open plans come back as tabs (the one last open is on screen), the grid and snap settings carry over, My plans lists the plan kept only there, the upgrade says so once, and 4.6\'s own tabs, settings and My plans are left as they were',
      got.names.includes('Plan one from 4.6')&&got.names.includes('Plan two from 4.6')&&got.cur==='Plan two from 4.6'&&got.grid===500&&got.snap===25&&got.myPlans.includes('Only in My plans')&&got.note&&got.old.t1&&JSON.parse(got.old.tabs).ids.length===2&&JSON.parse(got.old.prefs).grid===500&&got.oldDb===1,got);
    /* a second start does not copy anything again: no duplicate tabs, and a tab closed in 5.0.0 stays closed */
    await pg.evaluate(()=>{const o=window.__osp;const t=o.tabsRaw().find(t=>(t===o.curTab()?o.S():t.S).name==='Plan one from 4.6');document.querySelector(`#ptabs [data-tab-close="${t.id}"]`).click()});await pg.waitForTimeout(900);const closed=await pg.evaluate(()=>window.__osp.tabsRaw().length);
    await pg.reload({waitUntil:'load'});await pg.waitForFunction(()=>window.__osp&&window.__osp.S,{timeout:20000});await pg.waitForTimeout(500);
    const again=await pg.evaluate(c=>{const o=window.__osp;return {tabsAfterClose:c,names:o.tabsRaw().map(t=>t===o.curTab()?o.S().name:t.S.name),note:document.body.innerText.includes('brought across')}},closed);
    add(R,'s-from-46-once','Upgrade from 4.6 happens once: after a reload a tab closed in 5.0.0 stays closed, nothing is duplicated and the note does not come back',again.tabsAfterClose===1&&!again.names.includes('Plan one from 4.6')&&again.names.filter(n=>n==='Plan two from 4.6').length===1&&!again.note,again);
    /* a 4.6 window left open after the update keeps working: its later change comes in on the next start; once the plan has been edited here too, the next 4.6 change comes in as a tab of its own */
    const restart=async()=>{await pg.goto(url,{waitUntil:'load'});await pg.waitForFunction(()=>window.__osp&&window.__osp.S,{timeout:20000});await pg.waitForTimeout(600)};
    const tabsNow=()=>pg.evaluate(()=>{const o=window.__osp;return o.tabsRaw().map(t=>{const S=t===o.curTab()?o.S():t.S;return {name:S.name,texts:S.objs.filter(x=>x.t==='text').map(x=>x.text)}})});
    await pg.goto(seedUrl);await pg.evaluate(t=>localStorage.setItem('osp-tab-old2',t),plan('b','Plan two from 4.6','pidB').replace('"Plan two from 4.6"}]','"Plan two, changed in 4.6"}]'));
    await restart();const t1=await tabsNow();const n1=await pg.evaluate(()=>document.body.innerText.includes('since the update were brought across'));
    add(R,'s-from-46-later','Upgrade from 4.6: a change made later in a 4.6 window left open replaces the copy here (not edited here) on the next start, with a note',t1.some(t=>t.texts.includes('Plan two, changed in 4.6'))&&t1.length===1&&n1,{tabs:t1,note:n1});
    await pg.evaluate(()=>{const o=window.__osp;o.setSel([o.S().objs[0].id]);document.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true,cancelable:true}))});await pg.waitForTimeout(900);
    await pg.goto(seedUrl);await pg.evaluate(t=>localStorage.setItem('osp-tab-old2',t),plan('b','Plan two from 4.6','pidB').replace('"Plan two from 4.6"}]','"Changed again in 4.6"}]'));
    await restart();const t2=await tabsNow();
    add(R,'s-from-46-both-sides','Upgrade from 4.6: a plan changed both here and later in 4.6 keeps this copy and gains the 4.6 version as a tab marked (from 4.6)',t2.length===2&&t2.some(t=>t.texts.includes('Plan two, changed in 4.6'))&&t2.some(t=>/\(from 4\.6\)$/.test(t.name)&&t.texts.includes('Changed again in 4.6')),{tabs:t2});
    await restart();const t3=await tabsNow();
    add(R,'s-from-46-steady','Upgrade from 4.6: with nothing new in 4.6, another start changes nothing',JSON.stringify(t3)===JSON.stringify(t2),{tabs:t3});
    add(R,'s-from-46-clean','Upgrade from 4.6: no console or page errors',!errs.length,errs.slice(0,3));
    /* Walk from 3D asks where to stand with a crosshair; leaving that pick with Esc or the Walk button gives the Select cursor back (found by the Safari chaos run, seed 677468090) */
    await pg.evaluate(()=>window.__osp.setTool('select'));await pg.click('#v3d');await pg.waitForTimeout(600);await pg.click('#b-walk');await pg.waitForTimeout(300);
    const pick=await pg.evaluate(()=>({pick:window.__osp.walkPick(),cur:document.querySelector('#plan').style.cursor}));await pg.keyboard.press('Escape');await pg.waitForTimeout(150);
    const esc=await pg.evaluate(()=>({pick:window.__osp.walkPick(),cur:document.querySelector('#plan').style.cursor}));await pg.click('#b-walk');await pg.waitForTimeout(150);await pg.click('#b-walk');await pg.waitForTimeout(150);
    const btn=await pg.evaluate(()=>({pick:window.__osp.walkPick(),cur:document.querySelector('#plan').style.cursor}));
    add(R,'s-walkpick-cursor','Walk from 3D shows the crosshair to pick where to stand; Esc, or the Walk button pressed again, ends the pick and the plan shows the Select cursor again',pick.pick&&pick.cur==='crosshair'&&!esc.pick&&esc.cur==='default'&&!btn.pick&&btn.cur==='default',{pick,esc,btn});
    /* iPad: Settings opened while the AI panel shows closes the panel, so Settings is not hidden underneath it */
    await pg.evaluate(()=>document.querySelector('#b-ai, #m-ai').click());await pg.waitForTimeout(300);const aiOpen=await pg.evaluate(()=>!document.querySelector('#ai-panel').hidden);
    await pg.click('#b-set');await pg.waitForTimeout(200);const after=await pg.evaluate(()=>{const s=document.querySelector('#pop-set').getBoundingClientRect();const e=document.elementFromPoint(s.left+s.width/2,s.top+40);return {ai:!document.querySelector('#ai-panel').hidden,set:!document.querySelector('#pop-set').hidden,onTop:!!(e&&e.closest('#pop-set'))}});
    await pg.click('#b-set');
    add(R,'s-ai-then-settings','Settings opened while the AI panel shows closes the panel and shows Settings on top',aiOpen&&!after.ai&&after.set&&after.onTop,{aiOpen,...after});
    /* the + button always adds a tab, even when the open plan is still empty; a second empty plan is numbered */
    const before=await pg.evaluate(()=>window.__osp.tabsRaw().length);await pg.click('#ptab-add');await pg.waitForTimeout(150);await pg.click('#ptab-add');await pg.waitForTimeout(150);
    const tb=await pg.evaluate(()=>{const o=window.__osp;return o.tabsRaw().map(t=>t===o.curTab()?o.S().name:t.S.name)});
    add(R,'s-new-tabs','The + button adds a new tab each time, even when the open plan is still empty, and a second empty plan is named Untitled plan 2',tb.length===before+2&&tb.includes('Untitled plan')&&tb.includes('Untitled plan 2'),{before,tabs:tb});
    /* a browser that already used the 5.0.0 test builds keeps them and gains 4.6's tabs; its own settings win */
    const ctx2=await b.newContext({viewport:{width:1400,height:900}});try{const p2=await ctx2.newPage();p2.on('dialog',d=>d.accept().catch(()=>{}));await p2.goto(seedUrl);
      await p2.evaluate(([a,c])=>{localStorage.setItem('osk-tabs',JSON.stringify({ids:['new1'],active:'new1'}));localStorage.setItem('osk-tab-new1',c);localStorage.setItem('osk-prefs',JSON.stringify({grid:1000}));
        localStorage.setItem('osp-tabs',JSON.stringify({ids:['old1'],active:'old1'}));localStorage.setItem('osp-tab-old1',a);localStorage.setItem('osp-prefs',JSON.stringify({grid:500}))},[plan('a','Plan from 4.6','pidA'),plan('n','Plan from a test build','pidN')]);
      await p2.goto(url,{waitUntil:'load'});await p2.waitForFunction(()=>window.__osp&&window.__osp.S,{timeout:20000});await p2.waitForTimeout(500);
      const both=await p2.evaluate(()=>{const o=window.__osp;return {names:o.tabsRaw().map(t=>t===o.curTab()?o.S().name:t.S.name),cur:o.S().name,grid:o.P().grid}});
      add(R,'s-from-46-both','Upgrade from 4.6 in a browser that used the 5.0.0 test builds: the test-build tab stays (and stays on screen), the 4.6 tab is added, and the 5.0.0 settings are kept',both.names.length===2&&both.names.includes('Plan from 4.6')&&both.cur==='Plan from a test build'&&both.grid===1000,both)}finally{await ctx2.close()}
  }catch(e){add(R,'s-from-46','Upgrade from 4.6 check ran',false,String(e&&e.stack||e).slice(0,400))}
  finally{await ctx.close()}return R}
/* iPad: the − and + buttons on number fields never cover the number, the whole number shows, and a tap on the number goes into the field (found on an iPad, 26 Nov 2026: the buttons covered the number and a tap pressed −) */
export async function ipadSteppers(b){const R=[];const ctx=await b.newContext({viewport:{width:1194,height:834},deviceScaleFactor:1,isMobile:ENGINE==='chromium',hasTouch:true,userAgent:'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'});
  try{const pg=await ctx.newPage();pg.ctx=ctx;const errs=[];pg.on('pageerror',e=>errs.push('PE:'+e.message));await pg.goto(devFile(),{waitUntil:'load'});await pg.waitForFunction(()=>window.__osp&&window.__osp.S,{timeout:20000});
    await pg.evaluate(()=>document.querySelector('#m-sample').click());await pg.waitForTimeout(400);
    const res={};for(const k of ['room','item']){await pg.evaluate(k=>{const o=window.__osp;const x=o.S().objs.find(q=>q.t===k);o.setSel([x.id]);if(!o.P().insp)document.querySelector('#t-insp')?.click();document.querySelector('#tab-sel')?.click()},k);await pg.waitForTimeout(300);
      res[k]=await pg.evaluate(()=>{const ls=[...document.querySelectorAll('#d-insp label.has-stp')].filter(l=>l.offsetParent);return {touch:document.documentElement.classList.contains('touch'),n:ls.length,bad:ls.map(l=>{const i=l.querySelector('input'),r=i.getBoundingClientRect(),s=l.querySelector('.stp').getBoundingClientRect();const over=!(s.top>=r.bottom-1||s.left>=r.right-1||s.right<=r.left+1||s.bottom<=r.top+1);const cut=i.scrollWidth>i.clientWidth+1;return over||cut?(l.childNodes[0].textContent.trim()+(over?' covered':'')+(cut?' cut off':'')):null}).filter(Boolean)}})}
    const p=await pg.evaluate(()=>{const l=[...document.querySelectorAll('#d-insp label.has-stp')].find(l=>l.offsetParent);const i=l.querySelector('input');i.scrollIntoView({block:'center'});const r=i.getBoundingClientRect();window.__probe=i;return [r.left+r.width/2,r.top+r.height/2,i.value]});
    const {tap}=await touch(pg);await tap(p[0],p[1]);await pg.waitForTimeout(400);
    const tapped=await pg.evaluate(v=>({focused:document.activeElement===window.__probe,value:window.__probe.value,unchanged:window.__probe.value===v}),p[2]);
    add(R,'s-ipad-steppers','iPad: on every number field in Details (room and desk) the − and + buttons sit clear of the number, the whole number shows, and a tap on the number goes into the field without changing it',res.room.touch&&res.room.n>0&&res.item.n>0&&!res.room.bad.length&&!res.item.bad.length&&(ENGINE!=='chromium'/* only Chromium gives the tests real touch input; a made-up touch event never focuses a field in any browser */||tapped.focused)&&tapped.unchanged&&!errs.length,{...res,tapped,errs:errs.slice(0,2)});
    /* placing from the library with a finger leaves no preview behind beside the item just placed */
    await pg.evaluate(()=>{window.__osp.setSel([]);const r=[...document.querySelectorAll('#lib-list .lib-row')].find(x=>x.offsetParent);r&&r.click()});await pg.waitForTimeout(200);
    const n0=await pg.evaluate(()=>window.__osp.S().objs.length);const pp=await pg.evaluate(()=>{const r=document.querySelector('#plan').getBoundingClientRect();return [r.left+r.width*0.5,r.top+r.height*0.85]});await tap(pp[0],pp[1]);await pg.waitForTimeout(300);
    const gh=await pg.evaluate(()=>({n:window.__osp.S().objs.length,ghosts:document.querySelectorAll('#plan .it.ghost').length}));
    add(R,'s-touch-place-ghost','iPad: placing an item with a finger leaves no preview of it behind once the finger lifts',gh.n===n0+1&&gh.ghosts===0,{n0,...gh});
  }catch(e){add(R,'s-ipad-steppers','iPad steppers check ran',false,String(e&&e.stack||e).slice(0,300))}finally{await ctx.close()}return R}
/* a room drawn round smaller rooms does not cover them: they stay drawn on top and a click inside one selects it (found on an iPad, 26 Nov 2026) */
export async function roomOrder(b){const R=[];const ctx=await b.newContext({viewport:{width:1300,height:850}});
  try{const pg=await ctx.newPage();await pg.goto(devFile(),{waitUntil:'load'});await pg.waitForFunction(()=>window.__osp&&window.__osp.S,{timeout:20000});
    await pg.evaluate(()=>{const o=window.__osp,p=document.querySelector('#plan').getBoundingClientRect();const k=Math.min(p.width*0.62/30000,p.height*0.8/27000);o.V.k=k;o.V.x=15000-(p.width/2)/k;o.V.y=12000-(p.height/2)/k;o.render()});
    const w2s=(wx,wy)=>pg.evaluate(([wx,wy])=>{const o=window.__osp,V=o.V,r=document.querySelector('#plan').getBoundingClientRect();return [r.left+(wx-V.x)*V.k,r.top+(wy-V.y)*V.k]},[wx,wy]);
    const room=async(a,c)=>{await pg.evaluate(()=>window.__osp.setTool('room'));const p=await w2s(...a),q=await w2s(...c);await pg.mouse.move(p[0],p[1]);await pg.mouse.down();for(let i=1;i<=8;i++){await pg.mouse.move(p[0]+(q[0]-p[0])*i/8,p[1]+(q[1]-p[1])*i/8);await pg.waitForTimeout(15)}await pg.mouse.up();await pg.waitForTimeout(200)};
    await room([8000,6000],[14000,11000]);await room([6000,4000],[24000,14000]);await pg.evaluate(()=>window.__osp.setTool('select'));
    const p=await pg.evaluate(()=>{const o=window.__osp;const sm=o.S().objs.find(q=>q.t==='room'&&q.name==='Room 1');const r=document.querySelector(`#L-rooms [data-id="${sm.id}"]`).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});const got=await pg.evaluate(([x,y])=>{const o=window.__osp;const small=o.S().objs.find(q=>q.t==='room'&&q.name==='Room 1');const e=document.elementFromPoint(x,y);return {top:e&&e.closest('[data-id]')?e.closest('[data-id]').dataset.id:null,small:small&&small.id,rooms:o.S().objs.filter(q=>q.t==='room').length}},p);
    await pg.mouse.click(p[0],p[1]);await pg.waitForTimeout(150);const picked=await pg.evaluate(()=>window.__osp.sel());
    add(R,'s-room-order','A room drawn round a smaller room leaves the smaller one drawn on top, and a click inside it selects the smaller room',got.rooms===2&&got.top===got.small&&picked.length===1&&picked[0]===got.small,{...got,picked});
    /* the key-set card: each button shows that set's keys; nothing changes until Confirm */
    await pg.evaluate(()=>window.__osp.suSheet(true));await pg.waitForTimeout(150);const before=await pg.evaluate(()=>window.__osp.suOn());
    const shows=async k=>{await pg.click(`#su-modal [data-su=${k}]`);await pg.waitForTimeout(100);return pg.evaluate(()=>({sel:[...document.querySelectorAll('#su-modal tbody tr')].find(r=>r.cells[0].textContent==='Select').cells[1].textContent,ok:document.querySelector('#su-modal [data-su=ok]').textContent,su:window.__osp.suOn()}))};
    const vsu=await shows('su'),vsb=await shows('sb');await pg.click('#su-modal [data-su=ok]');await pg.waitForTimeout(100);const after=await pg.evaluate(()=>({su:window.__osp.suOn(),open:!document.querySelector('#su-modal').hidden}));
    add(R,'s-keyset-card','Key-set card: SketchUp keys shows Space for Select, StoreyBook keys shows V, nothing changes until Confirm, and Confirm StoreyBook keys turns them on and closes the card',vsu.sel==='Space'&&vsb.sel==='V'&&vsu.su===before&&vsb.su===before&&/Confirm StoreyBook keys/.test(vsb.ok)&&after.su===false&&!after.open,{before,vsu,vsb,after});
  }catch(e){add(R,'s-room-order','Room order check ran',false,String(e&&e.stack||e).slice(0,300))}finally{await ctx.close()}return R}
/* Push/Pull in the Building view: pressing on a storey and dragging up raises that floor only (27 Nov 2026) */
export async function ppFloors(b){const R=[];const ctx=await b.newContext({viewport:{width:1300,height:850}});
  try{const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push('PE:'+e.message));await pg.goto(devFile(),{waitUntil:'load'});await pg.waitForFunction(()=>window.__osp&&window.__osp.S,{timeout:20000});
    await pg.evaluate(()=>document.querySelector('#m-sample').click());await pg.waitForTimeout(400);
    await pg.evaluate(()=>{if(window.__osp.P().insp===false)document.querySelector('#t-insp').click();document.querySelector('#tab-bld').click()});await pg.waitForTimeout(200);
    await pg.click('#p-bld [data-bb="addL"]');await pg.waitForTimeout(300);
    const before=await pg.evaluate(()=>{const S=window.__osp.S();return S.bld.levels.map(l=>l.ceiling!=null&&l.ceiling!==''?+l.ceiling:+S.bld.ceiling)});
    await pg.click('#vbld');await pg.waitForFunction(()=>{const T=window.__osp.T3();return T&&T.bldPick&&T.bldPick.length>=2},{timeout:30000});await pg.waitForTimeout(600);
    await pg.evaluate(()=>window.__osp.setTool('su-push'));
    const pt=await pg.evaluate(()=>{const T=window.__osp.T3(),cv=document.querySelector('#v3c').getBoundingClientRect();const b=T.bldPick.find(x=>x.id===window.__osp.S().bld.levels[1].id);const p=b.mesh.position.clone().project(T.camera);return [cv.left+(p.x+1)/2*cv.width,cv.top+(1-p.y)/2*cv.height]});
    await pg.mouse.move(pt[0],pt[1]);await pg.mouse.down();for(let i=1;i<=10;i++){await pg.mouse.move(pt[0],pt[1]-i*8);await pg.waitForTimeout(30)}await pg.mouse.up();await pg.waitForTimeout(500);
    const after=await pg.evaluate(()=>{const S=window.__osp.S();return S.bld.levels.map(l=>l.ceiling!=null&&l.ceiling!==''?+l.ceiling:+S.bld.ceiling)});
    add(R,'s-pp-floors','Push/Pull in the Building view: pressing on the second floor and dragging up raises that floor\'s height and leaves the first floor as it was',before.length===2&&after[1]>before[1]&&after[0]===before[0]&&!errs.length,{before,after,errs:errs.slice(0,2)});
  }catch(e){add(R,'s-pp-floors','Push/Pull floors check ran',false,String(e&&e.stack||e).slice(0,300))}finally{await ctx.close()}return R}
/* the tutorial and the Walls tool on an iPad, by touch and with a pen (found on an iPad Pro with an Apple Pencil, 27 Nov 2026): the chapter list scrolls
   and fits; every step's ring is on its control and in view (the dock scrolls sideways when the iPad is upright); walls drawn by tapping two ends and
   Done; a hand resting on the glass while the pen draws neither moves the plan nor eats the pen's tap; the Name step leaves Walls and has a Rename
   button; Do it for me on the room-turning step works after the room was turned by hand; the top bar's Tutorial button offers to carry on */
export async function ipadTutorial(b){const R=[];const out={};
  for(const [vw,vh] of [[1366,1024],[1024,1366]]){const ctx=await b.newContext({viewport:{width:vw,height:vh},deviceScaleFactor:1,isMobile:ENGINE==='chromium'&&!process.env.SB_SYNTH,hasTouch:true});const o={};
  try{const pg=await ctx.newPage();pg.ctx=ctx;const errs=[];pg.on('pageerror',e=>errs.push('PE:'+e.message));pg.on('dialog',d=>d.accept().catch(()=>{}));await pg.goto(devFile(),{waitUntil:'load'});await pg.waitForFunction(()=>window.__osp&&window.__osp.S,{timeout:20000});await pg.waitForTimeout(300);
    const t=await touch(pg);const ctr=s=>ev(pg,s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]},s);const tapS=async s=>{const p=await ctr(s);if(!p)throw new Error('no '+s);await t.tap(p[0],p[1]);await pg.waitForTimeout(150)};
    const step=async n=>{for(let k=0;k<n;k++){const i0=await ev(pg,()=>window.__osp.TUT().i);await ev(pg,()=>window.__osp.tutAuto());for(let j=0;j<40;j++){await pg.waitForTimeout(100);if(await ev(pg,i=>window.__osp.TUT().i>i,i0))break}}};
    /* the chapter list from the top bar: fits the screen and its last chapter can be scrolled to by finger */
    await tapS('#b-tut');await pg.waitForTimeout(300);
    o.menu=await ev(pg,()=>{const m=document.querySelector('#tut-menu'),c=m.querySelector('.tut-mc').getBoundingClientRect(),l=m.querySelector('.tut-ml');return {open:!m.hidden,fits:c.top>=0&&c.bottom<=innerHeight,n:m.querySelectorAll('.tut-ch').length,over:l.scrollHeight>l.clientHeight}});
    if(o.menu.over){const p=await ctr('#tut-menu .tut-ml');await t.drag([p[0],p[1]+150],[p[0],p[1]-250]);await pg.waitForTimeout(400);/* the made-up touch of the other engines cannot scroll a list: there the list is scrolled directly, and the check is that its last chapter can be reached */if(ENGINE!=='chromium'||process.env.SB_SYNTH)await ev(pg,()=>{const l=document.querySelector('#tut-menu .tut-ml');if(l)l.scrollTop=l.scrollHeight})}
    o.menu.last=await ev(pg,()=>{const l=document.querySelector('#tut-menu .tut-ml'),r=[...l.querySelectorAll('.tut-ch')].pop().getBoundingClientRect(),q=l.getBoundingClientRect();return r.bottom<=q.bottom+1&&r.top>=q.top-1});
    await ev(pg,()=>{document.querySelector('#tut-menu .tut-ml').scrollTop=0});await tapS('#tut-menu [data-tc="0"]');await pg.waitForTimeout(400);o.menu.started=await ev(pg,()=>window.__osp.TUT().on&&window.__osp.TUT().ch===0);
    /* every step's ring sits on a control that is in view and not clipped */
    const chs=await ev(pg,()=>window.__osp.tutChapters());const off=[];let rings=0;o.keys=[];
    for(let c=0;c<chs.length;c++){await ev(pg,c=>window.__osp.tutStart(c),c);await pg.waitForTimeout(300);
      for(let i=0;i<chs[c];i++){await pg.waitForTimeout(150);const r=await ev(pg,()=>{const o=window.__osp;o.tutTick();const hl=document.querySelector('.tut-hl');if(!hl)return null;const q=hl.getBoundingClientRect();if(q.left<0||q.top<0||q.right>innerWidth||q.bottom>innerHeight)return 'off screen';
          for(let a=hl.parentElement;a&&a!==document.body;a=a.parentElement){const cs=getComputedStyle(a);if(/(auto|scroll|hidden)/.test(cs.overflowX+cs.overflowY)){const b=a.getBoundingClientRect();if(q.left<b.left-1||q.right>b.right+1||q.top<b.top-1||q.bottom>b.bottom+1)return 'clipped by '+(a.id||a.className)}}
          const top=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);if(top&&!hl.contains(top)&&!top.contains(hl))return 'under '+(top.id||top.className);return 'ok'});
        if(r==='ok')rings++;else if(r)off.push((c+1)+'.'+(i+1)+' '+r);
        /* no step asks a touch user for a key they have no keyboard for */
        {const kb=await ev(pg,()=>{const t=document.querySelector('#tut');return t&&/<kbd>(Enter|Esc|Ctrl|Shift|Alt|Space|Tab|PageUp|PageDown|W A S D)[^<]*<\/kbd>|press <kbd>|key <kbd>/.test(t.innerHTML)?document.querySelector('#tut h4').textContent:null});if(kb)o.keys.push((c+1)+'.'+(i+1)+' '+kb)}
        {const w=await ev(pg,()=>{const t=document.querySelector('#tut');if(!t)return null;const c=t.cloneNode(true);c.querySelectorAll('button').forEach(b=>b.remove());const m=/\b(click\w*|double-click\w*|right-click\w*|wheel|right button|mouse)\b/i.exec(c.textContent);return m?document.querySelector('#tut h4').textContent+': "'+m[0]+'"':null});if(w){o.words=o.words||[];o.words.push((c+1)+'.'+(i+1)+' '+w)}}await step(1)}}
    o.rings=rings;o.off=off.slice(0,5);await ev(pg,()=>{const o=window.__osp;o.tutExit();o.TUT().pid=null;delete o.P().tut.last});
    /* chapter 1 by touch: Walls, two taps, Done */
    await ev(pg,()=>window.__osp.tutStart(0));await pg.waitForTimeout(300);await step(3);
    await tapS('.dock [data-tool="poly"]');const A=await scr(pg,8000,0),B=await scr(pg,8000,8000);await t.tap(A[0],A[1]+1);await pg.waitForTimeout(120);
    o.oneDone=await ev(pg,()=>{document.querySelector('#polybar [data-pb="done"]').click();return {pts:(window.__osp.polyPts()||[]).length,walls:window.__osp.S().objs.filter(x=>x.t==='wall').length}});
    await t.tap(B[0],B[1]-1);await pg.waitForTimeout(120);await tapS('#polybar [data-pb="done"]');await pg.waitForTimeout(1400);
    o.wall=await ev(pg,()=>{const w=window.__osp.S().objs.filter(x=>x.t==='wall');return {n:w.length,pts:w[0]&&w[0].pts.map(p=>p.map(Math.round)),step:document.querySelector('#tut h4').textContent}});
    await step(1);o.name=await ev(pg,()=>({tool:document.querySelector('.dock [data-tool].on').dataset.tool,step:document.querySelector('#tut h4').textContent,btn:[...document.querySelectorAll('#tut [data-ta="btn"]')].map(x=>x.textContent).join()}));
    await tapS('#tut [data-ta="btn"]');o.name.focus=await ev(pg,()=>!!document.activeElement&&document.activeElement.matches('#p-sel [data-f="name"]'));await pg.keyboard.type('Boardroom');
    {const p=await scr(pg,4000,5000);await t.tap(p[0],p[1])}await pg.waitForTimeout(1400);o.name.after=await ev(pg,()=>({names:window.__osp.S().objs.filter(x=>x.t==='room').map(x=>x.name),step:document.querySelector('#tut h4').textContent}));
    /* a pen draws a wall while a hand rests on the glass and the pen hovers across it */
    {/* the pen: real pen input in Chromium; in the other engines, pen pointer events made in the page */
      const REAL=ENGINE==='chromium'&&!process.env.SB_SYNTH;const cdp=REAL?await ctx.newCDPSession(pg):null;const pen=async(x,y,press)=>{if(REAL){for(const type of press?['mouseMoved','mousePressed','mouseReleased']:['mouseMoved'])await cdp.send('Input.dispatchMouseEvent',{type,x,y,button:type==='mouseMoved'?'none':'left',clickCount:1,pointerType:'pen'})}
        else await ev(pg,([x,y,press])=>{const t=document.elementFromPoint(x,y)||document.body;const E=(n,btn,bs)=>t.dispatchEvent(new PointerEvent(n,{bubbles:true,cancelable:true,composed:true,pointerId:77,pointerType:'pen',isPrimary:true,clientX:x,clientY:y,button:btn,buttons:bs}));E('pointermove',-1,0);if(press){E('pointerdown',0,1);E('pointerup',0,0);t.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,clientX:x,clientY:y}))}},[x,y,press]);await pg.waitForTimeout(40)};
      await ev(pg,()=>{const o=window.__osp;o.tutExit();o.newTab(o.blankPlan());o.setTool('poly')});await pg.waitForTimeout(250);const v0=await ev(pg,()=>({...window.__osp.view()})),pc=await ev(pg,()=>{const r=document.querySelector('#plan').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}),a=[pc[0]-200,pc[1]-100],c=[pc[0]+200,pc[1]-100];
      await pen(a[0],a[1],true);await t.T('touchStart',[[a[0]+60,a[1]+260]]);for(let k=1;k<=6;k++)await pen(a[0]+(c[0]-a[0])*k/6,a[1]+30,false);await pen(c[0],c[1],true);await t.T('touchEnd',[]);
      o.pen=await ev(pg,([v0,a,c])=>{const o=window.__osp,v=o.view(),r=document.querySelector('#plan').getBoundingClientRect(),W=q=>[v0.x+(q[0]-r.left)/v0.k,v0.y+(q[1]-r.top)/v0.k];const pts=o.polyPts()||[];
        return {n:pts.length,near:pts.length===2&&[a,c].every((q,i)=>Math.hypot(W(q)[0]-pts[i][0],W(q)[1]-pts[i][1])<30/v0.k+260),moved:Math.abs(v.x-v0.x)+Math.abs(v.y-v0.y)>1}},[v0,a,c]);await pg.keyboard.press('Escape')}
    /* the room-turning step after the room was turned by hand */
    await ev(pg,()=>window.__osp.tutStart(2));await pg.waitForTimeout(300);await step(5);
    o.turn=await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms));const h=document.querySelector('#tut h4').textContent;const m=o.S().objs.find(x=>x.t==='room'&&x.pts.some(p=>p[0]===12000)&&x.pts.some(p=>p[1]===0)&&x.pts.length===4&&Math.abs(x.pts[0][0]-x.pts[2][0])<=4000&&Math.abs(x.pts[0][1]-x.pts[2][1])<=4000);/* the meeting room, not the part of the office the partition split off (8 m deep) */
      o.setTool('su-rotate');o.suRotStart([m.id],[10000,2000]);o.suRotRef([11000,2000]);o.suRotApply(45);o.suRotCommit();o.setTool('select');await w(400);const i0=o.TUT().i;o.tutAuto();await w(1500);return {h,moved:o.TUT().i>i0,back:m.pts.map(p=>p.map(Math.round)).join(' ')}});
    /* carry on where it was left: the top bar's button offers the step */
    await ev(pg,()=>window.__osp.tutExit());await tapS('#b-tut');await pg.waitForTimeout(300);o.cont=await ev(pg,()=>{const b=document.querySelector('#tut-menu [data-tc="go"]');return b?b.textContent:null});
    await tapS('#tut-menu [data-tc="go"]');await pg.waitForTimeout(600);o.resumed=await ev(pg,()=>({ch:window.__osp.TUT().ch,i:window.__osp.TUT().i,on:window.__osp.TUT().on}));await ev(pg,()=>window.__osp.tutExit());
    /* the Measurements box by touch: tapped after a move, a typed 1000 and Done makes the move exactly 1,000 mm; Copy shows while moving and turns copying on */
    o.vcb=await ev(pg,()=>{const o=window.__osp;o.tutExit();o.newTab(o.blankPlan());return 1});await pg.waitForTimeout(300);
    o.vcb=await ev(pg,()=>{const o=window.__osp,S=o.S();const d={id:'vd'+Date.now(),t:'item',cat:'Workstation',name:'Desk',x:2000,y:2000,w:1600,h:800,rot:0};S.objs.push(d);o.setTool('su-move');o.suMoveStart([d.id],[d.x,d.y]);const v=document.querySelector('#vcb'),c=v&&v.querySelector('.cp');return {id:d.id,shown:!!v&&!v.hidden,copyShown:!!c&&!c.hidden}});
    await tapS('#vcb .cp');o.vcb.copyOn=await ev(pg,()=>{const m=window.__osp.SU().mv;return !!(m&&m.copy)});
    await ev(pg,()=>{const o=window.__osp;o.suCopyToggle();o.suMoveApply([0,500]);o.suMoveCommit()});await pg.waitForTimeout(200);
    await tapS('#vcb');o.vcb.input=await ev(pg,()=>!!document.activeElement&&document.activeElement.matches('#vcb input'));await pg.keyboard.type('1000');await pg.keyboard.press('Enter');await pg.waitForTimeout(300);
    o.vcb.after=await ev(pg,id=>{const o=window.__osp,d=o.S().objs.find(x=>x.id===id);return d?Math.round(Math.hypot(d.x-2000,d.y-2000)):null},o.vcb.id);
    /* a keyboard attached (a key pressed outside a text box): the key hints come back */
    await ev(pg,()=>document.activeElement&&document.activeElement.blur());await pg.keyboard.press('Shift');await ev(pg,()=>{const o=window.__osp;o.tutExit();o.tutStart(0)});await pg.waitForTimeout(300);await step(1);
    o.kbHint=await ev(pg,()=>/key <kbd>/.test((document.querySelector('#tut')||{}).innerHTML||'')||!window.__osp.suOn());await ev(pg,()=>window.__osp.tutExit());
    o.errs=errs.slice(0,3);out[vw+'x'+vh]=o;
  }catch(e){out[vw+'x'+vh]=Object.assign(o,{err:String(e&&e.stack||e).slice(0,300)})}finally{await ctx.close()}}
  const ok=o=>o&&!o.err&&o.menu.open&&o.menu.fits&&o.menu.n===10&&o.menu.last&&o.menu.started&&o.rings>=60&&!o.off.length&&o.oneDone.pts===1&&o.oneDone.walls===0&&o.wall.n===1&&JSON.stringify(o.wall.pts)==='[[8000,0],[8000,8000]]'&&o.wall.step==='Split off the meeting room'
    &&o.name.tool==='select'&&o.name.step==='Name the room'&&o.name.btn==='Rename'&&o.name.focus&&o.name.after.names.includes('Boardroom')&&o.name.after.step==='Measure it'&&o.pen.n===2&&o.pen.near&&!o.pen.moved
    &&o.turn.h==='Turn a room with its grip'&&o.turn.moved&&o.turn.back.split(' ').sort().join(' ')==='12000,0 12000,4000 8000,0 8000,4000'&&/^Continue chapter 3, step 7/.test(o.cont||'')&&o.resumed.on&&o.resumed.ch===2&&o.resumed.i===6&&!o.keys.length&&o.vcb.shown&&o.vcb.copyShown&&o.vcb.copyOn&&o.vcb.input&&o.vcb.after===1000&&o.kbHint&&!o.errs.length;
  add(R,'s-ipad-tut','iPad (landscape and upright), by touch: the top bar\'s Tutorial button opens the chapter list, which fits the screen and scrolls to its last chapter; every step\'s ring is on its control, in view and not clipped or covered; Walls by two taps and Done draws the wall (Done after one tap keeps the point and draws nothing); the Name step starts in Select with a Rename button that opens the name, and a typed name moves it on; a pen drawing while a hand rests on the glass and the pen hovers keeps both points and does not move the plan; Do it for me on the room-turning step works after the room was turned by hand; the button then offers Continue chapter 3, step 7 and carries on there; no step asks for a key (Enter, Esc, Ctrl and so on); the Measurements box shows with a Copy button while moving, and tapping it, typing 1000 and Done makes the move exactly 1,000 mm; once a key is pressed outside a text box (a keyboard is attached), the key hints show again',
    ok(out['1366x1024'])&&ok(out['1024x1366']),out);
  /* audit X9: the Orbit step told iPad users to roll a wheel and drag with the right button, and thirteen steps still said Click */
  add(R,'s-ux-tut-touch','iPad (landscape and upright), every tutorial step: none tells a touch user to click, roll a wheel, or use the mouse or its right button',['1366x1024','1024x1366'].every(k=>out[k]&&!out[k].err&&out[k].rings>=60&&!(out[k].words||[]).length),{words:[].concat(...['1366x1024','1024x1366'].map(k=>(out[k]&&out[k].words)||[])).slice(0,12)});return R}
/* the credit is never hidden: on desktop and iPad it sits at the right end of the plan tabs row, visible and on top in 2D, with many tabs, in 3D and while walking */
export async function creditShown(b){const R=[];const out={};
  for(const [vw,vh,m] of [[1400,900,0],[1100,800,0],[1366,1024,1],[1024,1366,1],[834,1194,1]]){const ctx=await b.newContext({viewport:{width:vw,height:vh},deviceScaleFactor:1,isMobile:!!m&&ENGINE==='chromium',hasTouch:!!m});const bad=[];
  try{const pg=await ctx.newPage();await pg.goto(devFile(),{waitUntil:'load'});await pg.waitForFunction(()=>window.__osp&&window.__osp.S,{timeout:20000});await pg.waitForTimeout(400);
    const chk=async v=>{const r=await ev(pg,()=>{const e=document.querySelector('.credit');if(!e)return 'missing';const cs=getComputedStyle(e),a=e.getBoundingClientRect();if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity<0.3||!a.width)return 'not shown';if(a.left<0||a.top<0||a.right>innerWidth||a.bottom>innerHeight)return 'off screen';
      e.style.pointerEvents='auto';const hid=[[a.left+2,a.top+a.height/2],[a.right-2,a.top+a.height/2]].map(([x,y])=>document.elementFromPoint(x,y)).find(t=>t!==e&&!e.contains(t));e.style.pointerEvents='';return hid?'under '+(hid.id||hid.className):'ok'});if(r!=='ok')bad.push(v+': '+r)};
    await chk('2d');await ev(pg,()=>{const o=window.__osp;for(let i=0;i<6;i++)o.newTab(o.blankPlan())});await pg.waitForTimeout(300);await chk('7 tabs');
    await ev(pg,()=>document.querySelector('#v3d').click());await pg.waitForTimeout(2000);await chk('3d');
    await ev(pg,()=>{const o=window.__osp;if(o.walkStart)o.walkStart({pos:[0,0],yaw:0})});await pg.waitForTimeout(1200);await chk('walk');
  }catch(e){bad.push('error '+String(e).slice(0,120))}finally{await ctx.close()}out[vw+'x'+vh]=bad}
  add(R,'s-credit','The credit (Designed by Jeff Ying, BI) is shown, in view and not covered on desktop and iPad (landscape and upright): in 2D, with seven plan tabs, in 3D and while walking',Object.values(out).every(x=>!x.length),out);return R}
/* rooms are the spaces the walls enclose: a wall across a room splits it, erasing it merges the parts back; each is one Undo step */
export async function roomSplit(b){const R=[];const pg=await openApp(b);
  try{
  const Y=20000;/* below the sample office, clear of its rooms */
  await ev(pg,Y=>{const o=window.__osp;o.addObjs([{id:'rsOff',t:'room',name:'Split office',pts:[[0,Y],[12000,Y],[12000,Y+8000],[0,Y+8000]],gid:null,zone:'green'}],false);o.fit()},Y);await pg.waitForTimeout(200);
  const st=()=>ev(pg,Y=>{const o=window.__osp,S=o.S();return{json:JSON.stringify(S.objs),past:o.past(),rooms:S.objs.filter(x=>x.t==='room'&&x.pts.every(p=>p[1]>=Y)).map(r=>({id:r.id,name:r.name,area:Math.round(Math.abs(o.polyArea(r.pts))/1e4)/100,pts:JSON.stringify(r.pts),col:r.floorCol||'',zone:r.zone||''})).sort((a,b)=>b.area-a.area)}},Y);
  const s0=await st();
  /* draw the wall with the Walls tool, top edge to bottom edge */
  await ev(pg,()=>window.__osp.setTool('poly'));const a=await scr(pg,8000,Y),c=await scr(pg,8000,Y+8000);
  await pg.mouse.click(a[0],a[1]);await pg.waitForTimeout(80);await pg.mouse.click(c[0],c[1]);await pg.waitForTimeout(80);await pg.keyboard.press('Enter');await pg.waitForTimeout(200);await ev(pg,()=>window.__osp.setTool('select'));
  const s1=await st();const r1=s1.rooms;
  add(R,'s-room-split','a wall across a room splits it in two: 64 m² keeps the name, id and zone, 32 m² is a new room with the zone; one Undo step',
    r1.length===2&&r1[0].area===64&&r1[1].area===32&&r1[0].id==='rsOff'&&r1[0].name==='Split office'&&r1[1].id!=='rsOff'&&/^Room \d+$/.test(r1[1].name)&&r1[1].zone==='green'&&s1.past===s0.past+1,{rooms:r1.map(r=>r.name+' '+r.area),steps:s1.past-s0.past});
  await ev(pg,()=>window.__osp.undo());const u1=await st();await ev(pg,()=>window.__osp.redo());const r1b=await st();
  add(R,'s-room-split-undo','undo of the split wall gives back the one room exactly; redo gives back both parts exactly',u1.json===s0.json&&r1b.json===s1.json,{undo:u1.rooms.map(r=>r.name+' '+r.area),redo:r1b.rooms.map(r=>r.name+' '+r.area)});
  /* Paint the smaller part only */
  await ev(pg,()=>{window.__osp.setTool('paint');window.__osp.P().paintCol='#3a6ea5'});await pg.waitForTimeout(100);const pp=await scr(pg,10000,Y+4000);await pg.mouse.click(pp[0],pp[1]);await pg.waitForTimeout(150);await ev(pg,()=>window.__osp.setTool('select'));
  const sp=await st();
  add(R,'s-room-split-paint','after a split, Paint colours only the part clicked',sp.rooms.length===2&&sp.rooms[1].col.toLowerCase()==='#3a6ea5'&&!sp.rooms[0].col,{rooms:sp.rooms.map(r=>r.name+' '+(r.col||'-'))});
  /* erase the wall: the parts merge back into the original outline and name */
  const s2=await st();const wid=await ev(pg,()=>window.__osp.S().objs.find(x=>x.t==='wall').id);
  await ev(pg,id=>{window.__osp.setSel([id])},wid);await pg.keyboard.press('Delete');await pg.waitForTimeout(150);
  const s3=await st();
  add(R,'s-room-merge','erasing the dividing wall merges the parts back to the original outline, id and name in one Undo step',s3.rooms.length===1&&s3.rooms[0].pts===s0.rooms[0].pts&&s3.rooms[0].id==='rsOff'&&s3.rooms[0].name==='Split office'&&s3.past===s2.past+1,{rooms:s3.rooms.map(r=>r.name+' '+r.area+' '+r.pts),steps:s3.past-s2.past});
  await ev(pg,()=>window.__osp.undo());const u3=await st();await ev(pg,()=>window.__osp.redo());const r3=await st();
  add(R,'s-room-merge-undo','undo of the erase brings back the wall and both parts exactly; redo merges them again exactly',u3.json===s2.json&&r3.json===s3.json,{undo:u3.rooms.length,redo:r3.rooms.length});
  /* a wall that only pokes in halfway divides nothing */
  await ev(pg,Y=>window.__osp.addObjs([{id:'rsPoke',t:'wall',pts:[[6000,Y],[6000,Y+4000]],th:100,closed:false,gid:null}],false),Y);const s4=await st();
  add(R,'s-room-poke','a wall that pokes halfway into a room does not split it',s4.rooms.length===1&&s4.rooms[0].area===96,{rooms:s4.rooms.map(r=>r.name+' '+r.area)});
  /* extending it to the far edge splits; moving it with the Move tool takes the shared edge along */
  await ev(pg,Y=>{const o=window.__osp;o.checkpoint();o.byId('rsPoke').pts=[[6000,Y],[6000,Y+8000]];o.render()},Y);const s5=await st();
  await ev(pg,Y=>{const o=window.__osp;o.setTool('su-move');o.suMoveStart(['rsPoke'],[6000,Y]);o.suMoveApply([-2000,0]);o.suMoveCommit();o.setTool('select')},Y);const s6=await st();
  add(R,'s-room-split-move','extending a wall to the far edge splits the room; moving it with Move takes the shared edge along (48+48 -> 64+32)',s5.rooms.length===2&&s5.rooms[0].area===48&&s5.rooms[1].area===48&&s6.rooms.length===2&&s6.rooms[0].area===64&&s6.rooms[1].area===32,{before:s5.rooms.map(r=>r.name+' '+r.area),after:s6.rooms.map(r=>r.name+' '+r.area)});
  /* two rooms drawn side by side are never merged, even when a wall between them goes */
  const Y2=Y+12000;await ev(pg,Y2=>{const o=window.__osp;o.addObjs([{id:'rsA',t:'room',name:'Side A',pts:[[0,Y2],[4000,Y2],[4000,Y2+4000],[0,Y2+4000]],gid:null},{id:'rsB',t:'room',name:'Side B',pts:[[4000,Y2],[8000,Y2],[8000,Y2+4000],[4000,Y2+4000]],gid:null}],false);
    o.addObjs([{id:'rsW',t:'wall',pts:[[4000,Y2],[4000,Y2+4000]],th:100,closed:false,gid:null}],false);o.setSel(['rsW'])},Y2);await pg.keyboard.press('Delete');await pg.waitForTimeout(150);
  const sb=await ev(pg,Y2=>{const o=window.__osp;return o.S().objs.filter(x=>x.t==='room'&&x.pts.every(p=>p[1]>=Y2)).map(r=>r.name+' '+Math.abs(o.polyArea(r.pts))/1e6).sort()},Y2);
  add(R,'s-room-side-by-side','two rooms drawn side by side stay two rooms when a wall on their shared edge is erased',sb.length===2&&sb[0]==='Side A 16'&&sb[1]==='Side B 16',{rooms:sb});
  add(R,'s-room-split-errors','no script errors while splitting and merging rooms',pg.errs.length===0,{errs:pg.errs.slice(0,3)});
  }finally{await pg.ctx.close()}
  return R}
/* rooms are the spaces the walls enclose, also when the plan is opened, when the room comes after the wall, and for a room that follows a closed wall (Dec 2026) */
export async function roomGaps(b){const R=[];const pg=await openApp(b,{sample:false});
  try{
  const st=()=>ev(pg,()=>{const o=window.__osp,S=o.S();return{json:JSON.stringify(S.objs),past:o.past(),toast:document.querySelector('#toast').textContent,rooms:S.objs.filter(x=>x.t==='room').map(r=>({id:r.id,name:r.name,area:Math.round(Math.abs(o.polyArea(r.pts))/1e4)/100,link:r.link||'',pts:JSON.stringify(r.pts)})).sort((a,b)=>b.area-a.area)}});
  const names=s=>s.rooms.map(r=>r.name+' '+r.area+(r.link?' (follows '+r.link+')':''));
  const wall=(id,pts,closed)=>({id,t:'wall',pts,th:100,closed:!!closed,gid:null});
  const by=(s,id)=>s.rooms.find(r=>r.id===id)||{};
  /* 1. a saved plan with a wall across a room, and one across a room that follows its wall */
  const file={v:6,name:'Saved with walls across rooms',objs:[{id:'gHall',t:'room',name:'Hall',pts:[[0,0],[12000,0],[12000,8000],[0,8000]],gid:null,zone:'green'},wall('gW',[[8000,0],[8000,8000]]),
    wall('gLoop',[[20000,0],[32000,0],[32000,8000],[20000,8000]],true),{id:'gIn',t:'room',name:'Inside',pts:[[20050,50],[31950,50],[31950,7950],[20050,7950]],nowall:true,link:'gLoop',gid:null},wall('gD',[[28000,0],[28000,8000]]),
    {id:'gFree',t:'room',name:'Clear',pts:[[0,12000],[6000,12000],[6000,16000],[0,16000]],gid:null}]};
  await ev(pg,t=>window.__osp.openPlanText(t,'saved.json'),JSON.stringify(file));await pg.waitForTimeout(400);const o1=await st();
  add(R,'s-room-open-split','opening a saved plan splits the rooms its walls divide (64 + 32 m², and the room inside a closed wall), as part of loading: no Undo step, the other room untouched, and a note says 2 rooms were split',
    o1.rooms.length===5&&by(o1,'gHall').area===64&&by(o1,'gHall').name==='Hall'&&by(o1,'gIn').name==='Inside'&&by(o1,'gFree').area===24&&o1.rooms.filter(r=>/^Room \d+$/.test(r.name)).length===2&&o1.past===0&&/2 rooms were split along their walls/.test(o1.toast),{rooms:names(o1),past:o1.past,toast:o1.toast});
  const saved=await ev(pg,()=>window.__osp.planJSON());await ev(pg,t=>window.__osp.openPlanText(t,'again.json'),saved);await pg.waitForTimeout(400);const o2=await st();
  add(R,'s-room-open-split-once','saved and opened again, the same plan is left exactly as it was and no note is shown',o2.json===o1.json&&!/split/.test(o2.toast)&&o2.past===0,{same:o2.json===o1.json,toast:o2.toast});
  /* 2. the room comes after the wall: drawn with the Room tool, and moved onto a wall */
  await ev(pg,()=>{const o=window.__osp;o.newTab(o.blankPlan());o.addObjs([{id:'nW',t:'wall',pts:[[8000,-12000],[8000,10000]],th:100,closed:false,gid:null},{id:'nFar',t:'room',name:'Far',pts:[[0,14000],[12000,14000],[12000,20000],[0,20000]],gid:null}],false);o.fit()});await pg.waitForTimeout(300);
  const n0=await st();await ev(pg,()=>window.__osp.setTool('room'));const a=await scr(pg,0,0),c=await scr(pg,12000,8000);await mdrag(pg,a,c);await pg.waitForTimeout(250);await ev(pg,()=>window.__osp.setTool('select'));
  const n1=await st();const up=n1.rooms.filter(r=>r.id!=='nFar');
  add(R,'s-room-new-over-wall','a room drawn with the Room tool across a wall that is already there is split at once, in the one Undo step that made it',
    up.length===2&&Math.abs(up[0].area+up[1].area-96)<1.5&&Math.abs(up[0].area-64)<1.5&&n1.past===n0.past+1,{rooms:names(n1),steps:n1.past-n0.past});
  await ev(pg,()=>window.__osp.undo());const nu=await st();await ev(pg,()=>window.__osp.redo());const nr=await st();
  add(R,'s-room-new-over-wall-undo','undo takes the new room away exactly; redo brings both parts back exactly',nu.json===n0.json&&nr.json===n1.json,{undo:names(nu),redo:names(nr)});
  await ev(pg,()=>{const o=window.__osp;o.setTool('su-move');o.suMoveStart(['nFar'],[0,14000]);o.suMoveApply([0,-24000]);o.suMoveCommit();o.setTool('select')});await pg.waitForTimeout(200);const n2=await st();
  const far=n2.rooms.filter(r=>JSON.parse(r.pts).every(p=>p[1]<=-4000));
  add(R,'s-room-moved-over-wall','a room moved onto a wall stays one room (only a new room is split by walls already there: a room turned or moved across walls is not cut up), in the one Undo step of the move',far.length===1&&far[0].area===72&&n2.past===n1.past+1,{rooms:far.map(r=>r.name+' '+r.area),steps:n2.past-n1.past});
  /* 3. a room that follows a closed wall: the Walls tool draws the dividing wall */
  await ev(pg,()=>{const o=window.__osp;o.newTab(o.blankPlan());o.addObjs([{id:'lW',t:'wall',pts:[[0,0],[12000,0],[12000,8000],[0,8000]],th:100,closed:true,gid:null},{id:'lR',t:'room',name:'Studio',pts:[[50,50],[11950,50],[11950,7950],[50,7950]],nowall:true,link:'lW',gid:null,zone:'green'}],false);o.fit()});await pg.waitForTimeout(300);
  const l0=await st();await ev(pg,()=>window.__osp.setTool('poly'));const d1=await scr(pg,8000,0),d2=await scr(pg,8000,8000);
  await pg.mouse.click(d1[0],d1[1]);await pg.waitForTimeout(80);await pg.mouse.click(d2[0],d2[1]);await pg.waitForTimeout(80);await pg.keyboard.press('Enter');await pg.waitForTimeout(200);await ev(pg,()=>window.__osp.setTool('select'));
  const l1=await st();
  add(R,'s-room-link-split','a wall drawn across a room that follows a closed wall splits it too: the larger part keeps the name and id, in one Undo step',
    l1.rooms.length===2&&l1.rooms[0].id==='lR'&&l1.rooms[0].name==='Studio'&&Math.abs(l1.rooms[0].area+l1.rooms[1].area-94.01)<0.02&&l1.rooms[0].area>l1.rooms[1].area*1.9&&l1.past===l0.past+1,{rooms:names(l1),steps:l1.past-l0.past});
  await ev(pg,()=>window.__osp.undo());const lu=await st();await ev(pg,()=>window.__osp.redo());const lr=await st();
  add(R,'s-room-link-split-undo','undo gives back the one room following its wall exactly; redo gives back both parts exactly',lu.json===l0.json&&lr.json===l1.json&&lu.rooms[0].link==='lW',{undo:names(lu),redo:names(lr)});
  /* the closed wall is made longer: the parts are re-formed from its new outline */
  await ev(pg,()=>{const o=window.__osp;o.checkpoint();o.byId('lW').pts=[[0,0],[14000,0],[14000,8000],[0,8000]];o.render()});await pg.waitForTimeout(200);const l2=await st();
  add(R,'s-room-link-split-follow','the parts still follow the closed wall: made 2 m longer, the part on that side grows and the other stays as it was',l2.rooms.length===2&&Math.abs(l2.rooms[0].area+l2.rooms[1].area-109.81)<0.02&&l2.rooms.some(r=>r.id==='lR'&&r.area===by(l1,'lR').area),{rooms:names(l2)});
  const wid=await ev(pg,()=>window.__osp.S().objs.find(x=>x.t==='wall'&&!x.closed).id);await ev(pg,id=>window.__osp.setSel([id]),wid);await pg.keyboard.press('Delete');await pg.waitForTimeout(200);const l3=await st();
  add(R,'s-room-link-merge','erasing the dividing wall leaves one room that follows its closed wall again (its inner face, 13.9 by 7.9 m), in one Undo step',
    l3.rooms.length===1&&l3.rooms[0].id==='lR'&&l3.rooms[0].link==='lW'&&l3.rooms[0].pts==='[[50,50],[13950,50],[13950,7950],[50,7950]]'&&l3.past===l2.past+1&&!/"sg/.test(l3.json),{rooms:names(l3),pts:l3.rooms[0]&&l3.rooms[0].pts,steps:l3.past-l2.past});
  /* 4. furniture a template put in a room that merges away belongs to the room that is left */
  await ev(pg,()=>{const o=window.__osp;o.newTab(o.blankPlan());o.addObjs([{id:'mBig',t:'room',name:'Workshop',pts:[[0,0],[12000,0],[12000,8000],[0,8000]],gid:null},{id:'mW',t:'wall',pts:[[8000,0],[8000,8000]],th:100,closed:false,gid:null}],false)});await pg.waitForTimeout(200);
  const sm=await ev(pg,()=>{const o=window.__osp,S=o.S();const r=S.objs.find(x=>x.t==='room'&&x.id!=='mBig');if(!r)return null;o.checkpoint();r.name='Store';S.objs.push({id:'mDesk',t:'item',name:'Desk',x:10000,y:4000,w:1000,d:600,r:0,shape:'rect',cat:'Custom',code:'',label:'',h:750,tp:r.id,gid:null});o.render();o.setSel(['mW']);return r.id});
  await pg.keyboard.press('Delete');await pg.waitForTimeout(300);const m1=await st();const tp=await ev(pg,()=>window.__osp.byId('mDesk').tp);
  add(R,'s-room-merge-furniture','when rooms merge, furniture that belonged to the room that went belongs to the room that is left, and a named room that went is mentioned',!!sm&&m1.rooms.length===1&&m1.rooms[0].id==='mBig'&&tp==='mBig'&&/Store is now part of Workshop/.test(m1.toast),{rooms:names(m1),tp,toast:m1.toast});
  /* 5. a new room only ever causes its own split: the parts of a split it is drawn in, over or beside stay as they are, and still merge when their wall goes */
  await ev(pg,()=>{const o=window.__osp;o.newTab(o.blankPlan());o.addObjs([{id:'kOff',t:'room',name:'Office',pts:[[0,0],[12000,0],[12000,8000],[0,8000]],gid:null},{id:'kW',t:'wall',pts:[[8000,0],[8000,8000]],th:100,closed:false,gid:null}],false);o.fit()});await pg.waitForTimeout(250);
  const grp=()=>ev(pg,()=>{const o=window.__osp,S=o.S();const big=o.byId('kOff'),g=big&&big.sg;return{g:g||'',parts:JSON.stringify(S.objs.filter(x=>x.t==='room'&&g&&x.sg===g).map(r=>[r.id,r.name,r.pts,r.sgP||0])),n:S.objs.filter(x=>x.t==='room').length,past:o.past(),json:JSON.stringify(S.objs),last:(o.SU().last||{}).kind||''}});
  const k0=await grp();const small=await ev(pg,()=>window.__osp.S().objs.find(x=>x.t==='room'&&x.id!=='kOff').id);
  await ev(pg,()=>window.__osp.addObjs([{id:'kIn',t:'room',name:'Booth',pts:[[9000,1000],[11000,1000],[11000,3000],[9000,3000]],gid:null}],false));await pg.waitForTimeout(250);const k1=await grp();
  add(R,'s-room-new-inside-part','a new room drawn wholly inside one part of a split changes nothing else: both parts keep their group and outline, the new room is whole, one Undo step',
    !!k0.g&&JSON.parse(k0.parts).length===2&&k1.g===k0.g&&k1.parts===k0.parts&&k1.n===k0.n+1&&k1.past===k0.past+1&&await ev(pg,()=>{const r=window.__osp.byId('kIn');return !!r&&!r.sg&&r.pts.length===4}),{before:k0.parts,after:k1.parts,rooms:k1.n,steps:k1.past-k0.past});
  await ev(pg,id=>{const o=window.__osp;o.setTool('su-offset');o.suOffStart(id);o.suOffPreview(-500);o.suOffCommit()},small);const k2=await grp();await pg.waitForTimeout(400);const k2b=await grp();await ev(pg,()=>window.__osp.setTool('select'));
  const offR=await ev(pg,()=>{const r=window.__osp.S().objs.find(x=>x.t==='room'&&/\(offset\)/.test(x.name));return r?{sg:r.sg||'',sgP:!!r.sgP}:null});
  add(R,'s-room-offset-part','Offset on a part of a split adds its own room and nothing more: the plan is not changed again after the tool has finished (its last action stays valid), and the parts keep their group',
    k2.last==='off'&&k2b.last==='off'&&k2b.json===k2.json&&k2.g===k0.g&&k2.parts===k0.parts&&k2.n===k1.n+1&&k2.past===k1.past+1&&!!offR&&!offR.sg&&!offR.sgP,{last:[k2.last,k2b.last],settled:k2b.json===k2.json,parts:k2.parts===k0.parts,rooms:k2.n,offR,steps:k2.past-k1.past});
  await ev(pg,()=>window.__osp.addObjs([{id:'kOver',t:'room',name:'Meeting',pts:[[6000,5000],[10000,5000],[10000,7000],[6000,7000]],gid:null},{id:'kSide',t:'room',name:'Lobby',pts:[[12000,0],[16000,0],[16000,8000],[12000,8000]],gid:null}],false));await pg.waitForTimeout(250);const k3=await grp();
  const over=await ev(pg,()=>{const o=window.__osp,S=o.S(),m=o.byId('kOver');return{parts:m&&m.sg?S.objs.filter(x=>x.t==='room'&&x.sg===m.sg).map(r=>Math.abs(o.polyArea(r.pts))/1e6).sort():[],side:!o.byId('kSide').sg&&o.byId('kSide').pts.length===4}});
  add(R,'s-room-new-over-parts','a new room drawn over two parts of a split is itself split by the wall between them (4 + 4 m²), a new room beside the split is left whole, and the split\'s own parts stay as they were',
    k3.g===k0.g&&k3.parts===k0.parts&&over.parts.length===2&&over.parts[0]===4&&over.parts[1]===4&&over.side&&k3.past===k2.past+1,{parts:k3.parts===k0.parts,over,steps:k3.past-k2.past});
  await ev(pg,id=>window.__osp.setSel([id]),small);await pg.keyboard.press('Control+c');await pg.waitForTimeout(100);await pg.keyboard.press('Control+v');await pg.waitForTimeout(300);const k4=await grp();
  const cp=await ev(pg,g=>{const o=window.__osp;const l=o.sel().map(o.byId).filter(r=>r&&r.t==='room');return{n:l.length,own:l.every(r=>r.sg!==g)}},k0.g);
  add(R,'s-room-paste-part','a pasted copy of one part of a split is a room of its own: the split keeps its two parts',k4.g===k0.g&&k4.parts===k0.parts&&cp.n===1&&cp.own&&k4.n===k3.n+1,{parts:k4.parts===k0.parts,cp,rooms:k4.n});
  await ev(pg,()=>window.__osp.setSel(['kW']));await pg.keyboard.press('Delete');await pg.waitForTimeout(300);
  const k5=await ev(pg,()=>{const o=window.__osp,r=o.byId('kOff');return{pts:JSON.stringify(r.pts),sg:r.sg||'',name:r.name,booth:!!o.byId('kIn'),n:o.S().objs.filter(x=>x.t==='room').length}});
  add(R,'s-room-merge-after-new','after all that, erasing the dividing wall still merges the two parts back into the one office with its first outline; the rooms drawn inside it are still there',
    k5.pts==='[[0,0],[12000,0],[12000,8000],[0,8000]]'&&!k5.sg&&k5.name==='Office'&&k5.booth&&k5.n===k4.n-2,{office:k5,roomsBefore:k4.n});
  add(R,'s-room-gaps-errors','no script errors while opening, drawing and merging these rooms',pg.errs.length===0,{errs:pg.errs.slice(0,3)});
  }finally{await pg.ctx.close()}
  return R}
/* the tutorial's Do it for me finishes every step, also one that was tried and left half done (Jeff, 1 Dec 2026: it did nothing once a step had been attempted) */
export async function tutAutoAlways(b){const R=[];const ctx=await b.newContext({viewport:{width:1400,height:900}});const stuck=[];let forced=[],errs=[],err=null;
  try{const p=await ctx.newPage();p.on('dialog',d=>d.accept().catch(()=>{}));p.on('pageerror',e=>errs.push(e.message));await p.goto(devFile(),{waitUntil:'load'});await p.waitForFunction(()=>window.__osp&&window.__osp.S,{timeout:20000});await p.waitForTimeout(400);
    const chs=await ev(p,()=>window.__osp.tutChapters());const main=await ev(p,()=>{const r=document.querySelector('#plan').getBoundingClientRect();return [r.left+r.width*0.55,r.top+r.height*0.45]});
    for(let c=0;c<chs.length;c++){await ev(p,c=>window.__osp.tutStart(c),c);await p.waitForTimeout(1200);
      for(let i=0;i<chs[c];i++){const h=await ev(p,()=>(document.querySelector('#tut h4')||{}).textContent);
        /* a half attempt: press the control the step points at, then click once on the plan and move away */
        try{await ev(p,()=>{const t=window.__osp.tutTarget();if(t&&!t.closest('#tut'))t.click()});await p.waitForTimeout(100);
          if(await ev(p,()=>document.querySelector('#v3').hidden&&!document.querySelector('.modal:not([hidden])'))){await p.mouse.click(main[0],main[1]);await p.mouse.move(main[0]+40,main[1]+30);await p.waitForTimeout(60)}}catch(e){}
        const i0=await ev(p,()=>[window.__osp.TUT().ch,window.__osp.TUT().i]);if(i0[0]!==c){stuck.push((c+1)+'.'+(i+1)+' '+h+' (left the chapter)');break}
        await ev(p,()=>window.__osp.tutAuto());let moved=false;for(let j=0;j<60;j++){await p.waitForTimeout(150);if(await ev(p,i=>window.__osp.TUT().i>i||/done/.test((document.querySelector('#tut h4')||{}).textContent||''),i0[1])){moved=true;break}}
        if(!moved){stuck.push((c+1)+'.'+(i+1)+' '+h);break}}}
    forced=await ev(p,()=>window.__osp.TUT().forced||[])}catch(e){err=String(e).slice(0,200)}finally{await ctx.close()}
  add(R,'s-tut-auto','Tutorial, every step of every chapter: after a half attempt (the step\'s control pressed, one click on the plan), Do it for me moves on to the next step; no page errors; at most a few steps needed moving on without their own check being met',!err&&!stuck.length&&!errs.length&&forced.length<=1,{stuck,forced,errs:errs.slice(0,3),err});return R}
/* owner's desktop pass over the tutorial (5.0.0): trunking lives in the Library, a column grid puts a column on every crossing on the outline,
   a campus of two buildings shows in 3D and survives a building's tab closing, and Layers has Security zones where it can be seen */
export async function ownerFixes(b){const R=[];let pg=await openApp(b);
  try{
  /* 1. trunking: off the dock, in the Library, still one search away */
  const t0=await ev(pg,()=>({dock:!!document.querySelector('.dock [data-tool="trunk"]'),row:!!document.querySelector('#lib-list [data-ltool="trunk"]'),n:window.__osp.S().objs.filter(o=>o.t==='trunk').length}));
  const find=async q=>{await pg.fill('#lib-q',q);await pg.waitForTimeout(80);return ev(pg,()=>[...document.querySelectorAll('#lib-list .lib-row')].map(r=>r.dataset.ltool||'item'))};
  const fTrunk=await find('trunk'),fTrunking=await find('trunking'),fDuct=await find('duct');
  await pg.click('#lib-list [data-ltool="trunk"]');await pg.waitForTimeout(80);const live=await ev(pg,()=>({tool:window.__osp.tool(),lit:!!document.querySelector('#lib-list .lib-row.on[data-ltool="trunk"]')}));
  const A=await C(pg,0.45,0.5),B=await C(pg,0.6,0.55);await pg.mouse.click(A[0],A[1]);await pg.waitForTimeout(60);await pg.mouse.click(B[0],B[1]);await pg.waitForTimeout(60);await pg.keyboard.press('Enter');await pg.waitForTimeout(120);
  const t1=await ev(pg,()=>({n:window.__osp.S().objs.filter(o=>o.t==='trunk').length,tool:window.__osp.tool()}));
  await pg.fill('#lib-q','');await pg.keyboard.press('Escape');await ev(pg,()=>{if(document.activeElement)document.activeElement.blur()});
  await pg.keyboard.press('Control+k');await pg.waitForTimeout(80);await pg.keyboard.type('Trunk');await pg.waitForTimeout(80);const top=await ev(pg,()=>(document.querySelector('#cmdk-list .cmdk-it.on .nm')||{}).textContent);await pg.keyboard.press('Enter');await pg.waitForTimeout(80);
  const viaSearch=await ev(pg,()=>window.__osp.tool());await ev(pg,()=>window.__osp.setTool('select'));
  add(R,'s-trunk-library','Trunking is a Library row (found by "trunk", "trunking" and "duct"), not a dock button: clicking it starts the run tool, two clicks and Enter make a run, and Search "Trunk" starts it too',
    !t0.dock&&t0.row&&fTrunk.includes('trunk')&&fTrunking.includes('trunk')&&fDuct.includes('trunk')&&live.tool==='trunk'&&live.lit&&t1.n===t0.n+1&&t1.tool==='select'&&/^Trunking/.test(top||'')&&viaSearch==='trunk',{t0,fTrunk,fTrunking,fDuct,live,t1,top,viaSearch});
  /* 4. Layers: Security zones can be reached without scrolling, hides the overlay and its legend in 2D and 3D, and leaves the zones on the rooms; a layer switched off and on again leaves the prefs as they were */
  await ev(pg,()=>{const o=window.__osp;o.addObjs([{id:'ofZ',t:'room',name:'Zone room',pts:[[0,40000],[6000,40000],[6000,44000],[0,44000]],gid:null}],false);o.setZoneLayer(false);o.setSel(['ofZ']);o.applyZone('red');o.setSel([])});await pg.waitForTimeout(100);
  const zs=()=>ev(pg,()=>{const o=window.__osp,q=s=>document.querySelector(s);let m3=null;try{const T=o.T3();if(T&&o.is3D()){m3=0;T.group.traverse(m=>{const c=m.material&&m.material.color;if(m.isMesh&&c&&c.getHexString&&m.userData&&m.userData.id==='ofZ')m3++})}}catch(e){}
    return {on:o.P().layers.secz===true,drawn:!!q('#L-egress .secz path,#L-egress .secz polygon,#L-egress .sz-red'),legend:!q('#sz-legend').hidden,zone:o.byId('ofZ').zone,sig:JSON.stringify([o.P().layers,o.P().hideCats])}});
  const z0=await zs();await pg.click('#t-layers');await pg.waitForTimeout(120);
  const lay=await ev(pg,()=>{const b=document.querySelector('#ly-list [data-ly="secz"]'),p=document.querySelector('#pop-layers').getBoundingClientRect(),r=b.getBoundingClientRect();return {label:b.closest('.ly').querySelector('span').textContent,seen:r.top>=p.top&&r.bottom<=p.bottom&&r.bottom<=innerHeight,pressed:b.getAttribute('aria-pressed'),kinds:document.querySelectorAll('#ly-list [data-lycat]').length,fold:!!document.querySelector('#ly-list [data-lyx]')}});
  await pg.click('#ly-list [data-ly="secz"]');await pg.waitForTimeout(120);const z1=await zs();
  await pg.click('#ly-list [data-ly="secz"]');await pg.waitForTimeout(120);const z2=await zs();
  /* furniture off then on: the prefs come back exactly */
  await pg.click('#ly-list [data-ly="furn"]');await pg.waitForTimeout(80);const f1=await ev(pg,()=>window.__osp.P().layers.furn);await pg.click('#ly-list [data-ly="furn"]');await pg.waitForTimeout(80);const z3=await zs();
  await pg.click('#ly-list [data-lyx]');await pg.waitForTimeout(80);const kindsOpen=await ev(pg,()=>document.querySelectorAll('#ly-list [data-lycat]').length);await pg.keyboard.press('Escape');
  /* the same switch in 3D: the room's floor takes the zone colour only while the layer is on */
  const floorCol=()=>ev(pg,()=>{const o=window.__osp,T=o.T3();const cols=new Set();T.group.traverse(m=>{if(m.isMesh&&m.material&&m.material.color)cols.add(m.material.color.getHexString())});return [...cols]});
  await to3D(pg);await pg.waitForTimeout(300);const c3on=await floorCol();const leg3on=await ev(pg,()=>!document.querySelector('#sz-legend').hidden);
  await pg.click('#t-layers');await pg.waitForTimeout(120);await pg.click('#ly-list [data-ly="secz"]');await pg.waitForTimeout(400);const c3off=await floorCol();const leg3off=await ev(pg,()=>!document.querySelector('#sz-legend').hidden);
  await pg.click('#ly-list [data-ly="secz"]');await pg.waitForTimeout(400);const c3back=await floorCol();await pg.keyboard.press('Escape');await to2D(pg);
  const only=c3on.filter(c=>!c3off.includes(c));
  add(R,'s-layer-secz','Layers has a Security zones row in view without scrolling (furniture kinds fold away): it hides and shows the zone colours and the legend in 2D and 3D, and the zone stays on the room',
    lay.label==='Security zones'&&lay.seen&&lay.fold&&lay.kinds===0&&kindsOpen>3&&z0.on&&z0.drawn&&z0.legend&&!z1.on&&!z1.drawn&&!z1.legend&&z1.zone==='red'&&z2.on&&z2.drawn&&z2.legend&&leg3on&&!leg3off&&only.length>0&&only.every(c=>c3back.includes(c)),{lay,kindsOpen,z0,z1,z2,leg3on,leg3off,only});
  add(R,'s-layer-roundtrip','a layer switched off and on again leaves the layer prefs exactly as they were (Furniture and Security zones)',f1===false&&z3.sig===z0.sig&&z2.sig===z0.sig&&z1.sig!==z0.sig,{f1,before:z0.sig,off:z1.sig,after:z3.sig});
  /* 2. column grid on the tutorial's office: every crossing gets its column, the ones on the outline and the corners too */
  await ev(pg,()=>{const o=window.__osp;o.newTab(Object.assign(o.blankPlan(),{name:'Grid office'}));o.addObjs([{id:'g1',t:'room',name:'Office',pts:[[0,0],[8000,0],[8000,8000],[0,8000]],gid:null},{id:'g2',t:'room',name:'Room 2',pts:[[12000,8000],[8000,8000],[8000,4000],[12000,4000]],gid:null},{id:'g3',t:'room',name:'Room 3',pts:[[12000,0],[12000,4000],[8000,4000],[8000,0]],gid:null},
    {id:'gw1',t:'wall',pts:[[8000,0],[8000,8000]],th:150,closed:false,gid:null},{id:'gw2',t:'wall',pts:[[8000,4000],[12000,4000]],th:150,closed:false,gid:null}],false);o.fit()});await pg.waitForTimeout(150);
  await ev(pg,()=>document.querySelector('[data-tab=bld]').click());await pg.waitForTimeout(150);
  await ev(pg,()=>{const set=(k,v)=>{const i=document.querySelector(`#p-bld [data-g="${k}"]`);if(i.type==='checkbox')i.checked=v;else i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))};set('xs','6000 x 2');set('ys','4000 x 2');set('ox',0);set('oy',0);set('cols',true);set('inside',true)});
  await ev(pg,()=>document.querySelector('#p-bld [data-bb="gridgo"]').click());await pg.waitForTimeout(250);
  const g=await ev(pg,()=>{const o=window.__osp,S=o.S(),pr=document.querySelector('#plan').getBoundingClientRect();const cols=S.objs.filter(x=>x.bldCol).map(x=>x.x+','+x.y).sort();
    const bub=[...document.querySelectorAll('#plan .cgt')].map(t=>{const r=t.getBoundingClientRect();return {t:t.textContent,in:r.left>=pr.left&&r.right<=pr.right&&r.top>=pr.top&&r.bottom<=pr.bottom&&r.width>0}});return {grid:S.bld.grid,cols,bub}});
  const want=[];[0,6000,12000].forEach(x=>[0,4000,8000].forEach(y=>want.push(x+','+y)));want.sort();
  /* a grid that reaches past the building still leaves the crossings outside it empty */
  await ev(pg,()=>{const set=(k,v)=>{const i=document.querySelector(`#p-bld [data-g="${k}"]`);i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))};set('xs','6000 x 3');document.querySelector('#p-bld [data-bb="gridgo"]').click()});await pg.waitForTimeout(250);
  const g2=await ev(pg,()=>window.__osp.S().objs.filter(x=>x.bldCol).map(x=>x.x+','+x.y).sort());
  add(R,'s-grid-edge-columns','Column grid, "inside the building": a 6000 x 2 by 4000 x 2 grid on a 12 x 8 m office split by walls places all 9 columns, corners and outside walls included, and shows bubbles 1 2 3 and A B C on screen; crossings beyond the building stay empty',
    JSON.stringify(g.cols)===JSON.stringify(want)&&['1','2','3','A','B','C'].every(t=>g.bub.some(x=>x.t===t&&x.in))&&g2.length===9&&!g2.some(c=>c.startsWith('18000')),{cols:g.cols,bub:g.bub,wider:g2});
  /* 3. campus: two buildings in 3D, a building's tab closing while it shows, and back to the plan */
  const e0=pg.errs.length;
  await ev(pg,()=>window.__osp.campusOpen());await pg.waitForTimeout(150);await pg.click('#campus-modal [data-cg="arrange"]');await pg.waitForTimeout(150);
  const hasView=await ev(pg,()=>!!document.querySelector('#campus-modal [data-cg="view"]'));await pg.click('#campus-modal [data-cg="view"]');
  await pg.waitForFunction(()=>window.__osp.bldView()&&window.__osp.T3()&&window.__osp.T3().group.children.length>0,null,{timeout:20000}).catch(()=>{});await pg.waitForTimeout(600);
  const camp=()=>ev(pg,()=>{const o=window.__osp,T=o.T3();const subs=T.group.children.filter(c=>c.isGroup&&c.userData&&c.userData.campus).length;let meshes=0;T.group.traverse(m=>{if(m.isMesh)meshes++});return {bld:o.bldView(),campus:o.BV().campus,tabs:o.tabs().length,subs,meshes,span:T.span,modal:!document.querySelector('#campus-modal').hidden}});
  const c1=await camp();
  /* in and out of plain 3D and back to the campus */
  await click(pg,'#v3d');await pg.waitForTimeout(500);await click(pg,'#vcamp');await pg.waitForTimeout(700);const c2=await camp();
  /* the other building's tab closes while the campus is on screen (the tutorial does this at the end of its chapter): the site is drawn and framed again */
  pg.once('dialog',d=>d.accept());await ev(pg,()=>{const o=window.__osp,t=o.tabsRaw().find(t=>t!==o.curTab());t.dirty=false;o.closeTab(t)});await pg.waitForTimeout(500);const c3=await camp();
  await to2D(pg);await pg.waitForTimeout(200);const n0=await n(pg);await ev(pg,()=>{const o=window.__osp;o.addObjs([{id:'ofBack',t:'room',name:'After campus',pts:[[20000,0],[24000,0],[24000,3000],[20000,3000]],gid:null}],false);o.fit()});await pg.waitForTimeout(200);const drawn=await ev(pg,()=>{const o=window.__osp;return {el:!!document.querySelector('#plan [data-id="ofBack"]'),bld:o.bldView(),d3:o.is3D()}});const n1=await n(pg);
  const errs=pg.errs.slice(e0);
  add(R,'s-campus-3d','Campus: "Show every building in 3D" draws both buildings in the Building view with no errors, plain 3D and back through the Campus button keeps them, closing the other tab redraws and reframes the one left, and back in 2D the plan still takes and draws a new room',
    hasView&&c1.bld&&c1.campus&&!c1.modal&&c1.subs===1&&c2.subs===1&&c2.meshes>10&&c3.tabs===1&&c3.subs===0&&c3.meshes>0&&c3.span<c2.span&&n1===n0+1&&drawn.el&&!drawn.bld&&!drawn.d3&&errs.length===0,{c1,c2,c3,drew:n1-n0,drawn,errs:errs.slice(0,3)});
  }finally{await pg.ctx.close()}
  /* phone: the Draw sheet has no Trunk tile; the Library row starts the tool and the sheet gets out of the way */
  pg=await openApp(b,{phone:true});
  try{const t=await touch(pg);const tap=async q=>{const r=await ev(pg,q=>{const e=document.querySelector(q);e.scrollIntoView({block:'center'});const b=e.getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2]},q);await t.tap(r[0],r[1]);await pg.waitForTimeout(250)};
    await tap('#mbar [data-m="draw"]');const tiles=await ev(pg,()=>[...document.querySelectorAll('#msheet [data-pt]')].map(x=>x.dataset.pt));await tap('#mbar [data-m="draw"]');
    await tap('#mbar [data-m="lib"]');await ev(pg,()=>{const i=document.querySelector('#lib-q');i.value='trunk';i.dispatchEvent(new Event('input',{bubbles:true}))});await pg.waitForTimeout(150);await tap('#lib-list [data-ltool="trunk"]');
    const r=await ev(pg,()=>({tool:window.__osp.tool(),lib:window.__osp.P().lib,label:document.querySelector('#mbar [data-m="draw"] span').textContent,esc:!document.querySelector('#esc').hidden}));await ev(pg,()=>window.__osp.setTool('select'));
    add(R,'s-trunk-library-phone','phone: the Draw sheet has no Trunk tile; the Library\'s Trunking row starts the tool, closes the sheet and the bar says Trunking',!tiles.includes('trunk')&&tiles.includes('room')&&r.tool==='trunk'&&!r.lib&&r.label==='Trunking'&&r.esc&&pg.errs.length===0,{tiles,r,errs:pg.errs.slice(0,3)});
  }finally{await pg.ctx.close()}
  return R}
/* the audit's blockers (2 Dec 2026): the Roof keeps the floor and the roof plant apart through the tutorial start, the Floors panel and an AI preview that is
   rejected; tap then tap works on touch; Tab moves focus for keyboard users; the phone's floor menu fits the screen; plan tabs stay readable and scroll */
export async function auditBlockers(b){const R=[];
  const open=async opt=>{const ctx=await b.newContext(opt);const pg=await ctx.newPage();pg.ctx=ctx;pg.errs=[];pg.on('pageerror',e=>pg.errs.push(e.message));pg.on('dialog',d=>d.accept().catch(()=>{}));await pg.goto(devFile(),{waitUntil:'load'});await pg.waitForFunction(()=>window.__osp&&window.__osp.S,{timeout:20000});await pg.waitForTimeout(400);return pg};
  const SEED=()=>{const o=window.__osp,W=id=>({id,t:'wall',pts:[[0,0],[5000,0],[5000,4000],[0,4000]],closed:true,th:150}),IT=(id,x)=>({id,t:'item',name:'Desk',cat:'Furniture',shape:'rect',x:x||1000,y:1000,w:1200,d:600,h:750,r:0});
    window.st=()=>({roof:o.roofMode(),objs:o.S().objs.map(x=>x.id).sort().join(),roofFit:o.S().bld.roofFit.map(x=>x.id).sort().join()});o.addObjs([W('w1'),IT('d1'),IT('d2',3000)]);o.enterRoof();o.addObjs([IT('ahu',2500)])};
  /* 1. roof: Make unique, tutorial start and back, AI preview rejected */
  {const pg=await open({viewport:{width:1400,height:900}});let d={};try{await ev(pg,SEED);
      await pg.click('#b-floor');await pg.click('[data-fl=__manage]');await pg.waitForTimeout(200);await pg.click('#p-bld [data-bb=uniq]');await pg.waitForTimeout(200);d.uniq=await ev(pg,()=>window.st());
      const home=await ev(pg,()=>window.__osp.curTab().id);await ev(pg,()=>window.__osp.tutStart(0));await pg.waitForTimeout(1500);await ev(pg,()=>window.__osp.tutExit());
      await pg.click(`#ptabs [data-tab="${home}"] .nm`);await pg.waitForTimeout(400);d.back=await ev(pg,()=>{const o=window.__osp;if(o.roofMode())o.switchFloor(o.S().bld.active);return window.st()});
      await ev(pg,()=>{const o=window.__osp;o.enterRoof()});await ev(pg,()=>window.__osp.aiApply([{do:'add',what:'text',text:'x',x:100,y:100}])).catch(()=>{});await pg.waitForTimeout(900);await ev(pg,()=>{const o=window.__osp;if(o.aiReject)o.aiReject()});await pg.waitForTimeout(300);
      d.ai=await ev(pg,()=>{const o=window.__osp;if(o.roofMode())o.switchFloor(o.S().bld.active);return window.st()});d.errs=pg.errs.slice(0,3)}catch(e){d.err=String(e).slice(0,200)}finally{await pg.ctx.close()}
    add(R,'s-roof-safe','On the Roof: Make unique keeps the roof plant; starting the tutorial and coming back keeps the floor\'s wall and desks and the roof plant; an AI preview started on the Roof and rejected keeps both too',
      !d.err&&d.uniq&&d.uniq.roof&&d.uniq.objs==='ahu'&&d.back.objs==='d1,d2,w1'&&d.back.roofFit==='ahu'&&d.ai.objs==='d1,d2,w1'&&d.ai.roofFit==='ahu'&&!d.errs.length,d)}
  /* 2. touch: tap a desk, tap where it goes */
  {const pg=await open({viewport:{width:1366,height:1024},isMobile:ENGINE==='chromium',hasTouch:true});let d={};try{await pg.goto(devFile().replace(/#.*$/,'')+'#osp-debug-su');await pg.waitForFunction(()=>window.__osp&&window.__osp.S,{timeout:20000});await pg.waitForTimeout(500);
      await ev(pg,()=>{const o=window.__osp;o.addObjs([{id:'dk',t:'item',code:'X',name:'Desk',cat:'Workstation',shape:'rect',w:1200,d:600,h:750,x:3000,y:3000,r:0,gid:null},{id:'rm',t:'room',name:'R',pts:[[0,0],[9000,0],[9000,7000],[0,7000]],gid:null}],false);o.fit()});await pg.waitForTimeout(300);
      const scr=(x,y)=>ev(pg,([x,y])=>{const v=window.__osp.view(),r=document.querySelector('#plan').getBoundingClientRect();return [r.left+(x-v.x)*v.k,r.top+(y-v.y)*v.k]},[x,y]);const tap=async(x,y)=>{const q=await scr(x,y);await pg.touchscreen.tap(q[0],q[1]);await pg.waitForTimeout(300)};
      await ev(pg,()=>window.__osp.setTool('su-move'));await tap(3000,3000);await tap(6000,3000);d.move=await ev(pg,()=>{const o=window.__osp.S().objs.find(x=>x.id==='dk');return [Math.round(o.x),Math.round(o.y)]});
      await ev(pg,()=>window.__osp.setTool('su-circle'));const n0=await ev(pg,()=>window.__osp.S().objs.length);await tap(2000,5500);await tap(3000,5500);d.circle=(await ev(pg,()=>window.__osp.S().objs.length))-n0;d.errs=pg.errs.slice(0,3)}catch(e){d.err=String(e).slice(0,200)}finally{await pg.ctx.close()}
    add(R,'s-touch-tap-tap','Touch: with Move, tapping a desk and then tapping 3 m away moves it there; with Circle, two taps make a round room',!d.err&&d.move&&d.move[0]===6000&&d.move[1]===3000&&d.circle===1&&!d.errs.length,d)}
  /* 3. Tab: switches the view on the plan; moves focus after F6 and inside a dialog */
  {const pg=await open({viewport:{width:1400,height:900}});let d={};try{const st=()=>ev(pg,()=>[document.activeElement.id||document.activeElement.tagName,window.__osp.is3D()]);
      await pg.keyboard.press('Tab');await pg.waitForTimeout(700);d.plan=await st();await pg.keyboard.press('Tab');await pg.waitForTimeout(500);
      await pg.keyboard.press('F6');d.f6=await st();await pg.keyboard.press('Tab');await pg.keyboard.press('Tab');d.tabs=await st();await pg.keyboard.press('Shift+Tab');d.back=await st();
      await ev(pg,()=>document.querySelector('#b-tut').click());await pg.waitForTimeout(300);await ev(pg,()=>document.querySelector('#tut-menu button').focus());await pg.keyboard.press('Tab');d.dlg=await ev(pg,()=>[!!document.activeElement.closest('#tut-menu'),window.__osp.is3D()]);d.errs=pg.errs.slice(0,3)}catch(e){d.err=String(e).slice(0,200)}finally{await pg.ctx.close()}
    add(R,'s-tab-key','Tab on the plan switches to 3D; after F6 the plan name has focus and Tab then moves focus from control to control (Shift Tab back) without switching the view; inside the tutorial\'s chapter list Tab stays in the list and does not switch the view',
      !d.err&&d.plan&&d.plan[1]===true&&d.f6[0]==='pname'&&d.tabs[0]!=='pname'&&d.tabs[1]===false&&d.back[0]!==d.tabs[0]&&d.dlg[0]&&d.dlg[1]===false&&!d.errs.length,d)}
  /* 4. phone on its side: the floor menu ends on the screen */
  {const pg=await open({viewport:{width:750,height:342},isMobile:ENGINE==='chromium',hasTouch:true});let d={};try{
      d=await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms));o.addObjs([{id:'r',t:'room',name:'A',pts:[[0,0],[8000,0],[8000,6000],[0,6000]],gid:null}],false);for(let i=0;i<5;i++){o.aiRun([{do:'add_floor',count:1}]);await w(60)}document.querySelector('#b-floor').click();await w(400);
        const m=document.querySelector('#pop-floor'),r=m.getBoundingClientRect();m.scrollTop=m.scrollHeight;const last=[...m.querySelectorAll('button,.mi')].pop().getBoundingClientRect();return {open:!m.hidden,bottom:Math.round(r.bottom),vh:innerHeight,lastBottom:Math.round(last.bottom),floors:o.S().bld.levels.length}})}catch(e){d.err=String(e).slice(0,200)}finally{await pg.ctx.close()}
    add(R,'s-floor-menu-phone','Phone held sideways, six floors: the floor menu ends on the screen and its last entry can be scrolled into view',!d.err&&d.open&&d.floors>=6&&d.bottom<=d.vh&&d.lastBottom<=d.vh,d)}
  /* 5. many plan tabs on an iPad: names stay readable, the strip scrolls, the open tab is in view and clear of the credit */
  {const pg=await open({viewport:{width:834,height:1194},isMobile:ENGINE==='chromium',hasTouch:true});let d={};try{
      await ev(pg,()=>{const o=window.__osp;for(let i=0;i<8;i++){o.newTab(Object.assign(o.blankPlan(),{name:'Block '+(i+1)}));o.addObjs([{id:'q'+i,t:'room',name:'A',pts:[[0,0],[5000,0],[5000,4000],[0,4000]],gid:null}],false)}});await pg.waitForTimeout(500);
      d=await ev(pg,()=>{const el=document.querySelector('#ptabs'),T=[...el.querySelectorAll('.ptab')],on=el.querySelector('.ptab.on').getBoundingClientRect(),sr=el.getBoundingClientRect(),c=document.querySelector('.credit'),cr=c.getBoundingClientRect();c.style.pointerEvents='auto';const top=document.elementFromPoint(cr.left+cr.width/2,cr.top+cr.height/2);c.style.pointerEvents='';
        return {n:T.length,minName:Math.min(...T.map(t=>Math.round(t.querySelector('.nm').getBoundingClientRect().width))),scrolls:el.scrollWidth>el.clientWidth,/* the credit is a pill at the bottom right now: the open tab is inside the strip and the pill is nowhere on it */onIn:on.left>=sr.left-1&&on.right<=sr.right+1&&(on.right<=cr.left+1||on.bottom<=cr.top||on.top>=cr.bottom),credit:top===c}})}catch(e){d.err=String(e).slice(0,200)}finally{await pg.ctx.close()}
    add(R,'s-tabs-many','iPad upright with eight plan tabs: every tab name keeps at least 40 px, the strip scrolls sideways, the open tab is in view and not under the credit, and the credit is not covered',!d.err&&d.n>=8&&d.minName>=40&&d.scrolls&&d.onIn&&d.credit,d)}
  /* 6. a label's text can be typed the instant it is placed (the first letters went to the tool shortcuts) */
  {const pg=await open({viewport:{width:1400,height:900}});let d={};try{await pg.goto(devFile().replace(/#.*$/,'')+'#osp-debug-su');await pg.waitForFunction(()=>window.__osp&&window.__osp.S,{timeout:20000});await pg.waitForTimeout(500);
      for(let k=0;k<5;k++){await ev(pg,()=>window.__osp.setTool('text'));const r=await ev(pg,()=>{const r=document.querySelector('#plan').getBoundingClientRect();return [r.left+300,r.top+200]});await pg.mouse.click(r[0]+k*60,r[1]+k*50);await pg.keyboard.type('From page one');await pg.keyboard.press('Enter');await pg.waitForTimeout(150)}
      d.texts=await ev(pg,()=>window.__osp.S().objs.filter(o=>o.t==='text').map(o=>o.text));d.tool=await ev(pg,()=>window.__osp.tool());d.errs=pg.errs.slice(0,3)}catch(e){d.err=String(e).slice(0,200)}finally{await pg.ctx.close()}
    add(R,'s-label-type-now','Text label, SketchUp keys: typing straight after the click that places it puts every letter in the label (five labels all read "From page one") and starts no tool',!d.err&&d.texts&&d.texts.length>=4&&d.texts.every(t=>t==='From page one')&&d.tool==='select'&&!d.errs.length,d)}
  return R}
/* audit 5.0.0, layout and accessibility findings (U3 to U14, A2 to A10): each group measured on the device it was found on */
export async function auditUiA11y(b){const R=[];
  const base=devFile().replace(/#.*$/,'');
  const open=async(opt,{hash,sample=true}={})=>{const ctx=await b.newContext(opt);const pg=await ctx.newPage();pg.ctx=ctx;pg.errs=[];pg.on('pageerror',e=>pg.errs.push(e.message));pg.on('dialog',d=>d.accept().catch(()=>{}));await pg.goto(hash?base+hash:devFile(),{waitUntil:'load'});await pg.waitForFunction(()=>window.__osp&&window.__osp.S,{timeout:20000});
    if(sample)await ev(pg,()=>{const s=document.querySelector('#m-sample');if(s)s.click()});await pg.waitForTimeout(500);return pg};
  const TAB=m=>({viewport:{width:m[0],height:m[1]},isMobile:ENGINE==='chromium',hasTouch:true}),PHONE={viewport:{width:390,height:664},deviceScaleFactor:2,isMobile:ENGINE==='chromium',hasTouch:true};
  /* helpers that run in the page: overlap of two boxes in px (0 = clear, null = one is not showing), whether the centre of a control can be hit, contrast of two CSS colours */
  const LIB=()=>{window.OV=(a,b)=>{const A=typeof a==='string'?document.querySelector(a):a,B=typeof b==='string'?document.querySelector(b):b;if(!A||!B||A.closest('[hidden]')||B.closest('[hidden]'))return null;const x=A.getBoundingClientRect(),y=B.getBoundingClientRect();if(!x.width||!y.width)return null;
      const w=Math.min(x.right,y.right)-Math.max(x.left,y.left),h=Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top);return w>0.5&&h>0.5?Math.round(w)+'x'+Math.round(h):0};
    window.HIT=q=>{const e=document.querySelector(q);if(!e)return 'missing';const r=e.getBoundingClientRect(),t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return t&&(t===e||e.contains(t))?'ok':'under '+(t&&(t.id||t.className))};
    window.CR=(a,b)=>{const L=c=>{const m=c.match(/[\d.]+/g).map(Number),f=v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)};return 0.2126*f(m[0])+0.7152*f(m[1])+0.0722*f(m[2])},x=L(a),y=L(b);return +((Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)).toFixed(2)};
    window.W=ms=>new Promise(r=>setTimeout(r,ms))};
  /* 1. U3, U4: iPad upright, Details open: the Security zones legend, the compare key and the tutorial offer keep off the drawer */
  {let d={};const pg=await open(TAB([834,1194]));try{await ev(pg,LIB);
      d=await ev(pg,async()=>{const o=window.__osp,r={};if(!o.P().insp)document.querySelector('#t-insp').click();document.querySelector('#t-layers').click();await W(200);
        document.querySelector('#pop-layers [data-ly=secz]').click();document.querySelector('#t-layers').click();await W(300);r.legendShown=!document.querySelector('#sz-legend').hidden;
        r.legend=OV('#sz-legend','#d-insp');r.tab=HIT('#tab-sel');
        o.snapTake('Before');o.addObjs([{id:'au1',t:'item',name:'Desk',cat:'Furniture',shape:'rect',x:1000,y:1000,w:1200,d:600,h:750,r:0}],false);o.snapCompare(o.snaps()[0].id);await W(500);
        r.cmp=OV('#cmp-legend','#d-insp');r.cmpNorth=OV('#cmp-legend','#north');r.toastCmp=OV('#toast','#cmp-legend');return r});
      await pg.ctx.close();const p2=await open(TAB([834,1194]),{sample:false});await ev(p2,LIB);
      Object.assign(d,await ev(p2,async()=>{const o=window.__osp;if(!o.P().insp)document.querySelector('#t-insp').click();o.tutCtaShow(true);await W(400);return {offer:OV('#tut-cta','#d-insp'),offerX:HIT('#tut-cta [data-c=x]'),offerGo:HIT('#tut-cta [data-c=go]')}}));d.errs=p2.errs.slice(0,3);await p2.ctx.close()}catch(e){d.err=String(e).slice(0,200);await pg.ctx.close().catch(()=>{})}
    add(R,'s-audit-legends','iPad upright with Details open: the Security zones legend and the compare key sit on the free plan and do not overlap Details (the Selection tab can be hit), the compare key is clear of the compass and of its own message, and the tutorial offer on an empty plan is clear of Details with its ✕ reachable',
      !d.err&&d.legendShown&&d.legend===0&&d.tab==='ok'&&d.cmp===0&&d.cmpNorth===0&&d.toastCmp===0&&d.offer===0&&d.offerX==='ok'&&d.offerGo==='ok'&&!d.errs.length,d)}
  /* 2. the credit on a phone is on the layer of the design space: on top of the plan and the 3D view, and not shown while a sheet, strip or menu is open (owner, 5 Dec 2026; before that it sat on top of them all, audit U5); hidden in Walk */
  {const out={};for(const [nm,opt] of [['upright',PHONE],['sideways',{viewport:{width:750,height:342},deviceScaleFactor:2,isMobile:ENGINE==='chromium',hasTouch:true}]]){const bad=[];const pg=await open(opt);
      try{const chk=async(v,want)=>{const r=await ev(pg,()=>{const e=document.querySelector('.credit');if(!e)return 'missing';const cs=getComputedStyle(e),a=e.getBoundingClientRect();if(cs.display==='none'||cs.visibility==='hidden'||!a.width)return 'not shown';if(a.left<0||a.top<0||a.right>innerWidth||a.bottom>innerHeight)return 'off screen';
            e.style.pointerEvents='auto';const hid=[[a.left+6,a.top+4],[a.right-6,a.top+4],[a.left+a.width/2,a.top+a.height/2],[a.left+6,a.bottom-4],[a.right-6,a.bottom-4]].map(([x,y])=>document.elementFromPoint(x,y)).find(t=>t!==e);e.style.pointerEvents='';return hid?'under '+(hid.id||hid.className):'ok'});if(r!==(want||'ok'))bad.push(v+': '+r)};const gone='not shown';
        const sheet=async m=>{await click(pg,`#mbar [data-m=${m}]`);await pg.waitForTimeout(450)};
        await chk('plan');await sheet('lib');await chk('Library',gone);await sheet('lib');await ev(pg,()=>{const o=window.__osp;o.setSel([o.S().objs.find(x=>x.t==='item').id])});await sheet('insp');await chk('Details',gone);await sheet('insp');
        await sheet('draw');await chk('Draw',gone);await sheet('draw');await sheet('more');await chk('More',gone);await sheet('more');
        await ev(pg,()=>window.__osp.setTool('paint'));await pg.waitForTimeout(400);if(await ev(pg,()=>document.querySelector('#paintstrip').hidden))bad.push('paint strip did not open');await chk('paint strip',gone);await ev(pg,()=>window.__osp.setTool('select'));
        await click(pg,'#b-floor');await pg.waitForTimeout(300);await chk('floor menu',gone);await ev(pg,()=>document.querySelector('#b-floor').click());
        const look=await ev(pg,()=>{const e=document.querySelector('.credit'),cs=getComputedStyle(e),a=e.getBoundingClientRect();return {bg:cs.backgroundColor,right:Math.round(innerWidth-a.right),above:Math.round(innerHeight-a.bottom)}});/* plain faded text, no ground (owner's choice, 3 Dec 2026) */if(!/rgba\(.*, 0\)|transparent/.test(look.bg))bad.push('has a ground');if(look.right>12||look.above<58||look.above>72)bad.push('moved: '+JSON.stringify(look));
        await ev(pg,()=>document.querySelector('#v3d').click());await pg.waitForTimeout(2000);await chk('3d');await ev(pg,()=>{const o=window.__osp;if(o.walkStart)o.walkStart({pos:[0,0],yaw:0})});await pg.waitForTimeout(1200);
        const walk=await ev(pg,()=>getComputedStyle(document.querySelector('.credit')).display);if(walk!=='none')bad.push('shown in Walk');if(pg.errs.length)bad.push('error '+pg.errs[0])}catch(e){bad.push('error '+String(e).slice(0,160))}finally{await pg.ctx.close()}out[nm]=bad}
    add(R,'s-credit-phone','Phone, upright and sideways: the credit stays above the bottom bar on the right, as plain text with no ground, on top of the plan and of the 3D view (not covered at five points); not shown while the Library, Details, Draw or More sheet, the paint strip or the floor menu is open, and back when it closes; hidden in Walk as before',Object.values(out).every(x=>!x.length),out)}
  /* 3. U7, U8, U11: the tutorial card, the compass and messages keep off each other */
  {let d={};try{const pg=await open(TAB([834,1194]),{sample:false});await ev(pg,LIB);
      d.tut=await ev(pg,async()=>{const o=window.__osp,r={};o.tutStart(0);await W(1800);r.cardNorth=OV('#tut','#north');r.cardDeg=OV('#tut','#north .nv');o.toast('Comparing with: Before the change was made to this plan');await W(700);r.toastCard=OV('#toast','#tut');
        r.counter=[];for(let c=0;c<o.tutChapters().length;c++){o.tutStart(c);await W(700);const m=document.querySelector('#tut .th .muted');if(m)r.counter.push(Math.round(m.getBoundingClientRect().height/parseFloat(getComputedStyle(m).lineHeight)))}return r});d.errs=pg.errs.slice(0,3);await pg.ctx.close();
      const p2=await open({viewport:{width:1100,height:800}});await ev(p2,LIB);d.hint=await ev(p2,async()=>{const o=window.__osp;o.setTool('room');o.toast('A message long enough to be as wide as the hint');await W(600);return OV('#toast','#hint')});
      await ev(p2,()=>document.querySelector('#v3d').click());await p2.waitForTimeout(2500);d.d3=await ev(p2,async()=>{window.__osp.toast('A message long enough to be as wide as the hint');await W(600);return {toast:OV('#toast','#hint'),lib:OV('#hint','#d-lib'),insp:OV('#hint','#d-insp'),north:OV('#hint','#north')}});await p2.ctx.close();
      d.sun={};for(const vp of [[390,664],[320,568]]){const p3=await open({viewport:{width:vp[0],height:vp[1]},deviceScaleFactor:2,isMobile:ENGINE==='chromium',hasTouch:true});await ev(p3,LIB);await ev(p3,()=>document.querySelector('#v3d').click());await p3.waitForTimeout(2500);await ev(p3,()=>document.querySelector('#v3-sun').click());await p3.waitForTimeout(800);
        d.sun[vp[0]]=await ev(p3,()=>({shown:!document.querySelector('#toast').hidden&&!document.querySelector('#sun-bar').hidden,slider:OV('#toast','#sun-time')}));await p3.ctx.close()}}catch(e){d.err=String(e).slice(0,200)}
    add(R,'s-audit-toast-card','The tutorial card on an iPad upright is clear of the compass and its degrees, and a message is clear of the card; the step counter stays on one line in every chapter; at 1100 px a message is clear of the tool hint in 2D and 3D and the hint is clear of both drawers and the compass; on a phone (390 and 320 px) the Sun study message is off the time slider',
      !d.err&&d.tut&&d.tut.cardNorth===0&&d.tut.cardDeg===0&&d.tut.toastCard===0&&d.tut.counter.length>=9&&d.tut.counter.every(n=>n===1)&&d.hint===0&&d.d3.toast===0&&d.d3.lib===0&&d.d3.insp===0&&d.d3.north===0&&[390,320].every(k=>d.sun[k].shown&&d.sun[k].slider===0)&&!d.errs.length,d)}
  /* 4. U9, U10, U12, U13, A5, A6, A9, A10: fields, outlines, small text and sizes, in the light and the dark theme */
  {const d={};try{for(const th of ['light','dark']){const pg=await open({viewport:{width:1400,height:900},colorScheme:th,reducedMotion:'reduce'});await ev(pg,LIB);await pg.click('#b-floor');await pg.click('[data-fl=__manage]');await pg.waitForTimeout(300);await pg.click('#b-set');await pg.waitForTimeout(300);
        d[th]=await ev(pg,()=>{const g=(q,p,ps)=>{const e=typeof q==='string'?[...document.querySelectorAll(q)].find(x=>x.getClientRects().length):q;return e?getComputedStyle(e,ps||null)[p]:null},r={},pan=g('#pop-set','backgroundColor'),dr=g('#d-insp','backgroundColor');
          const f=[...document.querySelectorAll('.fld3 input')].find(x=>x.getClientRects().length),fs=getComputedStyle(f);r.floorField=[fs.borderTopStyle,fs.borderTopWidth,CR(fs.borderTopColor,dr),CR(fs.color,fs.backgroundColor)];
          r.outline={select:CR(g('#pop-set select','borderTopColor'),pan),search:CR(g('#lib-q','borderTopColor'),g('#d-lib','backgroundColor')),chip:CR(g('#lib-cats .chip:not(.on)','borderTopColor'),g('#d-lib','backgroundColor')),field:CR(g('.fld input','borderTopColor')||g('.fld select','borderTopColor'),dr)};
          const off=[...document.querySelectorAll('.sw input')].find(i=>!i.checked&&i.getClientRects().length);r.switchOff=off?[CR(getComputedStyle(off.nextElementSibling).backgroundColor,pan),CR(getComputedStyle(off.nextElementSibling).backgroundColor,'rgb(255,255,255)')]:null;
          const sz=q=>{const e=[...document.querySelectorAll(q)].find(x=>x.getClientRects().length);if(!e)return [0,0];const b=e.getBoundingClientRect();return [Math.round(b.width),Math.round(b.height)]};r.sizes={csw:sz('.csw'),cwheel:sz('.cwheel'),sw:sz('.sw'),cdef:sz('.cdef')};
          const x=[...document.querySelectorAll('.ptab .x')][0];r.tabX=x?[getComputedStyle(x).opacity,CR(getComputedStyle(x).color,g('.ptab.on','backgroundColor'))]:null;r.placeholder=CR(g('#lib-q','color','::placeholder'),g('#lib-q','backgroundColor'));
          const s=document.querySelector('#status'),c0=s.className;s.className='status dirty';r.warn=CR(getComputedStyle(s.querySelector('span')).color,g('header.top','backgroundColor'));s.className='status pending';r.pulse=getComputedStyle(s.querySelector('i')).animationName;s.className=c0;
          const t=document.createElementNS('http://www.w3.org/2000/svg','text');t.setAttribute('class','tutt');document.querySelector('#L-over').appendChild(t);r.tutLabel=CR(getComputedStyle(t).fill,getComputedStyle(document.documentElement).getPropertyValue('--paper').trim().replace(/^#(..)(..)(..)$/,(m,a,b,c)=>`rgb(${parseInt(a,16)},${parseInt(b,16)},${parseInt(c,16)})`));t.remove();
          r.nameCut=g('#pname','textOverflow');return r});d[th].errs=pg.errs.slice(0,3);
        if(th==='light'){await pg.keyboard.press('Escape');await ev(pg,()=>document.querySelector('#v3d').click());await pg.waitForTimeout(2500);await ev(pg,()=>document.querySelector('#v3-sun').click());await pg.waitForTimeout(500);const c=await ev(pg,()=>{const r=document.querySelector('#v3 canvas').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});await mdrag(pg,c,[c[0]+180,c[1]+10]);
          d.north=[await ev(pg,()=>document.querySelector('#sun-north').value)];await pg.fill('#sun-north','30');await pg.waitForTimeout(300);await ev(pg,()=>document.querySelector('#sun-north').blur());await pg.waitForTimeout(200);d.north.push(await ev(pg,()=>[window.__osp.S().north,document.querySelector('#sun-north').value]))}
        await pg.ctx.close()}
      const p2=await open({viewport:{width:320,height:568},deviceScaleFactor:2,isMobile:ENGINE==='chromium',hasTouch:true});d.menu320=await ev(p2,async()=>{document.querySelector('#b-set').click();await new Promise(r=>setTimeout(r,300));const p=document.querySelector('#pop-set'),r=p.getBoundingClientRect();return {open:!p.hidden,left:Math.round(r.left),right:Math.round(r.right),vw:innerWidth}});await p2.ctx.close()}catch(e){d.err=String(e).slice(0,200)}
    const okT=t=>t&&t.floorField[0]==='solid'&&t.floorField[2]>=3&&t.floorField[3]>=4.5&&Object.values(t.outline).every(v=>v>=3)&&t.switchOff&&t.switchOff[0]>=3&&t.switchOff[1]>=3&&Object.values(t.sizes).every(s=>s[0]>=24&&s[1]>=24)&&t.tabX&&+t.tabX[0]===1&&t.tabX[1]>=4.5&&t.placeholder>=4.5&&t.warn>=4.5&&t.pulse==='none'&&t.tutLabel>=4.5&&t.nameCut==='ellipsis'&&!t.errs.length;
    add(R,'s-audit-fields','Light and dark: the per-floor height fields have a drawn outline and readable text; field, search, chip and switch outlines are at least 3:1 on their panel; the tab ×, placeholders, the amber save status and the tutorial\'s plan labels are at least 4.5:1; colour swatches and switches are at least 24 px; the save dot does not pulse with reduced motion; a long plan name ends in an ellipsis. The Sun bar\'s North shows plan north (0 after orbiting; typing 30 sets north to 30). At 320 px the Settings menu is on the screen',
      !d.err&&okT(d.light)&&okT(d.dark)&&d.north&&d.north[0]==='0'&&d.north[1][0]===30&&d.north[1][1]==='30'&&d.menu320&&d.menu320.open&&d.menu320.left>=0&&d.menu320.right<=d.menu320.vw,d)}
  /* 5. A2: menus by keyboard */
  {let d={};const pg=await open({viewport:{width:1400,height:900}});try{d.menus={};
      for(const [t,p] of [['#b-set','#pop-set'],['#b-more','#pop-more'],['#t-layers','#pop-layers'],['#b-floor','#pop-floor'],['#t-shape','#pop-shape'],['#status','#pop-save']]){await pg.keyboard.press('F6');await ev(pg,t=>document.querySelector(t).focus(),t);const pre=await ev(pg,t=>{const e=document.querySelector(t);return e.getAttribute('aria-haspopup')==='true'&&e.getAttribute('aria-expanded')==='false'},t);
        await pg.keyboard.press('Enter');await pg.waitForTimeout(250);const o=await ev(pg,([t,p])=>{const e=document.querySelector(t),m=document.querySelector(p);return !m.hidden&&e.getAttribute('aria-expanded')==='true'&&m.contains(document.activeElement)&&!!m.getAttribute('aria-label')},[t,p]);
        await pg.keyboard.press('Tab');const inside=await ev(pg,p=>{const m=document.querySelector(p),a=document.activeElement;return m.contains(a)&&a!==m&&!window.__osp.is3D()},p);
        await pg.keyboard.press('Escape');await pg.waitForTimeout(200);if(!await ev(pg,p=>document.querySelector(p).hidden,p)){await pg.keyboard.press('Escape');await pg.waitForTimeout(200)}
        const c=await ev(pg,([t,p])=>document.querySelector(p).hidden&&document.querySelector(t).getAttribute('aria-expanded')==='false'&&document.activeElement===document.querySelector(t),[t,p]);d.menus[p]=[pre,o,inside,c].map(Number).join('')}
      d.errs=pg.errs.slice(0,3)}catch(e){d.err=String(e).slice(0,200)}finally{await pg.ctx.close()}
    add(R,'s-menu-focus','Keyboard: Settings, Menu, Layers, the floor menu, Custom shape and the save panel each say they open a menu (aria-haspopup, aria-expanded), take the focus when opened with Enter, give Tab to their first control without switching the view, and on Esc close and hand the focus back to their button (each shows 1111)',!d.err&&d.menus&&Object.values(d.menus).length===6&&Object.values(d.menus).every(v=>v==='1111')&&!d.errs.length,d)}
  /* 6. A3: dialogs by keyboard */
  {let d={};const pg=await open({viewport:{width:1400,height:900}});try{d.dlg={};
      for(const [item,modal] of [['#m-plans','#plans-modal'],['#m-snaps','#snap-modal'],['#m-keys','#keys-modal'],['#m-guide','#guide-modal']]){await pg.keyboard.press('F6');await ev(pg,()=>document.querySelector('#b-more').focus());await pg.keyboard.press('Enter');await pg.waitForTimeout(200);await ev(pg,i=>document.querySelector(i).focus(),item);await pg.keyboard.press('Enter');await pg.waitForTimeout(500);
        const o=await ev(pg,m=>{const e=document.querySelector(m);return !e.hidden&&e.getAttribute('aria-modal')==='true'&&e.contains(document.activeElement)},modal);let leaks=0;const seen=new Set();
        for(let i=0;i<30;i++){await pg.keyboard.press('Tab');const r=await ev(pg,m=>{const e=document.querySelector(m),a=document.activeElement;return [e.contains(a),a.id||a.tagName+':'+(a.textContent||'').trim().slice(0,12)]},modal);if(!r[0])leaks++;seen.add(r[1])}
        await pg.keyboard.press('Shift+Tab');const sh=await ev(pg,m=>document.querySelector(m).contains(document.activeElement)&&!window.__osp.is3D(),modal);await pg.keyboard.press('Escape');await pg.waitForTimeout(300);
        const c=await ev(pg,m=>document.querySelector(m).hidden&&document.activeElement.id==='b-more',modal);d.dlg[modal]=[o,leaks===0&&seen.size>=2,sh,c].map(Number).join('')}
      for(const [fn,modal] of [['campusOpen','#campus-modal'],['progOpen','#prog-modal']]){await pg.keyboard.press('F6');await ev(pg,()=>document.querySelector('#b-more').focus());await ev(pg,fn=>window.__osp[fn](),fn);await pg.waitForTimeout(400);
        const o=await ev(pg,m=>{const e=document.querySelector(m);return !e.hidden&&e.getAttribute('aria-modal')==='true'&&e.contains(document.activeElement)},modal);await pg.keyboard.press('Tab');await pg.keyboard.press('Tab');const inside=await ev(pg,m=>document.querySelector(m).contains(document.activeElement),modal);await ev(pg,m=>{document.querySelector(m).hidden=true},modal);await pg.waitForTimeout(200);d.dlg[modal]=[o,inside].map(Number).join('')}
      await pg.keyboard.press('F6');await ev(pg,()=>document.querySelector('#b-find').focus());await pg.keyboard.press('Enter');await pg.waitForTimeout(300);const so=await ev(pg,()=>!document.querySelector('#cmdk').hidden&&document.querySelector('#cmdk').getAttribute('aria-modal')==='true'&&document.activeElement.id==='cmdk-in');
      await pg.keyboard.press('Escape');await pg.waitForTimeout(300);d.search=[so,await ev(pg,()=>document.querySelector('#cmdk').hidden&&document.activeElement.id==='b-find')].map(Number).join('');d.errs=pg.errs.slice(0,3)}catch(e){d.err=String(e).slice(0,200)}finally{await pg.ctx.close()}
    add(R,'s-dialog-focus','Keyboard: My plans, Snapshots, Shortcuts and the User guide each take the focus when opened, are marked modal, keep Tab and Shift Tab inside (30 presses, view not switched) and on Esc hand the focus back to the Menu button (1111 each); Campus and Programme take the focus and keep Tab inside (11); Search takes the focus and on Esc gives it back to the button that opened it (11)',
      !d.err&&d.dlg&&['#plans-modal','#snap-modal','#keys-modal','#guide-modal'].every(k=>d.dlg[k]==='1111')&&d.dlg['#campus-modal']==='11'&&d.dlg['#prog-modal']==='11'&&d.search==='11'&&!d.errs.length,d)}
  /* 7. A4: the plan, the save status and the compass by keyboard; [ and ] step the selection; both key sets */
  {const d={};for(const hash of ['#osp-debug','#osp-debug-su']){const pg=await open({viewport:{width:1400,height:900}},{hash});const r={};try{
        r.roles=await ev(pg,()=>{const q=s=>document.querySelector(s);return [q('#plan').getAttribute('role'),q('#plan').tabIndex,q('#status').getAttribute('role'),q('#status').tabIndex,q('#north').getAttribute('role'),q('#north').tabIndex].join()});
        await pg.keyboard.press('F6');const order=[];for(let i=0;i<60&&!(order.includes('status')&&order.includes('plan')&&order.includes('north'));i++){/* Safari's engine gives Tab to text boxes only; Option+Tab is its key for every control */await pg.keyboard.press(ENGINE==='webkit'?'Alt+Tab':'Tab');order.push(await ev(pg,()=>document.activeElement.id||''))}
        r.order=order.slice(0,60).join(' ');r.reached=['status','plan','north'].every(k=>order.includes(k))&&!await ev(pg,()=>window.__osp.is3D());
        await ev(pg,()=>document.querySelector('#north').focus());await pg.keyboard.press('ArrowRight');await pg.keyboard.press('ArrowRight');r.north=await ev(pg,()=>[window.__osp.S().north,document.querySelector('#north').getAttribute('aria-valuenow')].join());await pg.keyboard.press('Home');
        await ev(pg,()=>document.querySelector('#status').focus());await pg.keyboard.press('Enter');await pg.waitForTimeout(200);r.savePanel=await ev(pg,()=>!document.querySelector('#pop-save').hidden);await pg.keyboard.press('Escape');await pg.waitForTimeout(200);
        const sel=()=>ev(pg,()=>{const o=window.__osp;return o.S().objs.filter(x=>o.isSel(x.id)).map(x=>x.id).join()});await ev(pg,()=>document.querySelector('#plan').focus());await pg.keyboard.press(']');const a=await sel();await pg.keyboard.press(']');const b2=await sel();await pg.keyboard.press('[');const c=await sel();
        r.step=!!a&&!a.includes(',')&&!!b2&&a!==b2&&c===a&&await ev(pg,()=>window.__osp.tool())==='select';
        /* after a click on the plan, Tab still switches the view */
        const p=await C(pg,0.5,0.3);await pg.mouse.click(p[0],p[1]);await pg.keyboard.press('Tab');await pg.waitForTimeout(700);r.tabSwitches=await ev(pg,()=>window.__osp.is3D());r.errs=pg.errs.slice(0,3)}catch(e){r.err=String(e).slice(0,200)}finally{await pg.ctx.close()}d[hash]=r}
    add(R,'s-plan-keys','Keyboard, StoreyBook and SketchUp keys: the plan is an application region that can hold the focus; after F6, Tab reaches the save status, the plan and the compass without switching the view; the arrow keys turn the compass (two presses: 10°); Enter on the save status opens its panel; ] and [ step the selection one object at a time and start no tool; after a click on the plan Tab switches to 3D as before',
      Object.values(d).length===2&&Object.values(d).every(r=>!r.err&&r.roles==='application,0,button,0,slider,0'&&r.reached&&r.north==='10,10'&&r.savePanel&&r.step&&r.tabSwitches===true&&!r.errs.length),d)}
  /* 8. A10, U14: header buttons and rows on touch screens */
  {const d={};try{const hd=()=>{const h=document.querySelector('header.top').getBoundingClientRect(),bs=[...document.querySelectorAll('header.top button')].filter(x=>x.getClientRects().length).map(x=>x.getBoundingClientRect());return {h:Math.round(h.height),rows:new Set(bs.map(r=>Math.round((r.top+r.height/2)/8))).size,min:Math.round(Math.min(...bs.map(r=>Math.min(r.width,r.height))))}};
      for(const [k,vp,two] of [['ipad1024',[1024,1366],0],['ipadWide',[1194,834],0],['ipad834two',[834,1194],1],['phone390',[390,664],0],['phone320',[320,568],0]]){const pg=await open(vp[0]<821?{viewport:{width:vp[0],height:vp[1]},deviceScaleFactor:2,isMobile:ENGINE==='chromium',hasTouch:true}:TAB(vp));
        if(two){await ev(pg,()=>{const o=window.__osp;o.newTab(o.blankPlan())});await pg.waitForTimeout(400)}d[k]=await ev(pg,hd);if(two)d[k].campus=await ev(pg,()=>document.querySelector('#vcamp').getClientRects().length>0);await pg.ctx.close()}}catch(e){d.err=String(e).slice(0,200)}
    add(R,'s-header-touch','Touch screens: header buttons are at least 44 px on an iPad 1024 px wide and wider, on one row; an iPad upright with two plans open keeps Save on the same row as the Campus button; a phone header stays two rows of 40 px buttons (44 px wraps it onto a third row at 390 and 320 px)',
      !d.err&&d.ipad1024.min>=44&&d.ipad1024.rows===1&&d.ipadWide.min>=44&&d.ipadWide.rows===1&&d.ipad834two.campus&&d.ipad834two.rows===1&&d.ipad834two.min>=40&&d.phone390.rows===2&&d.phone390.min>=40&&d.phone390.h<=112&&d.phone320.rows===2&&d.phone320.min>=40&&d.phone320.h<=112,d)}
  return R}
/* the UX findings of the 5.0.0 audit (X2 to X13, F11, and the 3D half of B5), each walked through the real interface */
export async function auditUx(b){const R=[];const base=devFile().replace(/#.*$/,'');
  const open=async(opt,su)=>{const ctx=await b.newContext(opt);const pg=await ctx.newPage();pg.ctx=ctx;pg.errs=[];pg.msgs=[];pg.on('pageerror',e=>pg.errs.push(e.message));pg.on('dialog',d=>{pg.msgs.push(d.message());d.accept().catch(()=>{})});await pg.goto(base+(su?'#osp-debug-su':'#osp-debug'),{waitUntil:'load'});await pg.waitForFunction(()=>window.__osp&&window.__osp.S,{timeout:20000});await pg.waitForTimeout(800);return pg};
  const DESK={viewport:{width:1400,height:900}},IPAD={viewport:{width:1366,height:1024},deviceScaleFactor:1,isMobile:ENGINE==='chromium',hasTouch:true},IPADP={viewport:{width:834,height:1112},deviceScaleFactor:1,isMobile:ENGINE==='chromium',hasTouch:true};
  const SEED=()=>{const o=window.__osp;o.addObjs([{id:'r1',t:'room',name:'Office',pts:[[0,0],[8000,0],[8000,6000],[0,6000]],gid:null},{id:'d1',t:'item',name:'Desk',cat:'Furniture',shape:'rect',x:2000,y:2000,w:1200,d:600,h:750,r:0}]);o.setSel([]);o.fit()};
  const toastN=pg=>ev(pg,()=>window.__osp.toasts().length),toasts=(pg,n)=>ev(pg,n=>window.__osp.toasts().slice(n).map(t=>t.m),n);
  const hint=pg=>ev(pg,()=>{const h=document.querySelector('#hint');return h&&!h.hidden?h.textContent:''});
  const find=async(pg,q)=>{await ev(pg,()=>window.__osp.cmdkOpen());await pg.fill('#cmdk-in',q);await pg.waitForTimeout(80);const r=await ev(pg,()=>[...document.querySelectorAll('#cmdk-list .cmdk-it')].slice(0,5).map(e=>({nm:e.querySelector('.nm').textContent,key:(e.querySelector('kbd')||{}).textContent||''})));return r};
  const shut=pg=>pg.keyboard.press('Escape');
  /* what the hint must clear: the dock and any open drawer; and all of its words must show */
  const LAY=()=>{const h=document.querySelector('#hint');if(!h||h.hidden)return{none:true};const r=h.getBoundingClientRect(),m=document.querySelector('#main').getBoundingClientRect(),hit=q=>{const e=document.querySelector(q);if(!e||e.hidden)return false;const b=e.getBoundingClientRect();return b.width>0&&b.height>0&&r.left<b.right-1&&r.right>b.left+1&&r.top<b.bottom-1&&r.bottom>b.top+1};
    const es=document.querySelector('#esc'),eb=es&&!es.hidden?es.getBoundingClientRect():null,over=(a,q)=>{const e=document.querySelector(q);if(!a||!e||e.hidden)return false;const b=e.getBoundingClientRect();return b.width>0&&a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1};
    return{w:Math.round(r.width),h:Math.round(r.height),cut:h.scrollWidth>h.clientWidth+1||getComputedStyle(h).textOverflow==='ellipsis'&&getComputedStyle(h).whiteSpace==='nowrap',out:r.left<m.left-1||r.right>m.right+1||r.top<m.top-1||r.bottom>m.bottom+1,dock:hit('.dock'),lib:hit('#d-lib'),insp:hit('#d-insp'),
      esc:eb?{t:es.textContent.trim(),bad:over(eb,'#hint')||over(eb,'.dock')||over(eb,'#d-lib')||over(eb,'#d-insp')||eb.left<0||eb.right>innerWidth||eb.top<m.top||eb.bottom>m.bottom}:null}};
  const KEYWORDS=/\b(Esc|Ctrl|Shift|Alt|Enter|Tab|PageUp|PageDown|F8)\b|\b(middle|right-drag|right-click|wheel)\b|\b[Cc]lick/;

  /* 1. 3D on a touch screen: tap an object, then tap where it goes / turns */
  {const pg=await open(IPAD,true);let d={};try{await ev(pg,SEED);const t=await touch(pg);await to3D(pg);
      const P3=(x,y,h)=>ev(pg,([x,y,h])=>{const T=window.__osp.T3(),v=new T.THREE.Vector3(x/1000,(h||0)/1000,y/1000).project(T.camera),r=document.querySelector('#v3c').getBoundingClientRect();return [r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]},[x,y,h]);
      const desk=()=>ev(pg,()=>{const q=window.__osp.S().objs.find(o=>o.id==='d1');return {x:Math.round(q.x),y:Math.round(q.y),r:q.r||0}});
      /* where a ray through the desk top meets the floor: that is the point a tap on the desk picks it up by */
      const FP=(x,y)=>ev(pg,([x,y])=>{const cam=window.__osp.T3().camera.position,k=cam.y/(cam.y-0.75);return [(cam.x+(x/1000-cam.x)*k)*1000,(cam.z+(y/1000-cam.z)*k)*1000]},[x,y]);
      await ev(pg,()=>window.__osp.setTool('su-move'));const f1=await FP(2000,2000);let a=await P3(2000,2000,750),c=await P3(f1[0]+2000,f1[1]+1000,0);await t.tap(a[0],a[1]);await pg.waitForTimeout(300);d.picked=await ev(pg,()=>!!window.__osp.SU().mv);
      await t.tap(c[0],c[1]);await pg.waitForTimeout(500);d.moved=await desk();d.mvDone=await ev(pg,()=>!window.__osp.SU().mv);
      await ev(pg,()=>{window.__osp.setSel([]);window.__osp.setTool('su-rotate')});await pg.waitForTimeout(200);a=await P3(d.moved.x,d.moved.y,750);await t.tap(a[0],a[1]);await pg.waitForTimeout(300);d.turning=await ev(pg,()=>{const r=window.__osp.SU().rt;return !!r&&r.stage===2});
      /* the second tap: a quarter turn round the desk from where the first tap's ray met the floor */
      const f2=await FP(d.moved.x,d.moved.y);let dx=f2[0]-d.moved.x,dy=f2[1]-d.moved.y;const L=Math.hypot(dx,dy);if(L<100){dx=1;dy=0}else{dx/=L;dy/=L}
      c=await P3(d.moved.x-dy*1200,d.moved.y+dx*1200,0);d.tap2=c.map(Math.round);await t.tap(c[0],c[1]);await pg.waitForTimeout(500);d.turned=await desk();d.rtDone=await ev(pg,()=>!window.__osp.SU().rt);d.errs=pg.errs.slice(0,3)}catch(e){d.err=String(e).slice(0,200)}finally{await pg.ctx.close()}
    add(R,'s-ux-3d-tap','3D on a touch screen, Move and Rotate: tap a desk, then tap the floor, and the desk goes there; tap it, then tap to one side, and it turns (a finger gives no pointer move before the second tap, so it used to commit nothing)',!d.err&&d.picked&&d.mvDone&&d.moved&&Math.hypot(d.moved.x-4000,d.moved.y-3000)<300&&d.turning&&d.rtDone&&d.turned&&Math.abs(d.turned.r)%360>=15&&!d.errs.length,d)}

  /* 2. tooltips and Search name the keys of the key set in use: every key a tooltip or a Search row shows is pressed */
  for(const su of [false,true]){const pg=await open(DESK,su);const d={bad:[],n:0,rows:0};try{await ev(pg,SEED);
      const tips=await ev(pg,()=>[...document.querySelectorAll('.dock [data-tool]')].map(b=>({tool:b.dataset.tool,title:b.title})).concat(['#b-find','#t-lib','#t-rcp','#t-insp'].map(q=>({q,title:document.querySelector(q).title}))));
      const st=()=>ev(pg,()=>{const o=window.__osp,P=o.P();return {tool:o.tool(),lib:!!P.lib,insp:!!P.insp,rcp:!!P.rcp,cmdk:!document.querySelector('#cmdk').hidden,foc:document.activeElement?document.activeElement.id:''}});
      const reset=async tool=>{await ev(pg,tool=>{const o=window.__osp;if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();if(!document.querySelector('#cmdk').hidden)document.querySelector('#cmdk').hidden=true;o.setSel([]);o.setTool(tool)},tool);await pg.waitForTimeout(40)};
      const press=k=>pg.keyboard.press(k==='Ctrl+K'?'Control+k':k==='Space'?'Space':k.toLowerCase());
      for(const tp of tips){const inside=[...tp.title.matchAll(/\(([^)]*)\)/g)].map(m=>m[1]).join(' , ');const keys=[...inside.matchAll(/(?<![+\w-])([A-Z])(?![\w+-])/g)].map(m=>m[1]);if(/Ctrl\+K/.test(inside))keys.push('Ctrl+K');if(/(^|, )Space/.test(inside))keys.push('Space');
        for(const k of keys){d.n++;await reset(tp.tool==='select'?'pan':'select');const a=await st();await press(k);await pg.waitForTimeout(120);const z=await st();let ok;
          if(tp.tool)ok=tp.tool==='shape'?/^shape/.test(z.tool):z.tool===tp.tool;else if(tp.q==='#b-find')ok=z.cmdk;else if(tp.q==='#t-lib')ok=k==='Q'?z.foc==='lib-q':z.lib!==a.lib;else if(tp.q==='#t-rcp')ok=z.rcp!==a.rcp;else ok=z.insp!==a.insp;
          if(!ok)d.bad.push((tp.tool||tp.q)+' says '+k+' → '+z.tool);if(z.cmdk)await shut(pg);if(z.rcp!==a.rcp)await press(k);await pg.waitForTimeout(40)}}
      /* Search: the key beside a tool row starts the same tool as choosing the row */
      for(const nm of ['Select','Pan','Room','Walls','Curve','Measure','Text','Paint','Move','Rotate','Eraser','Push/Pull','Scale','Offset','Circle','Arc']){await reset('select');const top=(await find(pg,nm))[0];await pg.keyboard.press('Enter');await pg.waitForTimeout(120);const want=(await st()).tool;
        if(!top||!new RegExp('^'+nm.replace('/','\\/'),'i').test(top.nm)){d.bad.push('Search '+nm+' → '+(top&&top.nm));continue}if(!/^([A-Z]|Space)$/.test(top.key))continue;d.rows++;await reset(want==='select'?'pan':'select');await press(top.key);await pg.waitForTimeout(120);const got=(await st()).tool;if(got!==want)d.bad.push('Search row '+nm+' shows '+top.key+' → '+got+', the row starts '+want)}
      d.errs=pg.errs.slice(0,3)}catch(e){d.err=String(e).slice(0,200)}finally{await pg.ctx.close()}
    add(R,'s-ux-keys-'+(su?'su':'sb'),`${su?'SketchUp':'StoreyBook'} keys: every key named in a toolbar tooltip does what that button does when pressed, and the key beside a tool in Search starts that tool (tooltips and Search used to show StoreyBook keys to everyone: S started Scale, T the tape measure)`,!d.err&&!d.bad.length&&d.n>=(su?13:13)&&d.rows>=(su?12:7)&&!d.errs.length,d)}

  /* 3. locked rooms say why, once for each press; the padlock's tooltip says which way it is */
  {const pg=await open(DESK,true);let d={};try{await ev(pg,SEED);d.t0=await ev(pg,()=>document.querySelector('#b-lock').title);await pg.click('#b-lock');await pg.waitForTimeout(150);d.t1=await ev(pg,()=>document.querySelector('#b-lock').title);
      const at=(x,y)=>scr(pg,x,y);let n=await toastN(pg);await ev(pg,()=>window.__osp.setTool('su-move'));let p=await at(6000,5000);await pg.mouse.click(p[0],p[1]);await pg.waitForTimeout(150);d.move=await toasts(pg,n);
      n=await toastN(pg);await ev(pg,()=>window.__osp.setTool('su-erase'));await mdrag(pg,await at(5000,5000),await at(7500,5200),14);d.erase=await toasts(pg,n);d.kept=await ev(pg,()=>window.__osp.S().objs.some(o=>o.id==='r1'));
      n=await toastN(pg);await ev(pg,()=>window.__osp.setTool('select'));await mdrag(pg,await at(6000,5000),await at(7000,5600),8);d.drag=await toasts(pg,n);d.room=await ev(pg,()=>JSON.stringify(window.__osp.S().objs.find(o=>o.id==='r1').pts[0]));
      n=await toastN(pg);p=await at(6000,5000);await pg.mouse.click(p[0],p[1]);await pg.waitForTimeout(150);d.click=await toasts(pg,n);
      await pg.click('#b-lock');await pg.waitForTimeout(100);d.t2=await ev(pg,()=>document.querySelector('#b-lock').title);d.errs=pg.errs.slice(0,3)}catch(e){d.err=String(e).slice(0,200)}finally{await pg.ctx.close()}
    const one=l=>l&&l.length===1&&/locked/i.test(l[0])&&/padlock/.test(l[0]);
    add(R,'s-ux-locked','Rooms locked: Move clicked on a room, the Eraser dragged across it and Select dragging it each give one message that the rooms are locked and where the padlock is (not one for each pointer move; a plain click on the floor stays quiet); the padlock tooltip reads Unlock while locked',!d.err&&/^Lock/.test(d.t0)&&/^Unlock/.test(d.t1)&&/^Lock/.test(d.t2)&&one(d.move)&&one(d.erase)&&d.kept&&one(d.drag)&&d.room==='[0,0]'&&d.click.length===0&&!d.errs.length,d)}

  /* 4. touch hints: no keyboard or mouse-button words, nothing cut off, clear of the dock and drawers; an iPad has an on-screen Stop placing */
  {const d={bad:[],n:0};
    for(const [opt,su,nm] of [[IPAD,true,'ipad'],[IPADP,true,'ipad-p'],[IPADP,false,'ipad-p-sb']]){const pg=await open(opt,su);try{await ev(pg,SEED);const t=await touch(pg);
        const see=async tag=>{await pg.waitForTimeout(80);const h=await hint(pg),l=await ev(pg,LAY);d.n++;if(!h)d.bad.push(nm+' '+tag+': no hint');else{const k=KEYWORDS.exec(h);if(k)d.bad.push(nm+' '+tag+': "'+k[0]+'" in "'+h.slice(0,90)+'"')}if(l.cut||l.out||l.dock||l.lib||l.insp)d.bad.push(nm+' '+tag+' layout '+JSON.stringify(l));if(l.esc&&l.esc.bad)d.bad.push(nm+' '+tag+' Done button overlaps');return l};
        for(const tool of ['room','poly','spline','measure','text','paint','section','pin','su-move','su-rotate','su-erase','su-push','su-scale','su-tape','su-offset','su-circle','su-arc']){await ev(pg,tool=>window.__osp.setTool(tool),tool);const l=await see(tool);if(!l.esc||l.esc.t!=='Done')d.bad.push(nm+' '+tool+': no Done button')}
        /* a move in hand, and walls with a corner down */
        await ev(pg,()=>{const o=window.__osp;o.setTool('su-move');o.suMoveStart(['d1'],[2000,2000]);o.suMoveApply([500,0]);o.updateHint&&o.updateHint()});await see('moving');await ev(pg,()=>{const o=window.__osp;o.suMoveCommit();o.setTool('poly')});
        {const a=await scr(pg,1000,5000),c=await scr(pg,3000,5000);await t.tap(a[0],a[1]);await pg.waitForTimeout(120);await t.tap(c[0],c[1]);await pg.waitForTimeout(120);await see('walls, two corners');await ev(pg,()=>window.__osp.setTool('select'))}
        /* placing: the longest hint, both drawers' worth of space taken, and the way out */
        await find(pg,'task chair');await pg.keyboard.press('Enter');await pg.waitForTimeout(250);const l=await see('placing');d[nm]={tool:await ev(pg,()=>window.__osp.tool()),esc:l.esc&&l.esc.t,h:l.h,w:l.w};
        if(l.esc){const p=await ev(pg,()=>{const r=document.querySelector('#esc').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});await t.tap(p[0],p[1]);await pg.waitForTimeout(200)}d[nm].after=await ev(pg,()=>window.__osp.tool());
        await to3D(pg);await see('3D');await find(pg,'task chair');await pg.keyboard.press('Enter');await pg.waitForTimeout(250);await see('3D placing');d.errs=(d.errs||[]).concat(pg.errs.slice(0,2))}catch(e){d.bad.push(nm+' '+String(e).slice(0,160))}finally{await pg.ctx.close()}}
    const okp=k=>d[k]&&d[k].tool==='place'&&d[k].esc==='Stop placing'&&d[k].after==='select';
    add(R,'s-ux-touch-hints','iPad (landscape and upright, both key sets): no tool hint names Esc, Ctrl, Shift, Alt, Enter, a mouse button or "click"; every hint shows whole (it wraps) and clear of the dock, the drawers and the screen edge; each tool has a Done button on screen, and Stop placing leaves placing',!d.bad.length&&d.n>=60&&okp('ipad')&&okp('ipad-p')&&okp('ipad-p-sb')&&!(d.errs||[]).length,d)}

  /* 4b. desktop: the hint wraps instead of being cut off, at the sizes where it used to lose its end */
  {const d={bad:[],sizes:{}};
    for(const [w,h,both] of [[1400,900,true],[1100,700,true],[1100,700,false],[1920,1080,true]]){const pg=await open({viewport:{width:w,height:h}},true);try{await ev(pg,SEED);
        await ev(pg,both=>{const P=window.__osp.P();if(!!P.lib!==true)document.querySelector('#t-lib').click();if(both&&!window.__osp.P().insp)document.querySelector('#t-insp').click();if(both&&!window.__osp.P().lib)document.querySelector('#t-lib').click()},both);await pg.waitForTimeout(200);
        const tag=w+'x'+h+(both?'':' one drawer');const see=async what=>{await pg.waitForTimeout(80);const l=await ev(pg,LAY),tx=await hint(pg);if(l.none||l.cut||l.out||l.dock||l.lib||l.insp)d.bad.push(tag+' '+what+' '+JSON.stringify(l));return {l,tx}};
        await find(pg,'task chair');await pg.keyboard.press('Enter');await pg.waitForTimeout(250);const r=await see('placing');d.sizes[tag]=[r.l.w,r.l.h,await ev(pg,()=>{const P=window.__osp.P();return (P.lib?'L':'')+(P.insp?'R':'')})];if(!/Esc stops/.test(r.tx))d.bad.push(tag+' placing hint lost "Esc stops": '+r.tx);
        await ev(pg,()=>window.__osp.setTool('su-move'));await see('move');await ev(pg,()=>window.__osp.setTool('paint'));await see('paint');await to3D(pg);await see('3D')}catch(e){d.bad.push(String(e).slice(0,160))}finally{await pg.ctx.close()}}
    add(R,'s-ux-hint-wrap','Desktop at 1400×900 and 1100×700 with both drawers open (and 1100×700 with one, 1920×1080): the Place, Move, Paint and 3D hints show all their words, wrapped, without touching the dock or a drawer; the Place hint says how to stop',!d.bad.length,d)}

  /* 5. the Measurements box while drawing walls: the length of the segment, nothing before the first click */
  {const pg=await open(DESK,true);let d={};try{await ev(pg,()=>window.__osp.fit());const vcb=()=>ev(pg,()=>{const v=document.querySelector('#vcb');return {l:v.querySelector('.l').textContent,v:v.querySelector('.v').textContent.trim(),shown:!v.hidden}});
      await ev(pg,()=>window.__osp.setTool('poly'));const a=await C(pg,0.4,0.5),c=[a[0]+240,a[1]];await pg.mouse.move(a[0]-60,a[1]-40);await pg.mouse.move(a[0],a[1]);await pg.waitForTimeout(120);d.before=await vcb();
      await pg.mouse.click(a[0],a[1]);for(let i=1;i<=6;i++){await pg.mouse.move(a[0]+40*i,a[1]);await pg.waitForTimeout(20)}await pg.waitForTimeout(150);d.during=await vcb();
      d.want=await ev(pg,x=>{const o=window.__osp,p=o.polyPts()[0],r=document.querySelector('#plan').getBoundingClientRect();return Math.abs((x-r.left)/o.V.k+o.V.x-p[0])},c[0]);
      await pg.keyboard.press('Escape');await pg.keyboard.press('Escape');await ev(pg,()=>window.__osp.setTool('room'));await pg.mouse.move(a[0]+10,a[1]+10);await pg.waitForTimeout(120);d.room=await vcb();d.errs=pg.errs.slice(0,3)}catch(e){d.err=String(e).slice(0,200)}finally{await pg.ctx.close()}
    const len=d.during?+String(d.during.v).replace(/[^0-9.]/g,''):NaN;
    add(R,'s-ux-vcb-length','SketchUp keys, Walls: the Measurements box is labelled Length and shows the length of the segment being drawn (it showed the pointer\'s x, y), and is empty before the first click; Room shows nothing before its first corner',!d.err&&d.before&&d.before.shown&&d.before.l==='Length'&&d.before.v===''&&d.during.l==='Length'&&!/, /.test(d.during.v)&&isFinite(len)&&Math.abs(len-d.want)<=Math.max(60,d.want*0.03)&&d.room.l==='Dimensions'&&d.room.v===''&&!d.errs.length,d)}

  /* 6. one set of names, with SketchUp keys on; Search knows the other words; the Room hint */
  {const pg=await open(DESK,true);let d={};try{await ev(pg,SEED);
      d.lab=await ev(pg,()=>{const tx=q=>{const e=document.querySelector(q);return e?e.textContent.trim():null};return {insp:tx('#t-insp'),layers:tx('#t-layers'),axes:tx('#m-axes'),tip:document.querySelector('#t-insp').title,ltip:document.querySelector('#t-layers').title,aria:document.querySelector('#d-insp').getAttribute('aria-label'),h3:[...document.querySelectorAll('h3')].some(h=>/^(Tags|Entity Info|Axes tool)$/.test(h.textContent.trim()))}});
      d.find={};for(const [q,re] of [['entity info','^Details'],['inspector','^Details'],['tags','^Layers$'],['axes tool','^Design axes'],['line','^Walls$'],['rectangle','^Room$'],['dimension','^Measure$'],['roof','^Roof'],['delete','^(Delete selection|Eraser)$'],['eraser','^Eraser$'],['tape measure','^Tape measure'],['paint bucket','^Paint$'],['components','^Library panel$'],['custom shape','^Shape$'],['ceiling','^Ceiling plan$']]){const r=await find(pg,q);await shut(pg);d.find[q]=r[0]&&r[0].nm;if(!r[0]||!new RegExp(re).test(r[0].nm))(d.miss=d.miss||[]).push(q+' → '+(r[0]&&r[0].nm))}
      d.long=(await find(pg,'walls')).filter(r=>r.nm.length>40).map(r=>r.nm);await shut(pg);
      await ev(pg,()=>window.__osp.setTool('pin'));d.pin=await hint(pg);
      await ev(pg,()=>window.__osp.setTool('room'));d.h0=await hint(pg);const a=await C(pg,0.42,0.72),c=await C(pg,0.56,0.86),n0=await n(pg);await pg.mouse.click(a[0],a[1]);await pg.waitForTimeout(120);d.h1=await hint(pg);await pg.mouse.move(c[0]-30,c[1]-30);await pg.mouse.move(c[0],c[1]);await pg.mouse.click(c[0],c[1]);await pg.waitForTimeout(200);d.h2=await hint(pg);d.added=(await n(pg))-n0;
      d.errs=pg.errs.slice(0,3)}catch(e){d.err=String(e).slice(0,200)}finally{await pg.ctx.close()}
    add(R,'s-ux-names','SketchUp keys: the dock still says Details and Layers and the menu Design axes (no Entity Info, Tags or Axes tool), with the SketchUp word in the tooltip; Search finds entity info, inspector, tags, axes tool, line, rectangle, dimension, roof, delete and more, and names tools by the word on the button; the Pin hint says Review tab; the Room hint mentions click-click, is titled Room while a corner is down, and comes back after each room',!d.err&&d.lab.insp==='Details'&&d.lab.layers==='Layers'&&/^Design axes/.test(d.lab.axes||'')&&/^Details/.test(d.lab.tip)&&/Entity Info/.test(d.lab.tip)&&/Tags/.test(d.lab.ltip)&&d.lab.aria==='Details'&&!d.lab.h3&&!d.miss&&!d.long.length&&/Review tab/.test(d.pin)&&/^Room.*Click one corner, then the opposite corner/.test(d.h0)&&/^Room/.test(d.h1)&&!/Rectangle/.test(d.h1)&&d.h2===d.h0&&d.added===1&&!d.errs.length,d)}

  /* 7. the first-run card */
  {const d={};
    {const pg=await open(IPAD,true);try{const t=await touch(pg);await ev(pg,()=>window.__osp.suSheet(true));await pg.waitForTimeout(200);d.ipad=await ev(pg,()=>{const m=document.querySelector('#su-modal');return {h:m.querySelector('h3').textContent,table:!!m.querySelector('table'),kbd:m.querySelectorAll('kbd').length,su:m.querySelector('[data-su=su]').textContent,sb:m.querySelector('[data-su=sb]').textContent,say:m.querySelector('p').textContent,tut:!!m.querySelector('[data-su=tut]')}});
        await ev(pg,()=>document.querySelector('#su-modal [data-su=sb]').click());await pg.waitForTimeout(100);d.ipad.say2=await ev(pg,()=>document.querySelector('#su-modal p').textContent);
        const n0=await toastN(pg);const p=await ev(pg,()=>{const r=document.querySelector('#su-modal [data-su=x]').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});await t.tap(p[0],p[1]);await pg.waitForTimeout(200);d.ipad.x=await toasts(pg,n0);d.ipad.shut=await ev(pg,()=>document.querySelector('#su-modal').hidden);d.ipad.on=await ev(pg,()=>window.__osp.suOn())}catch(e){d.err=String(e).slice(0,200)}finally{await pg.ctx.close()}}
    {const pg=await openApp(b,{phone:true,url:base+'#osp-debug-su',sample:false});try{await ev(pg,()=>window.__osp.suSheet(true));await pg.waitForTimeout(200);d.phone=await ev(pg,()=>{const m=document.querySelector('#su-modal');return {table:!!m.querySelector('table'),tut:!!m.querySelector('[data-su=tut]'),guide:(m.querySelector('[data-su=guide]')||{}).textContent,fits:m.querySelector('.keys-card').getBoundingClientRect().bottom<=innerHeight+1}});
        await ev(pg,()=>document.querySelector('#su-modal [data-su=guide]').click());await pg.waitForTimeout(200);d.phone.opened=await ev(pg,()=>!document.querySelector('#guide-modal').hidden&&document.querySelector('#su-modal').hidden)}catch(e){d.err=String(e).slice(0,200)}finally{await pg.ctx.close()}}
    {const pg=await open(DESK,true);try{await ev(pg,()=>window.__osp.suSheet(true));await pg.waitForTimeout(200);d.desk=await ev(pg,()=>{const m=document.querySelector('#su-modal');return {h:m.querySelector('h3').textContent,rows:m.querySelectorAll('tbody tr').length,su:m.querySelector('[data-su=su]').textContent,ok:m.querySelector('[data-su=ok]').textContent,tut:!!m.querySelector('[data-su=tut]')}});
        const n0=await toastN(pg);await pg.keyboard.press('Escape');await pg.waitForTimeout(150);d.desk.esc=await toasts(pg,n0);
        await ev(pg,()=>window.__osp.suSheet(false));await pg.waitForTimeout(150);d.desk.h2=await ev(pg,()=>document.querySelector('#su-modal h3').textContent);const n1=await toastN(pg);await pg.click('#su-modal [data-su=x]');await pg.waitForTimeout(100);d.desk.quiet=(await toasts(pg,n1)).length===0}catch(e){d.err=String(e).slice(0,200)}finally{await pg.ctx.close()}}
    const said=l=>l&&l.length===1&&/SketchUp-style tools are on/.test(l[0])&&/Settings › Key bindings/.test(l[0]);
    add(R,'s-ux-first-run','The first-run card asks "How should the tools work?" with Like SketchUp and StoreyBook (press and drag). iPad: no keyboard table and no key names, one sentence for each choice, and ✕ says SketchUp-style tools are on and where to change it. iPhone: Open the user guide in place of the tutorial, and it opens. Desktop: the key table and Confirm stay, Esc gives the same message, and the card opened later from Settings closes quietly',!d.err&&d.ipad&&d.ipad.h==='How should the tools work?'&&!d.ipad.table&&d.ipad.kbd===0&&/^Like SketchUp \(tap, then tap\)$/.test(d.ipad.su)&&/^StoreyBook \(press and drag\)$/.test(d.ipad.sb)&&/^Tap to pick up, tap to put down/.test(d.ipad.say)&&/^Press and drag/.test(d.ipad.say2)&&d.ipad.tut&&said(d.ipad.x)&&d.ipad.shut&&d.ipad.on===true
      &&d.phone&&!d.phone.table&&!d.phone.tut&&d.phone.guide==='Open the user guide'&&d.phone.fits&&d.phone.opened&&d.desk&&d.desk.h==='How should the tools work?'&&d.desk.rows>20&&/^Like SketchUp \(click, move, click\)$/.test(d.desk.su)&&/^Confirm SketchUp keys/.test(d.desk.ok)&&d.desk.tut&&said(d.desk.esc)&&d.desk.h2==='Keys and tools'&&d.desk.quiet,d)}

  /* 8. iPhone: Circle, Scale, Offset and Tape measure are in the Draw sheet, and Circle works by two taps */
  {const pg=await openApp(b,{phone:true,url:base+'#osp-debug-su',sample:false});let d={};try{const t=await touch(pg);const tapS=async s=>{const p=await ev(pg,s=>{const e=document.querySelector(s);e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]},s);await t.tap(p[0],p[1]);await pg.waitForTimeout(200)};
      await tapS('#mbar [data-m=draw]');d.tiles=await ev(pg,()=>[...document.querySelectorAll('#msheet [data-pt]')].map(e=>e.dataset.pt+':'+e.textContent.trim()));d.fits=await ev(pg,()=>{const s=document.querySelector('#msheet').getBoundingClientRect(),l=[...document.querySelectorAll('#msheet [data-pt]')].pop();l.scrollIntoView({block:'nearest'});const q=l.getBoundingClientRect(),top=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);return s.top>=0&&q.bottom<=s.bottom+1&&q.right<=innerWidth&&!!top&&l.contains(top)});
      d.tools=[];for(const k of ['su-scale','su-offset','su-tape','su-circle']){if(k!=='su-scale')await tapS('#mbar [data-m=draw]');await tapS(`#msheet [data-pt=${k}]`);d.tools.push(await ev(pg,()=>window.__osp.tool()))}
      const a=await C(pg,0.5,0.4);const n0=await n(pg);await t.tap(a[0],a[1]);await pg.waitForTimeout(200);await t.tap(a[0]+70,a[1]+20);await pg.waitForTimeout(300);d.round=await ev(pg,()=>window.__osp.S().objs.filter(o=>o.t==='room').map(o=>o.name));d.added=(await n(pg))-n0;d.errs=pg.errs.slice(0,3)}catch(e){d.err=String(e).slice(0,200)}finally{await pg.ctx.close()}
    add(R,'s-ux-phone-draw','iPhone: the Draw sheet also has Circle, Scale, Offset and Tape measure (Search was the only way to them), each tile starts its tool, the sheet scrolls to its last tile, and Circle makes a round room by two taps',!d.err&&['su-circle:Circle','su-scale:Scale','su-offset:Offset','su-tape:Tape measure'].every(x=>d.tiles.includes(x))&&d.fits&&d.tools.join()==='su-scale,su-offset,su-tape,su-circle'&&d.added===1&&/Round room/.test(d.round.join())&&!d.errs.length,d)}

  /* 9. the small ones: wrong file, one floor, snapshot delete, exports and Walk on an empty plan, tutorial notes, the limit boxes and Undo */
  {const pg=await open(DESK,false);let d={};try{
      let n0=await toastN(pg);await ev(pg,()=>{window.__osp.tutCtaShow(true)});await pg.waitForTimeout(150);await ev(pg,()=>{const x=document.querySelector('#tut-cta [data-c=x]');if(x)x.click()});await pg.waitForTimeout(150);d.cta=await toasts(pg,n0);
      n0=await toastN(pg);await pg.setInputFiles('#f-plan',{name:'Level 3.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.7 not a plan')});await pg.waitForTimeout(200);await pg.setInputFiles('#f-plan',{name:'plan.json',mimeType:'application/json',buffer:Buffer.from('{"objs":')});await pg.waitForTimeout(200);d.file=await toasts(pg,n0);
      n0=await toastN(pg);await ev(pg,()=>{document.querySelector('#m-dxf').click();document.querySelector('#m-ifc').click();document.querySelector('#b-walk').click()});await pg.waitForTimeout(150);d.empty=await toasts(pg,n0);d.walk=await ev(pg,()=>window.__osp.walkPick());
      await ev(pg,()=>{document.querySelector('#t-insp').click()});await pg.waitForTimeout(100);await ev(pg,()=>{if(!window.__osp.P().insp)document.querySelector('#t-insp').click();document.querySelector('#d-insp .tabs [data-tab=bld]').click()});await pg.waitForTimeout(200);d.floors=await ev(pg,()=>(document.querySelector('#p-bld .muted')||{}).textContent);
      await ev(pg,SEED);await ev(pg,()=>document.querySelector('#m-snaps').click());await pg.waitForTimeout(200);await ev(pg,()=>{const b=[...document.querySelectorAll('#snap-modal button')].find(x=>/Take snapshot/.test(x.textContent));b.click()});await pg.waitForTimeout(300);
      d.snap=await ev(pg,()=>(window.__osp.snaps()[0]||{}).name);await ev(pg,()=>document.querySelector('#snap-modal [data-snap-del]').click());await pg.waitForTimeout(200);d.confirm=pg.msgs.slice(-1)[0];await pg.keyboard.press('Escape');
      /* the fire limit: one visit to the box is one undo step */
      await ev(pg,()=>{document.querySelector('#d-insp .tabs [data-tab=fire]').click()});await pg.waitForTimeout(250);const p0=await ev(pg,()=>window.__osp.past());await pg.click('#p-fire [data-fire-lim=travel]',{clickCount:3});await pg.keyboard.type('45000');await pg.keyboard.press('Tab');await pg.waitForTimeout(150);
      d.fire={set:await ev(pg,()=>(window.__osp.S().fire||{}).travel),steps:(await ev(pg,()=>window.__osp.past()))-p0};await ev(pg,()=>window.__osp.undo());await pg.waitForTimeout(150);d.fire.undone=await ev(pg,()=>(window.__osp.S().fire||{}).travel);d.fire.objs=await n(pg);
      /* the cost rate: the same */
      await ev(pg,()=>{document.querySelector('#d-insp .tabs [data-tab=sch]').click()});await pg.waitForTimeout(250);const p1=await ev(pg,()=>window.__osp.past());await pg.click('#cost-rate',{clickCount:3});await pg.keyboard.type('3500');await pg.keyboard.press('Tab');await pg.waitForTimeout(150);
      d.cost={set:await ev(pg,()=>{const c=window.__osp.S().cost;return c&&c.rate&&c.rate[c.type]}),steps:(await ev(pg,()=>window.__osp.past()))-p1};await ev(pg,()=>window.__osp.undo());await pg.waitForTimeout(150);d.cost.undone=await ev(pg,()=>{const c=window.__osp.S().cost;return c&&c.rate?c.rate[c.type]:null});
      /* the tutorial: a room that misses the outline gets a word; the offer says where the tutorial went */
      n0=await toastN(pg);await ev(pg,()=>window.__osp.tutStart(0));await pg.waitForTimeout(500);await ev(pg,()=>window.__osp.tutAuto());await pg.waitForTimeout(900);d.step=await ev(pg,()=>document.querySelector('#tut h4').textContent);
      await ev(pg,()=>window.__osp.addObjs([{id:'stray',t:'room',name:'Room',pts:[[14000,1000],[16000,1000],[16000,3000],[14000,3000]],gid:null}]));await pg.waitForTimeout(900);d.stray=(await toasts(pg,n0)).filter(m=>/dashed outline/.test(m));d.stillOn=await ev(pg,()=>document.querySelector('#tut h4').textContent);
      await ev(pg,()=>window.__osp.tutExit());d.errs=pg.errs.slice(0,3)}catch(e){d.err=String(e).slice(0,200)}finally{await pg.ctx.close()}
    add(R,'s-ux-nits','A PDF opened as a plan is called a drawing and pointed to Load floor plan, a broken .json is "not a StoreyBook plan file" (neither says JSON); DXF, IFC and Walk on an empty plan say to draw something first; a new plan has "1 floor"; deleting a snapshot names it and says it cannot be undone; the fire travel limit and the cost rate are each one undo step that Undo takes back; tutorial step 1.2 speaks up about a room off the outline and stays; putting the tutorial offer away says it is under the mortarboard button',
      !d.err&&d.file&&d.file.length===2&&/drawing, not a StoreyBook plan/.test(d.file[0])&&/Load floor plan/.test(d.file[0])&&/not a StoreyBook plan file/.test(d.file[1])&&!/JSON/.test(d.file.join())&&d.empty.length===3&&/Draw something first/.test(d.empty[0])&&/Draw something first/.test(d.empty[1])&&/Draw a room first/.test(d.empty[2])&&!d.walk&&/^1 floor( |$)/.test(d.floors||'')
      &&d.snap&&d.confirm===`Delete the snapshot "${d.snap}"? This cannot be undone.`&&d.fire.set===45000&&d.fire.steps===1&&d.fire.undone!==45000&&d.cost.set===3500&&d.cost.steps===1&&d.cost.undone!==3500&&/Draw the office/.test(d.step)&&d.stray.length===1&&d.stillOn===d.step&&d.cta.length===1&&/mortarboard/.test(d.cta[0])&&!d.errs.length,d)}
  return R}
/* ---- running the layer ----
   GROUPS: the checks in this file, a group at a time, in this order. A group shares one page, so SB_CHECK runs every group that holds a matching id
   (found from the add(R,'id' literals in the group's source) and records only the matching rows.
   A group that throws fails as one row, s-crash-<group>, and keeps the rows it recorded before; the other groups still run.
   checks/smoke/<area>.mjs: checks that are independent by construction (files whose name starts with _ hold shared helpers, not checks).
   Each file exports checks=[{id,name,run(page,helpers),open?,timeout?,also?,from?}]; each check gets a fresh context and page with the dev build at
   #osp-debug (open: {viewport, phone, sample (default false), hash}) and passes when run returns true or {pass:true,detail}.
   A check that records several ids names the others in also: [...] and records each with helpers.add(R,id,name,pass,detail); every id it names must be
   recorded (one that is not fails), and with SB_CHECK only the matching ones are reported.
   from: 'desktop' or 'phone' marks a check moved out of that group (12 Dec 2026): the group's "left no console errors" check (s-desktop-clean,
   p-phone-clean) also counts the errors left on those checks' pages, and running it with SB_CHECK runs them too.
   SB_SMOKE_PAR checks run at a time (default 3), side by side with the groups. A throw or a timeout (timeout ms, default 90000) fails that check
   alone and names it. With SB_CHECK only matching ones are opened at all, so one of them takes seconds */
const GROUPS=[['desktop',desktop],['phone',phone],['from46',from46],['ipadSteppers',ipadSteppers],['roomOrder',roomOrder],['ppFloors',ppFloors],['creditShown',creditShown],
  ['auditBlockers',auditBlockers],['auditUiA11y',auditUiA11y],['tutAutoAlways',tutAutoAlways],['roomSplit',roomSplit],['roomGaps',roomGaps],['ipadTutorial',ipadTutorial],['ownerFixes',ownerFixes],['auditUx',auditUx]];
/* the group check that counts console errors, and the folder checks moved out of that group that it also covers */
const CLEAN={desktop:'s-desktop-clean',phone:'p-phone-clean'};
/* an id built in code, add(R,'s-ux-keys-'+k,...), is kept as its prefix with a trailing '*': it matches when SB_CHECK matches the prefix or names it */
const groupIds=fn=>[...new Set([...fn.toString().matchAll(/add\(R,'([^']+)'(\+?)/g)].map(m=>m[1]+(m[2]?'*':'')))];
const idMatch=(re,id)=>id.endsWith('*')?(re.test(id.slice(0,-1))||re.source.replace(/\\/g,'').includes(id.slice(0,-1))):re.test(id);
const idsOf=c=>[c.id,...(c.also||[])];
export function smokeIds(){return GROUPS.map(([g,fn])=>({group:g,ids:groupIds(fn)}))}
async function loadFolder(){const dir=new URL('./smoke/',import.meta.url);let files=[];try{files=fs.readdirSync(dir).filter(f=>/^[^_.].*\.mjs$/.test(f)).sort()}catch(e){return {checks:[],bad:[]}}
  const checks=[],bad=[];for(const f of files){try{const m=await import(new URL(f,dir).href);if(!Array.isArray(m.checks))throw new Error('exports no checks list');
      for(const c of m.checks){if(!c||typeof c.id!=='string'||typeof c.run!=='function')throw new Error('a check without an id or a run function');checks.push({...c,file:f})}}
    catch(e){bad.push({file:f,err:String(e&&e.message||e).slice(0,300)})}}return {checks,bad}}
/* a fresh page for one folder check: page.errs (page errors and console errors) and page.pe (page errors only) are collected from the start */
async function openFresh(b,o={},hold={}){const ctx=hold.ctx=o.phone?await b.newContext({...devices['iPhone 13']}):await b.newContext({viewport:o.viewport||{width:1400,height:900}});
  const pg=await ctx.newPage();pg.ctx=ctx;pg.errs=[];pg.pe=[];pg.on('pageerror',e=>{pg.pe.push(e.message);pg.errs.push('PE:'+e.message)});pg.on('console',m=>{if(m.type()==='error')pg.errs.push(m.text())});
  await pg.goto(o.hash?devFile().replace(/#.*$/,'')+o.hash:devFile(),{waitUntil:'load'});await pg.waitForFunction(()=>window.__osp&&window.__osp.S,{timeout:20000});
  if(o.sample){await pg.evaluate(()=>{const b=document.querySelector('#m-sample');if(b)b.click()});await pg.waitForTimeout(400)}return pg}
/* one folder check: its rows (one per id it names, filtered by SB_CHECK) and the console errors its page was left with */
async function runFolderCheck(b,c,re){const t0=Date.now();const got=[];
  const add=(R,id,name,pass,detail)=>{const x={id,name,pass:!!pass,detail,ms:Date.now()-t0};if(R&&R!==got)R.push(x);got.push(x)};
  const H={b,ev,n,C,mdrag,libClick,sleep,click,to3D,to2D,scr,touch,ENGINE,devFile,SUKEYS,openApp,add};let pg=null,res,timer,threw=null;const hold={};
  try{res=await Promise.race([(async()=>{pg=await openFresh(b,c.open,hold);return c.run(pg,H)})(),new Promise((_,rej)=>{timer=setTimeout(()=>rej(new Error(`timed out after ${(c.timeout||90000)/1000}s`)),c.timeout||90000)})]);
    if(!Array.isArray(res)){if(typeof res==='boolean')res={pass:res};if(!res||typeof res!=='object')throw new Error('run returned neither true/false nor {pass,detail}');if(!got.some(x=>x.id===c.id))got.push({id:c.id,name:c.name||c.id,pass:!!res.pass,detail:res.detail,ms:Date.now()-t0})}}
  catch(e){threw=`${c.id} (${c.file}) threw: `+String(e&&e.stack||e).slice(0,400)}finally{clearTimeout(timer)}
  const want=idsOf(c),rows=[];
  for(const id of want){const x=got.find(g=>g.id===id);rows.push(x||{id,name:id===c.id&&c.name||id,pass:false,detail:threw||`${c.id} (${c.file}) did not record ${id}`,ms:Date.now()-t0})}
  for(const x of got)if(!want.includes(x.id))rows.push({...x,pass:false,detail:`${c.id} (${c.file}) recorded ${x.id}, which it does not name in id or also`});
  /* a throw after some ids were recorded fails the check's first id too, so it is not lost */if(threw&&want.every(id=>got.some(g=>g.id===id)))rows[0]={...rows[0],pass:false,detail:threw};
  const out=rows.filter(x=>!re||re.test(x.id)).map(x=>{const r=row(x.id,x.name||x.id,x.pass,x.detail==null?'':x.detail,{ms:x.ms,page:pg});r.file='smoke/'+c.file;return r});
  const errs=pg?pg.errs.slice(0,5):[];if(pg&&out.some(r=>!r.pass))await flushShots()/* the picture before the page goes */;if(hold.ctx)try{await Promise.race([hold.ctx.close(),sleep(5000)])}catch(e){}return {rows:out,errs}}
export async function run(b){ids.length=0;const R=[];const re=ONLY();const T=GROUPS.map(([g,fn])=>({g,fn,ids:groupIds(fn)}));
  const {checks,bad}=await loadFolder();
  /* ids are unique across this file and the folder */const seen=new Map();for(const t of T)for(const id of t.ids)seen.set(id,t.g);const pre=[...seen.keys()].filter(k=>k.endsWith('*')).map(k=>k.slice(0,-1));
  for(const c of checks)for(const id of idsOf(c)){if(seen.has(id)||pre.some(p=>id.startsWith(p)))bad.push({file:c.file,err:`duplicate smoke id ${id} (also in ${seen.get(id)||'smoke.mjs'})`});seen.set(id,c.file)}
  for(const x of bad){const id='s-crash-file-'+x.file.replace(/\.mjs$/,'');if(!re||re.test(id)||checks.some(c=>c.file===x.file&&idsOf(c).some(i=>re.test(i))))R.push(row(id,`smoke/${x.file} could not be loaded: ${x.err}`,false,x.err,{ms:0}))}
  const badFiles=new Set(bad.map(x=>x.file));const fc=checks.filter(c=>!badFiles.has(c.file)&&(!re||idsOf(c).some(id=>re.test(id))||(c.from&&CLEAN[c.from]&&re.test(CLEAN[c.from]))));
  const gs=T.filter(t=>!re||re.test('s-crash-'+t.g)||t.ids.some(id=>idMatch(re,id)));
  if(re&&!gs.length&&!fc.length&&!R.length)return [row('s-no-match',`no smoke check id matches SB_CHECK=${process.env.SB_CHECK}`,false,'',{ms:0})];
  /* the folder checks run SB_SMOKE_PAR at a time while the groups run one after another beside them */
  const par=Math.max(1,+process.env.SB_SMOKE_PAR||3);const out=new Array(fc.length);let next=0;
  const pool=Promise.all(Array.from({length:Math.min(par,fc.length)},async()=>{while(next<fc.length){const i=next++;out[i]=await runFolderCheck(b,fc[i],re)}}));
  const GR=[];for(const t of gs){cur=[];lastT=Date.now();const t0=lastT;
    try{GR.push(...await t.fn(b))}catch(e){GR.push(...cur);const id='s-crash-'+t.g;if(!re||re.test(id)||t.ids.some(x=>idMatch(re,x)))GR.push(row(id,`smoke group ${t.g} crashed after ${cur.length} of its checks: ${String(e&&e.message||e).slice(0,200)}`,false,String(e&&e.stack||e).slice(0,400),{ms:Date.now()-t0}))}}
  await pool;R.push(...GR);
  /* a group's console-error check also fails on errors left on the pages of the checks moved out of it */
  for(const [g,cid] of Object.entries(CLEAN)){const r=R.find(x=>x.id===cid);if(!r)continue;const left=fc.map((c,i)=>c.from===g&&out[i]&&out[i].errs.length?`${c.id}: ${out[i].errs.join(' | ')}`:null).filter(Boolean);
    if(left.length){r.pass=false;r.detail=String(r.detail||'')+` · errors on the pages of checks moved out of the ${g} group: `+left.join(' ; ').slice(0,1200)}}
  for(const o of out)R.push(...o.rows);return R}
