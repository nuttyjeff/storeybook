/* smoke checks: the book landing page (web build only; owner's decisions, 12 Dec 2026). Each check opens its own pages (open:false) on the web build,
   deploy/, served over http by a small server here. The loader skips the book when the browser is driven by a test (navigator.webdriver), so every
   other check is unaffected; these checks set the test-only key storeybook.forceBook = "1" before the page loads to see it (KIT.md).
   The book's fonts come from the web build itself (deploy/fonts/, owner's decision, 12 Dec 2026); any request to Google Fonts is answered with
   nothing and recorded, and s-book-no-google fails if there is one.
   Three ways of drawing the book are covered: HTML-in-Canvas (this Chromium has it), the painted textures used by Safari and every iPhone browser
   (forced here with the test-only window.__SB_FORCE_RASTER; in Safari's engine, SB_ENGINE=webkit, the book takes that way by itself), and the
   CSS book for a browser without WebGL 2 (window.__SB_FORCE_FALLBACK) */
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';
import {ROOT,appSource} from '../../lib.mjs';
import {ev,devices,ENGINE,touch} from './_lib.mjs';
let SRV=null;
function serve(){if(SRV)return SRV;SRV=new Promise((res,rej)=>{const dir=path.join(ROOT,'deploy');
  const T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.woff2':'font/woff2','.json':'application/json','.css':'text/css','.png':'image/png','.webp':'image/webp','.webmanifest':'application/manifest+json','.txt':'text/plain'};
  const s=http.createServer((q,r)=>{let u=decodeURIComponent(new URL(q.url,'http://x').pathname);if(u.endsWith('/'))u+='index.html';const f=path.join(dir,path.normalize(u));
    if(!f.startsWith(dir)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.statusCode=404;r.end();return}r.setHeader('Content-Type',T[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)});
  s.on('connection',c=>c.unref());s.on('error',rej);s.listen(0,'127.0.0.1',()=>{s.unref();res('http://127.0.0.1:'+s.address().port+'/')})});return SRV}
/* a page on the web build: force shows the book under the test browser; reduced asks for reduced motion; fallback gives the CSS book;
   raster gives the painted textures (as in Safari); device names another Playwright device (phone is the iPhone 13) */
/* profile (14 Dec 2026): the book's device profile; the checks of the 3D book ask for 'high' (else the test machine's software renderer would get the
   still picture and the CSS book); null lets the book choose; extra: more set-up run in the page first (a function's source) */
async function bookPage(b,{phone=false,force=true,reduced=false,fallback=false,raster=false,device=null,tier='low',fake=0,profile='high',renderer=null,gfx=null}={}){
  if(!fs.existsSync(path.join(ROOT,'deploy','index.html')))throw new Error('deploy/ is missing: run node build.js --web --nozip (the build layer does)');
  /* SB_BOOK_RASTER=1: every book page uses the painted textures, as on GitHub's Chrome for Testing (no HTML-in-Canvas) */
  if(process.env.SB_BOOK_RASTER&&!fallback)raster=true;
  const base=await serve();const o=device?{...devices[device]}:phone?{...devices['iPhone 13']}:{viewport:{width:1400,height:900}};if(reduced)o.reducedMotion='reduce';
  const ctx=await b.newContext(o);await ctx.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.fulfill({status:200,contentType:'text/css',body:''}));
  const pg=await ctx.newPage();pg.ctx=ctx;pg.errs=[];pg.reqs=[];pg.on('pageerror',e=>pg.errs.push('PE:'+e.message));pg.on('console',m=>{if(m.type()==='error'&&!/oauth-protected-resource$/.test(m.location().url))pg.errs.push(m.text())});pg.on('request',r=>pg.reqs.push(r.url()));
  await pg.addInitScript(([f,fb,ra,ti,fk,pr,rn,gx])=>{try{if(f)localStorage.setItem('storeybook.forceBook','1');if(gx)localStorage.setItem('storeybook.bookGraphics',gx)}catch(e){}if(fb)window.__SB_FORCE_FALLBACK=true;if(ra)window.__SB_FORCE_RASTER=true;if(ti)window.__SB_TIER=ti;if(fk)window.__SB_FAKE_MS=fk;if(pr)window.__SB_PROFILE=pr;if(rn)window.__SB_FAKE_RENDERER=rn},[force,fallback,raster,tier,fake,profile,renderer,gfx]);
  await pg.goto(base,{waitUntil:'load'});pg.base=base;return pg}
/* the book is up: faded in and, where it gets there within 30 s, at rest (no frames being drawn), so a first click is not queued behind frames on a
   slow software renderer (GitHub, 15 Dec 2026: clicks right after the fade waited past 30 s) */
const bookUp=async pg=>{await pg.waitForFunction(()=>window.sbLanding&&window.sbLanding.state&&window.sbLanding.state.fade>=1&&document.getElementById('sbl-root'),null,{timeout:60000});
  try{await pg.waitForFunction(()=>!window.sbLanding.resting||window.sbLanding.resting()||window.sbLanding.gone,null,{timeout:30000,polling:250})}catch(e){}};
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
/* (owner, 13 Dec 2026) the app starts only when the open book's page is clicked or tapped: wait for the book to rest open, then press the page */
async function pressPage(pg,phone){await pg.waitForFunction(()=>window.sbLanding.state.phase==='open',null,{timeout:30000});const r=await ev(pg,()=>window.sbLanding.pageRect());
  const x=(r.left+r.right)/2,y=(r.top+r.bottom)/2;if(phone&&ENGINE==='chromium'){await pg.touchscreen.tap(x,y)}else{await pg.mouse.click(x,y)}}
const layerGone=pg=>ev(pg,()=>({root:!!document.getElementById('sbl-root'),cover:document.documentElement.classList.contains('sbbk'),fonts:!!document.querySelector('#sbl-fonts,link[href*="fonts.googleapis"]'),gone:!!(window.sbLanding&&window.sbLanding.gone)}));
const GOOGLE=/fonts\.(googleapis|gstatic)\.com/;
/* the tech line for each way of drawing: HTML-in-Canvas named only where it is used, nothing for the painted textures, "simpler version" for the CSS book */
const techOk=s=>s.mode==='hic'?s.tech==='Drawn with HTML-in-Canvas':s.mode==='raster'?s.tech===''&&!/does not have/i.test(s.tech):/simpler version/.test(s.tech)&&!/does not have/i.test(s.tech);
const noScroll=pg=>ev(pg,()=>{const r=document.getElementById('sbl-root');const out=r?[...r.querySelectorAll('#sbl-skip,.straight,#sbl-hint,.cp')].filter(e=>{const a=e.getBoundingClientRect();return a.width&&(a.left<-0.5||a.right>innerWidth+0.5)}).map(e=>e.id||e.className):[];
  return {sideways:document.documentElement.scrollWidth-innerWidth,out}});
/* the WebGL scene is really drawing (not the CSS book it falls back to when the scene cannot start, e.g. a shader that does not compile):
   the way of drawing is 'hic' or 'raster', and the middle of the cover reads back from the scene as lit cognac leather (red well above blue; owner, 13 Dec 2026) */
async function scene3d(pg){const mode=await ev(pg,()=>window.sbLanding.mode);if(mode!=='hic'&&mode!=='raster')return {ok:false,mode,err:await ev(pg,()=>window.sbLanding.initError||null)};
  const r=await ev(pg,()=>window.sbLanding.bookRect());const x=(r.left+r.right)/2-(r.right-r.left)*.08,y=(r.top+r.bottom)/2;
  await ev(pg,([x,y])=>window.sbLanding.probe(x,y),[x,y]);let px=null;try{await pg.waitForFunction(()=>window.sbLanding.probed,null,{timeout:15000});px=await ev(pg,()=>window.sbLanding.probed)}catch(e){}
  /* and the rug's two images have arrived and are in use */
  let rug=await ev(pg,()=>window.sbLanding.rug);if(rug==='loading'){try{await pg.waitForFunction(()=>window.sbLanding.rug!=='loading',null,{timeout:20000})}catch(e){}rug=await ev(pg,()=>window.sbLanding.rug)}
  return {ok:!!px&&px[0]>40&&px[0]>px[2]+15&&rug==='loaded',mode,rug,cover:px,at:[Math.round(x),Math.round(y)]}}
/* nor the browser's line about the AI Connector's address, which this folder is served without */const errsOf=pg=>pg.errs.filter(e=>!/GPU stall due to ReadPixels/.test(e));
async function close(pg){try{await pg.ctx.close()}catch(e){}}

/* the table lamp (owner, 13 Dec 2026): its switch's button, what is on top at its middle, and the scene's brightness on the cover (WebGL) */
const lampBtn=pg=>ev(pg,()=>{const bt=document.querySelector('#sbl-lampButton'),r=bt.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,top=document.elementFromPoint(x,y);
  return {x,y,w:r.width,label:bt.getAttribute('aria-label'),pressed:bt.getAttribute('aria-pressed'),onTop:top===bt,inView:x>0&&y>0&&x<innerWidth&&y<innerHeight,on:window.sbLanding.lamp().on,level:window.sbLanding.lamp().level}});
/* ptrRest: the small light that follows the pointer has reached it (the finger lifted: the middle again), however slowly the frames come */
const ptrRest=pg=>pg.waitForFunction(()=>{const s=window.sbLanding.state;return Math.hypot(s.sx-s.px,s.sy-s.py)<.01},null,{timeout:60000});
async function coverLight(pg){await ptrRest(pg);const r=await ev(pg,()=>window.sbLanding.bookRect());const x=(r.left+r.right)/2-(r.right-r.left)*.08,y=(r.top+r.bottom)/2;
  await ev(pg,()=>{window.sbLanding.probed=null});await ev(pg,([x,y])=>window.sbLanding.probe(x,y),[x,y]);await pg.waitForFunction(()=>window.sbLanding.probed,null,{timeout:90000});
  const px=await ev(pg,()=>window.sbLanding.probed);return px[0]+px[1]+px[2]}
const lampSettled=(pg,on)=>pg.waitForFunction(o=>{const l=window.sbLanding.lamp();return l.on===o&&l.level===o},on,{timeout:60000});
/* the view has come to rest where it was sent (orbit, pan and zoom), however slowly the frames come */
const viewRest=pg=>pg.waitForFunction(()=>{const v=window.sbLanding.view(),t=v.target,z=window.sbLanding.zoom();return Math.abs(v.yaw-t.yaw)+Math.abs(v.el-t.el)+Math.abs(v.x-t.x)+Math.abs(v.z-t.z)<2e-4&&Math.abs(z.z-z.target)<2e-4},null,{timeout:60000});
export const checks=[
/* the table lamp (owner, 13 Dec 2026): a click or tap on its knob turns it off (the button's label and state follow, the scene's light on the
   cover falls to under half) and on again (back to where it was); on a desktop Enter and Space on the focused switch do the same; and with the
   lamp there, the bolt still undoes and the cover still drags open. WebGL drawn with HTML-in-Canvas or painted, desktop and phone */
{id:'s-book-lamp',solo:true,open:false,also:['p-book-lamp','s-book-lamp-raster'],timeout:720000,
 run:async(_,{b,add})=>{const R=[];
  for(const [id,phone,raster] of [['s-book-lamp',false,false],['p-book-lamp',true,false],['s-book-lamp-raster',false,true]]){const pg=await bookPage(b,{phone,raster});
    try{await bookUp(pg);const res={};const P=await pointer(pg,phone);
      res.on0=await coverLight(pg);const k0=await lampBtn(pg);res.button=k0;
      await P.tap(k0.x,k0.y);await lampSettled(pg,0);await pg.waitForTimeout(150);res.off=await coverLight(pg);const k1=await lampBtn(pg);res.offLabel=k1.label;res.offPressed=k1.pressed;
      await P.tap(k1.x,k1.y);await lampSettled(pg,1);await pg.waitForTimeout(150);res.on1=await coverLight(pg);res.pointer=await ev(pg,()=>{const s=window.sbLanding.state;return[+s.px.toFixed(2),+s.py.toFixed(2)]});res.onLabel=(await lampBtn(pg)).label;
      let keys=true;
      if(!phone){await pg.focus('#sbl-lampButton');await pg.keyboard.press('Enter');await lampSettled(pg,0);await pg.keyboard.press(' ');await lampSettled(pg,1);
        await pg.keyboard.press(' ');await lampSettled(pg,0);await pg.keyboard.press('Enter');await lampSettled(pg,1);keys=(await st(pg)).phase==='closed';}
      res.keys=keys;
      const l=await undoLatch(pg,phone);const seen=await dragOpen(pg,phone,l);res.dragged=seen.slice(-3);const e=errsOf(pg);
      add(R,id,`${phone?'phone: a tap':'desktop'+(raster?' (painted textures)':'')+': a click, Enter and Space,'} on the lamp's knob turns it off and on, the light on the book falls and returns; the bolt and the cover drag still work with the lamp there`,
        k0.inView&&k0.onTop&&k0.label==='Turn the lamp off'&&k1.label==='Turn the lamp on'&&k1.pressed==='false'&&res.onLabel==='Turn the lamp off'&&res.off<res.on0*.5&&res.on1>res.on0*.8&&(!phone||Math.hypot(...res.pointer)<.02)&&keys&&seen.some(t=>t>100)&&!e.length,
        {...res,errs:e.slice(0,3)})}
    catch(err){add(R,id,'the table lamp',false,String(err).slice(0,300))}finally{await close(pg)}}
  return R}},
/* turning and moving the view (owner, 13 Dec 2026), SketchUp's mouse: a middle-button drag orbits round the book, held within about 35 degrees
   one way and 20 the other (towards the lamp) and 30 to 80 degrees up; Shift and the middle button pans, within 0.4 of the book's width; the right button also orbits; a double
   click on the table or rug puts the view back; and after orbiting, the bolt still undoes and a left drag still opens the cover */
{id:'s-book-orbit',solo:true,open:false,timeout:480000,
 run:async(_,{b,add})=>{const R=[];const pg=await bookPage(b,{});
  const V=()=>ev(pg,()=>{const v=window.sbLanding.camView;return {yaw:+(v.yaw*57.3).toFixed(1),el:+(v.el*57.3).toFixed(1),x:+v.x.toFixed(3),z:+v.z.toFixed(3)}});
  const settle=async()=>{await viewRest(pg);await pg.waitForTimeout(300)};
  async function mdrag(btn,dx,dy,shift){await pg.mouse.move(120,600);if(shift)await pg.keyboard.down('Shift');await pg.mouse.down({button:btn});
    for(let i=1;i<=12;i++){await pg.mouse.move(120+dx*i/12,600+dy*i/12);await pg.waitForTimeout(25)}await pg.mouse.up({button:btn});if(shift)await pg.keyboard.up('Shift');await settle();}
  try{await bookUp(pg);const res={};res.v0=await V();
    await mdrag('middle',300,0);res.mid=await V();
    await mdrag('middle',3000,0);res.yawMax=await V();await mdrag('middle',-6000,0);res.yawMin=await V();
    await mdrag('middle',0,-2000);res.elMin=await V();await mdrag('middle',0,4000);res.elMax=await V();
    await pg.mouse.dblclick(120,600);await settle();res.reset=await V();
    await mdrag('middle',250,180,true);res.pan=await V();await mdrag('middle',4000,4000,true);res.panMax=await V();
    await pg.mouse.dblclick(120,600);await settle();
    await mdrag('right',-250,60);res.right=await V();const menu=await ev(pg,()=>{const e=new MouseEvent('contextmenu',{bubbles:true,cancelable:true});return !document.querySelector('#sbl-scene').dispatchEvent(e)});res.menuBlocked=menu;
    const l=await undoLatch(pg,false);const seen=await dragOpen(pg,false,l);res.dragged=seen.slice(-3);const e=errsOf(pg);
    const ok=Math.abs(res.mid.yaw-res.v0.yaw)>8&&Math.max(res.yawMax.yaw,res.yawMin.yaw)<=35.5&&Math.max(res.yawMax.yaw,res.yawMin.yaw)>28&&Math.min(res.yawMax.yaw,res.yawMin.yaw)>=-20.5&&Math.min(res.yawMax.yaw,res.yawMin.yaw)<-15&&res.elMin.el>=29.5&&res.elMin.el<36&&res.elMax.el<=80.5&&res.elMax.el>72&&
      Math.abs(res.reset.yaw)<1&&Math.abs(res.reset.el-res.v0.el)<1&&(Math.abs(res.pan.x)+Math.abs(res.pan.z))>.05&&Math.abs(res.pan.yaw)<1&&Math.abs(res.panMax.x)<=.601&&Math.abs(res.panMax.z)<=.601&&
      Math.abs(res.right.yaw)>5&&menu&&seen.some(t=>t>100)&&!e.length;
    add(R,'s-book-orbit','desktop: the middle button orbits round the book within its limits, Shift and the middle button pans, the right button orbits (no menu), a double click on the table puts the view back, and the cover still opens by a left drag after orbiting',ok,{...res,errs:e.slice(0,3)})}
  catch(err){add(R,'s-book-orbit','orbit and pan',false,String(err).slice(0,300))}finally{await close(pg)}
  return R}},
/* on a phone: two fingers moved together orbit the view (a pinch still zooms) */
{id:'p-book-orbit-touch',solo:true,open:false,timeout:240000,
 run:async(_,{b,add})=>{const R=[];const pg=await bookPage(b,{phone:true});
  try{await bookUp(pg);const v0=await ev(pg,()=>window.sbLanding.camView.yaw*57.3);/* the fingers: Chrome's own touch input, or in Safari's engine the events a phone sends (lib.mjs touch) */const {T}=await touch(pg);
    const P=(dx,dy)=>[[60+dx,640+dy,0],[140+dx,650+dy,1]];
    await T('touchStart',P(0,0));for(let i=1;i<=12;i++){await T('touchMove',P(i*12,i*2));await pg.waitForTimeout(30)}await T('touchEnd',[]);await pg.waitForTimeout(300);await viewRest(pg);
    const v1=await ev(pg,()=>({yaw:window.sbLanding.camView.yaw*57.3,z:window.sbLanding.zoom().target}));const e=errsOf(pg);
    add(R,'p-book-orbit-touch','phone: two fingers moved together orbit the view round the book (a pinch still zooms: the zoom barely moves here)',Math.abs(v1.yaw-v0)>5&&Math.abs(v1.z-1)<.1&&!e.length,{v0,v1,errs:e.slice(0,3)})}
  catch(err){add(R,'p-book-orbit-touch','two-finger orbit',false,String(err).slice(0,300))}finally{await close(pg)}
  return R}},
/* zoom is a dolly (owner's report, 13 Dec 2026: "zooming in and out seems to rotate the camera slightly"): wheel steps in and out leave the
   camera's direction unchanged (within 0.1 degree) and the point of the table under the pointer under it (within a few millimetres) */
{id:'s-book-zoom-dolly',solo:true,open:false,timeout:300000,
 run:async(_,{b,add})=>{const R=[];const pg=await bookPage(b);
  const f=()=>ev(pg,()=>window.sbLanding.camView.f),ang=(a,c)=>Math.acos(Math.min(1,a[0]*c[0]+a[1]*c[1]+a[2]*c[2]))*57.2958;
  try{await bookUp(pg);const r=await ev(pg,()=>window.sbLanding.bookRect());const x=Math.round(r.left+(r.right-r.left)*.3),y=Math.round(r.top+(r.bottom-r.top)*.6);
    await pg.mouse.move(x,y);await pg.waitForTimeout(3000);const f0=await f(),g0=await ev(pg,([x,y])=>window.sbLanding.groundAt(x,y),[x,y]);const out=[];
    for(const dy of [-120,-120,-120,240,240,120,-120]){await pg.mouse.wheel(0,dy);await pg.waitForTimeout(200);await viewRest(pg);await pg.waitForTimeout(300);const f1=await f(),g1=await ev(pg,([x,y])=>window.sbLanding.groundAt(x,y),[x,y]);
      out.push({z:+(await ev(pg,()=>window.sbLanding.zoom().z)).toFixed(3),turn:+ang(f0,f1).toFixed(3),slip:+Math.hypot(g1.x-g0.x,g1.z-g0.z).toFixed(4)});}
    const e=errsOf(pg);
    add(R,'s-book-zoom-dolly','the scroll wheel zooms in and out without turning the view (within 0.1 degree), the point under the pointer staying under it',out.every(o=>o.turn<.1&&o.slip<.012)&&out.some(o=>o.z>1.15)&&out.some(o=>o.z<.95)&&!e.length,{at:[x,y],steps:out,errs:e.slice(0,3)})}
  catch(err){add(R,'s-book-zoom-dolly','zoom as a dolly',false,String(err).slice(0,300))}finally{await close(pg)}
  return R}},
/* smooth orbit (owner, 13 Dec 2026: "a little jerky"): during a steady middle-button drag every drawn frame turns the view (no frame stands
   still between moving ones) and none turns it by more than three times the median rate (the angle per second, so slow frames do not count) */
{id:'s-book-orbit-smooth',solo:true,open:false,timeout:240000,
 run:async(_,{b,add})=>{const R=[];const pg=await bookPage(b);
  try{await bookUp(pg);await pg.mouse.move(120,600);await pg.waitForTimeout(2500);await ev(pg,()=>{window.sbLanding.camLog=[]});
    await pg.mouse.down({button:'middle'});for(let i=1;i<=40;i++){await pg.mouse.move(120+i*5,600);await pg.waitForTimeout(16)}await pg.mouse.up({button:'middle'});await viewRest(pg);
    const log=await ev(pg,()=>{const l=window.sbLanding.camLog;window.sbLanding.camLog=null;return l});
    const d=[];for(let i=1;i<log.length;i++){const dt=log[i][0]-log[i-1][0];if(dt>0)d.push({a:Math.abs(log[i][1]-log[i-1][1]),r:Math.abs(log[i][1]-log[i-1][1])/dt});}
    const mv=d.map((x,i)=>x.a>1e-6?i:-1).filter(i=>i>=0),first=mv[0],last=mv[mv.length-1],mid=d.slice(first,last+1);
    const still=mid.filter(x=>x.a<=1e-6).length,rates=mid.map(x=>x.r).sort((p,q)=>p-q),med=rates[Math.floor(rates.length/2)]||0,max=rates[rates.length-1]||0,e=errsOf(pg);
    add(R,'s-book-orbit-smooth','a steady orbit drag turns the view a little every drawn frame, with no frame left standing and no jump of more than 3x the median',mid.length>8&&still===0&&max<=3*med&&!e.length,{frames:mid.length,still,median:+(med*57.3).toFixed(2),max:+(max*57.3).toFixed(2),errs:e.slice(0,3)})}
  catch(err){add(R,'s-book-orbit-smooth','smooth orbit',false,String(err).slice(0,300))}finally{await close(pg)}
  return R}},
/* faster start (owner, 14 Dec 2026): the still picture shows first, before the 3D scene is whole, and goes once it is */
{id:'s-book-poster',solo:true,open:false,timeout:180000,
 run:async(_,{b,add})=>{const R=[];const pg=await bookPage(b,{});
  try{await pg.waitForFunction(()=>window.sbLanding&&window.sbLanding.marks&&window.sbLanding.marks.poster,null,{timeout:30000});
    const early=await ev(pg,()=>{const p=document.getElementById('sbl-poster'),r=p&&p.getBoundingClientRect();return {src:p&&p.currentSrc,shown:!!p&&!p.hidden&&+getComputedStyle(p).opacity>.9&&r.width>200&&p.naturalWidth>0,scene:!!window.sbLanding.marks.scene}});
    await bookUp(pg);await pg.waitForTimeout(900);const m=await ev(pg,()=>window.sbLanding.marks),gone=await ev(pg,()=>!document.getElementById('sbl-poster'));const e=errsOf(pg);
    add(R,'s-book-poster','the still picture of the shut book shows at once, before the 3D scene is whole, and goes when it is',early.shown&&/poster-wide/.test(early.src)&&m.poster<m.scene&&gone&&!e.length,{early,marks:m,gone,errs:e.slice(0,3)})}
  catch(err){add(R,'s-book-poster','poster',false,String(err).slice(0,300))}finally{await close(pg)}
  return R}},
/* the device profile from the renderer's name (faked): a software renderer gets no book at all (owner, 15 Dec 2026), an integrated chip "medium" */
{id:'s-book-profile',solo:true,open:false,also:['s-book-profile-medium'],timeout:180000,
 run:async(_,{b,add})=>{const R=[];
  for(const [id,rn,want,mode] of [['s-book-profile','Google SwiftShader','lite',/^css$/],['s-book-profile-medium','ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11)','medium',/^(hic|raster)$/]]){const pg=await bookPage(b,{profile:null,renderer:rn,tier:null});
    try{if(want==='lite'){/* owner, 15 Dec 2026: no real graphics, no book: it goes at once and the app opens */
        /* the app has just started on a software renderer: let it settle (an idle moment) before pressing Settings */
        await gone(pg,30000);await appUp(pg);/* Safari has no requestIdleCallback: there, half a second after two frames */await ev(pg,()=>new Promise(r=>window.requestIdleCallback?requestIdleCallback(()=>r(1),{timeout:20000}):requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(()=>r(1),500)))));const s=await ev(pg,()=>({p:window.sbLanding.profile(),gone:!!window.sbLanding.gone})),g=await layerGone(pg),u=await appUsable(pg),e=errsOf(pg);
        add(R,id,'a software renderer ("Google SwiftShader") gets no book: straight to the app',s.p.p==='lite'&&s.gone&&!g.root&&u.ok&&!e.length,{...s,layer:g,app:u,errs:e.slice(0,3)});continue}
      await bookUp(pg);const s=await ev(pg,()=>({p:window.sbLanding.profile(),mode:window.sbLanding.mode,tier:window.sbLanding.perf&&window.sbLanding.perf.tier}));const e=errsOf(pg);
      add(R,id,`a renderer named "${rn}" gets the ${want} profile`,s.p.p===want&&s.p.why==='measured'&&mode.test(s.mode)&&(want!=='medium'||s.tier==='low')&&!e.length,{...s,errs:e.slice(0,3)})}
    catch(err){add(R,id,'profile',false,String(err).slice(0,300))}finally{await close(pg)}}
  return R}},
/* the lite profile (Settings: Book graphics, Low): no WebGL is used; the bolt undoes, the CSS book opens and hands over to the app */
{id:'s-book-lite',solo:true,open:false,timeout:240000,
 run:async(_,{b,add})=>{const R=[];const pg=await bookPage(b,{profile:null,gfx:'low',tier:null});
  try{await bookUp(pg);const s0=await ev(pg,()=>({p:window.sbLanding.profile(),mode:window.sbLanding.mode,canvas:getComputedStyle(document.querySelector('#sbl-scene')).display}));
    const l=await undoLatch(pg,false);const seen=await dragOpen(pg,false,l);await pressPage(pg,false);await gone(pg);await appUp(pg);const e=errsOf(pg);
    add(R,'s-book-lite','Book graphics Low: no WebGL, the still picture and the CSS book; it opens and hands over to the real app',s0.p.p==='lite'&&s0.p.why==='setting'&&s0.mode==='css'&&s0.canvas==='none'&&seen.some(t=>t>100)&&!e.length,{...s0,dragged:seen.slice(-3),errs:e.slice(0,3)})}
  catch(err){add(R,'s-book-lite','lite',false,String(err).slice(0,300))}finally{await close(pg)}
  return R}},
/* the setting forces a profile; with Auto, the profile measured on the first visit is used at once on the next */
{id:'s-book-gfx-setting',solo:true,open:false,also:['s-book-gfx-remembered'],timeout:240000,
 run:async(_,{b,add})=>{const R=[];
  {const pg=await bookPage(b,{profile:null,gfx:'medium',tier:null});
   try{await bookUp(pg);const p=await ev(pg,()=>window.sbLanding.profile());const e=errsOf(pg);add(R,'s-book-gfx-setting','Book graphics Medium is used as chosen',p.p==='medium'&&p.why==='setting'&&!e.length,{p,errs:e.slice(0,3)})}
   catch(err){add(R,'s-book-gfx-setting','setting',false,String(err).slice(0,300))}finally{await close(pg)}}
  {const pg=await bookPage(b,{profile:null,tier:null});
   /* the test machine has no real graphics, so Auto gives no book and remembers nothing (15 Dec 2026); a profile measured on an earlier visit is used at once */
   /* Safari's engine names every graphics chip "Apple GPU", as Safari does, and its test draw is quick here: there the first visit measures a real
      profile (medium on this machine), which must be remembered as measured. In Chrome the software renderer is named and gives lite, never remembered */
   try{await pg.waitForFunction(()=>window.sbLanding&&(window.sbLanding.gone||window.sbLanding.state&&window.sbLanding.state.fade>=1),null,{timeout:30000});const p0=await ev(pg,()=>window.sbLanding.profile());
     if(p0.p==='lite')await gone(pg,30000);const p1=await ev(pg,()=>{const v=localStorage.getItem('storeybook.bookProfile');localStorage.setItem('storeybook.bookProfile',JSON.stringify({v:1,p:'medium'}));return v});
     const first=p0.why==='measured'&&(p0.p==='lite'?p1===null:ENGINE!=='chromium'&&p1===JSON.stringify({v:1,p:p0.p}));
     await pg.reload({waitUntil:'load'});await bookUp(pg);const p2=await ev(pg,()=>window.sbLanding.profile());const e=errsOf(pg);
     add(R,'s-book-gfx-remembered','Auto: no real graphics is not remembered (a profile measured as real graphics is); a profile measured on an earlier visit is used at once on the next',first&&p2.why==='remembered'&&p2.p==='medium'&&!e.length,{first:p0,stored:p1,p2,errs:e.slice(0,3)})}
   catch(err){add(R,'s-book-gfx-remembered','remembered',false,String(err).slice(0,300))}finally{await close(pg)}}
  return R}},
/* the table lamp in the simpler (CSS) version: its knob's switch turns the room dark and back */
{id:'s-book-lamp-css',solo:true,open:false,timeout:240000,
 run:async(_,{b,add})=>{const R=[];const pg=await bookPage(b,{fallback:true});
  try{await bookUp(pg);const k0=await lampBtn(pg);await pg.mouse.click(k0.x,k0.y);await lampSettled(pg,0);await pg.waitForTimeout(400);
    const dark=await ev(pg,()=>({cls:document.querySelector('#sbl-cssBook').classList.contains('lamp-off'),veil:+getComputedStyle(document.querySelector('#sbl-cssBook'),'::after').opacity}));
    await pg.focus('#sbl-lampButton');await pg.keyboard.press('Enter');await lampSettled(pg,1);await pg.waitForTimeout(400);
    const lit=await ev(pg,()=>({cls:document.querySelector('#sbl-cssBook').classList.contains('lamp-off'),veil:+getComputedStyle(document.querySelector('#sbl-cssBook'),'::after').opacity}));const e=errsOf(pg);
    add(R,'s-book-lamp-css','the simpler version: the lamp\'s knob (a click, then Enter) darkens the room and lights it again',k0.inView&&k0.onTop&&dark.cls&&dark.veil>.9&&!lit.cls&&lit.veil<.05&&!e.length,{button:k0,dark,lit,errs:e.slice(0,3)})}
  catch(err){add(R,'s-book-lamp-css','the lamp, CSS',false,String(err).slice(0,300))}finally{await close(pg)}
  return R}},
/* the book shows on the web build, on desktop and on a phone: the scene, the latch, Skip, the "straight away" box and the tech line, nothing sideways */
{id:'s-book-shows',solo:true,open:false,also:['p-book-shows'],timeout:300000,
 run:async(_,{b,add})=>{const R=[];
  for(const phone of [false,true]){const pg=await bookPage(b,{phone,tier:null});const id=phone?'p-book-shows':'s-book-shows';
    try{await bookUp(pg);const s=await ev(pg,()=>{const q=s=>document.querySelector(s),vis=e=>{if(!e)return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'&&+getComputedStyle(e).opacity>.5};
        return {hic:window.sbLanding.hic,mode:window.sbLanding.mode,tech:q('#sbl-techLine').textContent,skip:vis(q('#sbl-skip')),box:vis(q('#sbl-straight')),boxLabel:q('.straight').textContent.trim(),latch:vis(q('#sbl-latchButton')),hint:q('#sbl-hint').textContent,
          scene:vis(q('#sbl-scene'))||vis(q('#sbl-cssBook')),over:(()=>{const e=document.elementFromPoint(innerWidth/2,innerHeight/2);return !!e&&!!e.closest('#sbl-root')})(),fontsAsked:performance.getEntriesByType('resource').some(r=>/fonts\.googleapis/.test(r.name))}});
      const ns=await noScroll(pg);const g3=await scene3d(pg);const e=errsOf(pg);
      const ok=g3.ok&&s.scene&&s.over&&s.skip&&s.box&&/Open StoreyBook straight away next time/.test(s.boxLabel)&&s.latch&&/Undo the bolt/.test(s.hint)&&techOk(s)&&ns.sideways<=0&&!ns.out.length&&!e.length;
      add(R,id,`${phone?'phone':'desktop'}: the book shows over the app on the web build: the WebGL scene drawing (not the CSS fallback), the bolt, Skip, "Open StoreyBook straight away next time", the tech line; nothing sideways; no console errors`,ok,{...s,...ns,scene3d:g3,errs:e.slice(0,3)})}
    catch(err){add(R,id,'the book shows',false,String(err).slice(0,300))}finally{await close(pg)}}
  return R}},
/* pulling the cover while it is bolted strains the bolt and does not open the book */
{id:'s-book-strain',solo:true,open:false,timeout:90000,
 run:async(_,{b})=>{const pg=await bookPage(b);try{await bookUp(pg);const l=await latch(pg);
    await pg.mouse.move(l.x-60,l.y+90);await pg.mouse.down();for(let i=1;i<=6;i++){await pg.mouse.move(l.x-60-i*25,l.y+90);await pg.waitForTimeout(60)}await pg.waitForTimeout(500);
    const s=await st(pg),hint=await ev(pg,()=>document.querySelector('#sbl-hint').textContent);await pg.mouse.up();await pg.waitForTimeout(400);const s2=await st(pg);
    return {pass:s.phase==='closed'&&s.strain>.3&&s.theta===0&&/Undo the bolt first/.test(hint)&&s2.phase==='closed'&&s2.theta===0,detail:{s,hint,after:s2}}}finally{await close(pg)}}},
/* undo the latch, drag the cover left: it opens with weight, the camera ends with the page filling the screen, then the layer fades to the real app,
   which is there and usable, and the layer is gone from the page. Desktop and phone (touch) */
{id:'s-book-handover',solo:true,open:false,also:['p-book-handover'],timeout:480000,
 run:async(_,{b,add})=>{const R=[];
  for(const phone of [false,true]){const pg=await bookPage(b,{phone});const id=phone?'p-book-handover':'s-book-handover';
    try{await bookUp(pg);const l=await undoLatch(pg,phone);const seen=await dragOpen(pg,phone,l);
      await pg.waitForFunction(()=>window.sbLanding.state.phase!=='unlatched',null,{timeout:30000});const mid=await st(pg);
      await pressPage(pg,phone);await gone(pg);await appUp(pg);await pg.waitForTimeout(300);const end=await ev(pg,()=>({hand:window.sbLanding.state.hand,phase:window.sbLanding.state.phase}));
      const g=await layerGone(pg),u=await appUsable(pg),ns=await ev(pg,()=>document.documentElement.scrollWidth-innerWidth),e=errsOf(pg);
      const grew=seen.some(t=>t>10)&&seen.some(t=>t>100);
      add(R,id,`${phone?'phone (touch)':'desktop'}: undo the latch, drag left: the book opens, the page fills the screen, the layer fades to the real app (top bar usable) and is removed`,
        grew&&end.hand===1&&end.phase==='filled'&&!g.root&&!g.cover&&!g.fonts&&g.gone&&u.ok&&ns<=0&&!e.length,{dragged:seen.slice(-4),mid,end,layer:g,app:u,sideways:ns,errs:e.slice(0,3)})}
    catch(err){add(R,id,'the hand-over',false,String(err).slice(0,300))}finally{await close(pg)}}
  return R}},
/* Skip goes straight to the app; so does Escape */
{id:'s-book-skip',solo:true,open:false,also:['s-book-escape'],timeout:150000,
 run:async(_,{b,add})=>{const R=[];
  for(const how of ['skip','escape']){const pg=await bookPage(b);const id=how==='skip'?'s-book-skip':'s-book-escape';
    try{await bookUp(pg);if(how==='skip')await pg.click('#sbl-skip');else await pg.keyboard.press('Escape');/* timed from the click landing: on a starved CI runner the click itself waited 20 s (13 Dec 2026) */const t0=Date.now();await gone(pg,15000);const ms=Date.now()-t0;await appUp(pg);
      const g=await layerGone(pg),u=await appUsable(pg),e=errsOf(pg);
      add(R,id,how==='skip'?'"Skip" goes straight to the real app and removes the book':'Escape goes straight to the real app and removes the book',!g.root&&!g.cover&&u.ok&&ms<15000&&!e.length,{ms,layer:g,app:u,errs:e.slice(0,3)})}
    catch(err){add(R,id,how,false,String(err).slice(0,300))}finally{await close(pg)}}
  return R}},
/* keyboard: Enter on the latch undoes it, Left opens, Right closes again */
{id:'s-book-keys',solo:true,open:false,timeout:120000,
 run:async(_,{b})=>{const pg=await bookPage(b);try{await bookUp(pg);await pg.focus('#sbl-latchButton');await pg.keyboard.press('Enter');
    await pg.waitForFunction(()=>window.sbLanding.state.phase==='unlatched',null,{timeout:10000});
    await pg.keyboard.press('ArrowLeft');await pg.waitForFunction(()=>window.sbLanding.state.theta*57.3>40,null,{timeout:15000});await pg.keyboard.press('ArrowRight');
    await pg.waitForFunction(()=>window.sbLanding.state.theta*57.3<2&&window.sbLanding.state.phase==='unlatched',null,{timeout:15000});const back=await st(pg);
    await pg.keyboard.press('ArrowLeft');await pg.waitForFunction(()=>window.sbLanding.state.phase==='open',null,{timeout:30000});await pg.keyboard.press('Enter');await gone(pg);await appUp(pg);const g=await layerGone(pg),e=errsOf(pg);
    return {pass:back.phase==='unlatched'&&!g.root&&!e.length,detail:{back,layer:g,errs:e.slice(0,3)}}}finally{await close(pg)}}},
/* "Open StoreyBook straight away next time" is remembered: the next visit shows no book and loads nothing of it; the Settings switch
   "Show the book when StoreyBook opens" is off, and turning it on brings the book back */
{id:'s-book-straight-away',solo:true,open:false,also:['s-book-setting'],timeout:150000,
 run:async(_,{b,add})=>{const R=[];const pg=await bookPage(b);
  try{await bookUp(pg);await pg.click('.straight');const flag=await ev(pg,()=>localStorage.getItem('storeybook.openStraightAway'));await pg.click('#sbl-skip');await gone(pg,10000);
    pg.reqs.length=0;await pg.reload({waitUntil:'load'});await appUp(pg);await pg.waitForTimeout(800);
    const g=await layerGone(pg),asked=pg.reqs.filter(u=>/landing\.|\/fonts\/|fonts\.googleapis/.test(u));
    add(R,'s-book-straight-away','"Open StoreyBook straight away next time" is remembered: the next load shows no book and fetches none of it',flag==='1'&&!g.root&&!g.cover&&!asked.length,{flag,layer:g,asked});
    await pg.click('#b-set');await pg.waitForSelector('#pop-set:not([hidden])');const before=await ev(pg,()=>{const c=document.querySelector('#s-book');return c?{checked:c.checked,label:c.closest('.set').textContent.trim()}:null});
    await pg.click('#pop-set .set:has(#s-book) .sw');const after=await ev(pg,()=>({checked:document.querySelector('#s-book').checked,flag:localStorage.getItem('storeybook.openStraightAway')}));
    await pg.reload({waitUntil:'load'});let back=false;try{await bookUp(pg);back=true}catch(e){}const e=errsOf(pg);
    add(R,'s-book-setting','Settings: "Show the book when StoreyBook opens" is off after "straight away", and turning it on brings the book back on the next load',!!before&&before.checked===false&&/Show the book when StoreyBook opens/.test(before.label)&&after.checked&&after.flag===null&&back&&!e.length,{before,after,back,errs:e.slice(0,3)})}
  catch(err){add(R,'s-book-straight-away','straight away',false,String(err).slice(0,300))}finally{await close(pg)}return R}},
/* under the test browser without the test key there is no book, and none of it (script or fonts) is fetched: a skipped book costs nothing */
{id:'s-book-skipped-free',solo:true,open:false,timeout:60000,
 run:async(_,{b})=>{const pg=await bookPage(b,{force:false});try{await appUp(pg);await pg.waitForTimeout(800);const g=await layerGone(pg),asked=pg.reqs.filter(u=>/landing\.|\/fonts\/|fonts\.googleapis/.test(u)),e=errsOf(pg);
    return {pass:!g.root&&!g.cover&&!asked.length&&!e.length,detail:{layer:g,asked,errs:e.slice(0,3)}}}finally{await close(pg)}}},
/* reduced motion: undo the latch, then an "Open" button opens the book; Enter (or a click on the page) then cross-fades to the app (no drag, no camera move) */
{id:'s-book-reduced',solo:true,open:false,timeout:120000,
 run:async(_,{b})=>{const pg=await bookPage(b,{reduced:true});try{await bookUp(pg);await undoLatch(pg,false);
    const btn=await ev(pg,()=>{const e=document.querySelector('#sbl-openButton');return !!e&&!e.hidden&&e.getBoundingClientRect().width>0});
    await pg.click('#sbl-openButton');const s=await st(pg);await pg.waitForTimeout(1500);const still=await st(pg);await pg.keyboard.press('Enter');await gone(pg,10000);await appUp(pg);const end=await ev(pg,()=>window.sbLanding.state.hand),g=await layerGone(pg),e=errsOf(pg);
    return {pass:btn&&s.phase==='open'&&still.phase==='open'&&end===0&&!g.root&&!e.length,detail:{btn,s,still,hand:end,layer:g,errs:e.slice(0,3)}}}finally{await close(pg)}}},
/* without HTML-in-Canvas the CSS book shows (with its own tech line), opens, and hands over to the app */
{id:'s-book-fallback',solo:true,open:false,timeout:150000,
 run:async(_,{b})=>{const pg=await bookPage(b,{fallback:true});try{await bookUp(pg);
    const s0=await ev(pg,()=>({hic:window.sbLanding.hic,css:!document.querySelector('#sbl-cssBook').hidden,canvas:getComputedStyle(document.querySelector('#sbl-scene')).display,tech:document.querySelector('#sbl-techLine').textContent}));
    const l=await undoLatch(pg,false);const seen=await dragOpen(pg,false,l);await pressPage(pg,false);await gone(pg);await appUp(pg);const g=await layerGone(pg),u=await appUsable(pg),e=errsOf(pg);
    return {pass:s0.hic===false&&s0.css&&s0.canvas==='none'&&/simpler version/.test(s0.tech)&&!/does not have/i.test(s0.tech)&&seen.some(t=>t>100)&&!g.root&&u.ok&&!e.length,detail:{s0,dragged:seen.slice(-3),layer:g,app:u,errs:e.slice(0,3)}}}finally{await close(pg)}}},
/* the book's fonts come from StoreyBook's own site: nothing is asked of fonts.googleapis.com or fonts.gstatic.com, the eight font files come from
   fonts/ on the web build, and the book's faces are loaded (owner's decision, 12 Dec 2026). Desktop and phone */
{id:'s-book-no-google',solo:true,open:false,also:['p-book-no-google'],timeout:150000,
 run:async(_,{b,add})=>{const R=[];
  for(const phone of [false,true]){const pg=await bookPage(b,{phone});const id=phone?'p-book-no-google':'s-book-no-google';
    try{await bookUp(pg);await pg.waitForTimeout(500);
      const f=await ev(pg,()=>({faces:['66px "Allerta Stencil"','600 12px "Barlow Condensed"','500 21px "Barlow"','17px "Architects Daughter"'].map(x=>document.fonts.check(x)),style:!!document.getElementById('sbl-fonts')}));
      const google=pg.reqs.filter(u=>GOOGLE.test(u)),own=pg.reqs.filter(u=>/\/fonts\/[a-z-]+-\d00\.[0-9a-f]{8}\.woff2$/.test(u)),e=errsOf(pg);
      add(R,id,`${phone?'phone':'desktop'}: the book asks nothing of Google Fonts; its fonts come from fonts/ on StoreyBook's own site and are loaded`,!google.length&&own.length>=4&&f.style&&f.faces.every(Boolean)&&!e.length,{google,own:own.length,...f,errs:e.slice(0,3)})}
    catch(err){add(R,id,'own fonts',false,String(err).slice(0,300))}finally{await close(pg)}}
  return R}},
/* the painted textures (the way Safari and every iPhone browser draw the book, forced here in Chromium): the same WebGL scene (table, lamp, brass),
   every texture painted, the cover shows its cognac leather where it is, no tech line; undo the latch, drag it open, the hand-over to the real app.
   Desktop and phone (touch) */
{id:'s-book-raster',solo:true,open:false,also:['p-book-raster'],timeout:480000,
 run:async(_,{b,add})=>{const R=[];
  for(const phone of [false,true]){const pg=await bookPage(b,{phone,raster:true,tier:null});const id=phone?'p-book-raster':'s-book-raster';
    try{await bookUp(pg);await pg.waitForFunction(()=>{const t=window.sbLanding.textures&&window.sbLanding.textures();return t&&Object.values(t).every(x=>x.ready)},null,{timeout:30000});
      const s0=await ev(pg,()=>({mode:window.sbLanding.mode,tech:document.querySelector('#sbl-techLine').textContent,techShown:!document.querySelector('#sbl-techLine').hidden,canvas:getComputedStyle(document.querySelector('#sbl-scene')).display,
        css:!document.querySelector('#sbl-cssBook').hidden,tex:window.sbLanding.textures(),err:window.sbLanding.rasterError||window.sbLanding.initError||null}));
      /* a point on the cover, between the spine and the bolt: cognac leather, not the empty dark of a scene without textures */
      const l=await latch(pg),bx=await ev(pg,()=>window.sbLanding.bookRect());const px=(bx.left+l.x)/2,py=(bx.top+bx.bottom)/2;
      await ev(pg,([x,y])=>window.sbLanding.probe(x,y),[px,py]);await pg.waitForFunction(()=>window.sbLanding.probed,null,{timeout:10000});const cover=await ev(pg,()=>window.sbLanding.probed);const paint=await ev(pg,()=>({dpr:devicePixelRatio,...(window.sbLanding.tierNow?window.sbLanding.tierNow():{})}));
      const g3=await scene3d(pg);const lo=await undoLatch(pg,phone);const seen=await dragOpen(pg,phone,lo);await pressPage(pg,phone);await gone(pg);await appUp(pg);const g=await layerGone(pg),u=await appUsable(pg),e=errsOf(pg);
      const texOk=Object.values(s0.tex).every(t=>t.ready&&t.w>1&&t.h>1);
      add(R,id,`${phone?'phone (touch)':'desktop'}: the painted textures (as in Safari): the WebGL book with every texture painted, no tech line, in Chrome no false drop from the high-quality path; it opens and hands over to the real app`,
        g3.ok&&s0.mode==='raster'&&s0.tech===''&&!s0.techShown&&s0.canvas!=='none'&&!s0.css&&!s0.err&&texOk&&cover[0]>cover[2]+15&&cover[0]>25&&seen.some(t=>t>100)&&!g.root&&u.ok&&!e.length&&(phone||b.browserType().name()!=='chromium'||!paint.fallback),
        {...s0,scene3d:g3,tex:Object.fromEntries(Object.entries(s0.tex).map(([k,v])=>[k,v.w+'x'+v.h])),cover,paint,probeAt:[Math.round(px),Math.round(py)],dragged:seen.slice(-3),layer:g,app:u,errs:e.slice(0,3)})}
    catch(err){add(R,id,'painted textures',false,String(err).slice(0,300))}finally{await close(pg)}}
  return R}},
/* tier (13 Dec 2026): the book checks run on the plain tier (window.__SB_TIER='low': no antialiasing, glow or soft focus) unless they pass
   tier:null. They test behaviour, and on GitHub's software graphics the finishing passes made them run past their time once the black-frame
   check stopped dropping the tier by mistake. s-book-shows and s-book-raster keep the real tier, to see the real thing (raster gets 8 minutes) */
/* phone framing (owner, 12 Dec 2026): on an iPhone 13 upright, an iPhone SE (375 x 667) and an iPhone 13 on its side, the closed book with its
   bolt, and the open book, sit fully on screen, in the painted-texture version and in the CSS book */
{id:'p-book-framing-painted-iphone13',solo:true,also:['p-book-framing-painted-iphonese','p-book-framing-painted-iphone13landscape','p-book-framing-css-iphone13','p-book-framing-css-iphonese','p-book-framing-css-iphone13landscape'],open:false,timeout:420000,
 run:async(_,{b,add})=>{const R=[];
  for(const [mode,opt] of [['painted',{raster:true}],['css',{fallback:true}]])for(const device of ['iPhone 13','iPhone SE','iPhone 13 landscape']){
    const pg=await bookPage(b,{device,...opt});const id=`p-book-framing-${mode}-${device.replace(/\W+/g,'').toLowerCase()}`;
    try{await bookUp(pg);await pg.waitForTimeout(400);const vp=pg.viewportSize();
      const inside=r=>!!r&&r.left>=-1&&r.top>=-1&&r.right<=vp.width+1&&r.bottom<=vp.height+1;
      const closed=await ev(pg,()=>window.sbLanding.bookRect()),l=await latch(pg);
      const lo=await undoLatch(pg,true);await dragOpen(pg,true,lo);await pg.waitForFunction(()=>window.sbLanding.state.phase==='open'||window.sbLanding.state.phase==='handover',null,{timeout:20000});
      const open=await ev(pg,()=>window.sbLanding.bookRect()),e=errsOf(pg);
      const latchOn=l.x-l.w/2>=0&&l.x+l.w/2<=vp.width;
      add(R,id,`${device}, ${mode}: the closed book, its bolt and the open book are fully on screen`,inside(closed)&&!closed.open&&inside(open)&&open.open&&latchOn&&!e.length,{vp,closed,open,latch:l,errs:e.slice(0,3)})}
    catch(err){add(R,id,'framing',false,String(err).slice(0,300))}finally{await close(pg)}}
  return R}},
/* the brass door bolt (owner, 13 Dec 2026): undone by a click on it, by Enter (with nothing else focused), and by a tap on a phone; the rod slides
   back (sbLanding.state.hasp goes to 1), the hint asks for the cover, and the bolt's button now offers to slide it back */
{id:'s-book-bolt-click',solo:true,open:false,also:['s-book-bolt-enter','p-book-bolt-touch'],timeout:240000,
 run:async(_,{b,add})=>{const R=[];
  for(const how of ['click','enter','touch']){const phone=how==='touch';const pg=await bookPage(b,{phone});const id=how==='click'?'s-book-bolt-click':how==='enter'?'s-book-bolt-enter':'p-book-bolt-touch';
    try{await bookUp(pg);const l=await latch(pg);const label=await ev(pg,()=>document.querySelector('#sbl-latchButton').getAttribute('aria-label'));
      if(how==='enter'){await pg.keyboard.press('Enter');}else{const P=await pointer(pg,phone);await P.tap(l.x,l.y);}
      await pg.waitForFunction(()=>window.sbLanding.state.phase==='unlatched',null,{timeout:10000});await pg.waitForTimeout(900);
      const s=await ev(pg,()=>({hasp:+window.sbLanding.state.hasp.toFixed(2),hint:document.querySelector('#sbl-hint').textContent,btn:document.querySelector('#sbl-latchButton').hidden,btnLabel:document.querySelector('#sbl-latchButton').getAttribute('aria-label')}));const e=errsOf(pg);
      add(R,id,`${how==='touch'?'phone (touch): a tap on the bolt':how==='enter'?'desktop: Enter':'desktop: a click on the bolt'} undoes the bolt: the rod slides back and the hint asks for the cover`,label==='Undo the bolt'&&s.hasp>.9&&!s.btn&&s.btnLabel==='Slide the bolt to lock'&&/Pull the cover/.test(s.hint)&&!e.length,{label,...s,errs:e.slice(0,3)})}
    catch(err){add(R,id,'the bolt',false,String(err).slice(0,300))}finally{await close(pg)}}
  return R}},
/* zoom (owner, 13 Dec 2026): the scroll wheel zooms towards the pointer, the book within about 0.8x to 1.4x of its size; + and - keys too; after
   zooming in, the book still opens and, before the hand-over, eases back to the usual view */
{id:'s-book-zoom',solo:true,open:false,also:['s-book-zoom-handover'],timeout:600000,
 run:async(_,{b,add})=>{const R=[];const pg=await bookPage(b);
  try{await bookUp(pg);const w=r=>r.right-r.left;const r0=await ev(pg,()=>window.sbLanding.bookRect());const l0=await latch(pg);
    /* in, with the pointer on the bolt: the bolt stays near the pointer while the book grows */
    await pg.mouse.move(l0.x,l0.y);for(let i=0;i<2;i++){await pg.mouse.wheel(0,-60);await pg.waitForTimeout(60)}await pg.waitForTimeout(1200);
    const r1=await ev(pg,()=>window.sbLanding.bookRect()),z1=await ev(pg,()=>window.sbLanding.zoom()),l1=await latch(pg);
    for(let i=0;i<20;i++){await pg.mouse.wheel(0,-240);await pg.waitForTimeout(30)}await pg.waitForTimeout(1200);const rMax=await ev(pg,()=>window.sbLanding.bookRect());
    const zMax=await ev(pg,()=>window.sbLanding.zoom().z);
    await pg.mouse.move(700,450);for(let i=0;i<30;i++){await pg.mouse.wheel(0,240);await pg.waitForTimeout(30)}await pg.waitForTimeout(1400);
    const zMin=await ev(pg,()=>window.sbLanding.zoom().z),r2=await ev(pg,()=>window.sbLanding.bookRect());
    await pg.keyboard.press('+');await pg.keyboard.press('+');await pg.waitForTimeout(900);const zKey=await ev(pg,()=>window.sbLanding.zoom().z);
    const ratioIn=w(r1)/w(r0),ratioMax=w(rMax)/w(r0),ratioOut=w(r2)/w(r0),drift=Math.hypot(l1.x-l0.x,l1.y-l0.y),e=errsOf(pg);
    add(R,'s-book-zoom','the scroll wheel zooms in towards the pointer and out, the book size clamped to about 0.8x..1.4x; + zooms in',z1.z>1.08&&z1.z<z1.max&&ratioIn>1.08&&drift<60&&Math.abs(zMax-z1.max)<.005&&ratioMax>1.25&&ratioMax<1.5&&Math.abs(zMin-z1.min)<.005&&ratioOut>.72&&ratioOut<.88&&zKey>zMin+.1&&!e.length,
      {z1:+z1.z.toFixed(3),ratioIn:+ratioIn.toFixed(3),ratioMax:+ratioMax.toFixed(3),boltDrift:Math.round(drift),zMax,zMin,ratioOut:+ratioOut.toFixed(3),zKey:+zKey.toFixed(3),errs:e.slice(0,3)});
    /* zoomed in, open the book: the view eases back to 1x before the hand-over, which then completes */
    for(let i=0;i<6;i++){await pg.mouse.wheel(0,-200);await pg.waitForTimeout(40)}await pg.waitForTimeout(900);const zBefore=await ev(pg,()=>window.sbLanding.zoom().z);
    await pg.keyboard.press('Enter');await pg.waitForFunction(()=>window.sbLanding.state.phase==='unlatched',null,{timeout:60000});
    await pg.keyboard.press('ArrowLeft');await pg.waitForFunction(()=>window.sbLanding.state.phase==='open',null,{timeout:90000});await pg.keyboard.press('Enter');
    await gone(pg,120000);const zAt=await ev(pg,()=>window.sbLanding.zAtHandover);await appUp(pg);const g=await layerGone(pg),u=await appUsable(pg),e2=errsOf(pg);
    add(R,'s-book-zoom-handover','zoomed in, the book still opens: the view eases back to the usual zoom before the hand-over, which reaches the real app',zBefore>1.2&&Math.abs(zAt-1)<.01&&!g.root&&u.ok&&!e2.length,{zBefore:+zBefore.toFixed(3),zAtHandover:zAt,layer:g,app:u,errs:e2.slice(0,3)})}
  catch(err){add(R,R.some(x=>x.id==='s-book-zoom')?'s-book-zoom-handover':'s-book-zoom','zoom',false,String(err).slice(0,300))}finally{await close(pg)}
  return R}},
/* a pinch with two fingers on a phone (Chrome's own touch input) zooms in, and does not open or pull the cover */
{id:'p-book-pinch',solo:true,open:false,timeout:120000,
 run:async(_,{b,add})=>{const R=[];
  const pp=await bookPage(b,{phone:true});
  try{await bookUp(pp);/* the fingers: Chrome's own touch input, or in Safari's engine the events a phone sends (lib.mjs touch) */const {T}=await touch(pp);
    const cx=195,cy=330,z0=await ev(pp,()=>window.sbLanding.zoom().z);
    await T('touchStart',[[cx-40,cy,1],[cx+40,cy,2]]);for(let i=1;i<=8;i++){await T('touchMove',[[cx-40-i*6,cy,1],[cx+40+i*6,cy,2]]);await pp.waitForTimeout(40)}
    await T('touchEnd',[]);await pp.waitForTimeout(1000);const s=await ev(pp,()=>({z:window.sbLanding.zoom().z,phase:window.sbLanding.state.phase,theta:window.sbLanding.state.theta}));const e=errsOf(pp);
    add(R,'p-book-pinch','phone: spreading two fingers zooms in (the book does not open)',s.z>z0+.12&&s.z<=1.3+1e-6&&s.phase==='closed'&&s.theta===0&&!e.length,{z0,...s,errs:e.slice(0,3)})}
  catch(err){add(R,'p-book-pinch','pinch',false,String(err).slice(0,300))}finally{await close(pp)}
  return R}},
/* the bookmark's silk tassel (owner, 13 Dec 2026): the pointer passing through it pushes it, and it settles back where it lay; a press that starts
   on it picks it up and drags it without touching the cover, and let go it returns slowly */
{id:'s-book-tassel',solo:true,open:false,also:['s-book-tassel-drag'],timeout:180000,
 run:async(_,{b,add})=>{const R=[];const pg=await bookPage(b);
  const tz=()=>ev(pg,()=>window.sbLanding.tassel());
  const back=async(lim,ms)=>{try{await pg.waitForFunction(l=>{const t=window.sbLanding.tassel();return t&&t.disp!==null&&t.disp<l&&!t.held},lim,{timeout:ms});return true}catch(e){return false}};
  try{await bookUp(pg);await pg.waitForFunction(()=>{const t=window.sbLanding.tassel&&window.sbLanding.tassel();return t&&t.settled},null,{timeout:20000});
    const t0=await tz();const [hx,hy]=t0.head;
    await pg.mouse.move(hx-90,hy+4);for(let i=0;i<=18;i++){await pg.mouse.move(hx-90+i*10,hy+4);await pg.waitForTimeout(25)}
    await pg.waitForTimeout(150);const t1=await tz(),s1=await st(pg);const ret=await back(.025,30000);const t2=await tz();
    add(R,'s-book-tassel','the pointer passing through the tassel pushes it gently, and it settles back where it lay; the cover does not move',t1.disp>.02&&t1.disp<.9&&ret&&s1.theta===0&&s1.phase==='closed',{pushed:+t1.disp.toFixed(3),after:+t2.disp.toFixed(3),returned:ret,cover:s1});
    await pg.mouse.move(700,80);await back(.025,30000);const t3=await tz();const [gx,gy]=t3.head;
    await pg.mouse.move(gx,gy);await pg.mouse.down();for(let i=1;i<=10;i++){await pg.mouse.move(gx+i*9,gy-i*6);await pg.waitForTimeout(40)}await pg.waitForTimeout(500);
    const t4=await tz(),s4=await st(pg);const moved=Math.hypot(t4.head[0]-gx,t4.head[1]-gy);await pg.mouse.up();await pg.mouse.move(700,80);
    const ret2=await back(.03,35000),t5=await tz(),e=errsOf(pg);
    add(R,'s-book-tassel-drag','a press on the tassel picks it up and drags it (the cover stays shut and unstrained); let go, it settles back',t4.held&&moved>40&&s4.strain===0&&s4.theta===0&&ret2&&!t5.held&&!e.length,{moved:Math.round(moved),held:t4.held,cover:s4,returned:ret2,after:t5&&+(t5.disp||0).toFixed(3),errs:e.slice(0,3)})}
  catch(err){add(R,'s-book-tassel','tassel',false,String(err).slice(0,300))}finally{await close(pg)}
  return R}},
/* the cover's title block shows the app's version and the day it was released, as the build reads them (APP_VERSION, APP_RELEASED), in each way of
   drawing the book (owner, 13 Dec 2026) */
{id:'s-book-version',solo:true,open:false,timeout:120000,
 run:async(_,{b})=>{const src=appSource(),ver=(src.match(/APP_VERSION='([0-9.]+)'/)||[])[1],rel=(src.match(/APP_RELEASED='(\d{4})-(\d{2})-(\d{2})'/)||[]);
  const M=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'],want=rel[0]?`${+rel[3]} ${M[+rel[2]-1]} ${rel[1]}`:null;const seen={};
  for(const [mode,opt] of [['hic',{}],['raster',{raster:true}],['css',{fallback:true}]]){const pg=await bookPage(b,opt);
    try{await bookUp(pg);seen[mode]=await ev(pg,()=>{const v=document.getElementById('sbl-cvVersion'),r=document.getElementById('sbl-cvReleased'),c=document.getElementById('sbl-texCover');
      return {mode:window.sbLanding.mode,version:v&&v.textContent,released:r&&r.textContent,inCover:!!(c&&v&&c.contains(v)&&c.contains(r)),dec:/DEC 2026/.test(c.textContent.replace((r&&r.textContent)||'',''))}});seen[mode].errs=errsOf(pg).slice(0,3);}
    catch(err){seen[mode]={err:String(err).slice(0,200)}}finally{await close(pg)}}
  const ok=!!ver&&!!want&&Object.entries(seen).every(([m,s])=>(s.mode===m||m==='hic'&&s.mode==='raster'&&(process.env.SB_BOOK_RASTER||ENGINE==='webkit'))&&s.version===ver&&s.released===want&&s.inCover&&!s.dec&&!s.errs.length);
  return {pass:ok,detail:{ver,want,seen}}}},
/* performance (owner's report, 13 Dec 2026): with the book shut and nothing moving, no texture is re-drawn (the live page under the cover is
   left alone) and, once it has rested two seconds, no frame is drawn at all (so input is never kept waiting; 13 Dec 2026, GitHub's software
   renderer); in the painted-texture mode nothing is re-painted either */
{id:'s-book-idle',solo:true,open:false,also:['s-book-idle-raster'],timeout:150000,
 run:async(_,{b,add})=>{const R=[];
  for(const raster of [false,true]){const id=raster?'s-book-idle-raster':'s-book-idle';const pg=await bookPage(b,{raster});
    try{await bookUp(pg);await pg.waitForFunction(()=>{const t=window.sbLanding.textures();return Object.values(t).every(x=>x.ready)&&window.sbLanding.tassel()&&window.sbLanding.tassel().settled},null,{timeout:40000});
      await pg.waitForFunction(()=>window.sbLanding.perf.stopped>0,null,{timeout:60000});await pg.waitForTimeout(300);const a=await ev(pg,()=>({...window.sbLanding.perf}));await pg.waitForTimeout(4000);const z=await ev(pg,()=>({...window.sbLanding.perf}));
      const frames=z.frames-a.frames,drawn=(z.drawn||0)-(a.drawn||0),re=(z.refreshes||0)-(a.refreshes||0),pa=(z.paints||0)-(a.paints||0),e=errsOf(pg);
      add(R,id,`${raster?'painted textures':'HTML-in-Canvas'}: idle with the book shut, no texture is re-drawn and, at rest, no frame is drawn`,re===0&&pa===0&&z.idle===true&&drawn===0&&!e.length,{frames,drawn,refreshes:re,paints:pa,idle:z.idle,errs:e.slice(0,3)})}
    catch(err){add(R,id,'idle',false,String(err).slice(0,300))}finally{await close(pg)}}
  return R}},
/* the quality ladder: slow frames (made up through the test hook window.__SB_FAKE_MS) step the scene down, the render scale first and the soft
   focus before the antialiasing, and quick frames bring it back up to full quality */
{id:'s-book-quality',solo:true,open:false,timeout:150000,
 run:async(_,{b})=>{const pg=await bookPage(b,{tier:null,fake:8});try{await bookUp(pg);await pg.waitForFunction(()=>window.sbLanding.quality().level===0,null,{timeout:30000,polling:200});
    const q0=await ev(pg,()=>window.sbLanding.quality());
    await ev(pg,()=>{window.__SB_FAKE_MS=70});const seen=[];
    await pg.waitForFunction(()=>window.sbLanding.quality().level>=3,null,{timeout:60000,polling:200});
    const qd=await ev(pg,()=>window.sbLanding.quality());
    await ev(pg,()=>{window.__SB_FAKE_MS=8});
    await pg.waitForFunction(()=>window.sbLanding.quality().level===0,null,{timeout:60000,polling:200});
    const qu=await ev(pg,()=>window.sbLanding.quality());const e=errsOf(pg);
    return {pass:q0.level===0&&q0.msaa===true&&qd.level>=3&&qd.scale<1&&qd.dof===false&&qd.msaa===true&&qd.canvas[0]<q0.canvas[0]&&qu.level===0&&qu.scale===1&&qu.canvas[0]===q0.canvas[0]&&!e.length,detail:{q0,down:qd,up:qu,errs:e.slice(0,3)}}}
  finally{await close(pg)}}},
/* closing and bolting again (owner, 13 Dec 2026): drag the cover open part way and back to the right: it shuts; the bolt's button offers to
   slide the bolt home and a click does it; Enter undoes and slides it home too; Left opens, Right (even once fully open) closes again; and in the
   end the book still opens and hands over to the real app. Desktop (mouse) and phone (touch) */
{id:'s-book-close',solo:true,open:false,also:['p-book-close-touch','s-book-close-keys'],timeout:300000,
 run:async(_,{b,add})=>{const R=[];
  for(const phone of [false,true]){const id=phone?'p-book-close-touch':'s-book-close';const pg=await bookPage(b,{phone});const sx=()=>ev(pg,()=>{const s=window.sbLanding.state,bt=document.querySelector('#sbl-latchButton');return {phase:s.phase,theta:Math.round(s.theta*57.3),hasp:+s.hasp.toFixed(2),latchOpen:s.latchOpen,hint:document.querySelector('#sbl-hint').textContent,btn:bt.hidden?null:bt.getAttribute('aria-label')}});
    const restShut=()=>pg.waitForFunction(()=>{const s=window.sbLanding.state;return s.phase==='unlatched'&&s.theta<.003&&Math.abs(s.vel)<.05},null,{timeout:20000});
    try{await bookUp(pg);const l=await undoLatch(pg,phone);const P=await pointer(pg,phone);
      const x0=l.x-(phone?30:60),y0=l.y+(phone?50:90);let x=x0;await P.down(x0,y0);
      for(let i=0;i<30;i++){x-= phone?12:24;await P.move(x,y0);await pg.waitForTimeout(90);if(await ev(pg,()=>window.sbLanding.state.theta*57.3>60))break}
      const mid=await sx();for(let i=0;i<40&&x<x0+40;i++){x+=phone?16:32;await P.move(x,y0);await pg.waitForTimeout(70)}await P.up(x,y0);
      await restShut();await pg.waitForTimeout(400);const shut=await sx();
      const lr=await ev(pg,()=>{const r=window.sbLanding.latchRect();return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width}});await P.tap(lr.x,lr.y);
      await pg.waitForFunction(()=>window.sbLanding.state.phase==='closed',null,{timeout:30000});/* the slide itself, however slowly the page draws; a bolt that stops short still fails below */await pg.waitForFunction(()=>window.sbLanding.state.hasp<.05,null,{timeout:30000}).catch(()=>{});const bolted=await sx();
      add(R,id,`${phone?'phone (touch)':'desktop'}: the cover dragged part way open and back shuts; the bolt then slides home with a ${phone?'tap':'click'} and the book is bolted again`,
        mid.theta>40&&shut.phase==='unlatched'&&shut.theta===0&&/slide the bolt back/.test(shut.hint)&&shut.btn==='Slide the bolt to lock'&&bolted.phase==='closed'&&!bolted.latchOpen&&Math.abs(bolted.hasp)<.1&&/Undo the bolt/.test(bolted.hint)&&bolted.btn==='Undo the bolt',{mid,shut,bolted});
      if(!phone){
        /* keyboard: Enter undoes, Enter slides it home again, Enter undoes; Left opens, Right closes even from fully open; Left again: the hand-over */
        await pg.keyboard.press('Enter');await pg.waitForFunction(()=>window.sbLanding.state.phase==='unlatched',null,{timeout:10000});
        await pg.keyboard.press('Enter');await pg.waitForFunction(()=>window.sbLanding.state.phase==='closed'&&!window.sbLanding.state.latchOpen,null,{timeout:10000});const relock=await sx();
        await pg.keyboard.press('Enter');await pg.waitForFunction(()=>window.sbLanding.state.phase==='unlatched',null,{timeout:10000});
        await pg.keyboard.press('ArrowLeft');await pg.waitForFunction(()=>window.sbLanding.state.theta*57.3>170,null,{timeout:20000});
        await pg.keyboard.press('ArrowRight');await restShut();const closedAgain=await sx();
        await pg.keyboard.press('ArrowLeft');await pg.waitForFunction(()=>window.sbLanding.state.phase==='open',null,{timeout:30000});await pg.keyboard.press('Enter');await gone(pg);await appUp(pg);const g=await layerGone(pg),u=await appUsable(pg),e=errsOf(pg);
        add(R,'s-book-close-keys','keyboard: Enter undoes the bolt and slides it home again; Right closes the cover even when fully open; then Left opens it and the hand-over reaches the real app',
          relock.phase==='closed'&&!relock.latchOpen&&closedAgain.theta===0&&!g.root&&u.ok&&!e.length,{relock,closedAgain,layer:g,app:u,errs:e.slice(0,3)})}}
    catch(err){add(R,id,'close and bolt again',false,String(err).slice(0,300))}finally{await close(pg)}}
  return R}},
/* the bolt slides back straight after it is undone, without opening the book (owner's report, 13 Dec 2026): by a click, by Enter, by a tap */
{id:'s-book-relock-now',solo:true,open:false,also:['p-book-relock-now'],timeout:180000,
 run:async(_,{b,add})=>{const R=[];
  for(const phone of [false,true]){const id=phone?'p-book-relock-now':'s-book-relock-now';const pg=await bookPage(b,{phone});
    const locked=()=>pg.waitForFunction(()=>window.sbLanding.state.phase==='closed'&&!window.sbLanding.state.latchOpen,null,{timeout:10000});
    try{await bookUp(pg);const P=await pointer(pg,phone);const res={};
      await undoLatch(pg,phone);await pg.waitForTimeout(300);res.hint=await ev(pg,()=>document.querySelector('#sbl-hint').textContent);
      const lr=await ev(pg,()=>{const bt=document.querySelector('#sbl-latchButton');const r=bt.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,shown:!bt.hidden,label:bt.getAttribute('aria-label')}});res.button=lr;
      await P.tap(lr.x,lr.y);await locked();res.tap=true;
      if(!phone){await pg.waitForTimeout(1200);await pg.keyboard.press('Enter');await pg.waitForFunction(()=>window.sbLanding.state.phase==='unlatched',null,{timeout:10000});
        await pg.waitForTimeout(300);await pg.keyboard.press('Enter');await locked();res.enter=true;}
      await pg.waitForFunction(()=>window.sbLanding.state.hasp<.05,null,{timeout:30000}).catch(()=>{});const s=await ev(pg,()=>({phase:window.sbLanding.state.phase,theta:window.sbLanding.state.theta,hasp:+window.sbLanding.state.hasp.toFixed(2)}));const e=errsOf(pg);
      add(R,id,`${phone?'phone: a tap':'desktop: a click, and Enter,'} slides the bolt back straight after it is undone, without opening the book`,/slide the bolt back/.test(res.hint)&&lr.shown&&lr.label==='Slide the bolt to lock'&&res.tap&&(phone||res.enter)&&s.phase==='closed'&&s.theta===0&&Math.abs(s.hasp)<.1&&!e.length,{...res,end:s,errs:e.slice(0,3)})}
    catch(err){add(R,id,'relock straight away',false,String(err).slice(0,300))}finally{await close(pg)}}
  return R}},
/* sound from the first interaction (owner's report, 13 Dec 2026): in a browser that, like Chrome, allows audio only after a user gesture, no
   audio context exists before the first press; the first click on the bolt starts it running and schedules the bolt's sound */
{id:'s-book-audio',solo:true,open:false,timeout:120000,
 run:async(_,{b})=>{/* Chrome is told to allow sound only after a gesture, as it does for a site visited the first time. Safari's engine takes no such switch (it will not
   start with one); what is checked is the same there: no audio context before the first press, and one running after it */const b2=await b.browserType().launch(ENGINE==='chromium'?{args:['--autoplay-policy=user-gesture-required']}:{});const pg=await bookPage(b2,{});
  try{await bookUp(pg);const before=await ev(pg,()=>({state:window.sbLanding.audioState(),sounds:window.sbLanding.sounds}));const l=await latch(pg);
    await pg.mouse.move(l.x+200,l.y+100);await pg.mouse.move(l.x,l.y);await pg.mouse.click(l.x,l.y);
    let after=null;try{await pg.waitForFunction(()=>window.sbLanding.audioState()==='running',null,{timeout:5000})}catch(e){}
    after=await ev(pg,()=>({state:window.sbLanding.audioState(),sounds:window.sbLanding.sounds,phase:window.sbLanding.state.phase,latchOpen:window.sbLanding.state.latchOpen}));const e=errsOf(pg);
    return {pass:before.state==='none'&&after.state==='running'&&after.sounds>=1&&after.latchOpen&&!e.length,detail:{before,after,errs:e.slice(0,3)}}}
  finally{await close(pg);await b2.close()}}},
/* the app starts only on a click on the page (owner, 13 Dec 2026): opened fully, the book waits (4 s here) with its hint; a click on the page
   starts the hand-over to the real app */
{id:'s-book-page-start',solo:true,open:false,timeout:150000,
 run:async(_,{b})=>{const pg=await bookPage(b);try{await bookUp(pg);await pg.keyboard.press('Enter');await pg.waitForFunction(()=>window.sbLanding.state.phase==='unlatched',null,{timeout:10000});
    await pg.keyboard.press('ArrowLeft');await pg.waitForFunction(()=>window.sbLanding.state.phase==='open',null,{timeout:30000});await pg.waitForTimeout(4000);
    const wait=await ev(pg,()=>({phase:window.sbLanding.state.phase,hint:document.querySelector('#sbl-hint').textContent,gone:window.sbLanding.gone}));
    await pressPage(pg,false);await pg.waitForFunction(()=>window.sbLanding.state.phase==='handover'||window.sbLanding.gone,null,{timeout:15000});
    await gone(pg);await appUp(pg);const g=await layerGone(pg),u=await appUsable(pg),e=errsOf(pg);
    return {pass:wait.phase==='open'&&!wait.gone&&/(Click|Tap) the page to start/.test(wait.hint)&&!g.root&&u.ok&&!e.length,detail:{wait,layer:g,app:u,errs:e.slice(0,3)}}}finally{await close(pg)}}},
];
