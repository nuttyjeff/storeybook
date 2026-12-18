/* smoke checks: the phone (iPhone 13 size, touch). Each check gets its own fresh page (see the folder runner in ../smoke.mjs).
   Moved here from the phone group of smoke.mjs (12 Dec 2026) with their code unchanged: each opens the sample plan,
   as the group did first; from: names the group, whose "left no console errors" check also counts the errors on these pages.
   A check that records several ids lists the others in also: and records each with add(R,id,name,pass,detail) */
import {ev,touch,click,C,libClick,mdrag,n,to3D,to2D,ENGINE} from './_lib.mjs';
export const checks=[
  /* header fits on one row with undo, redo, delete */
{id:'p-header',from:'phone',open:{phone:true,sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;const t=await touch(pg);const vis=s=>ev(pg,s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect();return getComputedStyle(e).display!=='none'&&!e.hidden&&r.width>0&&r.right<=innerWidth+0.5},s);
  {const r=await ev(pg,()=>{const top=e=>Math.round(document.querySelector(e).getBoundingClientRect().top);return {undo:top('#b-undo'),redo:top('#b-redo'),del:top('#b-del'),seg:top('.seg')}});add(R,'p-header','phone header: undo, redo, delete on the same row as the view switch',Math.max(r.undo,r.redo,r.del,r.seg)-Math.min(r.undo,r.redo,r.del,r.seg)<=6,r)}
  return R}},
  /* shell: Draw sheet, More sheet */
{id:'p-draw-sheet',also:['p-more-sheet'],from:'phone',open:{phone:true,sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;const t=await touch(pg);const vis=s=>ev(pg,s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect();return getComputedStyle(e).display!=='none'&&!e.hidden&&r.width>0&&r.right<=innerWidth+0.5},s);
  {await click(pg,'#mbar [data-m=draw]');await pg.waitForTimeout(100);const tiles=await ev(pg,()=>document.querySelectorAll('#msheet [data-pt]').length);await click(pg,'#mbar [data-m=more]');await pg.waitForTimeout(100);
   const more=await ev(pg,()=>[...document.querySelectorAll('#msheet [data-pm]')].map(e=>e.dataset.pm));await click(pg,'#mbar [data-m=select]');
   add(R,'p-draw-sheet','Draw sheet lists 21 tools (SketchUp fork adds Move, Rotate, Eraser and Push/Pull; Trunking moved to the Library in 5.0.0; Carpentry joined the dock with the conference room work; Circle, Scale, Offset and Tape measure added after the 5.0.0 audit, X8; Services added with the services work)',tiles===21,{tiles});add(R,'p-more-sheet','More sheet has Floors, Lock, Settings, Open, Save',['__floors','b-lock','b-set','m-open','m-save'].every(x=>more.includes(x)),more)}
  return R}},
  /* Cancel chip and Select-as-Esc */
{id:'p-esc-chip',from:'phone',open:{phone:true,sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;const t=await touch(pg);const vis=s=>ev(pg,s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect();return getComputedStyle(e).display!=='none'&&!e.hidden&&r.width>0&&r.right<=innerWidth+0.5},s);
  {await ev(pg,()=>window.__osp.setTool('room'));await pg.waitForTimeout(50);const c1=await vis('#esc');await click(pg,'#esc');await pg.waitForTimeout(50);const tool=await ev(pg,()=>document.querySelector('.dock .btn.on')?.dataset.tool);const c2=await vis('#esc');
   add(R,'p-esc-chip','Cancel chip shows with a tool and returns to Select',c1&&tool==='select'&&!c2,{c1,tool,c2})}
  return R}},
  /* two-finger pan */
{id:'p-two-finger',from:'phone',open:{phone:true,sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;const t=await touch(pg);const vis=s=>ev(pg,s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect();return getComputedStyle(e).display!=='none'&&!e.hidden&&r.width>0&&r.right<=innerWidth+0.5},s);
  {const v0=await ev(pg,()=>({x:window.__osp.V.x,y:window.__osp.V.y}));const a=await C(pg,0.4,0.5),b2=await C(pg,0.6,0.5);
   await t.T('touchStart',[a,b2]);for(let i=1;i<=8;i++){await t.T('touchMove',[[a[0]+10*i,a[1]+6*i],[b2[0]+10*i,b2[1]+6*i]]);await pg.waitForTimeout(16)}await t.T('touchEnd',[]);await pg.waitForTimeout(100);
   const v1=await ev(pg,()=>({x:window.__osp.V.x,y:window.__osp.V.y}));add(R,'p-two-finger','two fingers pan the plan',v1.x!==v0.x&&v1.y!==v0.y,{v0,v1})}
  return R}},
  /* library grid and placing strip */
{id:'p-lib',from:'phone',open:{phone:true,sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;const t=await touch(pg);const vis=s=>ev(pg,s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect();return getComputedStyle(e).display!=='none'&&!e.hidden&&r.width>0&&r.right<=innerWidth+0.5},s);
  {await click(pg,'#mbar [data-m=lib]');await pg.waitForTimeout(150);const cols=await ev(pg,()=>getComputedStyle(document.querySelector('#lib-list')).gridTemplateColumns.split(' ').length);await libClick(pg,'Task chair');await pg.waitForTimeout(150);
   const strip=await vis('#pstrip');const libHidden=await ev(pg,()=>document.querySelector('#d-lib').hidden);await click(pg,'#pstrip-done');add(R,'p-lib','library is a 3-column grid; picking an item closes it and shows the placing strip',cols===3&&strip&&libHidden,{cols,strip,libHidden})}
  return R}},
  /* Details sheet: height cap, pull to dismiss, actions row */
{id:'p-sheet',from:'phone',open:{phone:true,sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;const t=await touch(pg);const vis=s=>ev(pg,s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect();return getComputedStyle(e).display!=='none'&&!e.hidden&&r.width>0&&r.right<=innerWidth+0.5},s);
  {await ev(pg,()=>{const S=window.__osp.S();window.__osp.setSel([S.objs.find(o=>o.t==='item').id])});await click(pg,'#mbar [data-m=insp]');await pg.waitForTimeout(200);
   const h=await ev(pg,()=>document.querySelector('#d-insp').getBoundingClientRect().height/innerHeight);const acts=await ev(pg,()=>!!document.querySelector('#d-insp [data-mact=rot]'));
   const g=await ev(pg,()=>{const r=document.querySelector('#d-insp .grab').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});await mdrag(pg,g,[g[0],g[1]+140],8);await pg.waitForTimeout(300);const closed=await ev(pg,()=>document.querySelector('#d-insp').hidden);
   add(R,'p-sheet','Details is at most half the screen, has the actions row, and pulls down to close',h<=0.52&&acts&&closed,{h:+h.toFixed(2),acts,closed})}
  return R}},
  /* fields at 16px */
{id:'p-font16',from:'phone',open:{phone:true,sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;const t=await touch(pg);const vis=s=>ev(pg,s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect();return getComputedStyle(e).display!=='none'&&!e.hidden&&r.width>0&&r.right<=innerWidth+0.5},s);
  {const f=await ev(pg,()=>Math.min(...[...document.querySelectorAll('input,textarea,select')].map(e=>parseFloat(getComputedStyle(e).fontSize))));add(R,'p-font16','all fields are 16 px or larger (no iOS focus zoom)',f>=16,{min:f})}
  return R}},
  /* header delete button */
{id:'p-del-btn',from:'phone',open:{phone:true,sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;const t=await touch(pg);const vis=s=>ev(pg,s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect();return getComputedStyle(e).display!=='none'&&!e.hidden&&r.width>0&&r.right<=innerWidth+0.5},s);
  {const n0=await n(pg);await ev(pg,()=>{const S=window.__osp.S();window.__osp.setSel([S.objs.find(o=>o.t==='item').id])});const en=await ev(pg,()=>!document.querySelector('#b-del').disabled);await click(pg,'#b-del');await pg.waitForTimeout(80);const n1=await n(pg);await ev(pg,()=>window.__osp.undo());
   add(R,'p-del-btn','header Delete removes the selection',en&&n1===n0-1,{en,n0,n1})}
  return R}},
  /* pin double-tap */
{id:'p-pin-dbl',from:'phone',open:{phone:true,sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;const t=await touch(pg);const vis=s=>ev(pg,s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect();return getComputedStyle(e).display!=='none'&&!e.hidden&&r.width>0&&r.right<=innerWidth+0.5},s);
  {await ev(pg,()=>window.__osp.setTool('pin'));const a=await C(pg,0.5,0.45);await t.tap(a[0],a[1]);await pg.waitForTimeout(250);await ev(pg,()=>document.activeElement.blur());await click(pg,'#mbar [data-m=select]');await pg.waitForTimeout(100);
   const pp=await ev(pg,()=>{const r=document.querySelector('[data-pin]').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});await t.tap(pp[0],pp[1]);await pg.waitForTimeout(120);await t.tap(pp[0],pp[1]);await pg.waitForTimeout(500);
   const r=await ev(pg,()=>({open:!document.querySelector('#d-insp').hidden,notes:!document.querySelector('#p-notes').hidden,focus:!!document.activeElement.dataset.pintext,ctx:!document.querySelector('#ctxmenu')?.hidden&&!!document.querySelector('#ctxmenu')}));await ev(pg,()=>document.activeElement.blur());
   add(R,'p-pin-dbl','double-tap a pin opens Notes focused, no stray long-press menu',r.open&&r.notes&&r.focus&&!r.ctx,r)}
  return R}},
  /* 3D bar is one row */
{id:'p-v3bar',from:'phone',open:{phone:true,sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;const t=await touch(pg);const vis=s=>ev(pg,s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect();return getComputedStyle(e).display!=='none'&&!e.hidden&&r.width>0&&r.right<=innerWidth+0.5},s);
  {await click(pg,'#mbar [data-m=select]');await to3D(pg);const r=await ev(pg,()=>{const b=document.querySelector('.v3bar').getBoundingClientRect();const e=document.querySelector('#esc').getBoundingClientRect();return {barH:Math.round(b.height),chipTop:Math.round(e.top),barBottom:Math.round(b.bottom)}});await ev(pg,()=>window.__osp.setTool('paint'));await pg.waitForTimeout(50);const r2=await ev(pg,()=>{const b=document.querySelector('.v3bar').getBoundingClientRect();const e=document.querySelector('#esc').getBoundingClientRect();return {chipTop:Math.round(e.top),barBottom:Math.round(b.bottom)}});await click(pg,'#esc');await to2D(pg);
   add(R,'p-v3bar','3D toolbar is one row on phones and the Cancel chip sits below it',r.barH<60&&r2.chipTop>=r2.barBottom-2,{...r,...r2})}
  return R}},
  /* north widget on phones: visible above the bar, rotates by touch drag */
{id:'p-north',from:'phone',open:{phone:true,sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;const t=await touch(pg);const vis=s=>ev(pg,s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect();return getComputedStyle(e).display!=='none'&&!e.hidden&&r.width>0&&r.right<=innerWidth+0.5},s);
  {await click(pg,'#mbar [data-m=select]');await pg.waitForTimeout(150);const c=await ev(pg,()=>{const r=document.querySelector('#north').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width/2,document.querySelector('#north').contains(document.elementFromPoint(r.left+r.width/2,r.top+5))]});
   await t.T('touchStart',[[c[0],c[1]-c[2]+4]]);for(let i=1;i<=10;i++){const a=(Math.PI/2)*i/10;await t.T('touchMove',[[c[0]+Math.sin(a)*(c[2]-4),c[1]-Math.cos(a)*(c[2]-4)]]);await pg.waitForTimeout(16)}await t.T('touchEnd',[]);await pg.waitForTimeout(80);
   const nn=await ev(pg,()=>window.__osp.S().north);await ev(pg,()=>window.__osp.setNorth(0));add(R,'p-north','phone: north arrow is reachable and a quarter-turn drag sets about 90°',c[3]&&nn>=75&&nn<=105,{reachable:c[3],north:nn})}
  return R}},
  /* second finger while dragging = axis lock; lifting it frees the move */
{id:'p-axis-hold',from:'phone',open:{phone:true,sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;const t=await touch(pg);const vis=s=>ev(pg,s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect();return getComputedStyle(e).display!=='none'&&!e.hidden&&r.width>0&&r.right<=innerWidth+0.5},s);
  {await click(pg,'#mbar [data-m=select]');await ev(pg,()=>{window.__osp.V.k*=1.6;window.__osp.render()});await pg.waitForTimeout(100);
   const it=await ev(pg,()=>{const S=window.__osp.S();for(const it of S.objs.filter(o=>o.t==='item'&&/^WS/.test(o.code))){const el=document.querySelector(`[data-id="${it.id}"]`);if(!el)continue;const r=el.getBoundingClientRect();if(r.top>140&&r.bottom<innerHeight-160&&r.left>20&&r.right<innerWidth-20)return {id:it.id,x:r.left+r.width/2,y:r.top+r.height/2,ox:it.x,oy:it.y}}return null});
   /* two-finger and pull gestures need real touch input, which only Chromium's input channel gives the tests; they run there */if(ENGINE==='chromium')if(!it)add(R,'p-axis-hold','phone: second finger locks the axis (no desk on screen to test)',false,'no visible desk');else{
   const pos=()=>ev(pg,id=>{const o=window.__osp.S().objs.find(x=>x.id===id);return [o.x-window.__it.ox,o.y-window.__it.oy]},it.id);await ev(pg,it=>{window.__it=it},it);
   await t.T('touchStart',[[it.x,it.y,1]]);for(let i=1;i<=6;i++){await t.T('touchMove',[[it.x+6*i,it.y+4*i,1]]);await pg.waitForTimeout(16)}const free=await pos();
   await t.T('touchStart',[[it.x+36,it.y+24,1],[60,300,2]]);for(let i=7;i<=16;i++){await t.T('touchMove',[[it.x+6*i,it.y+4*i,1],[60,300,2]]);await pg.waitForTimeout(16)}const locked=await pos();
   await t.T('touchEnd',[[60,300,2]]);for(let i=17;i<=22;i++){await t.T('touchMove',[[it.x+6*i,it.y+4*i,1]]);await pg.waitForTimeout(16)}const freed=await pos();await t.T('touchEnd',[[it.x+132,it.y+88,1]]);await pg.waitForTimeout(80);await ev(pg,()=>window.__osp.undo());
   /* two-finger and pull gestures need real touch input, which only Chromium's input channel gives the tests; they run there */if(ENGINE==='chromium')add(R,'p-axis-hold','phone: a second finger locks the drag to one axis; lifting it frees the move; the view does not pan',free[1]!==0&&locked[1]===0&&locked[0]>free[0]&&freed[1]!==0,{free,locked,freed})}
   await ev(pg,()=>{window.__osp.V.k/=1.6;window.__osp.render()})}
  return R}},
  /* 3D on phones: capped pixel ratio, cheaper shadows; walking drops to 1x and restores */
{id:'p-3d-caps',from:'phone',open:{phone:true,sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;const t=await touch(pg);const vis=s=>ev(pg,s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect();return getComputedStyle(e).display!=='none'&&!e.hidden&&r.width>0&&r.right<=innerWidth+0.5},s);
  {await to3D(pg);const r=await ev(pg,()=>{const T=window.__osp.T3();return {pr:T.renderer.getPixelRatio(),lowGPU:T.lowGPU,shadow:T.dir.shadow.mapSize.x,dpr:devicePixelRatio}});await to2D(pg);
   add(R,'p-3d-caps','phone: 3D renders at 1.5× max with 512 px shadows',r.lowGPU&&r.pr<=1.5&&r.shadow<=512,r)}
  return R}},
  /* paint one part only: the Part button sits on the strip in 3D, not in 2D, and flips the preference */
{id:'p-paint-part',from:'phone',open:{phone:true,sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;const t=await touch(pg);const vis=s=>ev(pg,s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect();return getComputedStyle(e).display!=='none'&&!e.hidden&&r.width>0&&r.right<=innerWidth+0.5},s);
  {await to3D(pg);await ev(pg,()=>window.__osp.setTool('paint'));await pg.waitForTimeout(250);const r=await ev(pg,()=>{const pb=document.querySelector('#paintstrip-part');const in3d=!pb.hidden;const was=!!window.__osp.P().paintFace;pb.click();const now=!!window.__osp.P().paintFace;pb.click();return{in3d,flipped:was!==now,back:!!window.__osp.P().paintFace===was}});
   await ev(pg,()=>window.__osp.setTool('select'));await to2D(pg);add(R,'p-paint-part','phone: Part toggle on the paint strip in 3D flips "paint one part only"',r.in3d&&r.flipped&&r.back,r)}
  return R}},
  /* paint on phones: strip, not the sheet; pick a swatch; tap an item to paint it */
{id:'p-paint',from:'phone',open:{phone:true,sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;const t=await touch(pg);const vis=s=>ev(pg,s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect();return getComputedStyle(e).display!=='none'&&!e.hidden&&r.width>0&&r.right<=innerWidth+0.5},s);
  {await click(pg,'#mbar [data-m=select]');await pg.waitForTimeout(100);await ev(pg,()=>window.__osp.setTool('paint'));await pg.waitForTimeout(100);
   const st=await ev(pg,()=>({strip:!document.querySelector('#paintstrip').hidden&&getComputedStyle(document.querySelector('#paintstrip')).display!=='none',sheet:document.querySelector('#d-insp').hidden,sw:document.querySelectorAll('#paintstrip .psw').length}));
   await ev(pg,()=>{const b=[...document.querySelectorAll('#paintstrip [data-paintc]')].find(x=>x.dataset.paintc.toLowerCase()==='#1f2226');b.click()});
   const target=await ev(pg,()=>{const S=window.__osp.S();const it=S.objs.find(o=>o.t==='item'&&/^WS/.test(o.code));const el=document.querySelector(`[data-id="${it.id}"]`);const r=el.getBoundingClientRect();return {id:it.id,x:r.left+r.width/2,y:r.top+r.height/2,onScreen:r.top>120&&r.bottom<innerHeight-140}});
   if(target.onScreen)await t.tap(target.x,target.y);await pg.waitForTimeout(150);
   const col=await ev(pg,id=>window.__osp.S().objs.find(o=>o.id===id).col,target.id);await ev(pg,()=>window.__osp.undo());await click(pg,'#paintstrip-done');const after=await ev(pg,()=>({tool:document.querySelector('.dock .btn.on')?.dataset.tool,strip:document.querySelector('#paintstrip').hidden}));
   add(R,'p-paint','phone: Paint shows a swatch strip (no sheet), a swatch is picked and a tapped desk takes the colour; Done returns to Select',st.strip&&st.sheet&&st.sw>=8&&(!target.onScreen||col==='#1f2226')&&after.tool==='select'&&after.strip,{...st,col,onScreen:target.onScreen,...after})}
  return R}},
  /* My plans from the More sheet */
{id:'p-my-plans',from:'phone',open:{phone:true,sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;const t=await touch(pg);const vis=s=>ev(pg,s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect();return getComputedStyle(e).display!=='none'&&!e.hidden&&r.width>0&&r.right<=innerWidth+0.5},s);
  /* setup: in the phone group this plan had been saved to the browser store by the time this check ran; here it is saved first, so My plans has a row to list */await ev(pg,async()=>{const o=window.__osp;o.markDirty();o.PLANS.flush();for(let i=0;i<50&&!(await o.PLANS.list()).length;i++)await new Promise(r=>setTimeout(r,100))});
  {await click(pg,'#mbar [data-m=more]');await pg.waitForTimeout(100);const has=await ev(pg,()=>!!document.querySelector('#msheet [data-pm=m-plans]'));await ev(pg,()=>document.querySelector('#msheet [data-pm=m-plans]').click());await pg.waitForTimeout(500);
   const r=await ev(pg,()=>({open:!document.querySelector('#plans-modal').hidden,rows:document.querySelectorAll('.plan-row').length,fits:document.querySelector('.plans-card').getBoundingClientRect().right<=innerWidth}));await ev(pg,()=>{document.querySelector('#plans-modal').hidden=true});
   add(R,'p-my-plans','phone: More → My plans opens the list and fits the screen',has&&r.open&&r.rows>=1&&r.fits,r)}
  return R}},
  /* clearing a selection on touch: a tap on empty plan, and the Select slot */
{id:'p-deselect',from:'phone',open:{phone:true,sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;const t=await touch(pg);const vis=s=>ev(pg,s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect();return getComputedStyle(e).display!=='none'&&!e.hidden&&r.width>0&&r.right<=innerWidth+0.5},s);
  {const sel=()=>ev(pg,()=>{const o=window.__osp,S=o.S();o.setSel(S.objs.filter(x=>x.t==='item').map(x=>x.id));return o.sel().length});const n=()=>ev(pg,()=>window.__osp.sel().length);
   await click(pg,'#mbar [data-m=select]');await pg.waitForTimeout(100);const a=await sel();const t=await touch(pg);const pt=await ev(pg,()=>{const r=document.querySelector('#plan').getBoundingClientRect();return[r.left+r.width*0.5,r.top+40]});
   await t.tap(pt[0],pt[1]);await pg.waitForTimeout(150);const b=await n();await sel();await click(pg,'#mbar [data-m=select]');await pg.waitForTimeout(150);const c=await n();
   add(R,'p-deselect','phone: tapping empty plan or the Select slot clears a selection',a>10&&b===0&&c===0,{a,b,c})}
  return R}},
  /* row 30: with Details up, a tap on the plan puts it away · row 31: pulling down anywhere on a sheet closes it, unless its content is scrolled */
{id:'p-details-tapclose',also:['p-sheet-pull'],from:'phone',open:{phone:true,sample:true},
 run:async(pg,{b,add})=>{const R=[],e0=()=>pg.errs.length;const t=await touch(pg);const vis=s=>ev(pg,s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect();return getComputedStyle(e).display!=='none'&&!e.hidden&&r.width>0&&r.right<=innerWidth+0.5},s);
  {const t=await touch(pg);const vis=s=>ev(pg,s=>!document.querySelector(s).hidden,s);const pick=()=>ev(pg,()=>{const o=window.__osp;o.setSel([o.S().objs.find(x=>x.t==='item').id])});
   const box=s=>ev(pg,s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height*0.55]},s);
   const taps={};for(const [slot,sel] of [['insp','#d-insp'],['lib','#d-lib'],['draw','#msheet'],['more','#msheet']]){if(slot==='insp')await pick();await click(pg,`#mbar [data-m=${slot}]`);await pg.waitForTimeout(300);const d0=await vis(sel);
     const pt=await ev(pg,()=>{for(let y=150;y<450;y+=20)for(let x=30;x<360;x+=20){const h=document.elementFromPoint(x,y);if(h&&h.closest('#plan')&&!h.closest('[data-id]'))return [x,y]}return null});if(pt){await t.tap(pt[0],pt[1]);await pg.waitForTimeout(300)}taps[slot]=[d0,!!pt,await vis(sel)];if(await vis(sel))await click(pg,'#mbar [data-m=select]')}
   add(R,'p-details-tapclose','phone: with Details, Library, Draw or More up, tapping the plan closes it',Object.values(taps).every(([o,p,a])=>o&&p&&!a),taps);
   const pulls={};for(const [slot,sel] of [['lib','#d-lib'],['draw','#msheet'],['insp','#d-insp']]){if(slot==='insp')await pick();await click(pg,`#mbar [data-m=${slot}]`);await pg.waitForTimeout(300);const o=await vis(sel);const b=await box(sel);await t.drag(b,[b[0],b[1]+170],10);await pg.waitForTimeout(400);pulls[slot]=[o,await vis(sel)]}
   await click(pg,'#mbar [data-m=lib]');await pg.waitForTimeout(300);const sc=await ev(pg,()=>{const d=document.querySelector('#d-lib');const c=[d,...d.querySelectorAll('*')].find(e=>e.scrollHeight>e.clientHeight+40&&/(auto|scroll)/.test(getComputedStyle(e).overflowY));if(!c)return false;c.scrollTop=200;return c.scrollTop>0});
   const b=await box('#d-lib');await t.drag(b,[b[0],b[1]+170],10);await pg.waitForTimeout(400);const stay=await vis('#d-lib');await click(pg,'#mbar [data-m=select]');await pg.waitForTimeout(200);
   /* two-finger and pull gestures need real touch input, which only Chromium's input channel gives the tests; they run there */if(ENGINE==='chromium')add(R,'p-sheet-pull','phone: pulling down from the middle of Library, Draw or Details closes it; a scrolled list scrolls instead',Object.values(pulls).every(([o,a])=>o&&!a)&&sc&&stay,{pulls,scrolled:sc,stillOpenWhenScrolled:stay})}
  return R}},
];
