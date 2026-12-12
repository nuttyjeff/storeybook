/* smoke checks: the book landing page (web build only; owner's decisions, 12 Dec 2026). Each check opens its own pages (open:false) on the web build,
   deploy/, served over http by a small server here. The loader skips the book when the browser is driven by a test (navigator.webdriver), so every
   other check is unaffected; these checks set the test-only key storeybook.forceBook = "1" before the page loads to see it (KIT.md).
   Google Fonts requests are answered with an empty stylesheet, so the checks do not depend on the network; fonts.reqs records that they were asked for */
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';
import {ROOT} from '../../lib.mjs';
import {ev,devices,ENGINE} from './_lib.mjs';
let SRV=null;
function serve(){if(SRV)return SRV;SRV=new Promise((res,rej)=>{const dir=path.join(ROOT,'deploy');
  const T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.png':'image/png','.webmanifest':'application/manifest+json','.txt':'text/plain'};
  const s=http.createServer((q,r)=>{let u=decodeURIComponent(new URL(q.url,'http://x').pathname);if(u.endsWith('/'))u+='index.html';const f=path.join(dir,path.normalize(u));
    if(!f.startsWith(dir)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.statusCode=404;r.end();return}r.setHeader('Content-Type',T[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)});
  s.on('connection',c=>c.unref());s.on('error',rej);s.listen(0,'127.0.0.1',()=>{s.unref();res('http://127.0.0.1:'+s.address().port+'/')})});return SRV}
/* a page on the web build: force shows the book under the test browser; reduced asks for reduced motion; fallback turns HTML-in-Canvas off */
async function bookPage(b,{phone=false,force=true,reduced=false,fallback=false}={}){
  if(!fs.existsSync(path.join(ROOT,'deploy','index.html')))throw new Error('deploy/ is missing: run node build.js --web --nozip (the build layer does)');
  const base=await serve();const o=phone?{...devices['iPhone 13']}:{viewport:{width:1400,height:900}};if(reduced)o.reducedMotion='reduce';
  const ctx=await b.newContext(o);await ctx.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.fulfill({status:200,contentType:'text/css',body:''}));
  const pg=await ctx.newPage();pg.ctx=ctx;pg.errs=[];pg.reqs=[];pg.on('pageerror',e=>pg.errs.push('PE:'+e.message));pg.on('console',m=>{if(m.type()==='error')pg.errs.push(m.text())});pg.on('request',r=>pg.reqs.push(r.url()));
  await pg.addInitScript(([f,fb])=>{try{if(f)localStorage.setItem('storeybook.forceBook','1')}catch(e){}if(fb)window.__SB_FORCE_FALLBACK=true},[force,fallback]);
  await pg.goto(base,{waitUntil:'load'});pg.base=base;return pg}
const bookUp=pg=>pg.waitForFunction(()=>window.sbLanding&&window.sbLanding.state&&window.sbLanding.state.fade>=1&&document.getElementById('sbl-root'),null,{timeout:60000});
const appUp=pg=>pg.waitForFunction(()=>document.querySelector('#plan')&&document.querySelector('#lib-list'),null,{timeout:30000});
const gone=(pg,ms=60000)=>pg.waitForFunction(()=>window.sbLanding&&window.sbLanding.gone,null,{timeout:ms});
const st=pg=>ev(pg,()=>{const s=window.sbLanding.state;return {phase:s.phase,theta:Math.round(s.theta*57.3),strain:+s.strain.toFixed(2),hand:+s.hand.toFixed(2),latchOpen:s.latchOpen}});
const latch=pg=>ev(pg,()=>{const r=window.sbLanding.latchRect();return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width}});
/* fingers on a phone in Chromium (Chrome's own touch input), the mouse elsewhere */
async function pointer(pg,phone){if(phone&&ENGINE==='chromium'){const cdp=await pg.ctx.newCDPSession(pg);const T=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
    return {down:(x,y)=>T('touchStart',x,y),move:(x,y)=>T('touchMove',x,y),up:(x,y)=>T('touchEnd',x,y),tap:(x,y)=>pg.touchscreen.tap(x,y)}}
  return {down:async(x,y)=>{await pg.mouse.move(x,y);await pg.mouse.down()},move:(x,y)=>pg.mouse.move(x,y,{steps:2}),up:()=>pg.mouse.up(),tap:(x,y)=>pg.mouse.click(x,y)}}
async function undoLatch(pg,phone){const l=await latch(pg),P=await pointer(pg,phone);await P.tap(l.x,l.y);await pg.waitForFunction(()=>window.sbLanding.state.phase==='unlatched',null,{timeout:10000});return l}
/* drag the cover to the left until it is past 150 degrees, then let go: it falls open. l is where the latch was (its button is hidden once undone) */
async function dragOpen(pg,phone,l){const P=await pointer(pg,phone);const x0=l.x-(phone?30:60),y0=l.y+(phone?50:90);const seen=[];
  await P.down(x0,y0);let x=x0;for(let i=0;i<50;i++){x=Math.max(2,x-(phone?18:40));await P.move(x,y0);await pg.waitForTimeout(110);const s=await st(pg);seen.push(s.theta);if(s.theta>150)break}
  await P.up(x,y0);return seen}
/* the real app, after the book: its top bar is there, and Settings opens from it. A first visit to the website opens the app's own
   "How should the tools work?" dialog (not part of the book): Escape closes it first, as a person would */
async function appUsable(pg){for(let i=0;i<3&&await ev(pg,()=>{const m=document.getElementById('su-modal');return !!m&&!m.hidden});i++){await pg.keyboard.press('Escape');await pg.waitForTimeout(250)}
  const r=await ev(pg,()=>{const h=document.querySelector('header.top');if(!h)return {ok:false,why:'no top bar'};
    const hit=b=>{if(!b)return false;const a=b.getBoundingClientRect();if(!a.width)return false;const at=document.elementFromPoint(a.left+a.width/2,a.top+a.height/2);return !!at&&(at===b||b.contains(at))};
    /* Settings on a wide screen; on a phone it lives in the "more" menu */
    const b=hit(document.querySelector('#b-set'))?'#b-set':hit(document.querySelector('#b-more'))?'#b-more':null;return {ok:!!b,btn:b,pop:b==='#b-set'?'#pop-set':'#pop-more'}});
  if(!r.ok)return r;await pg.click(r.btn);const open=await ev(pg,s=>!document.querySelector(s).hidden,r.pop);await pg.keyboard.press('Escape');return {ok:open,btn:r.btn,why:open?'':'its menu did not open'}}
const layerGone=pg=>ev(pg,()=>({root:!!document.getElementById('sbl-root'),cover:document.documentElement.classList.contains('sbbk'),fonts:!!document.querySelector('link[href*="fonts.googleapis"]'),gone:!!(window.sbLanding&&window.sbLanding.gone)}));
const noScroll=pg=>ev(pg,()=>{const r=document.getElementById('sbl-root');const out=r?[...r.querySelectorAll('#sbl-skip,.straight,#sbl-hint,.cp')].filter(e=>{const a=e.getBoundingClientRect();return a.width&&(a.left<-0.5||a.right>innerWidth+0.5)}).map(e=>e.id||e.className):[];
  return {sideways:document.documentElement.scrollWidth-innerWidth,out}});
const errsOf=pg=>pg.errs.filter(e=>!/GPU stall due to ReadPixels/.test(e));
async function close(pg){try{await pg.ctx.close()}catch(e){}}

export const checks=[
/* the book shows on the web build, on desktop and on a phone: the scene, the latch, Skip, the "straight away" box and the tech line, nothing sideways */
{id:'s-book-shows',open:false,also:['p-book-shows'],timeout:150000,
 run:async(_,{b,add})=>{const R=[];
  for(const phone of [false,true]){const pg=await bookPage(b,{phone});const id=phone?'p-book-shows':'s-book-shows';
    try{await bookUp(pg);const s=await ev(pg,()=>{const q=s=>document.querySelector(s),vis=e=>{if(!e)return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'&&+getComputedStyle(e).opacity>.5};
        return {hic:window.sbLanding.hic,tech:q('#sbl-techLine').textContent,skip:vis(q('#sbl-skip')),box:vis(q('#sbl-straight')),boxLabel:q('.straight').textContent.trim(),latch:vis(q('#sbl-latchButton')),hint:q('#sbl-hint').textContent,
          scene:vis(q('#sbl-scene'))||vis(q('#sbl-cssBook')),over:(()=>{const e=document.elementFromPoint(innerWidth/2,innerHeight/2);return !!e&&!!e.closest('#sbl-root')})(),fontsAsked:performance.getEntriesByType('resource').some(r=>/fonts\.googleapis/.test(r.name))}});
      const ns=await noScroll(pg);const e=errsOf(pg);
      const ok=s.scene&&s.over&&s.skip&&s.box&&/Open StoreyBook straight away next time/.test(s.boxLabel)&&s.latch&&/Undo the latch/.test(s.hint)&&(s.hic?s.tech==='Drawn with HTML-in-Canvas':/simpler version/.test(s.tech))&&ns.sideways<=0&&!ns.out.length&&!e.length;
      add(R,id,`${phone?'phone':'desktop'}: the book shows over the app on the web build: the scene, the latch, Skip, "Open StoreyBook straight away next time", the tech line; nothing sideways; no console errors`,ok,{...s,...ns,errs:e.slice(0,3)})}
    catch(err){add(R,id,'the book shows',false,String(err).slice(0,300))}finally{await close(pg)}}
  return R}},
/* pulling the cover while it is latched strains the hasp and does not open the book */
{id:'s-book-strain',open:false,timeout:90000,
 run:async(_,{b})=>{const pg=await bookPage(b);try{await bookUp(pg);const l=await latch(pg);
    await pg.mouse.move(l.x-60,l.y+90);await pg.mouse.down();for(let i=1;i<=6;i++){await pg.mouse.move(l.x-60-i*25,l.y+90);await pg.waitForTimeout(60)}await pg.waitForTimeout(500);
    const s=await st(pg),hint=await ev(pg,()=>document.querySelector('#sbl-hint').textContent);await pg.mouse.up();await pg.waitForTimeout(400);const s2=await st(pg);
    return {pass:s.phase==='closed'&&s.strain>.3&&s.theta===0&&/Undo the latch first/.test(hint)&&s2.phase==='closed'&&s2.theta===0,detail:{s,hint,after:s2}}}finally{await close(pg)}}},
/* undo the latch, drag the cover left: it opens with weight, the camera ends with the page filling the screen, then the layer fades to the real app,
   which is there and usable, and the layer is gone from the page. Desktop and phone (touch) */
{id:'s-book-handover',open:false,also:['p-book-handover'],timeout:240000,
 run:async(_,{b,add})=>{const R=[];
  for(const phone of [false,true]){const pg=await bookPage(b,{phone});const id=phone?'p-book-handover':'s-book-handover';
    try{await bookUp(pg);const l=await undoLatch(pg,phone);const seen=await dragOpen(pg,phone,l);
      await pg.waitForFunction(()=>window.sbLanding.state.phase!=='unlatched',null,{timeout:30000});const mid=await st(pg);
      await gone(pg);await appUp(pg);await pg.waitForTimeout(300);const end=await ev(pg,()=>({hand:window.sbLanding.state.hand,phase:window.sbLanding.state.phase}));
      const g=await layerGone(pg),u=await appUsable(pg),ns=await ev(pg,()=>document.documentElement.scrollWidth-innerWidth),e=errsOf(pg);
      const grew=seen.some(t=>t>10)&&seen.some(t=>t>100);
      add(R,id,`${phone?'phone (touch)':'desktop'}: undo the latch, drag left: the book opens, the page fills the screen, the layer fades to the real app (top bar usable) and is removed`,
        grew&&end.hand===1&&end.phase==='filled'&&!g.root&&!g.cover&&!g.fonts&&g.gone&&u.ok&&ns<=0&&!e.length,{dragged:seen.slice(-4),mid,end,layer:g,app:u,sideways:ns,errs:e.slice(0,3)})}
    catch(err){add(R,id,'the hand-over',false,String(err).slice(0,300))}finally{await close(pg)}}
  return R}},
/* Skip goes straight to the app; so does Escape */
{id:'s-book-skip',open:false,also:['s-book-escape'],timeout:150000,
 run:async(_,{b,add})=>{const R=[];
  for(const how of ['skip','escape']){const pg=await bookPage(b);const id=how==='skip'?'s-book-skip':'s-book-escape';
    try{await bookUp(pg);const t0=Date.now();if(how==='skip')await pg.click('#sbl-skip');else await pg.keyboard.press('Escape');await gone(pg,10000);const ms=Date.now()-t0;await appUp(pg);
      const g=await layerGone(pg),u=await appUsable(pg),e=errsOf(pg);
      add(R,id,how==='skip'?'"Skip" goes straight to the real app and removes the book':'Escape goes straight to the real app and removes the book',!g.root&&!g.cover&&u.ok&&ms<15000&&!e.length,{ms,layer:g,app:u,errs:e.slice(0,3)})}
    catch(err){add(R,id,how,false,String(err).slice(0,300))}finally{await close(pg)}}
  return R}},
/* keyboard: Enter on the latch undoes it, Left opens, Right closes again */
{id:'s-book-keys',open:false,timeout:120000,
 run:async(_,{b})=>{const pg=await bookPage(b);try{await bookUp(pg);await pg.focus('#sbl-latchButton');await pg.keyboard.press('Enter');
    await pg.waitForFunction(()=>window.sbLanding.state.phase==='unlatched',null,{timeout:10000});
    await pg.keyboard.press('ArrowLeft');await pg.waitForFunction(()=>window.sbLanding.state.theta*57.3>40,null,{timeout:15000});await pg.keyboard.press('ArrowRight');
    await pg.waitForFunction(()=>window.sbLanding.state.theta*57.3<2&&window.sbLanding.state.phase==='unlatched',null,{timeout:15000});const back=await st(pg);
    await pg.keyboard.press('ArrowLeft');await gone(pg);await appUp(pg);const g=await layerGone(pg),e=errsOf(pg);
    return {pass:back.phase==='unlatched'&&!g.root&&!e.length,detail:{back,layer:g,errs:e.slice(0,3)}}}finally{await close(pg)}}},
/* "Open StoreyBook straight away next time" is remembered: the next visit shows no book and loads nothing of it; the Settings switch
   "Show the book when StoreyBook opens" is off, and turning it on brings the book back */
{id:'s-book-straight-away',open:false,also:['s-book-setting'],timeout:150000,
 run:async(_,{b,add})=>{const R=[];const pg=await bookPage(b);
  try{await bookUp(pg);await pg.click('.straight');const flag=await ev(pg,()=>localStorage.getItem('storeybook.openStraightAway'));await pg.click('#sbl-skip');await gone(pg,10000);
    pg.reqs.length=0;await pg.reload({waitUntil:'load'});await appUp(pg);await pg.waitForTimeout(800);
    const g=await layerGone(pg),asked=pg.reqs.filter(u=>/landing\.|fonts\.googleapis/.test(u));
    add(R,'s-book-straight-away','"Open StoreyBook straight away next time" is remembered: the next load shows no book and fetches none of it',flag==='1'&&!g.root&&!g.cover&&!asked.length,{flag,layer:g,asked});
    await pg.click('#b-set');await pg.waitForSelector('#pop-set:not([hidden])');const before=await ev(pg,()=>{const c=document.querySelector('#s-book');return c?{checked:c.checked,label:c.closest('.set').textContent.trim()}:null});
    await pg.click('#pop-set .set:has(#s-book) .sw');const after=await ev(pg,()=>({checked:document.querySelector('#s-book').checked,flag:localStorage.getItem('storeybook.openStraightAway')}));
    await pg.reload({waitUntil:'load'});let back=false;try{await bookUp(pg);back=true}catch(e){}const e=errsOf(pg);
    add(R,'s-book-setting','Settings: "Show the book when StoreyBook opens" is off after "straight away", and turning it on brings the book back on the next load',!!before&&before.checked===false&&/Show the book when StoreyBook opens/.test(before.label)&&after.checked&&after.flag===null&&back&&!e.length,{before,after,back,errs:e.slice(0,3)})}
  catch(err){add(R,'s-book-straight-away','straight away',false,String(err).slice(0,300))}finally{await close(pg)}return R}},
/* under the test browser without the test key there is no book, and none of it (script or fonts) is fetched: a skipped book costs nothing */
{id:'s-book-skipped-free',open:false,timeout:60000,
 run:async(_,{b})=>{const pg=await bookPage(b,{force:false});try{await appUp(pg);await pg.waitForTimeout(800);const g=await layerGone(pg),asked=pg.reqs.filter(u=>/landing\.|fonts\.googleapis/.test(u)),e=errsOf(pg);
    return {pass:!g.root&&!g.cover&&!asked.length&&!e.length,detail:{layer:g,asked,errs:e.slice(0,3)}}}finally{await close(pg)}}},
/* reduced motion: undo the latch, then an "Open" button, then a plain cross-fade to the app (no drag, no camera move) */
{id:'s-book-reduced',open:false,timeout:120000,
 run:async(_,{b})=>{const pg=await bookPage(b,{reduced:true});try{await bookUp(pg);await undoLatch(pg,false);
    const btn=await ev(pg,()=>{const e=document.querySelector('#sbl-openButton');return !!e&&!e.hidden&&e.getBoundingClientRect().width>0});
    await pg.click('#sbl-openButton');const s=await st(pg);await gone(pg,10000);await appUp(pg);const end=await ev(pg,()=>window.sbLanding.state.hand),g=await layerGone(pg),e=errsOf(pg);
    return {pass:btn&&s.phase==='fading'&&s.theta===0&&end===0&&!g.root&&!e.length,detail:{btn,s,hand:end,layer:g,errs:e.slice(0,3)}}}finally{await close(pg)}}},
/* without HTML-in-Canvas the CSS book shows (with its own tech line), opens, and hands over to the app */
{id:'s-book-fallback',open:false,timeout:150000,
 run:async(_,{b})=>{const pg=await bookPage(b,{fallback:true});try{await bookUp(pg);
    const s0=await ev(pg,()=>({hic:window.sbLanding.hic,css:!document.querySelector('#sbl-cssBook').hidden,canvas:getComputedStyle(document.querySelector('#sbl-scene')).display,tech:document.querySelector('#sbl-techLine').textContent}));
    const l=await undoLatch(pg,false);const seen=await dragOpen(pg,false,l);await gone(pg);await appUp(pg);const g=await layerGone(pg),u=await appUsable(pg),e=errsOf(pg);
    return {pass:s0.hic===false&&s0.css&&s0.canvas==='none'&&/simpler version/.test(s0.tech)&&seen.some(t=>t>100)&&!g.root&&u.ok&&!e.length,detail:{s0,dragged:seen.slice(-3),layer:g,app:u,errs:e.slice(0,3)}}}finally{await close(pg)}}},
];
