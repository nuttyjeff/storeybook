/* smoke checks: an AI preview can always be accepted (owner, 17 Dec 2026: "after building ... i can't seem to accept the build").
   On a computer the assistant's window opens over the top of the plan, where the AI preview bar is, and covered the bar's Accept button.
   The window now carries Accept and Undo itself while an answer waits. Nothing here calls an AI: the answer goes in by the Copy & paste tab */
import {ev,touch,devFile} from './_lib.mjs';
const ANS=JSON.stringify({reply:'A test building.',commands:[{do:'clear_floor'},{do:'room',name:'Office',x:0,y:0,w:24000,h:12000},{do:'add_floor',total:3},{do:'building',facade:'glass',roof:'flat'}]});
/* a plan that has a room: on an empty one a pasted building waits for its brief (23 Dec 2026, s-clarify-door) */
const old=pg=>ev(pg,()=>{window.__osp.aiRun([{do:'room',name:'Old room',x:0,y:0,w:6000,h:4000}]);return 1});
const run=async pg=>{const d={};await old(pg);
  const preview=async()=>{await ev(pg,a=>{const o=window.__osp;if(document.querySelector('#ai-panel').hidden)document.querySelector('#b-ai').click();document.querySelector('#ai-tabs [data-prov="paste"]').click();const t=document.querySelector('#ai-pr');t.value=a;document.querySelector('[data-ai="papply"]').click()},ANS);await pg.waitForTimeout(700)};
  /* a control a person can press: on screen, and the thing under its middle is the control itself */
  const reach=q=>ev(pg,q=>{const hit=e=>{if(!e||!e.getClientRects().length)return null;const r=e.getBoundingClientRect(),t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return{on:r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,hit:t===e||e.contains(t),at:[Math.round(r.left+r.width/2),Math.round(r.top+r.height/2)]}};
    return{bar:hit(document.querySelector('#ai-bar [data-ai="'+q+'"]')),win:hit(document.querySelector('#ai-pend [data-aip="'+q+'"]')),panel:!document.querySelector('#ai-panel').hidden,pending:!!window.__osp.AI().pending}},q);
  const st=()=>ev(pg,()=>({floors:window.__osp.S().bld.levels.length,rooms:window.__osp.S().objs.filter(o=>o.t==='room').length,pending:!!window.__osp.AI().pending,strip:(()=>{const e=document.querySelector('#ai-pend');return !!e&&!e.hidden&&e.getClientRects().length>0})()}));
  const s0=await st();await preview();d.a=await reach('accept');const pick=x=>x.win&&x.win.on&&x.win.hit?x.win:x.bar&&x.bar.on&&x.bar.hit?x.bar:null;
  const pa=pick(d.a);if(pa){await pg.mouse.click(pa.at[0],pa.at[1]);await pg.waitForTimeout(500)}d.afterAccept=await st();
  /* and Undo: preview again, press Undo, the plan is as it was before that preview */
  const s1=await st();await preview();d.u=await reach('reject');const pu=pick(d.u);if(pu){await pg.mouse.click(pu.at[0],pu.at[1]);await pg.waitForTimeout(500)}d.afterUndo=await st();
  const pass=!s0.pending&&d.a.pending&&!!pa&&!d.afterAccept.pending&&d.afterAccept.floors===3&&!d.afterAccept.strip
    &&d.u.pending&&!!pu&&!d.afterUndo.pending&&d.afterUndo.floors===s1.floors&&d.afterUndo.rooms===s1.rooms&&!d.afterUndo.strip&&pg.pe.length===0;
  return{pass,detail:{...d,pe:pg.pe.slice(0,3)}}};
/* these watch the change while it waits, or press Accept, so they run with "Ask me before AI changes" on; the way without Accept is in ai-now.mjs, ai-now-roads.mjs and ai-now-walk.mjs */
export const askOn=/^(?:[sp]-ai-(?:accept-reach|accept-laptop|accept-reopen|accept-noclick|keyboard-accept))$/;
export const checks=[
{id:'s-ai-accept-reach',name:'AI preview on a desktop screen: with the assistant window open, an Accept button can be pressed (on screen and not covered) and keeps the answer; Undo likewise puts the plan back; the buttons in the window go once the answer is settled',open:{viewport:{width:1400,height:900}},run},
{id:'s-ai-accept-laptop',name:'AI preview on a 1280 px laptop: with the assistant window open, Accept and Undo can each be pressed and work',open:{viewport:{width:1280,height:720}},run},
{id:'p-ai-accept-reopen',name:'Phone (iPhone 13): after an AI preview the assistant steps aside to a strip under the plan, whose Accept and Undo can be pressed; Read the reply opens it again, and its own Accept can be pressed and keeps the answer; never two Accepts at once',open:{phone:true},
 run:async pg=>{const d={};await old(pg);
  await ev(pg,a=>{if(document.querySelector('#ai-panel').hidden)(document.querySelector('#ai-dot')||document.querySelector('#b-ai')).click();document.querySelector('#ai-tabs [data-prov="paste"]').click();document.querySelector('#ai-pr').value=a;document.querySelector('[data-ai="papply"]').click()},ANS);await pg.waitForTimeout(900);
  const hit=q=>ev(pg,q=>{const e=document.querySelector(q);if(!e||!e.getClientRects().length)return null;const r=e.getBoundingClientRect(),t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return{on:r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,hit:t===e||e.contains(t),at:[Math.round(r.left+r.width/2),Math.round(r.top+r.height/2)]}},q);
  d.aside={/* how much of the screen it takes, and the plan's middle is not under it */...await ev(pg,()=>{const r=document.querySelector('#ai-panel .ai-panel').getBoundingClientRect(),t=document.elementFromPoint(innerWidth/2,innerHeight*0.42);return{h:r.height/innerHeight,plan:!!t&&!!t.closest('#plan')}}),bar:await hit('#ai-wstrip [data-ws="accept"]'),undo:await hit('#ai-wstrip [data-ws="reject"]'),read:await hit('#ai-wstrip [data-ws="read"]'),old:await hit('#ai-bar [data-ai="accept"]')};
  /* opened again, as a person does to read the reply */
  if(d.aside.read)await pg.touchscreen.tap(...d.aside.read.at);await pg.waitForTimeout(900);
  d.open={panel:await ev(pg,()=>!document.querySelector('#ai-panel').hidden),bar:await hit('#ai-bar [data-ai="accept"]'),win:await hit('#ai-pend [data-aip="accept"]'),undo:await hit('#ai-pend [data-aip="reject"]')};
  if(d.open.win&&d.open.win.hit){await pg.touchscreen.tap(d.open.win.at[0],d.open.win.at[1]);await pg.waitForTimeout(600)}
  d.after=await ev(pg,()=>({pending:!!window.__osp.AI().pending,floors:window.__osp.S().bld.levels.length,side:document.documentElement.scrollWidth-innerWidth}));
  const pass=d.aside.h<=0.4&&d.aside.plan&&[d.aside.bar,d.aside.undo,d.aside.read].every(x=>x&&x.on&&x.hit)&&!d.aside.old&&!d.open.bar&&d.open.panel&&!!d.open.win&&d.open.win.on&&d.open.win.hit&&!!d.open.undo&&d.open.undo.on&&d.open.undo.hit&&!d.after.pending&&d.after.floors===3&&d.after.side<=0&&pg.pe.length===0;
  return{pass,detail:{...d,pe:pg.pe.slice(0,3)}}}},
{id:'p-ai-dot-badge',name:'Phone (iPhone 13): the red dot for a new AI answer shows whole on the edge of the AI bubble: a 14 px circle, on screen, and not cut by the bubble (it was cut to a sliver)',open:{phone:true},
 run:async pg=>{await pg.waitForSelector('#ai-dot:not([hidden])',{state:'attached',timeout:8000});const d=await ev(pg,async()=>{const b=document.querySelector('#ai-dot');b.classList.add('new');await new Promise(r=>setTimeout(r,700));const e=b.querySelector('.badge'),q=e.getBoundingClientRect(),br=b.getBoundingClientRect();
    /* the middle and four points just inside its edge: each must be the dot itself, not the bubble under it or nothing */
    const c=[q.left+q.width/2,q.top+q.height/2],R=q.width/2-2,pts=[[0,0],[R,0],[-R,0],[0,R],[0,-R]].map(([dx,dy])=>document.elementFromPoint(c[0]+dx,c[1]+dy)===e);
    const out={w:Math.round(q.width),h:Math.round(q.height),pts,on:q.left>=0&&q.top>=0&&q.right<=innerWidth&&q.bottom<=innerHeight,onEdge:q.right>=br.right-3&&q.top<=br.top+3,overflow:getComputedStyle(b).overflow};b.classList.remove('new');return out});
  return{pass:d.w===14&&d.h===14&&d.pts.every(Boolean)&&d.on&&d.onEdge&&pg.pe.length===0,detail:d}}},
/* owner's report, 21 Dec 2026 (iPhone, live site): after typing an AI request with the on-screen keyboard, Accept did nothing and then no tap landed
   anywhere. The keyboard had scrolled the page itself (the app's keyboard helper used scrollIntoView, and iOS scrolls the page to show a field), and
   nothing put it back once the keyboard went: the page stayed shifted under its fixed bars. A headless browser has no on-screen keyboard, so its effect
   is made here: the page is given room to scroll and scrolled 200 px, as the keyboard leaves it, the field loses the focus and the visible area reports a
   resize, as when the keyboard closes. The page must be back at the top, and a finger's tap on the assistant's Accept and then on Library must work */
{id:'p-ai-keyboard-accept',name:'Phone (iPhone 13), by touch: after typing in the assistant and the keyboard closing, the page is back at the top (it was left scrolled), and a tap on the assistant\'s Accept keeps the answer and a tap on Library still opens it',open:{phone:true},
 run:async pg=>{const d={};await old(pg);const {tap}=await touch(pg);
  const box=q=>ev(pg,q=>{const e=document.querySelector(q);if(!e||!e.getClientRects().length)return null;const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]},q);
  await pg.waitForSelector('#ai-dot:not([hidden])',{state:'attached',timeout:8000});let b=await box('#ai-dot');if(b){await tap(b[0],b[1]);await pg.waitForTimeout(700)}
  await ev(pg,a=>{document.querySelector('#ai-tabs [data-prov="paste"]').click();document.querySelector('#ai-pr').value=a;document.querySelector('[data-ai="papply"]').click()},ANS);await pg.waitForTimeout(900);
  /* opened again to read the reply, and the box typed in with a finger */
  b=await box('#ai-wstrip [data-ws="read"]');if(b){await tap(b[0],b[1]);await pg.waitForTimeout(700)}
  await ev(pg,()=>document.querySelector('#ai-in').scrollIntoView({block:'center'}));await pg.waitForTimeout(200);b=await box('#ai-in');d.inAt=b;if(b){await tap(b[0],b[1]);await pg.waitForTimeout(200);d.focus=await ev(pg,()=>{const a=document.activeElement;const r=document.querySelector('#ai-in').getBoundingClientRect();return [a.id||a.tagName,document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.id]});await pg.keyboard.type('thanks')}
  /* what the keyboard leaves behind: the page taller and scrolled; then the keyboard closes (the field loses the focus, the visible area grows back) */
  d.shifted=await ev(pg,async()=>{const w=t=>new Promise(r=>setTimeout(r,t));/* room to scroll, as the keyboard gives, without moving anything in the app */const sp=document.createElement('div');sp.id='kbd-room';sp.style.cssText='position:absolute;left:0;top:0;width:1px;height:calc(100vh + 400px);pointer-events:none';document.body.appendChild(sp);const r=document.scrollingElement;r.scrollTop=200;window.scrollTo(0,200);await w(50);
    const by=r.scrollTop||window.scrollY;const a=document.activeElement;if(a&&a.blur)a.blur();if(window.visualViewport)window.visualViewport.dispatchEvent(new Event('resize'));window.dispatchEvent(new Event('resize'));await w(700);
    return{by,after:r.scrollTop||window.scrollY,typed:document.querySelector('#ai-in').value}});
  b=await box('#ai-pend [data-aip="accept"]');d.acc=b;if(b){await tap(b[0],b[1]);await pg.waitForTimeout(600)}
  d.kept=await ev(pg,()=>({pending:!!window.__osp.AI().pending,floors:window.__osp.S().bld.levels.length}));
  b=await box('#ai-panel .ai-head [data-ai="close"]');if(b){await tap(b[0],b[1]);await pg.waitForTimeout(600)}
  b=await box('#mbar [data-m="lib"]');d.libAt=b;if(b){await tap(b[0],b[1]);await pg.waitForTimeout(600)}d.lib=await ev(pg,()=>!!window.__osp.P().lib);
  await ev(pg,()=>{const e=document.getElementById('kbd-room');if(e)e.remove()});
  const pass=d.shifted.by>=150&&d.shifted.after===0&&d.shifted.typed==='thanks'&&!!d.acc&&!d.kept.pending&&d.kept.floors===3&&d.lib&&pg.pe.length===0;
  return{pass,detail:{...d,pe:pg.pe.slice(0,3)}}}},

/* owner's iPhone recording, 21 Dec 2026: Accept and Undo showed pressed but the click never came, so nothing happened. Whatever stops the click on
   an iPhone, a finger's tap on them must act. Here the click that follows a tap on those buttons is stopped before the page sees it, and a finger
   taps Accept on the plan's bar, then (after a second preview) Undo in the assistant; each must still act, once, and the plan behind must not get it */
{id:'p-ai-accept-noclick',name:'Phone (iPhone 13), by touch: Accept and Undo in the strip under the plan, and Undo in the open assistant, act when the finger lifts, even when no click follows the tap; each acts once and the tap does not reach the plan under the bar',open:{phone:true},
 run:async pg=>{const d={};await old(pg);const {tap}=await touch(pg);
  const box=q=>ev(pg,q=>{const e=document.querySelector(q);if(!e||!e.getClientRects().length)return null;const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]},q);
  const preview=()=>ev(pg,a=>{if(document.querySelector('#ai-panel').hidden)(document.querySelector('#ai-dot')||document.querySelector('#b-ai')).click();document.querySelector('#ai-tabs [data-prov="paste"]').click();document.querySelector('#ai-pr').value=a;document.querySelector('[data-ai="papply"]').click()},ANS);
  await ev(pg,()=>{window.__noClick=0;addEventListener('click',e=>{const t=e.target;if(t&&t.closest&&t.closest('#ai-bar button,#ai-pend button,#ai-wstrip [data-ws=accept],#ai-wstrip [data-ws=reject]')){window.__noClick++;e.stopImmediatePropagation();e.preventDefault()}},true)});
  await preview();await pg.waitForTimeout(900);const s0=await ev(pg,()=>({past:window.__osp.past(),sel:window.__osp.sel().length}));
  let b=await box('#ai-wstrip [data-ws="accept"]');d.bar=b;if(b){await tap(b[0],b[1]);await pg.waitForTimeout(600)}
  d.acc=await ev(pg,()=>({pending:!!window.__osp.AI().pending,floors:window.__osp.S().bld.levels.length,past:window.__osp.past(),sel:window.__osp.sel().length}));
  await preview();await pg.waitForTimeout(900);{const q=await box('#ai-wstrip [data-ws="read"]');if(q){await tap(q[0],q[1]);await pg.waitForTimeout(700)}}
  const f0=await ev(pg,()=>window.__osp.AI().pending&&window.__osp.AI().pending.pre.S.bld.levels.length);
  b=await box('#ai-pend [data-aip="reject"]');d.pend=b;if(b){await tap(b[0],b[1]);await pg.waitForTimeout(600)}
  d.undo=await ev(pg,()=>({pending:!!window.__osp.AI().pending,floors:window.__osp.S().bld.levels.length}));await preview();await pg.waitForTimeout(900);b=await box('#ai-wstrip [data-ws="reject"]');d.strip=b;if(b){await tap(b[0],b[1]);await pg.waitForTimeout(600)}d.undo2=await ev(pg,()=>({pending:!!window.__osp.AI().pending,floors:window.__osp.S().bld.levels.length}));d.blocked=await ev(pg,()=>window.__noClick);
  const pass=!!d.bar&&!d.acc.pending&&d.acc.floors===3&&d.acc.past===s0.past+1&&d.acc.sel===0&&!!d.pend&&!d.undo.pending&&d.undo.floors===f0&&!!d.strip&&!d.undo2.pending&&d.undo2.floors===f0&&pg.pe.length===0;
  return{pass,detail:{...d,s0,f0,pe:pg.pe.slice(0,3)}}}},

/* the tap log for a phone (src/app/695-taplog.js): on only with #taplog in the address; it lists an error, a finger's tap and its click, and the
   state of the AI preview; without #taplog the page has no trace of it */
{id:'p-taplog',name:'Phone (iPhone 13): with #taplog in the address a small log at the top left lists a page error and a finger\'s tap with its click on the Menu button, newest first, and whether an AI preview is waiting; without #taplog it is not there',open:{phone:true},
 run:async pg=>{const d={};const {tap}=await touch(pg);
  d.off=await ev(pg,()=>!!document.getElementById('taplog'));
  /* the same file with another address after the #: a fresh load, not a jump within the page */await pg.goto('about:blank');await pg.goto(devFile().replace(/#.*$/,'')+'#taplog',{waitUntil:'load'});await pg.waitForSelector('#taplog',{state:'attached',timeout:20000});await pg.waitForTimeout(800);
  for(let i=0;i<3&&await ev(pg,()=>{const m=document.getElementById('su-modal');return !!m&&!m.hidden});i++){await pg.keyboard.press('Escape');await pg.waitForTimeout(250)}
  await ev(pg,()=>{setTimeout(()=>{throw new Error('taplog check')},0)});await pg.waitForTimeout(200);
  const b=await ev(pg,()=>{const e=[...document.querySelectorAll('#b-more')].find(x=>x.getClientRects().length);if(!e)return null;const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]});if(b){await tap(b[0],b[1]);await pg.waitForTimeout(500)}
  d.on=await ev(pg,()=>{const e=document.getElementById('taplog'),r=e.getBoundingClientRect();return{head:e.querySelector('b').textContent,text:e.querySelector('pre').textContent,pe:getComputedStyle(e).pointerEvents,left:Math.round(r.left),top:Math.round(r.top),h:r.height,vh:innerHeight}});
  const lines=d.on.text.split('\n');d.first=lines[0];
  const pass=!d.off&&!!b&&/AI preview waiting: no/.test(d.on.head)&&/ERROR /.test(d.on.text)&&/touchstart  (button#b-more|.* in button#b-more)/.test(d.on.text)&&/click  (button#b-more|.* in button#b-more)/.test(d.on.text)&&/tap log on/.test(lines[lines.length-1])&&d.on.pe==='none'&&d.on.left<=8&&d.on.top<=8&&d.on.h<=d.on.vh*0.41;
  return{pass,detail:d}}},

];
