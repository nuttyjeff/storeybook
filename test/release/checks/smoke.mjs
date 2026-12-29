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
  await ev(pg,t=>window.__osp.openAnew(t,'saved.json'),JSON.stringify(file));await pg.waitForTimeout(400);const o1=await st();
  add(R,'s-room-open-split','opening a saved plan splits the rooms its walls divide (64 + 32 m², and the room inside a closed wall), as part of loading: no Undo step, the other room untouched, and a note says 2 rooms were split',
    o1.rooms.length===5&&by(o1,'gHall').area===64&&by(o1,'gHall').name==='Hall'&&by(o1,'gIn').name==='Inside'&&by(o1,'gFree').area===24&&o1.rooms.filter(r=>/^Room \d+$/.test(r.name)).length===2&&o1.past===0&&/2 rooms were split along their walls/.test(o1.toast),{rooms:names(o1),past:o1.past,toast:o1.toast});
  const saved=await ev(pg,()=>window.__osp.planJSON());await ev(pg,t=>window.__osp.openAnew(t,'again.json'),saved);await pg.waitForTimeout(400);const o2=await st();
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
  add(R,'s-trunk-library','Trunking is drawn from the Library row Services (found by "trunk", "trunking" and "duct"), not a dock button: clicking it starts the run tool, two clicks and Enter make a run and the tool stays on, and Search "Trunk" starts it too',
    !t0.dock&&t0.row&&fTrunk.includes('trunk')&&fTrunking.includes('trunk')&&fDuct.includes('trunk')&&live.tool==='trunk'&&live.lit&&t1.n===t0.n+1&&/* the tool stays on after a run (owner, 18 Dec 2026) */t1.tool==='trunk'&&/^Services/.test(top||'')&&viaSearch==='trunk',{t0,fTrunk,fTrunking,fDuct,live,t1,top,viaSearch});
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
  /* phone: the Library row starts the tool and the sheet gets out of the way (since the Services work the Draw sheet has a Services tile too) */
  pg=await openApp(b,{phone:true});
  try{const t=await touch(pg);const tap=async q=>{const r=await ev(pg,q=>{const e=document.querySelector(q);e.scrollIntoView({block:'center'});const b=e.getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2]},q);await t.tap(r[0],r[1]);await pg.waitForTimeout(250)};
    await tap('#mbar [data-m="draw"]');const tiles=await ev(pg,()=>[...document.querySelectorAll('#msheet [data-pt]')].map(x=>x.dataset.pt));await tap('#mbar [data-m="draw"]');
    await tap('#mbar [data-m="lib"]');await ev(pg,()=>{const i=document.querySelector('#lib-q');i.value='trunk';i.dispatchEvent(new Event('input',{bubbles:true}))});await pg.waitForTimeout(150);await tap('#lib-list [data-ltool="trunk"]');
    const r=await ev(pg,()=>({tool:window.__osp.tool(),lib:window.__osp.P().lib,label:document.querySelector('#mbar [data-m="draw"] span').textContent,esc:!document.querySelector('#esc').hidden}));await ev(pg,()=>window.__osp.setTool('select'));
    add(R,'s-trunk-library-phone','phone: the Draw sheet has a Services tile; the Library\'s Services row starts the tool, closes the sheet and the bar says Services',tiles.includes('trunk')&&tiles.includes('room')&&r.tool==='trunk'&&!r.lib&&r.label==='Services'&&r.esc&&pg.errs.length===0,{tiles,r,errs:pg.errs.slice(0,3)});
  }finally{await pg.ctx.close()}
  return R}
/* ---- running the layer ----
   GROUPS: the checks in this file, a group at a time, in this order. A group shares one page, so SB_CHECK runs every group that holds a matching id
   (found from the add(R,'id' literals in the group's source) and records only the matching rows.
   A group that throws fails as one row, s-crash-<group>, and keeps the rows it recorded before; the other groups still run.
   checks/smoke/<area>.mjs: checks that are independent by construction (files whose name starts with _ hold shared helpers, not checks).
   Each file exports checks=[{id,name,run(page,helpers),open?,timeout?,also?,from?}]; each check gets a fresh context and page with the dev build at
   #osp-debug (open: {viewport, phone, sample (default false), hash}; open:false for a check that opens its own pages: run gets null) and passes when run returns true or {pass:true,detail}.
   A check that records several ids names the others in also: [...] and records each with helpers.add(R,id,name,pass,detail); every id it names must be
   recorded (one that is not fails), and with SB_CHECK only the matching ones are reported.
   from: 'desktop' or 'phone' marks a check moved out of that group (12 Dec 2026): the group's "left no console errors" check (s-desktop-clean,
   p-phone-clean) also counts the errors left on those checks' pages, and running it with SB_CHECK runs them too.
   They run after the groups, SB_SMOKE_PAR at a time (default 3), the slowest first. A throw or a timeout (timeout ms, default 90000) fails that check
   alone and names it. With SB_CHECK only matching ones are opened at all, so one of them takes seconds */
const GROUPS=[['desktop',desktop],['phone',phone],['from46',from46],['ipadSteppers',ipadSteppers],['roomOrder',roomOrder],['ppFloors',ppFloors],
  ['roomSplit',roomSplit],['roomGaps',roomGaps],['ownerFixes',ownerFixes]];
/* the group check that counts console errors, and the folder checks moved out of that group that it also covers */
const CLEAN={desktop:'s-desktop-clean',phone:'p-phone-clean'};
/* an id built in code, add(R,'s-ux-keys-'+k,...), is kept as its prefix with a trailing '*': it matches when SB_CHECK matches the prefix or names it */
const groupIds=fn=>[...new Set([...fn.toString().matchAll(/add\(R,'([^']+)'(\+?)/g)].map(m=>m[1]+(m[2]?'*':'')))];
const idMatch=(re,id)=>id.endsWith('*')?(re.test(id.slice(0,-1))||re.source.replace(/\\/g,'').includes(id.slice(0,-1))):re.test(id);
const idsOf=c=>[c.id,...(c.also||[])];
export function smokeIds(){return GROUPS.map(([g,fn])=>({group:g,ids:groupIds(fn)}))}
async function loadFolder(){const dir=new URL('./smoke/',import.meta.url);let files=[];try{files=fs.readdirSync(dir).filter(f=>/^[^_.].*\.mjs$/.test(f)).sort()}catch(e){return {checks:[],bad:[]}}
  const checks=[],bad=[];for(const f of files){try{const m=await import(new URL(f,dir).href);if(!Array.isArray(m.checks))throw new Error('exports no checks list');
      for(const c of m.checks){if(!c||typeof c.id!=='string'||typeof c.run!=='function')throw new Error('a check without an id or a run function');checks.push({...c,file:f,...(m.askOn&&(m.askOn===true||m.askOn.test(c.id))?{open:{...(c.open||{}),ask:true}}:{})})}}
    catch(e){bad.push({file:f,err:String(e&&e.message||e).slice(0,300)})}}return {checks,bad}}
/* a fresh page for one folder check: page.errs (page errors and console errors) and page.pe (page errors only) are collected from the start */
async function openFresh(b,o={},hold={}){const ctx=hold.ctx=o.phone?await b.newContext({...devices['iPhone 13']}):await b.newContext({viewport:o.viewport||{width:1400,height:900}});
  /* the AI's help with costs is switched off in the app (src/app/471-cost-help.js); the checks of what comes back with it run with it on */if(o.costAI)await ctx.addInitScript(()=>{window.__costAI=true});
  /* a check of the way with Accept: "Ask me before AI changes" is on (src/app/694-ai-keeps.js). A file names its own by what it exports as askOn: true, or a pattern of ids */if(o.ask||process.env.SB_ASK)await ctx.addInitScript(()=>{window.__aiAsk=true});
  const pg=await ctx.newPage();pg.ctx=ctx;pg.errs=[];pg.pe=[];pg.on('pageerror',e=>{pg.pe.push(e.message);pg.errs.push('PE:'+e.message)});pg.on('console',m=>{if(m.type()==='error')pg.errs.push(m.text())});
  await pg.goto(o.hash?devFile().replace(/#.*$/,'')+o.hash:devFile(),{waitUntil:'load'});await pg.waitForFunction(()=>window.__osp&&window.__osp.S,{timeout:20000});
  if(o.sample){await pg.evaluate(()=>{const b=document.querySelector('#m-sample');if(b)b.click()});await pg.waitForTimeout(400)}return pg}
/* one folder check: its rows (one per id it names, filtered by SB_CHECK) and the console errors its page was left with */
async function runFolderCheck(b,c,re){const t0=Date.now();const got=[];
  const add=(R,id,name,pass,detail)=>{const x={id,name,pass:!!pass,detail,ms:Date.now()-t0};if(R&&R!==got)R.push(x);got.push(x)};
  const H={b,ev,n,C,mdrag,libClick,sleep,click,to3D,to2D,scr,touch,ENGINE,devFile,SUKEYS,openApp,add};let pg=null,res,timer,threw=null;const hold={};
  /* every browser context the check opens of its own is closed when it ends, also when it ran past its time (its own finally never ran:
     a heavy WebGL page left open starved the checks after it on GitHub, 13 Dec 2026) */
  const ctx0=new Set(b.contexts?b.contexts():[]);
  /* SB_BOOK_SLOW=k (GitHub's book job, owner's decision 16 Dec 2026): the book's checks get k times the click and wait time
     (Playwright's 30 s default) and k times their own time limit, on every context they open */
  const slow=/landing/.test(c.file||'')&&+process.env.SB_BOOK_SLOW>1?+process.env.SB_BOOK_SLOW:1,lim=(c.timeout||90000)*slow,nc0=b.newContext;
  /* 19 Dec 2026: the waits written inside the book's checks (waitForFunction with its own timeout of a minute or less) get the same factor; they were the ones timing out on GitHub */
  const slowPg=p=>{if(p.__slow)return p;p.__slow=true;const w=p.waitForFunction.bind(p);p.waitForFunction=(fn,arg,o)=>w(fn,arg,o&&o.timeout&&o.timeout<=60000?{...o,timeout:o.timeout*slow}:o);return p};
  if(slow>1)b.newContext=async(...a)=>{const x=await nc0.apply(b,a);x.setDefaultTimeout(30000*slow);const np=x.newPage.bind(x);x.newPage=async(...q)=>slowPg(await np(...q));return x};
  try{res=await Promise.race([(async()=>{if(c.open!==false){pg=await openFresh(b,c.open,hold);if(slow>1){pg.setDefaultTimeout(30000*slow);slowPg(pg)}}return c.run(pg,H)})(),new Promise((_,rej)=>{timer=setTimeout(()=>rej(new Error(`timed out after ${lim/1000}s`)),lim)})]);
    if(!Array.isArray(res)){if(typeof res==='boolean')res={pass:res};if(!res||typeof res!=='object')throw new Error('run returned neither true/false nor {pass,detail}');if(!got.some(x=>x.id===c.id))got.push({id:c.id,name:c.name||c.id,pass:!!res.pass,detail:res.detail,ms:Date.now()-t0})}}
  catch(e){threw=`${c.id} (${c.file}) threw: `+String(e&&e.stack||e).slice(0,400)}finally{clearTimeout(timer);b.newContext=nc0}
  const want=idsOf(c),rows=[];
  for(const id of want){const x=got.find(g=>g.id===id);rows.push(x||{id,name:id===c.id&&c.name||id,pass:false,detail:threw||`${c.id} (${c.file}) did not record ${id}`,ms:Date.now()-t0})}
  for(const x of got)if(!want.includes(x.id))rows.push({...x,pass:false,detail:`${c.id} (${c.file}) recorded ${x.id}, which it does not name in id or also`});
  /* a throw after some ids were recorded fails the check's first id too, so it is not lost */if(threw&&want.every(id=>got.some(g=>g.id===id)))rows[0]={...rows[0],pass:false,detail:threw};
  const out=rows.filter(x=>!re||re.test(x.id)).map(x=>{const r=row(x.id,x.name||x.id,x.pass,x.detail==null?'':x.detail,{ms:x.ms,page:pg});r.file='smoke/'+c.file;return r});
  const errs=pg?pg.errs.slice(0,5):[];if(pg&&out.some(r=>!r.pass))await flushShots()/* the picture before the page goes */;if(hold.ctx)try{await Promise.race([hold.ctx.close(),sleep(5000)])}catch(e){}
  /* SB_PROGRESS=1 (the gate sets it): print each folder check's result as it finishes, with the start of its detail, so a job that is
     cancelled for time still shows why its checks failed (13 Dec 2026) */
  if(process.env.SB_PROGRESS)for(const r of out)console.log(`    ${r.pass?'pass':'FAIL'} ${r.id} ${Math.round((Date.now()-t0)/1000)}s${r.pass?'':' '+String(r.detail&&typeof r.detail==='object'?JSON.stringify(r.detail):r.detail||'').slice(0,500)}`);
  /* only for a solo check: it runs alone, so any context opened meanwhile is its own (shared checks run side by side) */
  if(c.solo&&b.contexts)for(const cx of b.contexts())if(!ctx0.has(cx))try{await Promise.race([cx.close(),sleep(5000)])}catch(e){}
  return {rows:out,errs}}
export async function run(b){ids.length=0;const R=[];const re=ONLY();const T=GROUPS.map(([g,fn])=>({g,fn,ids:groupIds(fn)}));
  const {checks,bad}=await loadFolder();
  /* ids are unique across this file and the folder */const seen=new Map();for(const t of T)for(const id of t.ids)seen.set(id,t.g);const pre=[...seen.keys()].filter(k=>k.endsWith('*')).map(k=>k.slice(0,-1));
  for(const c of checks)for(const id of idsOf(c)){if(seen.has(id)||pre.some(p=>id.startsWith(p)))bad.push({file:c.file,err:`duplicate smoke id ${id} (also in ${seen.get(id)||'smoke.mjs'})`});seen.set(id,c.file)}
  for(const x of bad){const id='s-crash-file-'+x.file.replace(/\.mjs$/,'');/* in a narrowed run too: a file that cannot be read has no ids to match, and its checks were left out without a word (29 Dec 2026) */R.push(row(id,`smoke/${x.file} could not be loaded: ${x.err}`,false,x.err,{ms:0}))}
  const badFiles=new Set(bad.map(x=>x.file));/* SB_SMOKE_SKIP=<regex>: folder checks whose ids all match are left out. The gate runs the book's WebGL checks as a job of their own
     (SB_SMOKE_SKIP=book in core): on a slow GitHub runner they ran past their time and past core's 45 minutes (12 to 13 Dec 2026) */
  const skip=process.env.SB_SMOKE_SKIP?new RegExp(process.env.SB_SMOKE_SKIP):null;
  const fc=checks.filter(c=>!badFiles.has(c.file)&&!(skip&&idsOf(c).every(id=>skip.test(id)))&&(!re||idsOf(c).some(id=>re.test(id))||(c.from&&CLEAN[c.from]&&re.test(CLEAN[c.from]))));
  const gs=T.filter(t=>!re||re.test('s-crash-'+t.g)||t.ids.some(id=>idMatch(re,id)));
  if(re&&!gs.length&&!fc.length&&!R.length)return [row('s-no-match',`no smoke check id matches SB_CHECK=${process.env.SB_CHECK}`,false,'',{ms:0})];
  for(const t of gs){cur=[];lastT=Date.now();const t0=lastT;
    try{R.push(...await t.fn(b))}catch(e){R.push(...cur);const id='s-crash-'+t.g;if(!re||re.test(id)||t.ids.some(x=>idMatch(re,x)))R.push(row(id,`smoke group ${t.g} crashed after ${cur.length} of its checks: ${String(e&&e.message||e).slice(0,200)}`,false,String(e&&e.stack||e).slice(0,400),{ms:Date.now()-t0}))}}
  /* then the folder checks, SB_SMOKE_PAR at a time, the slowest first (by test/release/out/timings.json from the last run; a check not in it counts as 10 s),
     so the long tutorial checks do not start last and hold up the end. Results are listed in file order */
  const last=(()=>{try{return new Map((JSON.parse(fs.readFileSync(new URL('../out/timings.json',import.meta.url),'utf8')).smoke||[]).map(x=>[x.id,x.ms]))}catch(e){return new Map()}})();
  const est=c=>Math.max(...idsOf(c).map(id=>last.get(id)||10000));const order=fc.map((c,i)=>i).sort((x,y)=>est(fc[y])-est(fc[x]));
  /* a check marked solo (the book's WebGL checks) runs on its own after the others: three WebGL scenes at once starved a two-core CI runner until
     unrelated checks timed out (12 Dec 2026) */
  const par=Math.max(1,+process.env.SB_SMOKE_PAR||3);const out=new Array(fc.length);let next=0;const shared=order.filter(i=>!fc[i].solo),solo=order.filter(i=>fc[i].solo);
  await Promise.all(Array.from({length:Math.min(par,shared.length)},async()=>{while(next<shared.length){const i=shared[next++];out[i]=await runFolderCheck(b,fc[i],re)}}));
  for(const i of solo)out[i]=await runFolderCheck(b,fc[i],re);
  /* a group's console-error check also fails on errors left on the pages of the checks moved out of it */
  for(const [g,cid] of Object.entries(CLEAN)){const r=R.find(x=>x.id===cid);if(!r)continue;const left=fc.map((c,i)=>c.from===g&&out[i]&&out[i].errs.length?`${c.id}: ${out[i].errs.join(' | ')}`:null).filter(Boolean);
    if(left.length){r.pass=false;r.detail=String(r.detail||'')+` · errors on the pages of checks moved out of the ${g} group: `+left.join(' ; ').slice(0,1200)}}
  for(const o of out)R.push(...o.rows);return R}
