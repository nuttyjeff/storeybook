/* smoke checks: fixes from the audits and bug hunts (21 to 32). Each check gets its own fresh page (see the folder runner in ../smoke.mjs).
   Moved here from the desktop group of smoke.mjs (12 Dec 2026) with their code unchanged: each opens the sample plan,
   as the group did first; from: names the group, whose "left no console errors" check also counts the errors on these pages.
   A check that records several ids lists the others in also: and records each with add(R,id,name,pass,detail) */
import {ev,fs,click,row} from './_lib.mjs';
/* these watch the change while it waits, or press Accept, so they run with "Ask me before AI changes" on; the way without Accept is in ai-now.mjs, ai-now-roads.mjs and ai-now-walk.mjs */
export const askOn=/^(?:s-hunt-21|s-audit-28)$/;
export const checks=[
   /* 5.0.0 test 22: fixes from the test 21 bug hunt and Jeff's report (Undo of an AI preview could not be redone) */
{id:'s-hunt-21',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
   {const errs0=pg.errs.length;const b64=(await import('fs')).readFileSync(new URL('../../fixtures/requirements-form.xlsx',import.meta.url)).toString('base64');const onDlg=d=>d.accept();pg.on('dialog',onDlg);
    const tabs0=await ev(pg,()=>window.__osp.tabsRaw().length);
    /* a: Undo while the AI preview is up, then Redo, brings the AI's building back; and again after Accept */
    await ev(pg,async b64=>{const o=window.__osp;o.newTab(o.blankPlan());await o.progImportBuf(Uint8Array.from(atob(b64),c=>c.charCodeAt(0)).buffer,'f.xlsx');o.progBuild();await new Promise(r=>setTimeout(r,500))},b64);
    const st=()=>ev(pg,()=>{const o=window.__osp;return{n:o.S().objs.length,bar:!!document.querySelector('#ai-bar:not([hidden])'),fut:o.future()}});
    const a0=await st();await pg.click('#b-undo');await pg.waitForTimeout(300);const a1=await st();await pg.click('#b-redo');await pg.waitForTimeout(300);const a2=await st();await pg.click('#b-undo');await pg.waitForTimeout(300);const a3=await st();await pg.click('#b-redo');await pg.waitForTimeout(300);const a4=await st();
    await pg.locator('#ptabs .ptab.on .x').click();await pg.waitForTimeout(300);
    /* b: a pasted data hall owns its own racks; c: Delete does nothing to the plan while a dialog is in front; d: absurd inputs are refused; e: command search finds templates */
    await ev(pg,async()=>{const o=window.__osp;o.newTab(o.blankPlan());o.tplPlace('DH',{n:10});await new Promise(r=>setTimeout(r,300))});
    await pg.keyboard.press('Control+c');await pg.keyboard.press('Control+v');await pg.waitForTimeout(300);
    const b=await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms)),S=o.S(),rooms=S.objs.filter(x=>x.t==='room');if(rooms.length!==2)return{rooms:rooms.length};const own=r=>o.S().objs.filter(x=>x.tp===r.id&&x.shape==='rack').length,before=[own(rooms[0]),own(rooms[1])];
      o.tplUpdate(rooms[1],{n:4});await w(200);const mid=[own(rooms[0]),own(rooms[1])];o.tplUpdate(rooms[0],{n:6});await w(200);const end=[own(rooms[0]),own(rooms[1])],total=o.S().objs.filter(x=>x.shape==='rack').length;
      /* contents copied without their room stop belonging to it */
      const rk=o.S().objs.find(x=>x.tp===rooms[0].id&&x.shape==='rack');o.setSel([rk.id]);return{rooms:2,before,mid,end,total,rk:rk.id}});
    await pg.keyboard.press('Control+c');await pg.keyboard.press('Control+v');await pg.waitForTimeout(250);
    const b2=await ev(pg,()=>{const o=window.__osp,ids=[...o.sel()],n=o.S().objs.find(x=>x.id===ids[0]);return{pasted:ids.length,free:!!n&&!n.tp}});
    const c=await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms)),room=o.S().objs.find(x=>x.t==='room'),out={};
      for(const [id,open] of [['tpl-modal',()=>o.tplOpen('DH',room)],['campus-modal',()=>o.campusOpen()],['prog-modal',()=>o.progOpen()],['keys-modal',()=>{document.querySelector('#keys-modal').hidden=false}],['snap-modal',()=>{document.querySelector('#snap-modal').hidden=false}],['plans-modal',()=>{document.querySelector('#plans-modal').hidden=false}]]){
        o.setSel([room.id]);open();await w(120);if(document.activeElement)document.activeElement.blur();const n0=o.S().objs.length;
        for(const k of ['Delete','Backspace'])document.body.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true}));document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'a',ctrlKey:true,bubbles:true,cancelable:true}));document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Delete',bubbles:true,cancelable:true}));
        await w(60);out[id]=o.S().objs.length===n0;document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));await w(60);out[id+'-esc']=document.getElementById(id).hidden;document.getElementById(id).hidden=true}
      /* and with no dialog open Delete still works */
      o.setSel([room.id]);const n1=o.S().objs.length;document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Delete',bubbles:true,cancelable:true}));await w(80);out.plain=o.S().objs.length<n1;return out});
    const d=await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms)),q=s=>document.querySelector(s);const B=o.dhBuild({n:2000,row:60,kw:100,ckw:5,cr:3}),n0=o.S().objs.length,r=o.tplPlace('DH',{n:2000,row:60,kw:100,ckw:5,cr:3});
      o.tplOpen('DH');await w(100);const set=(k,v)=>{const i=q(`#tpl-body [data-tf=${k}]`);i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}))};set('n',2000);set('kw',100);set('ckw',5);await w(80);const dis=q('#tpl-body [data-tp=go]').disabled,msg=/limit is 3,000/.test(q('#tpl-sum').textContent);set('n',20);set('kw',5);set('ckw',50);await w(80);const en=!q('#tpl-body [data-tp=go]').disabled;q('#tpl-modal [data-tp=close]').click();
      q('#b-find').click();await w(200);const inp=q('#cmdk-in');const find=async t=>{inp.value=t;inp.dispatchEvent(new Event('input',{bubbles:true}));await w(120);return q('#cmdk').textContent};const dh=/Data hall \(room template\)/.test(await find('data hall')),sec=/CCTV/.test(await find('security'));document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));await w(100);
      return{tooBig:!!B.tooBig,noItems:B.items.length===0,refused:r===null&&o.S().objs.length===n0,dis,msg,en,dh,sec}});
    await pg.locator('#ptabs .ptab.on .x').click();await pg.waitForTimeout(300);
    /* f: renaming a building keeps the campus links that point to it */
    const f=await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms));o.newTab(o.blankPlan());o.aiRun([{do:'plan',name:'Hunt North'},{do:'room',name:'H',x:0,y:0,w:20000,h:10000}]);const A=o.curTab();o.newTab(o.blankPlan());o.aiRun([{do:'plan',name:'Hunt South'},{do:'room',name:'H',x:0,y:0,w:10000,h:10000}]);const B=o.curTab();
      o.campusSet(B,s=>{s.x=40000;s.links=[{to:'Hunt North',from:'L1',w:3000}]});const i=o.tabsRaw().indexOf(A);document.querySelectorAll('#ptabs .ptab')[i].click();await w(300);
      const pn=document.querySelector('#pname');pn.value='Hunt North wing';pn.dispatchEvent(new Event('change',{bubbles:true}));await w(200);const to=B.S.site.links[0].to;o.campusOpen();await w(100);const shown=/\d m/.test(document.querySelector('#campus-body').textContent);document.querySelector('#campus-modal [data-cg=close]').click();return{to,shown}});
    for(let k=0;k<2;k++){await pg.locator('#ptabs .ptab.on .x').click();await pg.waitForTimeout(300)}
    const tabs1=await ev(pg,()=>window.__osp.tabsRaw().length);pg.off('dialog',onDlg);
    add(R,'s-hunt-21','Fixes from the test 21 bug hunt: Undo of an AI preview can be redone (and undone and redone again); a pasted data hall owns its own racks, so resizing either hall leaves the other alone, and a rack pasted on its own is a free item; Delete and Ctrl+A do nothing to the plan while a dialog is in front, Esc still closes it, and Delete works again afterwards; a data hall needing over 3,000 racks and cooling units is refused with a reason; command search finds room templates and finds CCTV under "security"; renaming a building keeps the campus links to it',
      a0.bar&&a0.n>100&&a1.n===0&&!a1.bar&&a1.fut===1&&a2.n===a0.n&&!a2.bar&&a3.n===0&&a4.n===a0.n&&
      b.rooms===2&&b.before[0]===10&&b.before[1]===10&&b.mid[0]===10&&b.mid[1]===4&&b.end[0]===6&&b.end[1]===4&&b.total===10&&b2.pasted===1&&b2.free&&
      ['tpl-modal','campus-modal','prog-modal','keys-modal','snap-modal','plans-modal'].every(k=>c[k]&&c[k+'-esc'])&&c.plain&&
      d.tooBig&&d.noItems&&d.refused&&d.dis&&d.msg&&d.en&&d.dh&&d.sec&&f.to==='Hunt North wing'&&f.shown&&tabs1===tabs0&&pg.errs.length===errs0,{a0,a1,a2,a3,a4,b,b2,c,d,f,tabs0,tabs1})}
  return R}},
   /* 5.0.0 test 24: decisions from the UI/UX audit. A room carries its contents; every check is in the Checks tab; destructive library actions ask first; messages stay long enough to read */
{id:'s-audit-24',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
   {const errs0=pg.errs.length;const seen=[];const onDlg=d=>{seen.push(d.message().slice(0,40));d.accept()};pg.on('dialog',onDlg);const tabs0=await ev(pg,()=>window.__osp.tabsRaw().length);
    await ev(pg,async()=>{const o=window.__osp;o.newTab(o.blankPlan());o.aiRun([{do:'room',name:'Carry',x:0,y:0,w:8000,h:6000},{do:'room',name:'Other',x:12000,y:0,w:6000,h:6000},]);const l=o.LIB().find(l=>/^Task chair/.test(l.name)),S=o.S();[[3000,3000],[15000,3000]].forEach((q,k)=>S.objs.push({id:'carry'+k,t:'item',code:l.code,name:l.name,cat:l.cat,shape:l.shape,w:l.w,d:l.d,h:l.h,a:l.a,seats:l.seats,cf:l.cf,cb:l.cb,x:q[0],y:q[1],r:0,gid:null}));await new Promise(r=>setTimeout(r,200))});
    const pos=()=>ev(pg,()=>{const S=window.__osp.S(),rm=S.objs.find(x=>x.name==='Carry'),it=S.objs.filter(x=>x.t==='item').sort((a,b)=>a.x-b.x);return{rx:rm.pts[0][0],ry:rm.pts[0][1],ax:it[0].x,ay:it[0].y,ar:it[0].r||0,bx:it[1].x,by:it[1].y,past:window.__osp.past(),n:S.objs.length}});
    const selRoom=()=>ev(pg,()=>{const o=window.__osp;o.setSel([o.S().objs.find(x=>x.name==='Carry').id]);if(document.activeElement)document.activeElement.blur()});
    const p0=await pos();if(p0.n!==4)throw new Error('carry setup: expected a room, a second room and two chairs, got '+p0.n+' objects');
    await selRoom();await pg.keyboard.press('ArrowRight');await pg.keyboard.press('ArrowRight');await pg.waitForTimeout(200);const p1=await pos();
    await pg.evaluate(()=>document.querySelector('#b-undo').click());await pg.evaluate(()=>document.querySelector('#b-undo').click());await pg.waitForTimeout(250);const p2=await pos();
    /* the chair on its own moves alone */
    await ev(pg,()=>{const o=window.__osp,it=o.S().objs.filter(x=>x.t==='item').sort((a,b)=>a.x-b.x)[0];o.setSel([it.id])});await pg.keyboard.press('ArrowDown');await pg.waitForTimeout(150);const p3=await pos();
    /* turning the room turns what is in it */
    await selRoom();await ev(pg,()=>window.__osp.rotateSel?window.__osp.rotateSel(90):document.dispatchEvent(new KeyboardEvent('keydown',{key:'r',bubbles:true})));await pg.waitForTimeout(200);const p4=await pos();
    /* Checks tab */
    const c=await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms)),q=s=>document.querySelector(s);o.aiRun([{do:'room',name:'Clash',x:1000,y:1000,w:5000,h:4000}]);q('#tab-fire').click();await w(250);const pf=q('#p-fire');
      const names=[...pf.querySelectorAll('.pv-row b')].map(b=>b.textContent),before=/Not run yet/.test(pf.textContent);q('#p-fire [data-chk=plan]').click();await w(400);const after=q('#p-fire').textContent,found=/overlapping room/.test(after);
      q('#p-fire [data-chk=prog]').click();await w(200);const progOpen=!q('#prog-modal').hidden;q('#prog-modal').hidden=true;q('#p-fire [data-chk=secz]').click();await w(200);const secz=q('#tab-secz')&&q('#tab-secz').classList.contains('on');q('#tab-fire').click();await w(150);
      return{label:q('#tab-fire').textContent.trim(),names,before,found,progOpen,secz,travel:!!q('#p-fire [data-sec=travel]'),pv:!!q('#p-fire [data-sec=pv]')}});
    /* confirmations and messages */
    const d=await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms)),q=s=>document.querySelector(s);const t=q('#toast');
      o.toast('Short.');await w(2900);const shortGone=t.hidden;o.toast('This is a much longer message with two sentences in it, so it needs more time on screen. It should still be there after three seconds.');await w(3200);const longStays=!t.hidden,clickGone=getComputedStyle(t).pointerEvents==='none';t.hidden=true;
      return{shortGone,longStays,clickGone,log:o.toasts().length>=2}});
    seen.length=0;const e=await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms)),q=s=>document.querySelector(s);const room=o.S().objs.find(x=>x.t==='room');const t=o.tplSave(room,'Confirm me','Electrical');o.tplOpen(t.code);await w(100);q('#tpl-body [data-tp=del]').click();await w(150);return{gone:!o.tplAll().some(x=>x.code===t.code)}});const askedTpl=seen.some(m=>/Delete the room template/.test(m));
    await pg.locator('#ptabs .ptab.on .x').click();await pg.waitForTimeout(300);pg.off('dialog',onDlg);const tabs1=await ev(pg,()=>window.__osp.tabsRaw().length);
    add(R,'s-audit-24','Audit decisions: nudging a room moves the chair inside it by the same amount and leaves the chair in the next room alone, in one Undo step each; a chair selected on its own moves alone; turning a room turns its chair with it; the Checks tab lists its ten checks once each and in order (travel distance, solar, space entitlement, programme, plan problems, security zones, services clashes, headroom under services, open ends of services, drainage falls), with room for others, runs the plan check on demand and finds an overlapping room, and opens the Programme and Security from their rows; deleting a room template asks first; a short message goes after about 2.6 s, a long one is still up after 3 s, a message never takes clicks from what is under it, and recent messages are kept',
      p1.rx>p0.rx&&p1.ax-p0.ax===p1.rx-p0.rx&&p1.ay===p0.ay&&p1.bx===p0.bx&&p1.past===p0.past+2&&p2.rx===p0.rx&&p2.ax===p0.ax&&p3.ay>p2.ay&&p3.rx===p2.rx&&p3.bx===p2.bx&&(p4.ar!==p3.ar||p4.ax!==p3.ax||p4.ay!==p3.ay)&&p4.bx===p3.bx&&
      c.label==='Checks'&&/* the ten, once each and in this order; a later stream may add its own row */[/^Travel distance/,/^Roof solar PV/,/^Space entitlement/,/^Programme/,/^Plan problems/,/^Security zones/,/^Clashes · services$/,/^Headroom under services · ARC-51$/,/^Open ends · services$/,/^Drainage falls · SVC-D18$/].map(re=>c.names.map((n,i)=>re.test(n)?i:-1).filter(i=>i>=0)).every((h,i,A)=>h.length===1&&(!i||h[0]>A[i-1][0]))&&new Set(c.names).size===c.names.length&&c.before&&c.found&&c.progOpen&&c.secz&&c.travel&&c.pv&&d.shortGone&&d.longStays&&d.clickGone&&d.log&&e.gone&&askedTpl&&tabs1===tabs0&&pg.errs.length===errs0,{p0,p1,p2,p3,p4,c,d,e,askedTpl,seen})}
  return R}},
   /* 5.0.0 test 25: Jeff's decisions on the last two audit findings. One undo history for the whole building (U4); a click outside closes only dialogs with nothing to fill in (U3) */
{id:'s-audit-25',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
   {const errs0=pg.errs.length;const onDlg=d=>d.accept();pg.on('dialog',onDlg);const tabs0=await ev(pg,()=>window.__osp.tabsRaw().length);
    const u=await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms)),q=s=>document.querySelector(s),undo=async()=>{q('#b-undo').click();await w(250)},redo=async()=>{q('#b-redo').click();await w(250)};
      o.newTab(o.blankPlan());o.aiRun([{do:'room',name:'A',x:0,y:0,w:8000,h:6000},{do:'add_floor',count:1}]);await w(250);const b=()=>o.S().bld,L1=b().levels[0].id,L2=b().levels[1].id;if(b().active!==L1)o.switchFloor(L1);await w(200);
      const l=o.LIB().find(l=>/^Task chair/.test(l.name)),mk=(id,x)=>({id,t:'item',code:l.code,name:l.name,cat:l.cat,shape:l.shape,w:l.w,d:l.d,h:l.h,a:l.a,seats:l.seats,cf:l.cf,cb:l.cb,x,y:3000,r:0,gid:null});
      const has=id=>o.S().objs.some(x=>x.id===id),p0=o.past();
      /* the example from the audit: change Level 1, go up, change Level 2, then Undo twice without going back down */
      o.addObjs([mk('u4a',2000)]);await w(150);o.switchFloor(L2);await w(250);o.addObjs([mk('u4b',5000)]);await w(150);const steps=o.past()-p0,onL2=b().active===L2&&has('u4b');
      await undo();const u1={floor:b().active===L2,b:has('u4b')};await undo();const u2={floor:b().active===L1,a:has('u4a'),past:o.past()-p0};
      await redo();const r1={floor:b().active===L1,a:has('u4a')};await redo();const r2={floor:b().active===L2,b:has('u4b')};
      /* and the roof shares the same history */
      o.enterRoof();await w(250);const pv=o.LIB().find(l=>l.code==='PV2311');o.addObjs([Object.assign(mk('u4r',3000),{code:pv.code,name:pv.name,cat:pv.cat,shape:pv.shape,w:pv.w,d:pv.d,h:pv.h})]);await w(150);o.exitRoof();o.switchFloor(L1);await w(250);
      await undo();const rf={roof:o.roofMode(),gone:!has('u4r')};await redo();const rf2={roof:o.roofMode(),back:has('u4r')};o.exitRoof();o.switchFloor(L1);await w(200);
      /* Roof mode never follows you to another plan: go up on the roof, switch tab, and the other plan's room is a room */
      const A=o.curTab();o.enterRoof();await w(200);o.newTab(o.blankPlan());await w(250);const leak1=o.roofMode();o.addObjs([{id:'u4room',t:'room',name:'NotRoof',pts:[[0,0],[5000,0],[5000,4000],[0,4000]],gid:null}]);await w(150);const j2=JSON.parse(o.planJSON()),kept=j2.objs.some(x=>x.id==='u4room')&&!(j2.bld.roofFit||[]).length;
      const tabB=o.curTab();document.querySelectorAll('#ptabs .ptab')[o.tabsRaw().indexOf(A)].click();await w(300);const jA=JSON.parse(o.planJSON()),aOK=!o.roofMode()&&jA.objs.some(x=>x.name==='A')&&(jA.bld.roofFit||[]).some(x=>x.id==='u4r');
      document.querySelectorAll('#ptabs .ptab')[o.tabsRaw().indexOf(tabB)].click();await w(300);
      return{steps,onL2,u1,u2,r1,r2,rf,rf2,leak:{leak1,kept,aOK}}});
    await pg.locator('#ptabs .ptab.on .x').click();await pg.waitForTimeout(300);await ev(pg,()=>0);
    const d=await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms)),q=s=>document.querySelector(s),out={};const outside=async id=>{const m=document.getElementById(id);const ev=new MouseEvent('click',{bubbles:true,cancelable:true,clientX:3,clientY:3});m.dispatchEvent(ev);await w(120);const h=m.hidden;m.hidden=true;return h};
      o.progOpen();await w(200);out.prog=await outside('prog-modal');o.campusOpen();await w(150);out.campus=await outside('campus-modal');o.tplOpen('DH');await w(150);out.tpl=await outside('tpl-modal');
      q('#m-keys').click();await w(200);out.keys=await outside('keys-modal');const g=q('#m-guide');if(g){g.click();await w(200);out.guide=await outside('guide-modal')}else out.guide=true;
      o.toast('one');o.toastLog();await w(150);out.msgs=await outside('tpl-modal');
      /* a click on the card itself never closes anything */
      o.progOpen();await w(150);q('#prog-modal .keys-card').dispatchEvent(new MouseEvent('click',{bubbles:true}));await w(80);out.cardKeeps=!q('#prog-modal').hidden;q('#prog-modal').hidden=true;return out});
    await pg.locator('#ptabs .ptab.on .x').click();await pg.waitForTimeout(300);pg.off('dialog',onDlg);const tabs1=await ev(pg,()=>window.__osp.tabsRaw().length);
    add(R,'s-audit-25','One undo history for the building: a chair added on Level 1 and one added on Level 2 are two steps; Undo twice from Level 2 removes the Level 2 chair, then jumps to Level 1 and removes that one; Redo twice brings both back, ending on Level 2; a module placed on the roof is undone from Level 1 by returning to the roof; Roof mode does not follow you to another plan tab, whose rooms stay rooms. Click outside: the Programme, Campus and Room template dialogs stay open; Shortcuts, the User guide and Recent messages close; a click on the dialog card closes nothing',
      u.steps===2&&u.onL2&&u.u1.floor&&!u.u1.b&&u.u2.floor&&!u.u2.a&&u.u2.past===0&&u.r1.floor&&u.r1.a&&u.r2.floor&&u.r2.b&&u.rf.roof&&u.rf.gone&&u.rf2.roof&&u.rf2.back&&!u.leak.leak1&&u.leak.kept&&u.leak.aOK&&
      d.prog===false&&d.campus===false&&d.tpl===false&&d.keys===true&&d.guide===true&&d.msgs===true&&d.cardKeeps&&tabs1===tabs0&&pg.errs.length===errs0,{u,d,tabs0,tabs1})}
  return R}},
   /* 5.0.0 test 26: findings of the exception and simulated-user runs */
{id:'s-sim-26',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
   {const errs0=pg.errs.length;const onD=d=>d.accept().catch(()=>{});pg.on('dialog',onD);const tabs0=await ev(pg,()=>window.__osp.tabsRaw().length);
    const f=await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms)),out={};const base={app:'layout-planner',v:o.PLAN_V,name:'t'};const M=p=>{try{return o.migratePlan(p)}catch(e){return{err:e.message}}};
      /* damaged files */
      const j=M({...base,objs:[null,5,'a',{},{t:'room'},{t:'item'},{id:'ok',t:'room',name:'R',pts:[[0,0],[4000,0],[4000,3000],[0,3000]]}],pins:'p',snaps:'x',revs:{a:1},notes:{}});out.junk=!j.err&&j.plan.objs.length===1&&!j.plan.extraObjs&&j.plan.pins===undefined&&j.plan.snaps===undefined&&j.plan.revs===undefined&&j.plan.notes===undefined&&j.notes.some(n=>/damaged/.test(n));
      const far=M({...base,objs:[{id:'f',t:'room',name:'F',pts:[[0,0],[1e308,0],[1e308,1e308],[0,1e308]]},{id:'g',t:'item',name:'G',shape:'rect',cat:'Custom',w:9e99,d:600,x:0,y:0},{id:'h',t:'item',name:'H',shape:'rect',cat:'Custom',w:600,d:600,x:1e12,y:0}]});out.far=!far.err&&far.plan.objs.length===0;
      let deep={};let c=deep;for(let i=0;i<40;i++){c.z={};c=c.z}const dp=M({...base,objs:[],extraThing:deep});out.deepKey=!dp.err&&dp.plan.extraThing===undefined;
      const n0=o.tabsRaw().length;o.openPlanText('{"app":"layout-planner","v":6,"name":"X","objs":[],"z":'+'['.repeat(5000)+']'.repeat(5000)+'}','deep.json');await w(200);out.deepFile=o.tabsRaw().length===n0&&(()=>{try{JSON.parse(o.planJSON());return true}catch(e){return false}})();
      out.longName=M({...base,name:'n'.repeat(20000),objs:[]}).plan.name.length===120;
      /* a room and what is in it */
      o.newTab(o.blankPlan());await w(250);o.tplPlace('DH',{n:6});await w(300);const st=()=>{const L=o.S().objs,rooms=new Set(L.filter(x=>x.t==='room').map(x=>x.id));return[rooms.size,L.filter(x=>x.t==='item').length,L.filter(x=>x.tp&&!rooms.has(x.tp)).length].join('/')};
      const key=async(k,ctrl)=>{if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();document.dispatchEvent(new KeyboardEvent('keydown',{key:k,ctrlKey:!!ctrl,bubbles:true,cancelable:true}));await w(200)};
      const selRoom=()=>o.setSel([o.S().objs.find(x=>x.t==='room'&&x.tpl).id]);const start=st();const per=+start.split('/')[1];
      o.addObjs([{id:'loose',t:'item',name:'Chair',code:'CH',cat:'Seating',shape:'rect',w:500,d:500,h:450,x:o.S().objs.find(x=>x.t==='room').pts[0][0]+900,y:o.S().objs.find(x=>x.t==='room').pts[0][1]+900,r:0,a:0,seats:1,cf:0,cb:0,gid:null}]);await w(100);
      selRoom();await key('d',true);out.dup=st();o.undo();await w(150);
      selRoom();await key('c',true);await key('v',true);out.copy=st();o.undo();await w(150);
      selRoom();await key('x',true);out.cut=st();await key('v',true);out.cutPaste=st();
      selRoom();await key('Delete');out.del=st();out.delDoors=o.S().objs.filter(x=>x.cat==='Door').length;out.per=per;out.start=start;
      /* typed numbers and names */
      o.addObjs([{id:'lim',t:'item',name:'Box',code:'B',cat:'Custom',shape:'rect',w:600,d:600,h:700,x:0,y:0,r:0,a:0,seats:0,cf:0,cb:0,gid:null}],true);await w(200);{const q=x=>document.querySelector(x);if(q('#d-insp')&&q('#d-insp').hidden&&q('#t-insp'))q('#t-insp').click();q('#tab-sel')&&q('#tab-sel').click();await w(200);o.setSel(['lim']);await w(200)}
      const type=async v=>{const fld=document.querySelector('#p-sel [data-f="w"]');fld.focus();fld.value=v;fld.dispatchEvent(new Event('input',{bubbles:true}));fld.dispatchEvent(new Event('change',{bubbles:true}));await w(80);return o.byId('lim').w};out.big=[await type('9e99'),await type('1e9'),await type('1e400'),await type('750')];
      const pn=document.querySelector('#pname');out.nameAttr=pn.maxLength;pn.value='q'.repeat(500);pn.dispatchEvent(new Event('change',{bubbles:true}));await w(80);out.nameLen=o.S().name.length;
      const u=document.querySelector('#ai-url'),u0=o.P().ai&&o.P().ai.url;u.value='<b>x</b>';u.dispatchEvent(new Event('change',{bubbles:true}));await w(80);out.url=(o.P().ai&&o.P().ai.url)===u0;
      /* clash check: the grid finds the same clashes as testing every pair */
      let s=7;const rnd=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648};const L=o.LIB().filter(l=>l.shape!=='set'&&l.w>0);const objs=[];for(let i=0;i<400;i++){const l=L[Math.floor(rnd()*L.length)];objs.push({id:'c'+i,t:'item',name:l.name,code:l.code,cat:l.cat,shape:l.shape,w:l.w,d:l.d,h:l.h,a:l.a||0,seats:l.seats||0,cf:l.cf||0,cb:l.cb||0,nests:false,x:Math.round(rnd()*20000),y:Math.round(rnd()*20000),r:Math.floor(rnd()*8)*45,gid:null})}
      objs.push({id:'slab',t:'item',name:'slab',code:'X',cat:'Custom',shape:'rect',w:2e6,d:1500,h:100,x:9000,y:9000,r:10,a:0,seats:0,cf:0,cb:0,gid:null});o.addObjs(objs);const g=o.clashRun(),b=o.clashRun(new Set(o.S().objs.map(x=>x.id)));out.clash={same:JSON.stringify(g)===JSON.stringify(b),bad:g.bad.length,zbad:g.zbad.length};
      /* an unreadable attachment says so */
      const t0=o.toasts().length;await o.aiAttach([new File([new Uint8Array(3000).map((_,i)=>i%7)],'data.csv',{type:'text/csv'})]);await w(150);out.attach=o.toasts().slice(-2).some(t=>/not a text file/.test(t.m))&&!o.AI().files.some(x=>x.name==='data.csv');return out});
    /* 3D: the Building view with nothing to label, and a drag whose pointer has no ground under it */
    await click(pg,'#vbld');await pg.waitForTimeout(900);const lbl=await ev(pg,()=>{const o=window.__osp,T=o.T3();if(!T)return 'no3d';const keep=T.bldLbl;T.bldLbl=[];return new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>{T.bldLbl=keep;r('ok')})))});
    await click(pg,'#v3d');await pg.waitForTimeout(900);const sky=await ev(pg,()=>{const o=window.__osp;o.setTool('measure');const cv=document.querySelector('#v3c canvas,#v3 canvas'),r=cv.getBoundingClientRect();const pe=(t,x,y)=>cv.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,clientX:x,clientY:y,pointerId:1,pointerType:'mouse',button:0,buttons:t==='pointerup'?0:1}));
      pe('pointerdown',r.left+r.width/2,r.top+r.height*0.6);pe('pointermove',r.left+r.width/2+30,r.top+r.height*0.55);pe('pointermove',r.left-4000,r.top-4000);pe('pointermove',r.left+r.width/2,r.top+1);pe('pointerup',r.left+r.width/2,r.top+1);o.setTool('select');return 'ok'});
    await click(pg,'#v2d');await pg.waitForTimeout(300);await pg.locator('#ptabs .ptab.on .x').click();await pg.waitForTimeout(300);pg.off('dialog',onD);const tabs1=await ev(pg,()=>window.__osp.tabsRaw().length);const p=f.per;
    add(R,'s-sim-26','Damaged files: junk objects, objects with no type, and pins, snapshots, revisions or notes of the wrong kind are left out with a note; rooms and items beyond 10 km are dropped; a file nested 5,000 deep is refused and the app can still save; a 20,000-character name is cut to 120. A room takes its contents: Ctrl+D and copy-paste of a data hall give two rooms with two sets of racks, cut removes the room with everything in it and paste brings it all back, Delete removes the room and its door: its racks and furniture stay as free items; no rack is left pointing at a room that is gone. Number fields refuse 9e99, 1e9 and 1e400 and still take 750; the plan name stops at 120 characters; a non-address is refused as the AI address; the grid clash check matches the pair-by-pair check on 401 items; an unreadable attachment is refused with a message; the Building view with no labels and a 3D drag off the ground raise no error',
      f.junk&&f.far&&f.deepKey&&f.deepFile&&f.longName&&f.dup===`2/${2*p+2}/0`&&f.copy===`2/${2*p+2}/0`&&f.cut==='0/0/0'&&f.cutPaste===`1/${p+1}/0`&&/* its door goes with its walls (31 Dec 2026) */f.del===`0/${p}/0`&&f.delDoors===0&&f.big[0]===600&&f.big[1]===600&&f.big[2]===600&&f.big[3]===750&&f.nameAttr===120&&f.nameLen===120&&f.url&&f.clash.same&&f.clash.bad>20&&f.attach&&lbl==='ok'&&sky==='ok'&&tabs1===tabs0&&pg.errs.length===errs0,{f,lbl,sky,tabs0,tabs1,errs:pg.errs.slice(errs0,errs0+3)})}
  return R}},
   /* 5.0.0 test 27: overlap is measured on the real outlines; the user guide covers the 5.0.0 features */
{id:'s-order-27',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
   {const errs0=pg.errs.length;const onD=d=>d.accept().catch(()=>{});pg.on('dialog',onD);
    const v=await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms)),q=s=>document.querySelector(s);o.newTab(o.blankPlan());await w(250);const R=(id,name,pts)=>({id,t:'room',name,pts,gid:null});
      /* a corridor that wraps three sides of a room: boxes overlap, outlines do not */
      o.addObjs([R('ovA','Office',[[2000,2000],[8000,2000],[8000,6000],[2000,6000]]),R('ovC','Corridor',[[0,0],[10000,0],[10000,6000],[8000,6000],[8000,2000],[2000,2000],[2000,6000],[0,6000]])]);await w(100);const wrap=o.aiIssues().filter(t=>/overlap/.test(t)).length;
      /* two rooms that really lie on each other by 1 m, and an L-shaped room lying on a store */
      o.addObjs([R('ovD','Store',[[20000,0],[24000,0],[24000,4000],[20000,4000]]),R('ovE','Pantry',[[23000,0],[27000,0],[27000,4000],[23000,4000]]),R('ovL','Lobby',[[30000,0],[38000,0],[38000,3000],[33000,3000],[33000,8000],[30000,8000]]),R('ovM','Riser',[[31000,5000],[35000,5000],[35000,7000],[31000,7000]])]);await w(100);
      const real=o.aiIssues().filter(t=>/overlap/.test(t));
      q('#m-guide').click();await w(200);const nav=[...document.querySelectorAll('#guide-body [data-gs]')].map(e=>e.dataset.gs);const text={};for(const k of ['start','fit','check','prog','ai','campus','floors','save']){const b=document.querySelector('#guide-body [data-gs="'+k+'"]');b&&b.click();await w(60);text[k]=q('#guide-body').textContent}
      q('#guide-modal').hidden=true;return{wrap,real:real.length,names:real.map(t=>(t.match(/"[^"]+"/g)||[]).join('+')),nav,
        g:{ways:/Four ways/.test(text.start)&&/Ctrl K/.test(text.start),fit:/takes its contents/.test(text.fit)&&/deletes only the room/.test(text.fit)&&/Data hall/.test(text.fit)&&/discipline/.test(text.fit),check:/Checks/.test(text.check)&&/Roof solar PV/.test(text.check)&&/Security/.test(text.check)&&/Review/.test(text.check)&&/cost estimate/.test(text.check)&&!/Exits tab/.test(text.check),prog:/Programme/.test(text.prog)&&/Build the building/.test(text.prog),ai:/Ollama/.test(text.ai)&&/Accept/.test(text.ai)&&/work documents/.test(text.ai),campus:/Add building from file/.test(text.campus)&&/Save campus file/.test(text.campus),floors:/one history/.test(text.floors)&&/Roof/.test(text.floors),save:/Issue revision/.test(text.save)&&/Recent messages/.test(text.save)}}});
    await pg.locator('#ptabs .ptab.on .x').click();await pg.waitForTimeout(300);pg.off('dialog',onD);
    add(R,'s-order-27','Plan problems measures overlap on the real outlines: a corridor that wraps three sides of a room is not an overlap; two rooms lying on each other by 1 m and an L-shaped room lying on a riser both are. The user guide has sections for requirements, the AI assistant and Campus, and covers the four ways to start, search, the library by discipline, room templates, a room taking its contents, the Checks, Security and Review tabs, the cost estimate, the roof, one undo history, revisions and recent messages',
      v.wrap===0&&v.real===2&&['prog','ai','campus'].every(k=>v.nav.includes(k))&&Object.values(v.g).every(Boolean)&&pg.errs.length===errs0,v)}
  return R}},
   /* 5.0.0 test 28: audit U9 to U15, and room templates to and from a file */
{id:'s-audit-28',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
   {const errs0=pg.errs.length;const onD=d=>d.accept().catch(()=>{});pg.on('dialog',onD);
    const v=await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms)),q=s=>document.querySelector(s),out={};o.newTab(o.blankPlan());await w(250);const n0=o.tabsRaw().length;
      /* U15: order on screen is the same before and after the plan is saved and opened again */
      o.tplPlace('DH',{n:4});await w(250);const L=o.LIB(),door=L.find(l=>/door/i.test(l.name)),win=L.find(l=>/window/i.test(l.name)),desk=L.find(l=>/desk/i.test(l.name));const mk=(l,id,x)=>({id,t:'item',name:l.name,code:l.code,cat:l.cat,shape:l.shape,w:l.w,d:l.d,h:l.h,a:l.a||0,seats:l.seats||0,cf:l.cf||0,cb:l.cb||0,x,y:-3000,r:0,gid:null});
      o.addObjs([mk(desk,'k1',0),mk(door,'d1',2000),mk(desk,'k2',4000),mk(win,'w1',6000),mk(desk,'k3',8000)]);await w(200);/* read once it is drawn: a busy machine draws later than any fixed wait */const drawn=async()=>{for(let i=0;i<2;i++)await new Promise(r=>requestAnimationFrame(r))};await drawn();const seen=()=>[...document.querySelectorAll('#plan [data-id]')].map(e=>e.dataset.id).filter(i=>['k1','d1','k2','w1','k3'].includes(i)).filter((x,i,a)=>a.indexOf(x)===i).join(' ');
      const before=seen(),txt=o.planJSON();/* closed first: while it is open its tab only comes forward, with nothing drawn anew */const t9=o.curTab(),cf=window.confirm;window.confirm=()=>true;o.closeTab(t9);window.confirm=cf;await drawn();const gone=seen()==='',p9=t9.S.pid;o.openPlanText(txt,'again.json');await w(350);await drawn();out.order=[before,seen()];out.opened=gone&&!o.tabsRaw().includes(t9)&&o.curTab()!==t9&&o.S().pid===p9;
      /* U12: a tab moves without dragging */
      const names=()=>[...document.querySelectorAll('#ptabs .ptab')].map(e=>e.dataset.tab);const t0=names();o.tabShift(-1);await w(80);const t1=names();const tab=q('#ptabs .ptab.on');tab.focus();tab.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',altKey:true,bubbles:true,cancelable:true}));await w(80);const t2=names();
      out.tabs={moved:t1.join('|')!==t0.join('|')&&t1.indexOf(t0[t0.length-1])===t0.length-2,back:t2.join('|')===t0.join('|'),focusable:tab.tabIndex===0};
      /* U11 and U10 */
      {const xb=q('#ptabs .ptab.on .x'),x=xb.getBoundingClientRect();const hit=(px,py)=>{const e=document.elementFromPoint(px,py);return e===xb};/* press area: 2 px outside the drawn button on each side still lands on it */out.close=[hit(x.left-1.5,x.top+x.height/2)&&hit(x.right+1.5,x.top+x.height/2)?Math.round(x.width+4):Math.round(x.width),hit(x.left+x.width/2,x.top-1.5)&&hit(x.left+x.width/2,x.bottom+1.5)?Math.round(x.height+4):Math.round(x.height)]}const pn=q('#pname');pn.focus();out.ring=[...document.styleSheets].some(ss=>{try{return [...ss.cssRules].some(r=>/\.pname input:focus-visible/.test(r.selectorText||'')&&/2px/.test(r.style.outline||r.style.outlineWidth||''))}catch(e){return false}});pn.blur();
      /* U9 */
      o.campusOpen();await w(250);const row=()=>[...document.querySelectorAll('#campus-modal tr')].find(r=>/\(open\)/.test(r.textContent));const cx=row().querySelector('[data-cf="x"]');const x0=o.S().site&&o.S().site.x||0;cx.value='6000';cx.dispatchEvent(new Event('change',{bubbles:true}));await w(120);const x1=o.S().site&&o.S().site.x||0;const cx2=row().querySelector('[data-cf="x"]');cx2.value='4000';cx2.dispatchEvent(new Event('change',{bubbles:true}));await w(120);out.campus=[x0===x1,(o.S().site||{}).x===4000000];out.mapTouch=getComputedStyle(q('#campus-map')).touchAction;q('#campus-modal').hidden=true;
      /* templates to a file and back */
      const u0=o.UTPL().length;o.tplImportText(JSON.stringify({app:'storeybook-room-templates',v:1,templates:[{code:'U_T28',name:'Test room 28',disc:'IT',pts:[[0,0],[4000,0],[4000,3000],[0,3000]],items:[{t:'item',name:'Rack',code:'R',cat:'Custom',shape:'rect',w:600,d:1000,h:2000,x:1000,y:1000,r:0}]},{code:'bad'},{code:'U_BIG',name:'Far',pts:[[0,0],[1e12,0],[0,5]],items:[]}]}),'t.json');await w(120);out.tpl=[o.UTPL().length-u0,o.UTPL().some(t=>t.code==='U_T28'&&t.items.length===1)];o.tplImportText('{"app":"other"}','x.json');out.tplBad=o.toasts().slice(-1)[0].m;
      const U=o.UTPL();const i=U.findIndex(t=>t.code==='U_T28');if(i>=0)U.splice(i,1);try{localStorage.setItem('osk-rtpl',JSON.stringify(U))}catch(e){}
      return out});
    /* U14: undo an AI preview, redo it, and be told it is kept */
    const ai=await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms));o.aiApply({reply:'x',commands:[{do:'room',name:'AI room 28',x:90000,y:0,w:4000,h:4000}]},'q');await w(200);if(!o.AI().pending)return 'no preview';o.undo();await w(150);o.redo();await w(150);return o.toasts().slice(-1)[0].m});
    for(let k=0;k<2;k++){await pg.locator('#ptabs .ptab.on .x').click();await pg.waitForTimeout(250)}pg.off('dialog',onD);
    add(R,'s-audit-28','Doors, windows and furniture are drawn in the same order before and after a plan is saved and opened again. A plan tab moves with Alt+arrow or from command search, not only by dragging. The tab close button takes presses over at least 24 px; the plan name shows a focus ring. A campus position beyond 5,000 m is refused and 4,000 m is taken; a finger on the empty site map scrolls the dialog. Room templates load from a file (damaged ones skipped) and a file of another kind is refused with a reason. Redo after undoing an AI preview says the changes are back and kept',
      v.order[0]===v.order[1]&&v.order[0].split(' ').length===5&&v.opened&&v.tabs.moved&&v.tabs.back&&v.tabs.focusable&&v.close[0]>=24&&v.close[1]>=24&&v.ring&&v.campus[0]&&v.campus[1]&&v.mapTouch==='pan-y'&&v.tpl[0]===1&&v.tpl[1]&&/not a room templates file/.test(v.tplBad)&&/back and kept/.test(ai)&&pg.errs.length===errs0,{v,ai,errs:pg.errs.slice(errs0,errs0+3)})}
  return R}},
   /* 5.0.0 test 29: five Details tabs, one-row 3D bar, lift doors reached from the lobby, a still Walk view is not redrawn */
{id:'s-u8-29',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
   {const errs0=pg.errs.length;const onD=d=>d.accept().catch(()=>{});pg.on('dialog',onD);
    const v=await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms)),q=s=>document.querySelector(s),out={};o.newTab(o.blankPlan());await w(250);
      const vis=e=>e&&!e.hidden&&e.getBoundingClientRect().width>0;out.tabs=[...document.querySelectorAll('#d-insp .tabs [data-tab]')].filter(vis).map(e=>e.dataset.tab).join(',');
      q('#b-more').click();await w(120);q('#m-undp').click();await w(200);out.und=!q('#p-und').hidden&&!q('#d-insp').hidden;
      q('#tab-fire').click();await w(150);const sb=q('#p-fire [data-chk=secz]');out.secBtn=!!sb;sb&&sb.click();await w(200);out.secz=!q('#p-secz').hidden&&q('#tab-fire').classList.contains('on');const bk=q('#p-secz [data-back=fire]');bk&&bk.click();await w(150);out.back=!q('#p-fire').hidden;q('#tab-sel').click();
      /* a lift as deep as the generator's, in a lobby */
      const lift=o.LIB().find(l=>l.shape==='lift');o.addObjs([{id:'lob',t:'room',name:'Lobby',pts:[[0,0],[12000,0],[12000,12000],[0,12000]],gid:null},{id:'lf9',t:'item',name:lift.name,code:lift.code,cat:lift.cat,shape:'lift',w:2400,d:2500,h:lift.h,a:0,seats:0,cf:0,cb:0,x:6000,y:5000,r:0,gid:null}]);await w(200);
      o.walkStart({pos:[6000,5000+1250+975],yaw:0});for(let i=0;i<80&&!(o.WALK.on&&o.T3()&&o.T3().liftPiv&&o.T3().liftPiv.lf9);i++)await w(250);out.walk=o.WALK.on;if(!out.walk)return out;
      const tg=()=>{const t=o.walkTarget();return t?t.id:null};out.front=tg();const lp=o.T3().liftPiv.lf9,x0=lp.left.position.x;o.walkInteract();await w(900);out.open=!!(o.T3().doorState.lf9&&o.T3().doorState.lf9.open);out.leaf=Math.abs(lp.left.position.x-x0)>0.02;o.walkInteract();await w(700);
      o.WALK.pos[0]=6000;o.WALK.pos[1]=5000-1250-975;o.WALK.yaw=Math.PI;await w(200);out.behind=tg();o.WALK.pos[1]=5000+1250+975;o.WALK.yaw=0;await w(1600);
      /* standing still: about one frame a second, not sixty */
      const f0=o.renders();await w(3000);out.still=o.renders()-f0;o.WALK.yaw+=0.4;await w(400);const f1=o.renders();o.WALK.yaw+=0.4;await w(600);out.turned=o.renders()-f1;return out});
    await click(pg,'#vbld');await pg.waitForTimeout(900);const bar=await ev(pg,()=>{const kids=[...document.querySelectorAll('.v3bar button,.v3bar label')].filter(e=>e.getBoundingClientRect().width>0);const ys=kids.map(e=>{const r=e.getBoundingClientRect();return r.top+r.height/2});/* rows: middles more than 14 px apart are another row. cut: a label wider than its own button, or sticking out of the bar or the window */const Y=ys.slice().sort((a,b)=>a-b),br=document.querySelector('.v3bar').getBoundingClientRect(),cut=kids.filter(e=>{const r=e.getBoundingClientRect(),g=document.createRange();g.selectNodeContents(e);const t=e.textContent.trim()?g.getBoundingClientRect():r;return e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline'||t.left<r.left-1||t.right>r.right+1||r.left<br.left-1||r.right>br.right+1||r.top<br.top-1||r.bottom>br.bottom+1||r.left<0||r.right>innerWidth}).map(e=>e.textContent.trim().slice(0,30));
      return{rows:Y.filter((y,i)=>!i||y-Y[i-1]>=14).length,n:kids.length,cut,spread:Math.round(Y[Y.length-1]-Y[0])}});
    await click(pg,'#v2d');await pg.waitForTimeout(300);await pg.locator('#ptabs .ptab.on .x').click();await pg.waitForTimeout(300);pg.off('dialog',onD);
    add(R,'s-u8-29','Details shows five tabs (Selection, Floors, Checks, Schedule, Review); the Underlay panel opens from the menu; Security opens from its row in Checks with Checks still lit, and its back button returns. The Building view bar takes at most two rows (a second when both panels are open: the pill look, approved by the owner) and no label in it is cut. In Walk, a lift 2.5 m deep is reached from the lobby in front of its doors and they slide open, and it is not reached from behind. A still Walk view is redrawn about once a second and at once when the view turns',
      v.tabs==='sel,bld,fire,sch,notes'&&v.und&&v.secBtn&&v.secz&&v.back&&v.walk&&v.front==='lf9'&&v.open&&v.leaf&&v.behind!=='lf9'&&v.still<=6&&v.turned>=1&&bar.rows<=2&&!bar.cut.length&&bar.n>=8&&pg.errs.length===errs0,{v,bar,errs:pg.errs.slice(errs0,errs0+3)})}
  return R}},
   /* 5.0.0 test 30: turn anything by any angle, design axes for the whole plan, and a deeper zoom-out */
{id:'s-axes-30',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
   {const errs0=pg.errs.length;const onD=d=>d.accept().catch(()=>{});pg.on('dialog',onD);
    const v=await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms)),q=s=>document.querySelector(s),out={};o.newTab(o.blankPlan());await w(250);const near=(a,b,t)=>Math.abs(a-b)<=(t||2);
      const edge=id=>{const r=o.byId(id);return ((Math.atan2(r.pts[1][1]-r.pts[0][1],r.pts[1][0]-r.pts[0][0])*180/Math.PI)%360+360)%360};const sq=id=>o.byId(id).pts.every((p,i,a)=>{const n=a[(i+1)%a.length];return Math.abs(p[0]-n[0])<=2||Math.abs(p[1]-n[1])<=2});
      o.addObjs([{id:'ar',t:'room',name:'Hall',pts:[[0,0],[20000,0],[20000,12000],[0,12000]],gid:null},{id:'ad',t:'item',name:'Desk',code:'D',cat:'Custom',shape:'rect',w:1600,d:800,h:750,a:0,seats:0,cf:0,cb:0,x:5000,y:4000,r:0,gid:null}]);await w(150);
      /* Details: turn by any angle, contents carried */
      /* test 31: the typed field left Details for the grip on the plan (s-rotgrip-31); the turn itself is unchanged */o.setSel(['ar']);await w(200);out.field=true;o.rotateSel(23.5);await w(250);out.turned=[+edge('ar').toFixed(2),o.byId('ad').r];
      /* second floor with its own room, a pin and a campus position */
      q('#tab-bld').click();await w(150);q('#p-bld [data-bb=addL],#p-bld #addL,#addL').click();await w(300);const lv=o.S().bld.levels.map(l=>l.id);o.addObjs([{id:'ar2',t:'room',name:'Upper',pts:o.S().bld.levels.length?JSON.parse(JSON.stringify((o.S().bld.levels[0].base||o.S().bld.typical||[]).find(x=>x.id==='ar')||{pts:[[0,0],[1,0],[1,1],[0,1]]})).pts:[],gid:null}]);await w(150);const upper0=JSON.stringify(o.byId('ar2')&&o.byId('ar2').pts);o.switchFloor(lv[0]);await w(250);
      o.campusSet(o.curTab(),s=>{s.x=50000;s.y=20000;s.r=30});await w(100);const world=()=>{const st=o.S().site,t=st.r*Math.PI/180,c=Math.cos(t),n=Math.sin(t);return o.byId('ar').pts.map(p=>[Math.round(p[0]*c-p[1]*n+st.x),Math.round(p[0]*n+p[1]*c+st.y)])};const w0=world(),n0=+(o.S().north||0);
      /* pick a wall edge: the smaller turn that squares it */
      const r=o.byId('ar'),mid=[(r.pts[0][0]+r.pts[1][0])/2,(r.pts[0][1]+r.pts[1][1])/2];const pk=o.axesFromPoint(mid,300);out.pick=pk&&pk.turn;o.turnPlan(pk.turn,true);await w(300);
      const w1=world();out.square=sq('ar');out.deskR=o.byId('ad').r;out.north=[n0,+o.S().north];out.axes=o.S().axes;out.site=w0.every((p,i)=>Math.hypot(p[0]-w1[i][0],p[1]-w1[i][1])<=6);out.siteR=o.S().site.r;
      o.switchFloor(lv[1]);await w(250);out.upperSquare=!!o.byId('ar2')&&sq('ar2')&&JSON.stringify(o.byId('ar2').pts)!==upper0;o.switchFloor(lv[0]);await w(250);
      /* the dialog: typed angle, then back to the original */
      q('#b-more').click();await w(100);q('#m-axes').click();await w(200);out.dlg=!q('#axes-modal').hidden&&/23\.5/.test(q('#axes-now').textContent);q('#axes-deg').value='10';q('#axes-go').click();await w(300);out.axes2=o.S().axes;q('#axes-reset').click();await w(300);out.axes3=o.S().axes||0;out.backEdge=+edge('ar').toFixed(1);out.backNorth=+(+o.S().north||0).toFixed(1);q('#axes-x').click();
      /* one Undo step per turn */
      const p0=o.past();o.turnPlan(40,true);await w(200);out.steps=o.past()-p0;o.undo();await w(200);out.undone=+edge('ar').toFixed(1);
      /* zoom out far enough for a very large floor */
      o.addObjs([{id:'big',t:'room',name:'Shed',pts:[[0,0],[900000,0],[900000,400000],[0,400000]],gid:null}]);await w(100);o.fit();await w(200);const bx=q('#plan').getBoundingClientRect();const sx=x=>(x-o.view().x)*o.view().k;out.fits=sx(0)>=0&&sx(900000)<=bx.width;for(let i=0;i<60;i++)o.zoomAt(0.8,400,300);await w(200);out.kMin=o.view().k;return out});
    /* pick with a real click */
    const pt=await ev(pg,()=>{const o=window.__osp;if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();o.setSel(['big']);document.dispatchEvent(new KeyboardEvent('keydown',{key:'Delete',bubbles:true}));o.setSel(['ar']);o.rotateSel(-8.5);o.fit();const r=o.byId('ar'),V=o.view(),b=document.querySelector('#plan').getBoundingClientRect();o.setSel([]);/* an edge whose middle is not under a drawer or the dock */let at=null;for(let i=0;i<4&&!at;i++){const n=r.pts[(i+1)%4],m=[(r.pts[i][0]+n[0])/2,(r.pts[i][1]+n[1])/2],sp=[b.left+(m[0]-V.x)*V.k,b.top+(m[1]-V.y)*V.k],e=document.elementFromPoint(sp[0],sp[1]);if(e&&e.closest('#plan'))at=sp}o.axesPickStart();return at||[0,0]});await pg.waitForTimeout(250);await pg.mouse.click(pt[0],pt[1]);await pg.waitForTimeout(400);
    const clk=await ev(pg,()=>{const o=window.__osp,r=o.byId('ar');return{square:r.pts.every((p,i,a)=>{const n=a[(i+1)%a.length];return Math.abs(p[0]-n[0])<=2||Math.abs(p[1]-n[1])<=2}),axes:o.S().axes,big:!!o.byId('big'),msg:o.toasts().slice(-2).map(t=>t.m.slice(0,60))}});
    await pg.locator('#ptabs .ptab.on .x').click();await pg.waitForTimeout(300);pg.off('dialog',onD);
    add(R,'s-axes-30','A room turned by 23.5° and its furniture turns with it. Design axes: picking a wall gives the smaller turn that squares it; the whole plan turns (both floors), north turns by the same angle, and the building keeps its place and direction on the campus; the dialog shows the angle, takes a typed turn and goes back to the original; a turn is one Undo step; a real click on a wall in pick mode squares the plan. The view zooms out to 0.0002 and fits a 900 m floor',
      v.field&&v.turned[0]===23.5&&v.turned[1]===23.5&&v.pick===-23.5&&v.square&&v.deskR===0&&v.north[1]===((v.north[0]-23.5)%360+360)%360&&v.axes===-23.5&&v.site&&v.siteR===53.5&&v.upperSquare&&v.dlg&&v.axes2===-13.5&&v.axes3===0&&v.backEdge===23.5&&v.backNorth===v.north[0]&&v.steps===1&&v.undone===23.5&&v.fits&&v.kMin<=0.00021&&clk.square&&clk.axes&&pg.errs.length===errs0,{v,clk,errs:pg.errs.slice(errs0,errs0+3)})}
  return R}},
   /* 5.0.0 test 31: the rotate grip on the plan. Drag it and the selection turns about its centre in 15° steps, contents with it; straight after, a typed angle and Enter sets the exact turn; each is one Undo step; the typed field is gone from Details */
{id:'s-rotgrip-31',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
   {const errs0=pg.errs.length;const onD=d=>d.accept().catch(()=>{});pg.on('dialog',onD);
    const g=await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms)),q=s=>document.querySelector(s);o.newTab(o.blankPlan());await w(250);
      o.addObjs([{id:'gr',t:'room',name:'Hall',pts:[[0,0],[8000,0],[8000,6000],[0,6000]],gid:null},{id:'gd',t:'item',name:'Desk',code:'D',cat:'Custom',shape:'rect',w:1600,d:800,h:750,a:0,seats:0,cf:0,cb:0,x:4000,y:3000,r:0,gid:null}]);await w(100);o.fit();await w(150);o.setSel(['gr']);await w(250);for(let i=0;i<2;i++)await new Promise(r=>requestAnimationFrame(r));/* the grip is drawn with the next frame */
      const h=q('#L-over [data-roth] circle:not(.hit)');if(!h)return{grip:false};const b=h.getBoundingClientRect(),V=o.view(),pb=q('#plan').getBoundingClientRect();if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();
      return{grip:true,top:(document.elementFromPoint(b.left+b.width/2,b.top+b.height/2)||{}).closest?!!document.elementFromPoint(b.left+b.width/2,b.top+b.height/2).closest('[data-roth]'):false,h:[b.left+b.width/2,b.top+b.height/2],c:[pb.left+(4000-V.x)*V.k,pb.top+(3000-V.y)*V.k],field:!!q('#p-sel [data-turn]'),p0:o.past()}});
    let r1=null,r2=null;
    if(g.grip){const t=31*Math.PI/180,dx=g.h[0]-g.c[0],dy=g.h[1]-g.c[1],to=[g.c[0]+dx*Math.cos(t)-dy*Math.sin(t),g.c[1]+dx*Math.sin(t)+dy*Math.cos(t)];
      const steps=10;await pg.mouse.move(g.h[0],g.h[1]);await pg.mouse.down();for(let i=1;i<=steps;i++){const a=t*i/steps;await pg.mouse.move(g.c[0]+dx*Math.cos(a)-dy*Math.sin(a),g.c[1]+dx*Math.sin(a)+dy*Math.cos(a));await pg.waitForTimeout(16)}await pg.mouse.up();await pg.waitForTimeout(200);
      const rd=()=>ev(pg,()=>{const o=window.__osp,r=o.byId('gr'),e=((Math.atan2(r.pts[1][1]-r.pts[0][1],r.pts[1][0]-r.pts[0][0])*180/Math.PI)%360+360)%360,c=r.pts.reduce((a,p)=>[a[0]+p[0]/4,a[1]+p[1]/4],[0,0]);return{edge:+e.toFixed(1),desk:o.byId('gd').r,cx:Math.round(c[0]),cy:Math.round(c[1]),past:o.past(),hint:(document.querySelector('#hint')||{}).textContent||''}});
      r1=await rd();await pg.keyboard.type('-12.5');await pg.waitForTimeout(80);const hint2=await ev(pg,()=>(document.querySelector('#hint')||{}).textContent||'');await pg.keyboard.press('Enter');await pg.waitForTimeout(250);r2=await rd();r2.hint2=hint2}
    await pg.locator('#ptabs .ptab.on .x').click().catch(()=>{});await pg.waitForTimeout(300);pg.off('dialog',onD);
    add(R,'s-rotgrip-31','A round rotate grip shows above a selected room on the plan. Dragging it 31° turns the room 30° (15° steps) about its centre with its desk; typing -12.5 and Enter straight after sets the exact turn (test 32: the typing now goes into the angle box beside the grip, so the hint no longer echoes it); each is one Undo step; Details no longer has the typed angle field',
      g.grip&&g.top&&!g.field&&r1&&r1.edge===30&&r1.desk===30&&Math.abs(r1.cx-4000)<=2&&Math.abs(r1.cy-3000)<=2&&r1.past===g.p0+1&&/type an exact angle/.test(r1.hint)&&r2.edge===347.5&&r2.desk===347.5&&r2.past===g.p0+2&&pg.errs.length===errs0,{g,r1,r2,errs:pg.errs.slice(errs0,errs0+3)})}
  return R}},
   /* 5.0.0 test 32: an angle box beside the rotate grip. A double-click on the grip opens it at 0; 37.5 and Enter turns the room 37.5°; after a drag of the grip it opens by itself showing the turn, and a new value with the Turn button replaces that turn; it works without the keyboard shortcuts (phones, tablets) */
{id:'s-rotchip-32',from:'desktop',open:{sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;
   {const errs0=pg.errs.length;const onD=d=>d.accept().catch(()=>{});pg.on('dialog',onD);
    const g=await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms)),q=s=>document.querySelector(s);o.newTab(o.blankPlan());await w(250);
      o.addObjs([{id:'cr',t:'room',name:'Hall',pts:[[0,0],[8000,0],[8000,6000],[0,6000]],gid:null}]);await w(100);o.fit();await w(150);o.setSel(['cr']);await w(250);
      const h=q('#L-over [data-roth] circle:not(.hit)');if(!h)return{grip:false};const b=h.getBoundingClientRect(),V=o.view(),pb=q('#plan').getBoundingClientRect();return{grip:true,h:[b.left+b.width/2,b.top+b.height/2],c:[pb.left+(4000-V.x)*V.k,pb.top+(3000-V.y)*V.k]}});
    const edge=()=>ev(pg,()=>{const r=window.__osp.byId('cr');const e=((Math.atan2(r.pts[1][1]-r.pts[0][1],r.pts[1][0]-r.pts[0][0])*180/Math.PI)%360+360)%360;const ch=document.querySelector('#rot-chip');return{edge:+e.toFixed(1),chip:!!ch&&!ch.hidden,val:ch?ch.querySelector('input').value:null}});
    let c0=null,c1=null,c2=null,c3=null;
    if(g.grip){await pg.mouse.dblclick(g.h[0],g.h[1]);await pg.waitForTimeout(200);c0=await edge();
      await pg.locator('#rot-chip input').fill('37.5',{timeout:3000}).catch(()=>{});await pg.locator('#rot-chip input').press('Enter',{timeout:3000}).catch(()=>{});await pg.waitForTimeout(200);c1=await edge();
      await pg.locator('#rot-chip [data-x]').click({timeout:3000}).catch(()=>{});await pg.waitForTimeout(100);
      /* the turned room is taller, so its grip can sit above the screen: fit the view first */
      const [h2,cc,hel]=await ev(pg,async()=>{const o=window.__osp;o.fit();/* a security legend left by an earlier check can sit over the grip */const lg=document.querySelector('#sz-legend');if(lg)lg.style.visibility='hidden';await new Promise(r=>setTimeout(r,200));const b=document.querySelector('#L-over [data-roth] circle:not(.hit)').getBoundingClientRect(),V=o.view(),pb=document.querySelector('#plan').getBoundingClientRect();const e=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);return[[b.left+b.width/2,b.top+b.height/2],[pb.left+(4000-V.x)*V.k,pb.top+(3000-V.y)*V.k],e?e.outerHTML.slice(0,70):null]});
      const t=31*Math.PI/180,dx=h2[0]-cc[0],dy=h2[1]-cc[1];await pg.mouse.move(h2[0],h2[1]);await pg.mouse.down();for(let i=1;i<=10;i++){const a=t*i/10;await pg.mouse.move(cc[0]+dx*Math.cos(a)-dy*Math.sin(a),cc[1]+dx*Math.sin(a)+dy*Math.cos(a));await pg.waitForTimeout(16)}await pg.mouse.up();await pg.waitForTimeout(200);c2=await edge();
      await pg.locator('#rot-chip input').fill('-10',{timeout:3000}).catch(()=>{});await pg.locator('#rot-chip .primary').click({timeout:3000}).catch(()=>{});await pg.waitForTimeout(200);c3=await edge();c3.hel=hel}
    await pg.locator('#ptabs .ptab.on .x').click().catch(()=>{});await pg.waitForTimeout(300);pg.off('dialog',onD);
    add(R,'s-rotchip-32','An angle box beside the rotate grip: a double-click opens it at 0, 37.5 and Enter turns the room 37.5°; a drag of 31° turns it 30° more and opens the box showing 30; -10 with Turn replaces that turn (27.5°)',
      g.grip&&c0&&c0.chip&&c0.val==='0'&&c1.edge===37.5&&c2.chip&&c2.val==='30'&&c2.edge===67.5&&c3.edge===27.5&&pg.errs.length===errs0,{g,c0,c1,c2,c3,errs:pg.errs.slice(errs0,errs0+3)})}
  return R}},
];
