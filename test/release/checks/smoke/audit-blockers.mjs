/* smoke checks: the release blockers from the 5.0.0 audit (roof, touch, Tab, floor menu, many tabs, labels). Each check opens its own pages (open:false), as it did in the auditBlockers group of smoke.mjs, from which these were moved
   (12 Dec 2026) with their code unchanged. The group's helpers are below as it had them; helpers(b) makes them for one check */
import {ev,scr,ENGINE,devFile} from './_lib.mjs';
const helpers=b=>{
  const open=async opt=>{const ctx=await b.newContext(opt);const pg=await ctx.newPage();pg.ctx=ctx;pg.errs=[];pg.on('pageerror',e=>pg.errs.push(e.message));pg.on('dialog',d=>d.accept().catch(()=>{}));await pg.goto(devFile(),{waitUntil:'load'});await pg.waitForFunction(()=>window.__osp&&window.__osp.S,{timeout:20000});await pg.waitForTimeout(400);return pg};
  const SEED=()=>{const o=window.__osp,W=id=>({id,t:'wall',pts:[[0,0],[5000,0],[5000,4000],[0,4000]],closed:true,th:150}),IT=(id,x)=>({id,t:'item',name:'Desk',cat:'Furniture',shape:'rect',x:x||1000,y:1000,w:1200,d:600,h:750,r:0});
    window.st=()=>({roof:o.roofMode(),objs:o.S().objs.map(x=>x.id).sort().join(),roofFit:o.S().bld.roofFit.map(x=>x.id).sort().join()});o.addObjs([W('w1'),IT('d1'),IT('d2',3000)]);o.enterRoof();o.addObjs([IT('ahu',2500)])};
  return {open,SEED}};
/* the audit's blockers (2 Dec 2026): the Roof keeps the floor and the roof plant apart through the tutorial start, the Floors panel and an AI preview that is
   rejected; tap then tap works on touch; Tab moves focus for keyboard users; the phone's floor menu fits the screen; plan tabs stay readable and scroll */
export const checks=[
  /* 1. roof: Make unique, tutorial start and back, AI preview rejected */
{id:'s-roof-safe',open:false,
 run:async(_,{b,add})=>{const R=[];const {open,SEED}=helpers(b);
  {const pg=await open({viewport:{width:1400,height:900}});let d={};try{await ev(pg,SEED);
      await pg.click('#b-floor');await pg.click('[data-fl=__manage]');await pg.waitForTimeout(200);await pg.click('#p-bld [data-bb=uniq]');await pg.waitForTimeout(200);d.uniq=await ev(pg,()=>window.st());
      const home=await ev(pg,()=>window.__osp.curTab().id);await ev(pg,()=>window.__osp.tutStart(0));await pg.waitForTimeout(1500);await ev(pg,()=>window.__osp.tutExit());
      await pg.click(`#ptabs [data-tab="${home}"] .nm`);await pg.waitForTimeout(400);d.back=await ev(pg,()=>{const o=window.__osp;if(o.roofMode())o.switchFloor(o.S().bld.active);return window.st()});
      await ev(pg,()=>{const o=window.__osp;o.enterRoof()});await ev(pg,()=>window.__osp.aiApply([{do:'add',what:'text',text:'x',x:100,y:100}])).catch(()=>{});await pg.waitForTimeout(900);await ev(pg,()=>{const o=window.__osp;if(o.aiReject)o.aiReject()});await pg.waitForTimeout(300);
      d.ai=await ev(pg,()=>{const o=window.__osp;if(o.roofMode())o.switchFloor(o.S().bld.active);return window.st()});d.errs=pg.errs.slice(0,3)}catch(e){d.err=String(e).slice(0,200)}finally{await pg.ctx.close()}
    add(R,'s-roof-safe','On the Roof: Make unique keeps the roof plant; starting the tutorial and coming back keeps the floor\'s wall and desks and the roof plant; an AI preview started on the Roof and rejected keeps both too',
      !d.err&&d.uniq&&d.uniq.roof&&d.uniq.objs==='ahu'&&d.back.objs==='d1,d2,w1'&&d.back.roofFit==='ahu'&&d.ai.objs==='d1,d2,w1'&&d.ai.roofFit==='ahu'&&!d.errs.length,d)}
  return R}},
  /* 2. touch: tap a desk, tap where it goes */
{id:'s-touch-tap-tap',open:false,
 run:async(_,{b,add})=>{const R=[];const {open,SEED}=helpers(b);
  {const pg=await open({viewport:{width:1366,height:1024},isMobile:ENGINE==='chromium',hasTouch:true});let d={};try{await pg.goto(devFile().replace(/#.*$/,'')+'#osp-debug-su');await pg.waitForFunction(()=>window.__osp&&window.__osp.S,{timeout:20000});await pg.waitForTimeout(500);
      await ev(pg,()=>{const o=window.__osp;o.addObjs([{id:'dk',t:'item',code:'X',name:'Desk',cat:'Workstation',shape:'rect',w:1200,d:600,h:750,x:3000,y:3000,r:0,gid:null},{id:'rm',t:'room',name:'R',pts:[[0,0],[9000,0],[9000,7000],[0,7000]],gid:null}],false);o.fit()});await pg.waitForTimeout(300);
      const scr=(x,y)=>ev(pg,([x,y])=>{const v=window.__osp.view(),r=document.querySelector('#plan').getBoundingClientRect();return [r.left+(x-v.x)*v.k,r.top+(y-v.y)*v.k]},[x,y]);const tap=async(x,y)=>{const q=await scr(x,y);await pg.touchscreen.tap(q[0],q[1]);await pg.waitForTimeout(300)};
      await ev(pg,()=>window.__osp.setTool('su-move'));await tap(3000,3000);await tap(6000,3000);d.move=await ev(pg,()=>{const o=window.__osp.S().objs.find(x=>x.id==='dk');return [Math.round(o.x),Math.round(o.y)]});
      await ev(pg,()=>window.__osp.setTool('su-circle'));const n0=await ev(pg,()=>window.__osp.S().objs.length);await tap(2000,5500);await tap(3000,5500);d.circle=(await ev(pg,()=>window.__osp.S().objs.length))-n0;d.errs=pg.errs.slice(0,3)}catch(e){d.err=String(e).slice(0,200)}finally{await pg.ctx.close()}
    add(R,'s-touch-tap-tap','Touch: with Move, tapping a desk and then tapping 3 m away moves it there; with Circle, two taps make a round room',!d.err&&d.move&&d.move[0]===6000&&d.move[1]===3000&&d.circle===1&&!d.errs.length,d)}
  return R}},
  /* 3. Tab: switches the view on the plan; moves focus after F6 and inside a dialog */
{id:'s-tab-key',open:false,
 run:async(_,{b,add})=>{const R=[];const {open,SEED}=helpers(b);
  {const pg=await open({viewport:{width:1400,height:900}});let d={};try{const st=()=>ev(pg,()=>[document.activeElement.id||document.activeElement.tagName,window.__osp.is3D()]);
      await pg.keyboard.press('Tab');await pg.waitForTimeout(700);d.plan=await st();await pg.keyboard.press('Tab');await pg.waitForTimeout(500);
      await pg.keyboard.press('F6');d.f6=await st();await pg.keyboard.press('Tab');await pg.keyboard.press('Tab');d.tabs=await st();await pg.keyboard.press('Shift+Tab');d.back=await st();
      await ev(pg,()=>document.querySelector('#b-tut').click());await pg.waitForTimeout(300);await ev(pg,()=>document.querySelector('#tut-menu button').focus());await pg.keyboard.press('Tab');d.dlg=await ev(pg,()=>[!!document.activeElement.closest('#tut-menu'),window.__osp.is3D()]);d.errs=pg.errs.slice(0,3)}catch(e){d.err=String(e).slice(0,200)}finally{await pg.ctx.close()}
    add(R,'s-tab-key','Tab on the plan switches to 3D; after F6 the plan name has focus and Tab then moves focus from control to control (Shift Tab back) without switching the view; inside the tutorial\'s chapter list Tab stays in the list and does not switch the view',
      !d.err&&d.plan&&d.plan[1]===true&&d.f6[0]==='pname'&&d.tabs[0]!=='pname'&&d.tabs[1]===false&&d.back[0]!==d.tabs[0]&&d.dlg[0]&&d.dlg[1]===false&&!d.errs.length,d)}
  return R}},
  /* 4. phone on its side: the floor menu ends on the screen */
{id:'s-floor-menu-phone',open:false,
 run:async(_,{b,add})=>{const R=[];const {open,SEED}=helpers(b);
  {const pg=await open({viewport:{width:750,height:342},isMobile:ENGINE==='chromium',hasTouch:true});let d={};try{
      d=await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms));o.addObjs([{id:'r',t:'room',name:'A',pts:[[0,0],[8000,0],[8000,6000],[0,6000]],gid:null}],false);for(let i=0;i<5;i++){o.aiRun([{do:'add_floor',count:1}]);await w(60)}document.querySelector('#b-floor').click();await w(400);
        const m=document.querySelector('#pop-floor'),r=m.getBoundingClientRect();m.scrollTop=m.scrollHeight;const last=[...m.querySelectorAll('button,.mi')].pop().getBoundingClientRect();return {open:!m.hidden,bottom:Math.round(r.bottom),vh:innerHeight,lastBottom:Math.round(last.bottom),floors:o.S().bld.levels.length}})}catch(e){d.err=String(e).slice(0,200)}finally{await pg.ctx.close()}
    add(R,'s-floor-menu-phone','Phone held sideways, six floors: the floor menu ends on the screen and its last entry can be scrolled into view',!d.err&&d.open&&d.floors>=6&&d.bottom<=d.vh&&d.lastBottom<=d.vh,d)}
  return R}},
  /* 5. many plan tabs on an iPad: names stay readable, the strip scrolls, the open tab is in view and clear of the credit */
{id:'s-tabs-many',open:false,
 run:async(_,{b,add})=>{const R=[];const {open,SEED}=helpers(b);
  {const pg=await open({viewport:{width:834,height:1194},isMobile:ENGINE==='chromium',hasTouch:true});let d={};try{
      await ev(pg,()=>{const o=window.__osp;for(let i=0;i<8;i++){o.newTab(Object.assign(o.blankPlan(),{name:'Block '+(i+1)}));o.addObjs([{id:'q'+i,t:'room',name:'A',pts:[[0,0],[5000,0],[5000,4000],[0,4000]],gid:null}],false)}});await pg.waitForTimeout(500);
      d=await ev(pg,()=>{const el=document.querySelector('#ptabs'),T=[...el.querySelectorAll('.ptab')],on=el.querySelector('.ptab.on').getBoundingClientRect(),sr=el.getBoundingClientRect(),c=document.querySelector('.credit'),cr=c.getBoundingClientRect();c.style.pointerEvents='auto';const top=document.elementFromPoint(cr.left+cr.width/2,cr.top+cr.height/2);c.style.pointerEvents='';
        return {n:T.length,/* a name shorter than 40 px in this computer's letters (Block 1 is 39 in Windows') is not squeezed as long as all of it shows */minName:Math.min(...T.map(t=>{const m=t.querySelector('.nm'),w=Math.round(m.getBoundingClientRect().width);return w<40&&w>=30&&m.scrollWidth<=m.clientWidth?40:w})),scrolls:el.scrollWidth>el.clientWidth,/* the credit is a pill at the bottom right now: the open tab is inside the strip and the pill is nowhere on it */onIn:on.left>=sr.left-1&&on.right<=sr.right+1&&(on.right<=cr.left+1||on.bottom<=cr.top||on.top>=cr.bottom),credit:top===c}})}catch(e){d.err=String(e).slice(0,200)}finally{await pg.ctx.close()}
    add(R,'s-tabs-many','iPad upright with eight plan tabs: every tab name keeps at least 40 px (or, when the letters here are narrow, shows whole), the strip scrolls sideways, the open tab is in view and not under the credit, and the credit is not covered',!d.err&&d.n>=8&&d.minName>=40&&d.scrolls&&d.onIn&&d.credit,d)}
  return R}},
  /* 6. a label's text can be typed the instant it is placed (the first letters went to the tool shortcuts) */
{id:'s-label-type-now',open:false,
 run:async(_,{b,add})=>{const R=[];const {open,SEED}=helpers(b);
  {const pg=await open({viewport:{width:1400,height:900}});let d={};try{await pg.goto(devFile().replace(/#.*$/,'')+'#osp-debug-su');await pg.waitForFunction(()=>window.__osp&&window.__osp.S,{timeout:20000});await pg.waitForTimeout(500);
      for(let k=0;k<5;k++){await ev(pg,()=>window.__osp.setTool('text'));const r=await ev(pg,()=>{const r=document.querySelector('#plan').getBoundingClientRect();return [r.left+300,r.top+200]});await pg.mouse.click(r[0]+k*60,r[1]+k*50);await pg.keyboard.type('From page one');await pg.keyboard.press('Enter');await pg.waitForTimeout(150)}
      d.texts=await ev(pg,()=>window.__osp.S().objs.filter(o=>o.t==='text').map(o=>o.text));d.tool=await ev(pg,()=>window.__osp.tool());d.errs=pg.errs.slice(0,3)}catch(e){d.err=String(e).slice(0,200)}finally{await pg.ctx.close()}
    add(R,'s-label-type-now','Text label, SketchUp keys: typing straight after the click that places it puts every letter in the label (five labels all read "From page one") and starts no tool',!d.err&&d.texts&&d.texts.length>=4&&d.texts.every(t=>t==='From page one')&&d.tool==='select'&&!d.errs.length,d)}
  return R}},
];
